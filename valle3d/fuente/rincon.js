// (860) El rincón de la laguna: sus peñas, el sauce, el tule, los nenúfares y el zacate de la orilla. Toma el lugar de lo sembrado al azar que había ahí. Cada mapa trae el suyo
// (`<mundo>/rincon.js`). El agua y el suelo están en laguna-viva.js; el río, en rio-vivo.js, y el muelle, en muelle-laguna.js.
import * as T from 'three';
import { asiento } from './asiento.js';
import { alLargo, arbusto, nenufar, platanillo, sauce, tule, verdeVivo, zacate } from './hierbas-vivas.js';
import { PISADO } from './laguna-viva.js';
import { PROPIOS } from './lumbres.js';
import { PENAS } from './rio-vivo.js';
import { AGUA, aLaguna, lejosDelRio, playa } from './terreno.js';
import { Modelo, semilla } from './util.js';

const TULES = [[22.1, 97.9, 1.05], [21.7, 96.5, 0.92], [22.9, 98.9, 0.78], [23.0, 92.9, 0.95], [24.2, 91.7, 0.8], [40.6, 89.9, 0.9], [43.2, 89.5, 1.05], [44.3, 89.1, 0.88], [45.4, 89.2, 1.0], [47.9, 92.4, 0.86], [48.1, 91.2, 0.72]];
const NENUFARES = [[25.0, 96.3, 0.46, 1], [26.0, 97.3, 0.38], [25.1, 97.6, 0.32], [25.7, 95.2, 0.4], [26.8, 96.5, 0.3, 2], [24.6, 94.6, 0.32], [26.6, 98.6, 0.44], [25.6, 98.8, 0.34, 1], [27.6, 99.2, 0.36, 2], [28.3, 98.5, 0.26], [44.3, 90.9, 0.34], [45.1, 91.6, 0.28, 2], [45.9, 90.8, 0.36], [43.6, 91.8, 0.26]];
const PLATANILLOS = [[20.6, 93.6, 1.05], [39.0, 88.0, 0.95], [49.6, 90.2, 1.1], [27.9, 89.4, 0.85]];
/** Los arbustos: [x, z, talla]. */
const ARBUSTOS = [[30.4, 106.4, 1.15], [51.0, 92.0, 0.8], [52.2, 88.6, 1.05], [41.0, 86.6, 0.7], [20.2, 91.0, 0.95], [27.0, 86.8, 0.8], [19.6, 98.7, 0.7]];
export const SAUCE = { x: 37.4, z: 85.3, s: 1.12 };
/** Lo sembrado al azar que se retira de aquí: todo lo bajo de la orilla y de la ribera. Los pinos y los árboles se quedan. Y las dos matas que, desde la portada, tapaban la boca del río. */
const mio = (x, z) => z > 69 && x > 14 && (aLaguna(x, z) < 8.5 || (lejosDelRio(x, z) < 2.3 && z < 95) || (x > 24 && x < 34 && z < 114.5));

export function rincon({ piso, veg }) {
  const m = new Modelo(), az = semilla(860), M = new T.Matrix4(), en = (x, z) => { const y = piso(x, z); return Number.isFinite(y) ? y : 0; };
  veg.traverse((o) => {
    if (!o.isInstancedMesh) return;
    o.geometry.computeBoundingBox();
    if (o.geometry.boundingBox.max.y > 2.6 || o.userData.raizCorta) return;
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); const e = M.elements; if (mio(e[12], e[14])) { M.elements.fill(0, 0, 11); o.setMatrixAt(i, M); } }
  });
  if (veg.userData.juncos) veg.userData.juncos.visible = false;
  sauce(m, SAUCE.x, en(SAUCE.x, SAUCE.z), SAUCE.z, SAUCE.s, az, (x, z) => Math.max(en(x, z), AGUA));
  for (const [x, z, s] of TULES) tule(m, x, Math.max(en(x, z), AGUA - 0.35), z, s, az);
  for (const [x, z, r, f] of NENUFARES) nenufar(m, x, AGUA, z, r, az() * 6.28, f && (f === 1 ? ['#f58fb4', '#ffd3e2'] : ['#fff3e4', '#ffffff']), en(x, z));
  for (const [x, z, s] of PLATANILLOS) platanillo(m, x, en(x, z), z, s, az);
  for (const [x, z, s] of ARBUSTOS) arbusto(m, x, en(x, z) - 0.05, z, s, az, az() < 0.4 ? ['#2f6b34', '#a9cf5a'] : undefined);
  // El zacate se asoma a la arena por todo el borde.
  const P = [...playa, playa[0]], cx = 35, cz = 95.4;
  alLargo(P, 0.42, (x, z) => {
    const l = Math.hypot(x - cx, z - cz), hx = (cx - x) / l, hz = (cz - z) / l, d = 1.5 + az() * 1.5, a = x - hx * d, b = z - hz * d * 0.8;
    if (lejosDelRio(a, b) < 1.7 || az() < 0.18) return;
    zacate(m, a, en(a, b), b, 0.75 + az() * 0.7, az, [hx * 0.6, hz * 0.6]);
  });
  const { mapa, marca } = asiento(PISADO);
  marca(SAUCE.x, SAUCE.z, 1.5, 0.8); marca(SAUCE.x, SAUCE.z, 3.6, 0.42);
  for (const [x, z, s] of TULES) marca(x, z, 0.75 * s, 0.7);
  for (const [x, z, s] of [...PLATANILLOS, ...ARBUSTOS]) marca(x, z, 1.05 * s, 0.75);
  for (const [x, z, s] of PENAS) marca(x, z, 1.55 * s, 0.85);
  PROPIOS.uAsiento.value = mapa;
  const o = new T.Mesh(m.geometria(), verdeVivo());
  o.geometry.addEventListener('dispose', () => mapa.dispose());
  o.name = 'El rincón de la laguna';
  o.castShadow = o.receiveShadow = true;
  o.geometry.computeBoundingSphere(); o.geometry.boundingSphere.radius += 0.6;
  return o;
}
