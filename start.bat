@echo off
setlocal
cd /d "%~dp0"

if not exist "FixItServer.exe" (
    echo FixItServer.exe not found. Running build.bat...
    call build.bat
    if errorlevel 1 exit /b 1
)

if not exist "frontend\dist\index.html" (
    echo Frontend build not found. Running build.bat...
    call build.bat
    if errorlevel 1 exit /b 1
)

echo Starting FixIt Server on http://localhost:8080 ...
start "" http://localhost:8080
FixItServer.exe
