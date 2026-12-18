// Ejecuta los experimentos y guarda la evidencia. Uso:
//   node experimentos.js        (todos, y guarda evidencias/)
//   node experimentos.js e3     (solo uno, sin guardar)
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { fork } = require('node:child_process');
const { leerCsv, validar } = require('./src/datos');
const { generarSitio, avisoVigencia } = require('./src/generar');
const { publicarDirecto, publicarAtomico, raizVisible } = require('./src/publicar');

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'horarios-'));
const CSV = fs.readFileSync(path.join(__dirname, 'datos/horarios.csv'), 'utf8');
const FILAS = leerCsv(CSV).filas;
const salida = [];
const decir = (t = '') => { console.log(t); salida.push(t); };
const tabla = (filas) => {
  const cols = Object.keys(filas[0]);
  const ancho = cols.map((c) => Math.max(c.length, ...filas.map((f) => String(f[c]).length)));
  const linea = (v) => '  ' + v.map((x, i) => String(x).padEnd(ancho[i])).join('  ');
  decir(linea(cols)); decir(linea(ancho.map((a) => '-'.repeat(a))));
  filas.forEach((f) => decir(linea(cols.map((c) => f[c]))));
};

const hijos = new Set();
function arrancar(script, ...args) {
  return new Promise((ok, mal) => {
    const p = fork(path.join(__dirname, 'src', script), args.map(String));
    hijos.add(p);
    p.once('message', (m) => ok({ p, puerto: m.puerto }));
    p.once('error', mal);
  });
}
const apagar = (s) => new Promise((ok) => { s.p.once('exit', ok); s.p.kill(); hijos.delete(s.p); });

function pedir(puerto, { ruta = '/', headers = {}, agent } = {}) {
  return new Promise((ok, mal) => {
    const r = http.get({ host: '127.0.0.1', port: puerto, path: ruta, headers, agent, timeout: 3000 }, (res) => {
      const trozos = [];
      res.on('data', (d) => trozos.push(d));
      res.on('end', () => ok({ estado: res.statusCode, headers: res.headers, cuerpo: Buffer.concat(trozos) }));
      res.on('error', mal);
    });
    r.on('timeout', () => r.destroy(new Error('timeout')));
    r.on('error', mal);
  });
}
async function exitos(puerto, n) {
  let bien = 0;
  for (let i = 0; i < n; i++) try { if ((await pedir(puerto)).estado === 200) bien++; } catch { /* cuenta como fallo */ }
  return bien;
}

async function e1() {
  decir('E1. ADVERSA: se apaga el servidor de la oficina');
  const sitio = path.join(TMP, 'e1');
  publicarAtomico(sitio, generarSitio(FILAS, 1), 1);
  const oficina = await arrancar('servidor-dinamico.js', 0);
  const hosting = await arrancar('servidor-estatico.js', 0, sitio);
  const antes = [await exitos(oficina.puerto, 20), await exitos(hosting.puerto, 20)];
  await apagar(oficina);
  const durante = [await exitos(oficina.puerto, 20), await exitos(hosting.puerto, 20)];
  await apagar(hosting);
  const hostingCaido = await exitos(hosting.puerto, 20);
  const r = [
    { alternativa: 'A. Servidor en oficina', 'oficina encendida': `${antes[0]}/20`, 'oficina apagada': `${durante[0]}/20` },
    { alternativa: 'C. Sitio estático', 'oficina encendida': `${antes[1]}/20`, 'oficina apagada': `${durante[1]}/20` },
  ];
  tabla(r);
  decir(`  Límite: si cae el propio hosting estático responde ${hostingCaido}/20.`);
  return { filas: r, hostingCaido: `${hostingCaido}/20` };
}

