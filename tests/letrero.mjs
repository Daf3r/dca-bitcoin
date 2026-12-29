// (697) El letrero del prado, con el valle en 3D: las letras caben en su tabla y su zona de toque no se cruza con la de la plaza, la del animal, la barra
// ni «Anotar». Se mira con el nombre más largo, de pie, acostado y en el monitor, donde lleva también la tabla del precio.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor('hoy'), /** @type {Record<string, typeof srv>} */ libros = { hoy: srv, anio: await servidor('anio'), ballena: await servidor('ballena') }, b = await chromium.launch(), LARGO = 'El arco de las campanas';
try {
  for (const [width, height, letra] of [[320, 568, 'grande'], [375, 553, ''], [390, 844, ''], [390, 844, 'muy-grande'], [768, 1024, 'grande'], [844, 390, ''], [1100, 700, ''], [1280, 720, 'muy-grande'], [1366, 768, 'grande'], [1920, 925, '']]) {
    const { p, abrir, foto, cerrar } = await pagina(b, srv.url, { width, height, hora: '10', config: { tresd: '3d', letra } });
    await p.addInitScript(sinTarjeta);
    await p.addInitScript(appSinTarjeta);
    await p.route(/\/orilla\.js/, async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replaceAll('El embarcadero', LARGO) }); });
    await abrir();
    await p.waitForFunction(() => document.querySelector('html[data-tresd] #m-parada')?.style.width && document.fonts.status === 'loaded');
    await p.waitForTimeout(600);
    const m = await p.evaluate(() => {
      const c = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, l = document.getElementById('m-parada'), z = document.getElementById('cotizacion'), t = document.createRange();
      const letras = [...l.querySelectorAll('b, small')].map((n) => { t.selectNodeContents(n); return c(t); });
      return { nombre: l.querySelector('b').textContent, tabla: c(l), toque: Number.parseFloat(getComputedStyle(l, '::before').height), letras, precio: z.hasAttribute('data-tabla') ? c(z) : null, cifra: [...z.querySelectorAll('.cot-moneda, .cot-v')].map(c),
        otros: Object.fromEntries(['m-pueblo', 'm-fauna', 'm-agua', 'pestanas', 'anotar'].map((k) => [k, document.getElementById(k)]).filter(([, e]) => e.offsetWidth && getComputedStyle(e).visibility === 'visible').map(([k, e]) => [k, c(e)])) };
    });
    const caso = `${width} × ${height}, letra «${letra}»`, cruza = (a, q) => a[0] < q[2] - 1 && a[2] > q[0] + 1 && a[1] < q[3] - 1 && a[3] > q[1] + 1, R = (q) => q.map(Math.round);
    assert.equal(m.nombre, LARGO);
    assert.ok(m.toque >= 48, `${caso}: el letrero no llega a 48 px: ${m.toque}`);
    if (m.otros['m-pueblo']) assert.ok(m.otros['m-pueblo'][2] - m.otros['m-pueblo'][0] >= 47.5 && m.otros['m-pueblo'][3] - m.otros['m-pueblo'][1] >= 47.5, `${caso}: la plaza no llega a 48 px: ${R(m.otros['m-pueblo'])}`);
    assert.equal(Boolean(m.precio), width >= 1260, `${caso}: la tabla del precio, solo donde cabe al lado de la barra`);
    for (const t of [m.tabla, m.precio].filter(Boolean)) {
      // «Anotar» es redondo en el teléfono: la esquina de la tabla puede entrar en la suya sin tocarlo.
      for (const [k, q] of Object.entries(m.otros)) assert.ok(k === 'anotar' && width < 700 ? Math.hypot(Math.max(0, t[0] - (q[0] + q[2]) / 2), Math.max(0, (q[1] + (q[2] - q[0]) / 2) - t[3])) > (q[2] - q[0]) / 2 : !cruza(t, q), `${caso}: el letrero se cruza con ${k}: ${R(t)} y ${R(q)}`);
      assert.ok(t[0] >= 4 && t[2] <= width - 4 && t[1] >= 0 && t[3] <= height, `${caso}: se sale de la pantalla: ${R(t)}`);
    }
    for (const q of m.letras) assert.ok(q[0] >= m.tabla[0] + 4 && q[2] <= m.tabla[2] - 4 && q[1] >= m.tabla[1] - 1 && q[3] <= m.tabla[3] + 1, `${caso}: las letras se salen de la tabla: ${R(q)} en ${R(m.tabla)}`);
    for (const q of m.precio ? m.cifra : []) assert.ok(q[0] >= m.precio[0] + 4 && q[2] <= m.precio[2] - 4 && q[1] >= m.precio[1] && q[3] <= m.precio[3], `${caso}: el precio se sale de su tabla: ${R(q)} en ${R(m.precio)}`);
    await foto(`letrero-${width}${letra && `-${letra}`}`);
    await cerrar();
  }
  // ── En el dibujo, el letrero tampoco tapa la laguna ni lo que se toca de un campamento, y el tabulador va de arriba abajo. Con cada pantalla, también la letra un poco más ancha: no mide igual en todos los aparatos. ──
  for (const [width, height, pestanas, letra, libro = 'hoy'] of /** @type {[number, number, string, string, string?][]} */ ([[320, 568, '', ''], [320, 568, 'todo', ''], [320, 685, '', 'muy-grande'], [360, 640, '', ''], [390, 664, 'todo', ''], [390, 844, '', ''], [390, 844, 'todo', 'grande'], [430, 932, '', ''], [667, 375, '', ''], [844, 390, 'todo', ''], [768, 1024, '', ''], [960, 730, '', ''], [1024, 768, '', ''],
    [320, 568, 'todo', '', 'ballena'], [390, 664, 'todo', '', 'ballena'], [667, 375, '', 'muy-grande', 'ballena'], [320, 568, '', 'muy-grande', 'ballena'], [320, 640, '', 'muy-grande', 'anio'], [320, 640, 'todo', 'muy-grande', 'anio'], [320, 568, '', 'muy-grande', 'anio']])) {
    const { p, abrir, foto, cerrar } = await pagina(b, libros[libro].url, { width, height, hora: '10', config: { letra, ...(pestanas ? { pestanas } : {}) } });
    await abrir('/?motor=svg');
    for (const ancha of [false, true]) {
      if (ancha) await p.evaluate(() => { const h = new CSSStyleSheet(); h.replaceSync('#m-parada :is(b, small) { letter-spacing: .2px; }'); document.adoptedStyleSheets = [...document.adoptedStyleSheets, h]; });
      await p.setViewportSize({ width, height: height + (ancha ? 2 : 0) }); // se vuelve a colocar
      await p.waitForFunction(() => { const w = /** @type {any} */ (window), t = document.getElementById('m-parada')?.getBoundingClientRect(), c = JSON.stringify(t); if (c !== w.__c) { w.__c = c; w.__d = performance.now(); } return t?.width && document.fonts.status === 'loaded' && performance.now() - w.__d > 500; });
      const caso = `dibujo, ${libro}, ${width} × ${height} ${pestanas} ${letra}${ancha ? ', letra más ancha' : ''}`, m = await p.evaluate(() => {
        const c = (/** @type {Element} */ e) => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }, l = /** @type {Element} */ (document.getElementById('m-parada')), a = /** @type {Element} */ (document.getElementById('m-agua')), [x0, y0, x1, y1] = c(a);
        return { tabla: c(l), agua: c(a), toca: document.elementFromPoint((x0 + x1) / 2, (y0 + y1) / 2)?.id, antes: Boolean(a.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING), banderas: [...document.querySelectorAll('.m-bandera, .cima, .saldo, #m-etiquetas text, #m-osos:not([visibility=hidden]) .oso, #m-yo .oso-tu')].map(c).filter((q) => q[2] > q[0]), otros: ['m-pueblo', 'm-fauna'].map((k) => c(/** @type {Element} */ (document.getElementById(k)))) };
      }), t = m.tabla, cruza = (/** @type {number[]} */ q) => t[0] < q[2] - 1 && t[2] > q[0] + 1 && t[1] < q[3] - 1 && t[3] > q[1] + 1;
      assert.ok(t[0] >= 4 && t[2] <= width - 4, `${caso}: se sale de la pantalla: ${t.map(Math.round)}`);
      if (pestanas === 'todo' && libro === 'anio') {
        // (786) El botón puede aparecer después del primer dibujo. Comprobar
        // receptores reales a ambos lados de los 56 px, con y sin letra ancha.
        await p.waitForSelector('#anotar:visible');
        const reciben = await p.evaluate(() => ['m-agua', 'm-parada', 'anotar'].map(id => {
          const e = /** @type {HTMLElement} */ (document.getElementById(id)), r = e.getBoundingClientRect();
          const alto = id === 'm-parada' ? 56 : r.height;
          return [-1, 1].every(d => e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2 + d * (alto / 2 - 1))));
        }));
        assert.deepEqual(reciben, [true, true, true], caso + ' una zona de toque intercepta a la otra');
      }
      assert.equal(m.toca, 'm-agua', `${caso}: el centro de la laguna no se puede tocar`);
      assert.ok(!cruza(m.agua), `${caso}: el letrero pisa la laguna: ${t.map(Math.round)} y ${m.agua.map(Math.round)}`);
      for (const q of m.banderas) assert.ok(!cruza(q), `${caso}: el letrero pisa una bandera, un rótulo, a un oso o el saldo: ${t.map(Math.round)} y ${q.map(Math.round)}`);
      for (const q of m.otros) assert.ok(!cruza(q), `${caso}: el letrero se cruza con la plaza o el animal: ${t.map(Math.round)} y ${q.map(Math.round)}`);
      assert.equal(m.antes, m.agua[1] <= t[1], `${caso}: el tabulador no va de arriba abajo`);
    }
    await foto(`letrero-dibujo-${libro}-${width}x${height}${pestanas}${letra}`);
    await cerrar();
  }
  console.log('OK 697 · las letras caben en su tabla y el letrero no se cruza con nada');
} finally { for (const s of Object.values(libros)) s.parar(); await b.close(); }
