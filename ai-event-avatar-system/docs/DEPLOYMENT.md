# AI Event Avatar System Deployment Checklist

## Hardware Requirements
- [ ] Windows mini PC or Intel NUC
- [ ] 86-inch portrait display
- [ ] Microphone (USB or built-in)
- [ ] Speaker system
- [ ] Internet connection (for initial setup only)

## Software Installation
- [ ] Python 3.10+ installed
- [ ] Node.js 20+ installed
- [ ] Ollama installed and running
- [ ] Piper TTS installed
- [ ] Git installed

## Initial Setup
- [ ] Clone repository to `C:\AiAvatar`
- [ ] Copy `.env.example` to `.env`
- [ ] Install Python dependencies: `pip install -r backend/requirements.txt`
- [ ] Install Node dependencies: `npm install` in `apps/admin-panel`
- [ ] Pull Ollama model: `ollama pull phi3:mini`
- [ ] Download Piper voice models to `assets/voice_models/`

## Event Configuration
- [ ] Create event via admin panel
- [ ] Upload knowledge files (PDF, DOCX, TXT)
- [ ] Configure avatar animations
- [ ] Configure voice settings
- [ ] Set behaviour controls
- [ ] Test in Test Console

## Production Deployment
- [ ] Run `setup-autostart.bat` as Administrator
- [ ] Configure Windows auto-login
- [ ] Test `start-system.bat`
- [ ] Verify admin panel at http://localhost:3000
- [ ] Verify backend at http://localhost:8000
- [ ] Test WebSocket connection in Unity

## Auto-start Setup
1. Run `setup-autostart.bat` as Administrator
2. Or manually add `start-system.bat` to Windows Startup folder
3. Verify watchdog is running via Task Manager

## Troubleshooting
- Check `data/logs/system.log` for errors
- Ensure Ollama is running: `ollama serve`
- Verify ports 8000 and 3000 are free
- Test microphone permissions in Windows