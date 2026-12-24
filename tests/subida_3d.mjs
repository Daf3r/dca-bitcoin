// «Anotar y subir» (campamentos 509 a 514): los faroles por semana, la cámara que acompaña, el compañero, la acampada, el recibo y el cartero.
// El valle va con una tarjeta de mentira y su propio reloj: se mira quién está dónde, no cómo se pinta. `PARTE=valle` o `PARTE=app`, una sola.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { acampada } from '../app/static/fechas-3d.js';
import { pagina, servidor } from './segunda_base.mjs';
import { sinTarjeta } from './sin_tarjeta.mjs';

// (512) Se acampa la noche del día en que se llegó y hasta que amanece; ni antes ni al otro día.
const L = ['2026-12-31'];
assert.deepEqual([18.4, 18.5, 21.9, 22, 23.9].map((h) => acampada(L, '2026-12-31', h)), ['', 'visita', 'visita', 'duerme', 'duerme']);
assert.deepEqual([0, 5.2, 5.25, 19].map((h) => acampada(L, '2027-01-01', h)), ['duerme', 'duerme', '', ''], 'también si cambia el año');
assert.equal(acampada([], '2026-12-31', 20), '');

const parte = process.env.PARTE;
const srv = await servidor('anio');
/** El valle, con el reloj de la prueba. */
async function elValle(b) {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 1100, height: 700, hora: '10' });
  await abrir('/?motor=svg');
  await p.evaluate(sinTarjeta);
  const r = await p.evaluate(async () => {
    const V = await import('/valle-3d.js'), R = {}, espera = (ms) => new Promise((s) => setTimeout(s, ms));
    const cuadroDeVerdad = window.requestAnimationFrame; let ahora = performance.now();
    window.requestAnimationFrame = (f) => setTimeout(() => { ahora += 50; f(ahora); }, 0);
    let W = 900, H = 560, acampa = '';
    const semanas = Array.from({ length: 12 }, (_, i) => (i === 4 ? 0 : 1)), lienzo = document.createElement('canvas');
    Object.assign(lienzo.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: 99 });
    document.body.append(lienzo);
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [W, H], hora: 'dia', vista: 'portada', t: 20, fijo: true, altitud: 0.4, semanas, dia: { turno: '', tiempo: {}, acampa: () => acampa } });
    const corre = async (s) => { const t0 = v.suena.t, e = Date.now(); while (v.suena.t - t0 < s) { if (Date.now() - e > 60000) throw new Error(`el valle no avanza: ${(v.suena.t - t0).toFixed(1)} de ${s} s en un minuto`); await espera(4); } };
    await corre(0.5);
    // Los faroles: uno por semana, y al pasar por encima dice cuál es.
    R.faroles = semanas.map((_, i) => { const q = v.puntaFarol(i); return q ? v.farolEn(q[0], q[1] + 5) : null; });
    R.lejos = v.farolEn(4, 4);
    // La cámara acompaña: baja, sube, avisa al llegar y vuelve.
    const tu = () => v.cajaTu().map(Math.round);
    R.antes = tu();
    const t0 = v.suena.t, va = v.viaja(0.5), cuando = {};
    va.llega.then(() => { cuando.llega = v.suena.t - t0; });
    va.acaba.then(() => { cuando.acaba = v.suena.t - t0; });
    await corre(1); R.enMedio = v.enPortada; v.sube(0.5, 0); await corre(0.3); R.sigue = !v.enPortada;
    await corre(14); R.cuando = cuando; R.despues = tu(); R.vuelta = v.enPortada; R.huellas = v.huellas;
    // Se puede saltar, y si alguien pide otra vista nadie se queda esperando.
    const s1 = v.suena.t, salta = v.viaja(0.56); let fin = 0; salta.acaba.then(() => { fin = v.suena.t - s1; });
    await corre(0.6); salta.salta(); await corre(1.6); R.saltado = fin; R.alSaltar = tu();
    v.sube(0.56, 0); await corre(0.2); R.igual = tu();
    const otra = v.viaja(0.6); await corre(0.5); v.ve('plaza'); R.cortado = await Promise.race([otra.acaba.then(() => true), espera(900).then(() => false)]);
    v.ve('portada'); await corre(4);
    R.quieto = await (async () => { v.ve('plaza'); await corre(3); const n = v.viaja(0.7); v.ve('portada'); await corre(4); return n; })();
    // El compañero: se le encuentra con el dedo y dice quién es.
    R.companeros = {};
    for (const [q, nombre] of [['perro', 'El perro'], ['gato', 'El gato']]) { v.ponCompanero(q); await corre(1.5); const c = v.cabezaDe(nombre); R.companeros[q] = c ? v.toca(c[0], c[1] + 14) : null; }
    v.ponCompanero(''); await corre(0.3); R.solo = v.cabezaDe('El gato') ?? null;
    // La acampada: bajan los tres, a las diez vuelven, «Tú» duerme, y al amanecer se recoge.
    v.sube(0.6, 0); acampa = 'visita'; await corre(14); R.visita = { ...v.acampada, cajas: v.cajasOsos().length };
    acampa = 'duerme'; await corre(20); R.duerme = v.acampada;
    acampa = ''; await corre(4); R.amanece = v.acampada;
    v.destruye(); lienzo.remove();
    // Con cualquier saldo y en cualquier pantalla: la visita cabe, no se tapa y no se sale.
    R.mal = []; R.abajo = [];
    for (const [w, h] of [[1920, 1000], [1100, 700], [390, 780], [844, 390]]) for (const a of [0.02, 0.2, 0.35, 0.5, 0.62, 0.78, 0.9]) {
      [W, H] = [w, h];
      const c = document.createElement('canvas'); document.body.append(c);
      const f = await V.montar(c, { gl: window.sinTarjeta(c), caja: () => [W, H], hora: 'noche', aguja: 20, vista: 'portada', t: 3, foto: true, fijo: true, altitud: a, companero: 'perro', dia: { turno: '', tiempo: {}, acampa: 'visita' } });
      const l = [...f.cajasOsos(), f.cajaTu()], S = `${w}x${h} a ${a}`;
      l.forEach((q, i) => { if (q[0] < -2 || q[2] > W + 2) R.mal.push(`${S}: ${i} se sale`); for (const o of l.slice(i + 1)) { const x = Math.min(q[2], o[2]) - Math.max(q[0], o[0]), y = Math.min(q[3], o[3]) - Math.max(q[1], o[1]); if (x > 0 && y > 0 && x * y > 0.35 * Math.min((q[2] - q[0]) * (q[3] - q[1]), (o[2] - o[0]) * (o[3] - o[1]))) R.mal.push(`${S}: ${i} tapado ${(x * y).toFixed(0)}`); } });
      R.abajo.push([S, f.acampada.abajo, Boolean(f.acampada.carpa)]);
      f.destruye(); c.remove();
    }
    window.requestAnimationFrame = cuadroDeVerdad;
    return R;
  });
  if (process.env.DICE) console.log(JSON.stringify(r, null, 1));
  assert.deepEqual(r.faroles, Array.from({ length: 12 }, (_, i) => i), 'cada semana tiene su farol');
  assert.equal(r.lejos, -1);
  assert.equal(r.enMedio, false); assert.ok(r.sigue && r.vuelta, 'la cámara vuelve a la portada');
  assert.ok(r.cuando.llega > 3.5 && r.cuando.llega < 7 && r.cuando.acaba > r.cuando.llega + 2 && r.cuando.acaba < 11, `dura unos segundos: ${JSON.stringify(r.cuando)}`);
  assert.ok(r.despues[1] < r.antes[1] - 5, '«Tú» quedó más arriba'); assert.ok(r.huellas > 0);
  assert.ok(r.saltado > 0 && r.saltado < 2.2, `se salta: ${r.saltado}`); assert.deepEqual(r.alSaltar, r.igual, 'saltado o no, llega al mismo sitio');
  assert.equal(r.cortado, true); assert.equal(r.quieto, null, 'fuera de la portada no hay paseo');
  assert.deepEqual(r.companeros, { perro: 'El perro', gato: 'El gato' }); assert.equal(r.solo, null);
  assert.ok(r.visita.abajo && r.visita.carpa && !r.visita.dentro && r.visita.cajas === 3, JSON.stringify(r.visita));
  assert.ok(!r.duerme.abajo && r.duerme.carpa && r.duerme.dentro, JSON.stringify(r.duerme));
  assert.ok(!r.amanece.dentro && !r.amanece.carpa && r.amanece.fase === '', JSON.stringify(r.amanece));
  assert.deepEqual(r.mal, []);
  assert.ok(r.abajo.every(([, , c]) => c), `sin carpa: ${r.abajo.filter(([, , c]) => !c)}`);
  assert.ok(r.abajo.filter(([, a]) => a).length >= 24, `casi siempre bajan: ${JSON.stringify(r.abajo)}`);
  await cerrar();
}

