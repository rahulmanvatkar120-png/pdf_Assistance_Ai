import React, { useState, useEffect } from 'react'

const VoiceManager = () => {
  const [settings, setSettings] = useState({
    stt_model: 'base',
    tts_model: 'en_US-ryan-medium',
    silence_timeout: 3.0,
    voice_speed: 1.0,
    voice_pitch: 1.0
  })

  useEffect(() => {
    fetch('/api/events/active').then(r => r.json()).then(event =>
      fetch(`/api/voice/event/${event.id}`).then(r => r.json()).then(setSettings)
    )
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setSettings({...settings, [name]: parseFloat(value) || value})
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const event = await (await fetch('/api/events/active')).json()
    await fetch(`/api/voice/event/${event.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({...settings, event_id: event.id})
    })
    alert('Settings saved')
  }

  return (
    <div>
      <h1>Voice Manager</h1>
      <form onSubmit={handleSubmit}>
        <select name="stt_model" value={settings.stt_model} onChange={handleChange}>
          <option value="tiny">Tiny (fastest)</option>
          <option value="base">Base</option>
          <option value="small">Small</option>
          <option value="medium">Medium</option>
          <option value="large">Large</option>
        </select>
        <input name="tts_model" placeholder="TTS Model" value={settings.tts_model} onChange={handleChange} />
        <input type="number" step="0.1" name="silence_timeout" value={settings.silence_timeout} onChange={handleChange} placeholder="Silence Timeout (s)" />
        <input type="number" step="0.1" name="voice_speed" value={settings.voice_speed} onChange={handleChange} placeholder="Voice Speed" />
        <input type="number" step="0.1" name="voice_pitch" value={settings.voice_pitch} onChange={handleChange} placeholder="Voice Pitch" />
        <button type="submit">Save</button>
      </form>
    </div>
  )
}

export default VoiceManager