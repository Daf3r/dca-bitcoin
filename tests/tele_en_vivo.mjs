// (802 a 804) La tele en vivo: «La cámara del tiempo», «Cuesta abajo» y «Una luz por cada semana», con el valle de verdad, sin pintar un píxel y con un reloj parejo: cada cuadro son
// 50 ms, tarde lo que tarde. Que de una escena se vuelva siempre a hoy: al acabar, si entra una compra en cualquier segundo y si se sale de la tele. Y de paso, que la cámara no dé tirones y
// que ningún cuadro pase de 320 dibujos.
//   node tests/tele_en_vivo.mjs            · MUNDO=reino, remiendo, tortuga o islas
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const RELOJ = () => {
  const pide = window.requestAnimationFrame.bind(window), pon = window.setTimeout.bind(window), quita = window.clearTimeout.bind(window), cola = new Map(), t = () => k * 50;
  let k = 0, visto = -1, id = 1e9;
  performance.now = t;
  // La hora de la máquina se queda en un minuto sin turno: si no, uno de cada quince arranques se encuentra con el suyo ya empezado.
  const hoy = Date.now(), quieta = hoy - (hoy % 600e3) + 90e3;
  Date.now = () => quieta;
  window.setTimeout = /** @type {any} */ ((/** @type {any} */ f, ms = 0, /** @type {any[]} */ ...a) => { if (ms < 40 || typeof f !== 'function') return pon(f, ms, ...a); cola.set(++id, [t() + ms, f, a]); return id; });
  window.clearTimeout = (i) => { cola.delete(i); quita(i); };
  window.requestAnimationFrame = (f) => pide((r) => { if (r !== visto) { visto = r; k++; for (const [i, [d, g, a]] of [...cola]) if (t() >= d && cola.delete(i)) g(...a); } f(t()); });
  const late = () => pide(() => { window.requestAnimationFrame(() => {}); late(); });
  late();
  // Los dibujos de cada cuadro: los que se le piden a la tarjeta de mentira.
  const w = /** @type {any} */ (window), hace = w.sinTarjeta;
  w.__dibujos = 0;
  w.sinTarjeta = (/** @type {any} */ c) => { const gl = hace(c), cuenta = () => { w.__dibujos++; }; return new Proxy(gl, { get: (o, q) => (typeof q === 'string' && /^draw(Elements|Arrays)/.test(q) ? cuenta : o[q]) }); };
};
/** Lo que se ve de una escena, cuadro a cuadro: `window.__acta`. Se empieza con `empieza()`. */
const APUNTA = () => {
  const w = /** @type {any} */ (window), v = () => w.__valle;
  w.empieza = () => { w.__acta = { segundos: 0, dibujos: 0, cuando: 0, tiron: 0, donde: 0, aquel: '', faroles: -1, cuadro: false, fin: false, juntos: 9, quienes: '', familia: 0 }; w.__van = 0; let antes = null, de = performance.now(), visto = false; const mio = w.__acta; w.__dibujos = 0;
    const mira = () => {
      if (mio.fin || mio !== w.__acta) return;
      requestAnimationFrame(mira);
      const e = v()?.tele.escena, q = e?.pose, t = (performance.now() - de) / 1000;
      if (w.__dibujos > mio.dibujos) Object.assign(mio, { dibujos: w.__dibujos, cuando: t });
      w.__dibujos = 0;
      mio.cuadro ||= !document.querySelector('#tv-marco')?.hasAttribute('hidden');
      if (w.__tele.pasado) mio.aquel = w.__tele.pasado.dia().hoy;
      // (809) Los seis del recuerdo: nadie se mete en nadie, ni al cruzarse. Lo que hay entre dos, en partes de lo que miden juntos.
      const familia = Object.entries(e?.conTu ?? {});
      mio.familia = Math.max(mio.familia, familia.length);
      familia.forEach(([a, A], i) => familia.slice(i + 1).forEach(([b, B]) => { const l = Math.hypot(...[0, 1, 2].map((k) => A.p[k] - B.p[k])) / (A.L + B.L); if (l < mio.juntos) Object.assign(mio, { juntos: l, quienes: `${a} y ${b}` }); }));
      if (q) {
        visto = true;
        mio.segundos = t;
        // Cuánto cambia lo que se ve de un cuadro al siguiente: lo que gira la mirada y lo que se corre la cámara, según lo cerca que está de lo que mira.
        const p = [q.p.x, q.p.y, q.p.z], o = [q.o.x, q.o.y, q.o.z], l = Math.hypot(...o.map((x, i) => x - p[i])), d = o.map((x, i) => (x - p[i]) / l);
        if (antes) { const n = Math.hypot(...d.map((x, i) => x - antes.d[i])) + Math.hypot(...p.map((x, i) => x - antes.p[i])) / l, a = antes.n ?? n; if (Math.abs(n - a) > mio.tiron) { mio.tiron = Math.abs(n - a); mio.donde = t; } antes = { p, d, n }; } else antes = { p, d, n: null };
      } else if (visto && !document.documentElement.hasAttribute('data-tv-vuela')) mio.fin = true;
    };
    mira(); };
  /** Dónde va «Tú», medido desde la bandera de la cumbre: la cámara de la tele nunca se queda quieta del todo. */
  w.__tu = () => { const c = v().proyecta('bcima'); return v().cabezaTu()[0].slice(0, 2).map((/** @type {number} */ x, /** @type {number} */ i) => x - c[i]); };
};
const b = await chromium.launch(), mundo = process.env.MUNDO || 'valle';
async function tele(/** @type {string} */ url, hora = 10, dia = '2026-03-10') {
  const { p, abrir, cerrar } = await pagina(b, url, { width: 1920, height: 1080, hora, dia, config: { tresd: '3d', 'tv.atardecer': '2026-03-10' } }); // hoy el de las seis ya se vio: que empiece cuando se le pida
  p.setDefaultTimeout(100_000);
  for (const f of [sinTarjeta, appSinTarjeta, RELOJ, APUNTA]) await p.addInitScript(f);
  await p.route('**/tele-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = suyo;', 'valle = window.__valle = suyo;').replace('reloj = window.setInterval(paso, 1000);', 'window.__paso = paso; window.__parrilla = parrilla;') }); });
  await abrir('/#tv');
  await p.evaluate(async () => {
    const w = /** @type {any} */ (window), de = (/** @type {string} */ n) => performance.getEntriesByType('resource').map((r) => r.name).find((x) => x.includes(n));
    w.__tele = (await import(/** @type {string} */ (de('/tresd.js')))).tele;
    w.__R = (await import(/** @type {string} */ (de('/estado.js')))).R;
  });
  await p.waitForFunction(() => window.__tele.turno && window.__tele.letrero?.en && window.__R.items?.length && window.__valle.tele.va === 1);
  await p.evaluate(async () => {
    const w = /** @type {any} */ (window), n = /** @type {string} */ (performance.getEntriesByType('resource').map((r) => r.name).find((x) => x.includes('/tele-recuerdos.js')));
    w.__recuerdos = (await import(n)).recuerdosDelLibro(w.__R.items, '2026-12-12');
    w.__alto = w.__tu();
  });
  return { p, cerrar };
}
/** Todo está como antes de empezar. */
const ENCASA = () => {
  const w = /** @type {any} */ (window), v = w.__valle, l = [];
  if (w.__tele.pasado) l.push('sigue siendo aquel día');
  if (v.tele.escena) l.push('la escena no se fue');
  if (document.documentElement.hasAttribute('data-tv-vuela')) l.push('la pantalla cree que aún vuela');
  if (v.vista !== 'portada') l.push(`la cámara está en ${v.vista}`);
  const es = w.__tu();
  if (es.some((/** @type {number} */ x, /** @type {number} */ i) => Math.abs(x - w.__alto[i]) > 8)) l.push(`«Tú» no volvió a su sitio: ${es}, y era ${w.__alto}`);
  if (!document.querySelector('#tv-marco')?.hasAttribute('hidden')) l.push('hay un cuadro encima');
  return l;
};
const acaba = (/** @type {import('playwright').Page} */ p) => p.waitForFunction(() => /** @type {any} */ (window).__acta.fin).then(() => p.evaluate(() => /** @type {any} */ (window).__acta));
/** Pide una escena: el recuerdo `cual` del libro o una por su nombre. */
const pide = (/** @type {import('playwright').Page} */ p, /** @type {string | number} */ cual) => p.evaluate((c) => { const w = /** @type {any} */ (window); w.empieza(); return w.__tele.envivo(typeof c === 'number' ? w.__recuerdos[c] : c); }, cual);
/** Pasan `seg` segundos del reloj de la página. */
const pasan = (/** @type {import('playwright').Page} */ p, /** @type {number} */ seg) => p.evaluate((n) => { const de = performance.now(); return new Promise((ya) => { const m = () => (performance.now() - de > n * 1000 ? ya(0) : requestAnimationFrame(m)); m(); }); }, seg);
/** Cada escena, a qué hora se prueba, cuánto dura y en qué segundos entra una compra. (809) */
const ESCENAS = /** @type {[string | number, number, number[], number[][]][]} */ ([[1, 10, [25, 31], [[2, 22], [12, 26]]], ['cuestaAbajo', 10, [34, 43], [[2, 38], [12, 25]]], ['luzPorSemana', 20, [34, 43], [[2, 38], [12, 25]]]]);
const s = await servidor('anio');
/** La escena entera, y el turno. */
async function entera(/** @type {string | number} */ cual, /** @type {number} */ hora, /** @type {string} */ nombre, /** @type {number[]} */ dura) {
  const { p, cerrar } = await tele(s.url, hora);
  assert.ok(await pide(p, cual), `${nombre}: empieza`);
  const a = await acaba(p);
  assert.deepEqual(await p.evaluate(ENCASA), [], `${nombre}, al acabar`);
  assert.ok(a.segundos > dura[0] && a.segundos < dura[1], `${nombre}: dura entre ${dura.join(' y ')} s, y no ${a.segundos} s`);
  assert.ok(a.dibujos > 60 && a.dibujos <= 320, `${nombre}: ningún cuadro pasa de 320 dibujos (${a.dibujos}, a los ${a.cuando.toFixed(1)} s)`);
  assert.ok(a.tiron < 0.02, `${nombre}: la cámara da un tirón de ${a.tiron.toFixed(4)} a los ${a.donde.toFixed(1)} s`);
  assert.ok(!a.cuadro, `${nombre}: el valle nunca se tapa`);
  if (cual === 1) {
    assert.equal(a.familia, 6, `${nombre}: están «Tú», los cuatro hermanos y el cachorrito`);
    assert.ok(a.juntos > 0.3, `${nombre}: ${a.quienes} quedan encimados (${a.juntos.toFixed(2)})`);
  }
  if (cual === 1) assert.equal(a.aquel, '2026-01-14', 'la cámara fue al día en que se llegó a los 100k');
  console.log(`${mundo}, ${nombre}: ${a.segundos.toFixed(1)} s, hasta ${a.dibujos} dibujos a los ${a.cuando.toFixed(1)} s, el mayor tirón ${a.tiron.toFixed(4)} a los ${a.donde.toFixed(1)} s`);
  // El turno: a su hora sale lo que dice la parrilla, una sola vez; si ya va empezado, se deja para el siguiente; y mientras hay otra cosa en curso no se pide ningún cuadro.
  assert.deepEqual(await p.evaluate(() => { const t = /** @type {any} */ (window).__tele.turno; return [t({ vuelta: 70, faltaMs: 21_000 }), document.documentElement.hasAttribute('data-tv-vuela')]; }), [true, false], 'un turno a medias no empieza');
  const turnos = await p.evaluate(async (de) => {
    // La parrilla de la propia app: con el mapa, la neblina y lo que pasa en la plaza ese día.
    const w = /** @type {any} */ (window), t = w.__parrilla().find((/** @type {any} */ x) => x.programa && !x.programa.toma && !x.programa.id.startsWith('rato:') && x.min >= de * 60); // las tomas y los ratos, en tomas_tele.mjs
    w.libroCielo.hora = () => (t.min + 0.2) / 60;
    return [w.__tele.turno({ vuelta: 71, faltaMs: 40_000 }), w.__tele.turno({ vuelta: 72, faltaMs: 40_000 })];
  }, hora - 1);
  assert.deepEqual(turnos, [true, true]);
  await p.waitForFunction(() => /** @type {any} */ (window).__valle.tele.escena?.pose);
  // Y se sale de la tele a la mitad, como al abrir las visitas: no queda nada de aquel día.
  await pasan(p, 11);
  await p.evaluate(() => { location.hash = ''; });
  await p.waitForFunction(() => { const w = /** @type {any} */ (window), v = w.__valle; return !document.documentElement.hasAttribute('data-tv') && !w.__tele.turno && !w.__tele.pasado && !v.tele.escena && v.vista === 'portada'; });
  await cerrar();
}
/** Entra una compra a esos segundos: gana ella, y lo que se veía deja el sitio en menos de dos. */
async function conCompras(/** @type {string | number} */ cual, /** @type {number} */ hora, /** @type {string} */ nombre, /** @type {number[]} */ segundos) {
  const { p, cerrar } = await tele(s.url, hora);
  for (const seg of segundos) {
    assert.ok(await pide(p, cual), `${nombre}: empieza`);
    await pasan(p, seg);
    const tarda = await p.evaluate(async () => {
      const w = /** @type {any} */ (window), t = performance.now();
      let sale = 0, llega = 0;
      w.__compra = 0;
      const si = w.__tele.compra({ antes: w.__R.sats - 25_000, alSalir() { sale = performance.now(); }, alLlegar() { llega = performance.now(); }, alVolver() {}, alTerminar() { w.__compra = 3; } });
      await new Promise((ya) => { const m = () => (llega ? ya(0) : requestAnimationFrame(m)); m(); });
      return [si, (sale - t) / 1000, w.__tele.pasado, document.documentElement.dataset.tvVuela, w.__valle.tele.escena?.lleva ?? false];
    });
    assert.ok(tarda[0] && tarda[1] < 2, `${nombre}, compra al segundo ${seg}: espera ${tarda[1]} s`);
    assert.deepEqual(tarda.slice(2), [null, 'compra', false], `${nombre}, compra al segundo ${seg}: cuando sale la cifra ya es hoy`);
    await p.waitForFunction(() => /** @type {any} */ (window).__compra === 3 && !document.documentElement.hasAttribute('data-tv-vuela') && /** @type {any} */ (window).__valle.tele.va === 1);
    assert.deepEqual(await p.evaluate(ENCASA), [], `${nombre}, tras la compra del segundo ${seg}`);
  }
  await cerrar();
}
/** (810) Lo que pasa sin querer, en la tele de la computadora: se mueve el ratón, se abre otra ventana un rato y se vuelve. Nada se corta ni se queda en la pantalla. */
async function sinQuerer() {
  const { p, cerrar } = await tele(s.url), tapa = (/** @type {boolean} */ si) => p.evaluate((x) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => x }); document.dispatchEvent(new Event('visibilitychange')); }, si);
  const camara = () => p.evaluate(() => { const v = /** @type {any} */ (window).__valle; return v.proyecta('bcima').map(Math.round); });
  // El ratón, de esquina a esquina: la cámara ni se entera, y los botones que salen se van solos.
  await p.mouse.move(960, 540);
  await pasan(p, 3);
  const [x0] = await camara();
  await p.mouse.move(1900, 1060);
  await pasan(p, 3);
  const [x1] = await camara();
  assert.ok(Math.abs(x1 - x0) < 8, `el ratón mueve la cámara de la tele: ${Math.abs(x1 - x0)} px`);
  assert.ok(await p.evaluate(() => document.documentElement.hasAttribute('data-tv-activo')), 'al mover el ratón se ve cómo salir');
  await pasan(p, 5);
  assert.ok(await p.evaluate(() => !document.documentElement.hasAttribute('data-tv-activo') && getComputedStyle(document.documentElement).cursor === 'none'), 'y a los pocos segundos no queda ni el puntero');
  // Un recuerdo a medias: medio minuto en otra ventana, con el ratón de por medio, y sigue en el mismo segundo.
  const lleva = () => p.evaluate(() => /** @type {any} */ (window).__valle.tele.escena?.t ?? null);
  assert.ok(await pide(p, 1));
  await pasan(p, 12);
  await tapa(true);
  const iba = await lleva();
  await pasan(p, 30);
  assert.equal(await lleva(), iba, 'con otra ventana encima, el recuerdo espera');
  await tapa(false);
  await p.mouse.move(400, 300);
  await pasan(p, 1);
  const va = await lleva();
  assert.ok(va > iba && va < iba + 2.5, `al volver sigue donde iba: ${iba} y luego ${va}`);
  await acaba(p);
  assert.deepEqual(await p.evaluate(ENCASA), [], 'y acaba como siempre');
  // Si se tarda, al volver ya es hoy: lo dice el reloj de la página o, si el aparato durmió, el de la máquina.
  for (const [seg, salto] of [[95, 0], [5, 600e3]]) {
    assert.ok(await pide(p, 1));
    await pasan(p, 12);
    await tapa(true);
    await pasan(p, seg);
    await p.evaluate((n) => { const d = Date.now(); Date.now = () => d + n; }, salto);
    await tapa(false);
    await pasan(p, 1);
    assert.deepEqual(await p.evaluate(ENCASA), [], `tras ${seg + salto / 1000} s fuera, es hoy`);
    await pasan(p, 1);
  }
  // El paseo: lo que le quedaba a la toma le sigue quedando.
  await p.evaluate(() => /** @type {any} */ (window).__tele.ir('laguna', 1));
  await pasan(p, 20);
  await tapa(true);
  await pasan(p, 70);
  await tapa(false);
  await pasan(p, 2);
  assert.equal(await p.evaluate(() => { const w = /** @type {any} */ (window); w.__paso(); return w.__valle.vista; }), 'laguna', 'al volver, la toma sigue');
  await cerrar();
  console.log('tele_en_vivo: el ratón y las otras ventanas no cortan nada');
}
/** (816) El atardecer de las seis: se hace de noche y vuelve la tarde, pero la hora es la misma y el pueblo sigue en lo suyo. Una compra lo corta. */
async function deSeis() {
  const { p, cerrar } = await tele(s.url, 18.04);
  await pasan(p, 4); // cada mapa trae sus escenas aparte: en el primer segundo la plaza aún no es la suya
  const como = () => p.evaluate(() => { const w = /** @type {any} */ (window), v = w.__valle; return { oscuro: v.tele.oscuro, momento: v.momento, hora: w.libroCielo.hora() }; }), antes = await como();
  assert.ok(await p.evaluate(() => /** @type {any} */ (window).__tele.atardece()), 'a las seis, en la portada, empieza el atardecer');
  const luces = [];
  for (let i = 0; i < 13; i++) { await pasan(p, 1); luces.push((await como()).oscuro); }
  assert.ok(luces.at(-1) > antes.oscuro + 0.3 && luces.every((x, i) => !i || x > luces[i - 1] - 0.01) && Math.max(...luces.map((x, i) => x - (luces[i - 1] ?? antes.oscuro))) < 0.25, `la noche cae poco a poco: ${luces.map((x) => x.toFixed(2)).join(' ')}`);
  const noche = await como();
  assert.deepEqual({ ...noche, oscuro: 0 }, { ...antes, oscuro: 0 }, 'es la misma hora y la plaza sigue en lo suyo');
  await pasan(p, 14);
  assert.ok(Math.abs((await como()).oscuro - antes.oscuro) < 0.02, 'y vuelve la luz de la tarde');
  // La segunda vez lo empieza la propia tele, como cada tarde.
  await p.evaluate(() => localStorage.removeItem('libro.tv.atardecer'));
  await p.waitForFunction(() => localStorage.getItem('libro.tv.atardecer') === '2026-03-10');
  await pasan(p, 8);
  assert.ok((await como()).oscuro > antes.oscuro + 0.05, 'cada tarde empieza solo');
  assert.ok(await p.evaluate(() => { const w = /** @type {any} */ (window); w.__compra = 0; return w.__tele.compra({ antes: w.__R.sats - 25_000, alSalir() {}, alLlegar() {}, alVolver() {}, alTerminar() { w.__compra = 3; } }); }), 'una compra gana también al atardecer');
  await p.waitForFunction(() => /** @type {any} */ (window).__compra === 3);
  assert.ok(Math.abs((await como()).oscuro - antes.oscuro) < 0.02, 'y con ella vuelve la tarde');
  await cerrar();
  console.log(`tele_en_vivo, ${mundo}: el atardecer de las seis mueve solo la luz`);
}
/** (809) «Ver la historia completa»: todos los días del libro, del primero a hoy; las flechas van al de antes y al de después, y Escape vuelve a hoy sin salir de la tele. */
async function laHistoria() {
  const { p, cerrar } = await tele(s.url, 10, '2026-12-12'), aquel = () => p.evaluate(() => /** @type {any} */ (window).__tele.pasado?.dia().hoy ?? 'hoy');
  const dias = await p.evaluate(() => {
    const w = /** @type {any} */ (window);
    w.__dias = [];
    const mira = () => { requestAnimationFrame(mira); const d = w.__tele.pasado?.dia().hoy; if (d && d !== w.__dias.at(-1)) w.__dias.push(d); };
    mira();
    return w.__recuerdos.map((/** @type {any} */ r) => r.fecha);
  });
  assert.ok(dias.length > 2, 'el libro de prueba tiene varios días que recordar');
  const empieza = () => p.evaluate(() => { const w = /** @type {any} */ (window); w.empieza(); return w.__tele.historia(); });
  assert.ok(await empieza(), 'empieza');
  await acaba(p);
  assert.deepEqual(await p.evaluate(() => /** @type {any} */ (window).__dias), dias, 'salen todos, en orden y una sola vez');
  assert.deepEqual(await p.evaluate(ENCASA), [], 'y al acabar es hoy');
  await empieza();
  for (const [tecla, donde] of [['', 0], ['ArrowRight', 1], ['ArrowRight', 2], ['ArrowLeft', 1]]) {
    if (tecla) await p.keyboard.press(String(tecla));
    await p.waitForFunction((d) => /** @type {any} */ (window).__tele.pasado?.dia().hoy === d, dias[Number(donde)]);
    await pasan(p, 2);
    assert.equal(await aquel(), dias[Number(donde)], `${tecla || 'al empezar'}: se queda en ese día`);
    assert.ok(await p.evaluate(() => !document.documentElement.hasAttribute('data-tv-activo')), 'con las flechas no sale ningún botón');
  }
  await p.keyboard.press('Escape');
  await pasan(p, 9);
  assert.deepEqual(await p.evaluate(ENCASA), [], 'Escape vuelve a hoy');
  assert.ok(await p.evaluate(() => document.documentElement.hasAttribute('data-tv')), 'y no sale de la tele');
  await cerrar();
  console.log(`tele_en_vivo: la historia completa, ${dias.length} días`);
}
try {
  if (mundo === 'valle') { await sinQuerer(); await laHistoria(); }
  await deSeis();
  await Promise.all(ESCENAS.flatMap(([cual, hora, dura, compras]) => {
    const nombre = typeof cual === 'number' ? 'la cámara del tiempo' : cual;
    // Cómo se corta una escena es lo mismo en los tres mapas: se prueba en el valle.
    return [entera(cual, hora, nombre, dura), ...(mundo === 'valle' ? compras.map((x) => conCompras(cual, hora, nombre, x)) : [])];
  }));
  console.log(`tele_en_vivo, ${mundo}: bien`);
} finally { await b.close(); s.parar(); }
