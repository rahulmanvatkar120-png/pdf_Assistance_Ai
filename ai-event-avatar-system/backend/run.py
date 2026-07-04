"""Main FastAPI application runner."""
import os
import sys
import subprocess

def main():
    backend_dir = os.path.dirname(__file__)
    os.chdir(backend_dir)
    
    # Use absolute paths
    data_dir = "F:/Ai_Avatat_2026/ai-event-avatar-system/data"
    os.makedirs(data_dir, exist_ok=True)
    os.makedirs(f"{data_dir}/audio_temp", exist_ok=True)
    os.makedirs(f"{data_dir}/logs", exist_ok=True)
    os.makedirs(f"{data_dir}/chroma_db", exist_ok=True)
    os.makedirs(f"{data_dir}/uploads", exist_ok=True)
    
    from app.database import init_db
    init_db()
    
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)

if __name__ == "__main__":
    main()