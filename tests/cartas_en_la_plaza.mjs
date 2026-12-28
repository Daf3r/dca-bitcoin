// (784) Dejar el libro abierto de noche, volver a las 11:47 y seguir la carta a la librería.
// Usa las descargas separadas de la app y las cámaras reales. Los programas de fotos
// traen los juegos de antemano, por lo que no detectarían una descarga que se pierde.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { sinTarjeta, appSinTarjeta } from './sin_tarjeta.mjs';

const f = '2026-12-28',
  s = await servidor('hoy'),
  b = await chromium.launch();
try {
  for (const [width, height] of [
    [1152, 648],
    [390, 844],
  ]) {
    const { p, cerrar } = await pagina(b, s.url, { width, height, dia: f, hoy: f, hora: '4', config: { tresd: '3d', cambios: '9999' } });
    try {
      for (const fn of [sinTarjeta, appSinTarjeta]) await p.addInitScript(fn);
      const errores = /** @type {string[]} */ ([]);
      p.on('pageerror', e => errores.push(e.message));
      let pedidos = 0;
      await p.route(/valle-3d-los-juegos\.js/, r => {
        pedidos++;
        return r.continue();
      });
      await p.route('**/ambiente-3d.js*', async r => {
        const res = await r.fetch();
        await r.fulfill({ response: res, body: (await res.text()).replace('valle = await montar(', 'valle = window.__familia = await montar(') });
      });
      await p.goto(s.url + '/ambiente');
      await p.waitForSelector('html[data-tresd]', { state: 'attached', timeout: 180000 });
      // Antes de volver pueden quedar en pausa tanto la cámara como el reloj.
      await p.evaluate(() => {
        const v = window.__familia;
        v.pausa(true);
        v.cuadro({ t: 70, dt: 1, ver: false });
      });
      assert.equal(pedidos, 0, 'De madrugada no se necesitan los juegos');
      await p.evaluate(() => window.libroCielo.fijarHora(11 + 47 / 60));
      await p.waitForFunction(() => window.__familia.momento === 'reparten', undefined, { timeout: 60000 });
      await p.evaluate(() => window.__familia.cuadro({ t: 71, dt: 1, ver: false }));

      for (const [h, lugar] of /** @type {const} */ ([
        [11 + 47 / 60, 'cartero'],
        [12.04, 'libreria'],
      ])) {
        await p.evaluate(h => window.libroCielo.fijarHora(h), h);
        await p.waitForFunction(
          lugar => {
            const v = window.__familia;
            v.cuadro({ t: lugar === 'cartero' ? 76 : 90, dt: 1, ver: false });
            return v.hermanos?.mira === lugar && v.hermanos.con?.peluche?.alto < 3;
          },
          lugar,
          { timeout: 60000 }
        );
        if (lugar === 'cartero') {
          assert.equal(pedidos, 1, 'Al volver a mediodía faltan los juegos de Puppy y del cuarto');
          await p.evaluate(() => window.__familia.ve('plaza'));
        }
        await p.evaluate(
          inicio => {
            const v = window.__familia;
            for (let i = 0; i < 8; i++) v.cuadro({ t: inicio + i, dt: 1, ver: false });
          },
          lugar === 'cartero' ? 77 : 91
        );
        const puntos = await p.evaluate(() => {
          const v = window.__familia,
            a = v.hermanos,
            ojo = v.ojo(),
            todos = /** @type {Record<string,any>} */ ({ ...a.sitios, ...a.con });
          return Object.entries(todos).map(
            ([
              quien,
              {
                p: [x, y, z],
                alto,
              },
            ]) => ({ quien, alto, en: ojo.en(ojo.v().set(x, y + 0.7 * alto, z), alto) })
          );
        });
        console.log(width, lugar, puntos.map(a => a.quien + ' ' + a.en.map(Math.round).join('/')).join(', '));
        assert.equal(puntos.length, 5);
        for (const {
          quien,
          alto,
          en: [x, y, d, r],
        } of puntos) {
          assert.ok(
            alto < 4 && d < 40 && r > height * 0.047 && Math.abs(x - width / 2) < width * 0.47 && y > 0 && y < height * 0.9,
            quien + ' fuera del encuadre de ' + lugar
          );
        }
      }
      assert.equal(pedidos, 1);
      assert.deepEqual(errores, []);
    } finally {
      await cerrar();
    }
  }
} finally {
  await b.close();
  s.parar();
}
