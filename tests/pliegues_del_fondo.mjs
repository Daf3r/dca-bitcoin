// (790) Las cuatro sierras o bancos de nube se modelan sobre los mismos planos. (873, 874) Las del valle y las del reino tienen cuchillas (lomas.js), y se miran aparte.
import assert from 'node:assert/strict';
import { carga } from './medidas_3d.mjs';

for (const mundo of ['valle', 'reino']) {
  const { lomas, OJO } = await carga(mundo, "export { lomas } from './lomas.js'; export { OJO } from './encuadre.js';");
  const [tierra, ...bosque] = lomas(),
    p = tierra.geometry.attributes.position,
    dato = tierra.geometry.attributes.loma,
    ix = tierra.geometry.index,
    cuantos = tierra.geometry.drawRange.count; // lo que sigue es la versión ligera del espejo del lago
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
for (const mundo of ['remiendo']) {
  const { lejania, OJO } = await carga(
    mundo,
    `
    export { lejania } from './lejania.js';
    export { OJO } from './encuadre.js';`
  );
  const planos = lejania().children.slice(0, 4);
  let total = 0;
  for (const [i, [fondo, ancho, filas]] of [
    [1250, 260, 12],
    [1000, 130, 6],
    [830, 110, 6],
    [690, 62, 6],
  ].entries()) {
    const g = planos[i].geometry,
      p = g.attributes.position,
      n = g.attributes.normal,
      c = g.attributes.color;
    const cols = p.count / (filas + 1),
      pie = OJO.z - fondo + ancho,
      lugar = mundo + ' · plano ' + (i + 1);
    assert.ok(Number.isInteger(cols), lugar);
    let relieve = 0;
    for (let j = 0; j < p.count; j++) {
      const fila = Math.floor(j / cols),
        z = p.getZ(j),
        desvio = Math.abs(z - (pie - (ancho * fila) / filas));
      assert.ok(Number.isFinite(p.getX(j) + p.getY(j) + z + n.getX(j) + n.getY(j) + n.getZ(j) + c.getX(j) + c.getY(j) + c.getZ(j)), lugar);
      assert.ok(
        Math.min(c.getX(j), c.getY(j), c.getZ(j)) >= 0 && Math.max(c.getX(j), c.getY(j), c.getZ(j)) <= 1,
        lugar + ' color fuera del intervalo de glTF'
      );
      if (fila > 0) assert.ok(p.getZ(j - cols) > z, lugar + ' se dobla sobre sí mismo');
      if (fila === 0 || fila === filas) assert.ok(desvio < 0.001, lugar + ' cambia un extremo');
      relieve = Math.max(relieve, desvio);
    }
    if (i === 0 || mundo === 'remiendo') assert.ok(relieve > 1, lugar + ' perdió el relieve');
    total += g.index.count / 3;
  }
  assert.equal(total, 17016, mundo);
}
console.log('Las cuatro capas de cada horizonte conservan los extremos y el número de caras, sin invertir ningún pliegue.');
