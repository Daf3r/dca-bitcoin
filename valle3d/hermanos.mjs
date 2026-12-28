// (673) Los tres hermanos en su valle, a la hora que se pida: el valle entero se arma una vez y el reloj corre de verdad, así que caminan entre los vecinos de ese rato.
//   node hermanos.mjs hoja.png --hora 8:28:06 --cada 0.5 --n 12 --ojo atajo-arriba          una tira de cuadros
//   … --sigue guia --ancho 9     la cámara va con uno de ellos (con `--vuelta`, el mismo momento por `n` lados)            --ojo x,y,z,ox,oy,oz,fov   o con una cámara puesta
//   … --an 1920 --al 1080 --n 1  una captura, con lo que se dibuja debajo   --dia 2026-11-18 --col 6   --luz dia|tarde|noche|amanecer|lluvia
//   … --sube .5            a los dos segundos entra una compra y «Tú» sube hasta esa altitud
//   … --meta principal     a los dos segundos se celebra una meta (intermedia, 6 s; principal, 12; campamento, 24)
//   … --turno siesta             otra cosa en la plaza, y no lo de ese día y esa hora                     --sin              sin ellos: la cumbre y el pueblo de siempre
//   … --entero                  todo lo de ese día, como en la app: la lluvia, la Navidad, el gato, el circo
//   … --t 131              la plaza cuenta sus vueltas desde que se abre la escena: que lleve ya tantos segundos
//   … --roces --n 900 --cada .4  sin dibujar: a cuánto pasan de los vecinos y entre ellos en ese rato, lo más cerca primero (1 = se tocan)
//   … --gente  sin dibujar: dónde está cada quien a esa hora, [x, y, z]
// Con `MUNDO=reino`, en el reino. Necesita Playwright (o PLAYWRIGHT) y, para la tira, ffmpeg.
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright'), s = { type: /** @type {const} */ ('string') };
const { values: o, positionals: [sale = 'hermanos.png'] } = parseArgs({ allowPositionals: true, options: { ve: { ...s, default: '' }, t: { ...s, default: '100' }, hora: { ...s, default: '8:40' }, cada: { ...s, default: '0.5' }, n: { ...s, default: '12' }, ojo: { ...s, default: '' }, sigue: { ...s, default: '' }, ancho: { ...s, default: '9' }, an: { ...s, default: '480' }, al: { ...s, default: '320' }, col: { ...s, default: '4' }, dia: { ...s, default: '2026-11-18' }, luz: { ...s, default: 'dia' }, turno: { ...s, default: '' }, altitud: { ...s, default: '0.6' }, entero: { type: 'boolean', default: false }, sin: { type: 'boolean', default: false }, roces: { type: 'boolean', default: false }, gente: { type: 'boolean', default: false }, lado: { ...s, default: '0.5' }, vuelta: { type: 'boolean', default: false }, alto: { ...s, default: '0.22' }, eje: { ...s, default: '1.4' }, sube: { ...s, default: '' }, meta: { ...s, default: '' } } });
/** Las cámaras con las que se miran (LA-MONTANA §17). */
const OJOS = { 'atajo-arriba': [23, 55, 38, 21.4, 45.2, 10.4, 32], cerca: [24.6, 49.5, 27, 24.4, 44.6, 12, 34], 'atajo-abajo': [-20, 9.6, 77, -12.6, 7.2, 52, 26], puerta: [-13.6, 9.4, 67, -13.4, 7.6, 53.5, 32], pesca: [40, 6.6, 114, 42.7, 2.5, 95.4, 27], vacia: [21.6, 48.6, 40, 22.2, 45.2, 9, 27], escalera: [10, 48, 30, 16, 41, 13.5, 36] };
const N = (k) => Number(o[k]), [H, M = 0, S = 0] = o.hora.split(':').map(Number), t0 = H * 3600 + M * 60 + S, ojo = OJOS[o.ojo] ?? (o.ojo ? o.ojo.split(',').map(Number) : null);
const entrada = `import { montar } from './montar.js'; import * as T from 'three'; import { momentoEn } from '../../app/static/fechas-3d.js'; import { dondeEstaElGato } from '../../app/static/gato.js'; import { cocinaDesde, conEllos, gatoCon, ratosDe } from '../../app/static/hermanos-3d.js'; import { otroDia } from '../../app/static/dia-3d.js'; import { semanaDelCirco } from '../../app/static/en-el-pueblo.js';
/** Lo que hay en la plaza a esa hora, como lo pide la app: el calendario de ese día, con ellos o sin ellos. */
const elDia = (op, s, s0 = s) => { const C = window.libroCielo, h = s / 3600, ratos = op.sin ? [] : ratosDe(C, op.dia, {}, op.mundo); return { ...(op.entero ? otroDia(op.dia, h) : { hoy: op.dia, hora: h }), gato: gatoCon(dondeEstaElGato(op.dia), ratos, h, op.mundo), turno: op.turno || conEllos(momentoEn(C, op.dia, h), ratos, h, op.mundo), cocina: cocinaDesde((x) => conEllos(momentoEn(C, op.dia, x), ratos, x, op.mundo), op.mundo), meta: op.meta && s0 > op.t0 + 2 && s0 < op.t0 + 2 + { intermedia: 6, campamento: 24 }[op.meta] ? op.meta : op.meta === 'principal' && s0 > op.t0 + 2 && s0 < op.t0 + 14 ? op.meta : '', ...(op.sin ? { hermanos: undefined } : { hermanos: { f: op.dia, ratos, circo: semanaDelCirco(op.dia), portal: op.dia.slice(5) >= '12-01' || op.dia.slice(5) <= '01-06' } }) }; };
let v, turno = '', a, s, t = 100, c, blanco = null, de = 0;
window.abre = async (an, al, op) => {
  c = document.createElement('canvas'); document.body.append(c); s = op.t0 - 4; t = op.t;
  v = await montar(c, { caja: () => [an, al], hora: 'dia', altitud: op.altitud, fijo: true, foto: false, doce: () => s, dia: elDia(op, s), alArmar: (x) => { a = x; } });
  avanza(4, op);
};
const avanza = window.avanza = (d, op) => { for (let n = Math.max(1, Math.round(d * 30)), i = 0; i < n; i++) { s += d / n; t += d / n; const q = elDia(op, Math.floor(s / 300) * 300, s), k = q.turno + q.meta + q.gato + (q.geminidas ? 'g' : ''); if (k !== turno) { if (turno) v.ponDia(q); turno = k; } if (op.ve && s > op.t0 + 0.2 && !de) { de = 2; v.ve(op.ve); } if (op.sube && s > op.t0 + 2 && de === 0) { de = 1; v.sube(op.sube, 2600); } v.cuadro({ t, dt: d / n, ver: false, horas: [op.luz], ...(de ? {} : { altitud: op.altitud }) }); } };
window.pinta = (op) => {
  let q = {};
  if (op.sigue) {
    const o = (v.hermanos?.sitios[op.sigue] ?? v.hermanos?.con[op.sigue])?.p; if (o) { const p = new T.Vector3(...o); if (!blanco || blanco.distanceTo(p) > 12) blanco = p; else blanco.lerp(p, 0.6); }
    const d = op.ancho / 2 / Math.tan(0.26) / Math.max(1, op.an / op.al * 0.75);
    if (blanco) q = { p: [blanco.x + Math.sin(op.lado) * d, blanco.y + d * op.alto + op.eje, blanco.z + Math.cos(op.lado) * d], o: [blanco.x, blanco.y + op.eje, blanco.z], fov: 30 };
  } else if (op.ojo) q = { p: op.ojo.slice(0, 3), o: op.ojo.slice(3, 6), fov: op.ojo[6] };
  v.cuadro({ ...q, t, dt: 0, horas: [op.luz], ...(de ? {} : { altitud: op.altitud }) });
  const { calls, triangles } = v.info;
  return { url: c.toDataURL('image/jpeg', 0.93), calls, triangles, s, estan: v.hermanos?.sitios };
};
/** Lo más cerca que pasa cada uno de cada quien: la distancia entre los dos, contada en lo que ocupan sus cuerpos. */
window.roces = (n, d, op) => { const R = {}; for (let i = 0; i < n; i++) { avanza(d, op); const h = { ...v.hermanos?.sitios, ...v.hermanos?.con }, l = [...Object.entries(h).filter(([, x]) => !x.montado && !x.dentro).map(([q, x]) => [q, x.p, x.alto, 1]), ...Object.entries(v.sitios).map(([q, p]) => [q, p, /^ose/.test(q) ? 2.6 : 3.5, 0]), ['tu', v.donde('tu'), 7.6, 0]]; for (const [a, p, m, si] of l) if (si) for (const [b, q, k] of l) { if (a === b || Math.abs(p[1] - q[1]) > 2) continue; const c = Math.hypot(p[0] - q[0], p[2] - q[2]) / (0.3 * (m + k)), e = a + ' y ' + b; if (!(R[e]?.[0] <= c)) R[e] = [c, s, h[a].rato]; } } return Object.entries(R).filter(([, x]) => x[0] < 1.5).sort((x, y) => x[1][0] - y[1][0]); };
/** Dónde está cada quien en este momento: [x, z, hacia dónde mira]. */
window.gente = () => [...Object.entries(v.sitios), ...Object.entries({ ...v.hermanos?.sitios, ...v.hermanos?.con }).filter(([, x]) => !x.dentro).map(([q, x]) => [q, x.p]), ...(v.hermanos?.cena ? [['peluche-cena', []]] : [])].map(([q, p]) => [q, ...p]);
window.listo = true;`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente') }, write: false, bundle: true, format: 'iife', target: 'es2022', minify: true, logLevel: 'error' });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), casa = await mkdtemp(join(tmpdir(), 'hermanos-'));
try {
  const p = await b.newPage({ viewport: { width: N('an'), height: N('al') } });
  p.setDefaultTimeout(240000);
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 900)));
  await p.setContent('<style>body{margin:0}canvas{display:block}</style>');
  await p.addScriptTag({ path: join(aqui, '../app/static/cielo.js') });
  await p.addScriptTag({ content: outputFiles[0].text });
  const op = { mundo: process.env.MUNDO ?? '', t0, ve: o.ve, t: N('t'), dia: o.dia, luz: o.luz, turno: o.turno, altitud: N('altitud'), sube: Number(o.sube), meta: o.meta, sin: o.sin, entero: o.entero, ojo, sigue: o.sigue, ancho: N('ancho'), lado: N('lado'), alto: N('alto'), eje: N('eje'), an: N('an'), al: N('al') };
  await p.evaluate(([w, h, q]) => window.abre(w, h, q), [op.an, op.al, op]);
  if (o.roces) for (const [k, [c, t, r]] of await p.evaluate(([n, d, q]) => window.roces(n, d, q), [N('n'), N('cada'), op])) console.log(c.toFixed(2), k, new Date(t * 1000).toISOString().slice(11, 21), r);
  for (let i = 0; o.gente && i < N('n'); i++) {
    if (i) await p.evaluate(([d, q]) => window.avanza(d, q), [N('cada'), op]);
    for (const [q, ...x] of await p.evaluate(() => window.gente())) if (!o.sigue || o.sigue.split(',').includes(q)) console.log((i * N('cada')).toFixed(1).padStart(6), q.padEnd(12), x.map((n) => n.toFixed(1).padStart(6)).join(' '));
  }
  for (let i = 0; i < (o.roces || o.gente ? 0 : N('n')); i++) {
    if (i && o.vuelta) op.lado = N('lado') + (i * 2 * Math.PI) / N('n'); // el mismo momento, por todos los lados
    else if (i) await p.evaluate(([d, q]) => window.avanza(d, q), [N('cada'), op]);
    const f = await p.evaluate((q) => window.pinta(q), op);
    await writeFile(join(casa, `${String(i).padStart(3, '0')}.jpg`), Buffer.from(f.url.split(',')[1], 'base64'));
    const q = f.estan ?? {};
    console.log(new Date(f.s * 1000).toISOString().slice(11, 21), `${f.calls} llamadas`, `${(f.triangles / 1e6).toFixed(2)} M`, Object.entries(q).map(([k, x]) => `${k} ${x.rato} ${x.p.map((y) => y.toFixed(2))}`).join(' · '));
  }
} finally { await b.close(); }
if (o.roces || o.gente) process.exit();
const col = Math.min(N('n'), N('col'));
const { status, stderr } = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(casa, '%03d.jpg'), '-filter_complex', `tile=${col}x${Math.ceil(N('n') / col)}`, '-frames:v', '1', resolve(sale)]);
await rm(casa, { recursive: true });
if (status) throw new Error(String(stderr));
console.log(resolve(sale));
