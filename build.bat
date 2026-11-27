@echo off
setlocal
cd /d "%~dp0"

echo [1/3] Locating Visual Studio Build Tools...
set "VCVARS="
if exist "C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat" set "VCVARS=C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\VC\Auxiliary\Build\vcvars64.bat"
if exist "C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat" set "VCVARS=C:\Program Files\Microsoft Visual Studio\2022\Community\VC\Auxiliary\Build\vcvars64.bat"

if "%VCVARS%"=="" (
    echo Could not find vcvars64.bat. Run this from a Developer Command Prompt.
    exit /b 1
)

call "%VCVARS%" >nul

echo [2/3] Compiling C++ Backend Server (FixItServer.exe)...
cl /nologo /EHsc /std:c++17 /Isrc /Iserver ^
  server\server_main.cpp server\http_server.cpp ^
  src\Billing.cpp src\Customer.cpp src\CustomerManager.cpp src\PasswordHash.cpp ^
  src\Repair.cpp src\RepairManager.cpp src\RepairRequest.cpp src\RepairTypes.cpp ^
  src\RequestManager.cpp src\Technician.cpp src\TechnicianManager.cpp ^
  /Fe:FixItServer.exe ws2_32.lib
if errorlevel 1 exit /b 1

echo [3/3] Building React Frontend (frontend\dist)...
cd /d "%~dp0frontend"
if not exist "node_modules" (
    call npm.cmd install
    if errorlevel 1 exit /b 1
)
call npm.cmd run build
if errorlevel 1 exit /b 1

echo.
echo Build complete! Run start.bat to launch FixIt.
