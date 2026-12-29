// 495 y 680 · La tele con el valle en 3D: el letrero queda plantado y dice cada turno, la cámara sale de paseo y vuelve, y al irse el valle lo mismo se lee en el cielo.
// Que detrás del saldo solo haya cielo, que «Tú» quepa y que el letrero no se recorte lo mide vuelo_tele.mjs, sin pintar.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';
import { sinTapar } from './tele_leida.mjs';

const b = await chromium.launch();
/** Lo que presta el valle a la tele (el mismo objeto que usa tv.js), a mano en `window.__tele`. Espera a que el valle lo llene. */
const prestado = async (p) => {
  await p.evaluate(async () => {
    const url = performance.getEntriesByType('resource').map((r) => r.name).find((n) => n.includes('/tresd.js'));
    window.__tele = (await import(url)).tele;
  });
  await p.waitForFunction(() => window.__tele.ir);
};
/** Lo que está mal en la portada de la tele: el letrero que falta o se recorta, los renglones del cielo que se ven aunque ya los diga él, o un saldo más ancho que su columna. */
const MAL = () => {
  const mal = [], { letrero } = window.__tele, ve = (s) => +getComputedStyle(document.querySelector(s)).opacity, caja = document.querySelector('.saldo').getBoundingClientRect(), v = document.querySelector('#s-saldo-v').getBoundingClientRect();
  if (!letrero?.en) mal.push('el letrero no está');
  if (document.documentElement.dataset.tvDatos !== 'prado') mal.push('lo que se lee no va en el prado');
  if (ve('#tv-turno') || ve('#tv-fija')) mal.push('dicho dos veces');
  if (v.right > caja.right + 1) mal.push('el saldo se sale de su columna');
  if (!document.querySelector('#tv-turno > :last-child')?.textContent) mal.push('la tabla está en blanco');
  return mal;
};
/** (710) Los dibujos que lleva detrás el saldo a cada hora. La regla del letrero de noche pisaba también la placa del paseo, y salía un letrero entero flotando en el cielo. */
const DETRAS = () => {
  const raiz = document.documentElement, de = raiz.dataset.cielo, l = ['dia', 'atardecer', 'noche'].map((c) => { raiz.dataset.cielo = c; return getComputedStyle(document.querySelector('.escena > .saldo'), '::before').backgroundImage.match(/[\w-]+\.webp/)?.[0] ?? ''; });
  raiz.dataset.cielo = de;
  return l;
};
/** (649) Cuántas veces pinta el valle en cada cuadro de la pantalla: `window.__veces`, una cuenta por cuadro. */
const CUENTA = () => {
  const pide = window.requestAnimationFrame.bind(window); let cuadro = -1;
  /** @type {any} */ (window).__veces = [];
  window.requestAnimationFrame = (f) => {
    const suyo = /valle-3d(-\w+)?\.js/.test(new Error().stack ?? '');
    return pide((t) => { if (suyo) { const l = /** @type {any} */ (window).__veces; if (t !== cuadro) { cuadro = t; l.push(0); } l[l.length - 1]++; } f(t); });
  };
};
try {
  // Pintada de verdad, sin tarjeta gráfica, cada tele tarda minutos. Se pinta la más pequeña; en las otras dos corre todo menos el pincel, que es lo que aquí se comprueba.
  for (const [libro, width, height, hora, pinta] of /** @type {[string, number, number, number, boolean][]} */ ([['anio', 1920, 1080, 10, false], ['milbtc', 1920, 1080, 20, false], ['anio', 1366, 768, 17, true]])) {
    const s = await servidor(libro), { p, abrir, foto, cerrar } = await pagina(b, s.url, { width, height, hora, config: { tresd: '3d' } });
    p.setDefaultTimeout(120000);
    if (!pinta) for (const f of [sinTarjeta, appSinTarjeta]) await p.addInitScript(f);
    await p.addInitScript(CUENTA);
    await p.route('**/tele-3d.js*', async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: (await q.text()).replace('valle = suyo;', 'valle = window.__valle = suyo; window.__lleva = () => ahora() - desde;') }); });
    await abrir('/#tv');
    await p.waitForSelector('html[data-tv][data-tresd]', { state: 'attached' });
    await prestado(p);
    // Brotar le toma 22 cuadros o más, y pintado sin tarjeta cada uno puede pasar de cinco segundos: ahí se planta de una vez. En las otras dos brota solo.
    if (pinta) await p.evaluate(() => window.__tele.letrero.ve(window.__tele.claro(), true));
    await p.waitForFunction(() => window.__tele.letrero?.en);
    // La tele cuenta segundos de verdad: en una máquina lenta la cámara ya salió sola de paseo, y volver cuadro a cuadro toma minutos. Se le pide que vuelva.
    await p.evaluate(() => window.__tele.ir('portada', 0.01));
    await p.waitForFunction(() => !document.documentElement.hasAttribute('data-tv-pasea'));
    await p.waitForFunction(() => +getComputedStyle(document.querySelector('#tv-fija')).opacity === 0);
    assert.deepEqual(await p.evaluate(MAL), [], `${libro} a ${width}`);
    if (pinta) await foto(`tele-3d-${libro}-${width}`);
    if (libro === 'anio' && width === 1920) {
      // Sale a la plaza: el letrero se queda atrás, bajo el saldo vuelven la hora y el precio, y no se lee nada más (807): el paseo se mira.
      await p.evaluate(() => window.__tele.ir('plaza', 0.01));
      await p.waitForFunction(() => +getComputedStyle(document.querySelector('#tv-fija')).opacity === 1 && +getComputedStyle(document.querySelector('#tv-turno')).opacity === 0 && +getComputedStyle(document.querySelector('.saldo'), '::before').opacity === 1);
      assert.deepEqual(await p.evaluate(DETRAS), ['', '', ''], 'en el paseo, detrás del saldo va su placa y ningún letrero');
      await p.waitForFunction(() => /** @type {any} */ (window).__lleva() > 6);
      assert.equal(await p.evaluate(() => document.querySelector('#tv-cartel').textContent), '', 'en un día cualquiera, el paseo no lleva letrero');
      // Si en la plaza hay fiesta, sale su nombre unos segundos y se va. (710) Abajo: en medio de la izquierda le tapaba la cara a media plaza. Y dentro de lo que ninguna tele recorta.
      await p.evaluate(() => Object.defineProperty(/** @type {any} */ (window).__valle, 'momento', { get: () => 'posada', configurable: true }));
      await p.waitForSelector('#tv-cartel h2');
      assert.equal(await p.evaluate(() => document.querySelector('#tv-cartel').textContent), 'Las posadas');
      const [saldo, cartel] = await p.evaluate(() => ['#tv-fija', '#tv-cartel > div'].map((x) => { const r = document.querySelector(x).getBoundingClientRect(); return [r.top / innerHeight, r.bottom / innerHeight]; }));
      assert.ok(saldo[1] < 0.35 && cartel[0] > 0.65 && cartel[1] <= 0.951, `la placa arriba y el nombre abajo (${saldo}, ${cartel})`);
      await p.waitForFunction(() => !document.querySelector('#tv-cartel').childElementCount);
      await p.evaluate(() => window.__tele.ir('portada', 0.01));
      await p.waitForFunction(() => !document.documentElement.hasAttribute('data-tv-pasea') && !document.querySelector('#tv-cartel').childElementCount);
      await p.waitForFunction(() => +getComputedStyle(document.querySelector('#tv-fija')).opacity === 0);
      assert.deepEqual(await p.evaluate(MAL), [], 'al volver, todo está en su sitio');
      // Fuera de la tele, el valle recupera su cámara. (710) Va de un encuadre al otro: no cambia de golpe.
      const [de, sale] = await p.evaluate(() => new Promise((ya) => {
        const cima = () => /** @type {any} */ (window).__valle.proyecta('bcima')[0], antes = cima(), mira = () => (document.querySelector('#tv-cartel') ? requestAnimationFrame(mira) : ya([antes, cima()]));
        location.hash = '';
        mira();
      }));
      assert.ok(Math.abs(sale - de) < 15, `al salir de la tele la cumbre no brinca (de ${de} a ${sale})`);
      await p.waitForFunction((x) => /** @type {any} */ (window).__valle.proyecta('bcima')[0] - x > 20, de);
      assert.deepEqual(await p.evaluate(() => [window.__tele.letrero, window.__tele.compra, document.documentElement.hasAttribute('data-tv-datos')]), [null, null, false]);
    }
    // (649) Una sola vez por cuadro: quedaban dos bucles y la tele, que pasa horas encendida, trabajaba el doble.
    const veces = await p.evaluate(() => /** @type {any} */ (window).__veces.slice(-6));
    assert.ok(veces.length === 6 && veces.every((n) => n === 1), `cada cuadro se pinta una vez, y no ${veces}`);
    await cerrar();
    s.parar();
  }
  // Sin el valle en 3D no hay paseo, y el letrero es su foto con las mismas letras encima (686).
  const s = await servidor('anio'), { p, abrir, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, hora: 10 });
  await abrir('/#tv');
  await p.waitForSelector('html[data-tv-datos="foto"] #tv-turno > *');
  assert.equal(await p.locator('#tv-cartel').count(), 0);
  assert.deepEqual(await p.evaluate(DETRAS), ['letrero-dia.webp', 'letrero-noche.webp', 'letrero-noche.webp'], 'sin 3D, el letrero es su foto: la de día y la de noche');
  const r = await sinTapar(p, true);
  assert.deepEqual([r.fallos, r.vistas], [[], ['saldo', 'fija', 'turno']], r.txt);
  await cerrar();
  s.parar();
  console.log('tele_3d: bien');
} finally { await b.close(); }
