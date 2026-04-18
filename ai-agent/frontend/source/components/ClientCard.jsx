export default function ClientCard({ client, onSelect, onDebrief }) {
  const colorMap = {
    red: {
      border: "border-red-800",
      badge: "bg-red-900 text-red-300",
      score: "text-red-400",
      dot: "bg-red-500"
    },
    yellow: {
      border: "border-yellow-800",
      badge: "bg-yellow-900 text-yellow-300",
      score: "text-yellow-400",
      dot: "bg-yellow-500"
    },
    green: {
      border: "border-green-800",
      badge: "bg-green-900 text-green-300",
      score: "text-green-400",
      dot: "bg-green-500"
    }
  }

  const colors = colorMap[client.color] || colorMap.green

  const stageLabel = {
    discovery: "Discovery",
    evaluation: "Evaluation",
    proposal: "Proposal",
    negotiation: "Negotiation",
    closing: "Closing"
  }

  return (
    <div className={`bg-gray-900 border ${colors.border}
                     rounded-xl p-5 flex items-center
                     justify-between hover:bg-gray-800
                     transition-all duration-200`}>

      {/* Left — Company Info */}
      <div className="flex items-center gap-4">
        <div className={`w-3 h-3 rounded-full ${colors.dot}`} />
        <div>
          <h3 className="text-lg font-semibold text-white">
            {client.company}
          </h3>
          <p className="text-sm text-gray-400">
            {client.contact}
          </p>
        </div>
      </div>

      {/* Middle — Deal Info */}
      <div className="flex items-center gap-6">
        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">Stage</div>
          <span className={`text-xs px-2 py-1 rounded
                            font-medium ${colors.badge}`}>
            {stageLabel[client.deal_stage] || client.deal_stage}
          </span>
        </div>

        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">Top Blocker</div>
          <div className="text-sm text-gray-300 max-w-48 truncate">
            {client.top_blocker === "None"
              ? "✅ No blockers"
              : `⚠️ ${client.top_blocker}`}
          </div>
        </div>

        <div className="text-center">
          <div className="text-xs text-gray-500 mb-1">Deal Health</div>
          <div className={`text-2xl font-bold ${colors.score}`}>
            {client.health_score}
            <span className="text-sm font-normal text-gray-500">
              /100
            </span>
          </div>
        </div>
      </div>

      {/* Right — Actions */}
      <div className="flex gap-2">
        <button
          onClick={onSelect}
          className="bg-blue-600 hover:bg-blue-500 text-white
                     text-sm px-4 py-2 rounded-lg transition-colors"
        >
          View Brief
        </button>
        <button
          onClick={onDebrief}
          className="bg-gray-700 hover:bg-gray-600 text-white
                     text-sm px-4 py-2 rounded-lg transition-colors"
        >
          + Debrief
        </button>
      </div>

    </div>
  )
}