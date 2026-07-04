export const blendshapeMapper = {
  standardToARKit: {
    'jawOpen': 'jawOpen',
    'mouthSmile': 'mouthSmile',
    'mouthFunnel': 'mouthFunnel',
    'mouthPucker': 'mouthPucker',
    'mouthClose': 'mouthClose',
    'mouthWide': 'mouthWide',
    'eyeBlink': 'eyeBlinkLeft',
    'eyeWide': 'eyeWideLeft',
    'browRaise': 'browRaise',
    'browLower': 'browLower'
  },

  applyMorphTargets(mesh, blendshapes) {
    if (!mesh || !mesh.morphTargetDictionary) return

    Object.entries(blendshapes).forEach(([shape, value]) => {
      const arkitName = blendshapeMapper.standardToARKit[shape]
      if (arkitName && mesh.morphTargetDictionary[arkitName] !== undefined) {
        const index = mesh.morphTargetDictionary[arkitName]
        mesh.morphTargetInfluences[index] = value
      }
    })
  }
}