// En la curva de la acera, el punto bajo el centro de un oso y el
// que pisa con la puntera pueden estar en dos paños distintos de la lona.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { semanaDelCirco } from '../app/static/en-el-pueblo.js';
import { ratosDe } from '../app/static/hermanos-3d.js';
import { carga, medidas } from './medidas_3d.mjs';

const ctx = { localStorage: { getItem: () => null }, document: { documentElement: { style: { setProperty() {} }, dataset: {}, toggleAttribute() {} }, querySelectorAll: () => [], addEventListener() {} }, console };
ctx.window = ctx;
vm.runInNewContext(readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
const C = ctx.libroCielo;
const v = await carga('remiendo', `
  export { tres } from './tres.js';
  export { compania, visten } from './peluche.js';
  export { juegos } from './los-juegos.js';
  export { llegan } from './osos.js';
  export { Modelo } from './util.js';
  export { casa } from './tres-casa.js';
  export { senda, hiloDelCamino } from './sendero.js';`);
v.llegan(v.visten);
const h = v.tres({ viejos: () => [], vecino: () => null });
h.suma(v.compania(), 'compania');
h.suma(v.juegos(h.visitas), 'juegos');
const { T } = v, { caras, muestra, zona, radio, punto, vec } = medidas(T);
const calle = new v.Modelo(), casas = new v.Modelo();
v.senda(calle);
v.casa(casas, new v.Modelo());

// Mallas dibujadas, independientes de la fórmula de apoyo. Una cuadrícula
// limita cada rayo vertical a las caras vecinas, incluido el hilo.
const formas = [v.mallaTerreno(), calle.geometria(), casas.geometria(), v.hiloDelCamino().geometry];
const cerca = new Map(), celda = a => Math.floor(a * 4), clave = (x, z) => x * 1000 + z;
for (const { tri, caja } of caras(formas.map(g => muestra(g)), zona(-9, 1.5, 76, 4, 1.5, 3))) {
  for (let x = celda(Math.max(-13, caja.min.x)); x <= celda(Math.min(-5, caja.max.x)); x++) {
    for (let z = celda(Math.max(73, caja.min.z)); z <= celda(Math.min(79, caja.max.z)); z++) {
      const k = clave(x, z);
      if (!cerca.has(k)) cerca.set(k, []);
      cerca.get(k).push(tri);
    }
  }
}
radio.direction.set(0, -1, 0);
const p = vec(), grupos = new WeakMap();
function separacion(obj) {
  const piel = obj.children.find(o => o.isSkinnedMesh && o.geometry.attributes.color), g = piel.geometry;
  if (!grupos.has(g)) {
    const { position, skinIndex } = g.attributes, indices = [];
    for (let i = 0; i < position.count; i++) {
      const b = skinIndex.getX(i);
      if (b === 13 || b === 14 || position.getY(i) < 17) indices.push(i);
    }
    grupos.set(g, indices);
  }
  let bajo = Infinity, pie = Infinity;
  for (const i of grupos.get(g)) {
    piel.getVertexPosition(i, p).applyMatrix4(piel.matrixWorld);
    if (p.y > obj.position.y + .55) continue;
    radio.origin.set(p.x, 3.2, p.z);
    const b = g.attributes.skinIndex.getX(i);
    for (const tri of cerca.get(clave(celda(p.x), celda(p.z))) ?? []) {
      if (!radio.intersectTriangle(...tri, false, punto)) continue;
      bajo = Math.min(bajo, p.y - punto.y);
      if (b === 13 || b === 14) pie = Math.min(pie, p.y - punto.y);
    }
  }
  return { bajo, pie };
}

let poses = 0, caso = false, minimo = Infinity;
function coloca(s) {
  h.mueve(s % 3600, { s, tu: 160, deUna: true, mira: [0, 0], quieto: false });
  h.grupo.updateMatrixWorld(true);
}
for (const [f, inicio, fin, sentido] of [['2027-01-08', 41343, 41376, -1], ['2027-01-19', 42868, 42896, 1]]) {
  h.pon({ f, ratos: ratosDe(C, f, {}, 'remiendo'), circo: semanaDelCirco(f), portal: C.navidad(f) });
  const paso = new Map();
  const doblez = -10.872;
  let cruce = 0;
  for (let k = 0; inicio + .15 * k < fin; k++) {
    const s = inicio + .15 * k;
    coloca(s);
    for (const { quien, obj } of [...h.todos, ...h.visitas.compania.todos]) {
      const { x, z } = obj.position;
      if (!obj.visible || x < -11.2 || x >= -6.9 || z <= 74.9 || z >= 77.3) continue;
      const { bajo, pie } = separacion(obj), cual = `${quien} · ${f} · ${s}`;
      assert.ok(bajo >= -.0001, `${cual} atraviesa el piso ${-bajo} m`);
      assert.ok(pie < .09, `${cual} levanta los dos pies ${pie} m`);
      // Mover el buzón cambia cuánto tarda el guía hasta la curva. Miramos tanto el instante original como el punto exacto del doblez.
      if (f === '2027-01-19' && s === 42869.35 && quien === 'guia') assert.ok(pie < .001, cual);
      const q = paso.get(quien) ?? { primero: x, apoyos: 0, n: 0, ultimo: x, s };
      if (quien === 'guia' && q.ultimo < doblez && x >= doblez) cruce = q.s + (s - q.s) * (doblez - q.ultimo) / (x - q.ultimo);
      q.ultimo = x;
      q.s = s;
      q.n++;
      if (pie < .001) q.apoyos++;
      paso.set(quien, q);
      minimo = Math.min(minimo, bajo);
      poses++;
    }
  }
  if (f === '2027-01-19') {
    assert.ok(cruce > inicio && cruce < fin, 'el guía no cruzó el doblez de la tela');
    coloca(cruce);
    const { obj } = h.todos.find(o => o.quien === 'guia');
    const { x, z } = obj.position, { bajo, pie } = separacion(obj);
    assert.ok(obj.visible && bajo >= -.0001 && pie < .001 && Math.abs(x - doblez) < .01 && Math.abs(z - 75.124) < .01, JSON.stringify({ cruce, x, z, bajo, pie }));
    caso = true;
  }
  for (const quien of ['guia', 'camisita', 'chiquitin', 'peluche', 'peque']) {
    const q = paso.get(quien);
    assert.ok(q && (q.ultimo - q.primero) * sentido > 3.5, `${quien} no recorrió la curva el ${f}`);
    assert.ok(q.apoyos > q.n / 2, `${quien} sin apoyos de suela el ${f}`);
  }
}
assert.ok(caso && poses >= 200);
console.log(`OK · ${poses} posturas de los cinco en ambos sentidos. Mínimo sobre la tela ${minimo.toFixed(7)} m`);
