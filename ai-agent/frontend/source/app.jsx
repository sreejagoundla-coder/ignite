import { useState } from "react"
import Dashboard from "./components/Dashboard"
import ClientProfile from "./components/ClientProfile"
import DebriefInput from "./components/DebriefInput"

function App() {
  const [currentPage, setCurrentPage] = useState("dashboard")
  const [selectedClient, setSelectedClient] = useState(null)

  const goToProfile = (client) => {
    setSelectedClient(client)
    setCurrentPage("profile")
  }

  const goToDashboard = () => {
    setCurrentPage("dashboard")
    setSelectedClient(null)
  }

  const goToDebrief = (client) => {
    setSelectedClient(client)
    setCurrentPage("debrief")
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">

      {/* Top Nav */}
      <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4
                      flex items-center justify-between">
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={goToDashboard}
        >
          <div className="w-8 h-8 bg-blue-500 rounded-lg
                          flex items-center justify-center font-bold">
            N
          </div>
          <span className="text-xl font-bold text-white">NEXUS</span>
          <span className="text-xs text-gray-400 ml-1">
            Deal Intelligence Agent
          </span>
        </div>

        {currentPage !== "dashboard" && (
          <button
            onClick={goToDashboard}
            className="text-sm text-gray-400 hover:text-white
                       border border-gray-700 px-3 py-1 rounded"
          >
            ← Back to Dashboard
          </button>
        )}
      </nav>

      {/* Pages */}
      <div className="p-6">
        {currentPage === "dashboard" && (
          <Dashboard
            onSelectClient={goToProfile}
            onDebrief={goToDebrief}
          />
        )}
        {currentPage === "profile" && (
          <ClientProfile
            client={selectedClient}
            onDebrief={goToDebrief}
          />
        )}
        {currentPage === "debrief" && (
          <DebriefInput
            client={selectedClient}
            onDone={goToDashboard}
          />
        )}
      </div>
    </div>
  )
}

export default App