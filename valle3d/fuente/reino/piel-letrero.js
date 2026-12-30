// (680) La piel del letrero de la tele en el reino: postes de sillares con sus almenas, tablas azules en marco de piedra y, abajo, un pendón entre dos varas. Qué es cada cosa,
// en ../piel-letrero.js.
const { PI } = Math, ORO = '#e2ad45', PIEDRA = ['#d9ceb4', '#c6b999', '#e6dcc4', '#b3a88e'];

export const TONO = { pata: PIEDRA[3], fierro: '#2f3540', oro: ORO, farol: '#8a6a2c', pasto: ['#5f9a58', '#76b06a', '#4f8a55'], flor: '#8f7fd6', cifra: '#fff3dc', palabra: '#dfe6ff' };
export const LACRE = { borde: '#35539f', sello: '#b3261e', sello2: '#d8463a', cinta: '#fff0cc' };
export const HONDO = { fija: 0.19, gira: 0.125 };
/** Una vara como las del pendón, con su bola de oro en la punta. */
export function brazo(m, x0, x1, y) {
  m.cil(0.125, 0.125, x1 - x0, '#7a5636', { x: (x0 + x1) / 2, y, z: 0.115, rz: PI / 2, n: 12 }).esfera(0.19, ORO, { x: x0, y, z: 0.115, n: 12 }).cil(0.16, 0.16, 0.12, ORO, { x: x1 - 0.12, y, z: 0.115, rz: PI / 2, n: 12 });
}
export function poste(m, x) {
  for (let i = 0; i < 7; i++) m.bloque(0.62 + (i % 2) * 0.05, 0.58, 0.62 + (i % 2) * 0.05, PIEDRA[(i * 3 + (x > 0 ? 1 : 0)) % 4], { x, y: 0.2 + i * 0.6, r: 0.06 });
  m.bloque(0.86, 0.18, 0.86, PIEDRA[2], { x, y: 4.3, r: 0.05 }).bloque(0.9, 0.3, 0.9, PIEDRA[1], { x, y: 0.02, r: 0.07 });
  for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.bloque(0.26, 0.24, 0.26, PIEDRA[0], { x: x + a * 0.29, y: 4.48, z: c * 0.29, r: 0.04 });
}
/** (697) La punta de un poste solo: la piedra que une la columna con sus almenas y, con `solo`, la que levanta el farolito entre ellas. */
export function cabeza(m, solo) {
  m.bloque(0.66, 0.26, 0.66, PIEDRA[3], { x: 0.001, y: 4.14, r: 0.05 });
  if (solo) m.bloque(0.5, 0.2, 0.5, PIEDRA[2], { x: 0.001, y: 4.46, r: 0.05 });
  return 4.55;
}
export const remate = (m, P) => m.bloque(2 * P - 0.5, 0.2, 0.44, PIEDRA[1], { y: 4.22, r: 0.05 });
export function fija(m, [x, w, y, h]) {
  m.bloque(w, h, 0.3, '#d3c8ac', { x, y, r: 0.09 }).bloque(w - 0.24, h - 0.24, 0.34, '#2c4180', { x, y, r: 0.05, de: 'madera' });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.esfera(0.06, ORO, { x: x + a * (w / 2 - 0.12), y: y + b * (h / 2 - 0.12), z: 0.15, sz: 0.6, n: 8 });
}
/** El pendón: paño azul con su cenefa de oro. */
export function gira(m, w, h) {
  m.bloque(w, h - 0.2, 0.09, '#35539f', { r: 0.03, de: 'tela' });
  for (const s of [-1, 1]) {
    m.bloque(w - 0.1, 0.09, 0.12, ORO, { y: s * (h / 2 - 0.22), r: 0.02 }).cil(0.075, 0.075, w + 0.16, '#7a5636', { y: s * (h / 2 - 0.06), rz: PI / 2, n: 10 });
    for (const q of [-1, 1]) m.esfera(0.12, ORO, { x: q * (w / 2 + 0.08), y: s * (h / 2 - 0.06), n: 10 });
    m.bloque(0.09, h - 0.34, 0.12, ORO, { x: s * (w / 2 - 0.14), r: 0.02 });
  }
}
