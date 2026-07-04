export class AudioAnalyzer {
  constructor(audioContext) {
    this.context = audioContext
    this.analyser = null
    this.dataArray = null
    this.source = null
  }

  async loadAudio(url) {
    const response = await fetch(url)
    const arrayBuffer = await response.arrayBuffer()
    const audioBuffer = await this.context.decodeAudioData(arrayBuffer)
    
    this.source = this.context.createBufferSource()
    this.source.buffer = audioBuffer
    
    this.analyser = this.context.createAnalyser()
    this.analyser.fftSize = 256
    this.dataArray = new Uint8Array(this.analyser.frequencyBinCount)
    
    this.source.connect(this.analyser)
    this.analyser.connect(this.context.destination)
  }

  getFrequencyData() {
    if (this.analyser && this.dataArray) {
      this.analyser.getByteFrequencyData(this.dataArray)
      return this.dataArray
    }
    return null
  }

  getAmplitude() {
    const data = this.getFrequencyData()
    if (data) {
      const sum = data.reduce((acc, val) => acc + val, 0)
      return sum / data.length / 255
    }
    return 0
  }

  play() {
    if (this.source) {
      this.source.start(0)
    }
  }
}