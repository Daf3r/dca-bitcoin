// (685) La piel del letrero de la tele en el mundo remendado: hecho con lo que sobró de los otros mapas. Medio poste es de sillares y el otro medio de madera, amarrados con
// cuerda; el tejadillo junta un pedazo de cada techo, y las tablas y la pizarra van cosidas con hilo y remachadas. Qué es cada cosa, en ../piel-letrero.js.
const { PI, sin } = Math, FIERRO = '#33404a', LATON = '#e9b95a', HILO = '#ffe2a6', CUERDA = '#d8b37a', PIEDRA = ['#9aa0a8', '#858c96', '#abb0b6', '#777f8a'], MADERA = ['#7a4b2f', '#6a4128'], PIZARRA = ['#3f4763', '#394059'];

export const TONO = { pata: MADERA[1], fierro: FIERRO, oro: LATON, farol: FIERRO, pasto: ['#5fa84e', '#4f9a6c', '#8fc25a'], flor: '#b79cff', cifra: '#fff3dc', palabra: '#efe3cf' };
export const LACRE = { borde: '#6d5abb', sello: '#2a8a60', sello2: '#41ad7d', cinta: '#fff0cc' };
export const HONDO = { fija: 0.16, gira: 0.14 };

/** Una puntada en cruz, y una fila de puntadas derechas de un lado a otro de la junta. */
const cruz = (m, x, y, z, r) => { for (const s of [-1, 1]) m.bloque(r * 2, 0.055, 0.05, HILO, { x, y, z, rz: s * 0.72, r: 0.02 }); };
const remache = (m, x, y, z, r = 0.075) => m.esfera(r, LATON, { x, y, z, sz: 0.55, n: 8, m: 4 });

/** El brazo de la carta: media vara de madera y media de pizarra, cosidas. */
export function brazo(m, x0, x1, y) {
  const c = x0 + (x1 - x0) * 0.62;
  m.bloque(c - x0, 0.26, 0.25, '#8d5a37', { x: (x0 + c) / 2, y, z: 0.115, r: 0.05 }).bloque(x1 - c, 0.28, 0.27, PIZARRA[0], { x: (c + x1) / 2, y, z: 0.115, r: 0.05 });
  cruz(m, c, y, 0.26, 0.12);
  remache(m, x0 + 0.12, y, 0.235, 0.06);
}
export function poste(m, x) {
  const s = x > 0 ? 1 : -1, abajo = s < 0; // el de la izquierda, piedra abajo y madera arriba; el otro, al revés
  const Y = abajo ? [0.2, 2.35] : [2.55, 4.3], n = abajo ? 4 : 3;
  for (let i = 0; i < n; i++) m.bloque(0.62 + (i % 2) * 0.05, 0.57, 0.62 + (i % 2) * 0.05, PIEDRA[(i * 3 + (abajo ? 0 : 1)) % 4], { x, y: Y[0] + 0.05 + i * 0.6, r: 0.06 });
  m.bloque(0.5, abajo ? 2.1 : 2.6, 0.5, MADERA[0], { x, y: abajo ? 3.3 : 1.05, r: 0.08 });
  if (!abajo) m.bloque(0.66, 0.5, 0.66, MADERA[1], { x, y: 0.08, r: 0.1 }).caja(0.56, 0.1, 0.56, FIERRO, { x, y: 0.42 });
  else m.bloque(0.88, 0.28, 0.88, PIEDRA[3], { x, y: 0.02, r: 0.07 }).caja(0.56, 0.1, 0.56, FIERRO, { x, y: 4.02 });
  // La cuerda que los junta: cinco vueltas y su nudo.
  for (let i = 0; i < 5; i++) m.bloque(0.7, 0.085, 0.7, CUERDA, { x, y: 2.16 + i * 0.1, ry: 0.03 * sin(i * 2), r: 0.04 });
  m.esfera(0.12, CUERDA, { x: x + s * 0.08, y: 2.36, z: 0.39, n: 8, m: 5 });
  for (const q of [-1, 1]) m.cil(0.03, 0.045, 0.34, CUERDA, { x: x + s * 0.08 + q * 0.09, y: 2.17, z: 0.42, rz: q * 0.35, n: 6 });
}

