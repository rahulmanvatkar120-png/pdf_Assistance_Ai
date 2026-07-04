export class EmotionController {
  constructor(morphTargetMesh) {
    this.mesh = morphTargetMesh
    this.emotions = {
      neutral: { browRaise: 0, smile: 0, surprise: 0, squint: 0 },
      happy: { browRaise: 0.3, smile: 1, surprise: 0, squint: 0 },
      excited: { browRaise: 0.5, smile: 0.8, surprise: 0.3, squint: 0 },
      thinking: { browRaise: 0.2, smile: 0, surprise: 0, squint: 0.5 },
      listening: { browRaise: 0, smile: 0.3, surprise: 0, squint: 0 },
      surprised: { browRaise: 0.8, smile: 0.5, surprise: 1, squint: 0 },
      confused: { browRaise: 0.1, smile: 0, surprise: 0.3, squint: 0.7 }
    }
    this.currentEmotion = 'neutral'
  }

  setEmotion(emotionName) {
    this.currentEmotion = emotionName
    const target = this.emotions[emotionName] || this.emotions.neutral
    
    if (this.mesh && this.mesh.morphTargetDictionary) {
      const dict = this.mesh.morphTargetDictionary
      if (dict['browRaise'] !== undefined) {
        this.mesh.morphTargetInfluences[dict['browRaise']] = target.browRaise
      }
      if (dict['mouthSmile'] !== undefined) {
        this.mesh.morphTargetInfluences[dict['mouthSmile']] = target.smile
      }
    }
  }

  getEmotion() {
    return this.currentEmotion
  }
}