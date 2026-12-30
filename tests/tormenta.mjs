// (482) La tormenta se ve venir: a las 13:35 de un día de lluvia el frente ya cruza el lago y la plaza recoge la ropa; a las dos, llueve.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, PINTADA, servidor } from './segunda_base.mjs';

const srv = await servidor('hoy'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  /** Lo que dice el letrero del recorrido y los errores que hubo, en un día de lluvia a esa hora. */
  const mira = async (hora, letrero, tiempo) => {
    const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 700, height: 560, dia: '2027-09-08', hora, escala: PINTADA, config: { tresd: '3d' } });
    p.setDefaultTimeout(150_000);
    const errores = [];
    p.on('pageerror', (e) => errores.push(e.message));
    p.on('console', (m) => { if (m.type() === 'error' && /shader|WebGL|THREE/i.test(m.text())) errores.push(m.text()); });
    await abrir();
    await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
    assert.equal(await p.evaluate(() => document.documentElement.dataset.tiempo), tiempo);
    await p.evaluate(() => document.getElementById('m-pueblo').click());
    await p.waitForSelector('#d-recorrido[open] .valle-3d', { state: 'attached' });
    await p.waitForFunction((t) => document.getElementById('d-recorrido').innerText.includes(t), letrero);
    assert.deepEqual(errores, []);
    await cerrar();
  };
  await mira('13.58', 'Ya viene el agua', 'frente');
  await mira('14.2', 'Llueve en el valle', 'llovizna');
  console.log('OK 482 · la tormenta se ve venir y después llueve');
} finally { srv.parar(); await b.close(); }
