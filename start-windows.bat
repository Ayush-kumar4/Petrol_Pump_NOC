@echo off
title Petrolpumpnoc.in
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)"
if errorlevel 1 (
  echo This site needs Node.js 22.13 or newer. Get the LTS version from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
fc /b package-lock.json node_modules\.installed-lock >nul 2>nul
if errorlevel 1 (
  echo Installing. This can take a few minutes the first time.
  call npm ci || goto failed
  copy /y package-lock.json node_modules\.installed-lock >nul
)
echo Preparing the page...
call npm run build || goto failed
echo.
echo The site is at http://localhost:3000 and the private form is at http://localhost:3000/admin
if not exist .env.local echo To use the private form, run set-admin-password.bat, then restart the site.
echo Keep this window open. Close it to stop the site.
start "" cmd /c "timeout /t 8 >nul & start http://localhost:3000"
call npm start
pause
exit /b 0
:failed
echo.
echo Something went wrong. The message above says what.
pause
exit /b 1
