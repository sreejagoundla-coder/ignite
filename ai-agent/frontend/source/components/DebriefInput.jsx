import { useState } from "react"
import axios from "axios"

const API = "http://localhost:8000"

export default function DebriefInput({ client, onDone }) {
  const [text, setText] = useState("")
  const [meetingNum, setMeetingNum] = useState(1)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const submitDebrief = async () => {
    if (!text.trim()) return
    setLoading(true)
    setError(null)
    try {
      const res = await axios.post(`${API}/debrief`, {
        client_id: client.id,
        company: client.company,
        debrief_text: text,
        meeting_number: meetingNum
      })
      setResult(res.data.extracted)
      if (onDone) onDone(res.data.extracted)
    } catch (err) {
      console.error(err)
      setError("Backend error — is the server running on port 8000?")
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setText("")
    setResult(null)
    setError(null)
    setMeetingNum(prev => prev + 1)
  }

  return (
    <div className="max-w-3xl mx-auto">

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Meeting Debrief</h1>
        <p className="text-gray-400 mt-1">
          {client.company} — NEXUS will extract deal intelligence automatically
        </p>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-4">

        <div className="mb-4">
          <label className="text-sm text-gray-400 mb-1 block">Meeting Number</label>
          <input
            type="number"
            min={1}
            value={meetingNum}
            onChange={(e) => setMeetingNum(parseInt(e.target.value) || 1)}
            className="bg-gray-800 border border-gray-700 text-white
                       rounded-lg px-3 py-2 w-24 text-sm
                       focus:outline-none focus:border-blue-500"
          />
        </div>

        <label className="text-sm text-gray-400 mb-2 block">
          What happened in this meeting?
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") submitDebrief()
          }}
          rows={6}
          disabled={loading}
          placeholder={
            `Example: "Client confirmed SAP integration is their top priority. ` +
            `Budget of 60k has been approved by finance. Legal team still needs ` +
            `to review the contract. They mentioned they are also evaluating ` +
            `Salesforce. I promised to send security documentation by Friday ` +
            `and schedule a custom SAP demo next week."`
          }
          className="w-full bg-gray-800 border border-gray-700 text-white text-sm
                     rounded-lg px-4 py-3 placeholder-gray-600 focus:outline-none
                     focus:border-blue-500 resize-none disabled:opacity-50 leading-relaxed"
        />

        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-gray-600">
            Tip: <kbd className="bg-gray-700 text-gray-300 px-1.5 py-0.5 rounded text-xs">
              Ctrl+Enter
            </kbd> to submit
          </p>
          <button
            onClick={submitDebrief}
            disabled={loading || !text.trim()}
            className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700
                       disabled:cursor-not-allowed text-white text-sm font-medium
                       px-5 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white
                                 rounded-full animate-spin" />
                Extracting…
              </>
            ) : "Extract Intelligence →"}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/30 border border-red-800 rounded-xl
                        px-5 py-4 text-red-400 text-sm mb-4">
          {error}
        </div>
      )}

      {result && (
        <div className="bg-gray-900 border border-green-800 rounded-xl p-6 space-y-5">

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <h2 className="text-green-400 text-sm font-semibold uppercase tracking-wider">
                Intelligence Extracted
              </h2>
            </div>
            <button
              onClick={reset}
              className="text-xs text-gray-500 hover:text-gray-300
                         transition-colors underline underline-offset-2"
            >
              Add another debrief
            </button>
          </div>

          {/* Scores row */}
          <div className="flex items-center gap-4">
            <div className="bg-gray-800 rounded-lg px-4 py-2 text-center">
              <div className="text-xs text-gray-500 mb-1">Deal Health</div>
              <div className={`text-2xl font-bold ${
                result.health_score >= 75 ? "text-green-400"
                : result.health_score >= 50 ? "text-yellow-400"
                : "text-red-400"
              }`}>
                {result.health_score ?? "—"}
                <span className="text-sm text-gray-500 font-normal">/100</span>
              </div>
            </div>
            <div className="bg-gray-800 rounded-lg px-4 py-2 text-center">
              <div className="text-xs text-gray-500 mb-1">Deal Stage</div>
              <div className="text-sm text-white font-semibold capitalize">
                {result.deal_stage ?? "—"}
              </div>
            </div>
            <div className="bg-gray-800 rounded-lg px-4 py-2 text-center">
              <div className="text-xs text-gray-500 mb-1">Promises</div>
              <div className={`text-sm font-semibold ${
                result.promises_fulfilled ? "text-green-400" : "text-red-400"
              }`}>
                {result.promises_fulfilled ? "✓ Fulfilled" : "⚠ Pending"}
              </div>
            </div>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-2 gap-4">
            <ResultSection title="📋 Requirements"
              items={result.requirements_mentioned} />
            <ResultSection title="🚧 Blockers"
              items={result.blockers} itemClass="text-red-300" />
            <ResultSection title="⚡ Competitors"
              items={result.competitors_mentioned} itemClass="text-yellow-300" />
            <ResultSection title="👥 Stakeholders"
              items={result.stakeholders_identified} />
            <ResultSection title="🤝 Promises Made"
              items={result.promises_made} />
            <ResultSection title="💰 Budget Signals"
              items={result.budget_signals} itemClass="text-green-300" />
          </div>

          {result.summary && (
            <div className="bg-gray-800 rounded-lg px-4 py-3">
              <div className="text-xs text-gray-500 uppercase tracking-wider mb-2">
                NEXUS Summary
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">{result.summary}</p>
            </div>
          )}

          {result.next_action && (
            <div className="bg-blue-900/30 border border-blue-800 rounded-lg px-4 py-3">
              <div className="text-xs text-blue-400 uppercase tracking-wider mb-1">
                🎯 Suggested Next Action
              </div>
              <p className="text-sm text-blue-200">{result.next_action}</p>
            </div>
          )}

        </div>
      )}
    </div>
  )
}

function ResultSection({ title, items = [], itemClass = "text-gray-300", emptyMsg = "None identified" }) {
  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="text-xs text-gray-500 uppercase tracking-wider mb-3">{title}</div>
      {!items || items.length === 0
        ? <p className="text-sm text-gray-600 italic">{emptyMsg}</p>
        : <ul className="space-y-1.5">
            {items.map((item, i) => (
              <li key={i} className={`text-sm ${itemClass} bg-gray-700/50
                                      rounded px-2 py-1.5 leading-snug`}>
                {item}
              </li>
            ))}
          </ul>
      }
    </div>
  )
}