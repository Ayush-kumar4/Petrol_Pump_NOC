@echo off
title Petrolpumpnoc.in - admin password
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
echo Choose the password you will use to manage the page.
call npm run setup || goto failed
echo.
echo Now restart the site: close its window, then run start-windows.bat again.
echo After that, sign in at http://localhost:3000/admin
pause
exit /b 0
:failed
echo.
echo The password was not saved. The message above says why. Run this file again.
pause
exit /b 1
