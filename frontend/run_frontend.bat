@echo off
title ATLA Frontend (:5173)
cd /d "%~dp0"
echo =======================================================
echo   ATLA Frontend (:5173)
echo =======================================================
echo.
call npm run dev
if %ERRORLEVEL% neq 0 (
    echo.
    echo [ERROR] Frontend dev server stopped with error code %ERRORLEVEL%.
    pause
)