/** (697) La punta de un poste solo; con `solo`, la tapa de madera donde asienta su farolito, amarrada como lo demás. */
export function cabeza(m, solo) {
  if (solo) m.bloque(0.76, 0.3, 0.76, MADERA[1], { x: 0.001, y: 4.2, r: 0.06 }).bloque(0.8, 0.08, 0.8, CUERDA, { x: 0.001, y: 4.2, r: 0.03 });
  return 4.35;
}
/** Un pedazo de cada techo: teja, pizarra, lámina, hoja y nieve. */
export function remate(m, P) {
  const T = [['#2a7a58', '#338a66'], ['#4a5688', '#3d4874'], ['#d9a441', '#c8913a'], ['#6d5abb', '#5b4aa8'], ['#c9684a', '#b85a3e']], n = 30, w = (2 * P + 1) / n, X = (i) => (i - (n - 1) / 2) * w;
  m.bloque(2 * P + 0.8, 0.14, 0.3, MADERA[1], { y: 4.2, r: 0.04 });
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) m.caja(w * 0.95, 0.1, 0.5, T[Math.floor(i / 6)][(i + (s > 0 ? 1 : 0)) % 2], { x: X(i), y: 4.42, z: s * 0.2, rx: s * 0.52 });
  m.cil(0.09, 0.09, 2 * P + 1.04, CUERDA, { y: 4.57, rz: PI / 2, n: 10 });
  // Donde se juntan dos, tres puntadas por delante.
  for (let k = 1; k < 5; k++) for (const q of [0, 1, 2]) m.bloque(0.34, 0.06, 0.05, HILO, { x: X(k * 6 - 0.5), y: 4.5 - q * 0.12, z: 0.2 + q * 0.17, rx: 0.52, r: 0.02 });
}

const tablas = (m, x, y, w, h, z) => { for (let i = 0; i < 3; i++) m.bloque(w - (i === 1 ? 0 : 0.06), h / 3 - 0.015, z, MADERA[i % 2 ? 0 : 1], { x, y: y + h / 2 - (h / 3) * (i + 0.5), r: 0.05 }); };

/** Una de las dos de arriba: la de la izquierda, tablas; la otra, pizarra. Del lado de su poste, un canto del otro material, cosido en las esquinas: al centro van las cifras. */
export function fija(m, [x, w, y, h]) {
  const madera = x < 0, s = madera ? -1 : 1, z = 0.13;
  if (madera) tablas(m, x, y, w, h, 0.24);
  else m.bloque(w, h, 0.24, PIZARRA[0], { x, y, r: 0.07 }).bloque(w - 0.22, h - 0.22, 0.27, PIZARRA[1], { x, y, r: 0.05, de: 'tela' });
  m.bloque(0.3, h + 0.05, 0.3, madera ? PIZARRA[0] : MADERA[0], { x: x + s * (w / 2 - 0.13), y, r: 0.05 });
  for (const q of [-1, 1]) {
    cruz(m, x + s * (w / 2 - 0.3), y + q * (h / 2 - 0.17), z + 0.03, 0.11);
    remache(m, x + s * (w / 2 - 0.13), y + q * 0.22, z + 0.025, 0.065);
    remache(m, x - s * (w / 2 - 0.16), y + q * (h / 2 - 0.2), z + 0.01, 0.065);
  }
}

/** La que se da la vuelta: tablas al centro y una punta de pizarra a cada lado, cosidas por las dos caras. */
export function gira(m, w, h) {
  tablas(m, 0, 0, w - 0.9, h, 0.2);
  for (const s of [-1, 1]) {
    m.bloque(0.62, h + 0.02, 0.24, PIZARRA[0], { x: s * (w / 2 - 0.3), r: 0.07 });
    for (const z of [-1, 1]) {
      for (const q of [-0.35, 0, 0.35]) cruz(m, s * (w / 2 - 0.6), q * h, z * 0.125, 0.12);
      for (const q of [-0.34, 0.34]) remache(m, s * (w / 2 - 0.17), q * h, z * 0.125);
    }
  }
}
