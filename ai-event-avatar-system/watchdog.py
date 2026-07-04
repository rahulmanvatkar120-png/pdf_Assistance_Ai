#!/usr/bin/env python3
"""Watchdog script to monitor and restart services if they crash."""
import subprocess
import time
import psutil
import logging
import os
from logging.handlers import RotatingFileHandler

logging.basicConfig(
    level=logging.INFO,
    handlers=[
        RotatingFileHandler("../data/logs/watchdog.log", maxBytes=1024*1024, backupCount=3),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

SERVICES = [
    {"name": "uvicorn", "cmd": ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"], "cwd": "backend"},
    {"name": "admin-panel", "cmd": ["npm", "run", "dev"], "cwd": "apps/admin-panel"},
]

def is_process_running(name: str) -> bool:
    for proc in psutil.process_iter(['name', 'cmdline']):
        try:
            if name.lower() in ' '.join(proc.info.get('cmdline', [])).lower():
                return True
        except:
            pass
    return False

def start_service(service: dict):
    logger.info(f"Starting {service['name']}...")
    proc = subprocess.Popen(
        service["cmd"],
        cwd=os.path.join(os.path.dirname(__file__), service["cwd"]),
        creationflags=subprocess.CREATE_NEW_PROCESS_GROUP
    )
    return proc

def main():
    logger.info("Watchdog started")
    
    os.makedirs("../data/logs", exist_ok=True)
    
    processes = {}
    for service in SERVICES:
        proc = start_service(service)
        processes[service["name"]] = proc
        time.sleep(2)
    
    while True:
        for service in SERVICES:
            if not is_process_running(service["name"]):
                logger.warning(f"{service['name']} crashed, restarting...")
                proc = start_service(service)
                processes[service["name"]] = proc
        time.sleep(10)

if __name__ == "__main__":
    main()