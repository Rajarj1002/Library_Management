# =====================================================================
#           SMART LIBRARY MANAGEMENT SYSTEM (SLMS)
#           PowerShell Automated Launcher for Windows
# =====================================================================

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ScriptDir

Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "       SMART LIBRARY MANAGEMENT SYSTEM (SLMS) - LAUNCHER" -ForegroundColor Cyan
Write-Host "=====================================================================" -ForegroundColor Cyan

# 1. Check Python
Write-Host "`n[*] Checking Python virtual environment..." -ForegroundColor Yellow
$VenvPython = Join-Path $ScriptDir "backend\venv\Scripts\python.exe"
if (Test-Path $VenvPython) {
    Write-Host "[OK] Using virtual environment Python: backend\venv" -ForegroundColor Green
} else {
    Write-Host "[*] Creating virtual environment in backend\venv..." -ForegroundColor Yellow
    python -m venv backend\venv
    & $VenvPython -m pip install --upgrade pip
    & $VenvPython -m pip install -r backend\requirements.txt
}

# 2. Check Node / npm
Write-Host "`n[*] Checking Frontend dependencies..." -ForegroundColor Yellow
if (-not (Test-Path (Join-Path $ScriptDir "frontend\node_modules"))) {
    Write-Host "[*] Installing frontend packages via npm..." -ForegroundColor Yellow
    Set-Location (Join-Path $ScriptDir "frontend")
    npm.cmd install
    Set-Location $ScriptDir
} else {
    Write-Host "[OK] Frontend dependencies already installed." -ForegroundColor Green
}

# 3. Database initialization
Write-Host "`n[*] Verifying / seeding database..." -ForegroundColor Yellow
Set-Location (Join-Path $ScriptDir "backend")
& $VenvPython init_db.py
Set-Location $ScriptDir

# 4. Start Backend
Write-Host "`n[*] Starting Flask Backend API on http://localhost:5000..." -ForegroundColor Cyan
Start-Process cmd.exe -ArgumentList "/k", "cd /d `"$ScriptDir\backend`" && .\venv\Scripts\activate.bat && python run.py" -WindowStyle Normal

# 5. Start Frontend
Write-Host "[*] Starting React Vite Frontend on http://localhost:5173..." -ForegroundColor Cyan
Start-Process cmd.exe -ArgumentList "/k", "cd /d `"$ScriptDir\frontend`" && npm.cmd run dev" -WindowStyle Normal

# 6. Open Browser
Start-Sleep -Seconds 4
Write-Host "[*] Opening browser at http://localhost:5173..." -ForegroundColor Green
Start-Process "http://localhost:5173"

Write-Host "`n=====================================================================" -ForegroundColor Green
Write-Host "                       DEMO LOGIN ACCOUNTS" -ForegroundColor Green
Write-Host "=====================================================================" -ForegroundColor Green
Write-Host "  Admin     : admin@library.com      /  Admin@123" -ForegroundColor White
Write-Host "  Librarian : librarian@library.com  /  Librarian@123" -ForegroundColor White
Write-Host "  Student   : student1@college.edu   /  Student@123" -ForegroundColor White
Write-Host "=====================================================================" -ForegroundColor Green
Write-Host "Servers running in dedicated windows. Run .\stop_project.bat to terminate.`n" -ForegroundColor Gray
