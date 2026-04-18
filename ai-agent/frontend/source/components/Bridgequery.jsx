import { useState } from "react"
import axios from "axios"

const API = "http://localhost:8000"

export default function BridgeQuery() {
  const [question, setQuestion] = useState("")
  const [answer, setAnswer] = useState(null)
  const [loading, setLoading] = useState(false)

  const askQuestion = async () => {
    if (!question.trim()) return
    setLoading(true)
    try {
      const res = await axios.post(`${API}/bridge`, { question })
      setAnswer(res.data.answer)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-gray-900 border border-blue-900
                    rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"/>
        <h2 className="text-sm font-semibold text-blue-400">
          NEXUS Bridge Intelligence
        </h2>
      </div>

      <p className="text-xs text-gray-500 mb-3">
        Ask anything across all deal memory
      </p>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && askQuestion()}
          placeholder="Why are deals stalling after meeting 3?"
          className="flex-1 bg-gray-800 border border-gray-700
                     text-white text-sm rounded-lg px-4 py-2
                     placeholder-gray-500 focus:outline-none
                     focus:border-blue-500"
        />
        <button
          onClick={askQuestion}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700
                     text-white text-sm px-5 py-2 rounded-lg
                     transition-colors"
        >
          {loading ? "..." : "Ask"}
        </button>
      </div>

      {/* Answer */}
      {answer && (
        <div className="space-y-3">

          {answer.pattern_found && (
            <div className="bg-gray-800 rounded-lg p-3">
              <div className="text-xs text-blue-400 font-semibold mb-1">
                Pattern Found
              </div>
              <div className="text-sm text-gray-300">
                {answer.pattern_found}
              </div>
            </div>
          )}

          {answer.root_cause && (
            <div className="bg-gray-800 rounded-lg p-3">
              <div className="text-xs text-red-400 font-semibold mb-1">
                Root Cause
              </div>
              <div className="text-sm text-gray-300">
                {answer.root_cause}
              </div>
            </div>
          )}

          {answer.specific_deals?.length > 0 && (
            <div className="bg-gray-800 rounded-lg p-3">
              <div className="text-xs text-yellow-400 font-semibold mb-1">
                Deals Affected
              </div>
              <ul className="space-y-1">
                {answer.specific_deals.map((d, i) => (
                  <li key={i} className="text-sm text-gray-300">
                    • {d}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {answer.recommended_actions?.length > 0 && (
            <div className="bg-gray-800 rounded-lg p-3">
              <div className="text-xs text-green-400 font-semibold mb-1">
                Recommended Actions
              </div>
              <ul className="space-y-1">
                {answer.recommended_actions.map((a, i) => (
                  <li key={i} className="text-sm text-gray-300">
                    → {a}
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>
      )}
    </div>
  )
}