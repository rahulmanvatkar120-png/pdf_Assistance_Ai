export class EyeController {
  constructor(avatar) {
    this.avatar = avatar
    this.blinkTimer = 0
    this.blinkInterval = 3 + Math.random() * 3
    this.lookTarget = { x: 0, y: 0 }
    this.eyeRotation = { x: 0, y: 0 }
    this.naturalMovementTimer = 0
  }

  update(delta) {
    this.blinkTimer += delta
    this.naturalMovementTimer += delta

    // Random blinking
    if (this.blinkTimer > this.blinkInterval) {
      this.blink()
      this.blinkTimer = 0
      this.blinkInterval = 2 + Math.random() * 4
    }

    // Natural eye movement
    if (this.naturalMovementTimer > 1 + Math.random() * 2) {
      this.eyeRotation.x = (Math.random() - 0.5) * 0.1
      this.eyeRotation.y = (Math.random() - 0.5) * 0.2
      this.naturalMovementTimer = 0
    }
  }

  blink() {
    // Apply blink to morph targets
    if (this.avatar && this.avatar.morphTargetDictionary) {
      const blinkValue = 1
      const dict = this.avatar.morphTargetDictionary
      if (dict['eyeBlink'] !== undefined) {
        this.avatar.morphTargetInfluences[dict['eyeBlink']] = blinkValue
        setTimeout(() => {
          if (this.avatar && this.avatar.morphTargetDictionary) {
            this.avatar.morphTargetInfluences[dict['eyeBlink']] = 0
          }
        }, 150)
      }
    }
  }

  lookAt(x, y) {
    this.lookTarget = { x, y }
  }
}