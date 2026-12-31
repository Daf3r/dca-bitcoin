// (680) La piel del letrero de la tele en el valle de siempre: postes de madera con zunchos, el tejadillo de las tejas del pueblo y tablas claveteadas. Un mapa nuevo
// escribe la suya con estas mismas funciones; las medidas se las da letrero-tele.js.
const { PI } = Math, FIERRO = '#2f3540', ORO = '#ffd27a', OSCURA = '#4c2e1e';

/** Los colores: los hierros, los clavos, el farol que cuelga, el pasto y las flores del pie; y las letras: la cifra y las palabras. */
export const TONO = { pata: OSCURA, fierro: FIERRO, oro: ORO, farol: FIERRO, pasto: ['#5fa84e', '#76b855', '#8fc25a'], flor: '#ff8fb0', cifra: '#fff3dc', palabra: '#f0dcb8' };
/** El sobre que cuelga el cartero: su orilla y el lacre. (683) */
export const LACRE = { borde: '#d9752f', sello: '#b3261e', sello2: '#d8463a', cinta: '#fff0cc' };
/** Cuánto sobresalen las letras de cada tabla. */
export const HONDO = { fija: 0.14, gira: 0.125 };
/** El brazo del que cuelga la carta: de `x0`, su punta, a `x1`, donde entra en el poste. Su frente queda en z 0.24. (683) */
export function brazo(m, x0, x1, y) {
  m.bloque(x1 - x0, 0.25, 0.25, '#8d5a37', { x: (x0 + x1) / 2, y, z: 0.115, r: 0.05 }).caja(0.1, 0.29, 0.29, FIERRO, { x: x0 + 0.12, y, z: 0.115 });
  m.bloque(0.7, 0.15, 0.15, OSCURA, { x: x1 - 0.2, y: y - 0.36, z: 0.05, rz: -0.8, r: 0.04 });
}
export function poste(m, x) {
  m.bloque(0.5, 4.5, 0.5, [OSCURA, '#7a4b2f'], { x, y: 2.05, r: 0.08 }).bloque(0.66, 0.5, 0.66, '#5b3621', { x, y: 0.08, r: 0.1 });
  for (const y of [0.42, 2.24, 4.02]) m.caja(0.56, 0.1, 0.56, FIERRO, { x, y });
}
/** (697) La punta de un poste solo, el del prado; con `solo`, la tapa donde asienta su farolito. Devuelve a qué altura. */
export function cabeza(m, solo) {
  if (solo) m.bloque(0.7, 0.2, 0.7, '#5b3621', { x: 0.001, y: 4.32, r: 0.05 });
  return 4.42;
}
/** Lo que va arriba, de poste a poste; `P`, a cuánto queda cada uno del centro. */
export function remate(m, P) {
  const n = 29, w = (2 * P + 1) / n, C = ['#d4603a', '#c9532f', '#dd6f45', '#c24c2c'];
  m.bloque(2 * P + 0.8, 0.14, 0.3, '#5b3621', { y: 4.2, r: 0.04 });
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) m.caja(w * 0.95, 0.1, 0.5, C[(i * 7 + (s > 0 ? 1 : 3)) % 4], { x: (i - (n - 1) / 2) * w, y: 4.42, z: s * 0.2, rx: s * 0.52 });
  m.cil(0.09, 0.09, 2 * P + 1.04, '#b9472a', { y: 4.57, rz: PI / 2, n: 10 });
}
/** Tres tablas a lo largo, con los bordes desiguales. */
const tablas = (m, x, y, w, h, z, C) => { for (let i = 0; i < 3; i++) m.bloque(w - (i === 1 ? 0 : 0.06), h / 3 - 0.015, z, C[i % 2], { x, y: y + h / 2 - (h / 3) * (i + 0.5), r: 0.05 }); };
/** Una de las dos de arriba: [centro, ancho, altura, alto]. */
export function fija(m, [x, w, y, h]) {
  tablas(m, x, y, w, h, 0.24, ['#6a4128', '#5f3923']);
  for (const s of [-1, 1]) for (const q of [-0.32, 0.32]) m.esfera(0.05, ORO, { x: x + s * (w / 2 - 0.16), y: y + q * h, z: 0.13, sz: 0.5, n: 6, m: 3 });
}
/** La que se da la vuelta: igual por las dos caras. */
export function gira(m, w, h) {
  tablas(m, 0, 0, w, h, 0.2, ['#744a2d', '#67402a']);
  for (const s of [-1, 1]) {
    m.bloque(0.16, h + 0.02, 0.26, OSCURA, { x: s * (w / 2 - 0.26), r: 0.04 });
    for (const y of [-0.32, 0, 0.32]) for (const z of [-0.14, 0.14]) m.esfera(0.045, ORO, { x: s * (w / 2 - 0.26), y: y * h, z, sz: 0.5, n: 6, m: 3 });
  }
}
