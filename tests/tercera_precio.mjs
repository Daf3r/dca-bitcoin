// 121 · Cambios de escala y referencias fuera de los puntos del precio.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
const browser = await chromium.launch();
try {
  for (const [escenario, width, lector, grande] of [['anio', 320, false], ['anio', 320, true, true], ['mil', 390, true], ['anio', 430, false], ['anio', 1440, false]]) {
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
      // «Valor» llega cuando se conocen tanto el precio como el histórico.
      await p.waitForSelector('#vistas [data-vista="valor"]');
      if (width === 320) {
        await p.waitForSelector('#minicab', {state:'visible'});
        const alto = grande ? 56 : 48;
        assert.ok(await p.locator('#minicab').evaluate(el => el.offsetHeight) >= alto);
        assert.ok(await p.locator('#vistas button').evaluateAll((botones, minimo) =>
          botones.length === 4 && botones.every(b => Math.min(b.offsetWidth,b.offsetHeight) >= minimo), alto));
        if (grande) assert.ok(await p.locator('#ob-abrir').evaluate(el => el.offsetHeight) >= alto * 2);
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
      // La primera notificación de tamaño suele repetir el dibujo inicial.
      // Solo se acepta un segundo dibujo si la lectura cambió de altura.
      await p.evaluate(() => {
        window.trazos = [];
        const lienzo = document.querySelector('#dg-lienzo');
        const observador = new MutationObserver(cambios => {
          for (const cambio of cambios) for (const nodo of cambio.addedNodes) {
            if (nodo.matches?.('svg:not(.g-sale)')) window.trazos.push(nodo.getAttribute('viewBox'));
          }
        });
        observador.observe(lienzo, {childList: true});
        document.querySelector('#d-grafico').addEventListener('close', () => observador.disconnect(), {once:true});
      });
      await p.click('#g-ampliar');
      await p.waitForSelector('#dg-lienzo .g-linea');
      await p.waitForTimeout(650);
      const trazos = await p.evaluate(() => window.trazos);
      assert.ok(trazos.length && trazos.length === new Set(trazos).size, 'Dibujos al abrir ' + JSON.stringify(trazos));
      const comprobarCaja = async () => {
        await p.waitForFunction(() => {
          const host = document.querySelector('#dg-lienzo');
          const svg = host.querySelector('svg:not(.g-sale)');
          return svg && svg.viewBox.baseVal.width === host.clientWidth && svg.viewBox.baseVal.height === host.clientHeight;
        });
        assert.ok(await p.locator('#d-grafico').evaluate(d => {
          const l = d.querySelector('#dg-lienzo').getBoundingClientRect();
          return d.scrollWidth <= d.clientWidth + 1 && l.left >= 0 && l.right <= innerWidth;
        }), 'Los dos extremos de la curva deben quedar en pantalla');
      };
      await comprobarCaja();
      await p.click('#dg-rangos [data-r="30"]');
      await p.waitForSelector('#dg-rangos [data-r="30"][aria-pressed="true"]');
      if (width === 430) {
        await p.setViewportSize({width:844,height:430});
        await comprobarCaja();
        await p.setViewportSize({width,height:844});
        await comprobarCaja();
      }
      await p.keyboard.press('Escape');
      await p.waitForSelector('#d-grafico', { state:'hidden' });
      // El cierre nativo restaura el botón antes del evento «close». Esperar
      // a que el controlador haya limpiado el dibujo y devuelto el foco.
      await p.waitForFunction(() => !document.querySelector('#dg-lienzo').childElementCount &&
        document.activeElement === document.querySelector('#g-ampliar'));
      // Tras el giro el gráfico pequeño también recalcula el ancho.
      await p.waitForFunction(() => {
        const dibujo = document.querySelector('#lienzo svg:not(.g-sale)');
        return dibujo && dibujo.viewBox.baseVal.width === dibujo.parentNode.clientWidth;
      });
      await p.focus('#lienzo');
      await p.keyboard.press('ArrowLeft');
      await p.waitForSelector('#g-tarjeta:not([hidden])');
      if (width === 320 || width === 1440) {
        await p.emulateMedia({ forcedColors: 'active' });
        const fijos = lector ? ['#minicab', '#pestanas'] : ['#minicab', '#pestanas', '#anotar'];
        for (const id of fijos) {
          const fondo = await p.locator(id).evaluate(el => getComputedStyle(el).backgroundColor);
          assert.match(fondo, /^rgb\(/, id + ' debe ocultar el texto que pasa por detrás en colores forzados');
        }
        assert.notEqual(await p.locator('#pestanas [aria-current="true"]').evaluate(el => getComputedStyle(el).outlineStyle), 'none');
      }
      await cerrar();
      console.log(width, '· referencias, plazos, escala, ampliación y teclado correctos');
    } finally { srv.parar(); }
  }
} finally { await browser.close(); }
