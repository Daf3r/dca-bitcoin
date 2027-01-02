// (936) Las gotas se preparan con sus atributos. Del cielo, solo el frente
// necesita además el programa del espejo. No hace falta simular el dibujo.
import assert from 'node:assert/strict';
import { clima } from '../valle3d/fuente/clima.js';

const tiempo = clima(), gotas = tiempo.children.find((o) => o.cuelga);
const frente = tiempo.userData.lejos[2], laminas = [], ocultas = [];
frente.traverse((o) => { if (o.material) laminas.push(o); });
tiempo.traverse((o) => { if (o.material) ocultas.push(o); });
assert.ok(gotas && laminas.length);
assert.equal(gotas.visible, false);
assert.equal(frente.visible, false);
assert.equal(gotas.geometry.attributes.position, undefined, 'Se hicieron las gotas antes de la portada');
assert.deepEqual(ocultas.filter((o) => o.userData.antesDeCompilar).map((o) => o.id), [gotas.id], 'Las gotas se compilarían sin sus posiciones');
assert.deepEqual(ocultas.filter((o) => o.userData.preparaEspejo).map((o) => o.id), laminas.map((o) => o.id), 'Solo las láminas del frente necesitan la segunda pasada');

const { preparaOcultas } = await import('../valle3d/fuente/prepara-ocultas.js');
const cam = {}, ojo = { layers: laminas[0].layers }, agua = {};
const lago = { getReflectionCamera(c) { assert.equal(c, cam); return ojo; }, getRenderTarget: () => agua };
let destino = null;
const r = { getRenderTarget: () => destino, setRenderTarget(t) { destino = t; } };
const tandas = [];
function compila(lista, desde = cam) {
  if (lista.includes(gotas)) {
    const { position, k } = gotas.geometry.attributes;
    assert.ok(position?.count > 0 && k.count === position.count, 'Faltan los atributos de las gotas al compilar');
  }
  tandas.push([lista.map((o) => o.id), desde === cam ? 'principal' : desde === ojo ? 'reflejo' : '?', destino]);
}
const lote = (l) => preparaOcultas(l, r, cam, lago, compila);
const ajeno = tiempo.children.find((o) => o.material && o !== gotas && !laminas.includes(o));
assert.ok(ajeno);
lote([ajeno]);
lote([gotas, ...laminas, ajeno]);
assert.deepEqual(tandas, [[[ajeno.id], 'principal', null], [laminas.map((o) => o.id), 'reflejo', agua], [[gotas, ...laminas, ajeno].map((o) => o.id), 'principal', null]]);
const posicion = gotas.geometry.attributes.position;
assert.equal(gotas.visible, false);
assert.equal(frente.visible, false);
tiempo.pon({ lluvia: 1, gris: 1 }, true);
assert.equal(gotas.visible, true);
assert.equal(gotas.geometry.attributes.position, posicion, 'La lluvia rehízo las gotas');

const sinCapa = { id: -1, userData: { preparaEspejo: true }, layers: gotas.layers };
tandas.length = 0;
lote([sinCapa]);
assert.deepEqual(tandas, [[[-1], 'principal', null]]);
const otro = { ocupado: true };
destino = otro;
lote(laminas);
assert.equal(tandas.length, 2);
assert.equal(destino, otro);
destino = null;
assert.throws(() => preparaOcultas(laminas, r, cam, lago, () => { throw Error('fallo de prueba'); }), /fallo de prueba/);
assert.equal(destino, null, 'El espejo quedó activo al fallar la compilación');
console.log('936 · Gotas completas, reflejo selectivo y destino restaurado');
