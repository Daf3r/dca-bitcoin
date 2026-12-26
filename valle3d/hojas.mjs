// Las hojas de contacto de la plaza (645): cada escena en el valle de verdad, a media llegada y ya puesta, para mirar de un vistazo que nadie se encima, flota ni se
// hunde y que las manos hacen lo suyo. Los osos llegan andando desde un día cualquiera, con su peso, como en la app.
//   node hojas.mjs <carpeta> [--por 10] [--parte 1/3] [--en 4,9,24,38,52] [escena …]     (sin nombres, todas; cada hoja, en WebP)
// Necesita Playwright (o PLAYWRIGHT) y ffmpeg.
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const arg = process.argv.slice(2), lee = (k, d) => { const i = arg.indexOf(k); return i < 0 ? d : arg.splice(i, 2)[1]; };
const POR = Number(lee('--por', 10)), [parte, partes] = lee('--parte', '1/1').split('/').map(Number), EN = lee('--en', '4,9,24,38,52').split(',').map(Number), AN = Number(lee('--an', 400)), AL = Number(lee('--al', 236)), [carpeta, ...pide] = arg;
if (!carpeta) { console.error('Uso: node hojas.mjs <carpeta> [escena …]'); process.exit(1); }
const entrada = `import * as T from 'three'; import { montar } from './montar.js'; import { MOMENTO } from './momentos.js'; import { DIARIO } from './guiones.js'; import { MOMENTO_MUNDO } from './guiones-mundo.js'; import { MIRADOR_BARQUITOS } from './barquitos.js';
const LEJANAS = { barquitos: MIRADOR_BARQUITOS, playa: { p: [-60.4, 8.2, -7.2], o: [-65.6, 4.1, -48], fov: 33.5 } }; // lo que pasa lejos de donde queda la gente, desde donde lo mira la app
globalThis.DE_CORRIDO = true;
let v, a, t = 100, cam;
const DE = Object.fromEntries(Object.entries({ ...DIARIO, ...MOMENTO, ...MOMENTO_MUNDO }).reverse().map(([turno, k]) => [k, turno]));
window.escenas = () => Object.keys(DE);
window.arma = async (an, al) => {
  const c = document.createElement('canvas'); document.body.append(c);
  v = await montar(c, { caja: () => [an, al], hora: 'dia', altitud: 0.6, fijo: true, foto: false, doce: undefined, dia: { hoy: '2026-12-24' }, alArmar: (x) => { a = x; } });
};
const LEJOS = new Set(['guia', 'camisita', 'chiquitin', 'tu', 'pescador']), pasa = (s, dt = 1 / 30) => { for (let n = Math.round(s / dt); n-- > 0; ) { t += dt; v.cuadro({ t, dt, ver: false, horas: ['dia'], altitud: 0.6 }); } };
window.escena = (k) => {
  const dia = { hoy: '2026-12-24', hora: 12, turno: DE[k] ?? '', navidad: k === 'posada', obra: /^(obra|inaugura)$/.test(k) ? 10 : 0 };
  const que = { siembra: [5, 'siembra', 0], cosecha: [10, 'guisquil', 1], reparte: [10, 'guisquil', 2] }[k]; // el huerto, como lo da en-el-pueblo.js
  if (que) dia.huerto = { mes: que[0], que: que[1], fase: que[2] };
  if (/^(finde|doce)$/.test(k)) dia.doce = -100;
  // Primero, de una vez, para saber dónde se ponen y desde dónde mirarlos.
  v.ponDia({ ...dia, deUna: true }); pasa(1);
  const caja = new T.Box3(), estan = a.osos.todos.filter((q) => q.obj.visible && !LEJOS.has(q.quien)), de = estan.some((q) => q.fiesta) ? estan.filter((q) => q.fiesta) : estan, ellos = () => de.map((q) => q.obj.position), xs = ellos().map((p) => p.x).sort((p, q) => p - q), medio = xs[xs.length >> 1] ?? -36;
  for (let i = 0; i < 6; i++) { for (const p of ellos()) if (Math.abs(p.x - medio) < 15) caja.expandByPoint(p); t += 9; pasa(0.1); }
  if (caja.isEmpty()) caja.expandByPoint(new T.Vector3(-36, 0.4, 102));
  const o = caja.getCenter(new T.Vector3()), an = Math.max(12, caja.max.x - caja.min.x + 5), fov = 30, d = Math.max(an / 2 / Math.tan((fov * Math.PI) / 360) / 1.69, 15) + (caja.max.z - caja.min.z) / 2;
  cam = { p: [o.x + d * 0.12, o.y + 3.5 + d * 0.26, o.z + d], o: [o.x, o.y + 1.7, o.z], fov, ...LEJANAS[k] };
  v.ponDia({ ...dia, turno: '', navidad: false, deUna: true }); pasa(1);
  v.ponDia({ ...dia, apie: true });
};
window.foto = (s) => { pasa(s); t += 1 / 30; v.cuadro({ t, dt: 1 / 30, horas: ['dia'], altitud: 0.6, ...cam }); return a.r.domElement.toDataURL('image/png'); };`;
const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: join(aqui, 'fuente'), sourcefile: 'hojas.js' }, nodePaths: [join(aqui, 'node_modules')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error' });
await mkdir(carpeta, { recursive: true });
const casa = await mkdtemp(join(tmpdir(), 'hojas-')), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: AN, height: AL } });
  p.on('pageerror', (e) => console.error(e.message));
  // El lienzo se lee en el mismo cuadro en que se pinta; el rótulo se pone encima, con el nombre y el segundo.
  await p.setContent('<style>body{margin:0}canvas{display:block}</style>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.evaluate(([w, h]) => window.arma(w, h), [AN, AL]);
  const todas = pide.length ? pide : (await p.evaluate(() => window.escenas())).sort();
  for (let h = 0; h * POR < todas.length; h++) {
    if (h % partes !== parte - 1) continue;
    const estas = todas.slice(h * POR, (h + 1) * POR);
    let n = 0;
    for (const k of estas) {
      await p.evaluate((q) => window.escena(q), k);
      for (const [i, s] of EN.entries()) {
        const url = await p.evaluate(async ([q, seg, rotulo]) => {
          const im = new Image(); im.src = window.foto(seg); await im.decode();
          const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
          const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.font = '600 15px sans-serif'; const w = x.measureText(rotulo).width; x.fillStyle = 'rgba(20,24,34,.72)'; x.fillRect(0, 0, w + 14, 22); x.fillStyle = '#fff'; x.fillText(rotulo, 7, 16);
          return c.toDataURL('image/png');
        }, [k, s - (EN[i - 1] ?? 0), `${k} · ${s} s`]);
        await writeFile(join(casa, `${h}-${String(n++).padStart(3, '0')}.png`), Buffer.from(url.split(',')[1], 'base64'));
      }
    }
    const sale = resolve(carpeta, `plaza-${String(h + 1).padStart(2, '0')}.webp`), { status, stderr } = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(casa, `${h}-%03d.png`), '-filter_complex', `tile=${EN.length}x${estas.length}`, '-frames:v', '1', '-quality', '42', sale]);
    if (status) throw new Error(String(stderr));
    console.log(`${sale}: ${estas.join(', ')}`);
  }
} finally { await b.close(); await rm(casa, { recursive: true }); }
