"""Demo data loader to populate sample event."""
import json
import os
from sqlalchemy.orm import Session
from app.models import Event, Knowledge
from app.services.knowledge_processor import chunk_text
from app.services.vector_store import index_document

def load_sample_event(db: Session):
    sample_file = os.path.join(os.path.dirname(__file__), "..", "..", "..", "data", "sample_event.json")
    if os.path.exists(sample_file):
        with open(sample_file) as f:
            data = json.load(f)
        
        for event_data in data.get("events", []):
            event_id = str(hash(event_data["name"]))[:8]
            existing = db.query(Event).filter(Event.id == event_id).first()
            if not existing:
                event = Event(id=event_id, **event_data, is_active=True)
                db.add(event)
                db.commit()
                
                # Index all knowledge
                for key in ["schedule", "venue", "speaker_list", "product_info", "exhibit_info", "experience_zones"]:
                    text = event_data.get(key, "")
                    if text:
                        chunks = chunk_text(text, chunk_size=200, overlap=20)
                        for i, chunk in enumerate(chunks):
                            vector_id = f"{event_id}_{key}_{i}"
                            index_document(event_id, vector_id, chunk, {"source": f"{key}.txt", "chunk": i})