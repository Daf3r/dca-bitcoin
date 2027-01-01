// Los seis lazos y la armazón de la piscucha al alzarla, tenderla y volver a jugar.
// La punta de la varilla y la comba del hilo quedan más abajo que el centro de cada pieza.
import assert from 'node:assert/strict';
import { carga } from './medidas_3d.mjs';

for (const mapa of ['valle', 'reino', 'remiendo', 'tortuga', 'islas']) {
  const P = await carga(
    mapa,
    `
    export { tres } from './tres.js';
    export { JUNTOS } from './con-ellos.js';
    export { compania, visten } from './peluche.js';
    export { llegan } from './osos.js';
    export { juegos } from './los-juegos.js';
    export { pisoAbajo } from './tres-lugares.js';`
  );
  P.llegan(P.visten);
  const h = P.tres({ viejos: () => [], vecino: () => null }),
    ojos = new P.T.Vector3(0, 40, 90),
    p = new P.T.Vector3();
  h.suma(P.compania(), 'compania');
  h.suma(P.juegos(h.visitas), 'juegos');
  h.pon({ f: '2027-01-19', ratos: [['barrilete', 10.8, 11.4]], circo: false, portal: false });
  const posa = s => {
    h.mueve(s, { s, tu: 160, deUna: true, mira: [0, 0], quieto: false, ojo: ojos });
    h.grupo.updateMatrixWorld(true);
  };
  posa(11 * 3600);
  const { hoy } = P.JUNTOS;
  const inicio = hoy.plan.ratos.barrilete.c0 + Math.max(4, hoy.llegan.barrilete + 1.6);
  const grupo = h.visitas.juegos.grupo,
    k = grupo.children.find(o => o.userData.cola),
    r = grupo.children.find(o => o.userData.punta),
    hilo = grupo.children.find(o => o.material?.uniforms?.uA);
  assert.equal(k.userData.cola.children.length, 6);
  const peores = new Map();
  let vuelo = 0,
    anterior,
    reposo,
    salto = 0;
  for (let i = 0; i <= 66 * 30; i++) {
    const t = i / 30;
    if (t > 3 && t < 62 && i % 30) continue;
    posa(inicio + t);
    assert.ok(k.visible && r.visible && hilo.visible);
    const mide = que => {
      const margen = p.y - P.pisoAbajo(p.x, p.z);
      if (!peores.has(que) || margen < peores.get(que).margen) peores.set(que, { margen, t });
    };
    for (const objeto of [k, r])
      objeto.traverseVisible(o => {
        if (!o.isMesh) return;
        const que = objeto === r ? 'carrete' : o.parent === k ? 'armazón' : 'cola';
        for (let j = 0; j < o.geometry.attributes.position.count; j++) {
          o.getVertexPosition(j, p).applyMatrix4(o.matrixWorld);
          mide(que);
        }
      });
    // Los 24 tramos que dibuja el material de hilo() en enseres-ano.js.
    const {
      uA: { value: a },
      uB: { value: b },
    } = hilo.material.uniforms;
    for (let j = 0; j <= 24; j++) {
      const f = j / 24;
      p.copy(a).lerp(b, f);
      p.y -= 4 * f * (1 - f) * a.distanceTo(b) * 0.055;
      mide('hilo');
    }
    vuelo = Math.max(vuelo, k.position.y);
    const punta = k.userData.cola.children.at(-1).getWorldPosition(p);
    if (t === 0) reposo = punta.clone();
    if (t === 66) assert.ok(reposo.distanceTo(punta) < 1e-6, mapa + ' deja la cola tendida en el mismo sitio');
    if (anterior && (t <= 3 || t > 62)) salto = Math.max(salto, anterior.distanceTo(punta));
    anterior = punta.clone();
  }
  assert.ok(vuelo > 9);
  assert.ok(salto < 0.26, mapa + ' el último lazo da un tirón al recoger la piscucha');
  assert.equal(peores.size, 4);
  console.log(mapa, Object.fromEntries(peores), 'paso máximo de la cola', salto);
  for (const [que, { margen, t }] of peores) {
    assert.ok(margen >= 0, `${mapa}, ${que} a los ${t}s atraviesa el prado ${-margen}m`);
    if (que !== 'hilo') assert.ok(margen < 0.035, `${mapa}, ${que} se queda flotando`);
  }
}
