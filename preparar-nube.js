// Valida el CSV y deja en tmp/ un ZIP con las páginas para subir a Cloudflare Pages.
// Uso: node preparar-nube.js <versión>
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { leerCsv, validar } = require('./src/datos');
const { generarSitio } = require('./src/generar');

const version = process.argv[2];
if (!/^\d+$/.test(version || '')) { console.error('Use: node preparar-nube.js <versión>'); process.exit(1); }
const datos = leerCsv(fs.readFileSync(path.join(__dirname, 'datos/horarios.csv'), 'utf8'));

(async () => {
  // Compara con lo que está en línea para detectar saltos de precio.
  let anteriores = [];
  try {
    const r = await fetch('https://horarios-cooperativa.pages.dev/horarios.json', { signal: AbortSignal.timeout(8000) });
    anteriores = (await r.json()).horarios;
  } catch { console.warn('Aviso: no se pudo leer el sitio en línea; no se comparan los precios.'); }
  const errores = validar(datos, anteriores);
  if (errores.length) { console.error('BLOQUEADO:\n - ' + errores.join('\n - ')); process.exitCode = 1; return; }

  const carpeta = path.join(__dirname, 'tmp', `nube-v${version}`);
  fs.rmSync(carpeta, { recursive: true, force: true });
  fs.mkdirSync(carpeta, { recursive: true });
  const sitio = generarSitio(datos.filas, version);
  // Sin este archivo, Cloudflare Pages responde 200 con la portada ante cualquier dirección inexistente.
  sitio['404.html'] = '<!doctype html><html lang="es"><meta charset="utf-8"><title>No encontrado</title><h1>Página no encontrada</h1><p><a href="/">Ver los horarios</a></p></html>';
  for (const [n, c] of Object.entries(sitio)) fs.writeFileSync(path.join(carpeta, n), c);
  // tar viene incluido en Windows 10/11 y macOS, y crea ZIP con -a
  const tar = process.platform === 'win32' ? path.join(process.env.SystemRoot, 'System32', 'tar.exe') : 'tar';
  execFileSync(tar, ['-a', '-cf', `${carpeta}.zip`, '-C', carpeta, ...Object.keys(sitio)]);
  console.log(`Listo: ${carpeta}.zip (${Object.keys(sitio).length} archivos)`);
})();
