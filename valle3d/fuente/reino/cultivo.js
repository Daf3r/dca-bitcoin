// (659) El viñedo del reino, en los surcos del cafetal: cada cepa con su estaca, su alambre y las hojas en espaldera, así que un surco se lee como una sola hilera. Toma el lugar de ../cultivo.js.
import * as T from 'three';
import { Modelo, semilla } from './util.js';

/** Van derechas y todas para el mismo lado. */
export const EN_SURCO = { ladeo: 0.04, gira: 0.04 };
/** El color lo lleva la cepa; esto solo la aclara o la oscurece un poco. */
export const VERDES_DEL_SURCO = ['#f2f6e4', '#ffffff', '#dfe8d2'];
export function cultivo() {
  const m = new Modelo(), az = semilla(9), HOJA = [['#4c8a3c', '#9ccc62'], ['#5a9a42', '#b4dc78'], ['#3f7c3c', '#86ba52']]; // (879) hacen sombra la pared de hojas, la estaca y los brotes de arriba; los demás van pegados a la pared
  m.pon(new T.CylinderGeometry(0.045, 0.05, 1.5, 4, 1, true), '#8b6a4a', { y: 0.7 }).pon(new T.CylinderGeometry(0.045, 0.07, 0.8, 4, 1, true), '#5e4634', { x: 0.09, y: 0.36, rz: 0.1 });
  m.caja(1.66, 0.022, 0.022, '#9a9484', { y: 0.55 }); // el de arriba queda dentro de las hojas
  // La espaldera: una pared de hojas, desigual por arriba y por abajo, con sus brotes. Las orillas van sin mover, para que una cepa siga con la otra.
  let g = new T.BoxGeometry(1.66, 0.6, 0.34, 5, 2, 1); const p = g.attributes.position, ya = new Map();
  for (let i = 0; i < p.count; i++) {
    const k = `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`, orilla = Math.abs(p.getX(i)) > 0.8;
    if (!ya.has(k)) ya.set(k, [orilla ? 0 : (az() - 0.5) * 0.1, orilla ? -Math.max(0, p.getY(i)) * 0.4 : (az() - 0.5) * 0.3, orilla ? 0 : (az() - 0.5) * 0.18]);
    const [a, b, c] = ya.get(k); p.setXYZ(i, p.getX(i) + a, p.getY(i) + b, p.getZ(i) * (1 - 0.45 * Math.max(0, p.getY(i) / 0.3)) + c);
  }
  g = g.toNonIndexed(); g.computeVertexNormals();
  m.pon(g, ['#2c6432', '#a3d06a'], { y: 0.92 });
  for (let i = 0; i < 16; i++) { m.raso = i > 9; const s = i % 2 ? 1 : -1, x = ((i * 0.618) % 1 - 0.5) * 1.6 + (az() - 0.5) * 0.1; m.pon(new T.ConeGeometry(0.13 + az() * 0.05, 0.3 + az() * 0.12, 4, 1, true), HOJA[i % 3], { x, y: i < 8 ? 1.28 + az() * 0.08 : 0.72 + az() * 0.45, z: i < 8 ? (az() - 0.5) * 0.12 : s * 0.19, rx: i < 8 ? 0 : s * (0.5 + az() * 0.4), rz: (az() - 0.5) * 0.9, sz: 0.55 }); }
  // Los racimos, por debajo de las hojas.
  for (const [x, y] of [[-0.52, 0.6], [0.16, 0.54], [0.6, 0.62]]) m.pon(new T.ConeGeometry(0.095, 0.3, 5, 1, true).rotateX(Math.PI), ['#4a2a66', '#7a4a9a'], { x, y, z: 0.12 });
  return m.geometria(0.25);
}
