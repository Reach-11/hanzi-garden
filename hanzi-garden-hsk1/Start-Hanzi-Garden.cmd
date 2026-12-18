@echo off
setlocal
pushd "%~dp0" || exit /b 1
if exist "..\Start-Hanzi-Garden-Docker.cmd" (
  call "..\Start-Hanzi-Garden-Docker.cmd"
) else (
  echo Please extract the entire project and open Start-Hanzi-Garden-Docker.cmd.
  pause
  exit /b 1
)
popd
endlocal
