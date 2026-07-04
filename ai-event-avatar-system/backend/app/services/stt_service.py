"""Faster-Whisper speech-to-text service."""
import os
import tempfile
from faster_whisper import WhisperModel
from dotenv import load_dotenv

load_dotenv()

WHISPER_MODEL = os.getenv("WHISPER_MODEL", "base")
model = None

def load_model():
    global model
    if model is None:
        model = WhisperModel(WHISPER_MODEL, device="cpu", compute_type="int8")
    return model

def transcribe_audio(audio_path: str) -> str:
    model = load_model()
    segments, info = model.transcribe(audio_path, beam_size=5, language="en")
    text = " ".join([segment.text for segment in segments])
    return text

def transcribe_file(file_path: str) -> dict:
    text = transcribe_audio(file_path)
    return {
        "text": text,
        "language": "en",
        "confidence": 0.9
    }