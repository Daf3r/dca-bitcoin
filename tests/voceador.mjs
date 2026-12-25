// (480) El domingo, al salir de misa, el osezno vende el periódico: al tocarlo se abre el Diario. Otro día o a otra hora, solo saluda.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const srv = await servidor('hoy'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  // La visita es del domingo 20 de diciembre a las diez y cuarto.
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 700, height: 560, dia: '2026-12-20', hora: '10.25', config: { tresd: '3d' } });
  p.setDefaultTimeout(150_000);
  const errores = [];
  p.on('pageerror', (e) => errores.push(e.message));
  await abrir();
  await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  await p.evaluate(() => document.getElementById('m-pueblo').click());
  await p.waitForSelector('#d-recorrido[open] .valle-3d', { state: 'attached' });
  await p.waitForFunction(() => document.getElementById('d-recorrido').innerText.includes('El periódico del domingo'));
  // Se toca la plaza de lado a lado hasta dar con él: quien está debajo dice su nombre. (Más arriba está la cabaña, que se abre al tocarla.)
  const tocado = await (await p.waitForFunction(() => {
    const c = document.querySelector('.valle-3d'), r = c.getBoundingClientRect(), dice = document.querySelector('.v3-dice');
    for (let y = 0.6; y < 0.95; y += 0.05) for (let x = 0.1; x < 0.95; x += 0.04) {
      c.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + r.width * x, clientY: r.top + r.height * y }));
      if (dice.textContent.includes('Diario')) return dice.textContent;
    }
    return false;
  }, null, { polling: 700 })).jsonValue();
  assert.equal(tocado, '¡El Diario, el Diario!');
  await p.waitForFunction(() => !document.getElementById('d-recorrido').open && document.activeElement?.id === 't-diario');
  await p.waitForFunction(() => { const r = document.getElementById('diario').getBoundingClientRect(); return r.top < innerHeight * 0.6 && r.bottom > 0; });
  assert.equal(await p.getAttribute('#principal', 'data-pestana'), 'resumen');
  assert.deepEqual(errores, []);
  await cerrar();
  console.log('OK 480 · el voceador del domingo abre el Diario');
} finally { srv.parar(); await b.close(); }
