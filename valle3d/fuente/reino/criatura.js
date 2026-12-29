// Con qué se arma un animal del reino: una sola malla con sus huesos, como un oso (dos dibujos: la piel y el contorno), y en las mismas medidas.
import * as T from 'three';
import { pelaje, pielYLinea } from './osos.js';
import { Modelo } from './util.js';

const { max, floor } = Math;
/** Una malla abierta: `en(u, v)` da el punto. */
export function sabana(nu, nv, en) {
  const p = [], ix = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) p.push(...en(i / nu, j / nv));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * (nv + 1) + j, s = q + nv + 1; ix.push(q, q + 1, s, s, q + 1, s + 1); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  return g;
}
const CABE = new T.Sphere(new T.Vector3(0, 50, 0), 130), moldes = new Map();
/** De un `Modelo` a una piel con huesos. En `hueso`, la parte entera es el suyo y el decimal, cuánto obedece también al siguiente; de cien en adelante, sin contorno. */
function piel(clave, haz) {
  if (moldes.has(clave)) return moldes.get(clave);
  const m = new Modelo();
  m.deOso = pelaje;
  m.detalle = 0.8;
  haz(m);
  const g = m.geometria(17), h = g.attributes.hueso, n = h.count, si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), ix = g.index.array, l = [];
  for (let i = 0; i < n; i++) { const v = h.getX(i) % 100, a = floor(v + 1e-4), r = max(0, v - a); si[i * 4] = a; si[i * 4 + 1] = a + 1; sw[i * 4 + 1] = Math.round(r * 255); sw[i * 4] = 255 - sw[i * 4 + 1]; }
  for (let i = 0; i < ix.length; i += 3) if (h.getX(ix[i]) < 100) l.push(ix[i], ix[i + 1], ix[i + 2]);
  g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); g.deleteAttribute('hueso');
  const c = new T.BufferGeometry();
  for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) c.setAttribute(k, g.attributes[k]);
  c.setIndex(l);
  moldes.set(clave, [g, c]);
  return moldes.get(clave);
}
/** Lo pone de pie: `huesos` = [[padre, x, y, z]…], en sus medidas. */
export function armado(clave, haz, huesos, alto) {
  const [g, c] = piel(clave, haz), [P, L] = pielYLinea(), b = huesos.map(() => new T.Bone()), obj = new T.Group(), cuerpo = new T.SkinnedMesh(g, P), linea = new T.SkinnedMesh(c, L);
  huesos.forEach(([p, ...en], i) => { b[i].position.set(...en.map((v, k) => v - (p < 0 ? 0 : huesos[p][k + 1]))); if (p >= 0) b[p].add(b[i]); });
  obj.add(b[0], cuerpo, linea);
  obj.updateMatrixWorld(true);
  const e = new T.Skeleton(b);
  cuerpo.bind(e, new T.Matrix4()); linea.bind(e, new T.Matrix4());
  cuerpo.castShadow = cuerpo.receiveShadow = true;
  cuerpo.boundingSphere = linea.boundingSphere = CABE;
  linea.layers.set(1);
  obj.scale.setScalar(alto / 100);
  return { obj, b, base: b.map((h) => h.position.clone()) };
}
