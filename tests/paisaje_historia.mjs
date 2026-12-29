// (773) El archivo de fiesta llega tarde o falla. Se comprueba qué se colocó exactamente al copiar cada papel.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

function anotaCopias() {
  // Se dibujan las mallas en la prueba visual aparte. Aquí se inspecciona la escena en el instante de drawImage.
  const copia = CanvasRenderingContext2D.prototype.drawImage;
  window.papeles = [];
  window.galas = [];
  CanvasRenderingContext2D.prototype.drawImage = function (...args) {
    const album = this.canvas.matches('.fd-papel canvas'), antes = this.canvas.matches('.ay-antes');
    if (antes || album) {
      const adornos = [];
      for (const { cual, g } of window.galas) if (g.parent && g.visible) {
        const formas = [];
        g.traverseVisible(o => { if (o.geometry) formas.push([o.geometry.index?.count, o.geometry.attributes.position.count, o.count]); });
        adornos.push([cual, g.entra.value, formas]);
      }
      const entrada = document.querySelector(antes ? '.ay-fecha' : '.fd-fecha');
      window.papeles.push({ antes, f: entrada.value, adornos });
    }
    return copia.apply(this, args);
  };
}

const srv = await servidor('eco');
const b = await chromium.launch();
try {
  for (const mapa of ['reino', 'remiendo']) {
    const hoy = '2026-10-21', patria = '2026-09-15', comun = '2026-07-08';
    const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 800, height: 520, movil: false, dia: hoy, hoy, hora: '14', config: { tresd: '3d', pestana: 'historia' } });
    p.setDefaultTimeout(160_000);
    await p.addInitScript(sinTarjeta);
    await p.addInitScript(appSinTarjeta);
    await p.addInitScript(anotaCopias);
    await p.emulateMedia({ reducedMotion: mapa === 'reino' ? 'reduce' : 'no-preference' });
    const codigo = await readFile(new URL(`../app/static/valle-3d-fiestas-${mapa}.js`, import.meta.url), 'utf8');
    let cerrando = false, interceptadas = 0;
    const pedidos = [], esperas = [Promise.withResolvers(), Promise.withResolvers()];
    // waitForRequest se resuelve al salir la petición. Su ruta puede recibirla un turno más tarde.
    const esFiesta = r => r.url().includes(`valle-3d-fiestas-${mapa}.js`);
    p.on('request', r => { if (esFiesta(r)) pedidos.push(r.url()); });
    await p.route(`**/valle-3d-fiestas-${mapa}.js*`, async r => {
      const n = interceptadas++;
      if (esperas[n]) await esperas[n].promise;
      if (cerrando) return;
      if (!n) return r.abort('failed');
      // Conserva la fábrica real y guarda las referencias a sus grupos. Se entregan por la misma ruta local.
      const body = codigo.replace('export default', 'const fabrica =') + `
        export default (...a) => {
          const taller = fabrica(...a);
          return { ...taller, arma(...args) {
            const g = taller.arma(...args);
            window.galas.push({ cual: args[0], g });
            return g;
          } };
        };`;
      await r.fulfill({ contentType: 'application/javascript', body });
    });
    try {
      await abrir(`/?mundo=${mapa}&valle=3d&motor=svg`);
      await p.waitForSelector('html[data-tresd]:not([data-espera3d])', { state: 'attached' });
      p.setDefaultTimeout(60_000);
      const total = () => p.evaluate(() => window.papeles.length);
      const esperaCopia = (antes, f, n) => p.waitForFunction(({ antes, f, n }) => {
        const a = window.papeles.at(-1);
        return window.papeles.length > n && a.antes === antes && (!f || a.f === f);
      }, { antes, f, n });
      const muestra = async antes => {
        const n = await total();
        await p.locator(antes ? '#dh-lugar-ver' : '#dh-foto-dia-ver').click();
        await esperaCopia(antes, '', n);
      };
      const elige = async (antes, f, esperar = true) => {
        const n = await total();
        await p.locator(antes ? '.ay-fecha' : '.fd-fecha').evaluate((e, f) => { e.value = f; e.dispatchEvent(new Event('change', { bubbles: true })); }, f);
        if (esperar) await esperaCopia(antes, f, n);
        else await p.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok()))));
      };
      const sale = async antes => {
        await p.locator(antes ? '.ay-cerrar' : '#d-foto-dia .cerrar').click();
        await p.waitForFunction(antes => document.querySelector(antes ? '.ay-antes' : '.fd-papel canvas').width === 1, antes);
      };
      const alFinal = () => p.evaluate(() => window.papeles.at(-1).adornos);
      const primero = mapa === 'reino';
      console.log(mapa, '· Espera de la comparación y el álbum.');
      await muestra(primero);
      assert.equal(pedidos.length, 0, 'un día corriente no descarga las fiestas');
      const llega = () => p.waitForRequest(esFiesta);
      const inicial = await total();
      await Promise.all([llega(), elige(primero, patria, false)]);
      assert.equal(await total(), inicial, 'el cuadro espera antes de copiar');
      await elige(primero, comun);
      assert.deepEqual(await alFinal(), []);
      await sale(primero);
      await muestra(!primero);
      await elige(!primero, patria, false);
      assert.equal(pedidos.length, 1, 'las dos vistas comparten la misma petición');
      console.log(mapa, '· Petición compartida en espera. Se simula un fallo.');
      esperas[0].resolve();
      const reintenta = p.locator(primero ? '.fd-reintenta' : '.ay-reintenta');
      await reintenta.waitFor();
      if (primero) {
        // Pasar por encima del papel de camino al botón no debe iniciar ni cancelar una petición.
        await p.locator('.fd-papel').hover();
        await reintenta.hover();
        assert.equal(pedidos.length, 1);
      }
      await Promise.all([llega(), reintenta.click()]);
      assert.equal(pedidos.length, 2);
      assert.notEqual(pedidos[0], pedidos[1], 'el reintento sale de la caché del fallo');
      await sale(!primero);
      await muestra(primero);
      const n = await total();
      await elige(primero, patria, false);
      console.log(mapa, '· Segundo intento tras cambiar de vista.');
      esperas[1].resolve();
      await esperaCopia(primero, patria, n);
      const piezas = await alFinal();
      assert.equal(piezas.length, 1);
      assert.deepEqual(piezas[0].slice(0, 2), ['patria', 1]);
      assert.ok(piezas[0][2].length > 0);
      assert.equal(await total(), n + 1, 'ni la fecha anterior ni la vista cerrada copian al llegar el archivo');
      await elige(primero, comun);
      assert.deepEqual(await alFinal(), []);
      await elige(primero, patria);
      assert.deepEqual(await alFinal(), piezas, 'la primera copia tiene los mismos adornos que la segunda');
      await sale(primero);
      await muestra(!primero);
      await elige(!primero, patria);
      assert.deepEqual(await alFinal(), piezas, 'el álbum y El mismo lugar montan las mismas piezas');
      await sale(!primero);
      assert.equal(pedidos.length, 2);
      assert.equal(interceptadas, 2);
      console.log(mapa, '· Fecha ordinaria, retraso, cierre, reintento, galas completas y repetición.');
    } catch (e) {
      console.error(mapa, pedidos, await p.evaluate(() => ({ abierto: document.querySelector('dialog[open]')?.id, ultimo: window.papeles.at(-1), hojas: window.papeles.length })));
      throw e;
    } finally {
      cerrando = true;
      for (const espera of esperas) espera.resolve();
      await cerrar();
    }
  }
} finally {
  await b.close();
  srv.parar();
}
