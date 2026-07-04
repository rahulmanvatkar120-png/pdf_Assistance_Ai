import React, { useState, useEffect } from 'react'

const EventSetup = () => {
  const [events, setEvents] = useState([])
  const [currentEvent, setCurrentEvent] = useState(null)
  const [formData, setFormData] = useState({
    name: '', description: '', venue: '', date: '',
    schedule: '', speaker_list: '', product_info: '',
    exhibit_info: '', experience_zones: ''
  })

  useEffect(() => {
    fetch('/api/events').then(r => r.json()).then(setEvents)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    await fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
    window.location.reload()
  }

  const handleSetActive = async (id) => {
    await fetch(`/api/events/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: true })
    })
    window.location.reload()
  }

  return (
    <div>
      <h1>Event Setup</h1>
      <form onSubmit={handleSubmit}>
        <input placeholder="Event Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
        <textarea placeholder="Description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
        <input placeholder="Venue" value={formData.venue} onChange={e => setFormData({...formData, venue: e.target.value})} />
        <input placeholder="Date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
        <textarea placeholder="Schedule" value={formData.schedule} onChange={e => setFormData({...formData, schedule: e.target.value})} />
        <textarea placeholder="Speakers" value={formData.speaker_list} onChange={e => setFormData({...formData, speaker_list: e.target.value})} />
        <textarea placeholder="Products" value={formData.product_info} onChange={e => setFormData({...formData, product_info: e.target.value})} />
        <textarea placeholder="Exhibits" value={formData.exhibit_info} onChange={e => setFormData({...formData, exhibit_info: e.target.value})} />
        <textarea placeholder="Experience Zones" value={formData.experience_zones} onChange={e => setFormData({...formData, experience_zones: e.target.value})} />
        <button type="submit">Create Event</button>
      </form>
      <h2>Existing Events</h2>
      <ul>
        {events.map(e => (
          <li key={e.id}>
            {e.name} - {e.is_active ? 'Active' : <button onClick={() => handleSetActive(e.id)}>Set Active</button>}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default EventSetup