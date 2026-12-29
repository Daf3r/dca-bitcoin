// El mismo reparto puede repetir la obra o volver a la primera al retroceder.
import assert from 'node:assert/strict';
import { piezasDelMapa } from './piezas_del_mapa.mjs';

const nada = new Proxy(() => nada, {
  get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada),
  set: () => true,
});
globalThis.document = {
  createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }),
  hidden: false,
  fonts: { status: 'loaded' },
};
const P = await piezasDelMapa(
  'reino',
  `
  export { llegan } from './osos.js';
  export { visten as peluche } from './peluche.js';
  export { funcion, visten } from './mirador.js';
  export { ACTOS } from './actos-mirador.js';
  export { Matrix4, Vector3 } from 'three';`
);
P.llegan(P.peluche);
P.llegan(P.visten);

// Cada zona queda libre en la función original. Al pausar el regreso
// debe leerse su figura, incluso si venimos del final de la obra.
const figuras = [
  ['huella', 20.67, 12, ({ x, y }) => x < -1.5 && y > 4],
  ['gato', 17.59, 10, ({ x, y, z }) => x > 0.6 && x < 1.6 && y > 1.2 && z > 1.7],
  ['arena', 16.47, 3, ({ x, y, z }) => Math.abs(x) < 0.11 && y > 0.8 && y < 1.6 && z > 2.7],
  ['mariposas', 10.18, 20, ({ y }) => y > 4.4],
  ['pez', 16.9, 5, ({ y }) => y > 3.6],
];
const matriz = new P.Matrix4(),
  punto = new P.Vector3();
for (const [i, [nombre, pausa, minimo, dentro]] of figuras.entries()) {
  const f = P.funcion(i),
    busca = n => f.grupo.getObjectByName(n);
  const magia = busca('Los hechizos'),
    { duracion } = P.ACTOS[i];
  const pos = magia.geometry.attributes.position;
  for (const segunda of [false, true, false]) {
    for (let k = 0; k <= duracion * 4; k++) {
      f.mueve(k / 4, segunda);
      assert.ok(magia.count <= magia.instanceMatrix.count, nombre);
      if (!k || k === duracion * 4) assert.equal(magia.count, 0, nombre);
      for (let j = 0; j < magia.count; j++) {
        magia.getMatrixAt(j, matriz);
        for (let v = 0; v < pos.count; v++) {
          punto.fromBufferAttribute(pos, v).applyMatrix4(matriz);
          assert.ok(punto.y >= 0 && magia.boundingSphere.containsPoint(punto), nombre);
        }
      }
    }
    f.mueve(pausa, segunda);
    let trazos = 0;
    for (let j = 0; j < magia.count; j++) {
      magia.getMatrixAt(j, matriz);
      if (dentro(punto.setFromMatrixPosition(matriz))) trazos++;
    }
    assert.ok(segunda ? trazos >= minimo && magia.visible : !trazos, nombre);
    if (nombre === 'arena') {
      f.mueve(12.72, segunda);
      assert.equal(busca('Gota 3').position.y > busca('Gota 6').position.y, segunda);
    }
    if (nombre === 'mariposas') {
      const aspas = busca('Aspas'),
        antes = aspas.rotation.z;
      f.mueve(pausa + 0.1, segunda);
      assert.equal(aspas.rotation.z > antes, segunda);
    }
  }
}
console.log('Las cinco funciones cambian su silueta al volver y recuperan la primera al retroceder.');
