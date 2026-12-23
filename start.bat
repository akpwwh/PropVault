@echo off
echo ========================================
echo   Starting PropVault (Backend + Frontend)
echo ========================================

start "PropVault Backend (FastAPI)" cmd /k "cd /d "%~dp0backend" && python -m uvicorn main:app --reload --port 8000"

if exist "C:\Program Files\nodejs\npm.cmd" (
    start "PropVault Frontend (Vite)" cmd /k "cd /d "%~dp0" && call "C:\Program Files\nodejs\npm.cmd" run dev"
) else (
    start "PropVault Frontend (Vite)" cmd /k "cd /d "%~dp0" && call npm.cmd run dev"
)

echo.
echo Both servers are starting in separate windows!
echo Frontend: http://localhost:5173
echo Backend:  http://127.0.0.1:8000
