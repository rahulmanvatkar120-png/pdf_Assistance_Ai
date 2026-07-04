import { useAvatarStore } from '../stateStore'

export class GestureController {
  constructor(animationController) {
    this.animCtrl = animationController
    this.gestureQueue = []
    this.lastGestureTime = 0
    this.gestures = {
      wave: { weight: 1.0, duration: 2000 },
      handExplanation: { weight: 0.8, duration: 3000 },
      openPalm: { weight: 0.7, duration: 2500 },
      pointing: { weight: 0.9, duration: 2000 },
      nodding: { weight: 0.6, duration: 1500 }
    }
  }

  triggerRandomGesture() {
    const now = Date.now()
    if (now - this.lastGestureTime < 5000) return
    
    this.lastGestureTime = now
    const gestureNames = Object.keys(this.gestures)
    const gesture = gestureNames[Math.floor(Math.random() * gestureNames.length)]
    
    useAvatarStore.getState().triggerGesture(gesture)
    this.playGesture(gesture)
  }

  playGesture(name) {
    try {
      this.animCtrl.play(name, { loop: false })
    } catch (e) {
      console.warn('Gesture not available:', name)
    }
  }

  queueGesture(name, delay = 0) {
    this.gestureQueue.push({ name, delay: Date.now() + delay })
  }

  update() {
    const now = Date.now()
    this.gestureQueue = this.gestureQueue.filter(g => {
      if (now >= g.delay) {
        this.playGesture(g.name)
        return false
      }
      return true
    })
  }
}