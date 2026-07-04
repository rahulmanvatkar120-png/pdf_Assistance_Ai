"""Avatar settings API endpoints."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import AvatarSettings
from pydantic import BaseModel

router = APIRouter()

class AvatarSettingsUpdate(BaseModel):
    event_id: str
    avatar_model: str = "default_avatar"
    idle_animation: str = "idle"
    listening_animation: str = "listen"
    thinking_animation: str = "think"
    speaking_animation: str = "speak"
    lip_sync_enabled: bool = True
    subtitle_enabled: bool = True

class AvatarSettingsResponse(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    event_id: str
    avatar_model: str
    idle_animation: str
    listening_animation: str
    thinking_animation: str
    speaking_animation: str
    lip_sync_enabled: bool
    subtitle_enabled: bool

@router.get("/event/{event_id}", response_model=AvatarSettingsResponse)
def get_avatar_settings(event_id: str, db: Session = Depends(get_db)):
    settings = db.query(AvatarSettings).filter(AvatarSettings.event_id == event_id).first()
    if not settings:
        settings = AvatarSettings(event_id=event_id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return AvatarSettingsResponse.model_validate(settings)

@router.put("/event/{event_id}", response_model=AvatarSettingsResponse)
def update_avatar_settings(event_id: str, settings: AvatarSettingsUpdate, db: Session = Depends(get_db)):
    db_settings = db.query(AvatarSettings).filter(AvatarSettings.event_id == event_id).first()
    if db_settings:
        for key, value in settings.model_dump().items():
            setattr(db_settings, key, value)
    else:
        db_settings = AvatarSettings(**settings.model_dump())
        db.add(db_settings)
    db.commit()
    db.refresh(db_settings)
    return AvatarSettingsResponse.model_validate(db_settings)