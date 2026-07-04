@echo off
REM Stop all AI Event Avatar System services

echo Stopping AI Event Avatar System...

taskkill /f /im uvicorn.exe 2>nul
taskkill /f /im node.exe 2>nul
taskkill /f /im "AiAvatar.exe" 2>nul

echo System stopped.