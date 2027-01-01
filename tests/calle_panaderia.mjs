// (783) En el tramo entre la panadería y la ceiba chocaban las patas
// con las raíces y, más arriba, las orejas con el alero y las luces.
// Usamos los cinco cuerpos en marcha, con sus giros y pasos de verdad.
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

for (const mapa of ['valle', 'remiendo']) {
  const v = await carga(mapa, `
    export { PISO } from './pueblo.js';
    export { pisoAbajo } from './tres-lugares.js';
    export { tres } from './tres.js';
    export { juegos } from './los-juegos.js';
    export { compania, visten } from './peluche.js';
    export { llegan } from './osos.js';
  `);
  v.llegan(v.visten);
  const { T } = v, { vec, mallas, caras, cruces, zona } = medidas(T);
  const h = v.tres({ viejos: () => [], vecino: () => null });
  h.suma(v.compania(), 'compania');
  h.suma(v.juegos(h.visitas), 'juegos');
  const pasaje = zona(-37.45, 2, 92.8, 2.1, 2.4, 5.25);
  const casas = mallas(v.pueblo());
  if (mapa === 'remiendo') {
    // Desde el recodo, el último paso de la rosada está en mitad de la ruta.
    const losa = caras(casas, zona(-24.786, .63, 86.2, 1, .05, .5));
    const rayo = new T.Ray(vec(), vec(0, -1, 0)), p = vec();
    for (const x of [-25.39, -24.786, -24.18]) for (const z of [85.92, 86.2, 86.48]) {
      rayo.origin.set(x, 2, z);
      let y = -Infinity;
      for (const { tri } of losa) if (rayo.intersectTriangle(...tri, false, p)) y = Math.max(y, p.y);
      assert.ok(Math.abs(v.pisoAbajo(x, z) - y) < .015, 'La pisada se hunde en el peldaño');
    }
  }
  const solidos = caras(casas, pasaje.clone().expandByScalar(2)).filter(t => t.caja.max.y > v.PISO + .005);
  assert.ok(solidos.length > 1000);
  const porAqui = new T.Box3(), punto = vec(), mira = [0, 0], cuenta = new Map();
  // Ensayamos la fila al salir del correo y dos vueltas del guía, en
  // sentido contrario. En cada una toma la curva en otro paso. (941)
  // En el valle, entre semana, ya están en la plaza antes de las cartas:
  // la segunda es la del domingo, que sí vienen del prado.
  const vienen = mapa === 'valle' ? '2027-01-10' : '2027-01-08';
  for (const [f, desde, hasta] of [
    ['2027-01-19', 42824, 42879], [vienen, 41379, 41402], ['2027-01-02', 44377, 44399],
  ]) {
    h.pon({ f, ratos: ratosDe(C, f, {}, mapa === 'valle' ? '' : mapa), circo: semanaDelCirco(f), portal: C.navidad(f) });
    const salida = f === '2027-01-19';
    let guia = 0, farol = 0;
    for (let s = desde; s < hasta; s += .63) {
      h.mueve(s % 3600, { s, tu: 160, deUna: true, mira, quieto: false });
      h.grupo.updateMatrixWorld(true);
      for (const oso of [...h.todos, ...h.visitas.compania.todos]) {
        if (!salida && oso.quien !== 'guia') continue;
        const { obj, quien } = oso;
        if (!obj.visible || !pasaje.containsPoint(obj.position)) continue;
        const z = obj.position.z;
        if (quien === 'guia' && Math.abs(z - 91.2) < 1.25) guia++;
        if (quien === 'guia' && Math.abs(z - 95.7) < 1.25) farol++;
        cuenta.set(quien, 1 + (cuenta.get(quien) ?? 0));
        porAqui.copy(pasaje).min.set(obj.position.x - 2, 0, z - 2);
        porAqui.max.set(obj.position.x + 2, 5.5, z + 2);
        const cerca = solidos.filter(t => t.caja.intersectsBox(porAqui));
        obj.traverseVisible(o => {
          if (!o.isMesh || o.material.transparent) return;
          const geometria = o.geometry, p = geometria.attributes.position.clone(), caja = new T.Box3();
          for (let i = 0; i < p.count; i++) {
            o.getVertexPosition(i, punto).applyMatrix4(o.matrixWorld);
            p.setXYZ(i, punto.x, punto.y, punto.z);
            caja.expandByPoint(punto);
          }
          const obstaculos = cerca.filter(t => t.caja.intersectsBox(caja));
          if (!obstaculos.length) return;
          const hits = cruces({ p, ix: geometria.index?.array }, obstaculos);
          assert.equal(hits.length, 0, `${mapa} ${f} ${s.toFixed(2)} s, ${quien} toca el pueblo en la calle de la panadería, altura ${hits[0]}`);
        });
      }
    }
    assert.ok(guia > 0 && farol > 0, `${mapa} ${f}, falta el paso del guía por la ceiba o el farol`);
  }
  assert.equal(cuenta.size, 5);
  assert.ok([...cuenta.values()].every(n => n >= 4));
  console.log(`OK ${mapa}, ${[...cuenta.values()].reduce((s, n) => s + n, 0)} posturas de los cinco en la calle de la panadería`);
}
