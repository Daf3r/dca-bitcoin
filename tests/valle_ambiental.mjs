// 453 · El Modo ambiental con el valle en 3D: se monta encima del dibujo, no enseña ni pide un solo dato del libro, se pausa de verdad y vuelve
// al dibujo si se bajan los efectos. La tele de la sala, también.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { TITULOS_DE_JUEGOS } from '../app/static/arriba-3d.js';
import { pagina, PINTADA, servidor } from './segunda_base.mjs';

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const srv = await servidor('anio');
try {
  const { p, cerrar } = await pagina(b, srv.url, { width: 640, height: 360, dia: '2026-12-22', hora: 16.5, escala: PINTADA, config: { tresd: '3d' } });
  p.setDefaultTimeout(150_000);
  const pedidos = [];
  p.on('request', (r) => pedidos.push(new URL(r.url()).pathname));
  await p.addInitScript(() => {
    window.trazos = window.pintados = 0;
    // Con `tarde`, el cuadro pedido llega esos milisegundos después, como en un equipo lento.
    const pideCuadro = window.requestAnimationFrame.bind(window);
    const cuadro = (f, t) => { const n = window.trazos; f(t); if (window.trazos > n) window.pintados++; };
    window.requestAnimationFrame = (f) => pideCuadro((t) => (window.tarde ? setTimeout(() => cuadro(f, performance.now()), window.tarde) : cuadro(f, t)));
    const gpu = WebGL2RenderingContext.prototype, dibujar = gpu.drawElements;
    gpu.drawElements = function (...a) { if (this.canvas.classList?.contains('valle-3d')) window.trazos++; return dibujar.apply(this, a); };
  });
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  const pulsa = (id) => p.evaluate((n) => document.getElementById(n).click(), id), cartel = () => p.evaluate(() => document.getElementById('am-cartel').innerText);
  await p.goto(`${srv.url}/ambiente`, { waitUntil: 'load' });
  await p.waitForSelector('html[data-tresd] .escena > .valle-3d');
  // El caminante sube con las horas: igual para todo el mundo.
  const alturas = await p.evaluate(async () => {
    const u = document.querySelector('script[src^="/ambiente.js"]').src.replace('/ambiente.js', '/ambiente-3d.js'), { alturaDelDia } = await import(u);
    return [2, 5, 11.5, 18, 21.5].map((h) => Number(alturaDelDia(h).toFixed(2)));
  });
  assert.deepEqual(alturas, [0.04, 0.04, 0.37, 0.7, 0.7]);
  assert.deepEqual(await p.evaluate(() => ['am-lente', 'am-lugar'].map((k) => document.getElementById(k).offsetWidth > 0)), [false, true], 'la lupa del dibujo deja su sitio a los lugares');
  assert.equal(await p.evaluate(() => getComputedStyle(document.getElementById('am-juegos')).display), 'none');
  // Los lugares, uno tras otro, y el último se gira con la mano. (681, 767) A esa hora los hermanos juegan en el prado, cada día a otra cosa, y también se va con ellos.
  await pulsa('am-lugar');
  assert.match(await cartel(), /\S+[\s\S]+\.$/, 'la plaza cuenta lo que pasa');
  const titulos = [(await cartel()).split('\n')[0]];
  for (let i = 0; i < 10; i++) { await pulsa('am-lugar'); titulos.push((await cartel()).split('\n')[0]); }
  assert.ok(TITULOS_DE_JUEGOS.includes(titulos[3]), `con los hermanos, el cartel dice a qué juegan: ${titulos[3]}`);
  assert.deepEqual(titulos.slice(1), ['La escuela', 'El caminante', titulos[3], 'La cumbre', 'Desde la cumbre', 'La milpa', 'La laguna', 'La playa', 'El viaducto', 'Mira por donde quieras']);
  assert.ok(await p.evaluate(() => document.documentElement.hasAttribute('data-am-gira')));
  await pulsa('am-lugar'); // (622) después de girar, la maqueta, y de ahí al valle entero
  assert.match(await cartel(), /^La maqueta/);
  assert.ok(await p.evaluate(() => document.documentElement.hasAttribute('data-am-maqueta')));
  await pulsa('am-lugar');
  assert.deepEqual([await cartel(), await p.evaluate(() => document.documentElement.hasAttribute('data-am-gira'))], ['', false], 'de lejos no hace falta cartel');
  assert.doesNotMatch(await p.innerText('body'), /sats|\$|\d{3,}/, 'ni una cifra del libro');
  // En pausa no se pinta nada; la luz que se elige sí se ve, y se vuelve a parar.
  // Tampoco el cuadro que ya estaba pedido al pausar, aunque llegue tarde.
  await p.evaluate(() => { window.tarde = 1500; document.getElementById('am-pausa').click(); });
  await p.waitForTimeout(300);
  const [parado, pintados] = await p.evaluate(() => [window.trazos, window.pintados]);
  await p.waitForTimeout(2200);
  await p.evaluate(() => { window.tarde = 0; });
  assert.equal(await p.evaluate(() => window.trazos), parado, 'en pausa la tarjeta gráfica descansa');
  // Aunque el primer cuadro tarde más de lo que la luz tiene para verse, como en un equipo muy ocupado.
  await p.evaluate(() => { window.tarde = 3300; document.getElementById('am-luz').click(); setTimeout(() => { window.tarde = 0; }, 3000); });
  await p.waitForFunction((n) => window.trazos > n, parado, { timeout: 40_000 });
  // Y se vuelve a parar cuando la luz terminó de cambiar. Son unos 52 cuadros, tarde lo que tarde cada uno (en el CI, de medio segundo a tres):
  // se cuentan cuadros, no segundos. Está parado si no pinta en cinco segundos, o en el triple de lo que tardó su cuadro más lento.
  const cuadros = await (await p.waitForFunction((antes) => {
    const v = window, t = performance.now();
    if (v.pintados !== v.cuenta) { if (v.cuenta) v.lento = Math.max(v.lento ?? 0, t - v.desde); v.cuenta = v.pintados; v.desde = t; }
    return (v.pintados - antes > 200 || t - v.desde > Math.max(5000, 3 * (v.lento ?? 0))) && v.pintados - antes;
  }, pintados, { polling: 200, timeout: 660_000 })).jsonValue();
  assert.ok(cuadros <= 200, 'la luz ya cambió y el valle sigue pintando en pausa');
  const otra = await p.evaluate(() => window.trazos);
  await pulsa('am-pausa');
  await p.waitForFunction((n) => window.trazos > n, otra);
  // Con menos efectos vuelve el dibujo, con su lupa y sus juegos.
  await p.evaluate(() => { document.documentElement.dataset.efectos = 'esenciales'; window.dispatchEvent(new Event('efectos')); });
  await p.waitForFunction(() => !document.querySelector('.valle-3d, #am-lugar, #am-cartel') && !document.documentElement.hasAttribute('data-tresd') && document.querySelector('#montana svg'));
  assert.ok(await p.evaluate(() => document.getElementById('am-lente').offsetWidth > 0));
  assert.deepEqual(pedidos.filter((r) => r.startsWith('/api/')), [], 'el paisaje no consulta el libro');
  await cerrar();
  // En la tele, igual (499): donde no hay con qué mover el 3D o se eligió el dibujo, el dibujo. Con tarjeta la mira arranque_3d.
  const tele = await pagina(b, srv.url, { width: 640, height: 360, dia: '2026-12-22', hora: 12, config: { tresd: '2d' } });
  await tele.p.goto(`${srv.url}/ambiente/tv`, { waitUntil: 'load' });
  await tele.p.waitForSelector('#montana svg');
  await tele.p.waitForTimeout(1500);
  assert.equal(await tele.p.locator('.valle-3d').count(), 0);
  await tele.cerrar();
  console.log('453 · Modo ambiental en 3D: once lugares, pausa, luz y vuelta al dibujo, sin un dato del libro');
} finally { srv.parar(); await b.close(); }
