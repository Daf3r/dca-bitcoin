// (783) En el remendado se cose alrededor de la milpa. La máquina del
// telar se mueve, y en enero el rastrojo convive con seis estacas y vientos.
import assert from 'node:assert/strict';
import { carga, medidas } from './medidas_3d.mjs';

const v = await carga('remiendo', `
  export { LUMBRES } from './lumbres.js';
  export { Modelo, semilla } from './util.js';
  export { obraDelMuelle } from './muelle-laguna.js';
  export { temporada } from './temporada.js';
  export { aLaguna, altura } from './terreno.js';
  export { circo, enCirco } from './circo.js';
  export { BROTES, MILPA, PICOTEAN, FAENA, aqui, enMilpa } from './milpa-plano.js';
  export { PLANO, TELAR, TALLA, RATOS } from './tres-lugares.js';
  export { VISTAS } from './mundo.js';
`);
const { T, VISTAS: { milpa: vista }, PLANO: { CAMINOS, CRUCES } } = v;
const { vec, mallas, caja, muestra, caras, cruces, zona } = medidas(T);
const patio = zona(v.MILPA.x, 2, v.MILPA.z, 6, 5, 5.6);
const telar = zona(v.TELAR.x, 2, v.TELAR.z, v.TELAR.ancho / 2 + .95, 4, 3.35);
const cam = new T.PerspectiveCamera(vista.fov, 16 / 9, .2, 700);
cam.position.fromArray(vista.p);
cam.lookAt(...vista.o);
cam.updateMatrixWorld();
// Apertura y margen superior del modo vertical del recorrido.
const as = 9 / 16, tg = Math.min(Math.tan(75 * Math.PI / 360), Math.tan(vista.fov * Math.PI / 360) * 1.05 / as);
const movil = new T.PerspectiveCamera(360 / Math.PI * Math.atan(tg), as, .2, 700);
movil.position.copy(cam.position);
const objetivo = vec(...vista.o);
objetivo.y += movil.position.distanceTo(objetivo) * 2 * tg * .13;
movil.lookAt(objetivo);
movil.updateMatrixWorld();
const pasos = [];
for (const [a, b, ...l] of CAMINOS) {
  const puntos = [CRUCES[a], ...l, CRUCES[b]];
  for (let i = 1; i < puntos.length; i++) {
    const [x, z] = puntos[i - 1], [xx, zz] = puntos[i], dx = xx - x, dz = zz - z, d = dx * dx + dz * dz || 1;
    if (Math.max(x, xx) < 12 || Math.min(x, xx) > 26 || Math.max(z, zz) < 85 || Math.min(z, zz) > 98) continue;
    pasos.push((u, w) => {
      const t = Math.max(0, Math.min(1, ((u - x) * dx + (w - z) * dz) / d));
      return Math.hypot(u - x - dx * t, w - z - dz * t);
    });
  }
}
assert.ok(pasos.length > 8);
assert.equal(v.PICOTEAN.length, 4);
for (const grupo of v.PICOTEAN) {
  assert.equal(grupo.length, 3);
  for (const [x, z] of grupo) {
    assert.ok(v.aLaguna(x, z) > .25 && !v.enMilpa(x, z, .5));
    for (const [a, b] of Object.values(v.FAENA)) assert.ok(Math.hypot(a - x, b - z) > 1.2);
  }
}

