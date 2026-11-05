@echo off
setlocal
chcp 65001 >nul
title ATLA Launcher

echo =======================================================
echo   ATLA - Country Intelligence Platform
echo =======================================================
echo.

set "ROOT=%~dp0"
set "VENV_DIR=%ROOT%backend\.venv"
set "VENV_PYTHON=%VENV_DIR%\Scripts\python.exe"
set "VENV_PIP=%VENV_DIR%\Scripts\pip.exe"

:: 1. Check Python
where python >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Python was not found in your PATH.
    echo Please install Python 3.10+ from https://www.python.org/ and check "Add to PATH".
    echo.
    pause
    exit /b 1
)

:: 2. Check Node / npm
where npm >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Node.js / npm was not found in your PATH.
    echo Please install Node.js from https://nodejs.org/.
    echo.
    pause
    exit /b 1
)

:: 3. Setup Python Virtual Environment
if not exist "%VENV_PYTHON%" (
    echo [1/3] Creating Python virtual environment in backend\.venv...
    python -m venv "%VENV_DIR%"
    if %ERRORLEVEL% neq 0 (
        echo [ERROR] Failed to create virtual environment.
        pause
        exit /b 1
    )
    echo [2/3] Installing backend dependencies...
    "%VENV_PIP%" install -r "%ROOT%backend\requirements.txt"
    if %ERRORLEVEL% neq 0 (
        echo [ERROR] Failed to install backend dependencies.
        pause
        exit /b 1
    )
) else (
    echo [1/3] Python environment ready.
    echo [2/3] Backend dependencies ready.
)

:: 4. Setup Frontend Dependencies
if not exist "%ROOT%frontend\node_modules" (
    echo [3/3] Installing frontend dependencies...
    cd /d "%ROOT%frontend"
    call npm install
    if %ERRORLEVEL% neq 0 (
        echo [ERROR] Failed to install frontend dependencies.
        cd /d "%ROOT%"
        pause
        exit /b 1
    )
    cd /d "%ROOT%"
) else (
    echo [3/3] Frontend dependencies ready.
)

echo.
echo =======================================================
echo   Starting ATLA Backend (:5001) and Frontend (:5173)...
echo =======================================================
echo.

:: Launch Backend in its own window
start "ATLA Backend" cmd /k "%ROOT%backend\run_backend.bat"

:: Launch Frontend in its own window
start "ATLA Frontend" cmd /k "%ROOT%frontend\run_frontend.bat"

:: Give servers 3 seconds to spin up
ping 127.0.0.1 -n 4 >nul

:: Open user's default browser to ATLA
start http://localhost:5173

echo ATLA is now running!
echo   Frontend : http://localhost:5173
echo   Backend  : http://127.0.0.1:5001
echo.
echo Separate windows have opened for Backend and Frontend.
echo Closing those windows will stop the servers.
echo.
echo You may close this launcher window at any time.
pause
