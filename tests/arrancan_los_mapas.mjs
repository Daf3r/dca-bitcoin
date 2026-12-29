// (835) Cada paquete del valle en 3D, abierto en un navegador: que se pueda importar sin un error. Una importación en círculo compila bien y falla al abrir, y las pruebas que leen la fuente no la ven
// (el orden de los módulos no es el mismo). Lee lo compilado, no la fuente: si falla después de un cambio, primero `node valle3d/compilar.mjs --app`.
// Uso: node tests/arrancan_los_mapas.mjs
import { readdirSync, readFileSync } from 'node:fs';
import http from 'node:http';
import { chromium } from 'playwright';

const RAIZ = new URL('../app/static/', import.meta.url);
const servidor = http.createServer((pide, da) => {
  const cual = pide.url.split('?')[0].slice(1);
  if (!cual) { da.setHeader('content-type', 'text/html'); da.end('<!doctype html><body></body>'); return; }
  try { const x = readFileSync(new URL(cual, RAIZ)); da.setHeader('content-type', 'text/javascript'); da.end(x); } catch { da.statusCode = 404; da.end(); }
});
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
const casa = `http://127.0.0.1:${servidor.address().port}/`;
const paquetes = readdirSync(RAIZ).filter((x) => /^valle-3d.*\.js$/.test(x)).sort(), mapas = ['valle-3d.js', 'valle-3d-reino.js', 'valle-3d-remiendo.js', 'valle-3d-tortuga.js'];
let fallos = 0;
const falla = (que) => { fallos++; console.log(`✗ ${que}`); };
for (const m of mapas) if (!paquetes.includes(m)) falla(`falta ${m}`);
// Lo que la portada no usa de la librería no viaja: si alguien la vuelve a exportar entera (`export * as T`, o `T` sin su punto), se cuelan 58 KB y nadie lo nota.
for (const m of mapas) if (paquetes.includes(m) && readFileSync(new URL(m, RAIZ), 'utf8').includes('ObjectLoader')) falla(`${m} lleva la librería de 3D entera`);
const navegador = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
try {
  for (const x of paquetes) {
    // Cada uno en su página: lo que dejó cargado el anterior no lo ayuda.
    const pagina = await navegador.newPage();
    await pagina.goto(casa);
    const mal = await pagina.evaluate((de) => import(de).then((m) => (Object.keys(m).length ? '' : 'no trae nada'), (e) => String(e.stack || e).slice(0, 400)), `/${x}`);
    if (mal) falla(`${x}: ${mal}`); else if (mapas.includes(x)) console.log(`✓ ${x} arranca`);
    await pagina.close();
  }
} finally { await navegador.close(); servidor.close(); }
console.log(fallos ? `${fallos} de ${paquetes.length} paquetes no arrancan` : `✓ los ${paquetes.length} paquetes del valle arrancan`);
process.exit(fallos ? 1 : 0);
