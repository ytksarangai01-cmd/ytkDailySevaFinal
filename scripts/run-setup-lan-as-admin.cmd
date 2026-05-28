@echo off
setlocal
cd /d "%~dp0.."
echo Requesting administrator permission for LAN firewall setup...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Process PowerShell -Verb RunAs -ArgumentList '-NoProfile -ExecutionPolicy Bypass -File ""%cd%\scripts\setup-lan.ps1""'"
echo.
echo If prompted by UAC, click Yes.
pause
