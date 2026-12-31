// (651) Quienes viven en el reino, en su sitio.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cocida } from './cuaja.js';
import { en, PENAS } from './forma.js';
import { contesta, riega } from './gestos-mundo.js';
import { mate, U } from './materiales.js';
import { estatuaLigera, oso, pielYLinea } from './osos.js';
import { LIGERA } from './taller.js';
import { altura } from './terreno.js';
import { Modelo, semilla } from './util.js';

/** [quién, x, a qué altura (sin ella, en el suelo), z, hacia dónde mira]. */
const VECINOS = (() => {
  const a = (k, g, e, r) => { const [x, z] = en(k, g, e); return [x, PENAS[k].piso(x) + 0.05, z, r]; };
  return [['guarda', 9.4, null, 31.4, 0], ['herrera', ...a(0, 67.8, 6.2, 0.3)], ['dama', 16.7, 28.95, 9.4, 0.25], ['galan', 20.2, 29.4, 9.2, -0.2], ['bibliotecaria', 27.6, 51.56, -6.2, 0.1], ['jardinera', 1.9, 27.42, 11.75, 0.36],
    ['forastera', 13.6, null, 35.4, -0.75], ['sombrerero', ...a(0, 47.5, 8.6, 0.5)], ['osezna', ...a(0, 74.4, 6.8, 0.5)]];
})();
/** El retoño que riega quien cuida el árbol: a su derecha, junto al camino. */
export const RETONO = [3.46, 27.4, 12.68];
/** Los primeros viven solo aquí: van también en la versión ligera. */
const PROPIOS = 6, K = 0.034;
/** Sus caras, [x, y, z, radio]: que nada se les ponga delante (tests/la_subida.mjs), y que la cámara de la compra no las parta (vuelo-tele.js). */
export const caras = () => VECINOS.map(([q, x, y, z]) => [x, (y ?? altura(x, z)) + (q === 'osezna' ? 1.6 : 2.2), z, q === 'osezna' ? 0.8 : 1.1]);
const donde = ([q, x, y, z, ry]) => { const k = q === 'osezna' ? 0.72 : 1; return new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(k, k, k)).setPosition(x / K, (y ?? altura(x, z)) / K, z / K); };

/** Los vecinos quietos, en dos mallas (los propios y los demás), cada una con la suya de contorno: es lo que guarda cuece.mjs. */
export function vecindad() {
  const l = VECINOS.map((q) => estatuaLigera(q[0]).map((g) => g.applyMatrix4(donde(q)))), junta = (i, a, b) => mergeGeometries(l.slice(a, b).map((g) => g[i]));
  return [[0, PROPIOS], [PROPIOS]].map((r) => [junta(0, ...r), junta(1, ...r)]);
}
const FASE = (i) => i * 1.37 + 0.4;
/** Los de verdad, con huesos, cada quien en su sitio. */
export const deVerdad = () => VECINOS.map(([q, x, y, z, ry], i) => {
  const s = oso(q, { alto: (q === 'osezna' ? 72 : 100) * K, fase: FASE(i) });
  s.obj.position.set(x, y ?? altura(x, z), z);
  s.obj.rotation.y = ry;
  return s;
});
/** El agua de la regadera: gotas que salen de la roseta mientras está inclinada y caen en la maceta. La que ya salió termina de caer. */
function riego(s) {
  const N = 44, CAE = 0.46, m = new Modelo();
  m.esfera(1, '#c4ebf7', { n: 7 });
  const o = new T.InstancedMesh(m.geometria(), mate(), N), az = semilla(31), l = Array.from({ length: N }, (_, i) => [i / N, az() * 6.28, Math.sqrt(az())]), de = new T.Vector3(), M = new T.Matrix4();
  o.frustumCulled = false;
  return Object.assign(o, { cae(t) {
    s.suelto.localToWorld(de.set(0, -4.6, 23.4));
    let ve = false;
    l.forEach(([f, a, r], i) => {
      const u = (((t / CAE + f) % 1) + 1) % 1, sale = riega(t - u * CAE) > 0.93;
      ve ||= sale;
      const x = de.x + (Math.cos(a) * r * 0.1 + 0.05) * (0.45 + u * 0.55), z = de.z + (Math.sin(a) * r * 0.1 + 0.1 * u) * (0.45 + u * 0.55), k = sale ? 0.017 : 0;
      o.setMatrixAt(i, M.makeScale(k, k * (1.5 + u * 1.6), k).setPosition(x, T.MathUtils.lerp(de.y, RETONO[1] + 0.4, 0.3 * u + 0.7 * u * u), z));
    });
    o.visible = ve;
    o.instanceMatrix.needsUpdate = true;
  } });
}
/** Desde la portada van en una sola malla; al acercarse la cámara (el teleférico, el globo, el gato, el Modo foto), los osos de verdad, con los moldes de la plaza y
 * cada quien con su gesto, que se arman esa primera vez. */
