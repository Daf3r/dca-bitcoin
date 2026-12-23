// 437 · La luz del valle, la profundidad con el ratón y la mirada de los osos. Libros de prueba, sin red.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { mirada, postura } from '../app/static/postura-oso.js';
import { turnoDeCharla, vidaQuieta } from '../app/static/vida-quieta.js';
import { atender, interes } from '../app/static/puntero-osos.js';
import { gesto } from '../app/static/muneco.js';

// ---------------------------------------------------------------- las cuentas, sin navegador
let antes = mirada(0, 3).faz, lados = new Set(), giros = 0;
for (let t = 0; t < 120; t += 1 / 60) {
  const { faz, gira } = mirada(t, 3);
  assert.ok(Math.abs(faz[0]) <= 1 && Math.abs(faz[1]) <= 1, 'la cara no se sale de la cabeza');
  assert.ok(Math.hypot(faz[0] - antes[0], faz[1] - antes[1]) < 0.16, 'la cabeza gira, no salta');
  if (Math.abs(faz[0]) > 0.4) lados.add(Math.sign(faz[0]));
  giros += gira;
  antes = faz;
}
assert.ok(lados.size === 2 && giros > 4, 'mira a los dos lados y parpadea al girar');
for (const x of [-1, 0, 1]) { const g = gesto({ art: 'faz' }, { faz: [x, 1] }); assert.ok(Math.abs(g.x) <= 4.4 && g.y <= 2.2); }
for (let t = 0; t < 60; t += 0.1) {
  const [par, habla, fuerza] = turnoDeCharla(4, t);
  assert.ok(par >= -1 && par < 4 && (habla === 0 || habla === 1) && fuerza >= 0 && fuerza <= 1);
}
assert.deepEqual(turnoDeCharla(0, 3), [-1, 0, 0], 'sin nadie al lado no hay plática');
const deCara = vidaQuieta({ t: 'vecino', k: 3 }, { vista: 'tres' }, { manos: {} }, 0, 5, { charla: { lado: -1, habla: false, fuerza: 1 } });
assert.ok(deCara.q.faz[0] < -0.9, 'quien escucha mira al otro');
assert.ok(interes(40, 0) === 1 && interes(400, 0) === 0 && interes(40, 9) === 0, 'el ratón interesa de cerca y mientras se mueve');
assert.deepEqual(atender({}, [0.2, 0], 0, 0, 1, 50), [0.2, 0], 'sin ratón, la mirada de siempre');
assert.ok(postura({ rol: 1, marcha: true, fase: 2 }, 1).lean > 0, 'al andar, el cuerpo va por delante');

// ---------------------------------------------------------------- en la app
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const s = await servidor('anio');
const capas = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#montana > .par')].map((n) => [[...n.classList].find((c) => c.startsWith('par-')), new DOMMatrix(getComputedStyle(n).transform).e])));
async function monitor() {
  const { p, abrir, foto, cerrar } = await pagina(b, s.url, { width: 1440, height: 900, hora: '17.4', dia: '2026-11-11' });
  p.setDefaultTimeout(45000);
  const avisos = [];
  p.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /shader|sierra|WebGL:/i.test(m.text()))) avisos.push(m.text()); });
  await abrir('/?motor=pixi');
  await p.waitForSelector('#montana[data-motor="pixi"] canvas.sierra-gl', { state: 'attached', timeout: 30000 });
  assert.equal(await p.locator('#montana .rayos').evaluate((n) => getComputedStyle(n).display), 'none', 'los haces los pinta el motor');
  assert.notEqual(await p.evaluate(() => getComputedStyle(document.querySelector('.escena'), '::before').content), 'none', 'el velo del saldo sigue en su sitio');
  // El sol va más que los volcanes y estos más que la sierra cercana; el primer plano, al revés; la montaña no se mueve.
  await p.mouse.move(1420, 420);
  await p.waitForFunction(() => new DOMMatrix(getComputedStyle(document.querySelector('.par-cielo')).transform).e < -14);
  const d = await capas(p);
  assert.ok(d['par-cielo'] < d['par-lejos'] && d['par-lejos'] < d['par-medio'] && d['par-medio'] < 0 && d['par-frente'] > 10, JSON.stringify(d));
  assert.equal(await p.locator('#montana > svg').first().evaluate((n) => getComputedStyle(n).transform), 'none');
  await foto('437-luz-1440');
  await p.mouse.move(20, 420);
  await p.waitForFunction(() => new DOMMatrix(getComputedStyle(document.querySelector('.par-cielo')).transform).e > 14);
  // Con menos efectos todo descansa en su sitio.
  await p.evaluate(() => { document.documentElement.dataset.efectos = 'esenciales'; dispatchEvent(new Event('efectos')); });
  await p.waitForFunction(() => [...document.querySelectorAll('#montana > .par')].every((n) => getComputedStyle(n).transform === 'none'));
  assert.deepEqual(avisos, []);
  await cerrar();
  console.log('437 · monitor: luz del motor, cuatro planos con el ratón y la montaña quieta');
}
async function telefono() {
  const { p, abrir, foto, cerrar } = await pagina(b, s.url, { width: 390, height: 844, hora: '20.5', dia: '2026-11-11' });
  p.setDefaultTimeout(45000);
  await abrir('/?motor=pixi');
  await p.waitForSelector('#montana[data-motor="pixi"] canvas.sierra-gl', { state: 'attached', timeout: 30000 });
  assert.equal(await p.locator('.par-frente').count(), 0, 'en el teléfono el borde sigue en el frente: ni una capa más');
  await foto('437-luz-390');
  await cerrar();
  console.log('437 · teléfono: la misma luz, sin capas de más');
}
// De una en una y con margen: sin tarjeta gráfica, preparar el motor deja la página ocupada varios segundos.
try { await monitor(); await telefono(); } finally { await b.close(); s.parar(); }
console.log('437 · en orden');
