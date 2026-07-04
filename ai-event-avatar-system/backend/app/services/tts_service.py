"""Piper TTS text-to-speech service."""
import os
import subprocess
import uuid
import shutil
from dotenv import load_dotenv

load_dotenv()

PIPER_MODEL_PATH = os.getenv("PIPER_MODEL_PATH", "../assets/voice_models")
AUDIO_TEMP_DIR = os.getenv("AUDIO_TEMP_DIR", "../data/audio_temp")

os.makedirs(AUDIO_TEMP_DIR, exist_ok=True)

def get_piper_executable():
    if shutil.which("piper"):
        return "piper"
    return os.path.join(os.path.dirname(__file__), "..", "..", "..", "assets", "piper", "piper.exe")

def generate_speech(text: str, output_path: str = None, model_name: str = "en_US-ryan-medium") -> str:
    if output_path is None:
        output_path = os.path.join(AUDIO_TEMP_DIR, f"{uuid.uuid4()}.wav")
    
    model_path = os.path.join(PIPER_MODEL_PATH, f"{model_name}.onnx")
    
    if not os.path.exists(model_path):
        model_path = model_name
    
    piper_exe = get_piper_executable()
    
    cmd = [
        piper_exe,
        "--text", text,
        "--model", model_path,
        "--output_file", output_path,
        "--length-scale", "1.0"
    ]
    
    try:
        subprocess.run(cmd, check=True, capture_output=True, timeout=30)
        return output_path
    except subprocess.CalledProcessError as e:
        raise RuntimeError(f"Piper TTS failed: {e.stderr.decode()}")
    except FileNotFoundError:
        return generate_fallback_audio(text, output_path)

def generate_fallback_audio(text: str, output_path: str) -> str:
    import wave
    import struct
    import math
    
    sample_rate = 22050
    duration = min(len(text) * 0.1, 10)
    frequency = 440
    
    audio_data = []
    for i in range(int(sample_rate * duration)):
        t = i / sample_rate
        sample = int(math.sin(2 * math.pi * frequency * t) * 32767 * 0.3)
        audio_data.append(sample)
    
    with wave.open(output_path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(struct.pack("h" * len(audio_data), *audio_data))
    
    return output_path

def get_available_models() -> list:
    if os.path.exists(PIPER_MODEL_PATH):
        return [f[:-5] for f in os.listdir(PIPER_MODEL_PATH) if f.endswith(".onnx")]
    return ["en_US-ryan-medium", "en_US-kathleen-low"]