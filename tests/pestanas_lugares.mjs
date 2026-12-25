// (563) Las pestañas son lugares. Con el valle en 3D, al ir a una pestaña asoma arriba una franja de la escena y la cámara vuela al sitio de esa
// pestaña; el contenido empieza justo debajo y sale en el acto. Sin 3D, con menos efectos, en «Todo junto» o en una pantalla muy baja, nada cambia.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor('anio'), b = await chromium.launch();
/** Dónde quedó todo: la franja que asoma entre la mini-cabecera y el contenido, y de qué pestaña es. */
const mira = (p) => p.evaluate(() => {
  const r = (s) => document.querySelector(s).getBoundingClientRect(), cab = r('#minicab').height;
  return { y: Math.round(scrollY), franja: document.documentElement.dataset.franja ?? '', asoma: Math.round(r('#principal').top - cab), lienzo: Math.round(r('.escena > .valle-3d').bottom - r('#principal').top), pestana: document.querySelector('#principal').dataset.pestana ?? 'resumen' };
});
/** Cambia de pestaña y espera a que la página pare. */
async function ve(p, cual) {
  await p.evaluate((c) => document.querySelector(`#pestanas [data-pestana="${c}"]`).click(), cual);
  // Doce cuadros seguidos sin moverse: con la página ocupada, por tiempo se daba por quieta a medio camino.
  await p.evaluate(() => new Promise((f) => { let y = -1, n = 0; const mira = () => { n = scrollY === y ? n + 1 : 0; y = scrollY; if (n > 12) f(0); else requestAnimationFrame(mira); }; setTimeout(mira, 120); }));
}
async function abre(op) {
  const q = await pagina(b, srv.url, { dia: '2026-12-12', hora: '10', ...op, config: { tresd: '3d', ...op.config } });
  await q.p.addInitScript(sinTarjeta);
  await q.p.addInitScript(appSinTarjeta);
  await q.abrir();
  if (!op.sin3d) await q.p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  return q;
}
try {
  for (const [width, height, alto] of [[390, 844, 143], [1440, 900, 153], [1920, 1080, 184]]) {
    const { p, cerrar } = await abre({ width, height });
    assert.equal((await mira(p)).franja, '', 'Al abrir se ve la portada, no una franja');
    let y = 0;
    for (const cual of ['graficos', 'historia', 'movimientos', 'graficos', 'resumen']) {
      await ve(p, cual);
      const m = await mira(p);
      assert.equal(m.pestana, cual);
      assert.equal(m.franja, cual, `${width}: la cámara va a la franja de ${cual}`);
      assert(Math.abs(m.asoma - alto) <= 2, `${width}: en ${cual} asoman ${m.asoma} px, y no ${alto}`);
      assert(Math.abs(m.lienzo) <= 2, `${width}: entre la escena y el contenido quedan ${m.lienzo} px`);
      // Todas empiezan a la misma altura: al pasar de una a otra la página no se mueve.
      if (y) assert.equal(m.y, y, `${width}: al pasar a ${cual} la página salta`);
      y = m.y;
    }
    // Al leer más abajo la escena sale de la pantalla; al ir a otra pestaña y regresar, se sigue donde se iba.
    if (width < 500) {
      await ve(p, 'movimientos');
      await p.evaluate(() => scrollBy({ top: 700, behavior: 'instant' }));
      const leia = await p.evaluate(() => scrollY);
      await ve(p, 'historia');
      await ve(p, 'movimientos');
      assert(Math.abs((await p.evaluate(() => scrollY)) - leia) <= 3, 'Se perdió por dónde se iba leyendo');
    }
    // Con el teclado se llega a los botones de la portada: la página sube a donde se ven.
    await ve(p, 'graficos');
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await p.waitForFunction(() => !document.documentElement.dataset.franja);
    await ve(p, 'historia');
    assert.equal((await mira(p)).franja, 'historia');
    await p.evaluate(() => document.querySelector('#m-pueblo').focus({ preventScroll: true }));
    await p.waitForFunction(() => scrollY === 0 && !document.documentElement.dataset.franja);
    await cerrar();
  }
  // Quien no quiere el viaje no lo ve, y en una pantalla muy baja hace falta todo el alto para leer.
  for (const [porque, op] of Object.entries({
    'con «Esenciales»': { efectos: 'esenciales', sin3d: true }, 'sin efectos': { efectos: 'ninguno', sin3d: true }, 'sin 3D': { config: { tresd: '2d' }, sin3d: true },
    'en «Todo junto»': { config: { pestanas: 'todo' } }, 'con el teléfono acostado': { width: 844, height: 390, movil: true },
  })) {
    const { p, cerrar } = await abre({ width: 390, height: 844, ...op });
    if (porque !== 'en «Todo junto»') {
      await ve(p, 'graficos');
      const q = await p.evaluate(() => Math.round(document.querySelector('#principal').getBoundingClientRect().top - document.querySelector('#minicab').offsetHeight));
      assert(q <= 40, `${porque}, el contenido empieza bajo la mini-cabecera (${q})`);
    } else await p.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }));
    await p.waitForTimeout(300);
    assert.equal(await p.evaluate(() => document.documentElement.dataset.franja ?? ''), '', `${porque} no hay franja`);
    await cerrar();
  }
  console.log('OK 563 · las pestañas son lugares: cada una con el suyo, todas a la misma altura, y sin franja para quien no la quiere');
} finally { srv.parar(); await b.close(); }
