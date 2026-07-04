"""Knowledge base management API endpoints."""
import os
import shutil
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Knowledge, ActiveDocument
from app.services.knowledge_processor import extract_text_from_file, chunk_text
from app.services.vector_store import index_document, search_knowledge, delete_event_data

router = APIRouter()

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..", "data", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/upload")
async def upload_knowledge(event_id: str, file: UploadFile = File(...), db: Session = Depends(get_db)):
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in [".pdf", ".docx", ".txt", ".md", ".html"]:
        raise HTTPException(status_code=400, detail="Unsupported file type")
    
    # Generate unique document ID for this upload
    document_id = f"doc_{uuid.uuid4().hex[:12]}"
    
    # Save file
    temp_path = os.path.join(UPLOAD_DIR, f"{document_id}{ext}")
    with open(temp_path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    
    # Extract and chunk
    text = extract_text_from_file(temp_path)
    chunks = chunk_text(text)
    
    # Index with document_id in metadata
    for i, chunk in enumerate(chunks):
        vector_id = f"{document_id}_{i}"
        index_document(event_id, vector_id, chunk, {
            "document_id": document_id,
            "source": file.filename,
            "chunk": i
        })
        
        db_knowledge = Knowledge(
            event_id=event_id,
            document_id=document_id,
            filename=file.filename,
            original_path=temp_path,
            text_content=text,
            chunk_index=i,
            chunk_text=chunk,
            vector_id=vector_id
        )
        db.add(db_knowledge)
    
    db.commit()
    
    print(f"[PDF Upload] Document {document_id} indexed with {len(chunks)} chunks")
    return {
        "message": f"Indexed {len(chunks)} chunks",
        "document_id": document_id,
        "filename": file.filename,
        "status": "indexed",
        "chunk_count": len(chunks)
    }

@router.get("/documents")
def get_documents(event_id: str, db: Session = Depends(get_db)):
    """Get all uploaded documents for an event."""
    docs = db.query(Knowledge).filter(Knowledge.event_id == event_id).all()
    
    # Group by document_id
    doc_map = {}
    for d in docs:
        if d.document_id not in doc_map:
            doc_map[d.document_id] = {
                "document_id": d.document_id,
                "filename": d.filename,
                "status": "indexed",
                "upload_time": d.uploaded_at.isoformat() if d.uploaded_at else None
            }
    
    # Count chunks per document
    from sqlalchemy import func
    chunk_counts = db.query(
        Knowledge.document_id,
        func.count(Knowledge.id).label("count")
    ).filter(Knowledge.event_id == event_id).group_by(Knowledge.document_id).all()
    
    for dc in chunk_counts:
        if dc.document_id in doc_map:
            doc_map[dc.document_id]["chunk_count"] = dc.count
    
    return list(doc_map.values())

@router.post("/active-document")
def set_active_document(request: dict, db: Session = Depends(get_db)):
    """Set active document for an event."""
    event_id = request.get("event_id")
    document_id = request.get("document_id")
    
    if not event_id or not document_id:
        raise HTTPException(status_code=400, detail="event_id and document_id required")
    
    # Get filename from knowledge table
    doc = db.query(Knowledge).filter(
        Knowledge.event_id == event_id,
        Knowledge.document_id == document_id
    ).first()
    
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Upsert active document
    existing = db.query(ActiveDocument).filter(ActiveDocument.event_id == event_id).first()
    if existing:
        existing.document_id = document_id
        existing.filename = doc.filename
    else:
        existing = ActiveDocument(event_id=event_id, document_id=document_id, filename=doc.filename)
        db.add(existing)
    
    db.commit()
    print(f"[Active Document] Set document {document_id} for event {event_id}")
    
    return {
        "message": "Active document set",
        "event_id": event_id,
        "document_id": document_id,
        "filename": doc.filename
    }

@router.get("/active-document")
def get_active_document(event_id: str, db: Session = Depends(get_db)):
    """Get active document for an event."""
    active = db.query(ActiveDocument).filter(ActiveDocument.event_id == event_id).first()
    if not active:
        return {"active_document": None}
    
    return {
        "active_document": {
            "document_id": active.document_id,
            "filename": active.filename
        }
    }

@router.get("/search")
def search(event_id: str, query: str, n_results: int = 5):
    results = search_knowledge(event_id, query, n_results)
    return {"results": results.get("documents", []), "ids": results.get("ids", [])}

@router.delete("/reset/{event_id}")
def reset_knowledge(event_id: str, db: Session = Depends(get_db)):
    delete_event_data(event_id)
    db.query(Knowledge).filter(Knowledge.event_id == event_id).delete()
    db.query(ActiveDocument).filter(ActiveDocument.event_id == event_id).delete()
    db.commit()
    return {"message": "Knowledge base reset"}

@router.get("/{event_id}")
def get_knowledge(event_id: str, db: Session = Depends(get_db)):
    return db.query(Knowledge).filter(Knowledge.event_id == event_id).all()