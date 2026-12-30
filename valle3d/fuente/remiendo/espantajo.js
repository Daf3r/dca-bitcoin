// (663) El espantapájaros es el rey de la milpa: lleva su capa de retazos, y de un brazo le cuelga el farol que alumbra el maíz de noche. Toma el lugar de ../espantajo.js.
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { PROPIOS } from './lumbres.js';
import { Modelo } from './util.js';

export const CAMISA = '#d9b26a', MANGAS = ['#c4574a', '#3d62b4'];
const PANOS = ['#2a8a60', '#3aa870', '#23774f', '#7a55b0', '#2a8a60', '#e9a24a', '#23774f'], N = PANOS.length, FAROL = [0.74, 1.24, 0.1];
export function gala(m) {
  const P = (k, h) => { const a = Math.PI * (1.12 + 0.76 * (k / N)), r = 0.34 + h * 0.36 + 0.05 * Math.sin(k * 2.2) * h; return [Math.cos(a) * r * 1.5, 2.04 - h * 1.35, Math.sin(a) * r]; };
  for (let k = 0; k < N; k++) {
    const p = [], q = [P(k, 0), P(k + 1, 0), P(k + 1, 1), P(k, 1)];
    for (const i of [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]) p.push(...q[i]);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    m.pon(g, PANOS[k]);
  }
  m.bloque(0.2, 0.2, 0.03, '#7a55b0', { x: -0.15, y: 1.42, z: 0.28, rz: -0.2, r: 0.02 });
  for (const l of [-1, 1]) m.esfera(0.07, '#e9b95a', { x: l * 0.2, y: 2.0, z: 0.2, n: 9 });
  // El farol, colgado del brazo con su cuerda.
  const [x, y, z] = FAROL, H = '#33443f';
  m.tubo([[x, 1.98, 0], [x, 1.9, z], [x, y + 0.33, z]], 0.018, '#c79a5e', { n: 5, tramos: 5 }).pon(new T.TorusGeometry(0.06, 0.016, 4, 10), '#e9b95a', { x, y: y + 0.29, z });
  m.cil(0.04, 0.17, 0.12, H, { x, y: y + 0.18, z, n: 8 }).cil(0.15, 0.17, 0.06, H, { x, y: y - 0.18, z, n: 8 });
  for (let k = 0; k < 4; k++) m.cil(0.014, 0.014, 0.32, H, { x: x + Math.cos(k * 1.571 + 0.785) * 0.135, y, z: z + Math.sin(k * 1.571 + 0.785) * 0.135, n: 4 });
}
export function luzDelEspantajo() {
  const v = new Modelo(), G = new T.Group(), [x, y, z] = FAROL;
  v.cil(0.1, 0.11, 0.3, '#fff0cc', { x, y, z, n: 8 });
  G.add(new T.Mesh(v.geometria(), brillo({ vertexColors: true })), halos([[x, y, z, 2.6]], '#ffb04a', 0.6));
  return G;
}
/** Su farol alumbra el suelo solo mientras él está: sin milpa dejaba una mancha amarilla en la loma. */
export const enPie = (si) => { PROPIOS.uMilpa.value = si ? 1 : 0; };
