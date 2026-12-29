// El apoyo del gato y los de su brinco se comprueban en nada_flota.
// Aquí se mira también el espacio que necesitan las orejas, las patas
// y los bigotes entre las columnas y el barandal de cada quiosco.
import assert from 'node:assert/strict';
import { carga, medidas } from './medidas_3d.mjs';

for (const mapa of ['valle', 'reino', 'remiendo']) {
  const { T, escondite, pueblo, PISO, TARIMA, PUESTOS } = await carga(mapa, `
    export { PISO } from './pueblo.js';
    export { escondite } from './escondite.js';
    export { PUESTOS, TARIMA } from './quiosco.js';`);
  const { caras, cruces, mallas, muestra, vec, zona } = medidas(T);
  const g = escondite({}), reloj = t => {
    g.mueve(t, { lluvia: 0, claro: false, banca: false }, () => {});
    g.grupo.updateMatrixWorld(true);
  };
  g.pon('kiosco', true);
  reloj(40);
  const [x, y, z] = g.pies, punto = vec();
  assert.equal(y, PISO + TARIMA);
  for (const [quien, [a, b]] of Object.entries(PUESTOS)) {
    assert.ok(Math.hypot(a - x, b - z) >= 1.35, `${mapa} · ${quien} en el sitio del gato`);
  }
  // Desde un centímetro por encima del piso, sin contar el propio apoyo.
  const postes = caras(mallas(pueblo()), zona(x, y + 1.4, z, 1.4, 1.39, 1.4));
  assert.ok(postes.length);
  function mira(t) {
    reloj(t);
    assert.ok(g.cabeza);
    let n = 0;
    g.grupo.traverseVisible(o => {
      if (!o.isMesh || o.material.transparent || o.material.side === T.BackSide) return;
      const m = muestra(o.geometry);
      m.p = m.p.clone();
      for (let i = 0; i < m.p.count; i++) {
        o.getVertexPosition(i, punto).applyMatrix4(o.matrixWorld);
        m.p.setXYZ(i, punto.x, punto.y, punto.z);
      }
      assert.equal(cruces(m, postes).length, 0, `${mapa} · el gato toca el quiosco en ${t}`);
      n += m.p.count;
    });
    assert.ok(n > 1000);
  }
  mira(40);
  g.toca(41);
  mira(41 + 1.9 * .15); // Punto más alto del brinco al tocarlo.
  assert.ok(g.salto > .4);
  mira(43);
  console.log(`OK ${mapa} · gato a ${y.toFixed(2)} m, con sitio para el salto y los bigotes`);
}
