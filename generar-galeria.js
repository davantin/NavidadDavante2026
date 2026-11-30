#!/usr/bin/env node
'use strict';

/*
 * Programa realizado por la clase de 2ºDAM del centro Davante Castellón de la Plana.
 * 
 * Fecha: 30/11/2026
 * 
 * Genera el archivo galeria.js a partir del contenido de la carpeta imagenes/.
 *
 * Convención de nombres: el nombre de cada archivo empieza por el día real
 * de la puerta (no por el número de puerta!!!OJO!!!), con dos dígitos y un separador (-).
 * 
 * EJEMPLOS: 01-entrada.webp, 07-foto-1.avif, 09-video-sorpresa.webp ...
 *
 * Vídeos: la miniatura se guarda como imagen normal y se enlaza a YouTube
 * en imagenes/videos.txt, con una línea por vídeo:
 *   09-video-sorpresa.webp | https://youtu.be/XXXXXXXXXXX
 */

const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, 'imagenes');
const SALIDA = path.join(DIR, 'galeria.js');
const VIDEOS = path.join(DIR, 'videos.txt');
const DIAS_VALIDOS = [1, 2, 3, 4, 7, 9, 10, 11, 14, 15, 16, 17, 18, 21];
const EXTENSIONES = /\.(webp|avif|jpe?g|png|gif)$/i;
const PREFIJO_DIA = /^(\d{1,2})[-_ .]/;
const URL_YOUTUBE = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//i;

let avisos = 0;
function avisar(mensaje) {
  avisos++;
  console.warn('AVISO: ' + mensaje);
}

function leerVideos() {
  const mapa = new Map();
  if (!fs.existsSync(VIDEOS)) return mapa;
  const lineas = fs.readFileSync(VIDEOS, 'utf8').split(/\r?\n/);
  lineas.forEach(function (linea, i) {
    const texto = linea.trim();
    if (!texto || texto.charAt(0) === '#') return;
    const corte = texto.indexOf('|');
    if (corte === -1) {
      avisar('videos.txt, línea ' + (i + 1) + ': falta el separador "|". Formato: archivo | url');
      return;
    }
    
    const archivo = texto.slice(0, corte).trim();
    const url = texto.slice(corte + 1).trim();
    if (!URL_YOUTUBE.test(url)) {
      avisar('videos.txt, línea ' + (i + 1) + ': la URL no es de YouTube (debe empezar por https://). Se ignora.');
      return;
    }
    mapa.set(archivo.toLowerCase(), url);
  });
  return mapa;
}

function main() {
  if (!fs.existsSync(DIR)) fs.mkdirSync(DIR, { recursive: true });

  const videos = leerVideos();
  const usados = new Set();
  const galeria = {};
  let fotos = 0;
  let clips = 0;

  const archivos = fs.readdirSync(DIR)
    .filter(function (f) { return EXTENSIONES.test(f); })
    .sort(function (a, b) { return a.localeCompare(b, 'es', { numeric: true }); });

  archivos.forEach(function (nombre) {
    const m = PREFIJO_DIA.exec(nombre);
    if (!m) {
      avisar(nombre + ': no empieza por el día (ej. 07-foto.webp). Se ignora.');
      return;
    }
    const dia = parseInt(m[1], 10);
    if (DIAS_VALIDOS.indexOf(dia) === -1) {
      avisar(nombre + ': el día ' + dia + ' no tiene puerta (válidos: ' + DIAS_VALIDOS.join(', ') + '). Se ignora.');
      return;
    }
    const src = 'imagenes/' + encodeURIComponent(nombre);
    const url = videos.get(nombre.toLowerCase());
    if (!galeria[dia]) galeria[dia] = [];
    if (url) {
      galeria[dia].push({ tipo: 'video', src: src, url: url });
      usados.add(nombre.toLowerCase());
      clips++;
    } else {
      galeria[dia].push({ tipo: 'foto', src: src });
      fotos++;
    }
  });

  videos.forEach(function (url, archivo) {
    if (!usados.has(archivo)) avisar('videos.txt: no existe la miniatura "' + archivo + '" en imagenes/.');
  });

  const contenido = '/* Archivo generado por generar-galeria.js. No lo edites a mano. */\n' +
    'window.GALERIA = ' + JSON.stringify(galeria, null, 2) + ';\n';
  fs.writeFileSync(SALIDA, contenido, 'utf8');

  console.log('Galería generada: ' + fotos + ' fotos y ' + clips + ' vídeos en ' + Object.keys(galeria).length + ' días.');
  if (avisos > 0) console.log('Hay ' + avisos + ' aviso(s) arriba.');
}

main();