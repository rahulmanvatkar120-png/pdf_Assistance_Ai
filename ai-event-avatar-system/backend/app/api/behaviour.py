"""Behaviour settings API endpoints."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import BehaviourSettings
from pydantic import BaseModel

router = APIRouter()

class BehaviourSettingsUpdate(BaseModel):
    event_id: str
    blocked_topics: str = "personal data, passwords, hacking, illegal activities"
    fallback_message: str = "I am here to help you with this event. You can ask me about the schedule, venue, exhibits, products, speakers, or experience zones."
    max_context_length: int = 5
    temperature: float = 0.7

class BehaviourSettingsResponse(BaseModel):
    model_config = {"from_attributes": True}
    id: int
    event_id: str
    blocked_topics: str
    fallback_message: str
    max_context_length: int
    temperature: float

@router.get("/event/{event_id}", response_model=BehaviourSettingsResponse)
def get_behaviour_settings(event_id: str, db: Session = Depends(get_db)):
    settings = db.query(BehaviourSettings).filter(BehaviourSettings.event_id == event_id).first()
    if not settings:
        settings = BehaviourSettings(event_id=event_id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return BehaviourSettingsResponse.model_validate(settings)

@router.put("/event/{event_id}", response_model=BehaviourSettingsResponse)
def update_behaviour_settings(event_id: str, settings: BehaviourSettingsUpdate, db: Session = Depends(get_db)):
    db_settings = db.query(BehaviourSettings).filter(BehaviourSettings.event_id == event_id).first()
    if db_settings:
        for key, value in settings.model_dump().items():
            setattr(db_settings, key, value)
    else:
        db_settings = BehaviourSettings(**settings.model_dump())
        db.add(db_settings)
    db.commit()
    db.refresh(db_settings)
    return BehaviourSettingsResponse.model_validate(db_settings)

def check_blocked_topic(text: str, blocked_topics: str) -> bool:
    blocked = [t.strip().lower() for t in blocked_topics.split(",")]
    text_lower = text.lower()
    return any(topic in text_lower for topic in blocked)