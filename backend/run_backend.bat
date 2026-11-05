@echo off
title ATLA Backend (:5001)
cd /d "%~dp0"
echo =======================================================
echo   ATLA Backend API (:5001)
echo =======================================================
echo.
"%~dp0.venv\Scripts\python.exe" app.py
if %ERRORLEVEL% neq 0 (
    echo.
    echo [ERROR] Backend stopped with error code %ERRORLEVEL%.
    pause
)

