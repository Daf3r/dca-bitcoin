// (520) El letrero de la próxima parada, en vertical y con el valle en 3D: las letras van al pie del poste, enteras, y su zona de toque no se
// cruza con la de la plaza, la del animal, la barra ni «Anotar». Se mira con el nombre más largo.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor('hoy'), b = await chromium.launch(), LARGO = 'El arco de las campanas';
try {
  for (const [width, height, letra] of [[320, 568, 'grande'], [390, 844, ''], [390, 844, 'muy-grande'], [768, 1024, 'grande']]) {
    const { p, abrir, foto, cerrar } = await pagina(b, srv.url, { width, height, hora: '10', config: { tresd: '3d', letra } });
    await p.addInitScript(sinTarjeta);
    await p.addInitScript(appSinTarjeta);
    await p.route(/\/orilla\.js/, async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replaceAll('El embarcadero', LARGO) }); });
    await abrir();
    await p.waitForSelector('html[data-tresd] #m-parada[data-al-pie]');
    await p.waitForTimeout(600);
    const m = await p.evaluate(() => {
      const c = (e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, l = document.getElementById('m-parada');
      return { nombre: l.querySelector('b').textContent, zona: c(l), letras: c(l.firstElementChild), poste: c(l.lastElementChild), otros: Object.fromEntries(['m-pueblo', 'm-fauna', 'pestanas', 'anotar'].map((k) => [k, document.getElementById(k)]).filter(([, e]) => e.offsetWidth).map(([k, e]) => [k, c(e)])) };
    });
    const caso = `${width} × ${height}, letra «${letra}»`, cruza = (a, q) => a[0] < q[2] - 1 && a[2] > q[0] + 1 && a[1] < q[3] - 1 && a[3] > q[1] + 1, dentro = (q) => q[0] >= 0 && q[2] <= width && q[1] >= 0 && q[3] <= height;
    assert.equal(m.nombre, LARGO);
    for (const [k, q] of [['El letrero', m.zona], ['La plaza', m.otros['m-pueblo']]]) assert.ok(q[2] - q[0] >= 47.5 && q[3] - q[1] >= 47.5, `${caso}: ${k} no llega a 48 px: ${q.map(Math.round)}`);
    for (const [k, q] of Object.entries(m.otros)) assert.ok(!cruza(m.zona, q), `${caso}: el letrero se cruza con ${k}: ${m.zona.map(Math.round)} y ${q.map(Math.round)}`);
    assert.ok(!cruza(m.poste, m.otros['m-pueblo']), `${caso}: el poste se cruza con la plaza`);
    assert.ok(dentro(m.letras) && dentro(m.poste), `${caso}: se sale de la pantalla: ${m.letras.map(Math.round)} · ${m.poste.map(Math.round)}`);
    assert.ok(width - m.letras[2] >= 11.5, `${caso}: el nombre queda a ${Math.round(width - m.letras[2])} px del borde`);
    // Las flechas del poste, por encima de las letras; con la letra más grande, al menos la de arriba.
    assert.ok(m.letras[1] >= m.poste[1] + (m.poste[3] - m.poste[1]) * (letra === 'muy-grande' ? 0.35 : 0.65), `${caso}: las letras tapan el poste`);
    await foto(`letrero-${width}${letra && `-${letra}`}`);
    await cerrar();
  }
  console.log('OK 520 · el letrero cabe al pie de su poste, en vertical, sin pisar nada');
} finally { srv.parar(); await b.close(); }
