// Lo que comparten las cocinas del cachorrito de un mapa a otro: su cucharón, la boca del fuego y los colores. Lo de cada mapa, en su `chef.js`.
import * as T from 'three';

const MADERA = '#c98f55', MADERA_O = '#a56c39';
export const MAD = '#b67a45', MAD_O = '#8a5630', HIERRO = '#4a4f58', ORO = '#ffc94d', VERDE = '#5f9c4b', BLANCO = '#fffaf0', CREMA = '#ece6da';
/** Un arco parado sobre su base: la boca del fuego. */
export const boca = (r, alto = 0) => { const s = new T.Shape(); s.moveTo(-r, -alto); s.lineTo(r, -alto); s.absarc(0, 0, r, 0, Math.PI, false); s.lineTo(-r, -alto); return s; };
/** Su cucharón de madera, derecho y con el mango en el origen: va en la patita (`da`). */
export function cucharon(m) {
  m.tubo([[0, -9, 0], [0, 6, 0], [0, 22, 0.6], [0, 33, 2]], (t) => 1.7 - 0.5 * t, MADERA, { n: 9, tramos: 14 });
  m.pon(new T.SphereGeometry(1, 18, 12), MADERA, { y: 39, z: 3, sx: 6, sy: 8, sz: 3 }).sin(() => m.pon(new T.SphereGeometry(1, 16, 10), MADERA_O, { y: 39.6, z: 4.6, sx: 4.5, sy: 6.2, sz: 1.9 }));
}
/** Una cuchara: el mango en el origen y la palita en `largo`, sobre +z; la palita mira hacia +y. */
export const cuchara = (color) => (m, largo) => m.tubo([[0, 0, -largo * 0.16], [0, 0.4, largo * 0.4], [0, -0.3, largo * 0.8]], 0.85, color, { n: 7, tramos: 8 }).pon(new T.SphereGeometry(1, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), color, { y: 0.5, z: largo * 0.95, sx: 2.5, sy: 1.5, sz: 3.4 }).pon(new T.CircleGeometry(1, 14), color, { y: 0.45, z: largo * 0.95, rx: -Math.PI / 2, sx: 2.4, sy: 3.3 });
/** Una puntada, de `a` a `b` por encima de `c`: cuatro caras. A su tamaño se ve igual que un hilo redondo, que gasta ocho veces más, y un uniforme de retazos lleva casi cien. */
export function puntada(m, a, c, b, r, color) {
  const [A, B, C] = [a, b, c].map((p) => new T.Vector3(...p)), va = B.clone().sub(A), medio = A.clone().add(B).multiplyScalar(0.5), sube = C.clone().sub(medio).normalize(), l = va.clone().cross(sube).normalize().multiplyScalar(r * 1.25);
  va.multiplyScalar(0.12); A.sub(va); B.add(va); C.addScaledVector(sube, r);
  const D = medio.clone().add(l), I = medio.clone().sub(l), g = new T.BufferGeometry().setFromPoints([A, D, C, D, B, C, B, I, C, I, A, C]);
  g.computeVertexNormals();
  m.pon(g, color);
}
