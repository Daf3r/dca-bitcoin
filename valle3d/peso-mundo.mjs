// (652) Lo que pesa cada mundo en la portada, al lado del valle de siempre: llamadas y triángulos (un cuadro entero, con sus sombras y su reflejo), lo que ocupan las formas
// y lo que tarda en armarse, a 1920, 390 y 844 × 390, en un día corriente, en las fiestas con el pueblo lleno y con lluvia. El tope son 320 llamadas.
//   node peso-mundo.mjs [mundo…]      sin nombres, el de siempre y todos los demás
//   UNO=1 node peso-mundo.mjs [mundo…]    (667) y además cada lugar de la orilla, uno por uno
//   DIA=uvas,meta node peso-mundo.mjs [mundo…]   solo los días que lleven eso en el nombre
//   SIN_LETRERO=1 node peso-mundo.mjs [mundo…]   (697) sin el letrero del prado, para ver lo que suma: va siempre, con las medidas que le da la app en cada pantalla
//   FAUNA=pelicano node peso-mundo.mjs [mundo…]   (852) con esa visita en el prado
//   EN=4 node peso-mundo.mjs [mundo…]   (876) en ese segundo del reloj (40): al 4, el tren cruza el puente en la portada y en la tele
//   VIVO=1 node peso-mundo.mjs [mundo…]   (663) como corre en la app, en cinco fechas y dos pantallas, la portada y la maqueta: con el dibujo según la distancia (detalle.js) y las sombras guardadas (sombras.js); lo de en medio y el peor cuadro
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { delMundo, MUNDOS } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const quienes = process.argv.length > 2 ? process.argv.slice(2).map((m) => (m === 'valle' ? '' : m)) : ['', ...MUNDOS];
const VIVO = process.env.VIVO ? await readFile(join(aqui, '../app/static/detalle-3d.js'), 'utf8') : '';
const PANTALLAS = [[1920, 1080, false], [390, 844, true], [844, 390, true]].slice(0, VIVO ? 2 : 3).filter((_, i) => !process.env.PANTALLA || Number(process.env.PANTALLA) === i); // PANTALLA=0, solo el monitor; 1, solo el teléfono
const lleno = { n: 16, parte: null, nuevo: '', recien: '', obras: 6, lleva: 0, arbol: 12 };
const DIAS = {
  corriente: { hora: 'dia', dia: { hoy: '2027-06-10', turno: '' } },
  noche: { hora: 'noche', dia: { hoy: '2027-06-10', turno: '' } },
  Nochebuena: { hora: 'noche', dia: { hoy: '2026-12-24', turno: '', navidad: true, gala: 'navidad' } },
  'Nochebuena, pueblo lleno': { hora: 'noche', dia: { hoy: '2026-12-24', turno: 'nb-cena', navidad: true, gala: 'navidad', pueblo: lleno } },
  'las doce uvas, pueblo lleno': { hora: 'noche', dia: { hoy: '2026-12-31', turno: 'f31-espera', navidad: true, gala: 'navidad', pueblo: lleno } },
  'una meta, pueblo lleno': { hora: 'dia', dia: { hoy: '2027-06-10', turno: '', meta: 'principal', pueblo: lleno } },
  'agosto, pueblo lleno': { hora: 'dia', dia: { hoy: '2026-08-05', turno: 'ag-plaza', gala: 'agosto', pueblo: lleno } },
  'farolitos, pueblo lleno': { hora: 'noche', dia: { hoy: '2026-09-14', turno: 'p14-farolitos', gala: 'patria', pueblo: lleno } },
  'difuntos, pueblo lleno': { hora: 'noche', dia: { hoy: '2026-11-01', turno: 'calabiuza', gala: 'difuntos', pueblo: lleno } },
  'pueblo lleno y lluvia': { hora: 'dia', dia: { hoy: '2027-06-10', turno: '', pueblo: lleno, tiempo: { lluvia: 1, gris: 1, charcos: 0.5 } } },
};
if (VIVO) for (const k of Object.keys(DIAS)) if (!['corriente', 'Nochebuena', 'agosto, pueblo lleno', 'las doce uvas, pueblo lleno', 'una meta, pueblo lleno'].includes(k)) delete DIAS[k];
// (720) RATOS=comereal,sobremesa,malabares+meta node peso-mundo.mjs reino: además, esos ratos de los diez, con su hora (con VIVO, solo esos); los tres hermanos llegan en los suyos. `+meta`, en plena fiesta.
if (VIVO && process.env.RATOS) for (const k of Object.keys(DIAS)) delete DIAS[k];
for (const [n, k, meta] of (process.env.RATOS?.split(',') ?? []).map((x) => [x, ...x.split('+')])) DIAS[n] = { hora: /comal|velada|villancico|cenareal|misareal|docereal/.test(k) ? 'noche' : 'dia', dia: { hoy: '2027-01-07', turno: k, ...(meta && { meta: 'campamento' }), pueblo: lleno, hora: { comereal: 12.75, sobremesa: 13.95 }[k] ?? 10, hermanos: { f: '2027-01-07', ratos: [['comen', 12 + 1 / 3, 13.4], ['siesta', 13.5, 14.75]], circo: false, portal: false } } };
// (852) FAUNA=pelicano: con esa visita en el prado. Sin decirlo, el prado va solo.
if (process.env.FAUNA) for (const q of Object.values(DIAS)) q.dia.fauna = process.env.FAUNA;
if (process.env.DIA) for (const k of Object.keys(DIAS)) if (!process.env.DIA.split(',').some((q) => k.includes(q))) delete DIAS[k];
// Aquí no hay tarjeta gráfica y pintar tarda: como solo se cuenta, las órdenes de dibujo no hacen nada.
const entrada = `for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => {};
import { LUGARES as HAY } from './lago.js';
import { montar } from './montar.js';
let hasta = -9; const EN = ${Number(process.env.EN ?? 40)};
// Primero los que hay en todos los mapas y después los propios de este, con «Tú» en lo suyo.
const DE_TODOS = ['faro', 'molino', 'embarcadero', 'arco', 'garzas', 'vado', 'escalinata', 'ninfas'], PROPIOS = Object.keys(HAY).filter((id) => id !== 'prado' && !DE_TODOS.includes(id));
const LUGARES = [...DE_TODOS, ...PROPIOS].map((id) => { const ancho = ['arco', 'escalinata', 'dedal', 'puntada', 'aleta', 'perla', 'granproa', 'campanaislas'].includes(id) ? 36 : 18; hasta += ancho; return { id, nombre: id, cifra: '1', abajo: '2', region: 'lago', ancho, x: hasta - ancho / 2, hecho: false }; });
const LETRERO = (an, al) => ${process.env.SIN_LETRERO ? 'null' : `an > 1000 ? [an * 0.837, al - 8, { k: 36.4, alto: 151, tablas: [[0, 55, 246, 66], [-39, 122, 170, 52]], farol: [92, 100, 46], dice: [['El molino', 0, 62, 23, 'serif'], ['77,000', -30, 122, 26, 'sans-serif']] }]
  : al > an ? [an - 77, al - 7, { k: 15, alto: 117, tablas: [[0, 88, 138, 44]], farol: [0, 117], dice: [['El molino', 0, 96, 15, 'serif']] }] : [an - 87, al - 7, { k: 12, alto: 58, tablas: [[0, 31, 134, 40]], farol: [0, 58], dice: [['El molino', 0, 38, 14, 'serif']] }]`};
window.mide = async (an, al, ligero, { solo, ...op }) => {
  const c = document.createElement('canvas'), formas = new Set(); let e, tarda = performance.now(); document.body.replaceChildren(c); c.style.cssText = 'width:' + an + 'px;height:' + al + 'px';
  const v = await montar(c, { caja: () => [an, al], altitud: 0.6, ligero, fijo: true, foto: !solo, poste: () => LETRERO(an, al), alArmar: (a) => { e = a.e; }, ...op });
  tarda = performance.now() - tarda;
  if (!solo) v.plantaPoste();
  let calls = 0, triangles = 0;
  // Con «foto», cada cuadro lleva de una vez lo que la app reparte entre varios: el espejo del agua, las sombras y la escena. Es lo más caro que puede salir.
  for (let i = 0; i < 3 && !solo; i++) { v.cuadro({ t: EN + i }); calls = Math.max(calls, v.info.calls); triangles = Math.max(triangles, v.info.triangles); }
  // (664) Y desde la otra orilla, lugar por lugar, y sobre la mesa: lo que más pese de cada una.
  const uno = {}, otros = { orilla: [0, 0, ''], maqueta: [0, 0, ''], tele: [0, 0, ''], compra: [0, 0, ''] }, anota = (k, n) => { const [a, b, c] = otros[k]; otros[k] = [Math.max(a, v.info.calls), Math.max(b, v.info.triangles), v.info.triangles > b ? n : c]; };
  if (!solo && !op.dia.pueblo) {
    for (const l of LUGARES) {
      const tu = PROPIOS.includes(l.id) ? l.x - 0.01 : l.x - l.ancho / 2 - 0.5;
      v.ponOrilla({ lugares: LUGARES, tu, traje: 'faro', banderines: [tu - 2.6] }); v.ve('orilla', 0); v.orilla.prepara();
      for (let i = 0; i < 2; i++) { v.cuadro({ t: 40 + i }); anota('orilla', l.id); uno[l.id] = [v.info.calls, v.info.triangles]; }
    }
  }
  if (!solo) for (let i = 0; i < 2; i++) { v.cuadro({ t: 43 + i, mesa: true }); anota('maqueta', ''); }
  // (681) La tele, con su letrero, y todo el vuelo hasta «Tú» a varias alturas del camino.
  if (!solo && an > 1000) {
    v.ve('portada', 0); v.tele.pon(true); v.tele.letrero.ve('a', true);
    for (let i = 0; i < 3; i++) { v.cuadro({ t: EN + i }); anota('tele', ''); } // a la misma hora que la portada
    for (const a of [0.12, 0.35, 0.6, 0.85]) {
      v.sube(a); v.ve('portada', 0); v.cuadro({ t: 40 }); v.tele.aTu(2, a);
      for (let i = 0; i < 12; i++) { v.cuadro({ t: 40 + i * 0.2, dt: 0.2 }); anota('compra', 'con ' + a + ' de altitud, a ' + Math.round(v.tele.va * 100) + ' % del vuelo'); }
    }
  }
  let bytes = 0; e.traverse((o) => { if (o.geometry) formas.add(o.geometry); });
  for (const g of formas) for (const q of [...Object.values(g.attributes), g.index]) bytes += (q?.array ?? q?.data?.array)?.byteLength ?? 0;
  v.destruye();
  return { calls, triangles, bytes, tarda, otros, uno };
};
window.vivo = async (an, al, ligero, op, hilo) => {
  // Las llamadas y los triángulos los cuenta Three: sin tarjeta gráfica, pintar cada cuadro solo haría esperar.
  for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) WebGL2RenderingContext.prototype[k] = () => {};
  const c = document.createElement('canvas'), n = []; let t = 6; document.body.replaceChildren(c); c.style.cssText = 'width:' + an + 'px;height:' + al + 'px';
  const v = await montar(c, { caja: () => [an, al], altitud: 0.6, ligero, fijo: true, doce: () => (op.dia?.hora ?? 11) * 3600 + t, hilo: () => new Worker(URL.createObjectURL(new Blob([hilo], { type: 'text/javascript' })), { type: 'module' }), ...op });
  const da = (k, mesa, f) => { for (let i = 0; i < k; i++) { t += 0.1; v.cuadro({ t, dt: 0.1, mesa }); f?.(); } };
  const mide = async (mesa) => {
    n.length = 0;
    for (let i = 0, fin = performance.now() + 4e5; performance.now() < fin; i++) { da(2, mesa); if (i > 20 && !v.ahorro.faltan) break; await new Promise((r) => setTimeout(r, 30)); }
    const { faltan } = v.ahorro;
    da(60, mesa, () => n.push([v.info.calls, v.info.triangles]));
    return { faltan, media: [0, 1].map((k) => n.reduce((a, q) => a + q[k], 0) / n.length), peor: [0, 1].map((k) => Math.max(...n.map((q) => q[k]))) };
  };
  const sale = { ...(await mide(false)), mesa: await mide(true) };
  v.destruye();
  return sale;
};
window.listo = true;`;
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const codigo = [];
let pasa = 0;
try {
  const salen = await Promise.all(quienes.map(async (mundo) => {
    const { outputFiles } = await esbuild.build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente') }, plugins: [delMundo(mundo)], write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'warning' });
    const guion = outputFiles[0].text;
    codigo.push([mundo, guion]);
    return Promise.all(PANTALLAS.map(async ([an, al, ligero]) => {
      const p = await b.newPage({ viewport: { width: an, height: al } }), sale = {};
      p.setDefaultTimeout(200000);
      p.on('pageerror', (e) => console.error(e.stack.slice(0, 900)));
      await p.setContent('<!doctype html><body style="margin:0"></body>');
      await p.addScriptTag({ content: guion });
      await p.waitForFunction(() => window.listo);
      for (const [n, op] of Object.entries(DIAS)) sale[n] = await p.evaluate(([k, q]) => window[k](...q), VIVO ? ['vivo', [an, al, ligero, op, VIVO]] : ['mide', [an, al, ligero, op]]);
      await p.close();
      return sale;
    }));
  }));
  for (const [j, [an, al]] of PANTALLAS.entries()) {
    console.log(`\n${an} × ${al}`);
    for (const n of Object.keys(DIAS)) for (const [i, m] of quienes.entries()) {
      const q = salen[i][j][n];
      if (VIVO) for (const [donde, z] of [['', q], ['  la maqueta', q.mesa]]) console.log(`  ${(donde || n).padEnd(27)} ${(m || 'valle').padEnd(8)} ${z.media[0].toFixed(0).padStart(4)} llamadas  ${(z.media[1] / 1e6).toFixed(2)} M triángulos   el peor cuadro, ${z.peor[0]} y ${(z.peor[1] / 1e6).toFixed(2)} M${z.faltan ? `   (faltaban ${z.faltan} piezas por aligerar)` : ''}`);
      if (VIVO) continue;
      if (q.calls > 320) pasa++;
      console.log(`  ${n.padEnd(27)} ${(m || 'valle').padEnd(6)} ${String(q.calls).padStart(4)} llamadas  ${(q.triangles / 1e6).toFixed(2)} M triángulos  ${(q.bytes / 1e6).toFixed(0)} MB de formas`);
      for (const [k, [c, t, donde]] of Object.entries(q.otros)) if (c) { if (c > 320) pasa++; console.log(`    ${k.padEnd(25)} ${(m || 'valle').padEnd(6)} ${String(c).padStart(4)} llamadas  ${(t / 1e6).toFixed(2)} M triángulos  ${donde}`); }
    }
  }
  if (process.env.UNO) for (const [j, [an]] of PANTALLAS.entries()) for (const [i, m] of quienes.entries()) for (const [id, [c, t]] of Object.entries(salen[i][j].corriente.uno)) console.log(`  ${an} ${(m || 'valle').padEnd(9)} ${id.padEnd(12)} ${c} llamadas  ${(t / 1e6).toFixed(2)} M`);
  // Lo que tarda en armarse se mide aparte y de a uno, para que no se estorben: el mejor de cuatro.
  console.log('');
  for (const [mundo, guion] of VIVO ? [] : codigo) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(200000);
    await p.setContent('<!doctype html><body style="margin:0"></body>');
    await p.addScriptTag({ content: guion });
    await p.waitForFunction(() => window.listo);
    const l = [];
    for (let i = 0; i < 4; i++) l.push((await p.evaluate((q) => window.mide(...q), [390, 844, true, { ...DIAS.corriente, solo: true }])).tarda);
    console.log(`Armar ${mundo || 'valle'}: ${(Math.min(...l) / 1000).toFixed(1)} s, sin tarjeta gráfica`);
    await p.close();
  }
} finally { await b.close(); }
if (pasa) { console.error(`\n${pasa} por encima de 320 llamadas`); process.exitCode = 1; }
