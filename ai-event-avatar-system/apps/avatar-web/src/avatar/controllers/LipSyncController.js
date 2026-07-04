import { useAvatarStore } from '../stateStore'

export class LipSyncController {
  constructor(morphTargetMesh) {
    this.mesh = morphTargetMesh
    this.audioContext = null
    this.analyser = null
    this.source = null
    this.dataArray = null
    this.visemes = {
      jawOpen: 0,
      mouthSmile: 0,
      mouthFunnel: 0,
      mouthPucker: 0,
      mouthClose: 0,
      mouthWide: 0
    }
  }

  visemeMap = {
    'A': { jawOpen: 1, mouthSmile: 0.2 },
    'E': { jawOpen: 0.7, mouthSmile: 0.8 },
    'I': { jawOpen: 0.3, mouthWide: 0.5 },
    'O': { jawOpen: 0.4, mouthPucker: 0.9 },
    'U': { jawOpen: 0.3, mouthPucker: 0.7 },
    'M': { mouthClose: 1 },
    'B': { jawOpen: 0.6, mouthClose: 0.8 },
    'P': { jawOpen: 0.6, mouthClose: 0.8 },
    'F': { jawOpen: 0.3, mouthSmile: 0.5 },
    'V': { jawOpen: 0.4, mouthSmile: 0.6 },
    'rest': { jawOpen: 0, mouthSmile: 0, mouthFunnel: 0, mouthPucker: 0, mouthClose: 0, mouthWide: 0 }
  }

  setViseme(visemeName, intensity = 1) {
    const target = this.visemeMap[visemeName] || this.visemeMap['rest']
    this.visemes = { ...this.visemes, ...target }
    useAvatarStore.getState().setVisemes(this.visemes)
  }

  updateFromAudio(audioUrl) {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)()
      this.analyser = this.audioContext.createAnalyser()
      this.analyser.fftSize = 256
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount)
    }

    fetch(audioUrl)
      .then(response => response.arrayBuffer())
      .then(data => this.audioContext.decodeAudioData(data))
      .then(buffer => {
        this.source = this.audioContext.createBufferSource()
        this.source.buffer = buffer
        this.source.connect(this.analyser)
        this.source.connect(this.audioContext.destination)
        this.source.start(0)
      })
  }

  getAmplitude() {
    if (this.analyser && this.dataArray) {
      this.analyser.getByteFrequencyData(this.dataArray)
      const sum = this.dataArray.reduce((acc, val) => acc + val, 0)
      return sum / this.dataArray.length / 255
    }
    return 0
  }

  update() {
    if (this.source && this.audioContext) {
      const amplitude = this.getAmplitude()
      this.setViseme(amplitude > 0.3 ? 'A' : amplitude > 0.1 ? 'E' : 'rest', amplitude)
    }
  }
}