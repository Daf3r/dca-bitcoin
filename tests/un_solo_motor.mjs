// (812) El valle se apaga y se vuelve a armar tres veces en la misma página, como cuando la tarjeta se cae al dormir la PC. De los anteriores no queda nada: ni su motor, ni sus osos, ni su lienzo.
// A lo más, el último que se apagó. Sin pintar un píxel, en la portada y en la tele de los cuatro mapas.
//   node tests/un_solo_motor.mjs            · MUNDO=reino, para uno solo
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const UNO = process.env.MUNDO, VUELTAS = 3;
delete process.env.MUNDO; // el mapa se pide como lo pide una persona
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
const s = await servidor('anio'), b = await chromium.launch();

async function vueltas(/** @type {string} */ mundo, /** @type {string} */ donde) {
  const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1280, height: 720, hora: 12, config: { tresd: '3d' } });
  p.setDefaultTimeout(120_000);
  await p.addInitScript(sinTarjeta);
  await p.addInitScript(appSinTarjeta);
  await p.addInitScript(() => {
    const W = /** @type {any} */ (window), canal = new EventTarget();
    Object.assign(W, { rondas: [], __THREE_DEVTOOLS__: canal });
    canal.addEventListener('observe', (/** @type {any} */ { detail: r }) => { if (r.isWebGLRenderer && r.domElement.matches('canvas.valle-3d')) W.motor = new WeakRef(r); });
  });
  await abrir(`/?mundo=${mundo}${donde === 'la tele' ? '#tv' : ''}`);
  await p.evaluate(async () => { const W = /** @type {any} */ (window); W.paisaje = await import(/** @type {HTMLLinkElement} */ (document.querySelector('link[href^="/tresd.js"]')).href); });
  const c = await p.context().newCDPSession(p), quedan = [];
  for (let i = 0; i < VUELTAS; i++) {
    if (i) await p.evaluate(() => /** @type {any} */ (window).paisaje.fijarTresD(true));
    // Ya está armado y con su gente: Puppy y el más chico llegan en sus archivos, que son los que ponen gestos.
    await p.waitForFunction(() => { const W = /** @type {any} */ (window), v = W.paisaje.orilla3d.valle(); return document.documentElement.hasAttribute('data-tresd') && v?.hermanos?.con.peque && W.motor?.deref()?.info.render.frame > 7; }).catch(() => { throw new Error(`${mundo}, ${donde}: en la vuelta ${i + 1} no llegó el valle con su gente`); });
    await p.evaluate(() => {
      const W = /** @type {any} */ (window), v = W.paisaje.orilla3d.valle();
      W.rondas.push({ 'el motor': W.motor, 'el valle': new WeakRef(v), 'el lienzo': new WeakRef(/** @type {Element} */ (document.querySelector('canvas.valle-3d'))) });
      W.motor = null;
      W.paisaje.fijarTresD(false);
    });
    await p.waitForFunction(() => !document.documentElement.hasAttribute('data-tresd') && !document.querySelector('canvas.valle-3d'));
    await p.evaluate(() => new Promise((ya) => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(ya, 1500))); }));
    for (let k = 0; k < 3; k++) await c.send('HeapProfiler.collectGarbage');
    const m = await c.send('Runtime.getHeapUsage');
    quedan.push({ ...await p.evaluate(() => { const l = /** @type {any} */ (window).rondas; return Object.fromEntries(Object.keys(l[0]).map((q) => [q, l.filter((/** @type {any} */ r) => r[q].deref()).length])); }), mb: Math.round((m.usedSize + (m.backingStorageSize ?? 0)) / 1048576) });
  }
  console.log(`  ${mundo}, ${donde}: ${quedan.map((q) => JSON.stringify(q)).join(' ')}`);
  const fin = quedan[quedan.length - 1];
  for (const q of ['el motor', 'el valle', 'el lienzo']) cumple(fin[q] <= 1, `${mundo}, ${donde}: tras ${VUELTAS} vueltas, de los de antes no queda ${q} (${fin[q]} en memoria)`);
  await cerrar();
}

for (const m of UNO ? [UNO] : ['valle', 'reino', 'remiendo', 'tortuga', 'islas']) for (const d of ['la portada', 'la tele']) await vueltas(m, d);
await b.close();
s.parar?.();
console.log(mal ? `✗ ${mal} sin cumplir` : '✓ un solo motor');
process.exit(mal ? 1 : 0);
