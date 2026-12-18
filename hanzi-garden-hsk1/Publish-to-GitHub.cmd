@echo off
setlocal
pushd "%~dp0"
echo Publish the original Hanzi Garden release privately to Reach-11/hanzi-garden-hsk1
node local\publish.mjs
pause
popd
endlocal