async function e2() {
  decir('E2. Carga: 5000 visitas, 50 simultáneas, mediana de 5 repeticiones');
  const sitio = path.join(TMP, 'e2');
  publicarAtomico(sitio, generarSitio(FILAS, 1), 1);
  const medir = async (puerto) => {
    const agent = new http.Agent({ keepAlive: true, maxSockets: 50 });
    const lat = []; let quedan = 5000, fallos = 0;
    const t0 = performance.now();
    await Promise.all(Array.from({ length: 50 }, async () => {
      while (quedan-- > 0) {
        const t = performance.now();
        try { if ((await pedir(puerto, { agent })).estado !== 200) fallos++; } catch { fallos++; }
        lat.push(performance.now() - t);
      }
    }));
    const seg = (performance.now() - t0) / 1000;
    agent.destroy();
    lat.sort((a, b) => a - b);
    return { rps: 5000 / seg, p95: lat[Math.floor(lat.length * 0.95)], fallos };
  };
  const servidores = {
    'A. Dinámico (SQLite en disco)': await arrancar('servidor-dinamico.js', 0, path.join(TMP, 'e2.db')),
    'C1. Estático, lee disco por visita': await arrancar('servidor-estatico.js', 0, sitio),
    'C2. Estático, archivo en memoria': await arrancar('servidor-estatico.js', 0, sitio, 'no-cache', 'memoria'),
  };
  const datos = Object.fromEntries(Object.keys(servidores).map((n) => [n, []]));
  for (const s of Object.values(servidores)) await medir(s.puerto); // calentamiento
  for (let i = 0; i < 5; i++) for (const [n, s] of Object.entries(servidores)) datos[n].push(await medir(s.puerto));
  for (const s of Object.values(servidores)) await apagar(s);
  const mediana = (v) => [...v].sort((a, b) => a - b)[2];
  const r = Object.entries(datos).map(([alternativa, m]) => ({
    alternativa,
    'visitas/s': Math.round(mediana(m.map((x) => x.rps))),
    'p95 ms': mediana(m.map((x) => x.p95)).toFixed(1),
    fallos: m.reduce((a, x) => a + x.fallos, 0),
  }));
  tabla(r);
  return { filas: r };
}

async function e3() {
  decir('E3. ADVERSA: la conexión se corta durante la publicación');
  const v1 = generarSitio(FILAS, 1), v2 = generarSitio(FILAS, 2);
  const nombres = Object.keys(v2);
  const revisar = (destino) => {
    const raiz = raizVisible(destino);
    const versiones = new Set(); let roto = false;
    for (const n of nombres) {
      const t = fs.readFileSync(path.join(raiz, n), 'utf8');
      if (n.endsWith('.json')) { try { versiones.add(JSON.parse(t).version); } catch { roto = true; } }
      else { if (!t.endsWith('</html>')) roto = true; versiones.add(t.match(/name="version" content="(.*?)"/)?.[1]); }
    }
    return { roto, mezcla: versiones.size > 1 };
  };
  const probar = (nombre, pasos, publicar) => {
    let rotos = 0, mezclas = 0, danados = 0;
    for (let corte = 0; corte < pasos; corte++) {
      const d = path.join(TMP, `e3-${nombre}-${corte}`);
      publicar(d, v1, 1, -1);
      try { publicar(d, v2, 2, corte); } catch { /* corte esperado */ }
      const x = revisar(d);
      rotos += x.roto; mezclas += x.mezcla; danados += x.roto || x.mezcla;
    }
    return { publicación: nombre, 'puntos de corte': pasos, 'archivo truncado': rotos, 'versiones mezcladas': mezclas, 'sitio dañado': `${danados}/${pasos}` };
  };
  const r = [
    probar('directa', nombres.length, (d, s, v, corte) => publicarDirecto(d, s, { corte })),
    probar('atómica', nombres.length + 1, (d, s, v, corte) => publicarAtomico(d, s, v, { corte })),
  ];
  tabla(r);
  return { filas: r };
}

async function e4() {
  decir('E4. ADVERSA: la secretaria guarda un CSV con errores');
  const casos = {
    'hora imposible (25:70)': CSV.replace('05:30', '25:70'),
    'precio vacío': CSV.replace('05:30;4.00', '05:30;'),
    'precio negativo': CSV.replace('05:30;4.00', '05:30;-4.00'),
    'coma decimal (4,00)': CSV.replace('05:30;4.00', '05:30;4,00'),
    'horario duplicado': CSV.replace('08:00', '05:30'),
    'columna precio borrada': CSV.replace(';precio;', ';valor;'),
    'archivo sin filas': CSV.split('\n')[0],
    'precio 40.00 en vez de 4.00': CSV.replace('05:30;4.00', '05:30;40.00'),
    'ruta R1 a 4.50 en vez de 4.00': CSV.replaceAll(';4.00;', ';4.50;'),
  };
  const r = Object.entries(casos).map(([caso, texto]) => {
    const errores = validar(leerCsv(texto), FILAS);
    return { caso, 'sin validar': 'se publica', 'con validación': errores.length ? 'bloqueado' : 'SE PUBLICA', motivo: errores[0] || 'valor creíble: no se detecta' };
  });
  tabla(r);
  const falsos = validar(leerCsv(CSV), FILAS).length;
  const bloqueados = r.filter((x) => x['con validación'] === 'bloqueado').length;
  decir(`  Bloqueados ${bloqueados}/${r.length}. Errores señalados en el CSV correcto: ${falsos}.`);
  return { filas: r, bloqueados: `${bloqueados}/${r.length}`, falsosPositivos: falsos };
}

