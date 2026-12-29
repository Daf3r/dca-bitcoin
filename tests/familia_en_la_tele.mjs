// El director de TV visita a los hermanos a las 11:47, con el día y el barrio reales.
// Se adelanta solo el reloj del director. Las personas, la cámara y el álbum son los de la app.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor('anio');
const b = await chromium.launch();
try {
  for (const mundo of ['valle', 'remiendo', 'reino']) {
    const { p, abrir, cerrar } = await pagina(b, srv.url, {
      width: 1366,
      height: 768,
      dia: '2026-12-28',
      hora: String(11 + 47 / 60),
      config: { tresd: '3d' },
    });
    for (const init of [sinTarjeta, appSinTarjeta]) await p.addInitScript(init);
    const errores = /** @type {string[]} */ ([]);
    p.on('pageerror', e => errores.push(e.message));
    await p.route('**/tele-3d.js*', async r => {
      const response = await r.fetch();
      const body = (await response.text()).replace(
        'valle = suyo;',
        `valle = suyo;
        window.director = { valle, paso, adelanta(s) { desde -= s; paso(); }, get lugar() { return lugar; } };`
      );
      await r.fulfill({ response, body });
    });
    // El álbum automático y la lámina del minuto cinco conservan sus turnos. A las 11:47 se ve el paseo.
    await p.clock.install({ time: new Date('2026-12-28T17:47:00Z') });
    await abrir('/?mundo=' + mundo + '#tv');
    await p.waitForFunction(() => /** @type {any} */ (window).director?.valle.hermanos?.mira);
    await p.waitForSelector('#tv-marco', { state: 'hidden' });
    const vivo = await p.evaluate(() => {
      const d = /** @type {any} */ (window).director;
      const escena = d.valle.hermanos.rato;
      d.adelanta(121);
      d.adelanta(6);
      const lugar = d.lugar,
        titulo = document.querySelector('#tv-cartel h2')?.textContent;
      document.getElementById('tv-album').click();
      d.adelanta(99);
      const album = document.documentElement.dataset.sala === 'album' && d.lugar === lugar;
      document.getElementById('tvm-volver').click();
      return { escena, lugar, titulo, album, lienzos: document.querySelectorAll('.escena > .valle-3d').length };
    });
    assert.equal(vivo.lugar, 'tres', JSON.stringify(vivo));
    assert.equal(vivo.titulo, mundo === 'reino' ? 'Cartas en el castillo' : 'Una carta por entregar');
    assert.ok(vivo.album, 'el paseo se detiene mientras se mira el álbum');
    assert.equal(vivo.lienzos, 1);
    await p.waitForSelector('#tv-marco', { state: 'hidden' });
    await p.evaluate(() => /** @type {any} */ (window).director.paso());
    assert.equal(await p.evaluate(() => /** @type {any} */ (window).director.lugar), 'portada');
    assert.deepEqual(errores, []);
    console.log(mundo, vivo.escena, vivo.titulo);
    await cerrar();
  }
} finally {
  await b.close();
  srv.parar();
}
