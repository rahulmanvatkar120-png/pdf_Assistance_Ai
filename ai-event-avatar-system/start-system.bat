@echo off
REM Start the complete AI Event Avatar System

echo Starting AI Event Avatar System...

REM Start backend
cd /d "%~dp0backend"
start "Backend" cmd /c "uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

timeout /t 3 /nobreak >nul

REM Start admin panel
cd /d "%~dp0apps\admin-panel"
start "AdminPanel" cmd /c "npm run dev"

timeout /t 3 /nobreak >nul

REM Start avatar web (React Three Fiber)
cd /d "%~dp0apps\avatar-web"
start "Avatar-Web" cmd /c "npm run dev"

echo System started.
echo   Backend: http://localhost:8000
echo   Admin:   http://localhost:3000
echo   Avatar:  http://localhost:3001