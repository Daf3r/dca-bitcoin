// (664) Un árbol de cada mundo, uno por lugar de la orilla: la palmera del mar en el mirador, el pino del valle en el molino, los setos recortados de la ciudad en el embarcadero, los de copa morada y
// rosa de las islas con las garzas, la ceiba de la selva en el vado, el bambú con las ninfas, el cacto del desierto bajo el arco y el pino nevado al pie de la escalinata.
import * as T from 'three';
import { P } from '../plantas.js';
import { follaje, hoja } from '../pueblo.js';
import { mezcla, Modelo, paso, semilla } from '../util.js';
import { pino as pinoDelValle } from '../vegetacion.js';

const { cos, sin } = Math, hechas = new Map(), C = new T.Color();
/** Cada forma se hace una vez, con sus colores, y luego solo se copia. */
function planta(k, haz) {
  return (m, x, y, z, s, az) => {
    const v = (az() * haz.length) | 0, id = k + v; let g = hechas.get(id);
    if (!g) { const q = new Modelo(); hechas.set(id, (g = haz[v](q) ?? q.geometria())); }
    m.pon(g, g.attributes.color.array, { x, y: y - 0.06, z, s: s * (0.94 + az() * 0.16), ry: az() * 6.3 });
  };
}
const SETO = ['#24613f', '#7fbd62'], BARRO = ['#a5593a', '#d58a5c'];
const seto = planta('seto', [
  (m) => { m.cil(0.12, 0.1, 3.4, '#6b4630', { y: 1.6, n: 7 }); for (const [y, r] of [[1.35, 0.86], [2.68, 0.66], [3.72, 0.46]]) m.esfera(r, SETO, { y, sy: 0.92, n: 18, m: 12 }); },
  (m) => { m.cil(0.12, 0.12, 0.7, '#6b4630', { y: 0.3, n: 7 }).cil(0.88, 0.1, 3.1, SETO, { y: 2.1, n: 16 }).esfera(0.88, SETO[0], { y: 0.56, sy: 0.16, n: 16, m: 6 }).esfera(0.3, SETO, { y: 3.82, n: 12 }); },
]);
/** El seto bajo va en su maceta. */
const maceta = planta('maceta', [(m) => { m.torno([[0, 0], [0.42, 0], [0.56, 0.62], [0.64, 0.64], [0.64, 0.78], [0.54, 0.78], [0, 0.72]], BARRO, { n: 16 }).cil(0.08, 0.07, 0.9, '#6b4630', { y: 1.05, n: 6 }).esfera(0.78, SETO, { y: 1.95, n: 18, m: 12 }); }]);
const COPAS = [['#8a5fc4', '#d6b5f2'], ['#dc7aa4', '#ffcfde'], ['#a77bd6', '#e4cdf8']];
const deIsla = planta('isla', COPAS.map((c, i) => (m) => {
  m.tubo([[0, -0.1, 0], [0.12, 0.9, 0.04], [-0.02, 1.9, 0]], (t) => 0.2 - 0.08 * t, '#7a4a32', { n: 7, tramos: 6 }).tubo([[0.08, 1.1, 0.02], [0.5, 1.6, 0.1], [0.72, 2.0, 0.16]], 0.07, '#7a4a32', { n: 5, tramos: 4 });
  for (const [x, y, z, r] of [[-0.05, 2.75, 0, 1.12], [0.82, 2.25, 0.2, 0.62], [-0.72, 2.2, 0.16, 0.6], [0.1, 3.5, -0.05, 0.62]]) follaje(m, x, y, z, r, c, i * 3 + ((r * 10) | 0), r < 1);
}));
const VERDE = [['#1f5a35', '#7cc063'], ['#2a6a3a', '#93cf6c']];
/** La ceiba: raíces como tablas, tronco alto y copa plana en dos pisos, con sus lianas. */
const ceiba = planta('ceiba', VERDE.map((c, i) => (m) => {
  const az = semilla(31 + i);
  m.tubo([[0, -0.1, 0], [0.05, 1.6, 0], [-0.03, 3.2, 0.02]], (t) => 0.36 - 0.17 * t, ['#8c7a68', '#c4b39c'], { n: 9, tramos: 8 });
  for (let k = 0; k < 5; k++) { const a = k * 1.257 + i, x = cos(a), z = sin(a); m.tubo([[x * 0.2, 1.15, z * 0.2], [x * 0.42, 0.42, z * 0.42], [x * 0.95, -0.08, z * 0.95]], (t) => 0.15 - 0.08 * t, '#8c7a68', { n: 5, tramos: 5 }); m.tubo([[0, 2.9, 0], [x * 0.7, 3.4, z * 0.7], [x * 1.35, 3.62, z * 1.35]], (t) => 0.13 - 0.07 * t, '#a08f7c', { n: 5, tramos: 4 }); }
  for (let k = 0; k < 7; k++) { const a = k * 0.898 + i, r = k ? 1.15 : 0; follaje(m, cos(a) * r, 3.78 + (k % 2) * 0.16, sin(a) * r, k ? 0.72 : 0.95, c, k + i, k > 0); }
  for (let k = 0; k < 7; k++) { const a = k * 0.9 + 0.4, r = 0.7 + az() * 0.9, l = 0.8 + az() * 1.0; m.tubo([[cos(a) * r, 3.6, sin(a) * r], [cos(a) * r + 0.06, 3.6 - l * 0.6, sin(a) * r], [cos(a) * r, 3.6 - l, sin(a) * r]], 0.028, c[1], { n: 4, tramos: 3 }); }
}));
/** Una mata de bambú: siete cañas con sus nudos y las hojas en lo alto. */
const bambu = planta('bambu', [3, 8].map((semi) => (m) => {
  const az = semilla(semi);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, r = 0.14 + i * 0.062, h = 3.0 + az() * 1.5, d = 0.3 + az() * 0.5, x = cos(a) * r, z = sin(a) * r, en = (t) => [x + cos(a) * d * t * t, h * t, z + sin(a) * d * t * t];
    m.tubo([en(0), en(0.5), en(1)], 0.075, i % 2 ? ['#5f9a4a', '#a9cf6a'] : ['#7fae4c', '#cfe07c'], { n: 6, tramos: 6 });
    for (let k = 1; k < 7; k++) { const [p, q, w] = en(k / 7); m.cil(0.088, 0.088, 0.035, '#4c7a3a', { x: p, y: q, z: w, n: 6 }); }
    for (let k = 0; k < 9; k++) { const t = 0.55 + 0.45 * (k / 8), [p, q, w] = en(t); m.pon(hoja(), k % 2 ? ['#3f8a4a', '#a4d46a'] : ['#4f9a4c', '#c6e27c'], { x: p, y: q, z: w, ry: k * 2.4 + i, rx: 1.0 + az() * 0.7, sx: 0.42, sy: 0.62 + az() * 0.25, sz: 0.62 }); }
  }
}));
const CACTO = ['#2f6f45', '#86bd72'];
/** El tronco del cacto, con sus costillas: `h`, el alto. */
function tronco(m, r, h, o) {
  const n = 18, g = new T.LatheGeometry([[r * 0.86, -0.1], [r, h * 0.25], [r, h - r * 1.1], [r * 0.86, h - r * 0.5], [r * 0.5, h - r * 0.1], [0, h]].map(([a, b]) => new T.Vector2(a, b)), n), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = ((i / 6) | 0) % n % 2 ? 0.8 : 1.06; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); }
  g.computeVertexNormals(); m.pon(g, CACTO, o);
}
const cacto = planta('cacto', [[[-1, 1.05, 1.15], [1, 1.55, 0.85]], [[1, 0.95, 1.3], [-1, 1.75, 0.6]], [[1, 1.2, 0.9]]].map((brazos) => (m) => {
  tronco(m, 0.34, 3.0, {});
  for (const [l, y, h] of brazos) { m.tubo([[l * 0.2, y, 0], [l * 0.62, y + 0.02, 0], [l * 0.78, y + 0.26, 0]], 0.2, CACTO[1], { n: 8, tramos: 8 }); tronco(m, 0.21, h, { x: l * 0.78, y: y + 0.18 }); m.esfera(0.09, '#ff8fb4', { x: l * 0.78, y: y + 0.2 + h, n: 7 }); }
  for (let i = 0; i < 4; i++) m.esfera(0.1, i % 2 ? '#ffd1e0' : '#ff8fb4', { x: cos(i * 1.57) * 0.12, y: 3.0, z: sin(i * 1.57) * 0.12, n: 7 });
}));
/** El biznaga: la bola del desierto, con su corona de flores. */
const biznaga = planta('biznaga', [(m) => { tronco(m, 0.52, 0.95, {}); for (let i = 0; i < 6; i++) m.esfera(0.09, i % 2 ? '#ffce5a' : '#ff9d5c', { x: cos(i * 1.047) * 0.2, y: 0.93, z: sin(i * 1.047) * 0.2, n: 7 }); }]);
/** El pino del valle, con la nieve sobre las ramas. */
const nevado = planta('nevado', [() => {
  const g = pinoDelValle(11).clone(), n = g.attributes.normal, p = g.attributes.position, a = g.attributes.color.array = new Float32Array(g.attributes.color.array), B = new T.Color('#f4faff');
  for (let i = 0; i < p.count; i++) { const piso = ((p.getY(i) - 0.55) / 0.72) % 1, k = paso(0.1, 0.5, n.getY(i)) * paso(0.12, 0.5, piso < 0 ? 0 : piso) * 0.95; C.fromArray(a, i * 3).lerp(B, k).toArray(a, i * 3); a[i * 3] *= mezcla(0.82, 1, k); }
  return g;
}]);
/** De qué crece cada lugar: en vez del pino y en vez del arbolito redondo. Lo que falta es lo del valle. */
export const ARBOLES = {
  faro: { pino: (m, x, y, z, s, az) => P.palma(m, x, y, z, s * 0.98, az), arbol: (m, x, y, z, s, az) => P.palma(m, x, y, z, s * 0.74, az) },
  embarcadero: { pino: seto, arbol: maceta },
  garzas: { pino: deIsla, arbol: (m, x, y, z, s, az) => deIsla(m, x, y, z, s * 0.72, az) },
  vado: { pino: ceiba, arbol: (m, x, y, z, s, az) => P.guineo(m, x, y, z, s * 1.15, az) },
  ninfas: { pino: bambu, arbol: (m, x, y, z, s, az) => bambu(m, x, y, z, s * 0.8, az) },
  arco: { pino: cacto, arbol: biznaga },
  escalinata: { pino: nevado, arbol: (m, x, y, z, s, az) => nevado(m, x, y, z, s * 0.75, az) },
};
export { biznaga, cacto, ceiba, deIsla, nevado, seto };