export function vecinos() {
  const [piel, linea] = pielYLinea(), malla = (g, m) => { const o = new T.Mesh(g, m); o.scale.setScalar(K); o.layers.set(1); return o; };
  const lejos = new T.Group(), cerca = new T.Group(), G = new T.LOD(), aqui = VECINOS.map(([, x, y, z]) => new T.Vector3(x, (y ?? altura(x, z)) + 2, z));
  // El contorno son los mismos puntos, sin ojos ni nariz.
  const filo = [], vivos = []; let de = 0, agua;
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
  // (809) En un recuerdo, quien estaría encima de «Tú» o de los hermanos ese día no sale: de lejos se le quitan sus triángulos; de cerca, no se le ve.
  let fuera = [];
  const enteras = [g, c].map((q) => ({ q, l: q.index.array.slice(), de: null })), dueno = (q, i) => { const x = q.attributes.position.getX(i) * K, z = q.attributes.position.getZ(i) * K; return aqui.reduce((a, p, n) => { const d = Math.hypot(p.x - x, p.z - z); return d < a[1] ? [n, d] : a; }, [0, Infinity])[0]; };
  G.userData.aparta = (pisan) => {
    const antes = fuera.some(Boolean);
    fuera = aqui.map((p) => pisan.some(([r, alto]) => Math.hypot(p.x - r.x, p.z - r.z) < 0.5 * (alto + 3.4) + 1 && Math.abs(p.y - 2 - r.y) < 5));
    if (!antes && !fuera.some(Boolean)) return;
    for (const e of enteras) {
      e.de ??= Uint8Array.from({ length: e.l.length / 3 }, (_, i) => dueno(e.q, e.l[i * 3]));
      let n = 0;
      e.de.forEach((k, i) => { if (!fuera[k]) for (let j = 0; j < 3; j++) e.q.index.array[n++] = e.l[i * 3 + j]; });
      e.q.index.needsUpdate = true;
      e.q.setDrawRange(0, n);
    }
  };
  G.update = (cam) => {
    // Lo grande que se ve, no solo lo cerca que está: así también cuenta el zoom.
    const d = Math.min(...aqui.map((p) => p.distanceTo(cam.position))) * Math.tan(((cam.fov ?? 40) * Math.PI) / 360), si = d < 34;
    if (si) {
      if (!vivos.length) for (const s of deVerdad()) { s.obj.traverse((o) => o.layers.set(1)); cerca.add(s.obj); vivos.push(s); if (s.quien === 'jardinera') { agua = riego(s); agua.layers.set(1); cerca.add(agua); } }
      const t = U.uTiempo.value;
      vivos.forEach((s, i) => { s.obj.visible = !fuera[i]; if (s.obj.visible) s.anima(t, contesta(s.quien, U.uTu.value, t)); });
      cerca.updateMatrixWorld(true); // ya en su sitio este mismo cuadro
      agua.cae(t + FASE(5) * 3.1); // la hora de sus gestos (gestos.js)
      if (fuera[5]) agua.visible = false;
    }
    cerca.visible = si; lejos.visible = !si;
  };
  return G;
}