// Fuera de la antigua parcela hay matas, flores, pasto y juncos que se
// apartan a mano. Solo transformar los ejemplares que alcanzan este patio.
const monte = v.vegetacion(3), verde = [], ladera = v.mallaTerreno();
v.posa(ladera, monte);
const alrededores = zona(21, 2, 91, 12, 7, 10), orillas = [];
monte.updateMatrixWorld(true);
// El último trecho hacia las capitas forma parte del rato y queda más
// allá del cruce del plano. La mata grande caía en medio de este arco.
const capitas = v.RATOS.capitas;
const arco = [CRUCES.capitas, ...capitas.entra.guia, capitas.estan.guia].map(([x, z]) => vec(x, 0, z));
const puntosDeOrilla = [[14.57, 91.74], [14.96, 90.12], [25.84, 87.66], [27.62, 86.83], [24.54, 88.41]];
for (const [x, z] of puntosDeOrilla) {
  const mata = monte.userData.bajos.find(([u, , w]) => Math.hypot(u - x, w - z) < .01);
  assert.ok(mata?.[3] > 0, `Falta la mata de ${x}, ${z}`);
  const pie = vec(x, 0, z), radio = .7 * mata[3];
  assert.ok(v.aLaguna(x, z) > radio, `Mata en la laguna, ${x}, ${z}`);
  for (let i = 1; i < arco.length; i++) {
    const tramo = new T.Line3(arco[i - 1], arco[i]);
    const distancia = tramo.closestPointToPoint(pie, true, vec()).distanceTo(pie);
    assert.ok(distancia > radio + .3 * v.TALLA.abajo.guia, `El guía roza la mata de ${x}, ${z}`);
  }
}
monte.traverseVisible(o => {
  if (!o.isInstancedMesh) return;
  o.geometry.computeBoundingBox();
  const m = new T.Matrix4(), b = new T.Box3();
  for (let i = 0; i < o.count; i++) {
    o.getMatrixAt(i, m);
    m.premultiply(o.matrixWorld);
    if (!m.determinant() || !b.copy(o.geometry.boundingBox).applyMatrix4(m).intersectsBox(alrededores)) continue;
    const planta = muestra(o.geometry, m);
    orillas.push({ planta, pie: vec().setFromMatrixPosition(m), limites: b.clone() });
    if (b.intersectsBox(patio)) verde.push(planta);
  }
});
assert.ok(verde.length > 30);
// Comprobar las 36 raíces trasplantadas sobre la malla ya inclinada. En
// el primer ensayo varias hierbas coincidían con los pétalos de una flor.
assert.equal(v.BROTES.hierbas.length, 31);
assert.equal(v.BROTES.flores.length, 5);
const elegidas = new Set(), cuesta = caras([muestra(ladera)], alrededores);
for (const [, , x, z] of [...v.BROTES.hierbas, ...v.BROTES.flores]) {
  const pie = orillas.find(({ pie: p }) => Math.hypot(p.x - x, p.z - z) < .002);
  assert.ok(pie && !elegidas.has(pie), `Falta la raíz de ${x}, ${z}`);
  elegidas.add(pie);
  const alrededor = pie.limites.clone().expandByScalar(.01);
  const otras = orillas.filter(a => a !== pie && a.limites.intersectsBox(alrededor)).map(a => a.planta);
  assert.ok(cruces(pie.planta, cuesta.filter(a => a.caja.intersectsBox(alrededor))).length, `Sin suelo en ${x}, ${z}`);
  assert.equal(cruces(pie.planta, caras(otras, alrededor)).length, 0, `Hojas cruzadas en ${x}, ${z}`);
}
const orilla = new v.Modelo();
v.obraDelMuelle(orilla, new v.Modelo(), v.semilla(9));
const muelle = caras([muestra(orilla.geometria(0))], zona(23, 1, 91, 5, 3, 5));
assert.ok(muelle.length > 1000);

