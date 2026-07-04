import React, { useState, useEffect } from 'react'

const Logs = () => {
  const [logs, setLogs] = useState([])

  useEffect(() => {
    fetch('/api/logs?limit=100').then(r => r.json()).then(setLogs)
  }, [])

  return (
    <div>
      <h1>Logs</h1>
      <button onClick={() => fetch('/api/logs', {method: 'DELETE'}).then(() => setLogs([]))}>Clear Logs</button>
      <ul>
        {logs.map(log => (
          <li key={log.id} style={{ marginBottom: '10px' }}>
            <strong>{log.level}</strong> [{new Date(log.timestamp).toLocaleTimeString()}] {log.message}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Logs