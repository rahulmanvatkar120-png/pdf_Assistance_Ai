import { useAvatarStore } from '../stateStore'
import { AVATAR_STATES } from './StateMachine'

export class AnimationController {
  constructor(mixer, animations) {
    this.mixer = mixer
    this.animations = animations
    this.actions = {}
    this.currentState = AVATAR_STATES.IDLE
    this.setupAnimations()
  }

  setupAnimations() {
    Object.entries(this.animations).forEach(([name, clip]) => {
      this.actions[name] = this.mixer.clipAction(clip)
    })
  }

  transitionTo(state, withGesture = false) {
    this.currentState = state
    
    // Stop all current animations
    Object.values(this.actions).forEach(action => action.stop())

    switch (state) {
      case AVATAR_STATES.IDLE:
        this.play('idle', { loop: true, weight: 1 })
        break
      case AVATAR_STATES.VISITOR_DETECTED:
        this.play('greeting', { loop: false })
        setTimeout(() => this.play('idle', { loop: true }), 2000)
        break
      case AVATAR_STATES.LISTENING:
        this.play('listening', { loop: true })
        break
      case AVATAR_STATES.THINKING:
        this.play('thinking', { loop: true })
        break
      case AVATAR_STATES.SPEAKING:
        this.play('talking', { loop: true })
        break
      case AVATAR_STATES.HAPPY:
        this.play('happy', { loop: false })
        setTimeout(() => this.play('idle', { loop: true }), 3000)
        break
      case AVATAR_STATES.ERROR:
        this.play('idle', { loop: true })
        break
    }

    if (withGesture) {
      this.triggerRandomGesture()
    }
  }

  play(name, options = {}) {
    if (this.actions[name]) {
      this.actions[name].reset()
      if (options.loop) this.actions[name].play()
      if (options.weight) this.actions[name].weight = options.weight
    }
  }

  triggerRandomGesture() {
    const gestures = ['handGesture', 'gesture2', 'gesture3']
    const gesture = gestures[Math.floor(Math.random() * gestures.length)]
    this.play(gesture, { loop: false })
  }

  update(delta) {
    this.mixer.update(delta)
  }
}