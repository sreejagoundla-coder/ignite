import { useEffect, useState, useCallback } from "react"
import axios from "axios"
import MoodChart from "./MoodChart"
import BridgeQuery from "./Bridgequery"

const API = "http://localhost:8000"

export default function ClientProfile({ client, onDebrief }) {
  const [brief, setBrief] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchBrief = useCallback(async (clientId) => {
    try {
      setLoading(true)
      setError(null)

      const res = await axios.get(`${API}/brief/${clientId}`)
      setBrief(res?.data?.brief || null)
    } catch (err) {
      console.error("API Error:", err)
      setError("Failed to load intelligence brief")
      setBrief(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!client?.id) {
      return
    }

    // Defer fetch to avoid synchronous setState call directly in effect.
    const timer = setTimeout(() => {
      fetchBrief(client.id)
    }, 0)

    return () => clearTimeout(timer)
  }, [client?.id, fetchBrief])

  if (!client) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        No client selected
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400 animate-pulse">
          Generating intelligence brief...
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-400">
        {error}
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {client.company || "Unknown Company"}
          </h1>
          <p className="text-gray-400">{client.contact || "No contact info"}</p>
        </div>

        <button
          onClick={() => onDebrief?.(client)}
          className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg text-sm"
        >
          + Add Meeting Debrief
        </button>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-6">
        <h2 className="text-sm font-semibold text-gray-400 mb-4">
          Deal Health Progression
        </h2>
        <MoodChart clientId={client.id} />
      </div>

      {brief && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <BriefSection title="Open Requirements" items={brief.open_requirements} color="blue" />
          <BriefSection title="Decision Blockers" items={brief.decision_blockers} color="red" />
          <BriefSection title="Competitors In Play" items={brief.competitors_in_play} color="yellow" />
          <BriefSection title="Key Stakeholders" items={brief.key_stakeholders} color="purple" />
          <BriefSection title="Open Promises" items={brief.open_promises} color="orange" />
          <BriefSection title="Recommended Focus" items={brief.recommended_focus} color="green" />
        </div>
      )}

      {brief?.budget_status && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4 mb-6">
          <h3 className="text-sm font-semibold text-gray-400 mb-1">Budget Status</h3>
          <p className="text-white">{brief.budget_status}</p>
        </div>
      )}

      <BridgeQuery />
    </div>
  )
}

function BriefSection({ title, items = [], color }) {
  const colorMap = {
    blue: "text-blue-400 border-blue-900",
    red: "text-red-400 border-red-900",
    yellow: "text-yellow-400 border-yellow-900",
    purple: "text-purple-400 border-purple-900",
    orange: "text-orange-400 border-orange-900",
    green: "text-green-400 border-green-900",
  }

  const [textColor, borderColor] = (colorMap[color] || colorMap.blue).split(" ")

  return (
    <div className={`bg-gray-900 border ${borderColor} rounded-xl p-4`}>
      <h3 className={`text-sm font-semibold mb-3 ${textColor}`}>{title}</h3>

      {items.length === 0 ? (
        <p className="text-gray-500 text-sm">None identified</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item, i) => (
            <li
              key={`${item}-${i}`}
              className="text-sm text-gray-300 bg-gray-800 rounded px-3 py-2"
            >
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
