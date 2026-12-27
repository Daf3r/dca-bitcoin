// (606) Pesca en la laguna: las reglas del minuto, el pescador que las sigue en su muelle, el cartel de la laguna y lo que queda en el cuaderno.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { DURA, FASES, IDS, partida, PIEZAS, quePica } from '../app/static/pesca.js';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const azar = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
/** Juega un minuto entero jalando a los `tarda` segundos de que se hunda la boya. */
function juega(tarda, semilla, mas = {}) {
  const pasos = [], j = partida({ azar: azar(semilla), alCambiar: (f) => pasos.push(f), ...mas });
  let s = 0;
  for (; s < 200 && j.fase !== 'fin'; s += 1 / 60) { if (j.fase === 'lista') j.toca(); if (j.fase === 'muerde' && j.u >= tarda) j.toca(); j.pasa(1 / 60); }
  return { j, pasos, s };
}
// Jalando a tiempo salen varios y se acaba al minuto; dormido no sale ninguno; adelantarse lo espanta.
for (let i = 1; i <= 60; i++) {
  const { j, s } = juega(0.7, i * 911);
  assert(j.saco.length >= 4 && j.saco.length <= 11, `Salieron ${j.saco.length}`);
  assert(s >= DURA - 0.1 && s < DURA + FASES.sale + FASES.muerde + 1, `Duró ${s}`);
  assert.equal(new Set(j.nuevas).size, j.nuevas.length);
}
assert.equal(juega(9, 77).j.saco.length, 0);
{
  const j = partida({ azar: azar(5) });
  assert(j.toca());
  assert(!j.toca(), 'Mientras el hilo va en el aire, tocar no hace nada');
  j.pasa(1.01);
  assert.equal(j.fase, 'espera');
  j.toca();
  assert.deepEqual([j.fase, j.saco.length], ['vacio', 0]);
}
// La segunda bota no sale antes que la primera; el bagre prefiere la tarde; todo puede salir.
const van = (h, tiene, n = 6000) => { const r = azar(42), c = {}; for (let i = 0; i < n; i++) { const id = quePica(r, h, tiene); c[id] = (c[id] ?? 0) + 1; } return c; };
const dia = van(11, () => false), tarde = van(18, () => false), con = van(11, (id) => id === 'bota');
assert(!dia.otrabota && con.otrabota > 100);
assert(tarde.bagre > dia.bagre * 3, `De día ${dia.bagre}, de tarde ${tarde.bagre}`);
assert.deepEqual(Object.keys({ ...dia, ...con }).sort(), [...IDS].sort());
assert.equal(new Set(IDS.map((id) => PIEZAS[id].pista)).size, IDS.length);

