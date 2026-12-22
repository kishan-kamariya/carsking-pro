@echo off
title CarsKing Pro Launcher
echo Starting CarsKing Pro (Django Backend + React Frontend)...
echo.

set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"

echo [1/2] Starting Django backend on http://127.0.0.1:8000 ...
start "CarsKing Pro Backend (8000)" /D "%BACKEND%" cmd /k "venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000"

echo [2/2] Starting React frontend on http://127.0.0.1:5173 ...
start "CarsKing Pro Frontend (5173)" /D "%FRONTEND%" cmd /k "npm run dev -- --host 127.0.0.1 --port 5173"

echo Waiting for servers to warm up...
timeout /t 10 /nobreak >nul

start "" "http://127.0.0.1:5173/"
echo.
echo CarsKing Pro is running!
echo   Frontend : http://127.0.0.1:5173/
echo   API Docs : http://127.0.0.1:8000/api/docs/
echo.
echo Close the two server windows to stop the app.
pause
