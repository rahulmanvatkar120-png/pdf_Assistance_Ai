"""Test suite for AI Event Avatar System."""
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    response = client.get("/api/system/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_list_events():
    response = client.get("/api/events")
    assert response.status_code == 200

def test_create_event():
    response = client.post("/api/events", json={
        "name": "Test Event",
        "description": "Test Description"
    })
    assert response.status_code == 200