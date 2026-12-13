@echo off
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo Python is not installed or not in PATH.
  pause
  exit /b 1
)
python -c "import edge_tts" 2>nul
if errorlevel 1 (
  echo Installing edge-tts...
  pip install edge-tts
)
python scripts\generate_audio.py %*
echo.
pause