const caja = (p, s) => p.locator(s).boundingBox();
/** El recibo y el cartero, en la app dibujada: no dependen de la tarjeta gráfica. */
async function laApp(b) {
  await Promise.all([[390, 844, 'todos'], [320, 640, 'esenciales'], [844, 390, 'todos'], [1920, 1080, 'ninguno']].map(async ([width, height, efectos]) => {
    const s = await servidor('anio'), { p, abrir, cerrar } = await pagina(b, s.url, { width, height, efectos, diaReal: true });
    try {
      await abrir('/?motor=svg');
      // (509) Lo que dice cada farol sale del libro: los sats de todas las semanas suman las compras, y la de ahora va al final.
      const f = await p.evaluate(async () => { const F = await import('/faroles-3d.js'), l = F.listaDeFaroles(); return { l, t: l.map((_, i) => F.textoDeFarol(i)), items: (await (await fetch('/api/compras')).json()) }; });
      assert.equal(f.t.at(-1)[0], 'Esta semana'); assert.ok(f.t.every(([, que], i) => (f.l[i] ? /\+[\d,]+ sats$/ : /^(Sin compra|Aún sin compra)$/).test(que)), JSON.stringify(f.t));
      assert.equal(f.t.reduce((n, [, que]) => n + Number(/\+([\d,]+) sats/.exec(que)?.[1].replaceAll(',', '') ?? 0), 0), (f.items.items ?? f.items).filter((c) => c.sats > 0 && !c.anulada_ts).reduce((n, c) => n + c.sats, 0), 'los faroles suman lo comprado');
      await p.click('#anotar');
      await p.fill('#h-sats', '41000'); await p.fill('#h-usd', '30');
      await p.evaluate(() => { window.salio = null; new MutationObserver(() => { const c = document.querySelector('.re-caja[data-ver] .re-suelto'); if (c && !window.salio) window.salio = { texto: c.innerText, toca: getComputedStyle(c.closest('.re-caja')).pointerEvents, ancho: c.scrollWidth - c.clientWidth }; }).observe(document.body, { childList: true, subtree: true, attributes: true }); });
      await p.click('#guardar');
      const confirmar = p.locator('#hoja.abierta #guardar:enabled', { hasText: /^Sí, guardar así$/ });
      if (await confirmar.isVisible()) await confirmar.click();
      await p.locator('#hoja[hidden]').waitFor({ state: 'attached' });
      if (efectos === 'ninguno') { await p.waitForTimeout(400); assert.equal(await p.evaluate(() => window.salio), null, 'sin efectos no hay recibo'); return; }
      await p.waitForFunction(() => window.salio);
      const r = await p.evaluate(() => window.salio);
      assert.match(r.texto, /Comprobante\s+\+41,000 sats\s+\$30\.00\s+Hoy/); assert.equal(r.toca, 'none'); assert.ok(r.ancho <= 0, 'el papel no se corta');
      await p.waitForFunction(() => !document.querySelector('.re-caja[data-ver]'), null, { timeout: 9000 });
      await cerrar();
    } finally { s.parar(); }
  }));
  // El cartero: llega con lo nuevo, no abre nada solo, y lo que no se abre queda en el buzón también al volver.
  for (const [width, height] of [[390, 844], [1920, 1080]]) {
    const s = await servidor('anio'), { p, abrir, cerrar } = await pagina(b, s.url, { width, height, config: { tresd: '3d' } });
    try {
      assert.ok((await p.context().request.post(`${s.url}/api/cambios-visto`, { headers: { Origin: s.url, 'X-Libro': '1' }, data: { id: '2026-01-a' } })).ok());
      await p.route('**/valle-3d.js*', (r) => r.abort()); // aquí se mira al cartero: sin tarjeta gráfica, pintar el valle ocuparía la página
      await abrir('/');
      const globo = p.locator('.ct-globo:not([hidden])');
      await globo.waitFor();
      assert.match(await globo.innerText(), /Traigo una carta\s+Qué hay de nuevo/);
      assert.equal(await p.locator('dialog[open]').count(), 0, 'nada se abre solo');
      const c = await caja(p, '.ct-caja'), dock = await caja(p, '#pestanas');
      assert.ok(c.x >= 0 && c.x + c.width <= width && c.y + c.height <= dock.y + 1, `cabe sobre la barra: ${JSON.stringify([c, dock])}`);
      for (const q of await p.locator('.ct-globo button').all()) assert.ok((await q.boundingBox()).height >= 48);
      await p.click('.ct-globo .enlace');
      await p.locator('#buzon:not([hidden])').waitFor();
      await abrir('/');
      await p.locator('#buzon:not([hidden])').waitFor();
      assert.equal(await p.locator('.ct-caja').count(), 0, 'no vuelve con la misma carta');
      await p.click('#buzon button');
      await p.locator('#d-cambios[open]').waitFor();
      await p.click('#cam-ok');
      await p.locator('#buzon[hidden]').waitFor({ state: 'attached' });
      await cerrar();
    } finally { s.parar(); }
  }
}

const b = await chromium.launch();
try {
  await Promise.all([parte !== 'app' && elValle(b), parte !== 'valle' && laApp(b)]);
  console.log('Anotar y subir: faroles, paseo, compañero, acampada, recibo y cartero.');
} finally { await b.close(); srv.parar(); }
