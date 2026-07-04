import React, { useState, useRef } from 'react'

const TestConsole = () => {
  const [question, setQuestion] = useState('')
  const [response, setResponse] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [audioUrl, setAudioUrl] = useState('')
  const [eventId, setEventId] = useState('-2649708') // Toyhire event

  const handleAsk = async () => {
    let currentEventId = eventId
    try {
      const event = await (await fetch('/api/events/active')).json()
      currentEventId = event.id
      setEventId(event.id)
    } catch (e) {
      // Fallback to Toyhire event
    }
    
    const res = await fetch('/api/knowledge/search?event_id=' + currentEventId + '&query=' + question)
    const data = await res.json()
    const context = data.results?.[0]?.join(' ') || ''
    
    const answer = await fetch('/api/ask/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, event_id: currentEventId })
    })
    const ans = await answer.json()
    setResponse(ans.answer)
  }

  return (
    <div>
      <h1>Test Console</h1>
      <input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask a question..." />
      <button onClick={handleAsk}>Ask</button>
      {response && <div style={{ marginTop: '20px' }}><strong>Response:</strong> {response}</div>}
    </div>
  )
}

export default TestConsole