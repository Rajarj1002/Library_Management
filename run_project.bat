@echo off
setlocal enabledelayedexpansion
title Smart Library Management System Launcher
cd /d "%~dp0"

echo =====================================================================
echo           SMART LIBRARY MANAGEMENT SYSTEM (SLMS)
echo           Pre-Final Year Project - Automated Launcher
echo =====================================================================
echo.

@rem 1. Check Python installation
echo [*] Checking Python environment...
if exist "%~dp0backend\venv\Scripts\python.exe" (
    set "PYTHON_CMD=%~dp0backend\venv\Scripts\python.exe"
    echo [OK] Using virtual environment Python: backend\venv
) else (
    where python >nul 2>nul
    if %errorlevel% neq 0 (
        echo [ERROR] Python was not found in PATH. Please install Python 3.10+ and re-run.
        pause
        exit /b 1
    )
    echo [*] Creating virtual environment in backend\venv...
    python -m venv "%~dp0backend\venv"
    set "PYTHON_CMD=%~dp0backend\venv\Scripts\python.exe"
    echo [*] Installing backend dependencies...
    "%PYTHON_CMD%" -m pip install --upgrade pip
    "%PYTHON_CMD%" -m pip install -r "%~dp0backend\requirements.txt"
)

@rem 2. Check Node.js and Frontend dependencies
echo [*] Checking Node.js environment...
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js or npm was not found in PATH. Please install Node.js v18 or higher and re-run.
    pause
    exit /b 1
)

if not exist "%~dp0frontend\node_modules" (
    echo [*] Installing frontend dependencies -- please wait...
    pushd "%~dp0frontend"
    call npm.cmd install
    popd
) else (
    echo [OK] Frontend dependencies already installed.
)

@rem 3. Database initialization
echo [*] Initializing / verifying database tables and seed accounts...
pushd "%~dp0backend"
"%PYTHON_CMD%" init_db.py
popd

echo.
echo =====================================================================
echo [*] Launching Flask Backend API on http://localhost:5000 ...
echo [*] Launching React Vite Frontend on http://localhost:5173 ...
echo =====================================================================
echo.

@rem 4. Start Backend API in a new dedicated window
start "SLMS Backend - Flask API (Port 5000)" /D "%~dp0backend" cmd /k ".\venv\Scripts\activate.bat && python run.py"

@rem 5. Start Frontend UI in a new dedicated window
start "SLMS Frontend - React Vite (Port 5173)" /D "%~dp0frontend" cmd /k "npm.cmd run dev"

@rem 6. Wait a few moments for servers to boot, then launch browser
echo [*] Waiting 3 seconds for servers to initialize...
ping 127.0.0.1 -n 4 >nul

echo [*] Opening default web browser to http://localhost:5173 ...
start http://localhost:5173

echo.
echo =====================================================================
echo                 DEMO LOGIN CREDENTIALS
echo =====================================================================
echo   Administrator : admin@library.com      /  Admin@123
echo   Librarian     : librarian@library.com  /  Librarian@123
echo   Student       : student1@college.edu   /  Student@123
echo =====================================================================
echo.
echo Both servers are now running in their respective command windows.
echo To stop all servers, run: stop_project.bat
echo.
pause
