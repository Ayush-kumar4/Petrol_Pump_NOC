@echo off
title Petrolpumpnoc.in - Razorpay and email
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
call npm run --silent connect
if errorlevel 1 (
  echo Something went wrong. The message above says what. Run this file again.
  pause
  exit /b 1
)
echo.
echo Now restart the site: close its window, then run start-windows.bat again.
pause
exit /b 0
