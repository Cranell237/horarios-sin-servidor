// Demostración para el video: servidor de oficina (3001) y hosting estático (3002).
const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');
const { fork } = require('node:child_process');
const { leerCsv, validar } = require('./src/datos');
const { generarSitio } = require('./src/generar');
const { publicarAtomico, raizVisible } = require('./src/publicar');

const SITIO = path.join(__dirname, 'tmp/sitio');
const CSV = path.join(__dirname, 'datos/horarios.csv');
fs.rmSync(SITIO, { recursive: true, force: true });
let version = 0, oficina = null;

function publicar(horasAtras = 0) {
  const datos = leerCsv(fs.readFileSync(CSV, 'utf8'));
  const anteriores = version ? JSON.parse(fs.readFileSync(path.join(raizVisible(SITIO), 'horarios.json'), 'utf8')).horarios : [];
  const errores = validar(datos, anteriores);
  if (errores.length) { console.log(`PUBLICACIÓN BLOQUEADA. Sigue visible la versión ${version}:`); errores.forEach((e) => console.log(' - ' + e)); return; }
  version++;
  publicarAtomico(SITIO, generarSitio(datos.filas, version, new Date(Date.now() - horasAtras * 3600000).toISOString()), version);
  console.log(`Versión ${version} publicada.`);
}
const encender = () => { if (!oficina) oficina = fork(path.join(__dirname, 'src/servidor-dinamico.js'), ['3001']); console.log('Oficina encendida.'); };
const apagar = () => { oficina?.kill(); oficina = null; console.log('Oficina apagada: http://127.0.0.1:3001 ya no responde.'); };

publicar();
const hosting = fork(path.join(__dirname, 'src/servidor-estatico.js'), ['3002', SITIO, 'no-cache']);
encender();
console.log(`
  Servidor de la oficina: http://127.0.0.1:3001
  Sitio estático:         http://127.0.0.1:3002
  Comandos: apagar | encender | publicar | antiguo | salir
  (antiguo = publica con fecha de hace 30 h para ver el aviso)`);

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: '> ' });
const acciones = { apagar, encender, publicar: () => publicar(), antiguo: () => publicar(30), salir: () => rl.close() };
rl.prompt();
rl.on('line', (l) => { const a = l.trim().toLowerCase(); if (acciones[a]) acciones[a](); else if (a) console.log('Comando no reconocido'); if (a !== 'salir') rl.prompt(); });
rl.on('close', () => { oficina?.kill(); hosting.kill(); process.exit(); });
