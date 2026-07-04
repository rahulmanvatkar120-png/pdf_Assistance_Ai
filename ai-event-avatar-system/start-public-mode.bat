@echo off
REM Start Unity avatar in public fullscreen mode (or web avatar as fallback)

if exist "%~dp0apps\avatar-unity\AiAvatar.exe" (
    start "Avatar-Public" "%~dp0apps\avatar-unity\AiAvatar.exe" -fullscreen -public
) else (
    echo Unity not found, starting web avatar...
    cd /d "%~dp0apps\avatar-web"
    start "Avatar-Web" cmd /c "npm run dev"
)