import React, { useState, useEffect } from 'react'

const AvatarManager = () => {
  const [settings, setSettings] = useState({
    avatar_model: 'default_avatar',
    idle_animation: 'idle',
    listening_animation: 'listen',
    thinking_animation: 'think',
    speaking_animation: 'speak',
    lip_sync_enabled: true,
    subtitle_enabled: true
  })

  useEffect(() => {
    fetch('/api/events/active').then(r => r.json()).then(event =>
      fetch(`/api/avatar/event/${event.id}`).then(r => r.json()).then(setSettings)
    )
  }, [])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setSettings({...settings, [name]: type === 'checkbox' ? checked : value})
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const event = await (await fetch('/api/events/active')).json()
    await fetch(`/api/avatar/event/${event.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({...settings, event_id: event.id})
    })
    alert('Settings saved')
  }

  return (
    <div>
      <h1>Avatar Manager</h1>
      <form onSubmit={handleSubmit}>
        <select name="avatar_model" value={settings.avatar_model} onChange={handleChange}>
          <option value="default_avatar">Default Avatar</option>
          <option value="corporate">Corporate</option>
          <option value="museum">Museum Guide</option>
          <option value="wedding">Wedding</option>
        </select>
        <input name="idle_animation" placeholder="Idle Animation" value={settings.idle_animation} onChange={handleChange} />
        <input name="listening_animation" placeholder="Listening Animation" value={settings.listening_animation} onChange={handleChange} />
        <input name="thinking_animation" placeholder="Thinking Animation" value={settings.thinking_animation} onChange={handleChange} />
        <input name="speaking_animation" placeholder="Speaking Animation" value={settings.speaking_animation} onChange={handleChange} />
        <label><input type="checkbox" name="lip_sync_enabled" checked={settings.lip_sync_enabled} onChange={handleChange} /> Lip Sync</label>
        <label><input type="checkbox" name="subtitle_enabled" checked={settings.subtitle_enabled} onChange={handleChange} /> Subtitles</label>
        <button type="submit">Save</button>
      </form>
    </div>
  )
}

export default AvatarManager