# AI Event Avatar System

A production-ready offline AI avatar kiosk system for events, museums, exhibitions, and public experience centers.

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 20+
- Ollama (for local LLM)
- Piper TTS (for text-to-speech)
- Windows 10/11 (for production deployment)

### Setup

1. **Install Ollama and pull a model:**
```bash
# Download Ollama from https://ollama.com
ollama pull phi3:mini
```

2. **Install Piper TTS:**
```bash
# Download Piper from https://github.com/rhasspy/piper
# Place voice models in assets/voice_models/
```

3. **Install Python dependencies:**
```bash
cd backend
pip install -r requirements.txt
```

4. **Install admin panel:**
```bash
cd apps/admin-panel
npm install
```

5. **Create .env file:**
```bash
copy .env.example .env
# Edit .env with your configuration
```

6. **Start the system:**
```bash
./start-system.bat
```

## Project Structure

```
ai-event-avatar-system/
├── backend/           # FastAPI Python backend
│   ├── app/
│   │   ├── api/      # REST API routers
│   │   ├── models/    # SQLAlchemy models
│   │   └── services/   # Business logic services
│   └── requirements.txt
├── apps/
│   ├── admin-panel/    # React + Vite admin interface
│   └── avatar-unity/   # Unity frontend (C# scripts)
├── data/
│   ├── event_avatar.db # SQLite database
│   ├── chroma_db/      # Vector store
│   └── audio_temp/     # Generated audio files
├── assets/
│   └── voice_models/   # Piper TTS models
├── .env.example
├── start-system.bat
├── stop-system.bat
└── watchdog.py
```

## API Endpoints

- `GET /api/events` - List all events
- `POST /api/events` - Create event
- `GET /api/events/active` - Get active event
- `POST /api/knowledge/upload` - Upload knowledge files
- `GET /api/knowledge/search` - Search knowledge base
- `GET /api/voice/event/{id}` - Get voice settings
- `GET /api/avatar/event/{id}` - Get avatar settings
- `GET /api/system/health` - System health check
- `WS /ws/avatar/{client_id}` - WebSocket for Unity

## Features

- **Knowledge-only responses** - AI answers only from uploaded event content
- **Offline-first** - No cloud dependencies
- **Voice pipeline** - Speech-to-text and text-to-speech
- **Unity avatar** - Fullscreen display with lip-sync
- **Admin panel** - Full configuration interface
- **Production scripts** - Auto-start and watchdog monitoring