@echo off
REM Setup auto-start for the AI Event Avatar System
REM Run as Administrator

echo Setting up auto-start for AI Event Avatar System...

REM Get the full path to start-system.bat
set SCRIPT_PATH=%~dp0start-system.bat

REM Add to Windows startup folder
copy "%SCRIPT_PATH%" "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\"

echo Auto-start configured. The system will start automatically on Windows login.
pause