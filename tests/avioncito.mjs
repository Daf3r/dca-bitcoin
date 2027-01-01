// El avioncito. Al caminar de la mano tienen que tocarse las patitas y quedar libres ambas cabezas.
import assert from 'node:assert/strict';
import { piezasDelMapa } from './piezas_del_mapa.mjs';

const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
globalThis.document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const entrada = `
  import './aparte.js'; // primero, que aquí ya lo trae todo: si no, los lugares de los tres se dan la vuelta
  export { JUNTOS } from './con-ellos.js';
  export { L, REVISA, enJuego } from './juegos.js';
  export { tres } from './tres.js';
  export { compania, visten } from './peluche.js';
  export { llegan } from './osos.js';
  export { juegos } from './los-juegos.js';
  export { Vector3 } from 'three';`;

// La cabeza, las orejas y las manos llevan un solo hueso por vértice.
// Leerlos una vez en su espacio permite revisar toda la piel en cada cuadro.
function piel(s, indices) {
  const m = s.obj.children.find(o => o.isSkinnedMesh && o.geometry.attributes.color);
  const { position, skinIndex, skinWeight } = m.geometry.attributes;
  const puntos = [];
  for (let i = 0; i < position.count; i++) {
    const h = skinIndex.getX(i);
    if (!indices.includes(h)) continue;
    assert.ok(skinWeight.getX(i) > 0.999);
    const local = s.obj.position.clone().fromBufferAttribute(position, i).applyMatrix4(m.skeleton.boneInverses[h]);
    puntos.push({ local, mundo: local.clone(), matriz: s.huesos[h].matrixWorld });
  }
  assert.ok(puntos.length);
  return () => puntos.map(p => p.mundo.copy(p.local).applyMatrix4(p.matriz));
}
// Un plano entre las dos figuras demuestra que no se cruzan ni siquiera al ladear las orejas.
function borde(puntos, eje, sentido) {
  let max = -Infinity;
  for (const p of puntos) max = Math.max(max, sentido * p.dot(eje));
  return max;
}
function distancia(a, b) {
  let d = Infinity;
  for (const p of a) for (const q of b) d = Math.min(d, p.distanceToSquared(q));
  return Math.sqrt(d);
}

for (const mapa of ['', 'reino', 'remiendo', 'tortuga', 'islas']) {
  const P = await piezasDelMapa(mapa, entrada);
  P.llegan(P.visten);
  const her = P.tres({ viejos: () => [], vecino: () => null }), dos = P.compania();
  her.suma(dos, 'compania');
  const juegos = P.juegos(her.visitas);
  her.suma(juegos, 'juegos');
  function posa(s) {
    her.mueve(s, { s, tu: 160, deUna: true, mira: [0, 0], quieto: false, ojo: new P.Vector3(0, 40, 90) });
    her.grupo.updateMatrixWorld(true);
  }
  her.pon({ f: '2027-06-16', ratos: [['pelota', 8.45, 9.4], ['hombros', 9.45, 10.35], ['bandeja', 10.4, 11.25]], circo: false, portal: false });
  posa(8.5 * 3600);
  assert.equal(juegos.revisa().length, 1);
  posa(9.5 * 3600);
  assert.equal(juegos.grupo.visible, false, 'Se guardó la pelota');
  const { hoy, tres } = P.JUNTOS, { c0, dura } = hoy.plan.ratos.hombros, desde = hoy.llegan.hombros;
  const inicio = c0 + Math.max(4, desde + 1.6), { va, T } = P.REVISA.JUEGOS.hombros;
  for (const camino of Object.values(va)) {
    const p = camino.en(0), q = camino.en(T);
    assert.ok(Math.hypot(p.x - q.x, p.z - q.z) < 0.001 && Math.cos(p.ry - q.ry) > 0.9999, 'Vuelven al mismo puesto');
  }
  const cinco = [...tres, ...dos.todos], a = cinco.find(s => s.quien === 'peque'), b = cinco.find(s => s.quien === 'camisita');
  const cabeza = piel(a, [2, 15, 16]), cara = piel(b, [2, 15, 16]), derecha = piel(a, [12]), izquierda = piel(b, [11]);
  const p = new P.Vector3(), q = new P.Vector3(), eje = new P.Vector3();
  let aire = Infinity, lejos = 0;
  for (let j = 394; j <= 695; j++) {
    posa(inicio + j / 10);
    const marca = `${mapa || 'valle'} a los ${j / 10} s`;
    assert.ok(cinco.every(s => s.obj.visible), marca);
    a.huesos[2].localToWorld(p.set(0, 22, 0));
    b.huesos[2].localToWorld(q.set(0, 22, 0));
    eje.subVectors(q, p).normalize();
    aire = Math.min(aire, -borde(cabeza(), eje, 1) - borde(cara(), eje, -1));
    assert.ok(aire > 0, 'Se enciman las cabezas en ' + marca);
    if (j < 416 || j > 670) continue;
    a.huesos[12].getWorldPosition(p);
    b.huesos[11].getWorldPosition(q);
    assert.ok(p.distanceTo(q) < 0.4 && p.y < q.y && q.sub(p).dot(eje) > 0.2, 'Se separan o cruzan las manos en ' + marca);
    if (j % 40 === 0 || j === 416 || j === 484 || j === 655 || j === 670) {
      lejos = Math.max(lejos, distancia(derecha(), izquierda()));
      assert.ok(lejos < 0.03, 'Las patitas no se tocan en ' + marca);
    }
  }
  const vuelta = T + P.enJuego('hombros', inicio - c0 + 1, dura, desde).resto;
  posa(inicio + vuelta + 48.4);
  assert.ok(distancia(derecha(), izquierda()) < 0.03, 'Vuelven a darse la mano en la vuelta siguiente');
  posa(10.5 * 3600);
  assert.equal(juegos.revisa().length, 2, 'Pasan a las dos bandejas');
  console.log('ok', mapa || 'valle', 'avioncito, aire entre cabezas', aire.toFixed(3), 'm, distancia de las patitas', lejos.toFixed(3), 'm');
}
