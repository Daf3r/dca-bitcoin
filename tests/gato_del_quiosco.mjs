// El apoyo del gato y los de su brinco se comprueban en nada_flota.
// Aquí se mira también el espacio que necesitan las orejas, las patas
// y los bigotes entre las columnas y el barandal de cada quiosco.
import assert from 'node:assert/strict';
import { talla } from '../app/static/escuela-3d.js';
import { carga, medidas } from './medidas_3d.mjs';

for (const mapa of ['valle', 'reino', 'remiendo', 'tortuga', 'islas']) {
  const { T, escondite, brincosDe, chubasco, oso, pueblo, asienta, PISO, TARIMA, PUESTOS, TRASERA, FIJOS } = await carga(mapa, `
    export { PISO } from './pueblo.js';
    export { brincosDe, escondite } from './escondite.js';
    export { chubasco } from './tormenta.js';
    export { oso } from './osos.js';
    export { FIJOS } from './camina.js';
    export { asienta, PUESTOS, TARIMA, TRASERA } from './quiosco.js';`);
  const { caras, cruces, mallas, muestra, radio, vec, zona } = medidas(T);
  const g = escondite({}), reloj = t => {
    g.mueve(t, { lluvia: 0, claro: false, banca: false }, () => {});
    g.grupo.updateMatrixWorld(true);
  };
  g.pon('kiosco', true);
  reloj(40);
  const [x, y, z] = g.pies, punto = vec();
  assert.equal(y, PISO + TARIMA);
  for (const [quien, [a, b]] of Object.entries(PUESTOS)) {
    for (const [i, [px, , pz]] of [g.pies, ...brincosDe('kiosco')].entries()) {
      assert.ok(Math.hypot(a - px, b - pz) >= 1.35, `${mapa} · ${quien} en el apoyo ${i} del gato`);
    }
  }
  // Desde un centímetro por encima del piso, sin contar el propio apoyo.
  const plaza = mallas(pueblo()), postes = caras(plaza, zona(x, y + 1.4, z, 1.4, 1.39, 1.4));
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
  // El puesto de la tormenta tiene que dejar libre el paso incluso con la
  // talla adulta. Medimos el punto más alto de la osezna al brincar.
  const [a, b, ry, gesto, pie] = chubasco({}, PISO)().estan.osezna;
  const q = oso('osezna', { alto: talla('2300-01-01'), fase: 11 * 1.37 + .4 });
  q.guarda(true);
  q.obj.position.set(a, pie.y, b);
  q.obj.rotation.y = ry;
  q.anima(53.23, gesto(.23, q));
  q.obj.updateMatrixWorld(true);
  let punta = -Infinity, techo = Infinity;
  q.obj.traverseVisible(o => {
    if (!o.isMesh || o.material.transparent || o.material.side === T.BackSide) return;
    for (let i = 0; i < o.geometry.attributes.position.count; i++) {
      punta = Math.max(punta, o.getVertexPosition(i, punto).applyMatrix4(o.matrixWorld).y);
    }
  });
  radio.set(vec(a, pie.y + .05, b), vec(0, 1, 0));
  for (const { tri } of caras(plaza, zona(a, pie.y + 2.5, b, .1, 2.45, .1))) {
    if (radio.intersectTriangle(...tri, false, punto)) techo = Math.min(techo, punto.y);
  }
  assert.ok(Number.isFinite(techo) && punta > pie.y + 3 && punta < techo,
    `${mapa} · la osezna llega a ${punta} y el techo a ${techo}`);
  // Las dos rampas se orientan en sentidos opuestos. Una prueba contra
  // la malla comprueba el canto, el pie, las dos huellas y el pasamanos.
  const { vano } = pie, [, [cx, bz], [, pz]] = vano.via, centro = (bz + pz) / 2;
  const rampa = caras(plaza, zona(cx, y, centro, 1.75, 1.5, 1.2));
  function debajo(x, z) {
    radio.set(vec(x, y + 1.1, z), vec(0, -1, 0));
    let cima = -Infinity;
    for (const { tri } of rampa) {
      if (radio.intersectTriangle(...tri, false, punto)) cima = Math.max(cima, punto.y);
    }
    return cima;
  }
  for (let i = 0; i <= 24; i++) {
    // Los vértices llegan en Float32. El rayo cae apenas por dentro
    // para que el último triángulo no se pierda al redondear el borde.
    const z = bz + (pz - bz) * Math.max(.00001, Math.min(.99999, i / 24));
    for (const dx of [-.4, 0, .4]) {
      assert.ok(Math.abs(debajo(cx + dx, z) - vano.altura(z)) < 1e-5, `${mapa} · pendiente en ${z}`);
    }
  }
  if (TRASERA) {
    assert.ok(FIJOS.includes(TRASERA.huella) && FIJOS.includes(TRASERA.maceta));
    assert.ok(debajo(TRASERA.huella[0] + .05, centro) - vano.altura(centro) > .85);
  }
  for (const giro of [0, Math.PI]) {
    q.obj.position.set(cx, vano.altura(centro), centro);
    q.obj.rotation.y = giro;
    q.anima(70 + giro);
    asienta({ osezna: q }, PISO);
    q.obj.updateMatrixWorld(true);
    const suelas = [Infinity, Infinity];
    q.obj.traverseVisible(o => {
      if (!o.isSkinnedMesh || o.material.side === T.BackSide) return;
      const { skinIndex } = o.geometry.attributes;
      for (let i = 0; i < skinIndex.count; i++) {
        const j = skinIndex.getX(i) - 13;
        if (j !== 0 && j !== 1) continue;
        o.getVertexPosition(i, punto).applyMatrix4(o.matrixWorld);
        suelas[j] = Math.min(suelas[j], punto.y - vano.altura(punto.z));
      }
    });
    assert.ok(suelas.every(h => h >= -1e-5 && h < .02), `${mapa} · los dos pies en la pendiente ${suelas}`);
  }
  if (TRASERA) {
    // En el relevo de lluvia se turnan. Comprobamos las zancadas a talla
    // completa y el dobladillo, más ancho que la distancia entre las botas.
    for (const quien of ['osezna', 'osezno']) {
      const o = oso(quien, { alto: talla('2300-01-01'), fase: 11 * 1.37 + .4 });
      o.guarda(true);
      for (const giro of [0, Math.PI]) {
        for (let i = 0; i <= 12; i++) {
          const z = pz + (bz - pz) * (giro ? 1 - i / 12 : i / 12);
          o.obj.position.set(cx, vano.altura(z), z);
          o.obj.rotation.y = giro;
          o.anima(90 + giro + i / 18, { anda: 1, zanco: i / 12, propio: true });
          asienta({ [quien]: o }, PISO);
          o.obj.updateMatrixWorld(true);
          let altura = Infinity;
          o.obj.traverseVisible(m => {
            if (!m.isSkinnedMesh || m.material.side === T.BackSide) return;
            const { position } = m.geometry.attributes;
            for (let j = 0; j < position.count; j++) {
              m.getVertexPosition(j, punto).applyMatrix4(m.matrixWorld);
              if (punto.z < pz || punto.z > bz || Math.abs(punto.x + 44.2) > .95) continue;
              altura = Math.min(altura, punto.y - vano.altura(punto.z));
            }
          });
          assert.ok(Number.isFinite(altura) && altura >= -1e-5, `${mapa} · ${quien} roza la rampa en ${z} (${altura})`);
        }
      }
    }
  }
  console.log(`OK ${mapa} · gato a ${y.toFixed(2)} m, con sitio para el salto y los bigotes`);
}
