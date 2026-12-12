// 121 · Cambios de escala y referencias fuera de los puntos del precio.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
const browser = await chromium.launch();
try {
  for (const [escenario, width, lector, grande] of [['anio', 320, false], ['anio', 320, true, true], ['mil', 390, true], ['anio', 1440, false]]) {
    const srv = await servidor(escenario);
    try {
      const { p, abrir, cerrar } = await pagina(browser, srv.url, { width, lector, tema: lector ? 'claro' : 'oscuro', config: grande ? {letra:'muy-grande', contraste:'alto'} : {} });
      await abrir();
      if (grande) {
        for (const nombre of ['resumen','historia','movimientos']) {
          await p.click('#pestanas [data-pestana="' + nombre + '"]');
          assert.ok(await p.isHidden('#vistas'), 'Los tipos de gráfico no deben aparecer en ' + nombre);
        }
      }
      await p.click('#pestanas [data-pestana="graficos"]');
      if (width === 320) {
        await p.waitForSelector('#minicab', {state:'visible'});
        const alto = grande ? 56 : 48;
        assert.ok(await p.locator('#minicab').evaluate(el => el.offsetHeight) >= alto);
        assert.ok(await p.locator('#vistas button').evaluateAll((botones, minimo) =>
          botones.every(b => Math.min(b.offsetWidth,b.offsetHeight) >= minimo), alto));
        if (grande) assert.ok(await p.locator('#ob-atajo').evaluate(el => el.offsetHeight) >= alto * 2);
      }
      for (const rango of [30, 182, 365, 0, 'log']) {
        if (rango === 'log') await p.click('#g-log');
        else await p.click('#rangos [data-r="' + rango + '"]');
        await p.waitForSelector('#lienzo svg:not(.g-sale) .g-linea');
        await p.waitForTimeout(410);
        const estado = await p.locator('#lienzo svg:not(.g-sale)').first().evaluate(svg => {
          const etiquetas = [...svg.querySelectorAll('.g-max-t, .g-prom-tag, .g-escala')].map(n => n.getBoundingClientRect());
          const linea = svg.querySelector('.g-linea').getBoundingClientRect();
          const rango = svg.getBoundingClientRect();
          return {
            ancho: document.documentElement.scrollWidth <= innerWidth,
            fuera: etiquetas.every(a => a.left >= rango.left && a.right <= rango.right && a.bottom < linea.top),
            separadas: etiquetas.every((a, i) => etiquetas.every((b, j) => i === j || a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom)),
          };
        });
        assert.deepEqual(estado, { ancho: true, fuera: true, separadas: true }, width + ' · ' + rango + ' ' + JSON.stringify(estado));
        assert.equal(await p.locator('#g-lectura .g-resumen b').count(), 3);
        assert.match(await p.textContent('#g-lectura .sr'), /BTC .+ hoy,/);
        assert.equal(await p.locator('#g-lectura .sr *').count(), 0);
      }
      await p.focus('#lienzo');
      await p.keyboard.press('ArrowLeft');
      await p.waitForSelector('#g-tarjeta:not([hidden])');
      await cerrar();
      console.log(width, '· referencias y teclado correctos en los cuatro plazos y la escala logarítmica');
    } finally { srv.parar(); }
  }
} finally { await browser.close(); }
