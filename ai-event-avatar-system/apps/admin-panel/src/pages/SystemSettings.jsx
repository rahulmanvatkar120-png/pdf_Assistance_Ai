import React from 'react'

const SystemSettings = () => {
  return (
    <div>
      <h1>System Settings</h1>
      <div style={{ marginBottom: '20px' }}>
        <h3>System Information</h3>
        <ul>
          <li>App Name: AI Event Avatar System</li>
          <li>Version: 1.0.0</li>
          <li>Platform: Windows</li>
        </ul>
      </div>
      <div>
        <h3>Environment Variables</h3>
        <p>Configure in .env file at project root</p>
      </div>
    </div>
  )
}

export default SystemSettings