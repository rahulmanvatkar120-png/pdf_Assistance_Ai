import React, { useState, useEffect } from 'react'
import { UI } from '../components/UI'
import { AdminPanel } from '../components/AdminPanel'
import { useAvatarStore } from './stateStore'
import { AVATAR_STATES } from './controllers/StateMachine'

export const AvatarScene = () => {
  const currentState = useAvatarStore(state => state.currentState)
  const [ws, setWs] = useState(null)
  const [activeEventId, setActiveEventId] = useState('-2649708')
  const [connectionStatus, setConnectionStatus] = useState('Connecting...')
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    fetch('/api/events/active')
      .then(r => r.json())
      .then(data => setActiveEventId(data.id))
      .catch(() => setActiveEventId('-2649708'))

    const websocket = new WebSocket('ws://localhost:8000/ws/avatar/avatar')
    websocket.onopen = () => {
      setConnected(true)
      setConnectionStatus('Connected')
    }
    websocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        if (data.type === 'response') {
          useAvatarStore.getState().setState(AVATAR_STATES.SPEAKING)
          useAvatarStore.getState().setSubtitles(data.text)
        }
      } catch (error) {
        console.error('WebSocket message error:', error)
      }
    }
    websocket.onclose = () => {
      setConnected(false)
      setConnectionStatus('Disconnected')
    }
    websocket.onerror = () => {
      setConnected(false)
      setConnectionStatus('Connection error')
    }

    setWs(websocket)
    return () => websocket.close()
  }, [])

  return (
    <div style={{
      minHeight: '100vh',
      padding: '40px 24px',
      background: 'linear-gradient(180deg, #06111d 0%, #0b1b31 100%)',
      color: '#f8fafc',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '32px'
    }}>
      <header style={{ textAlign: 'center', maxWidth: '920px', width: '100%' }}>
        <p style={{
          margin: 0,
          letterSpacing: '0.28em',
          textTransform: 'uppercase',
          color: '#7dd3fc',
          fontSize: '0.85rem',
          fontWeight: 700
        }}>
          AI Event Avatar System
        </p>
        <h1 style={{
          margin: '18px 0 0',
          fontSize: 'clamp(2.2rem, 5vw, 4rem)',
          lineHeight: 1.02,
          fontWeight: 800
        }}>
          Clean event experience
        </h1>
        <p style={{
          margin: '18px auto 0',
          maxWidth: '720px',
          color: '#cbd5e1',
          fontSize: '1.05rem',
          lineHeight: 1.75
        }}>
          This interface removes the 3D model and focuses on clear event questions, responses, and system status.
        </p>
      </header>

      <section style={{
        width: '100%',
        maxWidth: '960px',
        display: 'grid',
        gap: '24px'
      }}>
        <div style={{
          padding: '28px',
          borderRadius: '28px',
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(148,163,184,0.16)',
          boxShadow: '0 40px 120px rgba(0,0,0,0.2)'
        }}>
          <div style={{
            display: 'grid',
            gap: '16px',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))'
          }}>
            <div>
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8' }}>Active event ID</p>
              <p style={{ margin: '8px 0 0', fontSize: '1.1rem', fontWeight: 700 }}>{activeEventId}</p>
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8' }}>Connection status</p>
              <p style={{
                margin: '8px 0 0',
                fontSize: '1.1rem',
                fontWeight: 700,
                color: connected ? '#34d399' : '#fb7185'
              }}>{connectionStatus}</p>
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#94a3b8' }}>Current avatar state</p>
              <p style={{ margin: '8px 0 0', fontSize: '1.1rem', fontWeight: 700 }}>{currentState}</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gap: '24px' }}>
          <UI ws={ws} eventId={activeEventId} />
          <AdminPanel activeEventId={activeEventId} onActiveEventChanged={setActiveEventId} />
        </div>
      </section>

      <footer style={{ color: '#94a3b8', fontSize: '0.95rem', textAlign: 'center', display: 'grid', gap: '6px' }}>
        <span>Powered by local event data and offline AI services.</span>
        <span>Developed by Rahul Manvatkar</span>
      </footer>
    </div>
  )
}
