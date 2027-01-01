// (904) La piel del letrero de la tele y del prado en las islas: dos pilotes de muelle con su tapa de latón y sus vueltas de soga, un casco de bote boca abajo que hace de techo, con su salvavidas,
// y tablas pintadas de azul marino. Qué es cada cosa, en ../piel-letrero.js.
import * as T from 'three';
import { AZUL, BRONCE, CORAL, CREMA, HIERRO, LATON, MIEL, NOGAL, ROBLE, SOGA, TURQ } from './paleta.js';

const { cos, PI, sin } = Math, TABLA = ['#33507c', '#2c4870'], CANTO = '#233a5c', SOGA2 = '#cfa767';

export const TONO = { pata: ROBLE, fierro: HIERRO, oro: LATON, farol: HIERRO, pasto: ['#5fa84e', '#76b855', '#8fc25a'], flor: '#8f7be0', cifra: '#fff3dc', palabra: '#dfe9f2' };
export const LACRE = { borde: CORAL, sello: '#2f6f8c', sello2: TURQ, cinta: '#fff0cc' };
export const HONDO = { fija: 0.15, gira: 0.13 };

/** Unas vueltas de soga alrededor de un palo parado en (x, y). */
const vueltas = (m, x, y, n, r) => m.es('soga', () => { for (let i = 0; i < n; i++) m.pon(new T.TorusGeometry(r, 0.056, 5, 16).rotateX(PI / 2), i % 2 ? SOGA2 : SOGA, { x, y: y + i * 0.1, rx: 0.05 * sin(i * 2) }); });

