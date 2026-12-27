// La hoja de revisión de esta gente. `node remendado-hoja.mjs hoja <hoja.png> <quien…>`: por seis lados, el contorno en negro y a 90 px. `TAM=420` agranda cada cuadro; `CARA=1` acerca a la cabeza;
// `laminas <lista.json> <carpeta> [nombre…]`: las imágenes de la página, en webp. `pesa - <quien…>`: triángulos y dibujos de cada uno.
// `node remendado-hoja.mjs ficha <ficha.png> <quien|json>`: la hoja de uno solo.
// `DETALLE=0.74`: con los cortes que usa la app (pesa). `FONDO=#…`, `NOCHE=1`. `node remendado-hoja.mjs tira <tira.png> <lista.json>`: una lista de tomas del estudio (retratos.mjs), cada una en su casilla, para ver un gesto por cuadros.
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { conGente, enchufe } from './remendado-osos.mjs';
// VESTIDO=m-ola-c: con la gente de ese mapa, en vez de la del remendado.
const suya = process.env.VESTIDO ? (await import('./vestidos.mjs')).VESTIDOS[process.env.VESTIDO] : conGente({});

const aqui = dirname(fileURLToPath(import.meta.url)), valle = join(aqui, '../../../valle3d'), [, , que, salida, ...resto] = process.argv, { build } = await import(join(valle, 'node_modules/esbuild/lib/main.js'));
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? '/opt/node-tools/node_modules/')('playwright');
// Un mapa entero trae cambios con expresión regular o en todas partes, que `enchufe` (del remendado) no conoce: aquí se pasan a función.
for (const [f, l] of Object.entries(process.env.VESTIDO ? suya : {})) suya[f] = l.map((c) => (typeof c === 'function' ? c : (t) => { const [de, a, todos] = c; if (typeof de === 'string' ? !t.includes(de) : !de.test(t)) throw new Error(`${f}: no encuentro «${String(de).slice(0, 80)}»`); return todos ? t.replaceAll(de, a) : t.replace(de, typeof a === 'string' && typeof de === 'string' ? () => a : a); }));
if (process.env.VESTIDO) suya['retrato.js'] = [...(suya['retrato.js'] ?? []), (t) => t.replace('calidad.detalle = 1.5', `calidad.detalle = ${Number(process.env.DETALLE ?? 1.5)}`).replace('window.listo = true;', 'window.pesa = (q) => { let n = 0, d = 0; oso(q).obj.traverse((c) => { if (c.isMesh) { d++; n += c.geometry.index.count / 3; } }); return [n, d]; };\nwindow.listo = true;')];
const { outputFiles } = await build({ plugins: [enchufe(suya)], entryPoints: [join(valle, 'fuente/retrato.js')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'warning' });
const T = Number(process.env.TAM ?? 330), cara = Boolean(process.env.CARA), noche = Boolean(process.env.NOCHE), fondo = process.env.FONDO ?? (noche ? '#1d2f4a' : '#7fa26a');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage();
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 900)));
  p.on('console', (m) => m.type() === 'error' && console.error(m.text().slice(0, 900)));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  if (que === 'pesa') { for (const q of resto) console.log(q.padEnd(18), ...(await p.evaluate((n) => window.pesa(n), q))); process.exitCode = 0; throw null; }
  if (que === 'laminas') {
    const L = JSON.parse(await readFile(salida, 'utf8')), [carpeta, ...cuales] = resto;
    for (const [nombre, { col = 1, an, al, fondo: F = ['#dfe9d2', '#b9cfa3'], tomas, k = 1 }] of Object.entries(L)) {
      if (cuales.length && !cuales.some((c) => nombre.startsWith(c))) continue;
      const u = await p.evaluate(async ([tomas, col, an, al, F, k]) => {
        const c = document.createElement('canvas'), g = c.getContext('2d'), R = Math.ceil(tomas.length / col);
        c.width = col * an * k; c.height = R * al * k;
        for (const [n, { osos, vista }] of tomas.entries()) { const x = (n % col) * an * k, y = Math.floor(n / col) * al * k, d = g.createLinearGradient(0, y, 0, y + al * k); d.addColorStop(0, F[0]); d.addColorStop(1, F[1]); g.fillStyle = d; g.fillRect(x, y, an * k, al * k); const i = new Image(); i.src = window.retrata(osos, { ...vista, an, al, k: k * 1 }); await i.decode(); g.drawImage(i, x, y, an * k, al * k); }
        return c.toDataURL('image/webp', 0.88);
      }, [tomas, col, an, al, F, k]);
      await writeFile(join(carpeta, `${nombre}.webp`), Buffer.from(u.split(',')[1], 'base64'));
      console.log(nombre);
    }
    throw null;
  }
  const url = que === 'tira' ? await p.evaluate(async ([tomas, T, fondo, col]) => {
    const c = document.createElement('canvas'), g = c.getContext('2d'), n = tomas.length, C = Math.min(col, n), R = tomas[0].vista ?? {}, w = T, h = Math.round(T * (R.al ?? 600) / (R.an ?? 600));
    c.width = C * w; c.height = Math.ceil(n / C) * h; g.fillStyle = fondo; g.fillRect(0, 0, c.width, c.height);
    for (const [k, { osos, vista }] of tomas.entries()) { const i = new Image(); i.src = window.retrata(osos, { ...vista, an: w, al: h, linea: vista?.linea ?? 0.0016 }); await i.decode(); g.drawImage(i, (k % C) * w, Math.floor(k / C) * h); }
    return c.toDataURL('image/png');
  }, [JSON.parse(await readFile(resto[0], 'utf8')), T, fondo, Number(process.env.COL ?? 6)]) : await p.evaluate(async ([quienes, T, cara, noche, fondo, que]) => {
    const ficha = que === 'ficha', LADOS = [0, 0.8, 1.571, 2.5, 3.1416, -1.571], c = document.createElement('canvas'), g = c.getContext('2d'), vista = { an: T, al: T, x: 0, y: cara ? 76 : 55, d: cara ? 240 : 400, sube: 0.1, linea: 0.0016, noche };
    c.width = (ficha ? 4 : 7) * T; c.height = (ficha ? 2 : quienes.length) * T; g.fillStyle = fondo; g.fillRect(0, 0, c.width, c.height);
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
    if (ficha) {
      // La ficha de uno: los seis lados, el contorno en negro y el tamaño de verdad (a 1920 de ancho, un vecino mide unos 90 px).
      g.fillStyle = fondo; g.fillRect(0, 0, c.width, c.height);
      const q = quienes[0].startsWith('{') ? JSON.parse(quienes[0]) : { quien: quienes[0] }, suelo = q.suelo === false ? [] : [{ que: 'peanaR', con: [q.peana ?? 62] }], v = { ...vista, y: q.alto ?? 52, d: q.lejos ?? 390, sube: 0.16 };
      for (const [x, ry] of LADOS.entries()) await pon({ ...q, ry }, { ...v, lugar: suelo }, (x % 3) * T, Math.floor(x / 3) * T, T, T);
      g.fillStyle = '#efe8d8'; g.fillRect(3 * T, 0, T, T); g.fillStyle = '#c9d6b8'; g.fillRect(3 * T, T, T, T);
      await pon({ ...q, ry: 0.35 }, v, 3 * T, 0, T, T, true);
      const px = Math.round((90 * (v.d * 2 * Math.tan(Math.PI / 18))) / 100);
      for (const [k, ry] of [0.2, 0.8, -0.8, 3.14].entries()) await pon({ ...q, ry }, { ...v, an: px, al: px, lugar: suelo }, 3 * T + ((k % 2) + 0.5) * (T / 2) - px / 2, T + (Math.floor(k / 2) + 0.5) * (T / 2) - px / 2, px, px);
    }
    const pesos = quienes.map((n) => { const q = n.startsWith('{') ? JSON.parse(n).quien : n; return q; });
    void pesos;
    return c.toDataURL(que === 'ficha' ? 'image/webp' : 'image/png', 0.88);
  }, [resto, T, cara, noche, fondo, que]);
  await writeFile(salida, Buffer.from(url.split(',')[1], 'base64'));
  console.log(salida);
} catch (e) { if (e) throw e; } finally { await b.close(); }
