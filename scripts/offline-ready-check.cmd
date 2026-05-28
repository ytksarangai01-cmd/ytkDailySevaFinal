@echo off
setlocal
cd /d "%~dp0.."
echo Running offline readiness diagnostics...
powershell -NoProfile -ExecutionPolicy Bypass -File "scripts\offline-ready-check.ps1"
echo.
pause
