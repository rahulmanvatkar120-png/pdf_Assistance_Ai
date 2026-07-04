import React, { useEffect, useState } from 'react'

const Dashboard = () => {
  const [health, setHealth] = useState(null)
  const [events, setEvents] = useState([])

  useEffect(() => {
    fetch('/api/system/health').then(r => r.json()).then(setHealth)
    fetch('/api/events').then(r => r.json()).then(setEvents)
  }, [])

  return (
    <div>
      <h1>Dashboard</h1>
      {health && (
        <div>
          <h2>System Status</h2>
          <p>Status: {health.status}</p>
          <p>Ollama Connected: {health.ollama ? 'Yes' : 'No'}</p>
          <p>CPU: {health.cpu_percent}%</p>
          <p>Memory: {health.memory_percent}%</p>
        </div>
      )}
      <h2>Events</h2>
      <ul>
        {events.map(e => (
          <li key={e.id}>{e.name} - {e.is_active ? 'Active' : 'Inactive'}</li>
        ))}
      </ul>
    </div>
  )
}

export default Dashboard