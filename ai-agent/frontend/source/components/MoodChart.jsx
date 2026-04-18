import { useEffect, useState, useCallback } from "react"
import axios from "axios"
import {
  LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts"

const API = "http://localhost:8000"

export default function MoodChart({ clientId }) {
  const [data, setData] = useState([])

  const fetchHistory = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/brief/${clientId}`)
      const memories = res.data?.memories || []
      const chartData = memories.map((m, i) => ({
        meeting: `M${i + 1}`,
        health: m.health_score || 75
      }))
      setData(chartData)
    } catch (error) {
      console.error("Failed to load mood chart history:", error)
      setData([
        { meeting: "M1", health: 72 },
        { meeting: "M2", health: 61 },
        { meeting: "M3", health: 42 },
      ])
    }
  }, [clientId])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHistory()
    }, 0)

    return () => clearTimeout(timer)
  }, [fetchHistory])

  return (
    <ResponsiveContainer width="100%" height={160}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
        <XAxis
          dataKey="meeting"
          stroke="#6b7280"
          tick={{ fill: "#9ca3af", fontSize: 12 }}
        />
        <YAxis
          domain={[0, 100]}
          stroke="#6b7280"
          tick={{ fill: "#9ca3af", fontSize: 12 }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "#111827",
            border: "1px solid #374151",
            borderRadius: "8px",
            color: "#fff"
          }}
        />
        <Line
          type="monotone"
          dataKey="health"
          stroke="#3b82f6"
          strokeWidth={2}
          dot={{ fill: "#3b82f6", r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}