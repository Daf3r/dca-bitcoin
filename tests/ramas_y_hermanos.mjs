// (783) Los tres pasan entre árboles al ir al telar y al cambiar de la
// ronda al correo. Lanzamos el rayo desde la cámara a la altura de la cara.
// El mismo rayo vale en vertical porque la posición de la cámara no cambia.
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
  export { MIRAS, RATOS, TALLA, VADO, miraDePaso, conCirco, conPortal } from './tres-lugares.js';
  export { vado } from './tres-casa.js';
  export { Modelo } from './util.js';
  export { cebra, hiloDelCamino, senda } from './sendero.js';
  export { planDelDia, donde } from './tres-plan.js';
  export { juegos } from './los-juegos.js';
  export { ALMENDRO } from './mundo.js';
  export { biblioteca, SOLAR, TERMINADA } from './obra.js';
`);
const { T, MIRAS, RATOS, TALLA } = v;
v.juegos();

const monte = v.vegetacion(3), arboles = [], rayo = new T.Raycaster(), mat = new T.MeshBasicMaterial({ side: T.DoubleSide });
const suelo = v.mallaTerreno();
v.posa(suelo, monte);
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
const recodo = [[-16.15, 74.4, 1.35], [-18.042, 77.135, 1.38]];
for (const [x, z] of [[2.82, 89.32], [-10.41, 90.84], v.ALMENDRO.en, ...recodo]) {
  assert.ok(arboles.some(o => Math.hypot(o.x - x, o.z - z) < .02), `Falta el árbol ${x}, ${z}`);
}
// La biblioteca se monta por separado. Las copas se veían despejadas y
// aún quedaba la última hilera de tejas delante de las caras.
const casa = v.biblioteca(v.TERMINADA), solar = v.SOLAR;
casa.updateMatrixWorld(true);
const muros = [];
casa.traverseVisible(o => {
  if (!o.isMesh || o.material.transparent) return;
  const pieza = new T.Mesh(o.geometry, mat);
  pieza.matrixWorld.copy(o.matrixWorld);
  o.geometry.computeBoundingBox();
  muros.push({ pieza, caja: o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld) });
});
assert.ok(muros.length);
const alMuro = (x, z) => {
  const a = x - solar.x, b = z - solar.z, c = Math.cos(solar.ry), s = Math.sin(solar.ry);
  return Math.hypot(Math.max(0, Math.abs(a * c - b * s) - solar.an / 2), Math.max(0, Math.abs(a * s + b * c) - solar.al / 2));
};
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
// Las marcas blancas iban de más de un centímetro bajo el asfalto a
// casi dieciséis por encima. Una amarilla atravesaba dos de ellas.
function pintado(calle, hilo) {
  const { muestra, caras, caja, cruces, radio, punto } = medidas(T);
  const rayas = new v.Modelo();
  v.cebra(rayas);
  const blancas = rayas.partes.slice(), amarillas = calle.partes.filter(g => {
    const { hueso, color } = g.attributes, a = hueso.getX(0);
    return a < -1000 && a > -2000 && new T.Color().fromBufferAttribute(color, 0).getHex() === 0xffd862; // (862) de lana: el lomo de la hebra
  });
  assert.equal(blancas.length, 6);
  assert.equal(amarillas.length, 23);
  const pintura = muestra(rayas.geometria()), marco = caja(pintura).expandByScalar(.2);
  assert.equal(cruces(pintura, caras(amarillas.map(g => muestra(g)), marco)).length, 0);
  assert.equal(cruces(pintura, caras([hilo], marco)).length, 0);
  const asfalto = caras(calle.partes.map(g => muestra(g)), marco);
  for (const g of blancas) {
    const marca = muestra(g);
    assert.ok(cruces(marca, asfalto).length, 'Raya sin apoyo');
    radio.direction.set(0, -1, 0);
    let n = 0;
    for (let i = 0; i < marca.p.count; i++) {
      if (g.attributes.normal.getY(i) <= .8) continue;
      radio.origin.set(marca.p.getX(i), 3, marca.p.getZ(i));
      let y = -Infinity;
      for (const { tri } of asfalto) if (radio.intersectTriangle(...tri, false, punto)) y = Math.max(y, punto.y);
      assert.ok(Math.abs(marca.p.getY(i) - y - .02) < .003, 'La pintura se mete en la calle o flota');
      n++;
    }
    assert.ok(n >= 10, 'Faltan muestras en la parte alta de la raya');
  }
}

// En el paso de cebra el filo quedaba más de medio metro por encima
// del suelo. La rampa tiene que tocar las dos superficies y dejar el hilo libre.
function cruceDeLaAcera() {
  const { muestra, caras, caja, cruces, radio, punto } = medidas(T);
  const tela = new v.Modelo(), calle = new v.Modelo();
  v.vado(tela);
  v.senda(calle);
  const r = muestra(tela.geometria()), marco = caja(r).expandByScalar(.2);
  const hilo = muestra(v.hiloDelCamino().geometry), puntadas = caras([hilo], marco);
  pintado(calle, hilo);
  const calzada = caras([muestra(calle.geometria())], marco), cerro = caras([muestra(suelo)], marco);
  assert.ok(puntadas.length);
  assert.equal(cruces(r, puntadas).length, 0, 'El hilo atraviesa la rampa');
  assert.ok(cruces(r, calzada).length, 'Falta el apoyo en el cordón');
  assert.ok(cruces(r, cerro).length, 'Falta el apoyo en la ladera');
  const todo = [...caras([r], marco), ...calzada, ...cerro, ...puntadas];
  radio.direction.set(0, -1, 0);
  return (x, z) => {
    radio.origin.set(x, 3, z);
    let y = -Infinity;
    for (const { tri } of todo) if (radio.intersectTriangle(...tri, false, punto)) y = Math.max(y, punto.y);
    return y;
  };
}
const pisa = cruceDeLaAcera();
for (const k of [.08, .5, .92]) {
  let previo = null;
  for (let d = 4; d < v.VADO.fin; d += .05) {
    const u = v.VADO.izq(d) * (1 - k) + v.VADO.der(d) * k;
    const y = pisa(...v.VADO.en(d, u));
    assert.ok(Number.isFinite(y) && (!previo || Math.abs(y - previo) < .09), `Escalón a ${d} m de la cebra`);
    previo = y;
  }
}
let desnivel = 0, vados = 0;
const ojo = new T.Vector3(), punto = new T.Vector3(), vistas = new Set();
let n = 0, cruce = 0, margen = Infinity;
for (const f of ['2026-12-27', '2027-01-02', '2027-01-08', '2027-01-09', '2027-01-19']) {
  const ratos = ratosDe(C, f, {}, 'remiendo');
  v.conCirco(semanaDelCirco(f));
  v.conPortal(C.navidad(f));
  const plan = v.planDelDia(ratos, 160);
  for (let i = 1; i < plan.viajes.length; i++) {
    const [a, b, hasta, desde] = plan.viajes[i];
    for (let s = a; s < b; s += .12) {
      const mira = s < a + (b - a) * .35 ? plan.viajes[i - 1][2] : hasta;
      const ronda = RATOS[mira]?.prado || mira === 'telar';
      const fila = Object.entries(TALLA.abajo).map(([q, h]) => ({ q, h, d: v.donde(plan, q, s).d })).filter(o => o.d);
      const k = v.miraDePaso(fila.map(({ d }) => ({ obj: { visible: true, position: d } })), desde, hasta);
      for (const { q, h, d } of fila) {
        if (d.y > 8) continue;
        if (d.x >= -11.2 && d.x < -6.9 && d.z > 74.9 && d.z < 77.3) {
          desnivel = Math.max(desnivel, Math.abs(d.y - pisa(d.x, d.z)));
          vados++;
        }
        const junto = d.x >= -22 && d.x <= -7 && d.z >= 69 && d.z <= 85;
        if (junto) {
          margen = Math.min(margen, alMuro(d.x, d.z) - h * .37);
          for (const [x, z, r] of recodo) {
            assert.ok(Math.hypot(x - d.x, z - d.z) > r + h * .32, `Tocan la copa del recodo, ${q} en ${f}`);
          }
          assert.ok(Math.hypot(-21.68 - d.x, 81.436 - d.z) > .231 + h * .385, `Pisan la flor del recodo, ${q} en ${f}`);
          if (hasta === 'comen') cruce++;
        }
        const enRonda = ronda && d.x >= -21 && d.x <= 5 && d.z >= 77 && d.z <= 88;
        if (!(enRonda || (junto && k))) continue;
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
          for (const { pieza, caja } of muros) {
            if (!rayo.ray.intersectsBox(caja)) continue;
            assert.equal(rayo.intersectObject(pieza, false).length, 0, `${id}, detrás de la biblioteca`);
          }
          n++;
        }
      }
    }
  }
}
assert.deepEqual([...vistas].sort(), ['pasoAros', 'pasoCorreo']);
assert.ok(cruce > 100, 'No pasaron por la calle que lleva al almuerzo');
assert.ok(margen > .2, `Solo quedan ${margen.toFixed(2)} m hasta la pared de la biblioteca`);
assert.ok(vados > 100 && desnivel < .10, `${vados} pasos en la cebra, ${desnivel} m de desnivel`);
assert.ok(n > 1000);
console.log(`OK los tres hermanos entre las ramas, ${n} rayos en el prado, la biblioteca y el telar. Al muro sobran ${margen.toFixed(2)} m`);
console.log(`OK ${vados} pisadas en la cebra con un desnivel máximo de ${desnivel.toFixed(3)} m`);
