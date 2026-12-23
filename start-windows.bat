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
if not exist node_modules\next (
  echo Installing. This happens only once and can take a few minutes.
  call npm ci || goto failed
)
if not exist .env.local (
  echo.
  echo Choose the password you will use to manage the page.
  call npm run setup || goto failed
)
echo Preparing the page...
call npm run build || goto failed
echo.
echo The site is at http://localhost:3000 and the private form is at http://localhost:3000/admin
echo Keep this window open. Close it to stop the site.
start "" cmd /c "timeout /t 4 >nul & start http://localhost:3000"
call npm start
pause
exit /b 0
:failed
echo.
echo Something went wrong. The message above says what.
pause
exit /b 1
