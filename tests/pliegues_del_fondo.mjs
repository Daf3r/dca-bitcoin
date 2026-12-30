// (873, 874, 875) Las sierras del fondo: las del valle y las del reino (lomas.js), con sus bosques, y las cosidas del remendado (colcha.js).
import assert from 'node:assert/strict';
import { carga } from './medidas_3d.mjs';

for (const [mundo, de] of [['valle', 'lomas'], ['reino', 'lomas'], ['remiendo', 'colcha']]) {
  const { sierras, OJO } = await carga(mundo, `export { ${de} as sierras } from './${de}.js'; export { OJO } from './encuadre.js';`);
  const [tierra, ...bosque] = [sierras()].flat(),
    p = tierra.geometry.attributes.position,
    dato = tierra.geometry.attributes.loma,
    ix = tierra.geometry.index,
    cuantos = Math.min(tierra.geometry.drawRange.count, ix.count); // lo que sigue es la versión ligera del espejo del lago
  for (const v of [p, dato, ...bosque.flatMap((b) => [b.instanceMatrix, b.instanceColor])]) assert.ok(v.array.every(Number.isFinite), mundo + ' · un número que no es');
  // Ninguna cara se dobla, y pocas le dan la espalda a quien mira: el otro lado de los lomos. Los picos del reino son más quebrados.
  let dobla = 0,
    espalda = 0;
  for (let k = 0; k < cuantos; k += 3) {
    const [a, b, c] = [0, 1, 2].map((i) => ix.getX(k + i)),
      e = [p.getX(b) - p.getX(a), p.getY(b) - p.getY(a), p.getZ(b) - p.getZ(a)],
      f = [p.getX(c) - p.getX(a), p.getY(c) - p.getY(a), p.getZ(c) - p.getZ(a)],
      n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    if (n[1] <= 0) dobla++;
    if (n[0] * (OJO.x - p.getX(a)) + n[1] * (OJO.y - p.getY(a)) + n[2] * (OJO.z - p.getZ(a)) <= 0) espalda++;
  }
  const caras = cuantos / 3,
    arboles = bosque.reduce((s, b) => s + b.count, 0),
    total = caras + bosque.reduce((s, b) => s + (b.count * b.geometry.attributes.position.count) / 3, 0);
  console.log(`${mundo}: ${caras} caras de tierra (${dobla} dobladas, ${espalda} de espaldas), ${arboles} árboles, ${total} caras en todo`);
  assert.ok(dobla < caras * 0.01 && espalda < caras * 0.22, mundo + ' · las sierras se doblan');
  assert.ok(total < 90000, mundo + ' · el fondo pesa de más');
}
console.log('Las sierras de los tres horizontes no se doblan sobre sí mismas ni pesan de más.');
