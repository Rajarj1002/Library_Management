#!/usr/bin/env bash
# =====================================================================
#    Stop Smart Library Management System Services (Ports 5000 & 5173)
# =====================================================================

echo "Stopping Smart Library Management System servers..."

# Terminate processes on port 5000 (Flask) and 5173 (Vite)
fuser -k 5000/tcp 2>/dev/null && echo "✓ Stopped service on port 5000 (Backend)" || true
fuser -k 5173/tcp 2>/dev/null && echo "✓ Stopped service on port 5173 (Frontend)" || true

echo "All services stopped."
