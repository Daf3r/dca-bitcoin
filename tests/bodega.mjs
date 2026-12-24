// 492 · La bodega: el mueble al lado de la lista, que la acompaña; el cartel, el comprobante, el teclado, y las repisas que se deslizan en el teléfono.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { comprobarToque, pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch(), s = await servidor('mil');
const ALLI = '.bo-sacos:not(.bo-fondo) .bo-saco';
async function abrir(opciones) {
  const x = await pagina(b, s.url, opciones);
  await x.abrir();
  await x.p.click('#pestanas [data-pestana="movimientos"]');
  await x.p.waitForSelector('.bo-saco[tabindex="0"]', { state: 'attached' });
  return x;
}
const meses = (p) => p.$$eval('.bo-repisa', (l) => l.map((r) => r.dataset.mes));
/** Ningún saquito se sale de su repisa, y la página no se desborda. */
const cabe = (p) => p.waitForFunction((alli) => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('.bo-repisa')].every((r) => {
  const c = r.getBoundingClientRect();
  return [...r.querySelectorAll(alli)].every((x) => { const q = x.getBoundingClientRect(); return q.left >= c.left && q.right <= c.right && q.top >= c.top - 1 && q.bottom <= c.bottom; });
}), ALLI);
try {
  {
    const { p, foto, cerrar } = await abrir({ width: 1920, height: 1080 });
    assert.deepEqual(await meses(p), ['2026-12', '2026-11', '2026-10']);
    assert.deepEqual(await p.$$eval('.bo-placa', (l) => l.map((x) => x.textContent)), ['Diciembre · 5 compras', 'Noviembre · 14 compras', 'Octubre · 15 compras']);
    assert.deepEqual(await p.$$eval('.bo-repisa', (l) => l.map((r) => r.querySelectorAll('.bo-saco').length)), [5, 14, 15], 'una compra, un saquito');
    await cabe(p);
    // Al lado, no encima: la lista empieza a la derecha del mueble.
    assert.ok(await p.evaluate(() => document.querySelector('#bodega').getBoundingClientRect().right < document.querySelector('#compras').getBoundingClientRect().left));
    // El cartel dice lo que hay en el que se señala, y una fila de la lista asoma el suyo.
    const uno = p.locator('.bo-repisa:nth-child(2) .bo-sacos:not(.bo-fondo) .bo-saco').nth(2), clave = await uno.getAttribute('data-clave');
    await uno.hover();
    assert.equal(await p.innerText('#bo-rotulo'), await uno.getAttribute('data-dato'));
    await foto('bodega-1920');
    await p.hover(`#lista li[data-clave="${clave}"]`);
    await p.waitForFunction((c) => document.querySelector('.bo-saco[data-asoma]')?.dataset.clave === c, clave);
    assert.equal(await p.innerText('#bo-rotulo'), 'La bodega');
    await uno.click();
    await p.waitForSelector('#d-comprobante[open], dialog[open]');
    await p.keyboard.press('Escape');
    // Acompaña a la lista: al ir a otro mes, las repisas son las suyas, y su placa se enciende. Al volver, las últimas.
    await p.click('.fr-mes[data-mes="2026-08"]');
    await p.waitForFunction(() => document.querySelector('.bo-repisa[data-leyendo]')?.dataset.mes === '2026-08');
    assert.deepEqual(await meses(p), ['2026-09', '2026-08', '2026-07']);
    await p.waitForFunction(() => { const r = document.querySelector('#bodega').getBoundingClientRect(); return r.top >= 40 && r.bottom < document.querySelector('.pestanas').getBoundingClientRect().top; }); // el mueble sigue a la vista
    // Con la lista ya quieta en su mes: volver arriba a medio camino lo corrige el propio viaje.
    await p.waitForFunction(() => { const y = scrollY, q = globalThis; const n = q.__y === y ? (q.__n ?? 0) + 1 : 0; [q.__y, q.__n] = [y, n]; return n > 20; });
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await p.waitForFunction(() => document.querySelector('.bo-repisa[data-leyendo]')?.dataset.mes === '2026-12');
    // Con las flechas: una sola entrada, de saquito en saquito y de repisa en repisa.
    await p.focus('.bo-saco[tabindex="0"]');
    const donde = () => p.evaluate(() => { const a = document.activeElement, r = a.closest('.bo-repisa'); return `${r.dataset.mes}:${[...r.querySelectorAll('.bo-saco')].indexOf(a)}`; });
    assert.equal(await donde(), '2026-12:0');
    await p.keyboard.press('ArrowRight');
    assert.equal(await donde(), '2026-12:1');
    await p.keyboard.press('ArrowDown');
    assert.match(await donde(), /^2026-11:/);
    await p.keyboard.press('End');
    assert.equal(await donde(), '2026-10:14');
    assert.equal(await p.locator('.bo-saco[tabindex="0"]').count(), 1);
    // Cuenta lo que la lista enseña: solo ventas, o ordenada por monto (que no va por meses).
    await p.click('#l-mas');
    await p.click('#l-ctl [data-f="venta"]');
    await p.waitForFunction(() => /venta/.test(document.querySelector('.bo-placa')?.textContent) && !document.querySelector('.bo-saco:not([data-venta])'));
    await p.click('#l-chips [data-f="traslado"]');
    await p.waitForFunction(() => document.querySelector('#bodega').hidden);
    await p.click('#l-chips [data-f="todos"]');
    await p.waitForFunction(() => !document.querySelector('#bodega').hidden);
    await p.selectOption('#l-orden', 'monto');
    assert.ok(await p.isHidden('#bodega'));
    await cerrar();
  }
  for (const o of [{ width: 390, height: 844, movil: true }, { width: 320, height: 640, lector: true, config: { letra: 'muy-grande' } }, { width: 768, height: 1024, tema: 'oscuro', hora: 20 }, { width: 844, height: 390, efectos: 'ninguno', config: { contraste: 'alto' } }, { width: 1280, height: 720, efectos: 'esenciales' }]) {
    const { p, foto, cerrar } = await abrir(o);
    await cabe(p);
    await comprobarToque(p, [`.bo-repisa:first-child ${ALLI}`]);
    // Detrás de la lista (505), y se desliza por dentro.
    assert.ok(await p.evaluate(() => { const v = document.querySelector('#bo-via'), r = v.getBoundingClientRect(); return r.top >= document.querySelector('#compras').getBoundingClientRect().bottom && v.scrollWidth > v.clientWidth; }));
    await foto(`bodega-${o.width}`);
    // Aquí no persigue a la lista: siguen los últimos meses.
    await p.evaluate(() => document.querySelector('.fr-mes[data-mes="2025-07"]').click());
    await p.waitForFunction(() => document.querySelector('.fr-mes[aria-selected="true"]').dataset.mes === '2025-07');
    assert.deepEqual(await meses(p), ['2026-12', '2026-11', '2026-10']);
    if (o.lector) assert.doesNotMatch(await p.locator('#bodega').evaluate((f) => f.outerHTML), /\b(tu|tus|tuyo|te)\b/i);
    await cerrar();
  }
  console.log('492 · La bodega: acompaña a la lista, cartel, comprobante, teclado, filtros y de 320 a 1920 px.');
} finally { s.parar(); await b.close(); }
