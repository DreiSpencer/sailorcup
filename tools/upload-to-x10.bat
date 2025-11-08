@echo off
setlocal

if "%~1"=="" (
  echo Usage: %~nx0 ^<filePath^> [baseUrl] [ftps]
  echo   Requires env: X10_HOST, X10_USER, X10_PASS
  exit /b 1
)

set FILE=%~1
set BASE=%~2
set FTPS_SWITCH=
if /I "%~3"=="ftps" set FTPS_SWITCH=-Ftps

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0upload-to-x10.ps1" -FilePath "%FILE%" -BaseUrl "%BASE%" %FTPS_SWITCH%

endlocal



