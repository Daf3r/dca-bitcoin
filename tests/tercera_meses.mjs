// 122 · El mes solo sustituye las fechas, los demás filtros y la cota del libro se conservan.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const browser = await chromium.launch(), srv = await servidor('anio');
try {
  for (const width of [390, 320, 430, 1440]) {
    const {p, abrir, cerrar} = await pagina(browser, srv.url, {width, lector: width === 320, tema: width === 390 ? 'oscuro' : 'claro'});
    await abrir();
    await p.click('#pestanas [data-pestana="movimientos"]');
    await p.waitForSelector('#lista .fila');
    await p.waitForTimeout(610);
    // La franja del año (475) tiene su propio sitio, aparte: título, buscador y filtros siguen midiendo lo de siempre.
    const [distancia, franja] = await p.evaluate(() => {
      const f = document.querySelector('#franja'), e = getComputedStyle(f), alto = f.hidden ? 0 : f.offsetHeight + parseFloat(e.marginTop) + parseFloat(e.marginBottom);
      return [document.querySelector('#lista li[data-clave]').getBoundingClientRect().top - document.querySelector('#t-compras').getBoundingClientRect().top - alto, alto];
    });
    console.log(width, '· del título a la primera fila', Math.round(distancia), '· la franja', franja);
    assert.ok(distancia <= (width < 1100 ? 180 : 200) && franja <= 75);
    const cabeMes = async () => {
      const caja = await p.locator('#l-mes').evaluate(el => ({
        etiqueta: el.parentElement.offsetWidth, control: el.offsetWidth,
        exceso: document.getElementById('compras').scrollWidth - document.getElementById('compras').clientWidth,
      }));
      assert.ok(caja.etiqueta >= 48 && caja.etiqueta === caja.control && caja.exceso <= 1, JSON.stringify(caja));
    };
    await cabeMes();
    const recibo = await p.innerText('#t-cantidad');
    const primera = await p.locator('#lista li[data-clave]').first().getAttribute('data-clave');
    if (await p.isVisible('#l-filtros')) await p.click('#l-filtros');
    await p.click('#l-chips [data-f="compra"]');
    await p.selectOption('#l-mes', '2026-02');
    await cabeMes();
    assert.equal(await p.inputValue('#l-desde'), '2026-02-01');
    assert.equal(await p.inputValue('#l-hasta'), '2026-02-28');
    assert.equal(await p.getAttribute('#l-chips [data-f="compra"]', 'aria-pressed'), 'true');
    assert.match(await p.innerText('#lista .mes-cab h3'), /Febrero 2026/);
    assert.equal(await p.locator('#lista .mes-cab').count(), 1);
    assert.equal(await p.innerText('#t-cantidad'), recibo);
    await p.fill('#l-buscar', 'sin-resultados-de-prueba');
    await p.selectOption('#l-mes', '2026-01');
    assert.equal(await p.inputValue('#l-buscar'), 'sin-resultados-de-prueba');
    await p.click('#l-sin-filtros');
    assert.equal(await p.inputValue('#l-mes'), '');
    await cabeMes();
    assert.equal(await p.locator('#lista li[data-clave]').first().getAttribute('data-clave'), primera);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), width);
    await cerrar();
  }
} finally { await browser.close(); srv.parar(); }
