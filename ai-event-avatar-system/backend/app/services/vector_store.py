"""ChromaDB vector store service."""
import os
import chromadb
from chromadb.config import Settings
from dotenv import load_dotenv

load_dotenv("F:/Ai_Avatat_2026/ai-event-avatar-system/backend/.env")

CHROMA_PERSIST_DIRECTORY = os.getenv("CHROMA_PERSIST_DIRECTORY", "F:/Ai_Avatat_2026/ai-event-avatar-system/data/chroma_db")
CHROMA_PERSIST_DIRECTORY = os.path.abspath(CHROMA_PERSIST_DIRECTORY)

client = chromadb.PersistentClient(
    path=CHROMA_PERSIST_DIRECTORY,
    settings=Settings(allow_reset=True)
)

def get_collection(event_id: str = "default"):
    return client.get_or_create_collection(
        name=f"event_{event_id}",
        metadata={"hnsw:space": "cosine"}
    )

def index_document(event_id: str, doc_id: str, text: str, metadata: dict = None):
    collection = get_collection(event_id)
    collection.add(
        ids=[doc_id],
        documents=[text],
        metadatas=[metadata or {}]
    )

def search_knowledge(event_id: str, query: str, n_results: int = 5, document_id: str = None):
    collection = get_collection(event_id)
    where_filter = {"document_id": document_id} if document_id else None
    results = collection.query(
        query_texts=[query],
        n_results=n_results,
        where=where_filter
    )
    return results

def delete_event_data(event_id: str):
    try:
        client.delete_collection(name=f"event_{event_id}")
    except Exception:
        pass

def reset_all():
    for collection in client.list_collections():
        client.delete_collection(collection.name)