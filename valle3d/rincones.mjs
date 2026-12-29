// (860) Los rincones que se pulen, siempre desde el mismo encuadre: `MUNDO=reino node rincones.mjs <carpeta> [opciones]` saca un PNG por cada toma de `rincones.json`
// (la portada, la tele, el teléfono, de cerca y la vuelta por seis lados), a cada hora. Con `--fuente` se arma el valle de otra copia del repositorio: así salen el antes y el después
// de la misma cámara.
//   --solo 'cerca|tele'    las tomas cuyo nombre lleve eso       --horas dia,tarde,noche
//   --lista otra.json      otra lista                            --recorte no     sin el optimizador de envíos (visible.js)
//   --tira 8 --cada 0.25   en vez de una foto, ocho seguidas     --dia '{...}'    lo que recibe `ponDia`, para todas
//   --iguales              cada toma con `recorte` puesto y quitado: cuenta los píxeles distintos y no guarda nada
//   --mide                 en vez de guardar: llamadas, triángulos, lo que ocupan las formas y lo que tarda un cuadro (el de en medio de once)
//   --fuente <carpeta>     otra `valle3d/` de donde sacar el código
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const aqui = dirname(fileURLToPath(import.meta.url)), s = { type: /** @type {const} */ ('string') };
const { values: o, positionals: [carpeta = 'rincones'] } = parseArgs({ allowPositionals: true, options: { solo: { ...s, default: '' }, horas: s, lista: { ...s, default: join(aqui, 'rincones.json') }, recorte: s, tira: { ...s, default: '1' }, cada: { ...s, default: '0.25' }, dia: s, fuente: { ...s, default: aqui }, mide: { type: 'boolean', default: false }, iguales: { type: 'boolean', default: false }, escala: { ...s, default: '1' } } });
const { build } = await import(pathToFileURL(join(resolve(o.fuente), 'mundos.mjs')).href), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const mundo = process.env.MUNDO || 'valle', tomas = JSON.parse(await readFile(o.lista, 'utf8'))[mundo].filter((t) => t.nombre.match(o.solo));
const entrada = `import { montar } from './montar.js';
const armados = new Map();
window.abre = async (clave, an, al, op) => {
  for (const [k, x] of armados) if (!k.startsWith(clave.split('#')[0] + '#')) { x.v.destruye(); x.c.remove(); armados.delete(k); }
  if (armados.has(clave)) return;
  const c = document.createElement('canvas'); document.body.append(c); let r;
  const v = await montar(c, { caja: () => [an, al], hora: 'dia', t: 0, foto: true, fijo: true, alArmar: (a) => { r = a; }, ...op });
  if (op.tele) { v.tele.pon(true); v.tele.letrero?.ve('a', true); }
  if (op.vista) v.ve(op.vista, 0);
  armados.set(clave, { v, c, r });
};
window.toma = (clave, q) => { const { v, c, r } = armados.get(clave); r.cam.near = q.cerca ?? (q.p ? 0.5 : 4); v.cuadro(q); return { url: c.toDataURL('image/png'), calls: v.info.calls, triangles: v.info.triangles }; };
window.compara = async (a, b) => {
  const [x, y] = await Promise.all([a, b].map(async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; }));
  let n = 0; for (let i = 0; i < x.length; i += 4) if (x[i] !== y[i] || x[i + 1] !== y[i + 1] || x[i + 2] !== y[i + 2]) n++;
  return n;
};
window.mide = (clave, q) => {
  const { v, r } = armados.get(clave), gl = r.r.getContext(), px = new Uint8Array(4), ms = [], ya = new Set(); let octetos = 0;
  for (let i = 0; i < 12; i++) { const t0 = performance.now(); v.cuadro({ ...q, t: q.t + i * 0.05 }); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (i) ms.push(performance.now() - t0); }
  r.e.traverse(({ geometry: g }) => { if (!g || ya.has(g)) return; ya.add(g); for (const a of [g.index, ...Object.values(g.attributes)]) octetos += (a?.data ?? a)?.array?.byteLength ?? 0; });
  return { calls: v.info.calls, triangles: v.info.triangles, mb: octetos / 1048576, ms: ms.sort((a, b) => a - b)[5] };
};
window.listo = true;`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(resolve(o.fuente), 'fuente') }, write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
await mkdir(carpeta, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let distintos = 0;
try {
  const abre = async () => {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
    p.setDefaultTimeout(300000);
    p.on('pageerror', (e) => console.error(e.stack.slice(0, 900)));
    p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 1800)));
    await p.setContent('<!doctype html><body></body>');
    await p.addScriptTag({ content: outputFiles[0].text });
    await p.waitForFunction(() => window.listo);
    return p;
  };
  // Para comparar, una página para cada modo: dos valles en la misma comparten cuentas (el azar de un módulo, por ejemplo) y el segundo no sale igual.
  const hojas = [await abre()], [p] = hojas;
  if (o.iguales) hojas.push(await abre());
  for (const { nombre, an = 1200, al = 760, op = {}, dia = {}, horas = ['dia'], pie = 0, ...q } of tomas) {
    const k = Number(o.escala), W = Math.round(an * k), H = Math.round(al * k), modos = o.iguales ? [undefined, false] : [o.recorte === 'no' ? false : undefined];
    const claves = modos.map((recorte) => JSON.stringify([W, H, op, dia, o.dia]) + '#' + recorte);
    for (const [i, recorte] of modos.entries()) await hojas[i].evaluate((a) => window.abre(...a), [claves[i], W, H, { altitud: 0.6, ...op, dia: { hoy: '2027-06-10', hora: 10.17, ...dia, ...(o.dia && JSON.parse(o.dia)) }, ...(recorte === false && { recorte: false }) }]);
    for (const hora of o.horas?.split(',') ?? horas) for (let i = 0; i < Number(o.tira); i++) {
      const cual = { t: 6, altitud: 0.6, ...q, horas: [hora] };
      cual.t += i * Number(o.cada);
      if (o.mide) { const d = await p.evaluate((a) => window.mide(...a), [claves[0], cual]); console.log(`${`${mundo}-${nombre}-${hora}`.padEnd(32)} ${String(d.calls).padStart(4)} llamadas  ${(d.triangles / 1e6).toFixed(3)} M  ${d.mb.toFixed(1)} MB de formas  ${d.ms.toFixed(0)} ms`); break; }
      const salen = [];
      for (const [j, c] of claves.entries()) salen.push(await hojas[j].evaluate((a) => window.toma(...a), [c, cual]));
      const n = `${mundo}-${nombre}-${hora}${Number(o.tira) > 1 ? `-${String(i).padStart(3, '0')}` : ''}`;
      if (o.iguales) { const d = await p.evaluate((a) => window.compara(...a), salen.map((x) => x.url)); distintos += d; console.log(`${n}: ${d} píxeles distintos, con ${salen.map((x) => (x.triangles / 1e6).toFixed(3)).join(' y ')} M de triángulos`); continue; }
      await writeFile(join(carpeta, `${n}.png`), Buffer.from(salen[0].url.split(',')[1], 'base64'));
      if (!i) console.log(`${n.padEnd(40)} ${String(salen[0].calls).padStart(4)} llamadas  ${(salen[0].triangles / 1e6).toFixed(3)} M`);
    }
  }
} finally { await b.close(); }
if (o.iguales && distintos) process.exitCode = 1;
