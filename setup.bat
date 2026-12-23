@echo off
echo ========================================
echo   PropVault - Installing Dependencies
echo ========================================

echo.
echo [1/2] Installing Python backend packages...
python -m pip install -r "%~dp0backend\requirements.txt"

echo.
echo [2/2] Installing Frontend Node packages...
if exist "C:\Program Files\nodejs\npm.cmd" (
    call "C:\Program Files\nodejs\npm.cmd" install
) else (
    call npm.cmd install
)

echo.
echo Setup complete! Run start.bat to launch PropVault.
pause
