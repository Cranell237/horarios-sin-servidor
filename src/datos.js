// Lectura del CSV que edita la secretaria (Excel, separado por ;) y validación.
const COLUMNAS = ['ruta', 'origen', 'destino', 'hora', 'precio', 'estado'];
const ESTADOS = ['normal', 'demorado', 'suspendido'];

function leerCsv(texto) {
  const lineas = texto.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
  const cabecera = (lineas.shift() || '').split(';').map((c) => c.trim());
  return {
    cabecera,
    filas: lineas.map((l) => {
      const v = l.split(';');
      return Object.fromEntries(cabecera.map((c, i) => [c, (v[i] ?? '').trim()]));
    }),
  };
}

// Devuelve la lista de errores; vacía significa que se puede publicar.
// "anteriores" son las filas ya publicadas: sirven para detectar saltos de precio.
function validar({ cabecera, filas }, anteriores = []) {
  const faltan = COLUMNAS.filter((c) => !cabecera.includes(c));
  if (faltan.length) return [`faltan columnas: ${faltan.join(', ')}`];
  if (!filas.length) return ['el archivo no tiene horarios'];
  const errores = [];
  const vistos = new Set();
  const precioAnterior = new Map(anteriores.map((f) => [f.ruta, Number(f.precio)]));
  filas.forEach((f, i) => {
    const n = `fila ${i + 2}`;
    for (const c of ['ruta', 'origen', 'destino']) if (!f[c]) errores.push(`${n}: falta ${c}`);
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(f.hora)) errores.push(`${n}: hora inválida "${f.hora}"`);
    if (!/^\d+\.\d{2}$/.test(f.precio) || Number(f.precio) <= 0) {
      errores.push(`${n}: precio inválido "${f.precio}"`);
    } else {
      const antes = precioAnterior.get(f.ruta);
      if (antes && Math.abs(Number(f.precio) - antes) / antes > 0.5) {
        errores.push(`${n}: el precio cambia más de 50 % (${antes.toFixed(2)} -> ${f.precio})`);
      }
    }
    if (!ESTADOS.includes(f.estado)) errores.push(`${n}: estado desconocido "${f.estado}"`);
    const clave = `${f.ruta}|${f.hora}`;
    if (vistos.has(clave)) errores.push(`${n}: horario duplicado ${clave}`);
    vistos.add(clave);
  });
  return errores;
}

module.exports = { leerCsv, validar };
