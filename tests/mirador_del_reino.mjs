// La cartelera del Reino y sus dos tamaños de peluche. Se montan los
// trajes por el mismo registro que usa la carga diferida de la aplicación.
import assert from 'node:assert/strict';
import { carga } from './medidas_3d.mjs';

const funciones = [0, 1, 2, 3, 4, 0, 1, 2, 3, 4, 5];
for (const detalle of [0.74, 0.5]) {
  const P = await carga(
    'reino',
    `
    export { llegan, oso, calidad } from './osos.js';
    export { visten as pel } from './peluche.js';
    export { visten, mirador, funcion } from './mirador.js';
    export { ACTOS, espadaNegra } from './actos-mirador.js';
    export { Modelo } from './util.js';
    export { aLienzo } from './encuadre.js';
  `
  );
  P.calidad.detalle = detalle;
  if (detalle === 0.5) P.obra.detalle = 0.6;
  const { T } = P;
  P.llegan(P.pel);
  P.llegan(P.visten);
  const sala = P.mirador(),
    g = sala.grupo,
    telon = g.getObjectByName('El telón azul');
  const nombres = new Set(),
    vistas = [];
  let reloj = 0;
  for (const i of funciones) {
    const alta = sala.mueve(reloj, 11.75, 16 / 9, false);
    assert.equal(alta, !vistas.includes(i), 'solo se monta una vez');
    vistas.push(i);
    assert.equal(sala.indice, i);
    assert.equal(sala.duelo, i === 5);
    assert.equal(telon.visible, false);
    nombres.add(sala.cartel[0]);
    assert.ok(sala.cartel[1].length > 30);
    assert.equal(sala.caras().length, P.ACTOS[i].reparto.length + Number(i === 0));
    const duracion = P.ACTOS[i].duracion;
    // Caja de texto y botones reales del recorrido, reservando también
    // la barra inferior. Revisar a Puppy y la parte más alta del salto.
    for (const [an, alto, derecha, abajo, mandos] of [
      [320, 472, 244, 262, 250],
      [390, 748, 308, 244, 256],
      [568, 232, 212, 208, 70],
      [844, 302, 305, 204, 70],
      [1280, 618, 386, 230, 70],
    ]) {
      const aspecto = an / alto;
      const { p, o, fov } = sala.vista(aspecto, an, { derecha, abajo, mandos });
      const cam = new T.PerspectiveCamera(fov, aspecto, 0.1, 100);
      cam.position.copy(p);
      cam.lookAt(o);
      cam.updateMatrixWorld();
      for (const t of [0, 10.9, duracion - 4]) {
        sala.mueve(reloj + t, 11.75, aspecto, false);
        g.updateMatrixWorld(true);
        const caras = sala.caras();
        assert.equal(caras.length, P.ACTOS[i].reparto.length + Number(i === 0));
        for (const cara of caras) {
          const radio = (alto * 1.3) / (2 * Math.tan((fov * Math.PI) / 360) * cara.distanceTo(p));
          const q = cara.project(cam),
            x = ((q.x + 1) * an) / 2,
            y = ((1 - q.y) * alto) / 2;
          const dato = `${sala.cartel[0]}, ${an}px, segundo ${t}, centro ${x.toFixed(1)},${y.toFixed(1)}`;
          assert.ok(q.z < 1 && y + radio < alto && y > radio && x > radio && x + radio < an, dato);
          assert.ok(x - radio > derecha || y - radio > abajo, 'cartel sobre ' + dato);
          assert.ok(x + radio < an - (aspecto < 1 ? 76 : 256) || y - radio > mandos, 'botones sobre ' + dato);
        }
      }
    }
    sala.mueve(reloj + duracion - 1.05, 11.75, 16 / 9, false);
    assert.ok(telon.visible);
    assert.equal(sala.caras().length, 0, 'nadie ante el telón cerrado');
    reloj += duracion + 2;
  }
  assert.equal(nombres.size, 11);
  const prendas = new Set();
  g.traverse(o => {
    // El contorno comparte las posiciones y las normales del cuerpo,
    // pero su material tiene un solo color para toda la silueta.
    if (!o.isSkinnedMesh || o.material.side === T.BackSide || prendas.has(o.geometry)) return;
    prendas.add(o.geometry);
    const a = o.geometry.attributes;
    for (const k of ['position', 'normal', 'color']) assert.ok(a[k].array.every(Number.isFinite), k + ' del vestuario');
  });
  assert.ok(prendas.size >= 6);
  assert.equal(reloj, 306);
  assert.equal(sala.mueve(reloj, 11.75, 16 / 9, false), false);
  assert.equal(sala.indice, 0);
  const puppy = g.getObjectByName('Puppy');
  sala.mueve(reloj, 11.75, 16 / 9, false, false, true);
  assert.equal(puppy.visible, false, 'no aparece en los dos sitios de la portada');
  sala.mueve(reloj, 11.75, 16 / 9, false, true, true);
  assert.ok(puppy.visible);
  // Los toques seguidos se acumulan sin volver a abrir el telón a medias.
  sala.siguiente();
  sala.mueve(reloj + 0.22, 11.75, 1, false);
  sala.siguiente();
  sala.mueve(reloj + 0.65, 11.75, 1, false);
  assert.ok(telon.visible);
  assert.equal(sala.indice, 0);
  sala.mueve(reloj + 2.45, 11.75, 1, false);
  assert.equal(sala.indice, 2);
  sala.siguiente(true);
  sala.mueve(reloj + 4.7, 11.75, 1, false);
  assert.ok(sala.duelo);
  assert.ok(!telon.visible);
  sala.mueve(reloj + 5, 11.75, 1, true);
  g.updateMatrixWorld(true);
  const pausa = g.getObjectByName('Mandoble').matrixWorld.clone();
  sala.mueve(reloj + 70, 11.75, 1, true);
  g.updateMatrixWorld(true);
  assert.ok(pausa.equals(g.getObjectByName('Mandoble').matrixWorld));
  sala.siguiente();
  sala.mueve(reloj + 70, 11.75, 1, true);
  assert.equal(sala.indice, 0);
  assert.ok(!telon.visible);
  for (const hora of [22, 0, 5.49]) {
    sala.siguiente();
    sala.mueve(reloj, hora, 1, false);
    assert.equal(sala.indice, -1);
    assert.equal(sala.caras().length, 0);
    assert.ok(!telon.visible);
  }
  for (const hora of [5.5, 21.999]) {
    sala.mueve(reloj, hora, 1, false);
    assert.ok(sala.indice >= 0);
  }
  // La misma línea de visión incluye las cabezas de los dos intérpretes.
  for (const aspecto of [0.33, 0.5, 1, 1.21, 16 / 9, 2.6]) {
    sala.mueve(0, 12, aspecto, true);
    sala.siguiente(true);
    sala.mueve(0, 12, aspecto, true);
    const { p, o, fov } = sala.vista(aspecto);
    const cam = new T.PerspectiveCamera(fov, aspecto, 0.1, 100);
    cam.position.copy(p);
    cam.lookAt(o);
    cam.updateMatrixWorld();
    const caras = sala.caras().map(v => v.project(cam));
    assert.equal(caras.length, 2);
    for (const v of caras) assert.ok(Math.max(Math.abs(v.x), Math.abs(v.y)) < 0.86 && v.z < 1);
    assert.ok(caras[0].x < caras[1].x);
  }
  // (792) A lo ancho, la tarima entera flota a la derecha del castillo y
  // dentro del lienzo de 1920: a la izquierda crecen las cifras del saldo.
  for (const aspecto of [1.15, 1.44, 16 / 9, 1920 / 925, 2.6]) {
    sala.mueve(0, 12, aspecto, true);
    g.updateMatrixWorld(true);
    const caja = new T.Box3().setFromObject(g.children[0]);
    for (const x of [caja.min.x, caja.max.x])
      for (const z of [caja.min.z, caja.max.z]) {
        const px = P.aLienzo(new T.Vector3(x, 45, z))[0];
        assert.ok(px > 1400 && px < 1840, 'la tarima en ' + px + ' con ' + aspecto);
      }
    // Con el teléfono acostado, el precio llega hasta la altura 60 del lienzo.
    if (aspecto > 2.25) assert.ok(P.aLienzo(new T.Vector3(caja.max.x, caja.max.y + 3, caja.max.z))[1] > 60, 'la tarima sobre el precio');
  }
  // El radio mayor del telón deja espacio a todo lo que sobresale del
  // piso. Las incrustaciones no alteran la altura en ninguna de las losas.
  const m = g.children[0].geometry.attributes;
  let radio = Infinity,
    mosaico = 0;
  for (let i = 0; i < m.position.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(m.position, i);
    if (m.vidrio.getX(i) === 2) {
      assert.equal(p.y, 0);
      mosaico++;
    }
    if (p.y > 0.0001) radio = Math.min(radio, Math.hypot(p.x, p.z));
  }
  assert.ok(mosaico > 0 && radio > 5.5);
  const A = P.funcion(0);
  assert.equal(A.compañero.quien, 'peluche');
  const piel = s => s.obj.children.find(o => o.isSkinnedMesh && o.material.side !== T.BackSide);
  assert.equal(piel(A.compañero).geometry, piel(P.oso('peluche')).geometry);
  A.mueve(20.67);
  A.grupo.updateMatrixWorld(true);
  function mano(s, id) {
    const o = piel(s),
      puntos = new Map(),
      caras = [];
    const { skinIndex } = o.geometry.attributes;
    for (let i = 0; i < skinIndex.count; i++)
      if (skinIndex.getX(i) === id) puntos.set(i, o.getVertexPosition(i, new T.Vector3()).applyMatrix4(o.matrixWorld));
    const ix = o.geometry.index.array;
    for (let i = 0; i < ix.length; i += 3) {
      const a = puntos.get(ix[i]),
        b = puntos.get(ix[i + 1]),
        c = puntos.get(ix[i + 2]);
      if (a && b && c) caras.push(new T.Triangle(a, b, c));
    }
    return { puntos: [...puntos.values()], caras };
  }
  const a = mano(A.osos[0], 11),
    b = mano(A.compañero, 12);
  // El punto de contacto puede caer en medio de la cara de otro guante.
  const q = new T.Vector3();
  let separacion = Infinity;
  for (const [u, v] of [
    [a, b],
    [b, a],
  ])
    for (const p of u.puntos) for (const t of v.caras) separacion = Math.min(separacion, p.distanceTo(t.closestPointToPoint(p, q)));
  assert.ok(separacion > 0.0001 && separacion < 0.005, 'saludo de Puppy a ' + separacion + ' m');
  // Todo el acero sigue siendo negro, incluido el filo de ambas armas.
  const largos = [];
  for (const corta of [true, false]) {
    const modelo = new P.Modelo();
    P.espadaNegra(modelo, corta);
    const hoja = modelo.geometria(0);
    assert.ok(hoja.attributes.color.array.every(v => v >= 0 && v < 0.09));
    hoja.computeBoundingBox();
    largos.push(hoja.boundingBox.max.y);
  }
  assert.ok(largos[1] > 2 && largos[0] < largos[1] - 0.2);
  const duelo = P.funcion(5);
  duelo.mueve(12.9);
  assert.ok(duelo.osos[1].obj.position.y > 0.43);
  duelo.mueve(19.225);
  const chispas = duelo.grupo.getObjectByName('Los hechizos');
  assert.ok(chispas.count > 90 && chispas.count <= 128);
  duelo.mueve(28);
  assert.ok(duelo.osos.every(s => s.obj.position.y === 0));
  sala.destruye();
  console.log(`ok   Mirador ${detalle}, 11 funciones, saludo a ${(1000 * separacion).toFixed(2)} mm, radio libre ${radio.toFixed(2)} m`);
}
