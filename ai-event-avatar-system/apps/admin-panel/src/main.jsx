import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import EventSetup from './pages/EventSetup'
import KnowledgeBase from './pages/KnowledgeBase'
import AvatarManager from './pages/AvatarManager'
import VoiceManager from './pages/VoiceManager'
import BackgroundManager from './pages/BackgroundManager'
import BehaviourControl from './pages/BehaviourControl'
import TestConsole from './pages/TestConsole'
import Logs from './pages/Logs'
import SystemSettings from './pages/SystemSettings'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/events" element={<EventSetup />} />
        <Route path="/knowledge" element={<KnowledgeBase />} />
        <Route path="/avatar" element={<AvatarManager />} />
        <Route path="/voice" element={<VoiceManager />} />
        <Route path="/background" element={<BackgroundManager />} />
        <Route path="/behaviour" element={<BehaviourControl />} />
        <Route path="/test" element={<TestConsole />} />
        <Route path="/logs" element={<Logs />} />
        <Route path="/settings" element={<SystemSettings />} />
      </Routes>
    </Layout>
  </BrowserRouter>
)