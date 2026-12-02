@echo off
title NourishNet Full-Stack Launcher
echo ===================================================
echo Starting NourishNet Smart Mess Platform...
echo ===================================================

echo [1/2] Launching Backend Server on http://localhost:4000...
start "NourishNet Backend" cmd /k "cd backend && npm start"

timeout /t 2 /nobreak >nul

echo [2/2] Launching Frontend Development Server on http://localhost:5173...
start "NourishNet Frontend" cmd /k "cd frontend && npm run dev"

echo ===================================================
echo NourishNet is starting!
echo Backend:  http://localhost:4000
echo Frontend: http://localhost:5173
echo ===================================================
pause
