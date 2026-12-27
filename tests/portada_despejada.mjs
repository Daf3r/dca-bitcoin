// (695) La portada, despejada: arriba van el saldo y lo que vale, y lo demás está en su sitio (el letrero, la ventana del precio, Movimientos). Las alturas de las
// banderas salen al señalarlas. Y dos cosas que fallaban: el saldo pisado al girar con la orilla abierta, y las banderas que otro botón tapaba en la foto del reino.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const b = await chromium.launch(), abiertos = /** @type {any[]} */ ([]);
const libro = async (/** @type {string} */ que, mundo = '') => { if (mundo) process.env.MUNDO = mundo; const s = await servidor(que); delete process.env.MUNDO; abiertos.push(s); return s.url; };
/** Lo que se lee en la cabecera, sin lo que solo oye el lector de pantalla. */
const arriba = (/** @type {import('playwright').Page} */ p) => p.evaluate(() => ['.escena > .cima', '.escena > .saldo'].map((s) => {
  const e = /** @type {HTMLElement} */ (/** @type {Element} */ (document.querySelector(s)).cloneNode(true));
  for (const n of e.querySelectorAll('[hidden], [aria-hidden="true"], #s-saldo-ayuda, #precio-abrir, .cuenta-btn .sr, #tv-fija, #tv-turno, .c-c')) n.remove();
  return (e.textContent ?? '').replace(/\s+/g, ' ').trim();
}).join(' · '));
const caja = (/** @type {import('playwright').Page} */ p, /** @type {string} */ s) => p.evaluate((s) => { const r = /** @type {Element} */ (document.querySelector(s)).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, s);

try {
  // ── Arriba, el saldo, lo que vale y el precio; nada dicho dos veces, y nada se pisa ──
  const url = await libro('anio');
  for (const [width, height, lector] of /** @type {[number, number, boolean][]} */ ([[1920, 925, false], [1440, 800, true], [390, 844, false], [844, 390, false], [320, 640, true]])) {
    const q = await pagina(b, url, { width, height, lector, hora: 12, dia: '2026-12-12' }), donde = `${width}×${height}`;
    // El cierre de ayer, del ayer de verdad: la app lo compara con `Date.now()`.
    const ayer = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    await q.p.route('**/api/historico*', async (r) => { const de = await r.fetch(), j = await de.json(); await r.fulfill({ response: de, json: { ...j, precios: [...j.precios.filter((/** @type {any[]} */ [f]) => f < ayer), [ayer, 80000]] } }); });
    await q.abrir();
    const t = await arriba(q.p);
    assert.match(t, /Libro ?DCA/);
    assert.match(t, /valen \$[\d,.]+ −\$[\d,.]+ \(−[\d.]+%\)$/, `${donde}: termina en lo que vale (${t})`);
    assert.doesNotMatch(t, /faltan?\b|racha|promedio|compras|realizaste|vs ayer|Coinbase|Buen[oa]s/i, `${donde}: y nada más (${t})`);
    if (lector) assert.match(t, /Saldo del libro ?lo anota \S+/, `${donde}: a quien mira se le dice quién lo anota`);
    else assert.doesNotMatch(t, /lo anota/);
    const [cima, saldo, valor, precio] = await Promise.all(['.cima-izq', '#s-saldo-v', '#s-valor', '#cotizacion'].map((s) => caja(q.p, s)));
    assert.ok(cima[2] <= precio[0] && precio[2] <= width && saldo[1] >= cima[3] - 12 && valor[1] >= saldo[3], `${donde}: cada cosa en su sitio ${JSON.stringify([cima, saldo, valor, precio])}`);
    // El precio se abre a la primera, y ahí están de quién es, hace cuánto y cuánto cambió desde ayer.
    const boton = await caja(q.p, '#precio-abrir');
    assert.ok(boton[2] - boton[0] >= 48 && boton[3] - boton[1] >= 48, `${donde}: el precio se toca`);
    if (width === 390 || width === 1920) {
      await q.p.click('#precio-abrir');
      await q.p.locator('#d-precio[open]').waitFor();
      assert.match(await q.p.innerText('#dpr-fuente'), /Coinbase/);
      await q.p.locator('#dpr-ayer:not([hidden])').waitFor();
      assert.match(await q.p.innerText('#dpr-ayer'), /^−\d+\.\d% desde ayer$/, 'y el cambio desde ayer');
      await q.p.keyboard.press('Escape');
      // El total de compras, junto al título de Movimientos.
      await q.p.click('#pestanas [data-pestana="movimientos"]');
      assert.equal(await q.p.innerText('#l-cuantas'), '52 compras');
    }
    await q.cerrar();
  }

  // ── El saludo sale solo el día que dice algo ──
  {
    const q = await pagina(b, url, { width: 1440, height: 800, hora: 10, dia: '2026-12-12' });
    await q.p.route('**/api/yo', async (r) => { const de = await r.fetch(); await r.fulfill({ response: de, json: { ...await de.json(), cumple: '12-12' } }); });
    await q.abrir();
    await q.p.waitForFunction(() => /** @type {HTMLElement} */ (document.getElementById('saludo')).innerText === 'Feliz cumpleaños, Daf3r');
    await q.cerrar();
  }

  // ── Las alturas: a la vista, «Tú» y la meta; las demás, al pasar por una bandera, llegar con el teclado o tocarla. Dibujado y en la foto del reino ──
  const reino = await libro('anio', 'reino');
  for (const [donde, base, ruta] of [['el valle dibujado', url, '/?motor=svg'], ['la foto del reino', reino, '/']]) {
    const q = await pagina(b, base, { width: 1440, height: 800, hora: 12, dia: '2026-12-12' });
    // Mientras «Tú» sube, su rótulo va con él: ni se apaga ni cambia de lado.
    await q.p.addInitScript(() => {
      let antes = ''; const w = /** @type {any} */ (window); w.rotuloTu = [];
      const mira = () => {
        const t = /** @type {any} */ (document.querySelector('.v3-tu')), va = t ? `${Number(getComputedStyle(t).opacity) > 0.98 && !t.hidden ? 'se ve' : 'se apaga'} (${t.lado})` : antes;
        if (va !== antes) w.rotuloTu.push(va);
        antes = va;
        requestAnimationFrame(mira);
      };
      requestAnimationFrame(mira);
    });
    await q.abrir(ruta);
    const alturas = () => q.p.evaluate(() => [...document.querySelectorAll('.v3-rotulos > b, #m-etiquetas > .campo-txt, #m-etiquetas > .yo-txt')].filter((n) => n.getBoundingClientRect().width && getComputedStyle(n).visibility === 'visible' && Number(getComputedStyle(n).opacity) > 0.98).map((n) => (n.textContent ?? '').replace(' sats', '')).sort().join(' '));
    const espera = async (/** @type {RegExp} */ que, /** @type {string} */ cuando) => { let ve = await alturas(); for (let i = 0; i < 60 && !que.test(ve); i++) { await q.p.waitForTimeout(50); ve = await alturas(); } assert.match(ve, que, `${donde}: ${cuando}`); };
    await q.p.mouse.move(5, 5);
    await espera(/^10M Tú$/, 'quieto, solo la meta y «Tú»');
    if (ruta === '/') {
      await q.p.waitForFunction(() => { const w = /** @type {any} */ (window), t = /** @type {HTMLElement} */ (document.querySelector('.ff-yo')).style.transform; if (t !== w.__t) { w.__t = t; w.__d = performance.now(); } return performance.now() - w.__d > 500; });
      const rotulo = await q.p.evaluate(() => /** @type {any} */ (window).rotuloTu);
      assert.equal(rotulo.length, 1, `el rótulo de «Tú» parpadea al subir: ${rotulo.join(', ')}`);
    }
    const bandera = q.p.locator('.m-bandera[data-m="100000"]');
    await bandera.hover();
    await espera(/100k.*10M.*1M.*Tú/, 'al pasar por encima, todas');
    await q.p.mouse.move(5, 5);
    await espera(/^10M Tú$/, 'al irse, se van');
    await bandera.focus();
    await q.p.keyboard.press('Shift+Tab');
    await q.p.keyboard.press('Tab');
    await espera(/100k.*10M/, 'con el teclado, también');
    await q.p.keyboard.press('Enter');
    await q.p.locator('#m-tarjeta:not([hidden])').waitFor();
    await espera(/100k.*10M/, 'y con su ficha abierta');
    await q.cerrar();
  }

  // ── En la foto del reino, cada bandera recibe su toque, y «Tú» queda dentro: con saldos chicos y enormes, también en una ventana cuadrada ──
  for (const que of ['hoy', 'anio', 'ballena', 'milbtc']) {
    const suyo = que === 'anio' ? reino : await libro(que, 'reino'), q = await pagina(b, suyo, { width: 320, height: 640, hora: 12, dia: '2026-12-12' });
    await q.abrir('/');
    await q.p.waitForSelector('html[data-fija] .ff-yo > *', { state: 'attached' });
    for (const [width, height] of [[320, 640], [390, 844], [1023, 1024], [1024, 1024], [1090, 1024], [1024, 768], [900, 800], [1100, 1000]]) {
      await q.p.setViewportSize({ width, height });
      await q.p.waitForFunction((w) => /** @type {HTMLElement} */ (document.getElementById('montana')).clientWidth === w, width);
      await q.p.waitForTimeout(350);
      const mal = await q.p.evaluate(() => {
        const fallos = [...document.querySelectorAll('.m-bandera')].filter((n) => { const r = n.getBoundingClientRect(); return r.width && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) !== n; }).map((n) => `la bandera ${/** @type {HTMLElement} */ (n).dataset.m}`);
        const tu = /** @type {Element} */ (document.querySelector('.ff-yo > *')).getBoundingClientRect();
        if (tu.left < 0 || tu.right > innerWidth || tu.top < 0 || tu.bottom > innerHeight) fallos.push('«Tú»');
        return fallos;
      });
      assert.deepEqual(mal, [], `${que} a ${width}×${height}: ${mal} queda tapado o fuera`);
    }
    await q.cerrar();
  }

  // ── Se gira el teléfono con la orilla abierta: el saldo entero, y las fotos del lugar a su lado, sin tocarlo ──
  const grande = await libro('milbtc');
  for (const [mundo, base] of [['valle', grande], ['reino', await libro('milbtc', 'reino')]]) {
    const q = await pagina(b, base, { width: 390, height: 844, movil: true, lector: true, hora: 12, dia: '2026-12-12' });
    await q.abrir();
    await q.p.tap('#m-parada');
    await q.p.locator('#d-orilla[open]').waitFor();
    for (const [width, height] of [[844, 390], [390, 844]]) {
      await q.p.setViewportSize({ width, height });
      await q.p.waitForTimeout(900);
      const [s, foto] = [await caja(q.p, '#s-saldo-v'), await caja(q.p, '.or-foto')], tapan = await q.p.evaluate(() => {
        const s = /** @type {Element} */ (document.getElementById('s-saldo-v')).getBoundingClientRect();
        return [...document.querySelectorAll('.escena > .saldo > *, .escena > .cima *')].filter((n) => !n.contains(document.getElementById('s-saldo-v')) && n.id !== 's-saldo-v' && getComputedStyle(n).visibility === 'visible' && n.checkVisibility()).filter((n) => { const r = n.getBoundingClientRect(); return r.width && r.left < s.right - 1 && r.right > s.left + 1 && r.top < s.bottom - 6 && r.bottom > s.top + 6; }).map((n) => n.id || n.className);
      });
      assert.deepEqual(tapan, [], `${mundo} a ${width}×${height} con la orilla abierta: nada encima del saldo`);
      assert.ok(s[1] >= 0 && s[2] <= width && (foto[1] >= s[3] || foto[0] >= s[2]), `${mundo} a ${width}×${height}: el saldo y la foto no se tocan ${JSON.stringify([s, foto])}`);
    }
    await q.cerrar();
  }
  console.log('OK · La portada, despejada');
} finally { await b.close(); for (const s of abiertos) s.parar(); }
