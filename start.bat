@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

if "%PORT%"=="" set PORT=8080

where bun >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    if exist "%USERPROFILE%\.bun\bin\bun.exe" (
        set "BUN_BIN=%USERPROFILE%\.bun\bin\bun.exe"
    ) else (
        echo ============================================================
        echo [ERRO] O runtime Bun nao foi encontrado no Windows.
        echo Instale abrindo o PowerShell e executando:
        echo   powershell -c "irm bun.sh/install.ps1 | iex"
        echo ============================================================
        pause
        exit /b 1
    )
) else (
    set "BUN_BIN=bun"
)

echo ============================================================
echo   ORDO REALITAS // TERMINAL C.R.I.S. ^& VIRTUAL TABLETOP
echo ============================================================
echo   Acesso no Navegador: http://localhost:%PORT%/lobby.html
echo   (Para criar link online gratuito: em outro terminal rode "bun run tunnel")
echo ============================================================

if "%1"=="--tunnel" (
    start "Ordo Tunnel" cmd /k ""%BUN_BIN%" scripts/tunnel.js"
)

"%BUN_BIN%" server.js
pause
