"""SQLAlchemy models for the AI Event Avatar System."""
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Float, LargeBinary, JSON
from sqlalchemy.sql import func
from app.database import Base

class Event(Base):
    __tablename__ = "events"
    
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(Text)
    venue = Column(String)
    date = Column(String)
    schedule = Column(Text)
    speaker_list = Column(Text)
    product_info = Column(Text)
    exhibit_info = Column(Text)
    experience_zones = Column(Text)
    is_active = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class Knowledge(Base):
    __tablename__ = "knowledge"
    
    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(String, index=True)
    document_id = Column(String, index=True)  # Unique ID for each uploaded document
    filename = Column(String, nullable=False)
    original_path = Column(String)
    text_content = Column(Text)
    chunk_index = Column(Integer)
    chunk_text = Column(Text)
    vector_id = Column(String, unique=True)
    uploaded_at = Column(DateTime, server_default=func.now())

class ActiveDocument(Base):
    __tablename__ = "active_document"
    
    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(String, unique=True, index=True)
    document_id = Column(String)
    filename = Column(String)
    activated_at = Column(DateTime, server_default=func.now())

class VoiceSettings(Base):
    __tablename__ = "voice_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(String, index=True)
    stt_model = Column(String, default="base")
    tts_model = Column(String, default="en_US-ryan-medium")
    silence_timeout = Column(Float, default=3.0)
    voice_speed = Column(Float, default=1.0)
    voice_pitch = Column(Float, default=1.0)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class AvatarSettings(Base):
    __tablename__ = "avatar_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(String, index=True)
    avatar_model = Column(String, default="default_avatar")
    idle_animation = Column(String, default="idle")
    listening_animation = Column(String, default="listen")
    thinking_animation = Column(String, default="think")
    speaking_animation = Column(String, default="speak")
    lip_sync_enabled = Column(Boolean, default=True)
    subtitle_enabled = Column(Boolean, default=True)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class BackgroundSettings(Base):
    __tablename__ = "background_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(String, index=True)
    background_image = Column(String)
    background_video = Column(String)
    background_color = Column(String, default="#000000")
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class BehaviourSettings(Base):
    __tablename__ = "behaviour_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(String, index=True)
    blocked_topics = Column(Text, default="personal data, passwords, hacking, illegal activities")
    fallback_message = Column(Text, default="I am here to help you with this event. You can ask me about the schedule, venue, exhibits, products, speakers, or experience zones.")
    max_context_length = Column(Integer, default=5)
    temperature = Column(Float, default=0.7)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class LogEntry(Base):
    __tablename__ = "logs"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, server_default=func.now())
    level = Column(String, default="INFO")
    source = Column(String)
    message = Column(Text)
    log_metadata = Column(Text)

class SystemSettings(Base):
    __tablename__ = "system_settings"
    
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String, unique=True, nullable=False)
    value = Column(Text)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())