@echo off
rem Mereb Pay launch deck: double-click to start (Windows).
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install it from nodejs.org ^(LTS^), then double-click this again.
  pause
  exit /b 1
)

if not exist node_modules (
  echo First run: installing ^(needs internet, once^)...
  call npm install
  if errorlevel 1 ( pause & exit /b 1 )
)

node scripts\start.mjs %*
echo The show has stopped.
pause
