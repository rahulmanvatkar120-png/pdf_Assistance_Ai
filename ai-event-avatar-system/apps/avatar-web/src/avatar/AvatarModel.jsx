import React, { useRef, useEffect, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF, useAnimations, Environment, PerspectiveCamera } from '@react-three/drei'
import { useAvatarStore } from './stateStore'
import { AVATAR_STATES } from './controllers/StateMachine'
import { AnimationController } from './controllers/AnimationController'
import { LipSyncController } from './controllers/LipSyncController'
import { EmotionController } from './controllers/EmotionController'
import { GestureController } from './controllers/GestureController'
import { EyeController } from './controllers/EyeController'

export const AvatarModel = ({ modelPath = '/models/avatar.glb' }) => {
  const group = useRef()
  const { scene, animations } = useGLTF(modelPath)
  const { mixer } = useAnimations(animations, group)
  
  const animCtrlRef = useRef()
  const lipSyncRef = useRef()
  const emotionCtrlRef = useRef()
  const gestureCtrlRef = useRef()
  const eyeCtrlRef = useRef()

  useEffect(() => {
    if (group.current) {
      // Setup controllers
      const morphMesh = group.current.getObjectByName('Head') || group.current
      
      animCtrlRef.current = new AnimationController(mixer, animations)
      lipSyncRef.current = new LipSyncController(morphMesh)
      emotionCtrlRef.current = new EmotionController(morphMesh)
      gestureCtrlRef.current = new GestureController(animCtrlRef.current)
      eyeCtrlRef.current = new EyeController(morphMesh)
    }
  }, [scene, mixer, animations])

  useFrame((state, delta) => {
    if (mixer) mixer.update(delta)
    if (lipSyncRef.current) lipSyncRef.current.update()
    if (eyeCtrlRef.current) eyeCtrlRef.current.update(delta)
    if (gestureCtrlRef.current) gestureCtrlRef.current.update()
  })

  useAvatarStore.subscribe(
    (state) => state.currentState,
    (newState) => {
      if (animCtrlRef.current) {
        animCtrlRef.current.transitionTo(newState)
      }
    }
  )

  useAvatarStore.subscribe(
    (state) => state.emotion,
    (emotion) => {
      if (emotionCtrlRef.current) {
        emotionCtrlRef.current.setEmotion(emotion)
      }
    }
  )

  return (
    <group ref={group}>
      <primitive object={scene} />
    </group>
  )
}

useGLTF.preload('/models/avatar.glb')