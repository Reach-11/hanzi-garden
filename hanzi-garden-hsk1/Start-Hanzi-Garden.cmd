@echo off
setlocal
pushd "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24 from https://nodejs.org/en/download and try again.
  pause
  exit /b 1
)
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)"
if errorlevel 1 (
  echo Please install Node.js 24 or later and reopen the app.
  pause
  exit /b 1
)
node local\server.mjs --open
if errorlevel 1 pause
popd
endlocal
