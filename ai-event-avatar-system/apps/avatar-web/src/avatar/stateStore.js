import { create } from 'zustand'

export const useAvatarStore = create((set, get) => ({
  currentState: 'IDLE',
  emotion: 'neutral',
  isListening: false,
  isSpeaking: false,
  subtitles: '',
  targetVisemes: {
    jawOpen: 0,
    mouthSmile: 0,
    mouthFunnel: 0,
    mouthPucker: 0,
    mouthClose: 0,
    mouthWide: 0
  },
  currentVisemes: {
    jawOpen: 0,
    mouthSmile: 0,
    mouthFunnel: 0,
    mouthPucker: 0,
    mouthClose: 0,
    mouthWide: 0
  },
  eyeState: {
    left: 0,
    right: 0,
    blink: 0
  },
  gestures: [],
  
  setState: (state) => set({ currentState: state }),
  
  setEmotion: (emotion) => set({ emotion }),
  
  setSubtitles: (text) => set({ subtitles: text }),
  
  setVisemes: (visemes) => set((state) => ({
    targetVisemes: visemes
  })),
  
  updateVisemes: (delta) => set((state) => {
    const newVisemes = {}
    Object.keys(state.currentVisemes).forEach(key => {
      const target = state.targetVisemes[key] || 0
      const current = state.currentVisemes[key] || 0
      newVisemes[key] = current + (target - current) * delta * 10
    })
    return { currentVisemes: newVisemes }
  }),
  
  triggerGesture: (gesture) => set((state) => ({
    gestures: [...state.gestures, { id: Date.now(), name: gesture, time: 0 }]
  }))
}))