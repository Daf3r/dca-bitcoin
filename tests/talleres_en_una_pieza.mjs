// (777) Al reunir la madera en un dibujo se apagan las capas individuales.
// Los ejes siguen moviéndose y cada pieza debe responder en su propio lugar.
import assert from 'node:assert/strict';
import { carga } from './medidas_3d.mjs';

for (const mapa of ['valle', 'reino', 'remiendo', 'tortuga', 'islas']) {
  const { T, talleres, oficiosCasa, enUna } = await carga(mapa, `
    export { talleres } from './juguetes-de-casa.js';
    export { oficiosCasa } from './oficios-casa.js';
    export { enUna } from './una-pieza.js';`);
  const e = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 200), orilla = { grupo: new T.Group() };
  orilla.grupo.visible = false;
  const patio = oficiosCasa({ e, cam, orilla, sinEspejo: g => g.traverse(o => o.layers.set(1)), suena() {} });
  patio.fecha({ hoy: '2026-12-31' });
  const todas = talleres.filter(q => !q.orilla), juntas = enUna(e, () => patio.patios, { deUna: true });
  const antes = new Map(), en = new T.Vector3(), de = en.clone(), m = new T.Matrix4();
  let error = 0, muestras = 0;
  for (const g of patio.patios) g.traverse(o => {
    if (o.isMesh) antes.set(o, [o.layers.mask, o.castShadow, o.receiveShadow, o.userData.entera]);
  });

  function cuadro() {
    e.updateMatrixWorld(true);
    juntas.mueve(cam.position);
    e.updateMatrixWorld(true);
    const unidos = e.children.filter(o => o.userData.juntas);
    for (const o of unidos) {
      assert.equal(o.layers.mask, 2);
      assert.ok(o.userData.entera);
      const b = o.skeleton;
      b.update();
      let inicio = 0;
      for (const [i, eje] of b.bones.entries()) {
        assert.ok(antes.has(eje));
        assert.equal(eje.layers.mask, 0);
        assert.equal(eje.castShadow, false);
        assert.equal(o.castShadow, antes.get(eje)[1]);
        assert.equal(o.receiveShadow, antes.get(eje)[2]);
        m.fromArray(b.boneMatrices, i * 16);
        const p = eje.geometry.attributes.position;
        // La matriz enviada a la tarjeta ha de colocar cada eje en el
        // mismo sitio que los originales, incluso a media vuelta.
        if (eje.visible && eje.parent.visible) {
          for (let j = 0; j < p.count; j += 19) {
            de.fromBufferAttribute(p, j).applyMatrix4(eje.matrixWorld);
            en.fromBufferAttribute(o.geometry.attributes.position, inicio + j).applyMatrix4(m);
            error = Math.max(error, de.distanceTo(en));
            muestras++;
          }
        } else assert.equal(m.determinant(), 0);
        inicio += p.count;
      }
      assert.equal(inicio, o.geometry.attributes.position.count);
    }
    if (mapa === 'valle') {
      assert.deepEqual(juntas.cuenta, { piezas: 9, dibujos: 1 });
      assert.equal(unidos[0].geometry.index.count, [...antes.keys()].reduce((n, o) => n + o.geometry.index.count, 0));
    }
  }

  for (const [i, q] of todas.entries()) {
    const { p, o, fov } = patio.toma(q.id, 1);
    cam.position.copy(p);
    cam.fov = fov;
    cam.lookAt(o);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    cuadro();
    const toca = (x, y, id, tapa) => patio.toca(x, y, 600, 600, false, id, tapa);
    // Elige un punto sobre la pieza original. Three omite las partes
    // reunidas porque tienen la capa apagada. El toque debe encontrarlas.
    const frente = patio.patios[i], rayo = new T.Raycaster(), mira = new T.Vector2();
    let sitio;
    for (let v = -3; v <= 3 && !sitio; v++) for (let u = -3; u <= 3; u++) {
      rayo.setFromCamera(mira.set(u / 9, v / 9), cam);
      const golpes = [];
      frente.traverseVisible(h => { if (h.isMesh) h.raycast(rayo, golpes); });
      golpes.sort((a, b) => a.distance - b.distance);
      if (golpes[0]?.object.layers.mask === 0) {
        sitio = [300 * (1 + mira.x), 300 * (1 - mira.y)];
        break;
      }
    }
    assert.ok(sitio, q.id + ' sin superficie agrupada al frente');
    const [x, y] = sitio;
    assert.equal(toca(x, y, 'otro'), undefined);
    assert.equal(toca(-600, 1200, q.id), undefined);
    const muro = new T.Mesh(new T.PlaneGeometry(20, 20), new T.MeshBasicMaterial({ side: T.DoubleSide }));
    muro.position.lerpVectors(cam.position, o, .2);
    muro.quaternion.copy(cam.quaternion);
    muro.updateMatrixWorld();
    assert.equal(toca(x, y, '', muro), undefined);
    assert.ok(toca(x, y, '').startsWith(q.titulo), q.id);
    for (let k = 0; k < 90; k++) { patio.mueve(.05, false); cuadro(); }
    assert.ok(toca(x, y, q.id).startsWith(q.titulo), q.id);
    muro.material.dispose();
    muro.geometry.dispose();
  }
  assert.ok(muestras > 1000 && error < .00002, `${mapa} · ${muestras} puntos, diferencia ${error} m`);
  juntas.cierra();
  for (const [o, datos] of antes) assert.deepEqual([o.layers.mask, o.castShadow, o.receiveShadow, o.userData.entera], datos);
  patio.destruye();
  console.log(`OK ${mapa} · ${todas.length} talleres, ${muestras} puntos, error máximo ${error.toFixed(7)} m`);
}
