// 506 · El portón de la entrada: se abre al poner la contraseña, no enseña ningún dato antes y nunca hace esperar.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servidor } from './segunda_base.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), s = await servidor('hoy'), CAPTURAS = process.env.CAPTURAS;
/** Una entrada nueva, con lo que se pidió y los errores a mano. */
async function entrada(width, height, { hora = '10', efectos = 'todos', movil = false, valle = '' } = {}) {
  const c = await b.newContext({ viewport: { width, height }, isMobile: movil, hasTouch: movil }), p = await c.newPage(), errores = [], pedidas = [];
  p.on('pageerror', (e) => errores.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/401/.test(m.text())) errores.push(m.text()); });
  p.on('request', (r) => pedidas.push(new URL(r.url()).pathname));
  await p.addInitScript(([h, e, v]) => { localStorage.setItem('libro.hora', h); localStorage.setItem('libro.efectos', e); if (v) localStorage.setItem('libro.tresd', v); }, [hora, efectos, valle]);
  await p.goto(`${s.url}/login`);
  return { p, errores, pedidas, cerrar: async () => { await c.close(); assert.deepEqual(errores, []); } };
}
const escribe = async (p, clave = 'clave-de-prueba-12') => { await p.fill('#l-usuario', 'Daf3r'); await p.fill('#l-clave', clave); };
const dentro = (p) => p.waitForURL((u) => u.pathname === '/', { waitUntil: 'commit', timeout: 15000 });
try {
  // Las láminas caen en el mismo sitio que la foto cerrada y, al acabar, el valle llena la pantalla.
  await Promise.all([[1920, 1080], [1440, 900], [1024, 768], [390, 844], [320, 640], [844, 390]].map(async ([w, h]) => {
    const { p, cerrar } = await entrada(w, h, { movil: w < 900 }), id = `${w}×${h}`;
    await p.locator('#l-usuario').focus();
    await p.waitForSelector('.pt', { state: 'attached' });
    const r = await p.evaluate(async () => {
      const m = await import(performance.getEntriesByType('resource').map((x) => x.name).find((n) => n.includes('/porton.js')));
      await m.prepara();
      while (!document.querySelector('.pt').style.length) { m.abre(); await new Promise((f) => setTimeout(f, 50)); }
      const caja = (q) => { const c = document.querySelector(q).getBoundingClientRect(); return [c.left, c.top, c.right, c.bottom]; }, alli = (t) => { for (const a of document.getAnimations()) if (a.effect.getTiming().fill === 'both' && !a.animationName) { a.pause(); a.currentTime = t; } };
      alli(0);
      const antes = { marco: caja('.pt-marco'), fondo: caja('.pt-fondo'), escena: caja('.escena') };
      alli(1250);
      return { ...antes, final: caja('.pt-fondo'), an: innerWidth, al: innerHeight, porton: getComputedStyle(document.querySelector('.pt-porton')).opacity };
    });
    assert.deepEqual(r.marco.map(Math.round), r.fondo.map(Math.round), `${id}: el marco y el valle, en el mismo sitio`);
    assert.ok(r.fondo[0] <= r.escena[0] + 1 && r.fondo[1] <= r.escena[1] + 1 && r.fondo[2] >= r.escena[2] - 1 && r.fondo[3] >= r.escena[3] - 1, `${id}: tapan la foto cerrada ${JSON.stringify(r)}`);
    assert.ok(r.final[0] < 1 && r.final[1] < 1 && r.final[2] > r.an - 1 && r.final[3] > r.al - 1 && r.porton === '0', `${id}: el valle llena la pantalla ${JSON.stringify(r)}`);
    if (CAPTURAS) await p.screenshot({ path: `${CAPTURAS}/porton-${w}.png` });
    await cerrar();
  }));
  // Con la contraseña mala no se abre ni se pide nada de la app; con la buena se abre, la app se va bajando y se entra.
  {
    const { p, pedidas, cerrar } = await entrada(1280, 800, { hora: '20' });
    await escribe(p, 'no-es-esta-clave');
    await p.waitForSelector('.pt', { state: 'attached' });
    await p.click('#l-entrar');
    await p.waitForFunction(() => document.getElementById('l-error').textContent);
    assert.equal(await p.locator('html[data-abre]').count(), 0, 'con la contraseña mala, el portón sigue cerrado');
    assert.deepEqual(pedidas.filter((r) => r === '/' || /app\.js|lib\.js|\/api\/(?!login|estado)/.test(r)), [], 'antes de entrar no se pide nada de la app');
    await escribe(p);
    await p.waitForLoadState('networkidle');
    await p.click('#l-entrar');
    await p.waitForSelector('html[data-abre]', { state: 'attached' });
    await p.waitForFunction(() => performance.getEntriesByType('resource').some((r) => r.name.includes('/app.js')));
    await dentro(p);
    await cerrar();
  }
  // Una tecla lo salta; sin animaciones, o si las láminas no llegan, se entra sin más.
  {
    const { p, cerrar } = await entrada(1280, 800);
    await escribe(p);
    await p.waitForLoadState('networkidle');
    await p.evaluate(() => { window.setTimeout = (f, ms) => (ms === 1250 ? 0 : setInterval(f, ms)); }); // solo se acaba si se toca
    await p.click('#l-entrar');
    await p.waitForSelector('html[data-abre]', { state: 'attached' });
    await p.keyboard.press('Escape');
    await dentro(p);
    await cerrar();
  }
  for (const caso of ['ninguno', 'sin láminas']) {
    const { p, pedidas, cerrar } = await entrada(390, 844, { movil: true, efectos: caso === 'ninguno' ? caso : 'todos' });
    if (caso !== 'ninguno') await p.route('**/porton-marco-*', () => {});
    await escribe(p);
    await p.click('#l-entrar');
    await dentro(p);
    if (caso === 'ninguno') assert.ok(!pedidas.some((r) => /porton-(hojas|marco)/.test(r)), 'sin animaciones no se bajan las láminas');
    await cerrar();
  }
  // (648) Con el valle en 3D, el paseo acaba en la foto con la que abre la app: la misma, en el mismo sitio. Se pide ya con la sesión abierta.
  await Promise.all([[1920, 1080, '12'], [390, 844, '20'], [844, 390, '12']].map(async ([w, h, hora]) => {
    const { p, pedidas, cerrar } = await entrada(w, h, { movil: w < 900, hora, valle: '3d' }), id = `${w}×${h}`;
    // Lo que se ve al final del paseo se apunta en la propia página: mientras cambia a la otra ya no contesta.
    // La app se mira cuando ya se pintó algo: antes falta cielo.js, que pone la estación y la hora y no deja pintar hasta que corre.
    const mira = ([q, opaca]) => { const e = document.querySelector(q); if (!e || (opaca ? getComputedStyle(e).opacity !== '1' : !performance.getEntriesByType('paint').length)) return null; const c = e.getBoundingClientRect(), s = getComputedStyle(e), f = s.backgroundImage.split('/').at(-1); if (!f.includes('foto-espera')) return null; const r = `${[c.left, c.top, c.right, c.bottom].map(Math.round)} ${f} ${s.backgroundSize} ${s.backgroundPosition}`; if (opaca) sessionStorage.setItem('alli', r); return r; };
    await escribe(p);
    await p.waitForLoadState('networkidle');
    assert.ok(!pedidas.some((r) => r.includes('foto-espera')), `${id}: antes de entrar no se pide la foto de la app`);
    // La página espera al final del paseo, para poder mirarla.
    await p.route('**/valle-3d.js*', () => {}); // basta con su foto: sin tarjeta gráfica, montarlo tarda mucho
    let sigue = () => {};
    const mirada = new Promise((f) => { sigue = f; });
    await p.route((u) => u.pathname === '/', async (r) => { if (r.request().isNavigationRequest()) await mirada; await r.continue(); });
    await p.click('#l-entrar');
    await p.waitForFunction(mira, ['.pt-llega', true]);
    sigue();
    await dentro(p);
    const aqui = await (await p.waitForFunction(mira, ['#montana', false])).jsonValue();
    assert.equal(aqui, await p.evaluate(() => sessionStorage.getItem('alli')), `${id}: la app abre con la misma foto, sin moverse`);
    await cerrar();
  }));
  console.log('506 · El portón se abre, se salta con una tecla y nunca hace esperar.');
} finally { await b.close(); s.parar(); }
