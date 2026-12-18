@echo off
setlocal
pushd "%~dp0" || exit /b 1
if not defined HANZI_PORT set "HANZI_PORT=3000"
docker compose version >nul 2>&1
if errorlevel 1 (
  echo Install Docker Desktop with Docker Compose, then reopen this launcher.
  goto failed
)
docker info >nul 2>&1
if errorlevel 1 (
  echo Open Docker Desktop and wait for the Linux engine to start, then try again.
  goto failed
)
docker compose -f compose.yaml up --build -d --wait
if errorlevel 1 (
  echo Startup failed. Check Docker Desktop and make sure the selected port is free.
  docker compose -f compose.yaml logs --tail 20 garden
  goto failed
)
start "" "http://127.0.0.1:%HANZI_PORT%/"
popd
exit /b 0

:failed
popd
pause
exit /b 1
