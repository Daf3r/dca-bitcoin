// 475 · La franja del año: saltar a un mes (también a uno sin pintar), la marca al bajar, los filtros, el teclado y los tamaños.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { comprobarToque, pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch(), s = await servidor('mil');
const marcado = (p) => p.getAttribute('.fr-mes[aria-selected="true"]', 'data-mes');
/** La lista está en ese mes: lleva la marca y su cabecera queda justo bajo la franja (o bajo la mini-cabecera donde la franja no se pega). */
const llega = (p, mes) => p.waitForFunction((m) => {
  const cab = document.querySelector(`#lista details[data-balance="${m}"]`)?.getBoundingClientRect(), f = document.querySelector('#franja').getBoundingClientRect();
  return cab && Math.abs(cab.top - Math.max(f.bottom, 0) - 10) < 3 && document.querySelector('.fr-mes[aria-selected="true"]')?.dataset.mes === m;
}, mes);
const marca = (p, mes) => p.waitForFunction((m) => document.querySelector('.fr-mes[aria-selected="true"]')?.dataset.mes === m, mes);
/** El mes marcado se ve entero dentro de la franja, y la página no se desborda. */
const cabe = (p) => p.waitForFunction(() => {
  const m = document.querySelector('.fr-mes[aria-selected="true"]').getBoundingClientRect(), v = document.querySelector('#fr-via').getBoundingClientRect();
  return m.left >= v.left - 1 && m.right <= v.right + 1 && document.documentElement.scrollWidth <= innerWidth;
});
const filas = (p) => p.locator('#lista .fila').count();
async function abrir(opciones) {
  const x = await pagina(b, s.url, opciones);
  await x.abrir();
  await x.p.click('#pestanas [data-pestana="movimientos"]');
  await x.p.waitForSelector('#franja .fr-mes[aria-selected="true"]');
  return x;
}
try {
  {
    const { p, foto, cerrar } = await abrir({ width: 1920, height: 1080 });
    assert.equal(await marcado(p), '2026-12');
    assert.deepEqual(await p.$$eval('.fr-ano > b', (l) => l.map((x) => x.textContent)), ['2021', '2022', '2023', '2024', '2025', '2026']);
    assert.equal(await p.locator('.fr-mes').count(), 72);
    assert.equal(await p.getByRole('option', { name: 'octubre 2026: 15 compras, 1 traslado', exact: true }).getAttribute('data-mes'), '2026-10');
    assert.deepEqual([await p.isDisabled('.fr-mes[data-mes="2021-01"]'), await p.getAttribute('.fr-mes[data-mes="2021-01"]', 'title')], [true, 'enero 2021: sin movimientos']);
    await comprobarToque(p, ['.fr-mes[data-mes="2026-05"]', '#fr-antes', '#fr-despues']);
    // Cerca: la lista se amplía y sigue empezando por lo último.
    await p.click('.fr-mes[data-mes="2026-10"]');
    await llega(p, '2026-10');
    await foto('franja-1920');
    assert.ok(await filas(p) > 20 && await p.isHidden('#ver-antes'));
    // Al subir, la marca acompaña.
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await marca(p, '2026-12');
    // Si se sube justo al llegar, antes de que la franja haya mirado dónde está, también.
    await p.evaluate(() => { addEventListener('scrollend', () => window.scrollTo({ top: 0, behavior: 'instant' }), { once: true }); document.querySelector('.fr-mes[data-mes="2026-10"]').click(); });
    await marca(p, '2026-10');
    await marca(p, '2026-12');
    // Si a medio viaje se sube otra vez, manda lo que se ve y no el mes que se tocó.
    await p.evaluate(() => { document.querySelector('.fr-mes[data-mes="2026-09"]').click(); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' })); });
    await marca(p, '2026-12');
    // Lejos, con las flechas de año: se pinta ese trozo y no las quinientas filas de en medio.
    for (const ano of ['2025', '2024', '2023', '2022']) {
      await p.click('#fr-antes');
      await p.waitForFunction((a) => { const g = [...document.querySelectorAll('.fr-ano')].find((x) => x.textContent.startsWith(a)); return Math.abs(g.offsetLeft - document.querySelector('#fr-via').scrollLeft) < 2; }, ano);
    }
    await p.click('.fr-mes[data-mes="2022-03"]');
    await llega(p, '2022-03');
    const pocas = await filas(p);
    assert.ok(pocas <= 60, `${pocas} filas`);
    assert.match(await p.innerText('#ver-antes'), /^Ver \d+ más recientes$/);
    // Lo de arriba entra por meses enteros y lo que se leía no se mueve.
    const alto = () => p.evaluate(() => document.querySelector('#lista details[data-balance="2022-03"]').getBoundingClientRect().top);
    await p.evaluate(() => window.scrollBy({ top: -300, behavior: 'instant' })); // justo tras el salto, el botón queda detrás de la franja
    const antes = await alto();
    await p.click('#ver-antes');
    const despues = [await filas(p), await alto()];
    assert.ok(despues[0] >= pocas + 25 && Math.abs(despues[1] - antes) < 3, JSON.stringify({ pocas, antes, despues }));
    assert.ok(await p.evaluate(() => { const l = document.activeElement.closest('li'); return l.nextElementSibling.querySelector('[data-balance="2022-03"]'); }), 'el foco, en lo último que entró');
    // El primero de todos no llega hasta arriba (la página se acaba), pero es el que se tocó.
    await p.evaluate(() => document.querySelector('.fr-mes:enabled').click());
    await p.waitForFunction(() => { const c = document.querySelector('#lista details[data-balance="2021-03"]')?.getBoundingClientRect(); return c && c.top > 0 && c.top < innerHeight; });
    await cabe(p);
    assert.equal(await marcado(p), '2021-03');
    assert.ok(await filas(p) <= 60 && await p.isHidden('#ver-todas'));
    // La franja cuenta lo que la lista enseña.
    await p.click('#l-mas');
    await p.click('#l-ctl [data-f="venta"]');
    await p.waitForFunction(() => /: \d+ salidas?$/.test(document.querySelector('.fr-mes:enabled').title));
    assert.equal(await p.$$eval('.fr-mes:enabled', (l) => l.reduce((n, x) => n + Number(x.title.match(/: (\d+)/)[1]), 0)), Number((await p.innerText('#l-res')).match(/^\d+/)[0]));
    await p.click('#l-chips [data-f="todos"]');
    await p.selectOption('#l-mes', '2025-05');
    assert.ok(await p.isHidden('#franja'), 'un solo mes: no hay a dónde ir');
    await p.selectOption('#l-mes', '');
    assert.ok(await p.isVisible('#franja'));
    await p.selectOption('#l-orden', 'monto');
    assert.ok(await p.isHidden('#franja'), 'ordenada por monto, la lista no va por meses');
    await p.selectOption('#l-orden', 'antiguas');
    await p.click('.fr-mes[data-mes="2021-06"]');
    await llega(p, '2021-06');
    await cerrar();
  }
  {
    // Con el teclado: una entrada, flechas entre los meses que tienen algo, y después el mes elegido, a la vista.
    const { p, foto, cerrar } = await abrir({ width: 1440, height: 900, efectos: 'esenciales', tema: 'oscuro' });
    const foco = () => p.evaluate(() => document.activeElement.dataset.mes ?? document.activeElement.parentElement.dataset.balance);
    // Enfocar baja la página con suavidad: el Tab espera a que llegue, o los dos desplazamientos se suman.
    await p.evaluate(() => new Promise((y) => { addEventListener('scrollend', y, { once: true }); document.getElementById('l-mas').focus(); }));
    await p.keyboard.press('Tab');
    assert.equal(await foco(), '2026-12');
    for (const [tecla, mes] of [['ArrowLeft', '2026-11'], ['PageUp', '2025-11'], ['Home', '2021-03'], ['ArrowLeft', '2021-03'], ['ArrowRight', '2021-04'], ['PageDown', '2022-04'], ['End', '2026-12'], ['ArrowLeft', '2026-11'], ['ArrowLeft', '2026-10']]) {
      await p.keyboard.press(tecla);
      assert.equal(await foco(), mes, tecla);
    }
    assert.equal(await p.locator('#franja [tabindex="0"]').count(), 1);
    assert.equal(await marcado(p), '2026-12', 'las flechas no mueven la lista');
    await p.keyboard.press('Enter');
    await llega(p, '2026-10');
    await foto('franja-teclado');
    await p.keyboard.press('Tab');
    assert.equal(await foco(), '2026-10');
    await p.keyboard.press('Tab');
    const sitio = await p.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return [r.top - document.querySelector('#franja').getBoundingClientRect().bottom, document.querySelector('#barra').getBoundingClientRect().top - r.bottom]; });
    assert.ok(sitio.every((x) => x >= 0), JSON.stringify(sitio));
    // Hacia atrás, la fila que asoma por arriba tampoco queda bajo la franja.
    for (let i = 0; i < 3; i++) {
      await p.keyboard.press('Shift+Tab');
      if (await p.evaluate(() => document.activeElement.classList.contains('fr-mes'))) break;
      await p.waitForFunction(() => document.activeElement.getBoundingClientRect().top >= document.querySelector('#franja').getBoundingClientRect().bottom);
    }
    assert.equal(await foco(), '2026-10', 'de la cabecera se vuelve a la franja');
    await cerrar();
  }
  for (const o of [{ width: 390, efectos: 'ninguno', tema: 'oscuro' }, { width: 320, height: 640, lector: true, config: { letra: 'muy-grande' } }, { width: 768, height: 1024, config: { contraste: 'alto' } }]) {
    const { p, foto, cerrar } = await abrir(o);
    await comprobarToque(p, ['.fr-mes[data-mes="2026-05"]']);
    assert.ok(await p.isHidden('#fr-antes'), 'con el dedo se desliza');
    await cabe(p);
    await p.evaluate(() => document.querySelector('.fr-mes[data-mes="2023-07"]').scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' }));
    await p.locator('.fr-mes[data-mes="2023-07"]').click();
    await llega(p, '2023-07');
    await cabe(p);
    await foto(`franja-${o.width}`);
    if (o.lector) assert.doesNotMatch(await p.locator('#franja').evaluate((f) => f.outerHTML), /\b(tu|tus|tuyo|te)\b/i);
    await cerrar();
  }
  {
    // Con todo en un mes no sale; con dos, sí.
    const { p, cerrar } = await abrir({ width: 1440, height: 900 });
    const dejar = (desde, hasta) => p.evaluate(async ([d, h]) => {
      const { S } = await import(document.querySelector('link[href*="/estado.js"]').href);
      window.todas ??= S.compras;
      S.compras = window.todas.filter((c) => c.tipo !== 'venta' && c.fecha >= d && c.fecha <= h);
      S.traslados = [];
      (await import(document.querySelector('link[href*="/pintar.js"]').href)).pintar();
      return document.querySelector('#franja').hidden;
    }, [desde, hasta]);
    assert.deepEqual([await dejar('2026-11-01', '2026-11-30'), await dejar('2026-10-01', '2026-11-30')], [true, false]);
    await cerrar();
  }
  console.log('475 · Franja del año: saltos cerca y lejos, marca al bajar, filtros, orden, teclado, 320 a 1920 px y libros de un mes.');
} finally { s.parar(); await b.close(); }
