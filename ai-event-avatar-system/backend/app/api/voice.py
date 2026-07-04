"""Voice settings API endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import VoiceSettings
from pydantic import BaseModel

router = APIRouter()

class VoiceSettingsCreate(BaseModel):
    event_id: str
    stt_model: str = "base"
    tts_model: str = "en_US-ryan-medium"
    silence_timeout: float = 3.0
    voice_speed: float = 1.0
    voice_pitch: float = 1.0

class VoiceSettingsResponse(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    event_id: str
    stt_model: str
    tts_model: str
    silence_timeout: float
    voice_speed: float
    voice_pitch: float

@router.get("/event/{event_id}", response_model=VoiceSettingsResponse)
def get_voice_settings(event_id: str, db: Session = Depends(get_db)):
    settings = db.query(VoiceSettings).filter(VoiceSettings.event_id == event_id).first()
    if not settings:
        settings = VoiceSettings(event_id=event_id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return VoiceSettingsResponse.model_validate(settings)

@router.put("/event/{event_id}", response_model=VoiceSettingsResponse)
def update_voice_settings(event_id: str, settings: VoiceSettingsCreate, db: Session = Depends(get_db)):
    db_settings = db.query(VoiceSettings).filter(VoiceSettings.event_id == event_id).first()
    if db_settings:
        for key, value in settings.model_dump().items():
            setattr(db_settings, key, value)
    else:
        db_settings = VoiceSettings(**settings.model_dump())
        db.add(db_settings)
    db.commit()
    db.refresh(db_settings)
    return VoiceSettingsResponse.model_validate(db_settings)

@router.get("/available-models")
def get_available_models():
    return {
        "stt_models": ["tiny", "base", "small", "medium", "large"],
        "tts_models": ["en_US-ryan-medium", "en_US-kathleen-low"]
    }