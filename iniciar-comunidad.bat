@echo off
title Comunidad Alerta

echo ==========================================
echo        INICIANDO COMUNIDAD ALERTA
echo ==========================================
echo.

echo [1/2] Iniciando Backend...
start "Backend Comunidad Alerta" powershell -NoExit -Command "cd 'C:\Proyectos\Comunidad_Alerta\backend'; node server.js"

echo Esperando al servidor...
timeout /t 3 /nobreak >nul

echo [2/2] Abriendo Android Studio...
cd /d C:\Proyectos\Comunidad_Alerta\mobile
call npx cap open android

exit