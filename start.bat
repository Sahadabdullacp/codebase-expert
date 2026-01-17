@echo off
echo =============================
echo CodeBase Expert - Quick Start
echo =============================
echo.

echo Starting Backend Server...
start cmd /k "cd backend && venv\Scripts\activate && uvicorn app.main:app --reload"

timeout /t 3 /nobreak > nul

echo Starting Frontend Server...
start cmd /k "cd frontend && npm start"

timeout /t 3 /nobreak > nul

echo.
echo ✅ Both servers are starting!
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:4200
echo.
echo Press any key to exit...
pause > nul
