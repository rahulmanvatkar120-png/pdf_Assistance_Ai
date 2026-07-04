export const AVATAR_STATES = {
  IDLE: 'IDLE',
  VISITOR_DETECTED: 'VISITOR_DETECTED',
  LISTENING: 'LISTENING',
  THINKING: 'THINKING',
  SPEAKING: 'SPEAKING',
  HAPPY: 'HAPPY',
  ERROR: 'ERROR'
}

export class StateMachine {
  constructor() {
    this.currentState = AVATAR_STATES.IDLE
    this.transitions = {
      [AVATAR_STATES.IDLE]: [AVATAR_STATES.VISITOR_DETECTED, AVATAR_STATES.LISTENING],
      [AVATAR_STATES.VISITOR_DETECTED]: [AVATAR_STATES.LISTENING, AVATAR_STATES.IDLE],
      [AVATAR_STATES.LISTENING]: [AVATAR_STATES.THINKING, AVATAR_STATES.IDLE, AVATAR_STATES.SPEAKING],
      [AVATAR_STATES.THINKING]: [AVATAR_STATES.SPEAKING, AVATAR_STATES.IDLE, AVATAR_STATES.ERROR],
      [AVATAR_STATES.SPEAKING]: [AVATAR_STATES.IDLE, AVATAR_STATES.LISTENING, AVATAR_STATES.HAPPY],
      [AVATAR_STATES.HAPPY]: [AVATAR_STATES.IDLE, AVATAR_STATES.SPEAKING],
      [AVATAR_STATES.ERROR]: [AVATAR_STATES.IDLE]
    }
  }

  canTransition(toState) {
    return this.transitions[this.currentState]?.includes(toState) ?? true
  }

  transition(toState) {
    if (this.canTransition(toState)) {
      this.currentState = toState
      return true
    }
    return false
  }

  getState() {
    return this.currentState
  }
}