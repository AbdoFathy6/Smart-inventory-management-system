@echo off
cd /d "%~dp0"
title Project EDU - Starting...

echo [1/3] Starting MySQL...
tasklist /fi "imagename eq mysqld.exe" 2>nul | find /i "mysqld.exe" >nul
if %errorlevel% neq 0 (
    start "" /MIN "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe" --datadir="C:\ProgramData\MySQL\MySQL Server 8.4\Data" --port=3307 --bind-address=127.0.0.1
    timeout /t 8 /nobreak >nul
    echo [OK] MySQL started.
) else (
    echo [OK] MySQL already running.
)

echo [2/3] Starting Backend (port 5000)...
start "Backend" /MIN cmd /c "cd /d "%~dp0backend" && node server.js"
timeout /t 4 /nobreak >nul
echo [OK] Backend starting on http://localhost:5000

echo [3/3] Starting Frontend (port 3000)...
start "Frontend" /MIN cmd /c "cd /d "%~dp0frontend" && npm start"
timeout /t 3 /nobreak >nul
echo [OK] Frontend starting on http://localhost:3000

echo.
echo ========================================
echo  All services started!
echo  Frontend: http://localhost:3000
echo  Backend:  http://localhost:5000
echo  Login:    abdo.fathy531@gmail.com
echo  Password: password123
echo ========================================
echo.
echo  Close this window (services keep running).
pause >nul
