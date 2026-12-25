// (614) El botón del cuaderno va donde va el animal: siempre dentro de la pantalla y de 48 px, cambia de sitio con él, y se queda quieto
// mientras alguien le tiene el puntero encima.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor('hoy'), b = await chromium.launch();
try {
  for (const [width, height, hora] of [[390, 844, '10.25'], [1280, 720, '16.25']]) {
    const { p, abrir, foto, cerrar } = await pagina(b, srv.url, { width, height, escala: 1, dia: '2026-11-18', hora, config: { tresd: '3d' } });
    await p.addInitScript(sinTarjeta);
    await p.addInitScript(appSinTarjeta);
    await abrir();
    await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
    const mira = () => p.evaluate(() => {
      const r = document.getElementById('m-fauna').getBoundingClientRect(), m = document.getElementById('montana').getBoundingClientRect();
      return { x: Math.round(r.left - m.left), y: Math.round(r.top - m.top), w: Math.round(r.width), h: Math.round(r.height), W: m.width, H: m.height, quien: document.getElementById('m-fauna').dataset.visita };
    });
    const sitios = new Set();
    for (let i = 0; i < 60 && sitios.size < 6; i++) {
      const q = await mira();
      sitios.add(`${q.x},${q.y}`);
      assert.ok(q.w >= 48 && q.h >= 48 && q.x >= 0 && q.y >= 0 && q.x + q.w <= q.W + 1 && q.y + q.h <= q.H + 1, `El botón se sale o es pequeño: ${JSON.stringify(q)}`);
      await p.waitForTimeout(500);
    }
    assert.ok(sitios.size >= 6, `El botón no sigue al animal: ${[...sitios].join(' · ')}`);
    // Donde esté el animal, ahí está el botón.
    const lejos = await p.evaluate(async () => {
      const url = performance.getEntriesByType('resource').find((r) => r.name.includes('/paisaje-3d.js')).name, v = (await import(url)).mudar(null), boton = document.getElementById('m-fauna'), host = document.getElementById('montana'), d = [];
      for (let i = 0; i < 12; i++) {
        await new Promise((ok) => { setTimeout(ok, 400); });
        const [a, c, e, g] = v.caja('visita'), m = host.getBoundingClientRect(), r = boton.getBoundingClientRect(), x = (a + e) / 2, y = (c + g) / 2;
        if (x < 24 || x > m.width - 24 || y < 24 || y > m.height - 24) continue;
        d.push(Math.hypot(Math.max(r.left - m.left - x, 0, x - r.right + m.left), Math.max(r.top - m.top - y, 0, y - r.bottom + m.top)));
      }
      return d.sort((x, y) => x - y)[Math.floor(d.length / 2)] ?? 0;
    });
    assert.ok(lejos < 30, `El botón queda a ${lejos} px del animal`);
    if (width > 1000) {
      const q = await mira(), m = await p.locator('#montana').boundingBox();
      await p.mouse.move(m.x + q.x + q.w / 2, m.y + q.y + q.h / 2);
      await p.waitForFunction(() => document.getElementById('m-fauna').matches(':hover'));
      const quieto = await mira();
      await p.waitForTimeout(3000);
      assert.deepEqual(await mira(), quieto, 'Con el puntero encima, el botón no se mueve');
      await p.mouse.down();
      await p.mouse.up();
    } else await p.evaluate(() => document.getElementById('m-fauna').click());
    await p.waitForSelector('#d-fauna[open]');
    await foto(`boton-animal-${width}`);
    await cerrar();
  }
  console.log('OK 614 · el botón sigue al animal, dentro de la pantalla, y espera quieto bajo el puntero');
} finally { srv.parar(); await b.close(); }
