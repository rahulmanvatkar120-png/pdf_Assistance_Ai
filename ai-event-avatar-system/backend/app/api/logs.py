"""Logs API endpoints."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import LogEntry
from pydantic import BaseModel
from typing import Optional

router = APIRouter()

class LogFilter(BaseModel):
    level: Optional[str] = None
    source: Optional[str] = None
    limit: int = 100

@router.get("/")
def get_logs(filter: LogFilter = Depends(), db: Session = Depends(get_db)):
    query = db.query(LogEntry).order_by(LogEntry.timestamp.desc())
    if filter.level:
        query = query.filter(LogEntry.level == filter.level)
    if filter.source:
        query = query.filter(LogEntry.source == filter.source)
    return query.limit(filter.limit).all()

@router.delete("/")
def clear_logs(db: Session = Depends(get_db)):
    db.query(LogEntry).delete()
    db.commit()
    return {"message": "Logs cleared"}