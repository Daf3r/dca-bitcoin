// (783) Los tres pasan entre árboles al ir al telar y al cambiar de la
// ronda al correo. Lanzamos el rayo desde la cámara a la altura de la cara.
// El mismo rayo vale en vertical porque la posición de la cámara no cambia.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { semanaDelCirco } from '../app/static/en-el-pueblo.js';
import { ratosDe } from '../app/static/hermanos-3d.js';
import { carga } from './medidas_3d.mjs';

const ctx = { localStorage: { getItem: () => null }, document: { documentElement: { style: { setProperty() {} }, dataset: {}, toggleAttribute() {} }, querySelectorAll: () => [], addEventListener() {} }, console };
ctx.window = ctx;
vm.runInNewContext(readFileSync(new URL('../app/static/cielo.js', import.meta.url), 'utf8'), ctx);
const C = ctx.libroCielo;
const v = await carga('remiendo', `
  export { MIRAS, RATOS, TALLA, miraDePaso, conCirco, conPortal } from './tres-lugares.js';
  export { planDelDia, donde } from './tres-plan.js';
  export { juegos } from './los-juegos.js';
  export { ALMENDRO } from './mundo.js';
`);
const { T, MIRAS, RATOS, TALLA } = v;
v.juegos();

const monte = v.vegetacion(3), arboles = [], rayo = new T.Raycaster(), mat = new T.MeshBasicMaterial({ side: T.DoubleSide });
v.posa(v.mallaTerreno(), monte);
monte.updateMatrixWorld(true);
const cerca = new T.Box3(new T.Vector3(-32, -4, 74), new T.Vector3(26, 20, 137));
monte.traverseVisible(o => {
  if (!o.isInstancedMesh) return;
  o.geometry.computeBoundingBox();
  const m = new T.Matrix4(), b = new T.Box3();
  for (let i = 0; i < o.count; i++) {
    o.getMatrixAt(i, m);
    if (!m.premultiply(o.matrixWorld).determinant()) continue;
    if (!b.copy(o.geometry.boundingBox).applyMatrix4(m).intersectsBox(cerca) || b.max.y - b.min.y < 2.2) continue;
    const pieza = new T.Mesh(o.geometry, mat);
    pieza.matrixWorld.copy(m);
    arboles.push({ pieza, caja: b.clone(), x: m.elements[12], z: m.elements[14] });
  }
});
for (const [x, z] of [[2.82, 89.32], [-10.41, 90.84], v.ALMENDRO.en]) {
  assert.ok(arboles.some(o => Math.hypot(o.x - x, o.z - z) < .02), `Falta el árbol ${x}, ${z}`);
}
const camaras = (k) => [16 / 9, 9 / 16].map(as => {
  const [p, o, f] = MIRAS[k], tg = Math.min(Math.tan(75 * Math.PI / 360), Math.tan(f * Math.PI / 360) * Math.max(1, 1.5 / as));
  const cam = new T.PerspectiveCamera(360 / Math.PI * Math.atan(tg), as, .2, 500), a = new T.Vector3(...o);
  cam.position.fromArray(p);
  if (as < 1) a.y += cam.position.distanceTo(a) * 2 * tg * .13;
  cam.lookAt(a);
  cam.updateMatrixWorld();
  return cam;
});
const encuadre = { pasoAros: camaras('pasoAros'), pasoCorreo: camaras('pasoCorreo') };
assert.equal(v.miraDePaso([], 'cartero', 'telar'), '');
const lejos = [{ obj: { visible: true, position: new T.Vector3(-16, 1, 78) } }];
assert.equal(v.miraDePaso(lejos, 'cartero', 'arriba'), '');
assert.equal(v.miraDePaso(lejos, 'arriba', 'cartero'), 'pasoCorreo');
const ojo = new T.Vector3(), punto = new T.Vector3(), vistas = new Set();
let n = 0;
for (const f of ['2026-12-27', '2027-01-08', '2027-01-19']) {
  const ratos = ratosDe(C, f, {}, 'remiendo');
  v.conCirco(semanaDelCirco(f));
  v.conPortal(C.navidad(f));
  const plan = v.planDelDia(ratos, 160);
  for (let i = 1; i < plan.viajes.length; i++) {
    const [a, b, hasta, desde] = plan.viajes[i];
    for (let s = a; s < b; s += .12) {
      const mira = s < a + (b - a) * .35 ? plan.viajes[i - 1][2] : hasta;
      if (!(RATOS[mira]?.prado || mira === 'telar')) continue;
      const fila = Object.entries(TALLA.abajo).map(([q, h]) => ({ q, h, d: v.donde(plan, q, s).d })).filter(o => o.d);
      const k = v.miraDePaso(fila.map(({ d }) => ({ obj: { visible: true, position: d } })), desde, hasta);
      for (const { q, h, d } of fila) {
        if (d.x < -21 || d.x > 5 || d.z < 77 || d.z > 88 || d.y > 8) continue;
        const id = `${f}, ${s.toFixed(2)} s, ${q} en ${k}`;
        const cams = encuadre[k];
        assert.ok(cams, `Falta la vista de paso, ${id}`);
        ojo.set(d.x, d.y + h * .78, d.z);
        for (const c of cams) {
          punto.copy(ojo).project(c);
          assert.ok(Math.max(Math.abs(punto.x), Math.abs(punto.y)) < 1, `Fuera del encuadre, ${id}`);
        }
        vistas.add(k);
        rayo.ray.origin.copy(cams[0].position);
        for (const [lado, alto] of [[0, .78], [0, .68], [0, .89], [-.125, .78], [.125, .78]]) {
          punto.set(d.x + h * lado, d.y + h * alto, d.z);
          const u = rayo.ray.direction.subVectors(punto, rayo.ray.origin);
          rayo.far = u.length() - h * .105;
          u.normalize();
          for (const { pieza, caja, x, z } of arboles) {
            if (!rayo.ray.intersectsBox(caja)) continue;
            assert.equal(rayo.intersectObject(pieza, false).length, 0, `${id}, árbol de ${x.toFixed(2)}, ${z.toFixed(2)}`);
          }
          n++;
        }
      }
    }
  }
}
assert.deepEqual([...vistas].sort(), ['pasoAros', 'pasoCorreo']);
assert.ok(n > 1000);
console.log(`OK los tres hermanos entre las ramas, ${n} rayos en el prado y el telar`);