/** El brazo de la carta: una botavara, con su amarre. */
export function brazo(m, x0, x1, y) {
  m.cil(0.12, 0.12, x1 - x0, [NOGAL, MIEL], { x: (x0 + x1) / 2, y, z: 0.115, rz: PI / 2, n: 12 }).esfera(0.15, LATON, { x: x0, y, z: 0.115, n: 12 });
  m.es('soga', () => { for (const x of [x0 + 0.24, x0 + 0.33, x1 - 0.2, x1 - 0.11]) m.pon(new T.TorusGeometry(0.135, 0.04, 5, 12).rotateY(PI / 2), SOGA, { x, y, z: 0.115 }); });
}
export function poste(m, x) {
  m.cil(0.33, 0.29, 4.5, [ROBLE, NOGAL], { x, y: 2.05, n: 16 });
  // La marea dejó el pie más oscuro; arriba, la franja blanca y la coral de los pilotes del puerto.
  m.cil(0.365, 0.35, 0.42, '#54382c', { x, y: 0.02, n: 16 });
  for (const [y, c] of [[3.42, CREMA], [3.62, CORAL], [3.82, CREMA]]) m.cil(0.322, 0.318, 0.2, c, { x, y, n: 16, de: 'pintura' });
  vueltas(m, x, 2.1, 4, 0.33);
  // Una cornamusa, donde se amarraría un bote.
  m.cil(0.05, 0.05, 0.2, BRONCE, { x, y: 1.1, z: 0.36, rx: PI / 2, n: 8 }).cil(0.055, 0.055, 0.44, BRONCE, { x, y: 1.1, z: 0.46, rz: PI / 2, n: 8 });
}
/** (697) La punta de un poste solo; con `solo`, la tapa donde asienta su farolito. */
export function cabeza(m, solo) {
  m.cil(0.36, 0.36, 0.12, BRONCE, { x: 0.001, y: 4.26, n: 16 });
  if (solo) m.cil(0.35, 0.3, 0.1, LATON, { x: 0.001, y: 4.36, n: 16 });
  else m.esfera(0.32, LATON, { x: 0.001, y: 4.3, sy: 0.55, n: 14 });
  return solo ? 4.41 : 4.46;
}
/** El techo: un bote boca abajo, con sus tracas, la quilla barnizada y las dos puntas un poco levantadas; y al centro, el salvavidas. */
export function remate(m, P) {
  const W = P + 0.72, N = 26, C = [CORAL, CREMA, CORAL, '#d7654d'];
  m.bloque(2 * P + 0.8, 0.14, 0.3, ROBLE, { y: 4.2, r: 0.04 });
  /** Un punto del casco: `u`, de punta a punta (-1 a 1); `v`, de la borda a la quilla (0 a 1). Boca abajo, las puntas caen y la quilla es más corta que la borda. */
  const casco = (u, v) => { const q = Math.abs(u), f = 1 - q ** 7, a = v * PI / 2; return [u * W * (1 - 0.07 * v * v), 4.26 - 0.1 * q ** 5 + 0.5 * sin(a) * (0.5 + 0.5 * f), 0.56 * cos(a) ** 0.8 * (0.12 + 0.88 * f ** 0.6)]; };
  m.es('tabla', () => {
    for (const s of [1, -1]) for (let k = 0; k < 4; k++) {
      const P3 = [], I = [];
      // Cada traca monta un poco sobre la de abajo: por eso tiene canto.
      for (let i = 0; i <= N; i++) for (const [v, afuera] of [[k / 4 - 0.02, 0.035], [(k + 1) / 4 + 0.02, 0.0]]) { const [x, y, z] = casco((i / N) * 2 - 1, Math.min(1, Math.max(0, v))); P3.push(x, y + afuera * 0.6, s * (z + afuera)); }
      for (let i = 0; i < N; i++) { const a = i * 2, l = s > 0 ? [a, a + 2, a + 1, a + 1, a + 2, a + 3] : [a, a + 1, a + 2, a + 1, a + 3, a + 2]; I.push(...l); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P3, 3)); g.setIndex(I); g.computeVertexNormals();
      m.pon(g, C[k]);
    }
  });
  m.tubo(Array.from({ length: 13 }, (_, i) => { const u = i / 6 - 1, [x, y] = casco(u, 1); return [x * 1.02, y + 0.03, 0]; }), 0.075, [NOGAL, MIEL], { n: 8, tramos: 26 });
  for (const s of [-1, 1]) m.tubo(Array.from({ length: 13 }, (_, i) => casco(i / 6 - 1, 0).map((v, j) => (j === 2 ? s * (v + 0.035) : v))), 0.05, MIEL, { n: 6, tramos: 26 });
  // La roda de cada punta.
  for (const l of [-1, 1]) m.tubo([0, 0.3, 0.6, 0.85, 1].map((v) => { const [x, y] = casco(l, v); return [x + l * 0.02, y, 0]; }), 0.08, [ROBLE, NOGAL], { n: 8, tramos: 10 });
  // El salvavidas, con sus cuatro franjas y su soga.
  m.en({ y: 4.36, z: 0.6, rx: -0.16 }, () => {
    for (let i = 0; i < 8; i++) m.pon(new T.TorusGeometry(0.31, 0.105, 9, 7, PI / 4), i % 2 ? CREMA : '#e0553f', { rz: (i * PI) / 4 + PI / 8, de: 'lona' });
    m.es('soga', () => { for (let i = 0; i < 4; i++) { const a = (i * PI) / 2 + PI / 4; m.tubo([-0.62, 0, 0.62].map((d) => [cos(a + d) * (0.43 + 0.03 * cos(d * 2)), sin(a + d) * (0.43 + 0.03 * cos(d * 2)), 0.03]), 0.024, SOGA, { n: 5, tramos: 6 }); } });
  });
}
/** Tres tablas a lo largo, con los bordes desiguales. */
const tablas = (m, x, y, w, h, z) => { for (let i = 0; i < 3; i++) m.bloque(w - (i === 1 ? 0 : 0.07), h / 3 - 0.015, z, TABLA[i % 2], { x, y: y + h / 2 - (h / 3) * (i + 0.5), r: 0.055 }); };
/** Los clavos de latón de una orilla. */
const clavos = (m, x, y, h, zs) => { for (const q of [-0.32, 0.32]) for (const z of zs) m.esfera(0.055, LATON, { x, y: y + q * h, z, sz: 0.5, n: 7, m: 4 }); };
export function fija(m, [x, w, y, h]) {
  tablas(m, x, y, w, h, 0.26);
  for (const s of [-1, 1]) { m.bloque(0.16, h + 0.02, 0.3, CANTO, { x: x + s * (w / 2 - 0.16), y, r: 0.05 }); clavos(m, x + s * (w / 2 - 0.16), y, h, [0.155]); }
}
export function gira(m, w, h) {
  tablas(m, 0, 0, w, h, 0.22);
  for (const s of [-1, 1]) { m.bloque(0.18, h + 0.02, 0.27, CANTO, { x: s * (w / 2 - 0.26), r: 0.05 }); clavos(m, s * (w / 2 - 0.26), 0, h, [-0.14, 0.14]); }
}
