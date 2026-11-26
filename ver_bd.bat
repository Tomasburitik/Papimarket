@echo off
title PapiMarket - Visor de Base de Datos
cd /d "%~dp0"

REM Configurar ruta de Node.js por si acaso
if exist "%APPDATA%\fnm\aliases\default\node.exe" (
    set "PATH=%APPDATA%\fnm\aliases\default;%PATH%"
)
if exist "%APPDATA%\fnm\node-versions\v26.13.1\installation\node.exe" (
    set "PATH=%APPDATA%\fnm\node-versions\v26.13.1\installation;%PATH%"
)
if exist "C:\Program Files\nodejs\node.exe" (
    set "PATH=C:\Program Files\nodejs;%PATH%"
)

node server/view_db.js

echo.
pause
