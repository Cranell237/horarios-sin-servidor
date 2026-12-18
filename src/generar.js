// Convierte los horarios en archivos estáticos: portada, una página por ruta y un JSON.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Se ejecuta también en el navegador del pasajero (se incrusta en cada página).
function avisoVigencia(generadoMs, ahoraMs, limiteHoras) {
  const horas = (ahoraMs - generadoMs) / 3600000;
  return horas > limiteHoras
    ? `Atención: datos publicados hace ${Math.floor(horas)} h. Confirme en ventanilla.`
    : '';
}

function pagina(titulo, filas, meta, enlaces = '') {
  return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta name="version" content="${esc(meta.version)}"><title>${esc(titulo)}</title>
<style>body{font:16px system-ui;max-width:760px;margin:2rem auto;padding:0 1rem;color:#1d2733}
table{border-collapse:collapse;width:100%}td,th{padding:.5rem;border-bottom:1px solid #ccd5dd;text-align:left}
.demorado{color:#8a5200}.suspendido{color:#b00020}#aviso:not(:empty){background:#fff0c2;padding:.75rem}</style></head>
<body><h1>${esc(titulo)}</h1><p id="aviso" role="status"></p>
<p>Versión ${esc(meta.version)}. Publicado: ${esc(meta.generado)}</p>
<table><tr><th>Ruta</th><th>Origen</th><th>Destino</th><th>Hora</th><th>Precio</th><th>Estado</th></tr>
${filas.map((f) => `<tr class="${esc(f.estado)}"><td>${esc(f.ruta)}</td><td>${esc(f.origen)}</td><td>${esc(f.destino)}</td><td>${esc(f.hora)}</td><td>$${esc(f.precio)}</td><td>${esc(f.estado)}</td></tr>`).join('\n')}
</table>${enlaces}
<script>${avisoVigencia}
document.getElementById('aviso').textContent=avisoVigencia(Date.parse(${JSON.stringify(meta.generado)}),Date.now(),24)</script>
</body></html>`;
}

// Devuelve { 'nombre de archivo': contenido }
function generarSitio(filas, version, generado = new Date().toISOString()) {
  const meta = { version: String(version), generado };
  const rutas = [...new Set(filas.map((f) => f.ruta))];
  const enlaces = `<p>${rutas.map((r) => `<a href="/ruta-${encodeURIComponent(r)}.html">Ruta ${esc(r)}</a>`).join(' | ')}</p>`;
  const sitio = { 'index.html': pagina('Horarios de la cooperativa', filas, meta, enlaces) };
  for (const r of rutas) {
    sitio[`ruta-${encodeURIComponent(r)}.html`] = pagina(`Ruta ${r}`, filas.filter((f) => f.ruta === r), meta, '<p><a href="/">Volver</a></p>');
  }
  sitio['horarios.json'] = JSON.stringify({ ...meta, horarios: filas }, null, 1);
  return sitio;
}

module.exports = { generarSitio, pagina, avisoVigencia };
