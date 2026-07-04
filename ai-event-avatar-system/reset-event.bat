@echo off
REM Reset event to default state

echo Resetting event data...

cd /d "%~dp0backend"
python -c "from app.database import init_db; init_db()"

del /q "..\data\uploads\*.*" 2>nul
del /q "..\data\audio_temp\*.*" 2>nul
del /q "..\data\event_avatar.db" 2>nul

echo Event data reset complete.