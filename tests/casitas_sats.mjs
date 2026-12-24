// Campamento 505 · «Dónde están tus sats»: la casita con su cofre, la tienda del exchange y el cartero que lleva los traslados.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { pagina, servidor } from './segunda_base.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const s = await servidor('anio'), b = await chromium.launch();
const abrir = async (o = {}) => { const x = await pagina(b, s.url, { width: 1440, height: 900, efectos: 'todos', ...o, config: { pestanas: 'separadas', pestana: 'movimientos', ...o.config } }); await x.abrir(); return x; };
const cartero = (p) => p.evaluate(() => { const c = document.querySelector('#ub-correo'), q = c.getBoundingClientRect(), f = c.parentElement.getBoundingClientRect(); return { en: c.dataset.en, viaja: c.hasAttribute('data-viaja'), sitio: (q.left + q.width / 2 - f.left) / f.width }; });
const anota = async (p, sats, sentido) => {
  await p.click('#ub-anotar');
  if (sentido) await p.click(`#h-sentido [data-sentido="${sentido}"]`);
  await p.fill('#h-sats', String(sats));
  await p.click('#guardar');
  await p.waitForFunction(() => !document.querySelector('#hoja').open);
};
try {
  {
    // Sin traslados no hay casitas: un renglón.
    const { p, errores, cerrar } = await abrir();
    assert.ok(await p.isHidden('#ub-casitas') && await p.isVisible('#ub-pista'));
    // El primero sale de la tienda hacia la casita, y al llegar se queda quieto a su lado.
    await anota(p, 500000);
    await p.waitForFunction(() => document.querySelector('#ub-correo').hasAttribute('data-viaja'));
    assert.equal((await cartero(p)).en, 'casa');
    await p.waitForFunction(() => !document.querySelector('#ub-correo').hasAttribute('data-viaja'));
    const casa = await cartero(p);
    // Y los que vuelven, hacia la tienda.
    await anota(p, 100000, 'a_exchange');
    await p.waitForFunction(() => { const c = document.querySelector('#ub-correo'); return c.dataset.en === 'tienda' && c.hasAttribute('data-viaja'); });
    await p.waitForFunction(() => !document.querySelector('#ub-correo').hasAttribute('data-viaja'));
    const tienda = await cartero(p);
    assert.ok(casa.sitio < 0.5 && tienda.sitio > casa.sitio + 0.05, `cada uno en su sitio: ${casa.sitio} y ${tienda.sitio}`);
    assert.match(await p.getAttribute('#ub-casitas', 'aria-label'), /de tus sats en tu wallet y \d+% en el exchange/);
    assert.match(await p.innerText('#ub-w'), /400,000 sats · \d+%/);
    // Al volver a abrir no repite el viaje: descansa donde lo dejó.
    await p.reload(); await p.waitForSelector('#ub-casitas:visible'); await p.waitForTimeout(800);
    assert.deepEqual([(await cartero(p)).en, (await cartero(p)).viaja], ['tienda', false]);
    assert.deepEqual(errores ?? [], []);
    await cerrar?.();
  }
  // En todos los anchos: la tarjeta cabe, las barras miden lo que dicen y el cartero pisa dentro de la foto.
  for (const o of [{ width: 320, height: 640, config: { letra: 'muy-grande' } }, { width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 844, height: 390 }, { width: 1100, height: 800 }, { width: 1920, height: 1080 }, { width: 2560, height: 1440 }]) {
    const { p, cerrar } = await abrir({ ...o, efectos: 'ninguno' });
    await p.waitForSelector('#ub-casitas:visible');
    const m = await p.evaluate(() => {
      const f = document.querySelector('#ub-casitas').getBoundingClientRect(), c = document.querySelector('#ub-correo').getBoundingClientRect(), t = document.querySelector('#ubicacion').getBoundingClientRect(), l = document.querySelector('#compras').getBoundingClientRect(), bo = document.querySelector('#bodega').getBoundingClientRect();
      const filas = [...document.querySelectorAll('.ub-lista > div')].map((d) => Math.abs(parseFloat(getComputedStyle(d, '::after').width) / d.clientWidth * 100 - Number(/(\d+)%/.exec(d.innerText)[1])));
      return { dentro: c.left >= f.left && c.right <= f.right && c.top >= f.top && c.bottom <= f.bottom + 1, filas, cabe: t.right <= innerWidth && document.documentElement.scrollWidth <= innerWidth, alto: f.height, orden: l.right <= t.left || t.right <= l.left || (l.bottom <= t.top && t.bottom <= bo.top) };
    });
    assert.ok(m.dentro && m.cabe && m.orden && m.alto > 120 && m.alto < 480 && m.filas.length === 2 && m.filas.every((d) => d < 2), `${o.width}: ${JSON.stringify(m)}`);
    await cerrar?.();
  }
  {
    // Con «Ninguno» no hay viaje; quien solo mira ve las casitas, sin el botón.
    const { p, cerrar } = await abrir({ efectos: 'ninguno' });
    await anota(p, 50000); await p.waitForTimeout(900);
    assert.deepEqual([(await cartero(p)).en, (await cartero(p)).viaja], ['casa', false]);
    await cerrar?.();
    const l = await abrir({ lector: true });
    await l.p.waitForSelector('#ub-casitas:visible');
    assert.ok(await l.p.isHidden('#ub-anotar'));
    assert.doesNotMatch(await l.p.getAttribute('#ub-casitas', 'aria-label'), /\btus?\b/);
    await l.cerrar?.();
  }
  console.log('OK · casitas de los sats');
} finally { await b.close(); s.parar(); }
