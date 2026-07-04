"""Background settings API endpoints."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import BackgroundSettings
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

class BackgroundSettingsUpdate(BaseModel):
    event_id: str
    background_image: Optional[str] = None
    background_video: Optional[str] = None
    background_color: str = "#000000"

class BackgroundSettingsResponse(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    event_id: str
    background_image: Optional[str] = None
    background_video: Optional[str] = None
    background_color: str

@router.get("/event/{event_id}", response_model=BackgroundSettingsResponse)
def get_background_settings(event_id: str, db: Session = Depends(get_db)):
    settings = db.query(BackgroundSettings).filter(BackgroundSettings.event_id == event_id).first()
    if not settings:
        settings = BackgroundSettings(event_id=event_id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return BackgroundSettingsResponse.model_validate(settings)

@router.put("/event/{event_id}", response_model=BackgroundSettingsResponse)
def update_background_settings(event_id: str, settings: BackgroundSettingsUpdate, db: Session = Depends(get_db)):
    db_settings = db.query(BackgroundSettings).filter(BackgroundSettings.event_id == event_id).first()
    if db_settings:
        for key, value in settings.model_dump(exclude_unset=True).items():
            setattr(db_settings, key, value)
    else:
        db_settings = BackgroundSettings(**settings.model_dump())
        db.add(db_settings)
    db.commit()
    db.refresh(db_settings)
    return BackgroundSettingsResponse.model_validate(db_settings)