// ¿Entran bien los diez en la app de hoy? `node remendado-puerto.mjs <raíz de una copia de la app> <carpeta nueva>`. La copia no se toca: se clona en la carpeta con lo que escribe remendado-a-fuente.mjs, y ahí:
//   1. los osos de hoy, en cada mapa, tienen que salir iguales punto por punto y hueso por hueso (noventa cuadros quietos, andando y a brincos);
//   2. cuánto pesan el motor dormido, la puerta y el archivo de los diez;
//   3. los diez, bajados aparte y con la misma seguridad que pone la app (solo lo de `self`), contra los del boceto, uno por uno. Las fotos quedan en la carpeta: -a, el boceto; -b, la app.
// Una copia de la app: `git archive origin/main valle3d app/static | tar -x -C <raíz>`, y un enlace a valle3d/node_modules.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';
import { aFuente, aparte } from './remendado-a-fuente.mjs';
import { conGente, enchufe } from './remendado-osos.mjs';

Uint8Array.fromBase64 ??= (t) => new Uint8Array(Buffer.from(t, 'base64'));
const aqui = dirname(fileURLToPath(import.meta.url)), suyo = join(aqui, '../../../valle3d'), A = resolve(process.argv[2]), B = resolve(process.argv[3]), pide = (f) => import(pathToFileURL(f).href);
if (existsSync(join(B, 'valle3d'))) throw new Error(`${B} ya tiene un valle3d: dame una carpeta nueva`);
const esbuild = await pide(join(suyo, 'node_modules/esbuild/lib/main.js')), { chromium } = createRequire(process.env.PLAYWRIGHT ?? '/opt/node-tools/node_modules/')('playwright');
for (const d of ['app/static', 'valle3d']) cpSync(join(A, d), join(B, d), { recursive: true, filter: (f) => !f.includes('node_modules') });
symlinkSync(join(suyo, 'node_modules'), join(B, 'valle3d/node_modules'));
for (const [n, t] of Object.entries(aFuente(join(A, 'valle3d')))) { const a = join(B, 'valle3d/fuente', n); mkdirSync(dirname(a), { recursive: true }); writeFileSync(a, t); }
const ficha = join(B, 'valle3d/fuente/remiendo/mundo.js');
if (!existsSync(ficha)) writeFileSync(ficha, "export * from '../mundo.js';\nexport const SE_SIENTAN = ['osezna'];\n");
let mal = 0;

const huella = async (base, mundo) => {
  const { delMundo } = await pide(join(base, 'valle3d/mundos.mjs')), outfile = join(B, `huella-${base === A ? 'hoy' : 'nueva'}-${mundo || 'valle'}.mjs`), r = {};
  await esbuild.build({ stdin: { contents: "export { oso, QUIENES } from './osos.js';", resolveDir: join(base, 'valle3d/fuente') }, bundle: true, format: 'esm', platform: 'node', outfile, plugins: mundo ? [delMundo(mundo)] : [], logLevel: 'error' });
  const { oso, QUIENES } = await pide(outfile);
  for (const q of QUIENES) {
    const h = createHash('sha1'), o = oso(q, { alto: 3, fase: 0.7 });
    o.obj.traverse((c) => { if (c.isMesh) for (const [k, a] of Object.entries(c.geometry.attributes)) h.update(k).update(Buffer.from(a.array.buffer)); });
    for (let i = 0; i < 90; i++) {
      const anda = i > 30 ? 1 : 0, u = anda * (i - 30);
      o.obj.position.set(0, 0, u * 0.03); o.anima(i / 30, { anda, zanco: u / 25, saluda: i < 20 ? i / 20 : 0, brinca: i > 70 ? (i - 70) / 20 : 0 }); o.obj.updateMatrixWorld(true);
      if (i % 9 === 0) for (const b of o.huesos) h.update(b.matrixWorld.elements.map((x) => x.toFixed(6)).join());
    }
    r[q] = [h.digest('hex'), o.huesos.length];
  }
  return r;
};
const { delMundo, MUNDOS } = await pide(join(B, 'valle3d/mundos.mjs'));
for (const mundo of ['', ...MUNDOS.filter((m) => m !== 'remiendo')]) {
  const a = await huella(A, mundo), b = await huella(B, mundo), otros = Object.keys(a).filter((q) => a[q][0] !== b[q]?.[0]);
  mal += otros.length;
  console.log(`${mundo || 'el valle'}: ${Object.keys(a).length} osos, ${otros.length ? `cambian ${otros.join(', ')}` : 'todos iguales'} · ${[...new Set(Object.values(b).map((x) => x[1]))].join(' y ')} huesos`);
}

const kb = (t) => `${(gzipSync(t).length / 1024).toFixed(1)} KB`, arma = async (base, extra = '') => (await esbuild.build({ stdin: { contents: `export * from './montar.js';${extra}`, resolveDir: join(base, 'valle3d/fuente') }, write: false, bundle: true, format: 'esm', target: 'es2022', minify: true, legalComments: 'none', supported: { 'template-literal': false } })).outputFiles[0].text;
const { texto, presta } = await aparte(esbuild, join(B, 'valle3d/fuente/remiendo/los-diez.js'));
console.log(`comprimido: el valle hoy, ${kb(await arma(A))}; con el motor dormido, ${kb(await arma(B))}; con la puerta, ${kb(await arma(B, "export { hay, trae } from './aparte.js'; export { llegan } from './osos.js';"))}; los diez aparte, ${kb(texto)}, y piden prestado ${presta.join(' ')}`);

