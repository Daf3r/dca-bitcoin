// (813) Un rótulo del valle que cambia de lado se va una sola vez, aunque el navegador avise dos veces de que su animación acabó, o tarde y ya haya otra. Antes, el segundo aviso daba un error.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const s = await servidor('anio'), b = await chromium.launch();
try {
  const { p, abrir } = await pagina(b, s.url, { width: 390, height: 844, hora: '10' }), fallos = /** @type {string[]} */ ([]);
  p.on('pageerror', (e) => fallos.push(e.message));
  await abrir('/');
  const r = await p.evaluate(async () => {
    const suya = performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes('/estado.js')) ?? '', { seVa } = await import(suya.replace('estado.js', 'rotulos-3d.js'));
    const n = /** @type {any} */ (document.body.appendChild(document.createElement('b'))), veces = [0, 0], cuadro = () => new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
    seVa(n, () => veces[0]++);
    const una = n.sale, avisa = una.onfinish;
    una.finish();
    await cuadro();
    const libre = n.sale === null, opaco = getComputedStyle(n).opacity;
    avisa.call(una, new Event('finish'));
    // Y con otra ya en marcha: el aviso tardío de la primera no la toca.
    seVa(n, () => veces[1]++);
    const dos = n.sale;
    avisa.call(una, new Event('finish'));
    const sigue = n.sale === dos && dos.playState === 'running';
    dos.finish();
    await cuadro();
    return { veces, libre, opaco, sigue, fin: n.sale };
  });
  assert.deepEqual(r, { veces: [1, 1], libre: true, opaco: '1', sigue: true, fin: null });
  assert.deepEqual(fallos, []);
} finally { await b.close(); s.parar(); }
console.log('813 · Un rótulo se va una sola vez');
process.exit(0);
