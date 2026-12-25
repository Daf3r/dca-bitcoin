// (620) El valle visto desde todos los lados, para revisarlo: `node giros.mjs <hoja.png> [opciones]` saca una hoja con una foto cada `--cada` grados
// y, debajo de cada una, las llamadas de dibujo y los triángulos de ese cuadro entero (lo que se ve, las sombras y el espejo).
//   --cada 30        grados entre foto y foto            --alto 28     grados sobre el horizonte
//   --lejos 250      metros hasta el centro              --fov 34      abertura
//   --en x,y,z       hacia dónde se mira                 --hora dia    amanecer, dia, tarde, noche, lluvia
//   --dia '{...}'    lo que recibe `ponDia`              --t 6         el segundo del valle
//   --an 960 --al 600  tamaño de cada foto               --col 4       fotos por fila
//   --maqueta        con la maqueta puesta (622)         --de 0 --a 360  desde qué ángulo y hasta cuál
//   --limpio         sin el rótulo de cada foto            --ligero       como en un teléfono
//   --tomas '[{ "p":[..], "o":[..], "fov":30, "nombre":".." }]'  en vez de la vuelta, estas cámaras
import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const s = { type: /** @type {const} */ ('string') };
const { values: o, positionals: [hoja = 'giros.png'] } = parseArgs({ allowPositionals: true, options: {
  cada: { ...s, default: '30' }, alto: { ...s, default: '28' }, lejos: { ...s, default: '250' }, fov: { ...s, default: '34' }, en: { ...s, default: '4,8,52' }, hora: { ...s, default: 'dia' }, dia: { ...s, default: '{}' }, t: { ...s, default: '6' },
  an: { ...s, default: '960' }, al: { ...s, default: '600' }, col: { ...s, default: '4' }, maqueta: { type: 'boolean', default: false }, de: { ...s, default: '0' }, a: { ...s, default: '360' }, tomas: s, altitud: { ...s, default: '0.7' }, ligero: { type: 'boolean', default: false }, limpio: { type: 'boolean', default: false },
} });
const n = (k) => Number(o[k]), an = n('an'), al = n('al'), en = o.en.split(',').map(Number);
const tomas = o.tomas ? JSON.parse(o.tomas) : Array.from({ length: Math.ceil((n('a') - n('de')) / n('cada')) }, (_, i) => {
  const g = n('de') + i * n('cada'), a = (g * Math.PI) / 180, b = (n('alto') * Math.PI) / 180, R = n('lejos');
  return { nombre: `${g}°`, p: [en[0] + Math.sin(a) * Math.cos(b) * R, en[1] + Math.sin(b) * R, en[2] + Math.cos(a) * Math.cos(b) * R], o: en, fov: n('fov') };
});
const entrada = `import { montar } from './montar.js';
let v, r;
window.abre = async (an, al, dia, op) => {
  const c = document.createElement('canvas'); document.body.append(c);
  v = await montar(c, { caja: () => [an, al], hora: 'dia', t: 0, foto: true, fijo: true, altitud: op.altitud, ligero: op.ligero, dia, alArmar: (a) => { r = a; } });
  if (op.maqueta) v.maqueta?.prepara();
};
window.toma = (q, titulo, maqueta, limpio) => {
  r.cam.near = 1;
  if (maqueta) v.cuadro({ ...q, maqueta: true }); else v.cuadro(q);
  const { calls, triangles } = v.info, c = document.querySelector('canvas'), d = document.createElement('canvas'), g = d.getContext('2d');
  d.width = c.width; d.height = c.height; g.drawImage(c, 0, 0);
  if (!limpio) {
  g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, 330, 30); g.fillStyle = '#fff'; g.font = '600 17px sans-serif';
  g.fillText(titulo + ' · ' + calls + ' llamadas · ' + (triangles / 1e6).toFixed(2) + ' M', 9, 21); }
  (window.fotos ??= []).push(d);
  return { titulo, calls, triangles };
};
window.hoja = (col) => {
  const { width: w, height: h } = window.fotos[0], f = Math.ceil(window.fotos.length / col), d = document.createElement('canvas'), g = d.getContext('2d');
  d.width = w * Math.min(col, window.fotos.length); d.height = h * f;
  window.fotos.forEach((q, i) => g.drawImage(q, (i % col) * w, Math.floor(i / col) * h));
  return d.toDataURL('image/png');
};
window.listo = true;`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente') }, write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  p.setDefaultTimeout(240000);
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 900)));
  p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 900)));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  await p.evaluate((q) => window.abre(...q), [an, al, JSON.parse(o.dia), { maqueta: o.maqueta, altitud: n('altitud'), ligero: o.ligero }]);
  for (const { nombre = '', ...q } of tomas) {
    const { titulo, calls, triangles } = await p.evaluate((x) => window.toma(...x), [{ t: n('t'), horas: [o.hora], ...q }, nombre, o.maqueta, o.limpio]);
    console.log(`${titulo.padEnd(14)} ${String(calls).padStart(4)} llamadas  ${(triangles / 1e6).toFixed(2)} M`);
  }
  await writeFile(resolve(hoja), Buffer.from((await p.evaluate((c) => window.hoja(c), n('col'))).split(',')[1], 'base64'));
} finally { await b.close(); }
