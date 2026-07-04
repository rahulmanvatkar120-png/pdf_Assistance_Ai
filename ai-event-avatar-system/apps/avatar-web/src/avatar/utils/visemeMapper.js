export const visemeMapper = {
  phonemeToViseme: {
    'AA': 'jawOpen',
    'AE': 'mouthWide',
    'AH': 'jawOpen',
    'AO': 'mouthPucker',
    'AW': 'mouthFunnel',
    'AY': 'mouthWide',
    'B': 'mouthClose',
    'CH': 'mouthSmile',
    'D': 'jawOpen',
    'DH': 'jawOpen',
    'EH': 'mouthSmile',
    'ER': 'mouthFunnel',
    'EY': 'mouthSmile',
    'F': 'mouthSmile',
    'G': 'jawOpen',
    'HH': 'jawOpen',
    'IY': 'mouthSmile',
    'JH': 'mouthSmile',
    'K': 'jawOpen',
    'L': 'jawOpen',
    'M': 'mouthClose',
    'N': 'jawOpen',
    'NG': 'jawOpen',
    'OW': 'mouthPucker',
    'OY': 'mouthPucker',
    'P': 'mouthClose',
    'R': 'mouthFunnel',
    'S': 'mouthSmile',
    'SH': 'mouthSmile',
    'T': 'jawOpen',
    'TH': 'jawOpen',
    'UH': 'mouthPucker',
    'UW': 'mouthPucker',
    'V': 'mouthSmile',
    'W': 'mouthPucker',
    'Y': 'mouthSmile',
    'Z': 'mouthSmile',
    'ZH': 'mouthSmile'
  },

  getVisemeMap(phoneme) {
    const baseVisemes = {
      jawOpen: 0,
      mouthSmile: 0,
      mouthFunnel: 0,
      mouthPucker: 0,
      mouthClose: 0,
      mouthWide: 0
    }

    switch (phoneme) {
      case 'B':
      case 'M':
      case 'P':
        return { ...baseVisemes, mouthClose: 1 }
      case 'F':
      case 'V':
        return { ...baseVisemes, mouthSmile: 0.7, jawOpen: 0.5 }
      case 'O':
      case 'OW':
      case 'UW':
        return { ...baseVisemes, mouthPucker: 1 }
      case 'W':
        return { ...baseVisemes, mouthPucker: 0.8, jawOpen: 0.2 }
      default:
        return { ...baseVisemes, jawOpen: 0.7 }
    }
  }
}