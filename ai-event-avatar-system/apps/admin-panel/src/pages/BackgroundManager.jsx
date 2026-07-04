import React, { useState, useEffect } from 'react'

const BackgroundManager = () => {
  const [settings, setSettings] = useState({
    background_image: '',
    background_video: '',
    background_color: '#000000'
  })

  useEffect(() => {
    fetch('/api/events/active').then(r => r.json()).then(event =>
      fetch(`/api/background/event/${event.id}`).then(r => r.json()).then(setSettings)
    )
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setSettings({...settings, [name]: value})
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const event = await (await fetch('/api/events/active')).json()
    await fetch(`/api/background/event/${event.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({...settings, event_id: event.id})
    })
    alert('Settings saved')
  }

  return (
    <div>
      <h1>Background Manager</h1>
      <form onSubmit={handleSubmit}>
        <input name="background_image" placeholder="Background Image Path" value={settings.background_image} onChange={handleChange} />
        <input name="background_video" placeholder="Background Video Path" value={settings.background_video} onChange={handleChange} />
        <input type="color" name="background_color" value={settings.background_color} onChange={handleChange} />
        <button type="submit">Save</button>
      </form>
    </div>
  )
}

export default BackgroundManager