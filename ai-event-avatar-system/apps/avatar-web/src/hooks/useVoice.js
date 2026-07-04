import { useEffect, useRef, useState } from 'react'

export const useVoice = () => {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const recognitionRef = useRef(null)

  useEffect(() => {
    // Web Speech API for browser-based STT
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = 'en-US'
      
      recognitionRef.current.onresult = (event) => {
        const text = event.results[0][0].transcript
        setTranscript(text)
      }
      
      recognitionRef.current.onend = () => {
        setIsListening(false)
      }
    }
  }, [])

  const startListening = () => {
    if (recognitionRef.current) {
      setTranscript('')
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      setIsListening(false)
    }
  }

  const speak = async (text) => {
    // Use backend TTS
    try {
      const response = await fetch('/api/voice/tts?event_id=55516554', {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: text
      })
      const data = await response.json()
      if (data.audio_path) {
        const audio = new Audio(data.audio_path)
        audio.play()
      }
    } catch (e) {
      console.error('TTS failed:', e)
      // Fallback to browser TTS
      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(text)
        window.speechSynthesis.speak(utter)
      }
    }
  }

  return { isListening, transcript, startListening, stopListening, speak }
}