// Lo que pasa al anotar (campamentos 509 a 514 y 521): los faroles por semana, la caminata por la orilla, quién saluda, el compañero, la acampada, el recibo
// y el cartero.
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
    const V = await import('/valle-3d.js'), O = await import('/orilla.js'), R = {}, espera = (ms) => new Promise((s) => setTimeout(s, ms));
    const cuadroDeVerdad = window.requestAnimationFrame; let ahora = performance.now();
    window.requestAnimationFrame = (f) => setTimeout(() => { ahora += 50; f(ahora); }, 0);
    let W = 900, H = 560, acampa = '';
    // El paseo de un libro de mentira: todos los lugares del lago, cien mil sats entre uno y otro. `en`: el saldo, en lugares pasados.
    const NOMBRES = { arco: 'El arco de las campanas', escalinata: 'La gran escalinata' };
    const ids = ['faro', 'molino', 'arco', 'embarcadero', 'garzas', 'vado', 'ninfas', 'escalinata'], cual = (id) => O.REGIONES.flatMap((q) => q.lugares).find(([l]) => l === id)?.[1] ?? NOMBRES[id];
    const anchos = ids.map((id) => (NOMBRES[id] ? 36 : 18)), xs = anchos.map((w, i) => anchos.slice(0, i).reduce((a, b) => a + b, 0) + w / 2 - 9);
    const paseo = (en, mas = {}) => ({ lugares: ids.map((id, i) => ({ m: (i + 1) * 1e5, id, nombre: cual(id), region: 'lago', ancho: anchos[i], x: xs[i], hecho: i + 1 <= en, cifra: String((i + 1) * 1e5), abajo: i + 1 <= en ? 'Llegaste hoy' : 'Faltan', reverso: null })), traje: 'faro', banderines: [2], tu: (i => (i < 0 ? 0 : xs[i]) + (en % 1) * (anchos[i + 1] ?? 0))(Math.floor(en) - 1), ...mas });
    const semanas = Array.from({ length: 12 }, (_, i) => (i === 4 ? 0 : 1)), lienzo = document.createElement('canvas');
    Object.assign(lienzo.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', zIndex: 99 });
    document.body.append(lienzo);
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [W, H], hora: 'dia', vista: 'portada', t: 20, fijo: true, altitud: 0.4, semanas, orilla: paseo(2.2), dia: { turno: '', tiempo: {}, acampa: () => acampa } });
    const corre = async (s) => { const t0 = v.suena.t, e = Date.now(); while (v.suena.t - t0 < s) { if (Date.now() - e > 60000) throw new Error(`el valle no avanza: ${(v.suena.t - t0).toFixed(1)} de ${s} s en un minuto`); await espera(4); } };
    await corre(0.5);
    // Los faroles: uno por semana, y al pasar por encima dice cuál es.
    R.faroles = semanas.map((_, i) => { const q = v.puntaFarol(i); return q ? v.farolEn(q[0], q[1] + 5) : null; });
    R.lejos = v.farolEn(4, 4);
    // (521) La caminata: espera a que la cámara llegue, «Tú» anda su tramo y avisa al llegar. Con poco, la cámara no se mueve.
    const compra = async (de, a, mas = {}) => {
      const antes = paseo(de).tu, d = paseo(a, mas), va = v.camina(d, antes); let t = 0, fin = null; const t0 = v.suena.t;
      va?.then(() => { fin = v.suena.t - t0; });
      return { va, d, antes, get fin() { return fin; }, async llega(tope = 30) { for (; fin === null && t < tope; t += 0.25) await corre(0.25); return fin; } };
    };
    const donde = () => ({ tu: v.orilla.tu.x, en: v.orilla.tu.en, foco: v.orilla.foco, letrero: v.orilla.letrero(4e5)?.x, tres: v.acampada.tres.map((q) => q.quien), hace: v.acampada.hace });
    const c1 = await compra(2.2, 2.28); await corre(2); R.espera = [c1.fin, v.orilla.tu.x - c1.antes];
    v.ve('orilla'); await corre(3.2); const f1 = v.orilla.foco; await c1.llega(); await corre(1); R.poco = { ...donde(), meta: c1.d.tu, movio: v.orilla.foco - f1 };
    // Con mucho: pasa tres lugares, saludan una vez y el letrero del último queda a su derecha.
    const c2 = await compra(2.28, 5.3, { llegada: 5e5 }), t2 = v.suena.t; await corre(1.5); R.va = { ...donde(), camina: v.acampada.camina }; await c2.llega(); R.tarda = v.suena.t - t2;
    await corre(2.5); R.mucho = { ...donde(), meta: c2.d.tu, junto: v.juntoA, suyo: v.orilla.letrero(5e5).x - c2.d.tu };
    v.miraA(6e5); await corre(3); R.otro = [v.orilla.foco, xs[5]];
    v.ve('portada'); await corre(4); R.vuelta = { portada: v.enPortada, ...donde() };
    // Saltarla deja todo donde iba a quedar.
    const c3 = await compra(5.3, 7.1, { llegada: 7e5 }); v.ve('orilla'); await corre(4); R.seSalta = c3.fin; v.ve('portada'); await corre(0.4); R.saltado = { fin: c3.fin !== null, ...donde(), meta: c3.d.tu };
    R.nada = v.camina(paseo(7.1), paseo(7.1).tu);
    await corre(4);
    // El compañero: se le encuentra con el dedo y dice quién es.
    R.companeros = {};
    for (const [q, nombre] of [['perro', 'El perro'], ['gato', 'El gato']]) { v.ponCompanero(q); await corre(1.5); const c = v.cabezaDe(nombre); R.companeros[q] = c ? v.toca(c[0], c[1] + 14) : null; }
    v.ponCompanero(''); await corre(0.3); R.solo = v.cabezaDe('El gato') ?? null;
    // (512, 521) La acampada: en la portada no hay carpa. Allá están los tres junto al fuego; a las diez vuelven, «Tú» duerme, y al amanecer se recoge.
    const noche = () => ({ ...donde(), carpa: Boolean(v.acampada.carpa), dentro: v.acampada.dentro, m: v.acampada.m, junto: v.juntoA });
    R.antes = v.cajasOsos().length; // en otro mapa, también las caras de sus vecinos o la de su montaña. Se cuentan aquí: en las islas la tripulación llega un momento después de abrir
    acampa = 'visita'; v.ponOrilla(paseo(7.1)); await corre(2); R.portada = { ...noche(), cajas: v.cajasOsos().length };
    v.ve('orilla'); await corre(6); R.visita = noche();
    acampa = 'duerme'; await corre(9); R.duerme = noche();
    acampa = ''; await corre(8); R.amanece = noche();
    // Y si se llega de noche, primero saludan y después se arma.
    acampa = 'visita'; v.ponOrilla(paseo(3.2)); acampa = ''; await corre(3); const c4 = await compra(3.2, 4.1, { llegada: 4e5 }); acampa = 'visita'; await c4.llega(); await corre(3); R.saludo = noche(); await corre(14); R.despues = noche();
    v.destruye(); lienzo.remove();
    // En cualquier lugar y en cualquier pantalla: caben, nadie tapa a nadie y el letrero los deja ver, al llegar y de noche.
    R.mal = []; R.sin = [];
    for (const [w, h] of [[1920, 1000], [1100, 700], [390, 780], [320, 600], [844, 390]]) for (const noche of [false, true]) {
      [W, H] = [w, h];
      const c = document.createElement('canvas'); document.body.append(c);
      const f = await V.montar(c, { gl: window.sinTarjeta(c), caja: () => [W, H], hora: 'noche', aguja: 20, vista: 'orilla', t: 3, foto: true, fijo: true, altitud: 0.6, companero: 'perro', orilla: paseo(1.02), dia: { turno: '', tiempo: {}, acampa: noche ? 'visita' : '' } });
      for (let i = 1; i <= 8; i++) {
        f.ponOrilla(paseo(i + (i < 8 ? 0.15 : 0), noche ? {} : { llegada: i * 1e5 })); f.cuadro({ t: 3, horas: ['noche'] }); f.cuadro({ t: 3.1, horas: ['noche'] });
        const quien = ['tu', 'guia', 'camisita', 'chiquitin', ...(noche ? ['carpa'] : [])], l = quien.map((q) => f.cajaOrilla(q)), letra = f.cajaOrilla('letrero', i * 1e5), S = `${w}x${h} ${ids[i - 1]}${noche ? ' de noche' : ''}`;
        if (l.some((q) => !q) || !letra) { R.sin.push(S); continue; }
        // Del letrero solo cuenta su lado izquierdo; de cada uno, la cara: la mitad de arriba.
        const pisa = (q, o) => Math.max(0, Math.min(q[2], o[2]) - Math.max(q[0], o[0])) * Math.max(0, Math.min((q[1] + q[3]) / 2, o[3]) - Math.max(q[1], o[1])) / ((q[2] - q[0]) * (q[3] - q[1]) / 2);
        l.forEach((q, k) => {
          if (q[0] < -2 || q[2] > W + 2) R.mal.push(`${S}: ${quien[k]} se sale`);
          for (const [n, o] of [...quien.map((x, m) => [x, l[m]]).slice(k + 1), ['letrero', letra]]) if (pisa(q, o) > 0.3) R.mal.push(`${S}: ${n} tapa a ${quien[k]} ${pisa(q, o).toFixed(2)}`);
        });
        if (letra[2] > W + 12) R.mal.push(`${S}: el letrero se sale`);
      }
      f.destruye(); c.remove();
    }
    window.requestAnimationFrame = cuadroDeVerdad;
    return R;
  });
  if (process.env.DICE) console.log(JSON.stringify(r, null, 1));
  assert.deepEqual(r.faroles, Array.from({ length: 12 }, (_, i) => i), 'cada semana tiene su farol');
  assert.equal(r.lejos, -1);
  const cerca = (a, b, d = 0.05) => Math.abs(a - b) < d;
  assert.deepEqual(r.espera, [null, 0], 'no anda hasta que la cámara llega');
  assert.ok(cerca(r.poco.tu, r.poco.meta) && cerca(r.poco.en, r.poco.meta) && cerca(r.poco.movio, 0) && !r.poco.tres.length, `con poco solo se mueve «Tú»: ${JSON.stringify(r.poco)}`);
  assert.ok(r.va.camina && r.va.tu < r.mucho.meta - 5 && r.tarda > 4 && r.tarda < 8, JSON.stringify([r.va, r.tarda]));
  assert.ok(cerca(r.mucho.tu, r.mucho.meta) && r.mucho.junto === 5e5 && r.mucho.suyo > 3 && r.mucho.suyo < 6.5, JSON.stringify(r.mucho));
  assert.deepEqual(r.mucho.tres, ['guia', 'camisita', 'chiquitin']); assert.equal(r.mucho.hace, 'saluda');
  assert.ok(cerca(...r.otro), 'después se puede ir a otro lugar');
  assert.ok(r.vuelta.portada && !r.vuelta.tres.length, 'al volver, cada uno a su sitio');
  assert.equal(r.seSalta, null); assert.ok(r.saltado.fin && cerca(r.saltado.tu, r.saltado.meta) && cerca(r.saltado.en, r.saltado.meta), JSON.stringify(r.saltado));
  assert.equal(r.nada, null, 'si no avanzó, no hay caminata');
  assert.deepEqual(r.companeros, { perro: 'El perro', gato: 'El gato' }); assert.equal(r.solo, null);
  assert.ok(!r.portada.carpa && !r.portada.tres.length && r.portada.cajas === r.antes && r.portada.m === 7e5, `en la portada no se acampa: ${JSON.stringify(r.portada)}`);
  assert.ok(r.visita.tres.length === 3 && r.visita.carpa && !r.visita.dentro && r.visita.junto === 7e5, JSON.stringify(r.visita));
  assert.ok(!r.duerme.tres.length && r.duerme.carpa && r.duerme.dentro, JSON.stringify(r.duerme));
  assert.ok(!r.amanece.dentro && !r.amanece.carpa && r.amanece.hace === '' && cerca(r.amanece.tu, r.amanece.en) && r.amanece.junto === null, JSON.stringify(r.amanece));
  assert.ok(r.saludo.hace === 'saluda' && !r.saludo.carpa, JSON.stringify(r.saludo)); assert.ok(r.despues.hace === 'visita' && r.despues.carpa && r.despues.tres.length === 3, JSON.stringify(r.despues));
  assert.deepEqual(r.sin, [], 'falta alguien'); assert.deepEqual(r.mal, []);
  await cerrar();
}

