// (651) Quienes viven en el reino, en su sitio.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cocida } from './cuaja.js';
import { en, PENAS } from './forma.js';
import { contesta } from './gestos-mundo.js';
import { U } from './materiales.js';
import { estatuaLigera, oso, pielYLinea } from './osos.js';
import { LIGERA } from './taller.js';
import { altura } from './terreno.js';

/** [quién, x, a qué altura (sin ella, en el suelo), z, hacia dónde mira]. */
const VECINOS = (() => {
  const a = (k, g, e, r) => { const [x, z] = en(k, g, e); return [x, PENAS[k].piso(x) + 0.05, z, r]; };
  return [['guarda', 9.4, null, 31.4, 0], ['herrera', ...a(0, 69, 7.4, 0.3)], ['dama', 16.7, 28.95, 9.4, 0.25], ['galan', 20.2, 29.4, 9.2, -0.2], ['bibliotecaria', 27.6, 51.56, -6.2, 0.1], ['jardinera', 1.9, 27.42, 11.75, -0.08],
    ['forastera', 13.6, null, 35.4, -0.75], ['sombrerero', ...a(0, 47.5, 8.6, 0.5)], ['osezna', ...a(0, 74.4, 6.8, 0.5)]];
})();
/** Los primeros viven solo aquí: van también en la versión ligera. */
const PROPIOS = 6, K = 0.034;
/** Sus caras, [x, y, z]: que nada se les ponga delante (tests/la_subida.mjs). */
export const caras = () => VECINOS.map(([q, x, y, z]) => [x, (y ?? altura(x, z)) + (q === 'osezna' ? 1.6 : 2.2), z]);
const donde = ([q, x, y, z, ry]) => { const k = q === 'osezna' ? 0.72 : 1; return new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(k, k, k)).setPosition(x / K, (y ?? altura(x, z)) / K, z / K); };

/** Los vecinos quietos, en dos mallas (los propios y los demás), cada una con la suya de contorno: es lo que guarda cuece.mjs. */
export function vecindad() {
  const l = VECINOS.map((q) => estatuaLigera(q[0]).map((g) => g.applyMatrix4(donde(q)))), junta = (i, a, b) => mergeGeometries(l.slice(a, b).map((g) => g[i]));
  return [[0, PROPIOS], [PROPIOS]].map((r) => [junta(0, ...r), junta(1, ...r)]);
}
/** Los de verdad, con huesos, cada quien en su sitio. */
export const deVerdad = () => VECINOS.map(([q, x, y, z, ry], i) => {
  const s = oso(q, { alto: (q === 'osezna' ? 72 : 100) * K, fase: i * 1.37 + 0.4 });
  s.obj.position.set(x, y ?? altura(x, z), z);
  s.obj.rotation.y = ry;
  return s;
});
/** Desde la portada van en una sola malla; al acercarse la cámara (el teleférico, el globo, el gato, el Modo foto), los osos de verdad, con los moldes de la plaza y
 * cada quien con su gesto, que se arman esa primera vez. */
export function vecinos() {
  const [piel, linea] = pielYLinea(), malla = (g, m) => { const o = new T.Mesh(g, m); o.scale.setScalar(K); o.layers.set(1); return o; };
  const lejos = new T.Group(), cerca = new T.Group(), G = new T.LOD(), aqui = VECINOS.map(([, x, y, z]) => new T.Vector3(x, (y ?? altura(x, z)) + 2, z));
  // El contorno son los mismos puntos, sin ojos ni nariz.
  const filo = [], vivos = []; let de = 0;
  const g = mergeGeometries((LIGERA() ? [1] : [1, 2]).map((k) => {
    const { P, N, C, I, borde } = cocida(k), q = new T.BufferGeometry();
    for (let i = 0; i < borde; i++) filo.push(I[i] + de);
    de += P.length / 3;
    for (const [n, l] of [['position', P], ['normal', N], ['color', C]]) q.setAttribute(n, new T.Float32BufferAttribute(l, 3));
    q.setIndex(I);
    return q;
  })), c = new T.BufferGeometry();
  for (const k of ['position', 'normal']) c.setAttribute(k, g.attributes[k]);
  c.setIndex(filo);
  lejos.add(malla(g, piel), malla(c, linea));
  G.add(lejos, cerca);
  G.update = (cam) => {
    // Lo grande que se ve, no solo lo cerca que está: así también cuenta el zoom.
    const d = Math.min(...aqui.map((p) => p.distanceTo(cam.position))) * Math.tan(((cam.fov ?? 40) * Math.PI) / 360), si = d < 34;
    if (si) {
      if (!vivos.length) for (const s of deVerdad()) { s.obj.traverse((o) => o.layers.set(1)); cerca.add(s.obj); vivos.push(s); }
      const t = U.uTiempo.value;
      for (const s of vivos) s.anima(t, contesta(s.quien, U.uTu.value, t));
      cerca.updateMatrixWorld(true); // ya en su sitio este mismo cuadro
    }
    cerca.visible = si; lejos.visible = !si;
  };
  return G;
}
