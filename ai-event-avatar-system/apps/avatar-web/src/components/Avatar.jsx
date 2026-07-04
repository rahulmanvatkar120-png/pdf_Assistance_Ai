import React, { useRef, useState, useEffect } from 'react'
import { useGLTF, useAnimations } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'

export const Avatar = ({ modelPath = '/models/avatar.glb' }) => {
  const group = useRef()
  const { scene, animations } = useGLTF(modelPath)
  const { mixer, actions } = useAnimations(animations, group)
  
  const [state, setState] = useState('idle')

  useEffect(() => {
    if (actions && actions[state]) {
      actions[state].reset().play()
    }
  }, [state, actions])

  useFrame((_, delta) => {
    if (mixer) mixer.update(delta)
  })

  // Create simple avatar if model not found
  const SimpleAvatar = () => (
    <group>
      <mesh position={[0, 1.6, 0]}>
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial color="#4fc3f7" />
      </mesh>
      <mesh position={[0, 1, 0]}>
        <cylinderGeometry args={[0.2, 0.4, 0.8]} />
        <meshStandardMaterial color="#2196f3" />
      </mesh>
    </group>
  )

  return (
    <group ref={group}>
      {scene ? <primitive object={scene} /> : <SimpleAvatar />}
    </group>
  )
}

useGLTF.preload('/models/avatar.glb')