// (680, 686) La tele sin valle en 3D: el saldo y, en la foto del letrero o en dos renglones, la hora con el precio y lo que se turna. En todos los tamaños, con cada turno y en los nueve sitios a los que se corre el saldo
// no se tapa nada; se dice todo lo que se sabe y nada de lo que no; y lo que se está leyendo al llegar una compra se quita al salir. Sustituye a 357, 358, 363 y 364.
//   node tests/tele_despejada.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { sinTapar } from './tele_leida.mjs';

/** De los módulos de la página, los que se tocan. @param {import('playwright').Page} p */
const presta = (p) => p.evaluate(async () => {
  const mod = (/** @type {string} */ k) => import(`/${k}.js?${document.querySelector('link[href^="/estado.js"]')?.getAttribute('href')?.split('?')[1]}`);
  const [tv, letrero, { S, R }, { tele }] = await Promise.all(['tv', 'tv-letrero', 'estado', 'tresd'].map(mod));
  Object.assign(window, { prueba: { tv, letrero, S, R, tele } });
});
/** Espera a que la montaña sea la de este tamaño y «Tú» esté en su sitio. @param {import('playwright').Page} p @param {number} width */
const quieta = (p, width) => p.waitForFunction((w) => document.querySelector('#montana > svg[role="img"]')?.getAttribute('viewBox')?.split(' ')[2] === String(w) && !document.querySelector('#m-yo.anda') && document.querySelector('#tv-turno > *'), width);
const b = await chromium.launch(), s = await servidor('portafolio');
try {
  // ── Un libro de día, en trece tamaños: del teléfono a una tele de 4K ──
  const { p, abrir, cerrar } = await pagina(b, s.url, { width: 390, height: 844, dia: '2026-12-14', hora: '13', lector: true, efectos: 'ninguno' });
  await p.clock.setFixedTime(new Date('2026-12-14T19:12:00Z'));
  await abrir('/?motor=svg#tv');
  await p.waitForSelector('#tv-turno > *', { state: 'attached' });
  await presta(p);
  await p.waitForFunction(() => /** @type {any} */ (window).prueba.S.red?.bloque && document.fonts.status === 'loaded');
  const TODO = [/^Hoy valen \$/, /^Compra \+[\d,]+ sats$/, /^Faltan [\d,]+/, /^Resultado [+−]\$/, /^Bloque [\d,]+$/, /^Lunes 14 dic$/, /^El bloque llegó/, /^Compra del /, /en una hora$/, /^Resultado [+−][\d.]+%$/, /^Ajuste /, /^Bloque 1M/, /^Halving /];
  for (const [width, height] of [[390, 844], [320, 568], [360, 740], [768, 1024], [844, 390], [568, 320], [1024, 570], [1024, 768], [1280, 720], [1366, 768], [1920, 1080], [2560, 1440], [3840, 2160]]) {
    await p.setViewportSize({ width, height });
    await quieta(p, width);
    const r = await sinTapar(p, true), falta = TODO.filter((q) => !r.dichos.some((x) => q.test(x)));
    assert.deepEqual([r.fallos, r.vistas], [[], ['saldo', 'fija', 'turno']], `${width}×${height}: ${r.txt}`);
    // (686) Apaisada y desde 1000 px, en la foto del letrero, si cabe (a 1024 × 570, justo no); más chica o de pie, bajo el saldo.
    if (width !== 1024) assert.equal(await p.evaluate(() => document.documentElement.dataset.tvDatos), width > 1024 ? 'foto' : 'cielo', `${width}×${height}: dónde se lee`);
    assert.deepEqual(falta, [], `${width}×${height}: se dice todo (${r.dichos.join(' · ')})`);
    assert.match(r.fija, /^1:00 p\. m\.BTC \$[\d,]+$/);
    // Cada diez minutos el saldo se corre unos píxeles; en las esquinas de ese recorrido, tampoco.
    for (const [x, y] of [[12, 12], [-12, 12], [-12, 0], [12, 0]]) {
      await p.evaluate(([dx, dy]) => { const e = document.documentElement.style; e.setProperty('--tv-dx', `${dx}px`); e.setProperty('--tv-dy', `${dy}px`); }, [x, y]);
      assert.deepEqual((await sinTapar(p)).fallos, [], `${width}×${height}, corrido ${x},${y}`);
    }
    await p.evaluate(() => { for (const v of ['--tv-dx', '--tv-dy']) document.documentElement.style.removeProperty(v); });
  }
  console.log('680 · trece tamaños, todos los turnos y las cuatro esquinas: nada tapa nada');

  // ── Lo que se sabe se dice; lo que no, no tiene turno ──
  // La app vuelve a pedir el precio cada 30 segundos y el libro cada minuto. Si esa respuesta llega entre el cambio y la lectura, borra lo que aquí se simula: desde aquí, ninguna llega.
  await p.route('**/api/**', () => {});
  await p.setViewportSize({ width: 1280, height: 720 });
  await quieta(p, 1280);
  const dichos = async (/** @type {(q: any) => void} */ cambia) => { await p.evaluate(cambia, await p.evaluateHandle(() => /** @type {any} */ (window).prueba)); return (await sinTapar(p, true)).dichos; };
  const red = (/** @type {string[]} */ l) => l.filter((x) => /bloque|ajuste|halving/i.test(x));
  assert.ok((await dichos(({ S }) => { S.redRecibida = Date.now(); S.red.hora = Array(19).fill(S.red.ahora); })).includes('19 bloques en una hora'));
  assert.ok((await dichos(({ S }) => { S.red.hora = [S.red.ahora]; })).includes('1 bloque en una hora'));
  assert.ok((await dichos(({ S }) => { S.red.hora = []; })).includes('0 bloques en una hora'));
  assert.deepEqual(red(await dichos(({ S }) => { S.red.estado = 'sin-conexion'; S.red.edad = 600; })), [], 'con el nodo caído, la red no tiene turno');
  const viejo = await dichos(({ S }) => { S.viejo = true; });
  assert.ok(viejo.some((x) => /^Precio de las \d{1,2}:\d\d/.test(x)) && !viejo.some((x) => /desde ayer$/.test(x)), `el precio viejo dice de qué hora es (${viejo.join(' · ')})`);
  const sin = await dichos(({ S, R }) => { S.precio = null; R.gan = R.pct = null; });
  assert.ok(sin.includes('El precio no ha llegado') && !sin.some((x) => /^Hoy valen|^Resultado/.test(x)), `sin precio (${sin.join(' · ')})`);
  assert.match(await p.innerText('#tv-fija'), /—$/);
  console.log('680 · con 19 bloques, uno, ninguno, el nodo caído, el precio viejo y sin precio');

  // ── Llega una compra: se dice enseguida y, al salir de la tele, no queda nada ──
  await p.evaluate(() => { const { tv, R } = /** @type {any} */ (window).prueba; tv.fiestaTV(R.sats - 5000, 5000); });
  assert.match((await sinTapar(p)).turno, /^Compra \+[\d,]+ sats$/);
  assert.equal(await p.evaluate(() => /** @type {any} */ (window).prueba.letrero.compraReciente()), true);
  // (682) Si con ella se llega a una meta, primero la meta y después la compra; una meta sola también tiene su turno.
  assert.deepEqual(await p.evaluate(() => {
    const { tv, letrero, R } = /** @type {any} */ (window).prueba, l = [], lee = (/** @type {number} */ s) => { letrero.pintaLetrero(Date.now() + s * 1000); l.push(document.querySelector('#tv-turno > :last-child')?.textContent?.replace(/[\d,]+ sats/, 'N sats')); };
    tv.salirTV(); tv.entrarTV(); tv.fiestaTV(990_000, R.sats - 990_000); lee(5); lee(25); lee(59);
    tv.salirTV(); tv.entrarTV(); tv.metaTV({ meta: 1e6 }); lee(5); tv.fiestaTV(R.sats - 5, 5); lee(5);
    return l;
  }), ['Se llegó a 1M', 'Compra +N sats', 'Compra +N sats', 'Se llegó a 1M', 'Compra +N sats']);
  // (683) El cartero, con un letrero de mentira: sale una vez por hora desde y veinte, y no de noche, ni a la hora del farolero, ni cuando se está leyendo otra cosa. La tabla gira al colgarla.
  assert.deepEqual(await p.evaluate(() => {
    const W = /** @type {any} */ (window), { tv, letrero, tele } = W.prueba, C = W.libroCielo, antes = C.hora, dicho = /** @type {string[]} */ ([]), sale = /** @type {number[]} */ ([]);
    let h = 0, puede = true;
    tv.salirTV(); tv.entrarTV();
    Object.assign(tele, { letrero: { puesto: true, ve() {}, fijo() {}, dice: (/** @type {any[]} */ q) => dicho.push(q[0][0]) }, claro: () => 'a', reparte: (/** @type {() => void} */ f) => { if (puede) { sale.push(h); f(); } return puede; } });
    const a = (/** @type {number} */ x) => { h = x; C.hora = () => x; letrero.pintaLetrero(); };
    for (const x of [4.5, 10.1]) a(x);
    puede = false; a(10.35); puede = true; // no podía: lo intenta otra vez
    for (const x of [10.4, 10.6, 11.1]) a(x);
    const gira = dicho.at(-1);
    tv.salirTV(); tv.entrarTV(); // se acabó lo que se estaba leyendo
    for (const x of [17.45, 18.2, 18.4]) a(x);
    tv.salirTV(); tv.entrarTV();
    a(22.5);
    C.hora = antes; Object.assign(tele, { letrero: null, claro: null, reparte: null }); letrero.pintaLetrero(Date.now(), true);
    return [sale, gira];
  }), [[10.4, 18.4], 'compra']);
  await p.evaluate(() => /** @type {any} */ (window).prueba.tv.salirTV());
  assert.deepEqual(await p.evaluate(() => [document.querySelector('#tv-turno')?.childElementCount, /** @type {any} */ (window).prueba.letrero.compraReciente(), document.documentElement.hasAttribute('data-tv-datos')]), [0, false, false]);
  assert.ok(await p.isHidden('#tv-fija') && await p.isHidden('#tv-turno') && await p.isHidden('#tv-vuelo'));
  console.log('680 · la compra que llega y la meta a la que se llegó se dicen, y al salir se quita');
  await cerrar();

  // ── Nochebuena, de noche y en claro sobre el cielo: tampoco se cruza con el papel picado ni con la luna ──
  {
    const dia = '2026-12-24', q = await pagina(b, s.url, { width: 1280, height: 720, dia, hora: '20', tema: 'oscuro', lector: true, efectos: 'ninguno', config: { delDia: dia } });
    await q.p.clock.setFixedTime(new Date(`${dia}T20:12:00-06:00`));
    await q.abrir('/?motor=svg#tv');
    for (const [width, height] of [[1280, 720], [1920, 1080], [960, 540], [1366, 768]]) {
      await q.p.setViewportSize({ width, height });
      await quieta(q.p, width);
      const r = await sinTapar(q.p, true);
      assert.deepEqual(r.fallos, [], `Nochebuena a ${width}: ${r.txt}`);
      await q.p.evaluate(() => document.fonts.ready);
      await q.foto(`tele-nochebuena-${width}`);
    }
    await q.cerrar();
  }
  // ── Un libro vacío: la tabla nunca queda en blanco ──
  const v = await servidor('vacio');
  try {
    const q = await pagina(b, v.url, { width: 1920, height: 1080, hora: '10', lector: true, efectos: 'ninguno' });
    await q.abrir('/?motor=svg#tv');
    await quieta(q.p, 1920);
    const r = await sinTapar(q.p, true);
    assert.deepEqual(r.fallos, [], `libro vacío: ${r.txt}`);
    assert.ok(r.dichos.includes('Todavía no hay compras') && r.dichos.every(Boolean) && !r.dichos.some((x) => /^Hoy valen|^Resultado|^Compra/.test(x)), `libro vacío (${r.dichos.join(' · ')})`);
    await q.cerrar();
  } finally { v.parar(); }
  console.log('680 · Nochebuena y un libro vacío');
} finally { await b.close(); s.parar(); }
