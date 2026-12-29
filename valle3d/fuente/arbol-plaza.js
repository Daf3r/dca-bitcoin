// (868) El árbol grande de la plaza. En el valle es una ceiba: corteza gris con vetas, raíces altas como tablas, ramas que se abren, gallitos prendidos en ellas y la copa en tres pisos planos, con aire entre uno y otro.
// El reino tiene un roble viejo y el mundo remendado, uno de cojines; todos nacen en el mismo sitio, sueltan la rama donde se posa el tecolote y sostienen los farolitos de septiembre.
import * as T from 'three';
import { copa, Hojas } from './arboleda.js';
import { PIE_CEIBA, PISO } from './pueblo.js';
import { mezclaColor, paso, semilla } from './util.js';

const { atan2, cos, hypot, max, min, sin } = Math;
/** Cuánto se inclina el tronco: el pie deja pasar a quien sale por el callejón (783) y arriba alcanza el centro de la copa. */
export const inclina = (X, alto) => (X - PIE_CEIBA[0]) * (1 - paso(2.13, 4.56, alto));
/** El tronco. `raiz(a)`: cuánto sale la raíz por ese lado; `grueso`, lo ancho; `tono(t, a)`: el color a cada altura y por cada lado. */
export function tronco(m, X, Z, { raiz, tono, grueso = 1, sube = 2.4, n = 40 }) {
  const g = new T.CylinderGeometry(1, 1, 1, n, 13).translate(0, 0.5, 0), p = g.attributes.position, A = [];
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i), a = atan2(p.getZ(i), p.getX(i)), q = hypot(p.getX(i), p.getZ(i));
    const r = q * (grueso * (1.02 - t * 0.34 + 0.035 * cos(a * 9 + t * 5)) + (1 - min(1, t * 5)) ** 2 * 0.25 + raiz(a) * (1 - min(1, t * sube)) ** 2.2 + paso(0.8, 1, t) * 0.25);
    A.push([t, a]);
    p.setXYZ(i, cos(a) * r, t * 4.6 - 0.1, sin(a) * r);
  }
  g.rotateY(-0.76); // el hueco entre dos raíces mira a la calle
  for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) - inclina(X, p.getY(i)));
  g.computeVertexNormals();
  m.pon(g, (_x, _y, _z, i) => tono(...A[i]), { x: X, y: PISO - 0.05, z: Z });
}
/** La rama del tecolote: el arco deja pasar al guía y la punta queda donde siempre se posa (rutas.js: `RAMA`). */
export const DEL_TECOLOTE = (X, Z, y = PISO - 0.05) => [[X + 0.35, y + 4.01, Z + 0.45], [X + 1.5, y + 4.31, Z + 1.1], [X + 2.7, y + 4.05, Z + 1.95], [X + 3.9, y + 4.5, Z + 2.5]];
/** Las matas de la punta de esa rama. */
export const PUNTA = [[4.1, 4.75, 2.5, 0.66], [4.6, 4.5, 2.15, 0.44], [3.7, 5.0, 2.95, 0.42]];

/** Los tres pisos de la copa: [a la derecha, de alto, hacia la plaza, radio]. */
const COPA = [
  [-4.5, 7.15, 0.8, 1.5], [-2.9, 6.95, 2.2, 1.7], [-0.9, 7.05, 3.0, 1.4], [1.3, 6.85, 2.8, 1.6], [3.3, 7.15, 1.9, 1.5], [4.8, 6.75, 0.4, 1.45], [3.4, 7.3, -1.7, 1.6], [0.9, 7.1, -2.7, 1.6], [-2.1, 7.4, -2.4, 1.6], [-4.0, 7.45, -1.2, 1.4],
  [-2.8, 8.4, 0.6, 1.6], [-0.9, 8.75, 1.7, 1.7], [1.2, 8.55, 1.6, 1.45], [2.9, 8.35, 0.1, 1.7], [0.9, 8.9, -1.3, 1.5], [-1.3, 8.7, -1.2, 1.5],
  [0.35, 9.75, 0.15, 1.65],
];
export function arbolDeLaPlaza(m, hojas, _luz, X, Z) {
  const y = PISO - 0.05, az = semilla(21), RAMA = '#a5937a', en = ([a, b, c, ...l]) => [X + a, y + b, Z + c, ...l], h = new Hojas();
  tronco(m, X, Z, { raiz: (a) => max(0, cos(a * 5 + 0.7)) ** 2.6 * 1.75, sube: 2.1, tono: (t, a) => mezclaColor(mezclaColor('#7f7060', '#b3a48c', 0.5 + 0.5 * cos(a * 9 + t * 5)), RAMA, paso(0.7, 1, t) * 0.8) });
  for (const [a, b, c] of [COPA[0], COPA[1], COPA[3], COPA[4], COPA[6], COPA[8], COPA[10], COPA[12], COPA[14]]) {
    m.tubo([[X - inclina(X, 3.6) + a * 0.05, y + 3.6, Z + c * 0.05], [X + a * 0.3, y + 4.9, Z + c * 0.34], [X + a * 0.72, y + b * 0.84, Z + c * 0.74], [X + a * 0.96, y + b * 0.97, Z + c * 0.96]], (t) => 0.52 - 0.42 * t, ['#9c8a72', '#b3a48c'], { n: 7, tramos: 10, tapas: false });
  }
  m.tubo(DEL_TECOLOTE(X, Z), (t) => 0.4 - 0.3 * t, RAMA, { n: 8, tramos: 14 });
  // Los gallitos: rosetas de hojas finas, con el corazón rojo, prendidas donde se abren las ramas.
  for (const o of [[-1.15, 5.2, 0.62], [1.0, 5.1, 0.9], [2.35, 4.62, 1.72], [-0.3, 4.6, 0.95], [1.5, 5.9, -0.2]]) for (let i = 0; i < 11; i++) {
    const a = i * 2.4 + az(), u = i < 4 ? 1.6 : 0.5, L = hypot(1, u);
    h.hoja(en(o), [cos(a) / L, u / L, sin(a) / L], [(-cos(a) * u) / L, 1 / L, (-sin(a) * u) / L], i < 4 ? 0.3 : 0.46, 0.06, 0.02, i < 4 ? ['#c43d3a', '#ff7a4a'] : ['#4f7f56', '#a9c98a']);
  }
  m.pegado(() => h.en(m));
  copa(hojas, COPA.map(en), az, { n: 15, talla: 0.46, ancho: 0.4, chato: 0.62, abajo: -0.4, fino: 1, sombra: true, tonos: ['#2f6a36', '#5f9f45', '#a9d25f'] });
  copa(hojas, PUNTA.map(en), az, { n: 30, talla: 0.3, ancho: 0.4, tonos: ['#2f6a36', '#5f9f45', '#a9d25f'] });
}
