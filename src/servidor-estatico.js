// Alternativa C: imita a un hosting estático (solo entrega archivos, sin base de datos).
// Uso: node src/servidor-estatico.js <puerto> <carpeta> <Cache-Control> [memoria]
// Con "memoria" lee cada archivo una sola vez (no ve publicaciones posteriores; solo para E2).
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { raizVisible } = require('./publicar');

const [, , puerto = 3002, carpeta = 'tmp/sitio', cache = 'no-cache', modo = ''] = process.argv;
const memoria = new Map();
const TIPOS = { '.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8' };

const servidor = http.createServer((req, res) => {
  const ruta = new URL(req.url, 'http://x').pathname;
  const nombre = ruta === '/' ? 'index.html' : path.basename(ruta); // basename evita salir de la carpeta
  let cuerpo;
  try {
    cuerpo = memoria.get(nombre) ?? fs.readFileSync(path.join(raizVisible(carpeta), nombre));
    if (modo === 'memoria') memoria.set(nombre, cuerpo);
  } catch {
    res.writeHead(404).end('No encontrado');
    return;
  }
  const etag = `"${createHash('sha1').update(cuerpo).digest('hex').slice(0, 16)}"`;
  res.setHeader('ETag', etag);
  res.setHeader('Cache-Control', cache);
  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304).end();
    return;
  }
  res.setHeader('Content-Type', TIPOS[path.extname(nombre)] || 'application/octet-stream');
  res.end(cuerpo);
});
servidor.listen(Number(puerto), '127.0.0.1', () => process.send?.({ puerto: servidor.address().port }));
