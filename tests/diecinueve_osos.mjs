// 435 · Los osos del valle con el dibujo nuevo. Libros de prueba, sin red.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { PERSONAJES, despiece } from '../app/static/arte-vecinos.js';
import { dejarSitio } from '../app/static/calle-viva.js';
import { figura, repartir } from '../app/static/vestuario-oso.js';
import { elenco } from '../app/static/vestuario-vecinos.js';
import { turnoDeSaludo, vidaQuieta } from '../app/static/vida-quieta.js';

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
console.log('435 ·', PERSONAJES.length, 'vecinos y', figuras, 'figuras; el director manda y nadie da saltos');

// ---------------------------------------------------------------- en la app
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const s = await servidor('anio');
const viejos = '#montana .v-vecinos path.v-vo-pelo', nuevos = '#montana > .v-osos';
async function conMotor(ancho, alto, hora) {
  const { p, abrir, foto, cerrar } = await pagina(b, s.url, { width: ancho, height: alto, dia: '2026-11-11', hora: String(hora), movil: ancho < 500 });
  const avisos = [];
  p.on('console', (m) => { if (m.type() === 'error' || (m.type() === 'warning' && /calle sigue/i.test(m.text()))) avisos.push(m.text()); });
  await abrir('/?motor=pixi');
  const enMotor = () => p.waitForFunction(([v, n]) => document.querySelector(n) && !document.querySelector(v), [viejos, nuevos], { timeout: 30000 });
  const enDibujo = () => p.waitForFunction(([v, n]) => document.querySelector(v) && !document.querySelector(n)?.checkVisibility(), [viejos, nuevos], { timeout: 12000 });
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
  await p.waitForFunction(([n, r]) => Number(document.querySelector(n)?.dataset.relevo) > r && Number(document.querySelector(n).dataset.quietos) > 4, [nuevos, relevo], { timeout: 30000 });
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
  assert.ok(await p.locator(viejos).count(), 'sin motor, los vecinos de siempre');
  await cerrar();
  console.log('435 · sin motor: el dibujo de siempre');
}
try { await sinMotor(); await telefono(); await monitor(); } finally { s.parar(); await b.close(); }
