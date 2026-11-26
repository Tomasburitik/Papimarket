@echo off
title Subir PapiMarket a GitHub
cd /d "%~dp0"

echo ========================================================
echo        SUBIENDO PROYECTO PAPIMARKET A GITHUB
echo ========================================================
echo.

set "PATH=C:\Program Files\Git\cmd;%PATH%"

echo Repositorio remoto configurado:
git remote -v
echo.
echo Ejecutando: git push -u origin main
echo (Si es la primera vez, se abrira una ventana en tu navegador para autorizar con GitHub)
echo.

git push -u origin main

if %ERRORLEVEL% equ 0 (
    echo.
    echo ========================================================
    echo    PROYECTO SUBIDO CON EXITO A TU REPOSITORIO GITHUB
    echo ========================================================
) else (
    echo.
    echo [AVISO] Si te dio error, verifica que el nombre del repositorio
    echo en GitHub coincida exactamente.
)

echo.
pause
