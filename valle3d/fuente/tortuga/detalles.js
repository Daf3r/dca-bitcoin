// (835) Lo de los meses fríos, en la playa: no nieva nunca, así que el muñeco es de arena, con botones de concha, y las bolas que se tiran también. Lo demás es lo de ../detalles.js.
import { nevada as deNieve } from '../detalles.js';
import { U } from './materiales.js';
import { MAR, manta, valva } from './piezas-mar.js';
import { Modelo } from './util.js';

export * from '../detalles.js';
const { cos, PI, sin } = Math;
/** El muñeco de arena: tres montones que se afilan como un castillo, sombrero de palma, bufanda de alga y brazos de palo de mar. Mide lo mismo que el de nieve. */
function deArena() {
  const m = new Modelo(), A = '#ecd3a2', H = '#d2ae76', T1 = '#3c2f2a', AL = '#2f8a63', AL2 = '#1f6a4c';
  m.torno([[1.06, -0.62], [1.04, -0.2], [0.94, 0.04], [0.76, 0.2], [0, 0.3]], (_x, y) => (y > 0.1 ? A : H), { sz: 0.84, n: 26 }).esfera(0.78, (_x, y) => (y < -0.25 ? H : A), { y: 0.66, sy: 0.93, n: 26 }).esfera(0.55, A, { y: 1.66, sy: 0.95, n: 24 });
  // La cara: dos caracolitos oscuros, una conchita en punta por nariz y la sonrisa de piedritas.
  for (const l of [-1, 1]) m.esfera(0.07, T1, { x: 0.17 * l, y: 1.78, z: 0.5, n: 10 }).esfera(0.022, '#ffffff', { x: 0.17 * l + 0.02, y: 1.8, z: 0.562, n: 6 });
  m.torno([[0.085, 0], [0.075, 0.1], [0.082, 0.12], [0.055, 0.22], [0.06, 0.235], [0.03, 0.33], [0, 0.4]], (_x, y) => (Math.floor(y * 22) % 2 ? MAR.coral : '#ffd0b0'), { y: 1.66, z: 0.5, rx: PI / 2, n: 10 });
  for (let i = -2; i <= 2; i++) m.esfera(0.034, T1, { x: i * 0.09, y: 1.44 + i * i * 0.017, z: 0.52 - Math.abs(i) * 0.02, n: 8 });
  // Los botones: tres conchas abiertas.
  [[0.98, '#e8607a'], [0.68, '#1f9d95'], [0.4, '#f0793f']].forEach(([y, c], i) => m.en({ y: y - 0.08, z: 0.76 - (y - 0.66) ** 2 * 0.6, rx: (0.66 - y) * 0.9, s: 0.19, rz: (i - 1) * 0.12 }, () => valva(m, { rayos: 7, n: 2, filas: 4, onda: 0.06, C: [c, c, MAR.cal, c] })));
  // La bufanda de alga: una vuelta y dos cintas que ondean.
  m.tubo(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * PI * 2; return [cos(a) * 0.43, 1.2 + 0.03 * sin(a * 3), sin(a) * 0.36]; }), 0.1, AL, { n: 7, tramos: 30, cerrado: true });
  for (const [x, l, a, c] of [[0.2, 0.62, 0.16, AL], [0.36, 0.46, -0.1, AL2]]) m.pon(...manta(8, 4, (i, j) => { const v = i / 8, u = j / 4 - 0.5, w = 0.24 * (1 - 0.55 * v * v) + 0.03 * sin(v * 16); return [x + sin(a) * l * v + u * w, 1.18 - v * l, 0.5 + 0.12 * sin(v * 2.4) + 0.05 * cos(u * PI) + 0.03 * sin(v * 9 + u * 4), j === 2 ? AL2 : c]; }, true));
  // El sombrero de palma, un poco ladeado, con su cinta.
  m.en({ y: 2.02, rz: -0.12, rx: -0.06 }, () => { m.torno([[0.98, 0.02], [0.96, 0.06], [0.7, 0.05], [0.48, 0.08], [0.45, 0.34], [0.36, 0.44], [0, 0.42]], (x, _y, z) => (Math.floor(Math.hypot(x, z) * 16) % 2 ? '#d9a94f' : '#eccb82'), { n: 26 }).torno([[0.98, 0.02], [0.5, -0.03], [0, -0.03]].reverse(), '#b98638', { n: 26 }).torno([[0.488, 0.08], [0.5, 0.1], [0.485, 0.2], [0.47, 0.21]], MAR.coral, { n: 26 }); });
  // Los brazos: palo que trajo el mar.
  for (const [l, a] of [[-1, 0.62], [1, 0.42]]) { const x = 0.62 * l, y = 1.05, dx = 0.86 * l * cos(a), dy = 0.86 * sin(a); m.tubo([[x, y, 0.1], [x + dx * 0.5, y + dy * 0.42, 0.14], [x + dx, y + dy, 0.12]], (t) => 0.062 - 0.022 * t, '#a08a72', { n: 7 }).tubo([[x + dx * 0.68, y + dy * 0.62, 0.13], [x + dx * 0.98, y + dy * 0.52, 0.2]], 0.032, '#b7a48c', { n: 6 }); }
  return m.geometria();
}
export function nevada(alto, osos) {
  const G = deNieve(alto, osos), [, muneco, bola] = G.children;
  muneco.geometry.dispose(); muneco.geometry = deArena(); bola.material.color.set('#e2c48f');
  // Ni las repisas ni el coral se blanquean: en el mar no nieva.
  const { mueve } = G;
  G.mueve = (...a) => { mueve(...a); U.uNevada.value = 0; };
  return G;
}
