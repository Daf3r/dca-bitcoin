// Las láminas de los vecinos del reino. Desde `valle3d/`, con MUNDO=reino y `--import …/con-los-diez.mjs`:
//   node …/laminas.mjs seis <hoja.png> quien[:alto[:lejos]]…      seis lados de cada quien, a su talla
//   node …/laminas.mjs fila <hoja.png> quien[:alto[:giro[:ancho]]]…  todos juntos: a color, en negro y al tamaño del teléfono
//   node …/laminas.mjs tira <hoja.png> quien[:alto[:giro[:gesto]]]…  ocho cuadros de cada quien: `anda`, `esconde` o `mira` (gira, ladea, ve al cielo, se inclina y saluda)
//   node …/laminas.mjs cerca <hoja.png> quien:giro:y:lejos[:pose]…  de cerca, cuatro por fila; la pose, en JSON sin dos puntos: {gira=0.4}
//   node …/laminas.mjs roza -                                      cuánto le falta a la cabeza de la reina para tocar su cuello, al girarla
//   node …/laminas.mjs pesa - quien…                               cuántos dibujos y triángulos lleva cada quien, con su contorno
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const valle = process.cwd(), { build } = await import(join(valle, 'mundos.mjs'));
const [que, salida, ...quienes] = process.argv.slice(2), { chromium } = createRequire(join(valle, '../tests/'))('playwright');
const { outputFiles } = await build({ entryPoints: [join(valle, 'fuente/retrato.js')], write: false, bundle: true, format: 'iife', minify: true, logLevel: 'warning' });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage();
  p.on('pageerror', (e) => console.error(e.stack.slice(0, 600)));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.waitForFunction(() => window.listo);
  if (que === 'roza') for (const pose of [{}, { gira: 0.7 }, { gira: -0.7 }, { gira: 0.45 }, { gira: -0.45 }, { ladea: 0.2, gira: 0.4 }, { ladea: -0.2, gira: -0.4 }, { ladea: 0.12 }, { cielo: 1 }, { cielo: 0.5, gira: 0.4 }, { baja: 2 }]) { const [, , d, q] = await p.evaluate((k) => window.roza(k), pose); console.log(d.toFixed(1).padStart(6), q.padEnd(16), JSON.stringify(pose)); }
  if (que === 'pesa') { for (const q of quienes) { const [n, t, r, rotos] = await p.evaluate((q) => window.pesa(q), q); console.log(q.padEnd(16), String(n).padStart(3), 'dibujos', String(t).padStart(7), 'triángulos  llega a', (r ?? NaN).toFixed(2), 'm', rotos.length ? `PUNTOS ROTOS: ${rotos.length}\n  ${rotos.slice(0, 12).join('\n  ')}` : ''); } }
  const url = !['pesa', 'roza'].includes(que) && await p.evaluate(async ([que, l]) => {
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), foto = async (q, v) => { const i = new Image(); i.src = window.retrata(q, v); await i.decode(); return i; };
    if (que === 'seis') {
      const A = 400, H = 440, LADOS = [0, 0.8, 1.571, 2.5, 3.1416, -1.571];
      c.width = A * 6; c.height = H * l.length; g.fillStyle = '#7fa26a'; g.fillRect(0, 0, c.width, c.height);
      for (const [y, [quien, s = 1, lejos = 1]] of l.entries()) for (const [x, ry] of LADOS.entries()) g.drawImage(await foto([{ quien, t: 1.4, ry, s: +s, fase: 0.0012 }], { an: A, al: H, x: 0, y: 62 * lejos, d: 470 * lejos, sube: 0.12, linea: 0.0017 }), x * A, y * H, A, H);
    } else if (que === 'cerca') {
      for (const [quien] of l) await foto([{ quien, fase: 0.0012 }], { an: 9, al: 9 });
      const A = 600, H = 600, F = Math.ceil(l.length / 4);
      c.width = A * Math.min(4, l.length); c.height = H * F; g.fillStyle = '#7fa26a'; g.fillRect(0, 0, c.width, c.height);
      for (const [i, [quien, giro = 0, y = 60, d = 300, pose]] of l.entries()) g.drawImage(await foto([{ quien, t: 1.4, ry: +giro, s: 1, fase: 0.0012, pose: pose ? { manos: window.LLEVA[quien], ...Object.fromEntries(pose.split(';').map((q) => { const [k, v] = q.split('='); return [k, +v]; })) } : undefined }], { an: A, al: H, x: 0, y: +y, d: +d, sube: 0.1, linea: 0.0012 }), (i % 4) * A, Math.floor(i / 4) * H, A, H);
    } else if (que === 'tira') {
      const POSES = [{ gira: 0.7 }, { gira: -0.7 }, { ladea: 0.2, gira: 0.4 }, { ladea: -0.2, gira: -0.4 }, { cielo: 1 }, { baja: 2 }, { saluda: 1, brazo: 1 }, { saluda: 1, brazo: -1 }];
      for (const [quien] of l) await foto([{ quien, fase: 0.0012 }], { an: 9, al: 9 }); // así ya está cosido, con lo que lleva
      const A = 300, H = 330;
      c.width = A * 8; c.height = H * l.length; g.fillStyle = '#7fa26a'; g.fillRect(0, 0, c.width, c.height);
      for (const [y, [quien, s = 1, giro = 0.6, gesto = 'anda']] of l.entries()) for (let i = 0; i < 8; i++) {
        const u = i / 8, sube = Math.sin(Math.PI * Math.min(1, u * 1.3)), pose = gesto === 'esconde' ? { esconde: sube ** 0.6 } : gesto === 'anda' ? { anda: 1, zanco: u, va: u * 1.904, manos: window.LLEVA[quien] } : { ...POSES[i], ...(!POSES[i].saluda && { manos: window.LLEVA[quien] }) };
        g.drawImage(await foto([{ quien, t: 1.4 + u * 1.2, ry: +giro, s: +s, fase: 0.0012, pose }], { an: A, al: H, x: 0, y: 60, d: 500, sube: 0.12, linea: 0.0017 }), i * A, y * H, A, H);
      }
    } else {
      // Cada quien a su talla, con los pies en la misma línea. Abajo, en negro; y las dos filas, como se ven en un teléfono.
      const A = 300, H = 430, chico = 0.19, anchos = l.map((q) => +(q[3] ?? 1)), total = anchos.reduce((a, b) => a + b, 0), fila = async (y, k, negro) => {
        let va = 0.1;
        for (const [i, [quien, s = 1, giro = 0.35]] of l.entries()) {
          va += anchos[i];
          const im = await foto([{ quien, t: 1.4, ry: +giro, s: +s, fase: 0.0012 }], { an: Math.round(A * k * 1.9), al: Math.round(H * k * 1.2), x: 0, y: 66, d: 560, sube: 0.1, linea: k < 1 ? 0.0012 : 0.0015 }), t = document.createElement('canvas'), h = t.getContext('2d');
          t.width = im.width; t.height = im.height; h.drawImage(im, 0, 0);
          if (negro) { h.globalCompositeOperation = 'source-in'; h.fillStyle = '#1c1a22'; h.fillRect(0, 0, t.width, t.height); }
          g.drawImage(t, (va - anchos[i] / 2) * A * k - t.width / 2 + (k < 1 ? 30 : 0), y - t.height * 0.02);
        }
      };
      c.width = A * (total + 0.2); c.height = H * 2.5 + 60; g.fillStyle = '#b9c79c'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#efe6d2'; g.fillRect(0, H * 1.2, c.width, H * 1.2);
      await fila(0, 1, false); await fila(H * 1.2, 1, true); await fila(H * 2.42, chico, false);
    }
    return c.toDataURL('image/png');
  }, [que, quienes.map((q) => q.split(':'))]);
  if (url) await writeFile(salida, Buffer.from(url.split(',')[1], 'base64'));
} finally { await b.close(); }
