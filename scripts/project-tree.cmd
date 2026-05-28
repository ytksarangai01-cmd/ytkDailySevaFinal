@echo off
setlocal
cd /d "%~dp0.."
echo.
echo YTK Daily Seva - Project Tree
echo Root: %cd%
echo.
tree /F /A
echo.
pause
