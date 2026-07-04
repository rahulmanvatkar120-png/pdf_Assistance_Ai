"""Event management API endpoints."""
import os
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Event
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

class EventCreate(BaseModel):
    name: str
    description: Optional[str] = None
    venue: Optional[str] = None
    date: Optional[str] = None
    schedule: Optional[str] = None
    speaker_list: Optional[str] = None
    product_info: Optional[str] = None
    exhibit_info: Optional[str] = None
    experience_zones: Optional[str] = None

class EventUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    is_active: Optional[bool] = None
    venue: Optional[str] = None
    date: Optional[str] = None
    schedule: Optional[str] = None
    speaker_list: Optional[str] = None
    product_info: Optional[str] = None
    exhibit_info: Optional[str] = None
    experience_zones: Optional[str] = None

class EventResponse(BaseModel):
    model_config = {"from_attributes": True}
    id: str
    name: str
    description: Optional[str] = None
    venue: Optional[str] = None
    date: Optional[str] = None
    schedule: Optional[str] = None
    speaker_list: Optional[str] = None
    product_info: Optional[str] = None
    exhibit_info: Optional[str] = None
    experience_zones: Optional[str] = None
    is_active: bool = False

@router.post("/", response_model=EventResponse)
def create_event(event: EventCreate, db: Session = Depends(get_db)):
    db_event = Event(**event.model_dump(), id=str(hash(event.name))[:8])
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return EventResponse.model_validate(db_event)

@router.get("/", response_model=list[EventResponse])
def list_events(db: Session = Depends(get_db)):
    events = db.query(Event).all()
    return [EventResponse.model_validate(e) for e in events]

@router.get("/active", response_model=EventResponse)
def get_active_event(db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == "-2649708").first()
    if event:
        return EventResponse.model_validate(event)
    raise HTTPException(status_code=404, detail="No active event found")

@router.get("/{event_id}", response_model=EventResponse)
def get_event(event_id: str, db: Session = Depends(get_db)):
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return EventResponse.model_validate(event)

@router.put("/{event_id}", response_model=EventResponse)
def update_event(event_id: str, event: EventUpdate, db: Session = Depends(get_db)):
    db_event = db.query(Event).filter(Event.id == event_id).first()
    if not db_event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    if event.is_active is True:
        db.query(Event).filter(Event.id != event_id).update({"is_active": False})
    
    for key, value in event.model_dump(exclude_unset=True).items():
        setattr(db_event, key, value)
    
    db.commit()
    db.refresh(db_event)
    return EventResponse.model_validate(db_event)

@router.delete("/{event_id}")
def delete_event(event_id: str, db: Session = Depends(get_db)):
    db_event = db.query(Event).filter(Event.id == event_id).first()
    if not db_event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    from app.services.vector_store import delete_event_data
    delete_event_data(event_id)
    
    db.delete(db_event)
    db.commit()
    return {"message": "Event deleted"}