const arregla = (t) => t.replaceAll('cosa(c), manos[l])', '(cosa(c)), c.toma ?? manos[l])'), junta = async (op) => arregla((await esbuild.build({ write: false, bundle: true, format: 'esm', target: 'es2022', logLevel: 'error', ...op })).outputFiles[0].text);
const HOJAS = {
  '/boceto.js': await junta({ plugins: [enchufe(conGente({}))], entryPoints: [join(suyo, 'fuente/retrato.js')] }), '/valle-3d-los-diez.js': texto,
  '/app.js': await junta({ plugins: [delMundo('remiendo')], stdin: { contents: "import './retrato.js'; import { trae } from './aparte.js'; import { llegan } from './osos.js'; import { UTILERIA } from './utileria.js'; const m = await trae('los-diez'); llegan(m.visten); Object.assign(UTILERIA, m.COSAS); window.diez = true;", resolveDir: join(B, 'valle3d/fuente') } }),
};
const s = createServer((q, r) => { const u = q.url.split('?')[0], t = HOJAS[u]; r.setHeader('content-type', t ? 'text/javascript' : 'text/html'); r.setHeader('content-security-policy', "default-src 'self'; img-src 'self' data:"); r.end(t ?? `<!doctype html><body><script type="module" src="${u}.js?v=1"></script>`); }).listen(0);
const DIEZ = ['rey', 'rey-trono', 'inventor', 'visor', 'visor-quieto', 'martillo', 'armadura', 'trepa', 'hechicero', 'cuernos', 'garras', 'escudo', 'disfraz'], tomas = new Map();
const cosa = ({ que, con, p = [0, 0, 0], r = [0, 0, 0], s: e = 1, toma }) => ({ que, con, x: p[0], y: p[1], z: p[2], rx: r[0], ry: r[1], rz: r[2], s: e, toma });
for (const t of JSON.parse(readFileSync(join(aqui, 'tomas/remendado-dia.json'), 'utf8'))) for (const { quien, pose, manos, guarda, fase, da = [], t: seg } of t.foto.reparto.osos ?? []) {
  const k = `${quien}${pose?.sienta ? '-sienta' : ''}${pose?.alarga ? '-alarga' : ''}`;
  if (!tomas.has(k) && (DIEZ.includes(quien) || pose?.sienta)) tomas.set(k, { quien, ry: 0.45, t: seg, fase, guarda, pose, manos, da: da.map(([l, c]) => [l, cosa(c)]) });
}
for (const [k, q] of [...DIEZ.map((q) => [q, { quien: q }]), ['osezna-de-pie', { quien: 'osezna' }], ['osezna-sienta-lado', { quien: 'osezna', ry: 1.5, guarda: true, pose: { sienta: 1 } }], ['rey-trono-lado', { quien: 'rey-trono', ry: 1.5 }]]) if (![...tomas.keys()].some((x) => x === k)) tomas.set(k, { ry: 0.45, t: 4, ...q });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const R = {};
  for (const [cual, letra] of [['boceto', 'a'], ['app', 'b']]) {
    const p = await b.newPage();
    p.on('pageerror', (e) => { mal++; console.log(cual, e.stack.slice(0, 500)); });
    await p.goto(`http://127.0.0.1:${s.address().port}/${cual}`);
    await p.waitForFunction((c) => (c === 'app' ? window.diez : window.listo), cual, { timeout: 90_000 });
    for (const [k, o] of tomas) { (R[k] ??= {})[letra] = await p.evaluate((q) => window.retrata([q], { an: 420, al: 420, y: 56, d: 520 }), o); writeFileSync(join(B, `${k}-${letra}.png`), Buffer.from(R[k][letra].split(',')[1], 'base64')); }
    await p.close();
  }
  const p = await b.newPage();
  for (const [k, { a, b: c }] of Object.entries(R)) {
    const n = await p.evaluate(async (l) => {
      const [x, y] = await Promise.all(l.map(async (u) => { const i = new Image(); i.src = u; await i.decode(); const q = document.createElement('canvas'); q.width = i.width; q.height = i.height; const g = q.getContext('2d'); g.fillStyle = '#7fa26a'; g.fillRect(0, 0, i.width, i.height); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; }));
      let m = 0; for (let i = 0; i < x.length; i += 4) if (Math.max(...[0, 1, 2].map((j) => Math.abs(x[i + j] - y[i + j]))) > 12) m++;
      return (400 * m) / x.length;
    }, [a, c]);
    if (n > 1) mal++;
    console.log(`${k}: ${n < 0.005 ? 'idéntico' : `${n.toFixed(2)} % de los píxeles`}`);
  }
} finally { await b.close(); s.close(); }
console.log(mal ? `${mal} por mirar` : 'todo en su sitio');
process.exitCode = mal ? 1 : 0;