const srv = await servidor('hoy'), b = await chromium.launch();
try {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 390, height: 844, dia: '2026-12-12', hora: '10', config: { tresd: '3d' } });
  await p.addInitScript(sinTarjeta);
  await p.addInitScript(appSinTarjeta);
  await abrir();
  // El pescador, cuadro a cuadro durante un minuto: las manos no dan saltos, no se mete en la caña y al acabar todo vuelve a su sitio.
  const m = await p.evaluate(async () => {
    const V = await import('/valle-3d.js'), P = await import('/pesca.js'), lienzo = document.createElement('canvas'), dt = 1 / 60;
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [300, 200], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia: {} });
    let t = 5, n = 7;
    const azar = () => { n = (n * 16807) % 2147483647; return n / 2147483647; }, r = { libre: v.muelle, sin: v.toca(1, 1) === 'La pesca' };
    v.cuadro({ t, dt });
    const llamadas = () => { v.cuadro({ t, dt }); return v.info.calls; };
    v.ve('laguna', 0);
    const j = P.partida({ azar });
    v.pesca(j);
    r.toca = v.toca(1, 1);
    r.lanza = j.fase;
    r.vista = v.vista;
    for (let c = 0; c < 60 * 75 && j.fase !== 'fin'; c++) {
      if (j.fase === 'lista') j.toca();
      if (j.fase === 'muerde' && j.u > 0.6) j.toca();
      t += dt;
      v.cuadro({ t, dt, ver: false });
    }
    r.saco = j.saco.length;
    r.fin = j.fase;
    r.llamadas = llamadas();
    // Si a media partida empieza a llover, saca su paraguas y la partida se acaba sola.
    const otra = P.partida({ azar });
    v.pesca(otra);
    for (let c = 0; c < 60; c++) { t += dt; v.cuadro({ t, dt, ver: false }); }
    r.otra = v.muelle;
    v.pesca(null);
    for (let c = 0; c < 90; c++) { t += dt; v.cuadro({ t, dt, ver: false }); }
    r.vuelve = v.vista;
    v.ponDia({ turno: 'tp-lluvia' });
    t += 1;
    v.cuadro({ t, dt });
    r.lloviendo = v.muelle;
    v.destruye();
    return r;
  });
  assert.deepEqual({ ...m, saco: m.saco > 3, llamadas: m.llamadas < 320 }, { libre: true, sin: false, toca: 'La pesca', lanza: 'lanza', vista: 'pesca', saco: true, fin: 'fin', llamadas: true, otra: true, vuelve: 'laguna', lloviendo: false });

  // (711) Con el movimiento reducido el valle solo pinta los cuadros que se le piden: la partida corre igual, y al dejarla no se queda pintando.
  await p.emulateMedia({ reducedMotion: 'reduce' });
  const q = await p.evaluate(async () => {
    const V = await import('/valle-3d.js'), P = await import('/pesca.js'), lienzo = document.createElement('canvas'), pasos = [];
    let cuadros = 0;
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [300, 200], hora: 'dia', vista: 'laguna', t: 0, dia: {}, alPintar: () => { cuadros++; } });
    const espera = (si) => new Promise((ya) => { const t0 = performance.now(), mira = () => (si() || performance.now() - t0 > 12000 ? ya(si()) : setTimeout(mira, 30)); mira(); });
    const quieto = () => new Promise((ya) => { const de = cuadros; setTimeout(() => ya(cuadros - de), 600); });
    await espera(() => cuadros > 2);
    const j = P.partida({ azar: () => 0.5, alCambiar: (f) => pasos.push(f) });
    v.pesca(j);
    j.toca();
    const pica = await espera(() => j.fase === 'muerde');
    j.toca();
    const sale = await espera(() => j.fase === 'lista');
    j.acaba();
    v.pesca(null);
    const sigue = await new Promise((ya) => setTimeout(() => ya(quieto()), 1500));
    v.destruye();
    return { pica, sale, pasos, sigue };
  });
  assert.deepEqual(q, { pica: true, sale: true, pasos: ['lanza', 'espera', 'tantea', 'muerde', 'sale', 'lista', 'fin'], sigue: 0 });
  await p.emulateMedia({ reducedMotion: null });

  // Ya en la app: del cuaderno a la laguna, y un minuto con el botón.
  await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  const cuaderno = async () => { await p.evaluate(() => document.getElementById('m-fauna').click()); await p.waitForFunction(() => /\d+ de 10/.test(document.getElementById('fa-pesca').innerText)); };
  await cuaderno();
  assert.match(await p.locator('#fa-pesca').innerText(), /0 de 10/);
  await p.locator('[data-pez="bagre"]').click();
  assert.equal(await p.locator('#pe-dice').innerText(), `Falta por salir. ${PIEZAS.bagre.pista}`);
  assert.equal(await p.locator('[data-pez="bagre"]').getAttribute('aria-label'), 'Falta por salir');
  await p.locator('#pe-va').click();
  await p.locator('#d-recorrido[open] [data-pescar]').click();
  await p.waitForSelector('#d-recorrido[data-pesca="lista"] .pe-grande');
  assert(await p.locator('.pe-grande').evaluate((e) => e === document.activeElement), 'El botón se queda con el foco');
  assert.equal(await p.locator('.rv-barra').isVisible(), false);
  const boton = p.locator('.pe-grande');
  // Muy pronto: lo espanta. Después, a tiempo.
  await p.keyboard.press('Enter');
  await p.waitForSelector('#d-recorrido[data-pesca="espera"]');
  await p.keyboard.press('Enter');
  await p.waitForSelector('#d-recorrido[data-pesca="vacio"]');
  assert.match(await p.locator('.pe-hoja').innerText(), /Muy pronto/);
  await p.waitForSelector('#d-recorrido[data-pesca="lista"]');
  await boton.click();
  await p.waitForSelector('#d-recorrido[data-pesca="muerde"]', { timeout: 20000 });
  assert.equal(await boton.innerText(), '¡Jala!');
  await boton.click();
  await p.waitForSelector('#d-recorrido[data-pesca="sale"]');
  assert.match(await p.locator('.pe-hoja').innerText(), /Nuevo en el cuaderno/);
  const id = await p.locator('.pe-saco [data-id]').getAttribute('data-id');
  assert.equal(await p.locator('.pe-hoja h2').innerText(), PIEZAS[id].nombre);
  assert.deepEqual(await p.evaluate(() => JSON.parse(localStorage.getItem('libro.pesca') ?? '{}')), { [id]: '2026-12-12' });
  // Se deja a medias: vuelve el cartel de la laguna, con su barra, y el foco a donde estaba.
  await p.locator('.pe-deja').click();
  await p.waitForFunction(() => !document.getElementById('d-recorrido').dataset.pesca && document.activeElement?.matches('[data-pescar]'));
  assert.equal(await p.locator('.rv-barra').isVisible(), true);
  // Cambiar de lugar a media partida también la acaba, y cerrar no deja nada andando.
  await p.locator('[data-pescar]').click();
  await p.waitForSelector('#d-recorrido[data-pesca]');
  await p.locator('.rv-cerrar').click();
  await p.waitForFunction(() => !document.getElementById('d-recorrido').open && !document.getElementById('d-recorrido').dataset.pesca);
  await cuaderno();
  assert.match(await p.locator('#fa-pesca').innerText(), /1 de 10/);
  await p.locator(`[data-pez="${id}"]`).click();
  assert.match(await p.locator('#pe-dice').innerText(), /Salió el 12 dic 2026/);
  await cerrar();
  console.log('OK 606 · la pesca: el minuto con sus reglas, el pescador en su muelle y lo que sale, al cuaderno');
} finally { srv.parar(); await b.close(); }
