import React, { useState, useEffect } from 'react'

const BehaviourControl = () => {
  const [settings, setSettings] = useState({
    blocked_topics: 'personal data, passwords, hacking, illegal activities',
    fallback_message: 'I am here to help you with this event. You can ask me about the schedule, venue, exhibits, products, speakers, or experience zones.',
    max_context_length: 5,
    temperature: 0.7
  })

  useEffect(() => {
    fetch('/api/events/active').then(r => r.json()).then(event =>
      fetch(`/api/behaviour/event/${event.id}`).then(r => r.json()).then(setSettings)
    )
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setSettings({...settings, [name]: name === 'temperature' ? parseFloat(value) : value})
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const event = await (await fetch('/api/events/active')).json()
    await fetch(`/api/behaviour/event/${event.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({...settings, event_id: event.id})
    })
    alert('Settings saved')
  }

  return (
    <div>
      <h1>Behaviour Control</h1>
      <form onSubmit={handleSubmit}>
        <textarea name="blocked_topics" value={settings.blocked_topics} onChange={handleChange} placeholder="Blocked Topics (comma separated)" />
        <textarea name="fallback_message" value={settings.fallback_message} onChange={handleChange} placeholder="Fallback Message" />
        <input type="number" name="max_context_length" value={settings.max_context_length} onChange={handleChange} placeholder="Max Context Length" />
        <input type="number" step="0.1" name="temperature" value={settings.temperature} onChange={handleChange} placeholder="Temperature" />
        <button type="submit">Save</button>
      </form>
    </div>
  )
}

export default BehaviourControl