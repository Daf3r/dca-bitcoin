// 438 · La película del ascenso se ve con el valle en 3D encendido: su montaña no es la de la escena, y no se esconde con ella.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const b = await chromium.launch(), s = await servidor('anio');
try {
  for (const tresd of ['', '3d']) {
    const { p, abrir, foto, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, hora: 10, config: { tresd } });
    p.setDefaultTimeout(90000);
    // Se mira dónde queda y si se ve, no sus colores: sin pintar cada píxel a mano, la vuelta del 3D no depende de lo cargada que esté la máquina.
    if (tresd) { await p.addInitScript(sinTarjeta); await p.addInitScript(appSinTarjeta); }
    await abrir();
    if (tresd) await p.waitForSelector('html[data-tresd]', { state: 'attached' });
    await p.evaluate(() => document.querySelector('#pestanas [data-pestana="historia"]').click());
    await p.waitForSelector('#dh-peli button', { state: 'attached' });
    await p.evaluate(() => document.querySelector('#dh-peli button').click());
    // Con el 3D encendido la película es el valle (484); sin él, la montaña dibujada. En las dos se mira en el dibujo, no en la caja: escondido, seguía ocupando su sitio.
    const dibujo = tresd ? '#d-pelicula[data-tres] .pe-valle' : '#pe-montana svg';
    await p.waitForSelector(tresd ? '#d-pelicula[open][data-tres]' : `#d-pelicula[open] ${dibujo}`, { state: 'attached' });
    const v = await p.evaluate((dibujo) => [...document.querySelectorAll(dibujo)].filter((x) => { const r = x.getBoundingClientRect(); return r.width > 300 && r.height > 200 && getComputedStyle(x).visibility === 'visible'; }).length, dibujo);
    assert.ok(v > 0, `la montaña de la película se ve (${tresd || 'dibujada'})`);
    await foto(`pelicula-${tresd || '2d'}`);
    await cerrar();
  }
  console.log('pelicula_visible: bien');
} finally {
  await b.close();
  s.parar();
}
