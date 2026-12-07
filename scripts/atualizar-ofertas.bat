@echo off
setlocal
cd /d "%~dp0.."

node scripts\coletar-ofertas.js %*
if errorlevel 1 (
  echo.
  echo Falha ao atualizar as ofertas. Os dados anteriores foram mantidos.
  exit /b 1
)

echo.
echo Ofertas atualizadas com sucesso.
