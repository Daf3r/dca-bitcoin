// (920) Que el valle no vuelva a trabajar de más, y que nada se quede congelado. Con cuentas, que en el CI salen iguales, y no con milisegundos. En un mapa:
// 1. al abrir: cuántos programas se piden a mitad de un dibujo, cuánto sube a la tarjeta y cuánto se arma, en total y en el paso más cargado: lo que se nota como un tirón;
// 2. con todo quieto (el modo foto) y con el valle vivo: cuántas matrices se rehacen en cada cuadro;
// 3. por todo el día, el calendario, las vistas y los paseos: cada pieza y cada hueso está donde dice la cuenta entera hecha aparte. Lo que se mueve sin avisar se queda atrás, y no sale en una foto.
// Los topes son de lo que mide hoy y **no suben**: si una cosa nueva los pasa, se arma por pasos, comparte material o avisa cuándo se mueve (docs/rendimiento.md, «Lo que cumple una pieza nueva»).
//   node tests/cuentas_del_valle.mjs    · MUNDO=reino, remiendo, tortuga o islas; DICE=1, quién pide cada cosa; ENTERO=1, todas las paradas y no solo las de ese mapa (minuto y medio); TELEFONO=1, lo mismo en un teléfono, sin topes
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { relojDeCine } from '../valle3d/reloj-de-cine.mjs';
import { cuentas } from './cuentas.mjs';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const mundo = process.env.MUNDO || 'valle', DICE = Boolean(process.env.DICE), TELEFONO = Boolean(process.env.TELEFONO), t0 = Date.now(), seg = () => Math.round((Date.now() - t0) / 1000);
/** Por mapa y en este orden: programas del primer cuadro, los que se piden después a mitad de un dibujo, los de un solo cuadro, MB que suben, los de un cuadro, miles de puntos que se arman, los de un
 * paso, materiales que se tiran, y matrices por cuadro con todo quieto y con el valle vivo. Son los de hoy con un cinco por ciento de aire: el tiempo, los archivos y el ayudante que aligera las formas
 * van de la mano de la prueba, y salen iguales con la máquina ocupada o libre. */
const QUE = ['primero', 'alDibujar', 'masProgramas', 'MB', 'masMB', 'arma', 'masArma', 'tira', 'quieto', 'vivo'];
const TOPES = /** @type {Record<string, number[]>} */ ({
  valle: [24, 10, 6, 152, 12, 8000, 470, 23, 595, 1080],
  reino: [20, 16, 6, 215, 16, 11600, 800, 23, 720, 1300],
  remiendo: [21, 13, 6, 196, 12, 9400, 310, 23, 950, 1500],
  tortuga: [15, 18, 6, 185, 10, 9100, 545, 23, 665, 1130],
  islas: [16, 10, 5, 163, 11, 8750, 400, 17, 1080, 1810],
})[mundo];
/** Cuándo, desde dónde se mira, qué tiempo hace y qué pasa. En orden: el reloj solo va hacia delante. Entre todas pasan por las vistas, los paseos y las fiestas que más cosas mueven; el 24
 * nieva en la cumbre, el 3 de febrero hay neblina y el 8 se va la luz. */
