import React, { useState, useEffect } from 'react'
import { useAvatarStore } from '../avatar/stateStore'
import { AVATAR_STATES } from '../avatar/controllers/StateMachine'

export const UI = ({ ws, eventId: propEventId }) => {
  const [question, setQuestion] = useState('')
  const { subtitles, setState } = useAvatarStore()
  const [activeEventId, setActiveEventId] = useState(propEventId || '-2649708')
  const [activeDocument, setActiveDocument] = useState(null)
  const [statusMessage, setStatusMessage] = useState('Ready')

  useEffect(() => {
    if (!propEventId) {
      fetch('/api/events/active')
        .then(r => r.json())
        .then(data => setActiveEventId(data.id))
        .catch(() => setActiveEventId('-2649708'))
    }

    if (activeEventId) {
      fetch(`/api/knowledge/active-document?event_id=${activeEventId}`)
        .then(r => r.json())
        .then(data => setActiveDocument(data.active_document))
        .catch(() => setActiveDocument(null))
    }
  }, [activeEventId, propEventId])

  const handleAsk = () => {
    const eventId = activeEventId
    if (!question.trim()) {
      setStatusMessage('Enter a question to continue.')
      return
    }

    const payload = { question, event_id: eventId }
    const useWs = ws && ws.readyState === WebSocket.OPEN

    setStatusMessage('Sending question...')

    if (useWs) {
      ws.send(JSON.stringify({ type: 'question', text: question, event_id: eventId }))
      setQuestion('')
      setStatusMessage('Awaiting response...')
      return
    }

    fetch('/api/ask/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(r => r.json())
      .then(data => {
        useAvatarStore.getState().setSubtitles(data.answer)
        setState(AVATAR_STATES.SPEAKING)
        setStatusMessage('Response received')
        if (data.audio_path) {
          const audioUrl = data.audio_path.startsWith('/') ? `http://localhost:8000${data.audio_path}` : data.audio_path
          const audio = new Audio(audioUrl)
          audio.play()
          audio.onended = () => setState(AVATAR_STATES.IDLE)
        }
      })
      .catch(() => {
        setStatusMessage('Failed to get response. Please try again.')
      })

    setQuestion('')
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleAsk()
  }

  return (
    <div style={{
      width: '100%',
      maxWidth: '720px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '18px'
    }}>
      <div style={{
        padding: '20px 24px',
        background: 'rgba(56, 189, 248, 0.14)',
        color: '#e0f2fe',
        borderRadius: '24px',
        border: '1px solid rgba(56, 189, 248, 0.22)',
        fontSize: '0.95rem',
        fontWeight: 600,
        textAlign: 'center'
      }}>
        Knowledge Source: {activeDocument?.filename || 'Full Event Knowledge'}
      </div>

      {subtitles && (
        <div style={{
          background: 'rgba(15, 23, 42, 0.96)',
          color: '#e2e8f0',
          padding: '26px',
          borderRadius: '26px',
          border: '1px solid rgba(148, 163, 184, 0.16)',
          textAlign: 'center',
          fontSize: '1.05rem',
          lineHeight: 1.75
        }}>
          {subtitles}
        </div>
      )}

      <div style={{
        display: 'grid',
        gap: '14px'
      }}>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about the event..."
          style={{
            width: '100%',
            padding: '18px 22px',
            fontSize: '17px',
            borderRadius: '18px',
            border: '1px solid rgba(148, 163, 184, 0.18)',
            outline: 'none',
            background: '#0f172a',
            color: '#f8fafc',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)'
          }}
        />
        <button onClick={handleAsk} style={{
          width: '100%',
          padding: '18px 20px',
          fontSize: '17px',
          borderRadius: '18px',
          border: 'none',
          background: 'linear-gradient(90deg, #38bdf8, #60a5fa)',
          color: 'white',
          cursor: 'pointer',
          fontWeight: 700,
          boxShadow: '0 16px 30px rgba(56, 189, 248, 0.22)'
        }}>
          Ask question
        </button>
      </div>

      <p style={{ margin: 0, color: '#94a3b8', fontSize: '0.95rem', textAlign: 'center' }}>{statusMessage}</p>
    </div>
  )
}
