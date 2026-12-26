// (659) Una torre del teleférico en el reino: un pilar de piedra que se angosta, y encima un caballete de madera con la cruz y sus poleas. Los cables, las cabinas y su viaje no cambian.
// Toma el lugar de ../torre-cable.js.
import * as T from 'three';
import { caraBola, piedra, tallada } from './canteria.js';
import { mezcla, semilla } from './util.js';

export const FIERRO = '#2b3440', LADO = 1.62, ABIERTO = 1.42;
const { PI, max, min, round, floor } = Math, TONO = ['#d9ceb4', '#c6b999', '#e6dcc4', '#b9ad92'], MAD = '#7a5236', MAD2 = '#94663f';
export function torre(m, y) {
  // Por donde pasan las cabinas (de 4 m bajo el cable para arriba) quedan 0.75 m a cada lado: hasta ahí llega la piedra, y de ahí sube la madera.
  const alto = y - 3.6, n = max(3, round((alto + 0.7) / 0.56)), al = (alto + 0.7) / n, az = semilla(round(y * 10)), W = (q) => mezcla(1.12, 0.72, min(1, (q + 0.7) / (alto + 0.7)));
  m.pon(piedra(3, 0.7, 3, 0.1), '#a89d83', { y: -0.42 }).pon(piedra(2.66, 0.34, 2.66, 0.07), TONO[1], { y: 0.06 });
  for (let f = 0; f < n; f++) {
    const q = -0.7 + (f + 0.5) * al, w = W(q), corte = 0.5 + (az() - 0.5) * 0.24, gira = f % 2;
    if (q < 0.1) continue;
    for (const k of [0, 1]) { const largo = 2 * w * (k ? 1 - corte : corte), u = k ? w - largo / 2 : -w + largo / 2; m.pon(piedra(gira ? 2 * w : largo - 0.03, al - 0.025, gira ? largo - 0.03 : 2 * w, 0.05), f < 3 ? ['#a89d83', '#b3a88e'][k] : TONO[floor(az() * 4)], { x: gira ? 0 : u, y: q, z: gira ? u : 0 }); }
  }
  // Una saetera por cara y la cornisa.
  for (let i = 0; i < 4; i++) m.en({ ry: (i * PI) / 2 }, () => m.caja(0.2, 0.8, 0.05, '#4a4438', { y: alto * 0.62, z: W(alto * 0.62) + 0.0 }).caja(0.34, 0.12, 0.08, TONO[2], { y: alto * 0.62 - 0.46, z: W(alto * 0.62) + 0.02 }));
  m.pon(piedra(1.62, 0.26, 1.62, 0.06, true), TONO[2], { y: alto + 0.08 });
  // El caballete: cuatro pies que se juntan, dos riostras por lado y la viga con sus tornapuntas.
  const y0 = alto + 0.2;
  for (const s of [-1, 1]) for (const z of [-1, 1]) m.tubo([[s * 0.56, y0, z * 0.56], [s * 0.26, y + 0.5, z * 0.24]], 0.11, MAD, { n: 5, tramos: 1 });
  for (const t of [0.34, 0.7]) { const w = mezcla(0.56, 0.26, t), h = mezcla(y0, y + 0.5, t); for (const s of [-1, 1]) m.bloque(w * 2 + 0.2, 0.12, 0.1, MAD2, { y: h, z: s * w, r: 0.02 }).bloque(0.1, 0.12, w * 2 + 0.2, MAD2, { x: s * w, y: h, r: 0.02 }); }
  for (const s of [-1, 1]) m.tubo([[-0.5, y0 + 0.2, s * 0.52], [0.36, mezcla(y0, y + 0.5, 0.66), s * 0.36]], 0.055, MAD2, { n: 4, tramos: 1 });
  m.bloque(LADO * 2 * ABIERTO + 0.9, 0.32, 0.42, MAD, { y: y + 0.62, r: 0.06 });
  for (const s of [-1, 1]) m.tubo([[s * 0.3, y - 0.32, 0], [s * 0.98, y + 0.5, 0]], 0.08, MAD2, { n: 5, tramos: 1 }).bloque(0.12, 0.4, 0.5, '#e2ad45', { x: s * (LADO * ABIERTO + 0.4), y: y + 0.62, r: 0.03 });
  // El techito de pizarra y su bola.
  m.pon(tallada(new T.ConeGeometry(0.86, 0.95, 4, 1).rotateY(PI / 4)), ['#27408a', '#3f5fae'], { y: y + 1.26 }).esfera(0.12, '#e2ad45', { y: y + 1.8, n: 8 });
  for (const s of [-1, 1]) {
    m.bloque(0.12, 0.5, 0.12, FIERRO, { x: s * (LADO * ABIERTO + 0.24), y: y + 0.32, r: 0.03 });
    for (const z of [-0.3, 0.3]) m.cil(0.17, 0.17, 0.12, FIERRO, { x: s * (LADO * ABIERTO + 0.12), y: y - 0.02, z, rz: PI / 2, n: 16 });
    m.bloque(0.08, 0.1, 0.8, '#4b5563', { x: s * (LADO * ABIERTO + 0.2), y: y + 0.06, r: 0.02 });
  }
  // Hiedra al pie.
  for (let i = 0; i < 16; i++) { const t = i / 16, q = 0.2 + t * alto * 0.55, k = mezcla(0.32, 0.14, t); m.pon(caraBola(k, i % 5), i % 3 ? ['#2f6b37', '#6fae4c'] : ['#3c7d3c', '#93c860'], { x: -W(q) + 0.3 + (az() - 0.5) * 0.7 * (1 - t), y: q, z: W(q) + 0.02, sz: 0.42 }); }
}
