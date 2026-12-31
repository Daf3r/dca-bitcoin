// (691) Lo que «Tú» lleva en la mochila: un recuerdo por parada y una cuenta por región o por etapa. Con cientos de semanas nunca pasa de seis recuerdos y dieciocho cuentas,
// cada uno tiene su sitio, y lo que la app escribe es lo mismo que el valle en 3D lee y que la hoja de fotos trae.
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resumen } from '../app/static/lib.js';
import { claveRecuerdos, mochila, propios, REGIONES, regionDe } from '../app/static/orilla.js';
import { rumboDelLibro } from '../app/static/rumbo.js';

const CLASES = ['animales', 'cruce', 'descanso', 'naturaleza', 'oficio', 'viaje'];
for (const id of [...REGIONES.map((r) => r.id), 'costura', 'arrecife']) assert.deepEqual(regionDe(id).lugares.map((l) => l.clase).sort(), CLASES, `${id}: seis lugares, uno de cada clase, y así ninguno le quita su sitio a otro`);

const dia = (i) => new Date(Date.UTC(2026, 9, 5 + 7 * i)).toISOString().slice(0, 10), compras = [];
let antes = '', cambios = 0, regiones = new Set();
for (let i = 0; i < 420; i++) {
  compras.push({ id: i + 1, tipo: 'compra', sats: 20000 + (i % 7) * 900, monto: 12, precio: 60000, fecha: dia(i) });
  if (i % 3) continue; // de tres en tres semanas basta
  const ruta = rumboDelLibro(resumen(compras, 60000, dia(i)), dia(i)), { cuentas, van } = mochila(ruta), clave = claveRecuerdos(ruta);
  assert.ok(van.length < 6 && cuentas.length <= 18, `${clave}: caben`);
  assert.equal(new Set(van.map((p) => p.clase)).size, van.length, `${clave}: dos en el mismo sitio`);
  assert.ok(van.every((p) => p.region === van[0].region && p.fecha), clave);
  assert.match(clave, /^(?:[a-z]+(?:\.[a-z]+)*)?:(?:[a-z]+_[a-z]+_[a-z]+(?:\.|$))*$/, 'solo letras: va en el nombre de una malla');
  for (const c of cuentas) regiones.add(c.de);
  if (clave !== antes) { antes = clave; cambios++; }
}
assert.ok(cambios > 40 && regiones.has('oro') && REGIONES.every((r) => regiones.has(r.id)), `${cambios} cambios; cuentas de ${[...regiones].join(', ')}`);
assert.equal(claveRecuerdos({ pasadas: [] }), ':', 'sin llegadas va vacía');
// Una región que se deja a medias, porque desde ese día se ve otro mapa, también queda en su cuenta.
const a = { turno: 0, m: 1, fecha: '2027-01-04' }, medias = mochila({ pasadas: [a, { ...a, turno: 1, m: 2 }, { ...a, turno: 6, m: 3 }] });
assert.deepEqual([medias.cuentas.map((c) => c.de), medias.van.map((p) => p.region)], [['lago'], ['bosque']]);

// Lo que se escribe aquí se lee allá, y cada recuerdo tiene su lugar en la mochila y en la hoja.
const { build } = await import('../valle3d/mundos.mjs'), casa = await mkdtemp(join(tmpdir(), 'recuerdos-')), archivo = join(casa, 'm.mjs');
await writeFile(archivo, (await build({ stdin: { contents: "export { leeRecuerdos } from './tu-recuerdos.js';", resolveDir: fileURLToPath(new URL('../valle3d/fuente', import.meta.url)) }, write: false, bundle: true, format: 'esm', platform: 'browser', logLevel: 'error' })).outputFiles[0].text);
const { leeRecuerdos } = await import(pathToFileURL(archivo).href);
await rm(casa, { recursive: true });
const leido = leeRecuerdos(antes), ultimo = antes.split(':');
assert.deepEqual([leido.cuentas.join('.'), leido.prendidos.map((p) => p.join('_')).join('.')], ultimo);
for (const mapa of ['remiendo', 'tortuga', 'islas']) assert.ok(propios(mapa).length % 6 === 0 && new Set(propios(mapa).map((l) => l.id)).size > 7, `${mapa}: sus seis lugares y sus hitos`);
console.log(`691 · Los recuerdos de la mochila: ${cambios} mochilas distintas en ocho años, siempre con sitio, y se leen igual en el valle.`);
