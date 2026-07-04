"""Main FastAPI application."""
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import init_db
from app.api import events, knowledge, voice, avatar, background, behaviour, logs, system, websocket, ask, voice_pipeline

app = FastAPI(title="AI Event Avatar System", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(events.router, prefix="/api/events", tags=["events"])
app.include_router(knowledge.router, prefix="/api/knowledge", tags=["knowledge"])
app.include_router(voice.router, prefix="/api/voice", tags=["voice"])
app.include_router(avatar.router, prefix="/api/avatar", tags=["avatar"])
app.include_router(background.router, prefix="/api/background", tags=["background"])
app.include_router(behaviour.router, prefix="/api/behaviour", tags=["behaviour"])
app.include_router(logs.router, prefix="/api/logs", tags=["logs"])
app.include_router(system.router, prefix="/api/system", tags=["system"])
app.include_router(ask.router, prefix="/api/ask", tags=["ask"])
app.include_router(voice_pipeline.router, prefix="/api/voice", tags=["voice-pipeline"])
app.include_router(websocket.router, tags=["websocket"])

AUDIO_TEMP_DIR = os.getenv("AUDIO_TEMP_DIR", "F:/Ai_Avatat_2026/ai-event-avatar-system/data/audio_temp")
if os.path.exists(AUDIO_TEMP_DIR):
    app.mount("/static/audio", StaticFiles(directory=AUDIO_TEMP_DIR), name="audio")

@app.get("/")
def root():
    return {"message": "API running"}

@app.on_event("startup")
async def startup_event():
    init_db()
    os.makedirs("F:/Ai_Avatat_2026/ai-event-avatar-system/data", exist_ok=True)
    os.makedirs("F:/Ai_Avatat_2026/ai-event-avatar-system/data/audio_temp", exist_ok=True)
    os.makedirs("F:/Ai_Avatat_2026/ai-event-avatar-system/data/logs", exist_ok=True)
    os.makedirs("F:/Ai_Avatat_2026/ai-event-avatar-system/data/chroma_db", exist_ok=True)