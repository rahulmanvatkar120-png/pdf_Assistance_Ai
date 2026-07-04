import React from 'react'
import { Link, useLocation } from 'react-router-dom'

const Layout = ({ children }) => {
  const location = useLocation()
  const navItems = [
    { path: '/', label: 'Dashboard' },
    { path: '/events', label: 'Event Setup' },
    { path: '/knowledge', label: 'Knowledge Base' },
    { path: '/avatar', label: 'Avatar Manager' },
    { path: '/voice', label: 'Voice Manager' },
    { path: '/background', label: 'Background' },
    { path: '/behaviour', label: 'Behaviour' },
    { path: '/test', label: 'Test Console' },
    { path: '/logs', label: 'Logs' },
    { path: '/settings', label: 'Settings' }
  ]

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <nav style={{ width: '200px', background: '#1a1a2e', color: '#fff', padding: '20px' }}>
        <h2 style={{ marginBottom: '20px' }}>AI Avatar Admin</h2>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {navItems.map(item => (
            <li key={item.path}>
              <Link 
                to={item.path} 
                style={{ 
                  display: 'block', 
                  padding: '10px', 
                  color: location.pathname === item.path ? '#4fc3f7' : '#fff',
                  textDecoration: 'none'
                }}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <main style={{ flex: 1, padding: '20px', background: '#0f0f1a', color: '#fff' }}>
        {children}
      </main>
    </div>
  )
}

export default Layout