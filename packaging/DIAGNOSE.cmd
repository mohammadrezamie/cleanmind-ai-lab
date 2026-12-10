@echo off
setlocal
cd /d "%~dp0"
echo CleanMind AI Lab - diagnostic launch
echo Keep this window open. The browser may need to be opened manually.
echo.
if not exist "%~dp0CleanMind.exe" (
  echo ERROR: CleanMind.exe is missing. Extract the entire ZIP.
  pause
  exit /b 1
)
if not exist "%~dp0_internal\." (
  echo ERROR: _internal is missing. Extract the entire ZIP.
  pause
  exit /b 1
)
"%~dp0CleanMind.exe" --no-browser %*
set "EXITCODE=%ERRORLEVEL%"
echo.
echo CleanMind exited with code %EXITCODE%.
echo Use the startup log path printed above.
echo Default log location: %LOCALAPPDATA%\CleanMind\Logs\startup.log
echo If this file does not exist, copy the error shown above.
pause
exit /b %EXITCODE%
