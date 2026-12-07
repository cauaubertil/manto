@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Node.js nao foi encontrado neste computador.
  echo  Instale em https://nodejs.org e rode este arquivo novamente.
  echo.
  pause
  exit /b 1
)
node server.js --open
pause
