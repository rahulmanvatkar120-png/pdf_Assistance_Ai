import React, { useState, useEffect } from 'react'

const KnowledgeBase = () => {
  const [files, setFiles] = useState([])
  const [activeEvent, setActiveEvent] = useState('-2649708') // Toyhire event
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [activeDocument, setActiveDocument] = useState(null)
  const [testQuestion, setTestQuestion] = useState('')
  const [testAnswer, setTestAnswer] = useState('')
  const [uploadStatus, setUploadStatus] = useState('')

  useEffect(() => {
    loadDocuments()
  }, [])

  const loadDocuments = async () => {
    try {
      const res = await fetch(`/api/knowledge/documents?event_id=${activeEvent}`)
      const docs = await res.json()
      setFiles(docs)
      console.log('Loaded documents:', docs)
    } catch (e) {
      console.error('Failed to load documents:', e)
      setFiles([])
    }

    try {
      const res = await fetch(`/api/knowledge/active-document?event_id=${activeEvent}`)
      const data = await res.json()
      setActiveDocument(data.active_document)
    } catch (e) {
      console.error('Failed to load active document:', e)
    }
  }

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    
    setUploadStatus('Uploading...')
    
    const formData = new FormData()
    formData.append('file', file)
    
    try {
      const res = await fetch(`/api/knowledge/upload?event_id=${activeEvent}`, {
        method: 'POST',
        body: formData
      })
      const data = await res.json()
      setUploadStatus(`Uploaded: ${data.filename} (${data.chunk_count} chunks)`)
      loadDocuments()
    } catch (err) {
      setUploadStatus('Upload failed')
    }
  }

  const handleSelectActive = async (doc) => {
    try {
      await fetch('/api/knowledge/active-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event_id: activeEvent, document_id: doc.document_id })
      })
      setActiveDocument(doc)
    } catch (e) {
      console.error('Failed to set active document:', e)
    }
  }

  const handleTestQuestion = async () => {
    if (!testQuestion.trim()) return
    
    try {
      const res = await fetch('/api/ask/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: testQuestion, event_id: activeEvent })
      })
      const data = await res.json()
      setTestAnswer(data.answer)
    } catch (e) {
      setTestAnswer('Error: ' + e.message)
    }
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>PDF Knowledge Upload & Session Selection</h1>
      
      <div style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h3>Upload New PDF</h3>
        <input type="file" accept=".pdf,.docx,.txt,.md,.html" onChange={handleUpload} />
        {uploadStatus && <p style={{ marginTop: '10px', color: '#666' }}>{uploadStatus}</p>}
      </div>

      <div style={{ marginBottom: '30px' }}>
        <h3>Uploaded PDFs for Event: {activeEvent}</h3>
        <p style={{ color: '#0066cc', fontWeight: 'bold' }}>Current Active: {activeDocument?.filename || 'None selected'}</p>
        <button onClick={loadDocuments} style={{ marginBottom: '10px', padding: '8px 16px' }}>Refresh List</button>
        
        {files.length === 0 ? (
          <p>No PDFs uploaded yet. Upload one to get started.</p>
        ) : (
          <div style={{ display: 'grid', gap: '10px' }}>
            {files.map((f, i) => (
              <div key={i} style={{
                padding: '15px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                backgroundColor: activeDocument?.document_id === f.document_id ? '#e6f7ff' : '#fff'
              }}>
                <strong>{f.filename}</strong>
                <span style={{ marginLeft: '10px', color: '#666' }}>
                  ({f.chunk_count || 0} chunks, {f.status})
                </span>
                <br />
                <small>Uploaded: {f.upload_time}</small>
                <br />
                <button 
                  onClick={() => handleSelectActive(f)}
                  style={{
                    marginTop: '8px',
                    padding: '6px 12px',
                    backgroundColor: activeDocument?.document_id === f.document_id ? '#52c41a' : '#1890ff',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  {activeDocument?.document_id === f.document_id ? '✓ Active' : 'Select as Active'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ padding: '20px', border: '1px solid #ccc', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
        <h3>Test Active Knowledge</h3>
        <input
          type="text"
          placeholder="Ask a question..."
          value={testQuestion}
          onChange={e => setTestQuestion(e.target.value)}
          style={{ width: '70%', padding: '10px', marginRight: '10px' }}
        />
        <button onClick={handleTestQuestion} style={{ padding: '10px 20px' }}>Ask</button>
        {testAnswer && (
          <div style={{ marginTop: '15px', padding: '15px', backgroundColor: 'white', borderRadius: '4px' }}>
            <strong>Answer:</strong>
            <p>{testAnswer}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default KnowledgeBase