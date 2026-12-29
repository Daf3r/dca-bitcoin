// (790) Las cuatro sierras o bancos de nube se modelan sobre los mismos planos.
import assert from 'node:assert/strict';
import { carga } from './medidas_3d.mjs';

for (const mundo of ['valle', 'reino', 'remiendo']) {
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
