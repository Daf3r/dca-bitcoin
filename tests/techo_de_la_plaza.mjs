// (790) El quiosco que se ve desde la plaza, desde el banco y desde arriba.
import assert from 'node:assert/strict';
import { carga } from './medidas_3d.mjs';

for (const mundo of ['', 'reino', 'remiendo', 'tortuga', 'islas']) {
  const { T, Modelo, KIOSCO, templete } = await carga(
    mundo,
    `
    export { Modelo } from './util.js';
    export { KIOSCO } from './aldea.js';
    export { templete } from './templete.js';`
  );
  for (const detalle of [1, 0.55]) {
    const m = new Modelo(),
      R = 2.15;
    m.detalle = detalle;
    templete(m, R, '#1c9c9c', '#157d80', '#e27a3f');
    const g = m.geometria(),
      p = g.attributes.position,
      n = g.attributes.normal;
    const lugar = (mundo || 'valle') + ', detalle ' + detalle;
    for (let j = 0; j < p.count; j++) {
      assert.ok(Number.isFinite(p.getX(j) + p.getY(j) + p.getZ(j)), lugar);
      assert.ok(Math.abs(new T.Vector3().fromBufferAttribute(n, j).length() - 1) < 0.001, lugar + ' normal ' + j);
    }
    const a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3();
    for (let i = 0; i < g.index.count; i += 3) {
      a.fromBufferAttribute(p, g.index.getX(i));
      b.fromBufferAttribute(p, g.index.getX(i + 1));
      c.fromBufferAttribute(p, g.index.getX(i + 2));
      assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 1e-15, lugar + ' cara sin superficie ' + i / 3);
    }
    const modelo = new T.Mesh(g, new T.MeshBasicMaterial()),
      [[r], [s, h]] = KIOSCO.perfil(R);
    const eje = (/** @type {number} */ t) => new T.Vector3(Math.sin(t), 0, Math.cos(t));
    const toca = (/** @type {any} */ o, /** @type {any} */ d, /** @type {number} */ lejos) =>
      new T.Raycaster(o, d, 0, lejos).intersectObject(modelo)[0];
    for (let i = 0; i < 16; i++) {
      const centro = ((i + 1) * Math.PI) / 8;
      // Se mira al centro del sello. La pieza de esmalte sobresale del tejido.
      const normal = eje(centro)
        .multiplyScalar(h)
        .setY(r - s)
        .normalize();
      const desde = eje(centro)
        .multiplyScalar((r + s) / 2)
        .setY(h / 2)
        .addScaledVector(normal, 0.4);
      const cara = toca(desde, normal.negate(), 0.5);
      assert.ok(cara, lugar + ' cubierta ' + i);
      if (!(i % 2)) assert.ok(cara.distance < 0.35 && cara.distance > 0.28, lugar + ' sello ' + i + ' a ' + cara.distance);
      for (const paso of [-0.8, -0.4, 0, 0.4, 0.8]) {
        const dir = eje(centro + (paso * Math.PI) / 16);
        // El festón tiene color al entrar y también al salir del templete.
        assert.ok(
          toca(
            dir
              .clone()
              .multiplyScalar(r - 0.3)
              .setY(-0.13),
            dir,
            0.4
          ),
          lugar + ' forro ' + i
        );
        assert.ok(
          toca(
            dir
              .clone()
              .multiplyScalar(r + 0.3)
              .setY(-0.13),
            dir.clone().negate(),
            0.4
          ),
          lugar + ' frente ' + i
        );
        assert.ok(
          toca(
            dir
              .clone()
              .multiplyScalar(r - 0.105)
              .setY(-0.5),
            new T.Vector3(0, 1, 0),
            0.505
          ),
          lugar + ' canto ' + i
        );
      }
    }
    console.log(lugar, g.index.count / 3, 'caras, 16 gajos y 8 sellos');
  }
}
