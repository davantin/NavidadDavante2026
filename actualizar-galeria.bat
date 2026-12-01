REM Programa realizado por la clase de 2ºDAM centro Davante Castellón de la Plana.
REM
REM Fecha: 30/11/2026
REM
REM Script para generar la galeria en funcion de las imagenes introducidas en imagenes/

@echo off
cd /d "%~dp0"
node generar-galeria.js
if errorlevel 1 echo No se pudo ejecutar. Comprueba que Node.js esta instalado.
pause