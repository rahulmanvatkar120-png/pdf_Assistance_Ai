"""Ask question API endpoint."""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import VoiceSettings, BehaviourSettings, ActiveDocument
from app.services.ollama_service import generate_response, mock_generate_response
from app.services.vector_store import search_knowledge
from app.services.tts_service import generate_speech
import os

router = APIRouter()

class AskRequest(BaseModel):
    question: str
    context: str = None
    event_id: str = "default"

class AskResponse(BaseModel):
    answer: str
    audio_path: str = None
    sources: list = []

FALLBACK_MSG = "I can answer only from the selected PDF knowledge. Please ask something related to the selected document."

@router.post("/", response_model=AskResponse)
def ask_question(request: AskRequest, db: Session = Depends(get_db)):
    if not request.question:
        raise HTTPException(status_code=400, detail="Question is required")
    
    behaviour = db.query(BehaviourSettings).filter(BehaviourSettings.event_id == request.event_id).first()
    if behaviour and any(topic.strip() in request.question.lower() for topic in behaviour.blocked_topics.split(",")):
        return AskResponse(answer=behaviour.fallback_message)
    
    # Check for active document
    active_doc = db.query(ActiveDocument).filter(ActiveDocument.event_id == request.event_id).first()
    document_id = active_doc.document_id if active_doc else None
    
    context = request.context
    sources = []
    
    if not context:
        results = search_knowledge(request.event_id, request.question, n_results=3, document_id=document_id)
        docs = results.get("documents", [[]])[0]
        context = " ".join(docs) if docs else ""
        sources = results.get("ids", [[]])[0]
    
    # If active document but no context found
    if active_doc and not context:
        fallback_msg = active_doc.filename + ": " + FALLBACK_MSG if active_doc else FALLBACK_MSG
        return AskResponse(answer=f"This knowledge comes from '{active_doc.filename}'. {FALLBACK_MSG}")
    
    answer = generate_response(request.question, context)
    
    # If Ollama unavailable, use mock response
    if "could not connect" in answer.lower() or not answer:
        answer = mock_generate_response(request.question, context)
    
    # Use fallback if still no answer
    if not answer or len(answer) < 10:
        fallback_msg = behaviour.fallback_message if behaviour else "I am here to help you with this event. You can ask me about the schedule, venue, exhibits, products, speakers, or experience zones."
        answer = fallback_msg
    
    # Skip TTS if not available - just return text
    try:
        voice = db.query(VoiceSettings).filter(VoiceSettings.event_id == request.event_id).first()
        tts_model = voice.tts_model if voice else "en_US-ryan-medium"
        audio_path = generate_speech(answer, model_name=tts_model)
        audio_url = f"/static/audio/{os.path.basename(audio_path)}"
    except:
        audio_url = None
    
    print(f"[Ask] event_id={request.event_id}, document_id={document_id}, sources={len(sources)}")
    
    return AskResponse(
        answer=answer,
        audio_path=audio_url,
        sources=sources
    )