const diario = v.temporada(), circo = v.circo(), punto = vec(), rayo = new T.Ray(vec(), vec(0, -1, 0));
for (const [milpa, cuantas] of [['siembra', 39], ['jilote', 39], ['doblada', 39], ['tapisca', 27], ['rastrojo', 0]]) {
  diario.pon({ milpa, brote: 1 }, milpa === 'rastrojo');
  const campo = diario.grupo.children[0];
  assert.ok(campo.visible);
  const plantas = campo.children.find(o => o.isInstancedMesh), tierra = mallas(campo);
  assert.equal(plantas?.count ?? 0, cuantas, milpa);
  // El espantajo cuelga de la otra malla. La de tierra se reconoce por
  // incluir también la orla del huerto de la abuela, al oeste del telar.
  const suelo = caras(tierra.filter(g => caja(g).min.x < 10), patio), matas = [];
  assert.ok(suelo.length > 3500);
  for (let i = 0; i < cuantas; i++) {
    const m = new T.Matrix4();
    plantas.getMatrixAt(i, m);
    m.premultiply(plantas.matrixWorld);
    const mata = muestra(plantas.geometry, m), pie = vec().setFromMatrixPosition(m);
    matas.push(mata);
    assert.ok(v.enMilpa(pie.x, pie.z));
    rayo.origin.copy(pie);
    rayo.origin.y += 2;
    let alto = -Infinity;
    for (const { tri, caja } of suelo) {
      if (rayo.intersectsBox(caja) && rayo.intersectTriangle(...tri, false, punto)) alto = Math.max(alto, punto.y);
    }
    assert.ok(alto >= caja(mata).min.y && alto < pie.y + .35, `${milpa}, tallo ${i + 1} sin apoyo`);
  }
  const figuras = tierra.filter(g => caja(g).min.x >= 10);
  if (cuantas) {
    // El farol cuelga del brazo del espantajo. Su centro real y el punto
    // que calienta el maíz en el sombreador tienen que coincidir.
    const foco = campo.children.find(o => o.visible && o.children.length).children[0];
    const luz = caja(mallas(foco)[0]).getCenter(vec()).toArray().map(x => x.toFixed(2));
    assert.ok(v.LUMBRES.includes(`vec4(${luz.join(',')},8.50)`), `Farol en ${luz.join(',')}`);
    const figura = caras(figuras, patio);
    assert.ok(figura.length > 1000);
    for (const mata of matas) assert.equal(cruces(mata, figura).length, 0, `${milpa}, hoja del maíz en el espantajo`);
  }
  const todo = [...tierra, ...matas];
  for (const o of todo) assert.equal(cruces(o, muelle).length, 0, `${milpa}, carretes de la laguna`);
  assert.equal(caras(todo, telar).length, 0, `${milpa}, telar o lanzadera`);
  let agua = 99, paso = 99, borde = 0;
  for (const { p } of todo) for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    // La misma malla trae la orla del huerto de la abuela, al otro lado del pueblo.
    if (x < 10) continue;
    punto.set(x, p.getY(i), z).project(cam);
    borde = Math.max(borde, Math.abs(punto.x), Math.abs(punto.y));
    punto.set(x, p.getY(i), z).project(movil);
    borde = Math.max(borde, Math.abs(punto.x), Math.abs(punto.y));
    agua = Math.min(agua, v.aLaguna(x, z));
    for (const d of pasos) paso = Math.min(paso, d(x, z));
    assert.ok(!v.enCirco(x, z, .03), `${milpa}, en el área de la carpa`);
  }
  assert.ok(agua > .75 && paso > 1.15 && borde < .95, `${milpa}, al agua ${agua}, al camino ${paso}, encuadre ${borde}`);
  if (milpa === 'jilote' || milpa === 'rastrojo') {
    const campoEntero = [...suelo, ...caras([...figuras, ...matas], patio)];
    for (const o of verde) assert.equal(cruces(o, campoEntero).length, 0, `${milpa}, planta en ${caja(o).getCenter(vec()).toArray()}`);
  }
  if (milpa === 'rastrojo') {
    for (const alza of [0, .5, 1]) {
      circo.pon({ alza });
      const tensores = caras(mallas(circo.grupo), patio);
      assert.ok(tensores.length > 8);
      const r = new T.Raycaster();
      r.ray.origin.copy(cam.position);
      for (const u of [-5.55, -2.5, 0, 2.5, 5.55]) for (const w of [-3.2, 0, 3.2]) {
        const [x, z] = v.aqui(u, w);
        r.ray.direction.subVectors(vec(x, v.altura(x, z) + .15, z), cam.position);
        r.far = r.ray.direction.length() - .1;
        r.ray.direction.normalize();
        const tapa = r.intersectObject(circo.grupo).find(h => h.object.visible && !h.object.material.transparent);
        assert.ok(!tapa, `La carpa tapa la milpa en ${x}, ${z}`);
      }
      for (const o of [...tierra, ...verde]) assert.equal(cruces(o, tensores).length, 0, `Estacas del circo, altura ${alza}`);
    }
  }
  console.log(`ok   ${milpa}, ${cuantas} matas, ${agua.toFixed(2)} m al agua y ${paso.toFixed(2)} m al camino`);
}
console.log('OK telar y milpa');
