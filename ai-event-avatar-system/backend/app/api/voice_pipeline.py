"""Voice pipeline API endpoints - STT and TTS."""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import VoiceSettings
from app.services.stt_service import transcribe_audio
from app.services.tts_service import generate_speech, generate_fallback_audio
import os
import uuid
from pydantic import BaseModel

router = APIRouter()

class TTSRequest(BaseModel):
    text: str
    event_id: str = "default"

@router.post("/stt", response_model=dict)
async def speech_to_text(file: UploadFile = File(...)):
    if not file:
        raise HTTPException(status_code=400, detail="Audio file required")
    
    ext = os.path.splitext(file.filename)[1].lower() or ".wav"
    temp_path = os.path.join(os.path.dirname(__file__), "..", "..", "..", "data", "audio_temp", f"{uuid.uuid4()}{ext}")
    
    with open(temp_path, "wb") as f:
        import shutil
        shutil.copyfileobj(file.file, f)
    
    try:
        result = transcribe_audio(temp_path)
        return {"text": result, "confidence": 0.9}
    except Exception as e:
        return {"text": "", "error": str(e)}

@router.post("/tts", response_model=dict)
def text_to_speech(request: TTSRequest):
    if not request.text:
        raise HTTPException(status_code=400, detail="Text required")
    
    output_path = os.path.join(os.path.dirname(__file__), "..", "..", "..", "data", "audio_temp", f"{uuid.uuid4()}.wav")
    
    try:
        path = generate_speech(request.text, output_path=output_path)
        return {"audio_path": f"/static/audio/{os.path.basename(path)}", "text": request.text}
    except Exception as e:
        # Fallback to tone generation
        try:
            path = generate_fallback_audio(request.text, output_path)
            return {"audio_path": f"/static/audio/{os.path.basename(path)}", "text": request.text}
        except Exception as e2:
            return {"audio_path": None, "text": request.text, "error": str(e2)}