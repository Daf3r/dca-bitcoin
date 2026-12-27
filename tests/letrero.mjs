// (697) El letrero del prado, con el valle en 3D: las letras caben en su tabla y su zona de toque no se cruza con la de la plaza, la del animal, la barra
// ni «Anotar». Se mira con el nombre más largo, de pie, acostado y en el monitor, donde lleva también la tabla del precio.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor('hoy'), b = await chromium.launch(), LARGO = 'El arco de las campanas';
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
        otros: Object.fromEntries(['m-pueblo', 'm-fauna', 'pestanas', 'anotar'].map((k) => [k, document.getElementById(k)]).filter(([, e]) => e.offsetWidth && getComputedStyle(e).visibility === 'visible').map(([k, e]) => [k, c(e)])) };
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
  console.log('OK 697 · las letras caben en su tabla y el letrero no se cruza con nada');
} finally { srv.parar(); await b.close(); }
