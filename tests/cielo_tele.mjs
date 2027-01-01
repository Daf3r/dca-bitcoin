// (816) Nada estorba en la tele. En la portada, lo que se lee arriba tiene detrás solo cielo: ni un castillo, ni una isla, ni un monte, en ventanas de todas las formas; y desde 740 px de ancho, acostada,
// lo demás lo dice el letrero del prado, que no se sale de lo que ninguna tele recorta ni les tapa las patas a los que andan por ahí. Mientras la cámara pasea no hay ni una letra encima; al volver, el saldo
// ya está a plena vista antes de que la cámara se pare. Y quien lo oye con lector de pantalla lo tiene siempre. Con el valle de verdad, sin pintar un píxel.
//   node tests/cielo_tele.mjs        · MUNDO=reino, remiendo, tortuga o islas
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, SIN_FUNCION, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const mundo = process.env.MUNDO || 'valle', b = await chromium.launch(), s = await servidor('anio');
/** Las ventanas y dónde se lee en cada una. */
const VENTANAS = /** @type {[number, number, string][]} */ ([[1280, 720, 'prado'], [800, 450, 'prado'], [960, 540, 'prado'], [1000, 562, 'prado'], [844, 390, 'prado'], [1700, 780, 'prado'], [1920, 1080, 'prado'], [600, 338, 'cielo'], [568, 320, 'cielo'], [390, 844, 'cielo'], [768, 1024, 'cielo']]);
/** Lo que se ve escrito en este momento, con su sitio: solo lo que de verdad se nota. */
const LETRAS = () => [...document.querySelectorAll('#s-saldo-v, #tv-fija, #tv-turno > :last-child, #tv-cartel > *, #tv-vuelo:not([hidden]) p')].flatMap((e) => {
  let ve = 1;
  for (let q = /** @type {Element | null} */ (e); q; q = q.parentElement) ve *= +getComputedStyle(q).opacity;
  const r = e.getBoundingClientRect();
  return ve > 0.02 && r.width && e.textContent?.trim() ? [{ que: e.id || e.parentElement?.id || e.className, ve, caja: [r.left, r.top, r.right, r.bottom] }] : [];
});
const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1280, height: 720, hora: '9.5', dia: '2026-12-30', hoy: '2026-12-30', config: { tresd: '3d' } });
p.setDefaultTimeout(90_000);
await p.addInitScript(SIN_FUNCION);
try {
  for (const f of [sinTarjeta, appSinTarjeta]) await p.addInitScript(f);
  await p.route('**/tele-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = suyo;', 'valle = window.__valle = suyo;') }); });
  await abrir(`/${mundo === 'valle' ? '' : `?mundo=${mundo}`}#tv`);
  await p.waitForFunction(() => /** @type {any} */ (window).__valle?.tele.letrero?.puesto);
  await p.evaluate(async () => { const w = /** @type {any} */ (window); w.__tele = (await import(performance.getEntriesByType('resource').map((e) => e.name).find((n) => n.includes('/tresd.js')) ?? '')).tele; });
  const enCasa = () => p.evaluate(() => /** @type {any} */ (window).__tele.ir('portada', 0.01));
  const mal = [];
  let aire = '';
  // Lo que cuesta mirarlo: se hace una vez por ventana, y no se tiene que notar.
  const cuesta = await p.evaluate(() => { const t = performance.now(); /** @type {any} */ (window).__valle.tele.cielo(60, 90, 400, 120); return Math.round(performance.now() - t); });
  for (const [width, height, donde] of VENTANAS) {
    const que = `${mundo}, ${width}×${height}`;
    await p.setViewportSize({ width, height });
    await enCasa();
    await p.waitForFunction((d) => { const w = /** @type {any} */ (window), r = document.documentElement; return r.dataset.tvDatos === d && !r.hasAttribute('data-tv-pasea') && w.__valle.enPortada && w.__valle.tele.va === 1 && (d === 'cielo' || w.__valle.tele.letrero.en?.claro === w.__tele.claro()); }, donde).catch(() => assert.fail(`${que}: no se lee en el ${donde}`));
    // Lo que se va y lo que llega, ya asentado.
    await p.waitForFunction((d) => { const o = (/** @type {string} */ q) => +getComputedStyle(/** @type {Element} */ (document.querySelector(q))).opacity; return o('.escena > .saldo') === 1 && o('#tv-fija') === Number(d === 'cielo') && o('#tv-turno') === Number(d === 'cielo' && !document.documentElement.hasAttribute('data-tv-corto')) && !document.querySelector('.tvt-va') && (d === 'prado' || document.documentElement.hasAttribute('data-tv-corto') || o('#tv-turno > :last-child') === 1) && (innerWidth > innerHeight || !document.documentElement.hasAttribute('data-tv-corto')); }, donde);
    const letras = await p.evaluate(LETRAS);
    assert.ok(letras.some((l) => l.que === 's-saldo-v') && (donde === 'prado' || letras.some((l) => l.que === 'tv-fija')), `${que}: el saldo se lee y, sin letrero, también la hora y el precio`);
    for (const { que: q, caja } of letras) {
      // Por franjas, para no saltarse la punta de una torre.
      const [x0, y0, x1, y1] = caja, limpio = await p.evaluate(([a, c, d, e]) => [0, 1, 2, 3].every((i) => /** @type {any} */ (window).__valle.tele.cielo(a + ((d - a) * i) / 4, c, a + ((d - a) * (i + 1)) / 4, e)), [x0, y0, x1, y1]);
      if (!limpio) mal.push(`${que}: detrás de «${q}» no hay solo cielo`);
    }
    if (height > width && !letras.some((l) => l.que === 'tv-turno')) mal.push(`${que}: de pie cabe el tercer renglón`);
    if (donde !== 'prado') continue;
    const mira = (anda = 0.25) => p.evaluate((lento) => {
      const v = /** @type {any} */ (window).__valle, c = v.tele.caja, fuera = (/** @type {any} */ q) => { const a = v.tele.enPantalla(q.x - q.alto * 0.36, q.y, q.z), z = v.tele.enPantalla(q.x + q.alto * 0.36, q.y + q.alto, q.z); return (Math.max(0, Math.min(z[0], c[2]) - Math.max(a[0], c[0])) * Math.max(0, Math.min(a[1], c[3]) - Math.max(z[1], c[1]))) / ((z[0] - a[0]) * (a[1] - z[1])); };
      v.tele.actos();
      v.tele.mirones.mira();
      return { cajas: ['a', 'b', 'c'].map((k) => /** @type {[string, number[]]} */ ([k, v.tele.orillas(k).map((/** @type {number} */ q, /** @type {number} */ i) => q / (i % 2 ? innerHeight : innerWidth))])), tapa: v.tele.mirones.gente.filter((/** @type {any} */ q) => q.x > -14 && q.z > 90 && q.z < v.tele.letrero.en.z && q.anda < lento).map((/** @type {any} */ q) => [q.quien, +fuera(q).toFixed(2)]).filter((/** @type {any[]} */ q) => q[1] > 0.12) };
    }, anda);
    let { cajas, tapa } = await mira();
    // A quien va de paso lo tapa un momento, y ya: cuenta quien sigue ahí. En las islas, el que les da la lección a los hermanos llega, se para medio minuto detrás del letrero y se va; con una sola
    // mirada, esto salía bien o mal según el segundo en que tocara. Quien solo se mueve sigue contando: se tiene que haber ido.
    for (let i = 0; tapa.length && i < 15; i++) {
      await p.waitForTimeout(6000);
      await enCasa();
      await p.waitForFunction(() => { const v = /** @type {any} */ (window).__valle; return v.enPortada && v.tele.va === 1 && v.tele.letrero.puesto; });
      const quienes = new Set((await mira(99)).tapa.map(([q]) => q));
      tapa = tapa.filter((/** @type {any[]} */ [q]) => quienes.has(q));
    }
    // Con el farolito a la izquierda; de la tabla de abajo a los pies van unos centímetros de poste y de pasto. (859) En lo peor del vaivén: la cámara se mece en ciclos de casi un minuto, y en un solo instante a veces cabía y a veces no.
    // Y en los tres claros donde se puede plantar, no solo en el de hoy.
    for (const [k, caja] of cajas) if (caja[0] < 0.03 || caja[2] > 0.97 || caja[3] > 0.985) mal.push(`${que}: en el claro ${k}, el letrero se sale (${caja.map((x) => x.toFixed(3))})`);
    if (width === 800) aire = cajas.map(([k, caja]) => `${k} ${((0.985 - caja[3]) * 100).toFixed(2)} %`).join(', ');
    if (tapa.length) mal.push(`${que}: el letrero tapa a ${tapa.join(' y a ')}`);
  }
  // De paseo: ni una letra en ningún cuadro; y el saldo, para quien lo oye, sigue ahí.
  await p.setViewportSize({ width: 1280, height: 720 });
  await enCasa();
  await p.waitForFunction(() => /** @type {any} */ (window).__valle.tele.letrero.puesto && !document.documentElement.hasAttribute('data-tv-pasea'));
  const viaje = (/** @type {string} */ a) => p.evaluate(({ a, LETRAS }) => new Promise((ya) => {
    const w = /** @type {any} */ (window), lee = new Function(`return (${LETRAS})()`), l = /** @type {any[]} */ ([]);
    let queda = 25;
    w.__tele.ir(a, 1);
    const mira = () => {
      const letras = lee(), va = w.__valle.tele.va;
      l.push({ va, falta: w.__valle.tele.faltan, letras: letras.map((/** @type {any} */ q) => q.que), saldo: letras.find((/** @type {any} */ q) => q.que === 's-saldo-v')?.ve ?? 0, prado: w.__valle.tele.letrero.puesto });
      if (va === 1) queda--;
      if (queda) requestAnimationFrame(mira); else ya(l);
    };
    requestAnimationFrame(mira);
  }), { a, LETRAS: LETRAS.toString() });
  const ida = /** @type {any[]} */ (await viaje('plaza')), lejos = ida.filter((q) => q.va > 0.5);
  if (lejos.length < 10 || lejos.some((q) => q.letras.length)) mal.push(`${mundo}: de paseo no hay letras encima (${[...new Set(lejos.flatMap((q) => q.letras))]})`);
  const oye = await p.evaluate(() => { const e = /** @type {HTMLElement} */ (document.querySelector('#s-saldo-v')); return { dice: e.innerText, oculto: Boolean(e.closest('[aria-hidden="true"], [hidden]')), visible: getComputedStyle(e).visibility }; });
  assert.ok(/\d/.test(oye.dice) && !oye.oculto && oye.visible === 'visible', `${mundo}: de paseo, el saldo se sigue oyendo (${JSON.stringify(oye)})`);
  // Si alguien se para detrás del letrero, se muda al otro claro; pero nunca a la vista, y una vez mudado no regresa a los pocos minutos.
  const conAlguien = (/** @type {string} */ donde) => p.evaluate((k) => {
    const v = /** @type {any} */ (window).__valle, m = v.tele.mirones, de = v.tele.letrero, [a, b] = de.caja(k).map((/** @type {any} */ q) => q.toArray()), otro = { quien: 'alguien', x: (a[0] + b[0]) / 2, y: a[1], z: a[2] - 4, alto: 3, anda: 0 };
    m.mira();
    const antes = m.gente.splice(0, m.gente.length, otro), claro = v.tele.claro;
    m.gente.splice(0, 1, ...antes);
    return claro;
  }, donde);
  const lejosDe = [await conAlguien('b'), await conAlguien('a')];
  assert.deepEqual(lejosDe, ['a', 'b'], `${mundo}: con la cámara lejos, el letrero se va al claro libre`);
  // Se mudó dos veces a espaldas de la tele: aquí se le dice al letrero, como hace ella al pintar (tv-letrero.js: planta). Si no, unas veces llegaba antes la cámara.
  await p.evaluate(() => { const v = /** @type {any} */ (window).__valle; v.tele.letrero.ve(v.tele.claro); });
  const vuelta = /** @type {any[]} */ (await viaje('portada')), llega = vuelta.find((q) => q.saldo > 0.95);
  if (!(llega?.va < 1)) mal.push(`${mundo}: al volver, el saldo está a plena vista antes de que la cámara se pare`);
  if (vuelta.some((q) => q.falta > 1.6 && q.letras.length)) mal.push(`${mundo}: al volver, el saldo no sale antes de que se vea el cielo`);
  if (!vuelta.find((q) => q.va === 1)?.prado) mal.push(`${mundo}: al llegar, el letrero ya está plantado`);
  await p.waitForFunction(() => { const v = /** @type {any} */ (window).__valle; return v.enPortada && v.tele.va === 1 && v.tele.letrero.puesto; });
  const aqui = await p.evaluate(() => /** @type {any} */ (window).__valle.tele.letrero.en.claro);
  assert.equal(await conAlguien(aqui), aqui, `${mundo}: a la vista, el letrero no se muda aunque alguien llegue`);
  assert.deepEqual(mal, []);
  console.log(`OK 816 · ${mundo}: en la tele nada estorba: ${VENTANAS.length} ventanas con el cielo limpio, y el paseo sin una letra encima (mirarlo tarda ${cuesta} ms). A 800×450, al letrero le sobra abajo, en cada claro: ${aire}`);
} finally { await cerrar(); s.parar(); await b.close(); }
