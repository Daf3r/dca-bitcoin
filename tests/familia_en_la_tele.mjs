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
        window.director = { valle, paso, adelanta(s) { desde -= s; for (const v of vistos) { v.desde -= s; v.hasta -= s; } paso(); }, get lugar() { return lugar; }, get visto() { return vistos.at(-1); } };`
      );
      await r.fulfill({ response, body });
    });
    // El álbum automático y la lámina del minuto cinco conservan sus turnos. A las 11:47 se ve el paseo.
    await p.clock.install({ time: new Date('2026-12-28T17:47:00Z') });
    await abrir('/?mundo=' + mundo + '#tv');
    await p.waitForFunction(() => /** @type {any} */ (window).director?.valle.hermanos?.mira && /** @type {any} */ (window).director.valle.tele.mirones);
    await p.waitForSelector('#tv-marco', { state: 'hidden' });
    const vivo = await p.evaluate(() => {
      const d = /** @type {any} */ (window).director;
      const escena = d.valle.hermanos.rato;
      // (807) La tele va con los hermanos sin que nadie le diga dónde andan: a su rato (`tres`) o al grupo que forman, y sin un letrero que lo explique.
      const veces = [], suyos = () => ['guia', 'camisita', 'chiquitin', 'peque', 'peluche'].some((q) => d.visto.id.includes(q)) || d.visto.id.startsWith('tres:');
      for (let i = 0; i < 6 && !(d.visto.parte === 'hermanos'); i++) { d.adelanta(200); veces.push(d.visto.id); }
      const familia = suyos();
      d.adelanta(6);
      const lugar = d.lugar,
        texto = document.querySelector('#tv-cartel')?.textContent;
      document.getElementById('tv-album').click();
      d.adelanta(99);
      const album = document.documentElement.dataset.sala === 'album' && d.lugar === lugar;
      document.getElementById('tvm-volver').click();
      return { escena, lugar, texto, veces, familia, album, lienzos: document.querySelectorAll('.escena > .valle-3d').length };
    });
    assert.ok(vivo.familia && vivo.lugar !== 'portada', JSON.stringify(vivo));
    assert.equal(vivo.texto, '');
    assert.ok(vivo.album, 'el paseo se detiene mientras se mira el álbum');
    assert.equal(vivo.lienzos, 1);
    await p.waitForSelector('#tv-marco', { state: 'hidden' });
    await p.evaluate(() => /** @type {any} */ (window).director.paso());
    assert.equal(await p.evaluate(() => /** @type {any} */ (window).director.lugar), 'portada');
    assert.deepEqual(errores, []);
    console.log(mundo, vivo.escena, vivo.veces.join(' → '));
    await cerrar();
  }
} finally {
  await b.close();
  srv.parar();
}
