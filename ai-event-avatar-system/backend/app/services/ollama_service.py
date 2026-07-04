"""Ollama LLM service integration with fallback."""
import os
import requests
from typing import Optional
from dotenv import load_dotenv

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "phi3:mini")

def generate_response(prompt: str, context: str = None, temperature: float = 0.7) -> str:
    system_prompt = "You are an AI assistant at an event. Answer only using the provided event knowledge. Be concise, helpful, and friendly. If the answer is not in the knowledge, say you can only answer event-related questions."
    
    full_prompt = f"Context:\n{context}\n\nQuestion: {prompt}\n\nAnswer:" if context else prompt
    
    try:
        response = requests.post(
            f"{OLLAMA_BASE_URL}/api/generate",
            json={
                "model": OLLAMA_MODEL,
                "prompt": full_prompt,
                "system": system_prompt,
                "stream": False,
                "options": {
                    "temperature": temperature
                }
            },
            timeout=30
        )
        response.raise_for_status()
        return response.json().get("response", "")
    except requests.exceptions.RequestException as e:
        return mock_generate_response(prompt, context)

def mock_generate_response(prompt: str, context: str = None) -> str:
    """Fallback response when Ollama is unavailable."""
    if context:
        context_lower = context.lower()
        prompt_lower = prompt.lower()
        if any(word in prompt_lower for word in ["schedule", "time", "when"]):
            if "day 1" in context_lower:
                return "Day 1 runs from 9AM to 7PM including registration and keynote. Day 2 sessions are 10AM-4PM with networking 5-7PM. Day 3 workshops are 10AM-3PM."
            return "The event schedule is available. Please check the event details for specific times."
        elif any(word in prompt_lower for word in ["venue", "where", "location"]):
            return "The event is at Convention Center Hall A."
        elif any(word in prompt_lower for word in ["speaker", "who"]):
            return "Speakers include Dr. Jane Smith on AI Research, John Doe on Tech Innovations, and Sarah Johnson on Future Trends."
        elif any(word in prompt_lower for word in ["exhibit", "zone", "experience"]):
            return "Experience zones include Exhibit 1: Robot Demonstrations, Exhibit 2: VR Experience Zone, and Exhibit 3: AI Art Gallery."
        elif any(word in prompt_lower for word in ["product", "demo"]):
            return "Products on display include Product A: Quantum Computer and Product B: Neural Interface."
        return "I found information about that in the event knowledge. Please ask for more specific details."
    return "I am here to help you with this event. You can ask me about the schedule, venue, exhibits, products, speakers, or experience zones."

def check_ollama_status() -> bool:
    try:
        response = requests.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
        return response.status_code == 200
    except:
        return False

def list_available_models() -> list:
    try:
        response = requests.get(f"{OLLAMA_BASE_URL}/api/tags", timeout=5)
        if response.status_code == 200:
            return [model["name"] for model in response.json().get("models", [])]
    except:
        pass
    return []