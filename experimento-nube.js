// E6: mide el sitio real en Cloudflare Pages.
// Uso: node experimento-nube.js [segundos de vigilancia]
// Sin segundos solo muestra las mediciones. Con segundos también vigila el cambio de versión
// (hay que publicar desde el panel de Cloudflare) y reemplaza evidencias/resultados_nube.json.
const fs = require('node:fs');
const path = require('node:path');

const SITIO = 'https://horarios-cooperativa.pages.dev';
const PAGINAS = ['/', '/ruta-R1', '/ruta-R2', '/ruta-R3', '/ruta-R4', '/horarios.json'];
const segundos = Number(process.argv[2]) || 0;
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function version(p) {
  try {
    const r = await fetch(SITIO + p, { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    const t = await r.text();
    if (r.status !== 200) return `HTTP ${r.status}`;
    return p.endsWith('.json') ? JSON.parse(t).version : t.match(/name="version" content="(.*?)"/)?.[1] ?? 'incompleta';
  } catch (e) { return `error ${e.name}`; }
}

(async () => {
  const r = { fecha: new Date().toISOString(), sitio: SITIO };
  const oficina = await fetch('http://127.0.0.1:3001').then((x) => x.status, () => 'no responde');
  const tiempos = []; let bien = 0;
  for (let i = 0; i < 20; i++) {
    const t = performance.now();
    if (!Number.isNaN(Number(await version('/')))) bien++;
    tiempos.push(performance.now() - t);
  }
  tiempos.sort((a, b) => a - b);
  r.disponibilidad = { servidorOficina: oficina, sitioPublico: `${bien}/20`, medianaMs: Math.round((tiempos[9] + tiempos[10]) / 2), maximoMs: Math.round(tiempos[19]) };
  const a = await fetch(SITIO + '/horarios.json');
  const b = await fetch(SITIO + '/horarios.json', { headers: { 'If-None-Match': a.headers.get('etag') } });
  r.cache = { cacheControl: a.headers.get('cache-control'), revalidacion: b.status, bytesRevalidacion: (await b.arrayBuffer()).byteLength };
  r.direccionInexistente = (await fetch(SITIO + '/no-existe')).status;
  console.log(r);

  if (segundos) {
    console.log(`Vigilando ${segundos} s...`);
    const rondas = []; const fin = Date.now() + segundos * 1000;
    while (Date.now() < fin) {
      const inicio = Date.now();
      const v = await Promise.all(PAGINAS.map(version));
      const clave = v.join(',');
      if (clave !== rondas.at(-1)?.clave) { console.log(new Date(inicio).toISOString(), clave); rondas.push({ hora: new Date(inicio).toISOString(), clave, rondas: 0 }); }
      rondas.at(-1).rondas++;
      await espera(Math.max(0, 500 - (Date.now() - inicio)));
    }
    r.cambioDeVersion = { paginas: PAGINAS, secuencia: rondas };
  }
  if (segundos) fs.writeFileSync(path.join(__dirname, 'evidencias/resultados_nube.json'), JSON.stringify(r, null, 2) + '\n');
})();
