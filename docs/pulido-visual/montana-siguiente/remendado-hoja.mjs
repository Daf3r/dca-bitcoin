// La hoja de revisión de esta gente. `node remendado-hoja.mjs hoja <hoja.png> <quien…>`: por seis lados, el contorno en negro y a 90 px. `TAM=420` agranda cada cuadro; `CARA=1` acerca a la cabeza;
// `FONDO=#…`, `NOCHE=1`. `node remendado-hoja.mjs tira <tira.png> <lista.json>`: una lista de tomas del estudio (retratos.mjs), cada una en su casilla, para ver un gesto por cuadros.
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { conGente, enchufe } from './remendado-osos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), valle = join(aqui, '../../../valle3d'), [, , que, salida, ...resto] = process.argv, { build } = await import(join(valle, 'node_modules/esbuild/lib/main.js'));
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? '/opt/node-tools/node_modules/')('playwright');
const { outputFiles } = await build({ plugins: [enchufe(conGente({}))], entryPoints: [join(valle, 'fuente/retrato.js')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'warning' });
const T = Number(process.env.TAM ?? 330), cara = Boolean(process.env.CARA), noche = Boolean(process.env.NOCHE), fondo = process.env.FONDO ?? (noche ? '#1d2f4a' : '#7fa26a');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage();
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 900)));
  p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 900)));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  const url = que === 'tira' ? await p.evaluate(async ([tomas, T, fondo, col]) => {
    const c = document.createElement('canvas'), g = c.getContext('2d'), n = tomas.length, C = Math.min(col, n), R = tomas[0].vista ?? {}, w = T, h = Math.round(T * (R.al ?? 600) / (R.an ?? 600));
    c.width = C * w; c.height = Math.ceil(n / C) * h; g.fillStyle = fondo; g.fillRect(0, 0, c.width, c.height);
    for (const [k, { osos, vista }] of tomas.entries()) { const i = new Image(); i.src = window.retrata(osos, { ...vista, an: w, al: h, linea: vista?.linea ?? 0.0016 }); await i.decode(); g.drawImage(i, (k % C) * w, Math.floor(k / C) * h); }
    return c.toDataURL('image/png');
  }, [JSON.parse(await readFile(resto[0], 'utf8')), T, fondo, Number(process.env.COL ?? 6)]) : await p.evaluate(async ([quienes, T, cara, noche, fondo]) => {
    const LADOS = [0, 0.8, 1.571, 2.5, 3.1416, -1.571], c = document.createElement('canvas'), g = c.getContext('2d'), vista = { an: T, al: T, x: 0, y: cara ? 76 : 55, d: cara ? 240 : 400, sube: 0.1, linea: 0.0016, noche };
    c.width = 7 * T; c.height = quienes.length * T; g.fillStyle = fondo; g.fillRect(0, 0, c.width, c.height);
    const pon = async (q, v, x, y, w, h, negro) => { const i = new Image(); i.src = window.retrata([{ t: 1.2, fase: 0.0012, ...q }], v); await i.decode(); if (negro) { const n = document.createElement('canvas'); n.width = i.width; n.height = i.height; const k = n.getContext('2d'); k.drawImage(i, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#101418'; k.fillRect(0, 0, n.width, n.height); g.drawImage(n, x, y, w, h); } else g.drawImage(i, x, y, w, h); };
    for (const [y, n] of quienes.entries()) {
      const q = n.startsWith('{') ? JSON.parse(n) : { quien: n };
      for (const [x, ry] of LADOS.entries()) await pon({ ...q, ry: ry + (q.ry ?? 0) }, vista, x * T, y * T, T, T);
      g.fillStyle = '#e9e2d0'; g.fillRect(6 * T, y * T, T, T); g.fillStyle = fondo;
      const v = { ...vista, y: 55, d: 400 };
      await pon({ ...q, ry: 0.35 }, v, 6 * T, y * T, T * 0.66, T * 0.66, true);
      await pon({ ...q, ry: 0.25 }, { ...v, an: 130, al: 130 }, 6 * T + T * 0.62, y * T + T * 0.05, 130, 130);
      await pon({ ...q, ry: -0.5 }, { ...v, an: 130, al: 130 }, 6 * T + T * 0.62, y * T + T * 0.5, 130, 130);
    }
    const pesos = quienes.map((n) => { const q = n.startsWith('{') ? JSON.parse(n).quien : n; return q; });
    void pesos;
    return c.toDataURL('image/png');
  }, [resto, T, cara, noche, fondo]);
  await writeFile(salida, Buffer.from(url.split(',')[1], 'base64'));
  console.log(salida);
} finally { await b.close(); }
