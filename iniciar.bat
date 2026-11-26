@echo off
title PapiMarket - Servidor y Base de Datos
cd /d "%~dp0"

echo ========================================================
echo        BIENVENIDO A PAPIMARKET (E-COMMERCE)
echo ========================================================
echo.

REM 1. Deteccion y configuracion de Node.js en el PATH
set "NODE_EXE="

REM Verificar si ya esta disponible en PATH
where node.exe >nul 2>nul
if %ERRORLEVEL% equ 0 (
    set "NODE_EXE=node"
    goto :node_found
)

REM Buscar en rutas conocidas de FNM / Winget
if exist "%APPDATA%\fnm\aliases\default\node.exe" (
    set "PATH=%APPDATA%\fnm\aliases\default;%PATH%"
    set "NODE_EXE=%APPDATA%\fnm\aliases\default\node.exe"
    goto :node_found
)

if exist "%APPDATA%\fnm\node-versions\v26.13.1\installation\node.exe" (
    set "PATH=%APPDATA%\fnm\node-versions\v26.13.1\installation;%PATH%"
    set "NODE_EXE=%APPDATA%\fnm\node-versions\v26.13.1\installation\node.exe"
    goto :node_found
)

REM Buscar en Program Files
if exist "C:\Program Files\nodejs\node.exe" (
    set "PATH=C:\Program Files\nodejs;%PATH%"
    set "NODE_EXE=C:\Program Files\nodejs\node.exe"
    goto :node_found
)

if exist "C:\Program Files (x86)\nodejs\node.exe" (
    set "PATH=C:\Program Files (x86)\nodejs;%PATH%"
    set "NODE_EXE=C:\Program Files (x86)\nodejs\node.exe"
    goto :node_found
)

echo [ERROR] No se encontro Node.js en las rutas habituales.
echo Por favor asegurate de tener Node.js instalado.
pause
exit /b 1

:node_found
echo [OK] Node.js detectado correctamente.

REM 2. Verificar si node_modules existe, si no, instalar
if not exist "node_modules" (
    echo [INFO] Primera ejecucion: Instalando dependencias del proyecto...
    call npm install
    if %ERRORLEVEL% neq 0 (
        echo [ERROR] Fallo al instalar dependencias con npm.
        pause
        exit /b 1
    )
)

echo.
echo [1/2] Iniciando Servidor Backend con Base de Datos SQLite (Puerto 3001)...
echo [2/2] Iniciando Frontend React + Vite (Puerto 5173)...
echo.
echo La aplicacion se abrira en tu navegador web: http://localhost:5173
echo Para detener la aplicacion presiona Ctrl + C en esta ventana.
echo ========================================================
echo.

node start.js

pause
