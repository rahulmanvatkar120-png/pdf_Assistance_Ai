import React from 'react'
import { createRoot } from 'react-dom/client'
import { AvatarScene } from './avatar/AvatarScene.jsx'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AvatarScene />
  </React.StrictMode>
)