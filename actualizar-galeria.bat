@echo off
cd /d "%~dp0"
node generar-galeria.js
if errorlevel 1 echo No se pudo ejecutar. Comprueba que Node.js esta instalado.
pause