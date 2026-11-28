@echo off
title Stop Smart Library Management System
cd /d "%~dp0"

echo =====================================================================
echo    Stopping Smart Library Management System Services (5000 and 5173)
echo =====================================================================
echo.

@rem Kill process listening on port 5000 (Flask Backend)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5000 ^| findstr LISTENING') do (
    echo [*] Terminating process on port 5000 [PID %%a]
    taskkill /F /PID %%a >nul 2>nul
)

@rem Kill process listening on port 5173 (Vite Frontend)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5173 ^| findstr LISTENING') do (
    echo [*] Terminating process on port 5173 [PID %%a]
    taskkill /F /PID %%a >nul 2>nul
)

echo [OK] All Smart Library servers have been stopped.
echo.
ping 127.0.0.1 -n 3 >nul
