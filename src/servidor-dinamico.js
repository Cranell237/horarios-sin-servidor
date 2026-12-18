// Alternativa A: servidor en la oficina que consulta SQLite en cada visita.
// Uso: node src/servidor-dinamico.js <puerto> [archivo.db]   (sin archivo usa memoria)
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { leerCsv } = require('./datos');
const { pagina } = require('./generar');

const db = new DatabaseSync(process.argv[3] || ':memory:');
db.exec('CREATE TABLE h (ruta TEXT, origen TEXT, destino TEXT, hora TEXT, precio TEXT, estado TEXT)');
const alta = db.prepare('INSERT INTO h VALUES (?,?,?,?,?,?)');
const { filas } = leerCsv(fs.readFileSync(path.join(__dirname, '../datos/horarios.csv'), 'utf8'));
for (const f of filas) alta.run(f.ruta, f.origen, f.destino, f.hora, f.precio, f.estado);
const consulta = db.prepare('SELECT * FROM h ORDER BY ruta, hora');

const servidor = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end(pagina('Horarios (servidor de la oficina)', consulta.all(), { version: 'dinámica', generado: new Date().toISOString() }));
});
servidor.listen(Number(process.argv[2]) || 3001, '127.0.0.1', () => process.send?.({ puerto: servidor.address().port }));
