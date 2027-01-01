// Cada uno de los 21 chorros llega hasta la superficie que le toca, incluso con los aros del móvil.
import assert from 'node:assert/strict';
import { carga, medidas } from './medidas_3d.mjs';

for (const mundo of ['', 'reino', 'remiendo', 'tortuga', 'islas']) {
  const { T, Modelo, fuente, banca, adoquines, semilla } = await carga(
    mundo,
    `
    export { Modelo, semilla } from './util.js';
    export { banca } from './mobiliario.js';
    export { fuente, adoquines } from './pueblo.js';`
  );
  const { muestra, caja, caras, cruces } = medidas(T);

  // El adoquín que se corta en dos conserva el tono y el bisel al repetir el lienzo.
  const izquierda = [],
    derecha = [],
    trazo = [];
  adoquines(
    {
      fillRect() {},
      createLinearGradient: () => ({ addColorStop() {} }),
      beginPath() {
        trazo.length = 0;
      },
      roundRect(x, y, w) {
        if (x < 0) trazo.push([izquierda, y]);
        if (x + w > 512) trazo.push([derecha, y]);
      },
      fill() {
        for (const [lado, y] of trazo) lado.push([y, this.fillStyle]);
      },
    },
    semilla(8)
  );
  assert.equal(new Set(izquierda.map(([y]) => y)).size, 6);
  assert.deepEqual(izquierda, derecha, mundo + ' cambia de tono en la junta');

  // Recorre desde el primer apoyo por contactos entre triángulos. Dos cajas
  // solapadas no bastan para unir una placa a la piedra o una pata al asiento.
  function unidas(piezas, lugar) {
    const formas = piezas.map(g => muestra(g)),
      cajas = formas.map(caja);
    const grupos = formas.map((g, i) => caras([g], cajas[i]));
    for (const grupo of grupos)
      for (const {
        tri: [a, b, c],
      } of grupo) {
        assert.ok(b.clone().sub(a).cross(c.clone().sub(a)).lengthSq() > 1e-15, lugar + ' cara sin superficie');
      }
    const vistas = new Set([0]);
    for (const i of vistas)
      for (let j = 0; j < formas.length; j++) {
        if (vistas.has(j) || !cajas[i].intersectsBox(cajas[j])) continue;
        if (cruces(formas[j], grupos[i]).length) vistas.add(j);
      }
    assert.equal(vistas.size, formas.length, lugar + ' hay piezas sueltas');
  }
  for (const detalle of [1, 0.55]) {
    const lugar = (mundo || 'valle') + ', detalle ' + detalle;
    const m = new Modelo();
    m.detalle = detalle;
    m.fino = true;
    const partes = fuente(m, 0, 0);
    unidas([...m.partes, ...partes], lugar + ' fuente');
    const [abajo, medio, arriba, ...agua] = partes;
    assert.equal(agua.length, 21);
    for (const [i, chorro] of agua.entries()) {
      const g = i < 4 ? arriba : i < 11 ? medio : abajo;
      const p = chorro.attributes.position,
        u = chorro.attributes.uv;
      const y = g.attributes.position.getY(0);
      const disco = new T.Mesh(g, new T.MeshBasicMaterial());
      let sale = false,
        llega = false;
      for (let j = 0; j < p.count; j++) {
        const q = new T.Vector3().fromBufferAttribute(p, j);
        if (q.y > y) sale = true;
        if (u.getY(j) === 1) {
          const desde = q.clone().setY(y + 0.05);
          assert.ok(new T.Raycaster(desde, new T.Vector3(0, -1, 0)).intersectObject(disco).length, lugar + ' cae fuera ' + i);
          assert.ok(q.y <= y, lugar + ' extremo sin sumergir ' + i);
          llega = true;
        }
      }
      assert.ok(sale && llega, lugar + ' chorro en el aire ' + i);
    }
    const banco = new Modelo();
    banco.detalle = detalle;
    banco.fino = true;
    banca(banco);
    unidas(banco.partes, lugar + ' banca');
    const asiento = new T.Mesh(banco.geometria(), new T.MeshBasicMaterial());
    const hacia = new T.Vector3(0, -1, 0);
    for (const x of [-0.9, 0, 0.9])
      for (const z of [-0.16, 0.14]) {
        const desde = new T.Vector3(x, 1, z);
        const punto = new T.Raycaster(desde, hacia).intersectObject(asiento)[0].point;
        assert.ok(Math.abs(punto.y - 0.67) < 1e-5, lugar + ' altura de la banca');
      }
    for (const x of [-0.9, 0.9])
      for (const z of [-0.27, 0.23]) {
        const desde = new T.Vector3(x, -0.1, z);
        const punto = new T.Raycaster(desde, new T.Vector3(0, 1, 0)).intersectObject(asiento)[0].point;
        assert.ok(Math.abs(punto.y) < 1e-5, lugar + ' pie sin apoyo');
      }
    console.log('ok   ' + lugar + ' · fuente, 21 chorros y cuatro apoyos de la banca');
  }
}
