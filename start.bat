@echo off
echo ========================================================
echo   Starting ITS - Interview Tracking System
echo   Real-Time Adaptive AI Interview-as-a-Service Platform
echo ========================================================
echo.
echo Opening browser at http://localhost:5000 ...
start http://localhost:5000
echo Running ITS Server...
node backend/server.js
pause