async function e5() {
  decir('E5. Información atrasada por la caché (peticiones reales, reloj simulado)');
  // Un pasajero consulta cada minuto durante una hora; el cambio se publica en el minuto m (1..49).
  const politica = async (cache) => {
    const sitio = path.join(TMP, `e5-${cache.replace(/\W/g, '')}`);
    publicarAtomico(sitio, generarSitio(FILAS, 1), 1);
    const s = await arrancar('servidor-estatico.js', 0, sitio, cache);
    const retrasos = []; let bytes = 0, consultas = 0, peticiones = 0, sin304 = 0;
    for (let m = 1; m <= 49; m++) {
      publicarAtomico(sitio, generarSitio(FILAS, 1), 1);
      let guardado = null, visto = null;
      for (let t = 0; t < 60; t++) {
        if (t === m) publicarAtomico(sitio, generarSitio(FILAS, 2), 2);
        consultas++;
        const edad = guardado ? (t - guardado.t) * 60 : Infinity;
        const max = Number(guardado?.cc.match(/max-age=(\d+)/)?.[1] ?? 0);
        if (edad >= max) {
          peticiones++;
          const x = await pedir(s.puerto, { ruta: '/horarios.json', headers: guardado ? { 'If-None-Match': guardado.etag } : {} });
          if (x.estado === 200) { sin304++; bytes += x.cuerpo.length; guardado = { cuerpo: x.cuerpo }; }
          Object.assign(guardado, { t, cc: x.headers['cache-control'], etag: x.headers.etag });
        }
        if (visto === null && JSON.parse(guardado.cuerpo).version === '2') visto = t;
      }
      retrasos.push(visto - m);
    }
    await apagar(s);
    return {
      'Cache-Control': cache,
      'retraso medio (min)': (retrasos.reduce((a, b) => a + b, 0) / retrasos.length).toFixed(1),
      'retraso máximo (min)': Math.max(...retrasos),
      consultas,
      'peticiones al hosting': peticiones,
      'descargas completas': sin304,
      'KB de contenido': (bytes / 1024).toFixed(0),
    };
  };
  const r = [await politica('max-age=600'), await politica('no-cache')];
  tabla(r);
  decir('  Oficina sin internet: el sitio sigue visible, pero envejece. Aviso al pasajero:');
  const avisos = [1, 24, 25, 72].map((h) => ({ 'horas sin publicar': h, aviso: avisoVigencia(0, h * 3600000, 24) || '(ninguno)' }));
  tabla(avisos);
  return { filas: r, avisos };
}

(async () => {
  const todos = { e1, e2, e3, e4, e5 };
  const pedido = process.argv[2]?.toLowerCase();
  if (pedido && !todos[pedido]) { console.error('Use: node experimentos.js [e1|e2|e3|e4|e5]'); process.exitCode = 1; return; }
  const resultados = {
    fecha: new Date().toISOString(),
    equipo: `${os.cpus()[0].model.trim()}, ${Math.round(os.totalmem() / 2 ** 30)} GB RAM, ${os.platform()}, Node ${process.version}`,
  };
  decir(`Equipo: ${resultados.equipo}`);
  decir(`Fecha: ${resultados.fecha}`);
  for (const n of pedido ? [pedido] : Object.keys(todos)) { decir(); resultados[n] = await todos[n](); }
  if (!pedido) {
    const sitio = generarSitio(FILAS, 1);
    resultados.tamanoBytes = { portada: Buffer.byteLength(sitio['index.html']), total: Object.values(sitio).reduce((a, c) => a + Buffer.byteLength(c), 0), archivos: Object.keys(sitio).length };
    decir(`\nTamaño: portada ${resultados.tamanoBytes.portada} bytes; sitio ${resultados.tamanoBytes.total} bytes en ${resultados.tamanoBytes.archivos} archivos.`);
    const dir = path.join(__dirname, 'evidencias');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'resultados.json'), JSON.stringify(resultados, null, 2) + '\n');
    fs.writeFileSync(path.join(dir, 'salida_experimentos.txt'), salida.join('\n') + '\n');
    console.log('\nEvidencia guardada en evidencias/');
  }
})().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => {
  for (const p of hijos) p.kill();
  fs.rmSync(TMP, { recursive: true, force: true });
});
