"""System health and settings API endpoints."""
from fastapi import APIRouter, Depends
from app.services.ollama_service import check_ollama_status, list_available_models
from app.services.stt_service import load_model
import psutil
import os

router = APIRouter()

@router.get("/health")
def health_check():
    return {
        "status": "healthy",
        "ollama": check_ollama_status(),
        "models": list_available_models(),
        "cpu_percent": psutil.cpu_percent(),
        "memory_percent": psutil.virtual_memory().percent,
        "disk_percent": psutil.disk_usage("/").percent
    }

@router.get("/info")
def system_info():
    return {
        "app_name": "AI Event Avatar System",
        "version": "1.0.0",
        "platform": os.name
    }