export class AvatarController {
  constructor(avatar, mixer, animations) {
    this.avatar = avatar
    this.mixer = mixer
    this.animations = animations
    this.actions = {}
  }

  playAnimation(name, blendTime = 0.5) {
    if (this.actions[name]) {
      this.actions[name].reset().fadeIn(blendTime).play()
    }
  }

  stopAnimation(name, blendTime = 0.5) {
    if (this.actions[name]) {
      this.actions[name].fadeOut(blendTime)
    }
  }
}