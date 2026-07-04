"""Knowledge extraction and processing service."""
import os
import PyPDF2
import docx
from typing import List, Optional
import re

def extract_text_from_file(filepath: str) -> str:
    ext = os.path.splitext(filepath)[1].lower()
    
    if ext == ".pdf":
        return extract_from_pdf(filepath)
    elif ext in [".docx", ".doc"]:
        return extract_from_docx(filepath)
    elif ext in [".txt", ".md"]:
        return extract_from_txt(filepath)
    elif ext in [".html", ".htm"]:
        return extract_from_html(filepath)
    else:
        raise ValueError(f"Unsupported file type: {ext}")

def extract_from_pdf(filepath: str) -> str:
    text = ""
    with open(filepath, "rb") as f:
        reader = PyPDF2.PdfReader(f)
        for page in reader.pages:
            text += page.extract_text() + "\n"
    return text

def extract_from_docx(filepath: str) -> str:
    doc = docx.Document(filepath)
    return "\n".join([para.text for para in doc.paragraphs])

def extract_from_txt(filepath: str) -> str:
    with open(filepath, "r", encoding="utf-8") as f:
        return f.read()

def extract_from_html(filepath: str) -> str:
    from bs4 import BeautifulSoup
    with open(filepath, "r", encoding="utf-8") as f:
        soup = BeautifulSoup(f.read(), "html.parser")
        return soup.get_text(separator="\n")

def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50) -> List[str]:
    sentences = re.split(r'[.!?]+', text)
    chunks = []
    current_chunk = ""
    
    for sentence in sentences:
        sentence = sentence.strip()
        if not sentence:
            continue
            
        if len(current_chunk) + len(sentence) > chunk_size and current_chunk:
            chunks.append(current_chunk.strip())
            words = current_chunk.split()[-overlap // 5:]
            current_chunk = " ".join(words)
        
        current_chunk += sentence + ". "
    
    if current_chunk:
        chunks.append(current_chunk.strip())
    
    return chunks