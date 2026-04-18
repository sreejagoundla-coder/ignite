import { useEffect, useState } from "react"
import axios from "axios"
import ClientCard from "./ClientCard"

const API = "http://localhost:8000"

export default function Dashboard({ onSelectClient, onDebrief }) {
  const [clients, setClients] = useState([])
  const [patterns, setPatterns] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    try {
      const [clientsRes, patternsRes] = await Promise.all([
        axios.get(`${API}/clients`),
        axios.get(`${API}/patterns`)
      ])
      setClients(clientsRes.data.clients)
      setPatterns(patternsRes.data.patterns)
    } catch (err) {
      console.error("Error fetching data:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData()
    }, 0)

    return () => clearTimeout(timer)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400 text-lg animate-pulse">
          Loading NEXUS intelligence...
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">
          Deal Intelligence Dashboard
        </h1>
        <p className="text-gray-400 mt-1">
          NEXUS remembers every interaction.
          Every pattern. Every risk.
        </p>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="bg-gray-900 border border-gray-800
                        rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-white">
            {clients.length}
          </div>
          <div className="text-xs text-gray-400 mt-1">Active Deals</div>
        </div>
        <div className="bg-gray-900 border border-gray-800
                        rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-red-400">
            {clients.filter(c => c.color === "red").length}
          </div>
          <div className="text-xs text-gray-400 mt-1">At Risk</div>
        </div>
        <div className="bg-gray-900 border border-gray-800
                        rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-yellow-400">
            {clients.filter(c => c.color === "yellow").length}
          </div>
          <div className="text-xs text-gray-400 mt-1">Needs Attention</div>
        </div>
        <div className="bg-gray-900 border border-gray-800
                        rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-400">
            {clients.filter(c => c.color === "green").length}
          </div>
          <div className="text-xs text-gray-400 mt-1">Progressing</div>
        </div>
      </div>

      {/* Client Cards */}
      <div className="grid grid-cols-1 gap-4 mb-8">
        {clients.map((client) => (
          <ClientCard
            key={client.id}
            client={client}
            onSelect={() => onSelectClient(client)}
            onDebrief={() => onDebrief(client)}
          />
        ))}
      </div>

      {/* Pattern Intelligence */}
      {patterns && (
        <div className="bg-gray-900 border border-blue-800
                        rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 bg-blue-500 rounded-full
                            animate-pulse" />
            <h2 className="text-lg font-semibold text-blue-400">
              NEXUS Pattern Intelligence
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-6">

            {/* Blocker Patterns */}
            {patterns.blocker_patterns?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-red-400 mb-2">
                  🔴 Deal Blockers
                </h3>
                <ul className="space-y-1">
                  {patterns.blocker_patterns.map((p, i) => (
                    <li key={i}
                        className="text-sm text-gray-300 bg-gray-800
                                   rounded px-3 py-2">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Closing Patterns */}
            {patterns.closing_patterns?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-green-400 mb-2">
                  🟢 What Closes Deals
                </h3>
                <ul className="space-y-1">
                  {patterns.closing_patterns.map((p, i) => (
                    <li key={i}
                        className="text-sm text-gray-300 bg-gray-800
                                   rounded px-3 py-2">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Competitor Patterns */}
            {patterns.competitor_patterns?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-yellow-400 mb-2">
                  ⚡ Competitor Trends
                </h3>
                <ul className="space-y-1">
                  {patterns.competitor_patterns.map((p, i) => (
                    <li key={i}
                        className="text-sm text-gray-300 bg-gray-800
                                   rounded px-3 py-2">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recommended Actions */}
            {patterns.recommended_actions?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-blue-400 mb-2">
                  🎯 Recommended Actions
                </h3>
                <ul className="space-y-1">
                  {patterns.recommended_actions.map((p, i) => (
                    <li key={i}
                        className="text-sm text-gray-300 bg-gray-800
                                   rounded px-3 py-2">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  )
}