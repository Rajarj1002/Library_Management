#!/usr/bin/env bash
# =====================================================================
#           SMART LIBRARY MANAGEMENT SYSTEM (SLMS)
#           Automated Launcher for Linux / Ubuntu
# =====================================================================

set -e

# ANSI Color Codes
CYAN='\033[0;36m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Determine script root directory
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" >/dev/null 2>&1 && pwd)"
cd "$ROOT_DIR"

echo -e "${CYAN}=====================================================================${NC}"
echo -e "${CYAN}       SMART LIBRARY MANAGEMENT SYSTEM (SLMS) - LINUX LAUNCHER       ${NC}"
echo -e "${CYAN}=====================================================================${NC}\n"

# 1. Verify Prerequisites
command -v python3 >/dev/null 2>&1 || {
    echo -e "${RED}[ERROR] python3 is required but not installed. Aborting.${NC}" >&2
    exit 1
}

command -v npm >/dev/null 2>&1 || {
    echo -e "${RED}[ERROR] npm / node is required but not installed. Aborting.${NC}" >&2
    exit 1
}

# 2. Check and activate Python Virtual Environment
echo -e "${YELLOW}[*] Checking Python environment...${NC}"
VENV_DIR="$ROOT_DIR/backend/venv"
if [ ! -d "$VENV_DIR" ]; then
    echo -e "${YELLOW}[*] Creating Python virtual environment in backend/venv...${NC}"
    python3 -m venv "$VENV_DIR"
    source "$VENV_DIR/bin/activate"
    echo -e "${YELLOW}[*] Installing backend dependencies...${NC}"
    pip install --upgrade pip
    pip install -r "$ROOT_DIR/backend/requirements.txt"
else
    source "$VENV_DIR/bin/activate"
    echo -e "${GREEN}[OK] Using virtual environment: $VENV_DIR${NC}"
fi

# 3. Check Frontend Dependencies
echo -e "${YELLOW}[*] Checking frontend dependencies...${NC}"
if [ ! -d "$ROOT_DIR/frontend/node_modules" ]; then
    echo -e "${YELLOW}[*] Installing node_modules in frontend (this may take a minute)...${NC}"
    cd "$ROOT_DIR/frontend"
    npm install
    cd "$ROOT_DIR"
else
    echo -e "${GREEN}[OK] Frontend dependencies already installed.${NC}"
fi

# 4. Database Initialization / Seeding
echo -e "${YELLOW}[*] Initializing / verifying database tables & seed accounts...${NC}"
cd "$ROOT_DIR/backend"
python init_db.py
cd "$ROOT_DIR"

# 5. Start Backend and Frontend processes
echo -e "\n${CYAN}=====================================================================${NC}"
echo -e "${CYAN}[*] Starting Flask Backend API on http://localhost:5000${NC}"
echo -e "${CYAN}[*] Starting React Vite Frontend on http://localhost:5173${NC}"
echo -e "${CYAN}=====================================================================${NC}\n"

# Trap Ctrl+C (SIGINT) and termination (SIGTERM) to kill child processes
cleanup() {
    echo -e "\n\n${YELLOW}[*] Shutting down Smart Library servers...${NC}"
    if [ -n "$BACKEND_PID" ]; then
        kill "$BACKEND_PID" 2>/dev/null || true
    fi
    if [ -n "$FRONTEND_PID" ]; then
        kill "$FRONTEND_PID" 2>/dev/null || true
    fi
    # Also clean up any lingering processes on ports 5000 and 5173
    fuser -k 5000/tcp 2>/dev/null || true
    fuser -k 5173/tcp 2>/dev/null || true
    echo -e "${GREEN}[✓] All services stopped cleanly.${NC}"
    exit 0
}
trap cleanup SIGINT SIGTERM EXIT

# Start backend
cd "$ROOT_DIR/backend"
python run.py > "$ROOT_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
echo -e "${GREEN}[OK] Backend running in background (PID: $BACKEND_PID, logs: backend.log)${NC}"

# Start frontend
cd "$ROOT_DIR/frontend"
npm run dev > "$ROOT_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
echo -e "${GREEN}[OK] Frontend running in background (PID: $FRONTEND_PID, logs: frontend.log)${NC}"

# 6. Wait for servers to initialize
sleep 3

# Attempt to open default web browser
if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "http://localhost:5173" >/dev/null 2>&1 &
elif command -v python3 >/dev/null 2>&1; then
    python3 -m webbrowser "http://localhost:5173" >/dev/null 2>&1 &
fi

echo -e "\n${GREEN}=====================================================================${NC}"
echo -e "${GREEN}                       DEMO LOGIN ACCOUNTS                           ${NC}"
echo -e "${GREEN}=====================================================================${NC}"
echo -e "  ${YELLOW}Administrator${NC} : admin@library.com      /  Admin@123"
echo -e "  ${YELLOW}Librarian    ${NC} : librarian@library.com  /  Librarian@123"
echo -e "  ${YELLOW}Student      ${NC} : student1@college.edu   /  Student@123"
echo -e "${GREEN}=====================================================================${NC}"
echo -e "Application is live at: ${CYAN}http://localhost:5173${NC}"
echo -e "Press ${RED}[Ctrl+C]${NC} in this window at any time to stop all services.\n"

# Wait for background processes
wait
