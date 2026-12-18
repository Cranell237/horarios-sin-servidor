// Dos formas de publicar los mismos archivos.
// "corte" simula que la conexión se cae en el paso N: ese archivo queda a medias.
const fs = require('node:fs');
const path = require('node:path');

function escritor(corte) {
  let paso = 0;
  return (archivo, contenido) => {
    if (paso++ === corte) {
      fs.writeFileSync(archivo, contenido.slice(0, Math.floor(contenido.length / 2)));
      throw new Error('conexión interrumpida');
    }
    fs.writeFileSync(archivo, contenido);
  };
}

// Diseño inicial: sobrescribir los archivos visibles uno por uno.
function publicarDirecto(destino, sitio, { corte = -1 } = {}) {
  fs.mkdirSync(destino, { recursive: true });
  const escribir = escritor(corte);
  for (const [n, c] of Object.entries(sitio)) escribir(path.join(destino, n), c);
}

// Diseño corregido: carpeta nueva por versión y, al final, cambio de un puntero.
function publicarAtomico(destino, sitio, version, { corte = -1 } = {}) {
  const carpeta = `v-${version}`;
  fs.mkdirSync(path.join(destino, carpeta), { recursive: true });
  const escribir = escritor(corte);
  for (const [n, c] of Object.entries(sitio)) escribir(path.join(destino, carpeta, n), c);
  const temporal = path.join(destino, 'actual.tmp');
  escribir(temporal, carpeta);
  fs.renameSync(temporal, path.join(destino, 'actual')); // único paso visible para el público
}

// Carpeta que el público ve en este momento.
function raizVisible(destino) {
  const puntero = path.join(destino, 'actual');
  return fs.existsSync(puntero) ? path.join(destino, fs.readFileSync(puntero, 'utf8')) : destino;
}

module.exports = { publicarDirecto, publicarAtomico, raizVisible };