const PARADAS = [
  ['2026-12-09T12:20:00', 'tres', '', ''], ['2026-12-09T15:10:00', 'gato', '', ''], ['2026-12-09T17:40:00', 'teleferico', '', ''], ['2026-12-09T18:20:00', 'tu', '', 'sube'], ['2026-12-09T19:10:00', 'portada', '', 'tele'], ['2026-12-09T20:00:00', 'cumbre', 'nubes', ''],
  ['2026-12-10T05:30:00', 'portada', '', ''], ['2026-12-10T06:33:00', 'globo', 'despejado', ''], ['2026-12-10T10:00:00', 'orilla', '', ''], ['2026-12-10T10:40:00', 'cueva', '', ''], ['2026-12-10T11:10:00', 'arriba', '', ''], ['2026-12-10T14:00:00', 'maqueta', '', ''],
  ['2026-12-13T21:30:00', 'cumbre', '', ''], ['2026-12-24T20:00:00', 'plaza', '', ''], ['2026-12-31T23:59:40', 'plaza', '', ''], ['2027-01-06T09:00:00', 'historia', '', 'pestanas'], ['2027-01-09T17:45:00', 'plaza', '', ''], ['2027-01-20T14:26:00', 'plaza', '', ''], ['2027-01-20T16:16:00', 'plaza', '', ''], ['2027-02-03T07:00:00', 'mirador', '', ''], ['2027-02-08T21:00:00', 'plaza', '', ''],
  ['2027-03-26T18:00:00', 'plaza', '', ''], ['2027-05-03T15:40:00', 'escuela', 'aguacero', ''], ['2027-07-08T17:45:00', 'calle', '', ''], ['2027-08-05T19:00:00', 'plaza', '', ''], ['2027-09-15T10:00:00', 'plaza', '', ''], ['2027-11-02T18:30:00', 'laguna', '', ''], ['2027-11-20T08:00:00', 'claro', '', ''], ['2027-11-20T16:00:00', 'playa', '', ''], ['2027-11-20T22:20:00', 'tren', '', ''],
];
/** En el CI cada mapa recorre la cuarta parte, y entre los cuatro primeros, todas; las islas, la de la tortuga. La tele, en todos. */
const SUYAS = PARADAS.filter(([, , , que], i) => process.env.ENTERO || que === 'tele' || i % 4 === Math.min(3, ['valle', 'reino', 'remiendo', 'tortuga', 'islas'].indexOf(mundo)));
const s = await servidor('anio'), b = await chromium.launch();
/** Abre la app en ese momento. El valle se arma con el reloj parado, paso a paso: así lo que cae en un cuadro es siempre lo mismo. */
async function abre(/** @type {string} */ cuando, ruta = '/', op = {}) {
  const { p, abrir, cerrar } = await pagina(b, s.url, { ...(TELEFONO ? { width: 390, height: 844 } : { width: 1280, height: 720 }), diaReal: true, config: { tresd: '3d', 'valle.nivel': 'pleno', solas: '0' }, ...op });
  p.setDefaultTimeout(120_000);
  await p.addInitScript(() => { for (const k of ['hora', 'dia', 'madrugada']) localStorage.removeItem(`libro.${k}`); });
  for (const f of [sinTarjeta, cuentas, appSinTarjeta]) await p.addInitScript(f);
  const de = Date.parse(`${cuando}-06:00`), h = new Date(de - 6 * 3600e3);
  await p.addInitScript({ content: `(${relojDeCine})(${h.getUTCHours() + h.getUTCMinutes() / 60}, ${de}); window.cuentas.reloj();` });
  await p.route('**/paisaje-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = v;', 'valle = window.valle = v;') }); });
  await p.addInitScript((de) => {
    const w = /** @type {any} */ (window);
    let va = 0;
    /** Pasan esos segundos, cuadro a cuadro. Los archivos que se piden van con el reloj de verdad: de vez en cuando se les deja llegar. */
    w.corre = async (/** @type {number} */ seg, ms = 40) => { for (let i = 0; i < (seg * 1000) / ms; i++) { await w.__pasa(ms); await w.cuentas.ayudante(); va += ms; if (i % 12 === 0) await w.__aguarda(8); } };
    w.va = () => va;
    /** Al día y a la hora que se diga. */
    w.vaA = (/** @type {string} */ cuando) => w.__salta(Date.parse(`${cuando}-06:00`) - Date.now());
    w.__de = de;
  }, de);
  // Lo que se baja después de abrir llega siempre en el mismo segundo de la película, tarde lo que tarde la red.
  const vienen = new Set();
  p.on('request', (r) => vienen.add(r));
  for (const q of /** @type {const} */ (['requestfinished', 'requestfailed'])) p.on(q, (r) => vienen.delete(r));
  const llega = async () => { for (let i = 0; vienen.size && i < 200; i++) await new Promise((si) => { setTimeout(si, 5); }); };
  let suelta = () => {};
  const espera = new Promise((si) => { suelta = () => si(0); });
  await p.route(/valle-3d(-reino|-remiendo|-tortuga|-islas)?\.js/, async (r) => { await espera; await r.continue(); });
  if (ruta === '/') await abrir(ruta); else await p.goto(s.url + ruta, { waitUntil: 'domcontentloaded' });
  await p.evaluate(() => /** @type {any} */ (window).__congela());
  suelta();
  for (let i = 0; !await p.evaluate(async () => { const w = /** @type {any} */ (window); await w.corre(0.4); await w.__aguarda(20); return Boolean(w.cuentas.primero); }); i++) assert.ok(i < 900, 'el valle no llegó');
  return { p, cerrar, llega };
}
try {
  // ── Al abrir, y quieto ──
  const { p, cerrar, llega } = await abre('2026-12-09T10:12:00');
  const niveles = new Set();
  for (let i = 0; i < 60; i++) { niveles.add(await p.evaluate(async () => { const w = /** @type {any} */ (window); await w.corre(1); return w.valle.info.nivel; })); await llega(); }
  const r = await p.evaluate(async () => {
    const w = /** @type {any} */ (window), C = w.cuentas;
    const { primero, programas, alDibujar, masProgramas, sube, masSube, texturas, arma, masArma, tira, quienes, tirados } = C, abrir = { primero, programas, alDibujar, masProgramas, MB: sube / 2 ** 20, masMB: masSube / 2 ** 20, texturas, arma: arma / 1000, masArma: masArma / 1000, tira, quienes, tirados };
    C.desdeAqui(); await w.corre(4);
    const vivo = C.matrices / C.cuadros;
    w.valle.congela(true); await w.corre(1); C.desdeAqui(); await w.corre(2);
    const quieto = C.matrices / C.cuadros; let piezas = 0;
    C.e.traverse(() => { piezas++; });
    return { abrir, vivo, quieto, piezas, cuadros: C.cuadros };
  });
  const { quienes, tirados, ...a } = r.abrir;
  console.log(`${mundo}, al abrir (${seg()} s): ${JSON.stringify(Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 100) / 100 : v])))}`);
  console.log(`${mundo}, de ${r.piezas} piezas se rehacen ${Math.round(r.quieto)} matrices por cuadro con todo quieto y ${Math.round(r.vivo)} con el valle vivo`);
  // El reloj va a 25 cuadros por segundo: en ese minuto la calidad baja sola hasta el último nivel, ve que no sirve de nada y vuelve. Lo que se arma en cada cambio entra en la cuenta.
  assert.equal(niveles.size, 4, `${mundo}: la calidad no pasó por sus cuatro niveles`);
  if (DICE) { const l = new Map(); for (const q of quienes) l.set(q, (l.get(q) ?? 0) + 1); console.log([...l].sort((x, y) => y[1] - x[1]).map(([q, n]) => `  ${n} ${q}`).join('\n')); console.log('tirados', tirados.join()); }
  const suyo = { ...r.abrir, primero: r.abrir.primero.programas, quieto: r.quieto, vivo: r.vivo };
  if (DICE) console.log(`  ${mundo}: [${QUE.map((k) => Math.ceil(suyo[k])).join(', ')}],`);
  const pasa = QUE.map((k, i) => (TELEFONO || suyo[k] <= TOPES[i] ? '' : `${k}: ${Math.round(suyo[k] * 10) / 10}, y el tope es ${TOPES[i]}`)).filter(Boolean);
  // ── Nada se queda congelado: el año, las horas, las vistas, los paseos y el tiempo ──
  await p.evaluate(() => /** @type {any} */ (window).valle.congela(false));
  const v = await p.evaluate(async ({ SUYAS, DICE }) => {
    const w = /** @type {any} */ (window), C = w.cuentas, mal = /** @type {string[]} */ ([]), hechas = /** @type {string[]} */ ([]);
    let n = 0, miradas = 0, piezas = 0, donde = '', suyas = 0;
    // Una de cada siete veces que se dibuja una escena entera: también a medio viaje, y también la cueva, que es otra.
    C.alAcabar = (/** @type {any} */ e) => { if (++n % 7) return; const r = C.atrasadas(e); miradas++; suyas++; piezas = Math.max(piezas, r.piezas); if (r.mal.length && mal.length < 12) mal.push(`${donde}: ${r.mal.length}, ${r.mal.slice(0, 3).join(' · ')}`); };
    addEventListener('error', (e) => { mal.push(`${donde}: ${e.message}`); });
    for (const [cuando, vista, clima, que] of SUYAS) {
      donde = `${cuando} ${vista} ${clima} ${que}`.trim(); suyas = 0;
      const t = w.__ahora();
      w.vaA(cuando);
      w.libroCielo.elegirClima(clima);
      document.dispatchEvent(new Event('visibilitychange')); // la app vuelve a mirar la hora y lo que toca
      await w.corre(1.6, 80);
      if (que === 'pestanas') { scrollTo(0, 2400); await w.corre(1.6, 80); scrollTo(0, 0); } else if (que === 'sube') w.valle.sube(0.9, 2600);
      // En la tele manda ella: se la deja medio minuto con lo que toque a esa hora, y a la vuelta la portada sigue donde estaba.
      if (que === 'tele') { location.hash = '#tv'; await w.corre(30, 160); location.hash = ''; await w.corre(1.6, 80); } else w.valle.ve(vista);
      await w.corre(4.8, 80);
      hechas.push(`${donde} → ${w.valle.vista}${w.valle.momento ? `, ${w.valle.momento}` : ''} (${suyas}${DICE ? `, ${Math.round(w.__ahora() - t)} ms` : ''})`);
      if (!suyas) mal.push(`${donde}: no se dibujó nada`);
    }
    C.alAcabar = null;
    return { mal, hechas, miradas, piezas, sueltas: C.preguntando() };
  }, { SUYAS, DICE });
  if (DICE) console.log(v.hechas.join('\n'));
  console.log(`${mundo}, ${SUYAS.length} momentos y ${v.miradas} cuadros mirados, hasta ${v.piezas} piezas y huesos en cada uno: ${v.mal.length ? 'HAY ATRASADAS' : 'todas en su sitio'}; ${v.sueltas.miradas} movidas y preguntadas, ${v.sueltas.mal.length} mal (${seg()} s)`);
  assert.deepEqual(v.mal, [], `${mundo}: piezas que se quedaron atrás: se movieron sin avisar (docs/rendimiento.md)`);
  assert.ok(v.sueltas.miradas > 100, `${mundo}: casi no había piezas que mover (${v.sueltas.miradas})`);
  assert.deepEqual(v.sueltas.mal, [], `${mundo}: se movió quien la lleva y contestó dónde estaba antes`);
  await cerrar();
  assert.deepEqual(pasa, [], `${mundo}: el valle trabaja más que antes. DICE=1 dice quién lo pide`);
  // ── La película y el Modo ambiental, que montan el valle por su cuenta ──
  for (const [donde, ruta, suya] of [['la película', '/', 'valle'], ['el Modo ambiental', '/ambiente', 'tortuga']]) {
    if (!process.env.ENTERO && mundo !== suya) continue;
    const { p, cerrar } = await abre('2026-12-09T10:12:00', ruta);
    const r = await p.evaluate(async (pelicula) => {
      const w = /** @type {any} */ (window), C = w.cuentas, /** @type {string[]} */ mal = [];
      let n = 0, miradas = 0;
      await w.corre(8);
      C.alAcabar = (/** @type {any} */ e) => { if (++n % 7) return; const r = C.atrasadas(e); miradas++; if (r.mal.length && mal.length < 6) mal.push(`${r.mal.length} piezas: ${r.mal.slice(0, 3).join(' · ')}`); };
      if (pelicula) document.dispatchEvent(new CustomEvent('libro:llegada', { detail: {} }));
      for (let i = 0; i < 40; i++) { await w.corre(1.2, 60); await w.__aguarda(10); }
      return { mal, miradas, abierta: Boolean(document.querySelector('#d-pelicula[open]')) };
    }, ruta === '/');
    assert.deepEqual(r.mal, [], `${mundo}, ${donde}: piezas dibujadas donde no van`);
    assert.ok(r.miradas > 60 && r.abierta === (ruta === '/'), `${mundo}, ${donde}: no corrió (${r.miradas} cuadros)`);
    console.log(`${mundo}, ${donde}: ${r.miradas} cuadros mirados, todo en su sitio (${seg()} s)`);
    await cerrar();
  }
} finally { await b.close(); s.parar(); }
console.log(`cuentas_del_valle, ${mundo}: bien (${seg()} s)`);
