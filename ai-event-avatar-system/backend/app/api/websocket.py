"""WebSocket endpoint for Unity avatar communication."""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.services.ollama_service import generate_response
from app.services.vector_store import search_knowledge
from app.services.tts_service import generate_speech
from app.services.stt_service import transcribe_audio
from app.models import ActiveDocument
from app.database import SessionLocal
import json
import uuid
import os

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: dict = {}

    async def connect(self, websocket: WebSocket, client_id: str):
        await websocket.accept()
        self.active_connections[client_id] = websocket

    def disconnect(self, client_id: str):
        if client_id in self.active_connections:
            del self.active_connections[client_id]

    async def send_message(self, client_id: str, message: dict):
        if client_id in self.active_connections:
            await self.active_connections[client_id].send_text(json.dumps(message))

manager = ConnectionManager()

@router.websocket("/ws/avatar/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    await manager.connect(websocket, client_id)
    try:
        while True:
            data = await websocket.receive_text()
            message = json.loads(data)
            
            if message.get("type") == "question":
                event_id = message.get("event_id", "default")
                question = message.get("text")
                
                # Get active document for filtering
                db = SessionLocal()
                active_doc = db.query(ActiveDocument).filter(ActiveDocument.event_id == event_id).first()
                document_id = active_doc.document_id if active_doc else None
                db.close()
                
                await manager.send_message(client_id, {"type": "state", "state": "thinking"})
                
                results = search_knowledge(event_id, question, n_results=3, document_id=document_id)
                context = " ".join(results.get("documents", [[]])[0])
                
                answer = generate_response(question, context)
                
                if not answer or "error" in answer.lower():
                    answer = "I am here to help you with this event. You can ask me about the schedule, venue, exhibits, products, speakers, or experience zones."
                
                audio_path = generate_speech(answer)
                
                await manager.send_message(client_id, {
                    "type": "response",
                    "text": answer,
                    "audio_path": f"/static/audio/{os.path.basename(audio_path)}"
                })
            
            elif message.get("type") == "audio":
                audio_path = message.get("audio_path")
                text = transcribe_audio(audio_path)
                await manager.send_message(client_id, {
                    "type": "transcript",
                    "text": text
                })
                
    except WebSocketDisconnect:
        manager.disconnect(client_id)