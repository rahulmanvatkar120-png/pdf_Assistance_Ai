import React, { useEffect, useState } from 'react'

export const AdminPanel = ({ activeEventId, onActiveEventChanged }) => {
  const [events, setEvents] = useState([])
  const [formData, setFormData] = useState({ name: '', description: '', venue: '', date: '' })
  const [uploadStatus, setUploadStatus] = useState('')
  const [documents, setDocuments] = useState([])
  const [activeDocument, setActiveDocument] = useState(null)
  const [status, setStatus] = useState('Ready')

  useEffect(() => {
    loadEvents()
  }, [])

  useEffect(() => {
    if (activeEventId) {
      loadDocuments()
    }
  }, [activeEventId])

  const loadEvents = () => {
    fetch('/api/events')
      .then(r => r.json())
      .then(setEvents)
      .catch(() => setEvents([]))
  }

  const loadDocuments = async () => {
    try {
      const res = await fetch(`/api/knowledge/documents?event_id=${activeEventId}`)
      const docs = await res.json()
      setDocuments(docs)
    } catch (error) {
      setDocuments([])
    }

    try {
      const res = await fetch(`/api/knowledge/active-document?event_id=${activeEventId}`)
      const data = await res.json()
      setActiveDocument(data.active_document)
    } catch (error) {
      setActiveDocument(null)
    }
  }

  const createEvent = async (e) => {
    e.preventDefault()
    setStatus('Creating event...')
    try {
      await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          description: formData.description || undefined,
          venue: formData.venue || undefined,
          date: formData.date || undefined
        })
      })
      setFormData({ name: '', description: '', venue: '', date: '' })
      setStatus('Event created successfully')
      loadEvents()
    } catch (error) {
      setStatus('Failed to create event')
    }
  }

  const handleSetActive = async (eventId) => {
    setStatus('Updating active event...')
    try {
      await fetch(`/api/events/${eventId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: true })
      })
      setStatus('Active event updated')
      onActiveEventChanged?.(eventId)
      loadEvents()
    } catch (error) {
      setStatus('Failed to update active event')
    }
  }

  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    if (!file || !activeEventId) return

    if (!['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'text/markdown', 'text/html'].includes(file.type) && !file.name.toLowerCase().endsWith('.pdf')) {
      setUploadStatus('Unsupported file type. Please upload PDF, DOCX, TXT, MD, or HTML.')
      return
    }

    setUploadStatus('Uploading file...')

    const formDataUpload = new FormData()
    formDataUpload.append('file', file)

    try {
      const res = await fetch(`/api/knowledge/upload?event_id=${activeEventId}`, {
        method: 'POST',
        body: formDataUpload
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.detail || 'Upload failed')
      }
      setUploadStatus(`Uploaded ${data.filename} (${data.chunk_count} chunks)`)
      loadDocuments()
    } catch (error) {
      setUploadStatus(error.message || 'Upload failed')
    }
  }

  const handleSetActiveDocument = async (documentId) => {
    try {
      const res = await fetch('/api/knowledge/active-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_id: activeEventId, document_id: documentId })
      })
      if (!res.ok) throw new Error('Failed to set active document')
      setActiveDocument({ document_id: documentId })
      setStatus('Active document selected')
      loadDocuments()
    } catch (error) {
      setStatus(error.message || 'Failed to set active document')
    }
  }

  return (
    <div style={{
      borderRadius: '28px',
      padding: '28px',
      background: 'rgba(15, 23, 42, 0.95)',
      border: '1px solid rgba(148, 163, 184, 0.24)',
      boxShadow: '0 30px 80px rgba(0, 0, 0, 0.18)',
      display: 'grid',
      gap: '22px'
    }}>
      <div>
        <p style={{ margin: 0, fontSize: '0.95rem', color: '#94a3b8' }}>Admin controls</p>
        <h2 style={{ margin: '10px 0 0', fontSize: '1.6rem', color: '#f8fafc' }}>Event management</h2>
      </div>

      <form onSubmit={createEvent} style={{ display: 'grid', gap: '14px' }}>
        <input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Event name"
          required
          style={inputStyle}
        />
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Description"
          rows={3}
          style={textareaStyle}
        />
        <div style={{ display: 'grid', gap: '12px', gridTemplateColumns: '1fr 1fr' }}>
          <input
            value={formData.venue}
            onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
            placeholder="Venue"
            style={inputStyle}
          />
          <input
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            placeholder="Date"
            style={inputStyle}
          />
        </div>
        <button type="submit" style={buttonStyle}>Create event</button>
      </form>

      <div style={{ display: 'grid', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ margin: 0, fontSize: '1rem', color: '#e2e8f0' }}>Existing events</p>
          <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>{status}</span>
        </div>
        <div style={{ display: 'grid', gap: '12px' }}>
          {events.map(event => (
            <div key={event.id} style={{
              padding: '16px',
              borderRadius: '20px',
              background: event.id === activeEventId ? 'rgba(56, 189, 248, 0.18)' : 'rgba(255,255,255,0.04)',
              border: event.id === activeEventId ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid rgba(148, 163, 184, 0.14)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <p style={{ margin: 0, fontWeight: 700, color: '#f8fafc' }}>{event.name}</p>
                  <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: '0.95rem' }}>{event.description || 'No description'}</p>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  {event.id === activeEventId ? (
                    <span style={{ color: '#34d399', fontWeight: 700 }}>Active</span>
                  ) : (
                    <button type="button" onClick={() => handleSetActive(event.id)} style={secondaryButtonStyle}>Set active</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '22px', borderRadius: '24px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(148, 163, 184, 0.16)' }}>
        <p style={{ margin: 0, fontSize: '0.95rem', color: '#94a3b8' }}>Upload PDF / Document</p>
        <div style={{ marginTop: '14px', display: 'grid', gap: '14px' }}>
          <input
            type="file"
            accept=".pdf,.docx,.txt,.md,.html"
            onChange={handleFileUpload}
            style={{
              padding: '12px',
              color: '#f8fafc',
              background: '#0f172a',
              borderRadius: '14px',
              border: '1px solid rgba(148, 163, 184, 0.18)'
            }}
          />
          {uploadStatus && <p style={{ margin: 0, color: '#94a3b8' }}>{uploadStatus}</p>}
        </div>
      </div>

      <div style={{ display: 'grid', gap: '12px' }}>
        <p style={{ margin: 0, fontSize: '1rem', color: '#e2e8f0' }}>Uploaded documents</p>
        {documents.length === 0 ? (
          <p style={{ margin: 0, color: '#94a3b8' }}>No documents uploaded for this event yet.</p>
        ) : (
          documents.map(doc => (
            <div key={doc.document_id} style={{
              padding: '16px',
              borderRadius: '20px',
              background: doc.document_id === activeDocument?.document_id ? 'rgba(56, 189, 248, 0.18)' : 'rgba(255,255,255,0.04)',
              border: doc.document_id === activeDocument?.document_id ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid rgba(148, 163, 184, 0.14)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
                <div>
                  <p style={{ margin: 0, color: '#f8fafc', fontWeight: 700 }}>{doc.filename}</p>
                  <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: '0.95rem' }}>
                    {doc.chunk_count || 0} chunks • {doc.upload_time ? `Uploaded ${new Date(doc.upload_time).toLocaleString()}` : 'Upload time unavailable'}
                  </p>
                </div>
                <div>
                  {doc.document_id === activeDocument?.document_id ? (
                    <span style={{ color: '#34d399', fontWeight: 700 }}>Active</span>
                  ) : (
                    <button type="button" onClick={() => handleSetActiveDocument(doc.document_id)} style={secondaryButtonStyle}>Set active</button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

const inputStyle = {
  width: '100%',
  padding: '14px 16px',
  borderRadius: '16px',
  border: '1px solid rgba(148, 163, 184, 0.18)',
  background: '#0f172a',
  color: '#f8fafc',
  outline: 'none'
}

const textareaStyle = {
  width: '100%',
  padding: '14px 16px',
  borderRadius: '16px',
  border: '1px solid rgba(148, 163, 184, 0.18)',
  background: '#0f172a',
  color: '#f8fafc',
  resize: 'vertical',
  outline: 'none'
}

const buttonStyle = {
  width: 'fit-content',
  padding: '14px 22px',
  borderRadius: '18px',
  border: 'none',
  background: 'linear-gradient(90deg, #38bdf8, #0ea5e9)',
  color: '#fff',
  cursor: 'pointer',
  fontWeight: 700
}

const secondaryButtonStyle = {
  padding: '10px 16px',
  borderRadius: '16px',
  border: '1px solid rgba(56, 189, 248, 0.4)',
  background: 'transparent',
  color: '#38bdf8',
  cursor: 'pointer',
  fontWeight: 700
}
