// 435 · Los osos del valle con el dibujo nuevo. Libros de prueba, sin red.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { PERSONAJES, despiece } from '../app/static/arte-vecinos.js';
import { dejarSitio } from '../app/static/calle-viva.js';
import { figura, repartir } from '../app/static/vestuario-oso.js';
import { elenco } from '../app/static/vestuario-vecinos.js';
import { turnoDeSaludo, vidaQuieta } from '../app/static/vida-quieta.js';
import { figura as deCumbre, deLaFamilia, enLaPlaza } from '../app/static/arte-cumbre.js';
import { posturaCumbre, posturaTu, sentar } from '../app/static/cumbre-viva.js';

// ---------------------------------------------------------------- el dibujo, sin navegador
let figuras = 0;
for (const amb of [{ luz: 'dia', navidad: false, fiesta: '' }, { luz: 'noche', navidad: true, fiesta: 'navidad' }, { luz: 'lluvia', navidad: false, fiesta: 'patrias' }])
  for (const t of PERSONAJES)
    for (const parte of elenco({ t, r: 1, disfraz: t === 'oseznoVara' }, amb)) {
      assert.ok(parte.svg.includes('<'), t);
      assert.doesNotMatch(parte.svg, /NaN|undefined|\[object| style=|url\(http|<image/, t);
      figuras++;
    }
assert.ok(despiece('vendedora').canasto && despiece('campesino').sombrero && despiece('osezno').nino, 'se reconoce lo que lleva cada uno');
const quien = repartir(), reparto = [0, 1, 2, 3].map((rol) => quien({ tipo: ['cesta', 'flores', 'farol', 'correo'][rol], rol }));
assert.equal(new Set(reparto).size, 4, 'dos papeles no salen con el mismo oso');
assert.match(figura({ tipo: 'farol', rol: 0 }, 'pescador', 'perfil', { luz: 'noche' }).svg, /class="cosa"/);

// Nadie se mueve si el director no lo nombra; el saludo es de uno en uno y vuelve a cero.
const barre = { t: 'escoba', actor: 'barre', k: 3 }, parte = { gesto: 'barre', vista: 'tres' }, muneco = { manos: { d: true } };
assert.equal(vidaQuieta(barre, parte, muneco, 0, 3, { mueve: 'gallinas' }).q.peso, 0);
assert.equal(vidaQuieta(barre, parte, muneco, 0, 3, { mueve: 'barre' }).q.peso, 1);
const bici = { t: 'panadero', actor: 'cruza', k: 3, anda: { f: 1, ida: 90 } };
let lejos = 0, salto = 0, antes = 0;
for (let t = 0; t < 40; t += 1 / 60) {
  const { x } = vidaQuieta(bici, { rueda: true }, { manos: {} }, 0, t, { mueve: 'cruza' }).caja;
  lejos = Math.max(lejos, x); salto = Math.max(salto, Math.abs(x - antes)); antes = x;
}
assert.ok(lejos > 89.9 && lejos <= 90 && salto < 1, 'la bicicleta llega a la otra punta sin saltos');
for (let t = 0; t < 60; t += 0.1) { const [i, e] = turnoDeSaludo(5, t); assert.ok(i >= -1 && i < 5 && e >= 0 && e <= 1); }

// Los que se encuentran dejan sitio poco a poco y conservan su lado.
let previo = 0;
for (let t = 0; t < 18; t += 0.05) {
  const v = [{ rol: 0, x: 100, k: 0.9, tipo: 'pan' }, { rol: 1, x: 114, k: 0.9, tipo: 'correo' }];
  dejarSitio({ calle: { u: 3 }, programa: { motivo: 'horno' } }, v, t);
  const paso = 100 - v[0].x;
  assert.ok(v[1].x > v[0].x && Math.abs(paso - previo) < 0.5, 'sin saltos');
  assert.ok(Math.abs(v[0].x + v[1].x - 214) < 1e-6, 'el encuentro no se mueve de sitio');
  previo = paso;
}
// 436 · Los cuatro de la montaña: cada vista, cada luz, cada traje y lo que llevan en la mano.
let vistas = 0;
const limpio = (svg, de) => { assert.doesNotMatch(svg, /NaN|undefined|\[object| style=|url\(http|<image/, de); vistas++; };
for (const v of ['tres', 'perfil', 'espalda'])
  for (const luz of ['dia', 'tarde', 'noche', 'lluvia']) {
    for (const q of ['grande', 'mameluco', 'chico', 'tu']) limpio(deCumbre(q, { v, luz, frio: luz === 'noche' }), q);
    for (const traje of ['senda', 'faro', 'molino', 'tren', 'cristal', 'nido', 'cabina']) limpio(deCumbre('tu', { v, luz, traje, equipo: 2, parches: 8, florece: true }), traje);
  }
for (const [q, mano] of [['grande', 'catalejo'], ['grande', 'farol'], ['mameluco', 'bandera'], ['mameluco', 'estrella'], ['chico', 'saludo'], ['tu', 'mapa'], ['tu', 'chocolate'], ['tu', 'tecomate']]) assert.match(deCumbre(q, { v: 'tres', luz: 'dia', mano }), /class="cosa"/, mano);
// Lo que pidió el dueño: los cuatro son blancos, el de la camisita no lleva copete y el chiquitín no lleva ropa.
const deDia = (q) => deCumbre(q, { v: 'tres', luz: 'dia' });
for (const q of ['grande', 'mameluco', 'chico', 'tu']) assert.match(deDia(q), /#fffaf2/, `${q} es blanco`);
assert.match(deDia('mameluco'), /url\(#l-tres\)|clip-path="url\(#l-/, 'la cabeza lisa, sin copete');
assert.ok(!/#1c4d70|#79c4e8|#28375a/.test(deDia('chico')), 'el chiquitín, sin ropa');
// La postura es de quien toca: el que duerme cierra los ojos, y solo uno a la vez hace un gesto por su cuenta.
const nadie = { cumbre: '', papel: '', estira: [], salta: false }, natural = { manos: {} };
for (let t = 0; t < 66; t += 0.25) {
  const mueven = ['grande', 'mameluco', 'chico'].filter((q) => { const p = posturaCumbre(q, nadie, t, natural); return Object.keys(p.bz).length > 0 || p.ojos === 'feliz'; });
  assert.ok(mueven.length <= 1, 'los gestos de la cumbre van por turnos');
  assert.equal(posturaCumbre('chico', { ...nadie, cumbre: 'duermen' }, t, natural).ojos, 'dormido');
}
assert.ok(posturaTu({ anda: true }, 1, natural, { paso: 1 }).pi, '«Tú» mueve las piernas al andar');
// La talla cede antes que el dibujo: nadie sale de la montaña ni pisa un rótulo.
const lista = [{ quien: 'grande', x: 100, y: 100 }, { quien: 'mameluco', x: 86, y: 100 }, { quien: 'chico', x: 114, y: 104 }], aire = { lista, evitar: [], conAire: () => true, ec: 1.6 };
const grandes = sentar(aire), chicos = sentar({ ...aire, conAire: () => false }), estrecho = sentar({ ...aire, conAire: (_x, y) => y > 63 });
assert.ok(grandes[0].u > estrecho[0].u && estrecho[0].u > chicos[0].u && grandes[0].alza && !chicos[0].alza);
assert.ok(sentar({ ...aire, evitar: [[90, 58, 110, 62.5]] })[0].u < grandes[0].u, 'un rótulo hace ceder la talla');
// En la plaza son los mismos: de pie, blancos, y con la misma ropa que arriba.
for (const q of ['guia', 'grande', 'mameluco', 'chico']) {
  assert.ok(deLaFamilia(q));
  for (const v of ['tres', 'perfil']) for (const luz of ['dia', 'noche', 'lluvia']) limpio(enLaPlaza(q, { v, luz, traje: 'tren', capote: luz === 'lluvia' }), q);
  assert.match(enLaPlaza(q, { v: 'tres', luz: 'dia' }), /#fffaf2/, `${q} es blanco también abajo`);
}
assert.ok(!deLaFamilia('pan') && !deLaFamilia('correo'), 'los vecinos no son de la familia');
console.log('436 · los cuatro de la montaña,', vistas, 'figuras: blancos, por turnos y dentro de su sitio');
console.log('435 ·', PERSONAJES.length, 'vecinos y', figuras, 'figuras; el director manda y nadie da saltos');

// ---------------------------------------------------------------- en la app
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const s = await servidor('anio');
// Lo que se le da a cada espera: en el CI no hay tarjeta gráfica y cada cambio de hora se pinta despacio.
const MARGEN = 45000;
const viejos = '#montana .v-vecinos path.v-vo-pelo', nuevos = '#montana > .v-osos';
async function conMotor(ancho, alto, hora) {
  const { p, abrir, foto, cerrar } = await pagina(b, s.url, { width: ancho, height: alto, dia: '2026-11-11', hora: String(hora), movil: ancho < 500 });
  p.setDefaultTimeout(MARGEN);
  const avisos = [];
  p.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /calle sigue/i.test(m.text()))) avisos.push(m.text()); });
  await abrir('/?motor=pixi');
  const enMotor = () => p.waitForFunction(([v, n]) => document.querySelector(n) && !document.querySelector(v), [viejos, nuevos], { timeout: MARGEN });
  const enDibujo = () => p.waitForFunction(([v, n]) => document.querySelector(v) && !document.querySelector(n)?.checkVisibility(), [viejos, nuevos], { timeout: MARGEN });
  await enMotor();
  assert.equal(await p.locator('#montana .v-capa-vecino').count(), 0, 'quien se mueve no se dibuja dos veces');
  assert.equal(await p.locator('#montana [aria-hidden="true"].v-osos').count(), 1);
  await foto(`435-osos-${ancho}`);
  return { p, avisos, enMotor, enDibujo, cerrar };
}
async function monitor() {
  const { p, avisos, enMotor, enDibujo, cerrar } = await conMotor(1440, 900, 10);
  // Otra hora: el turno nuevo entra sin volver al dibujo de antes.
  const relevo = await p.locator(nuevos).evaluate((c) => Number(c.dataset.relevo)), turno = await p.evaluate(() => document.documentElement.dataset.turno);
  await p.evaluate(() => { localStorage.setItem('libro.hora', '15'); window.libroCielo.aplicar(); });
  await p.waitForFunction(([n, r]) => Number(document.querySelector(n)?.dataset.relevo) > r && Number(document.querySelector(n).dataset.quietos) > 4, [nuevos, relevo], { timeout: MARGEN });
  assert.notEqual(await p.evaluate(() => document.documentElement.dataset.turno), turno);
  assert.equal(await p.locator(viejos).count(), 0);
  // Con menos efectos vuelven los de siempre, quietos; al recuperarlos, los nuevos.
  const efectos = (v) => p.evaluate((x) => { document.documentElement.dataset.efectos = x; }, v);
  await efectos('esenciales'); await enDibujo();
  await efectos('todos'); await enMotor();
  // La cubierta de privacidad oculta el lienzo: los vecinos siguen en el paisaje.
  await p.evaluate(() => { document.documentElement.dataset.discreto = ''; }); await enDibujo();
  await p.evaluate(() => { delete document.documentElement.dataset.discreto; }); await enMotor();
  assert.deepEqual(avisos, []);
  await cerrar();
  console.log('435 · monitor: turno nuevo, menos efectos y cubierta, sin perder a nadie');
}
// 436 · Los cuatro de la montaña se pintan sobre los del SVG, que se quedan sin verse; y vuelven en cuanto la sierra se retira.
const cumbreEnMotor = "#montana[data-osos='motor'] > canvas.m-familia";
const comoVan = (p) => p.evaluate(() => ({
  lienzos: [...document.querySelectorAll('#montana > canvas.osos-monte')].map((c) => [c.classList[1], c.checkVisibility(), c.dataset.pose ?? '', c.getAttribute('aria-hidden')]),
  svg: ['#m-osos .oso', '#m-yo .oso-tu', '#m-yo .yo-punto'].map((q) => getComputedStyle(document.querySelector(q)).visibility),
}));
async function montana() {
  const { p, abrir, foto, cerrar } = await pagina(b, s.url, { width: 1920, height: 1080, dia: '2026-11-11', hora: '10' });
  p.setDefaultTimeout(MARGEN);
  await abrir('/?motor=pixi');
  await p.waitForSelector(cumbreEnMotor, { state: 'attached', timeout: MARGEN });
  await p.waitForFunction(() => /^tres/.test(document.querySelector('.m-viajero').dataset.pose));
  let r = await comoVan(p);
  assert.deepEqual(r.lienzos.map((l) => [l[0], l[1], l[3]]), [['m-viajero', true, 'true'], ['m-familia', true, 'true']]);
  assert.deepEqual(r.svg, ['hidden', 'hidden', 'visible'], 'la pisada naranja sigue siendo la del SVG');
  await foto('436-cumbre-1920');
  // Al redibujar no se quedan los de antes.
  await p.setViewportSize({ width: 1440, height: 900 });
  await p.waitForFunction(() => Number(document.querySelector('#montana > svg')?.getAttribute('width')) <= 1440 && document.querySelector("#montana[data-osos='motor']"), null, { timeout: MARGEN });
  assert.equal(await p.locator('#montana > canvas.osos-monte').count(), 2);
  // De noche «Tú» duerme en su carpa y los tres cierran los ojos; al atardecer, todos de espaldas.
  const hora = (h) => p.evaluate((x) => { localStorage.setItem('libro.hora', x); window.libroCielo.aplicar(); }, String(h));
  await hora(23.5);
  await p.waitForFunction(() => document.querySelector('.m-viajero')?.dataset.pose === 'carpa' && document.querySelector('.m-viajero').hidden, null, { timeout: MARGEN });
  assert.equal((await comoVan(p)).svg[1], 'visible', 'la carpa es la de siempre');
  await hora(17.75);
  await p.waitForFunction(() => /^espalda/.test(document.querySelector('.m-viajero')?.dataset.pose) && /grande:espalda/.test(document.querySelector('.m-familia').dataset.pose), null, { timeout: MARGEN });
  // Con menos efectos, el SVG de siempre.
  await p.evaluate(() => { document.documentElement.dataset.efectos = 'esenciales'; });
  await p.waitForFunction(() => !document.querySelector('.osos-monte'), null, { timeout: MARGEN });
  r = await comoVan(p);
  assert.deepEqual(r.svg, ['visible', 'visible', 'visible']);
  await cerrar();
  console.log('436 · en la montaña: un solo juego de osos a la vez, la carpa, el ocaso y la vuelta al SVG');
}
async function telefono() {
  const { avisos, cerrar } = await conMotor(390, 844, 10);
  assert.deepEqual(avisos, []);
  await cerrar();
  console.log('435 · teléfono: los mismos osos');
}
async function sinMotor() {
  const { p, abrir, cerrar } = await pagina(b, s.url, { width: 1440, height: 900, dia: '2026-11-11', hora: '10' });
  await abrir('/?motor=svg');
  await p.waitForSelector('#montana > .v-paseantes', { state: 'attached' });
  assert.equal(await p.locator(nuevos).count(), 0);
  assert.equal(await p.locator('.osos-monte').count(), 0);
  assert.ok(await p.locator(viejos).count(), 'sin motor, los vecinos de siempre');
  await cerrar();
  console.log('435 · sin motor: el dibujo de siempre');
}
try { await sinMotor(); await telefono(); await montana(); await monitor(); } finally { s.parar(); await b.close(); }