/** (669) En los cuatro mapas, «Tú» sube andando: al pasar un campamento, o una puerta del reino, no brinca. */
async function andando(b) {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 900, height: 560, hora: '10' });
  await abrir('/?motor=svg');
  await p.evaluate(sinTarjeta);
  for (const mapa of ['valle-3d', 'valle-3d-reino', 'valle-3d-remiendo', 'valle-3d-tortuga', 'valle-3d-islas']) {
    const r = await p.evaluate(async (mapa) => {
      const V = await import(`/${mapa}.js`), cuadroDeVerdad = window.requestAnimationFrame, R = []; let ahora = performance.now(), v = null, va = [];
      window.requestAnimationFrame = (f) => setTimeout(() => { ahora += 50; f(ahora); if (v) va.push(v.donde('tu')); }, 0);
      const c = document.createElement('canvas'); document.body.append(c);
      v = await V.montar(c, { gl: window.sinTarjeta(c), caja: () => [900, 560], hora: 'dia', vista: 'portada', t: 20, fijo: true, altitud: 0.4, dia: { turno: '', tiempo: {} } });
      for (const [de, a, ms] of [[0.32, 0.345, 2600], [0.69, 0.64, 2600], [0.05, 0.98, 9000]]) {
        v.sube(de); const meta = v.suena.t + ms / 1000 + 0.4; va = [v.donde('tu')];
        for (const e = Date.now(); v.suena.t < meta; ) { if (Date.now() - e > 60000) throw new Error('el valle no avanza'); if (va.length === 1) v.sube(a, ms); await new Promise((s) => setTimeout(s, 4)); }
        const pasos = va.slice(1).map((q, i) => Math.hypot(...q.map((n, k) => n - va[i][k]))), largo = pasos.reduce((x, y) => x + y, 0);
        R.push({ de, a, largo, mayor: Math.max(...pasos), tope: (2 * largo * 50) / ms }); // arranca y frena parejo: a la mitad va al doble que de media
      }
      v.destruye(); c.remove(); window.requestAnimationFrame = cuadroDeVerdad;
      return R;
    }, mapa);
    if (process.env.DICE) console.log(mapa, JSON.stringify(r));
    for (const q of r) assert.ok(q.largo > 2 && q.mayor < q.tope * 1.25, `${mapa}: de ${q.de} a ${q.a}, «Tú» brinca ${q.mayor.toFixed(2)} m en un cuadro (parejo, ${q.tope.toFixed(2)})`);
  }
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
  await Promise.all([parte !== 'app' && elValle(b), parte !== 'app' && andando(b), parte !== 'valle' && laApp(b)]);
  console.log('Al anotar: faroles, caminata, saludo, compañero, acampada, recibo y cartero.');
} finally { await b.close(); srv.parar(); }
