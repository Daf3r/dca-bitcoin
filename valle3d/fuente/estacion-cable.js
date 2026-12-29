// (659) Las estaciones del teleférico y el pórtico de su entrada, aparte de su viaje (teleferico.js), que no cambia: cada mapa las levanta de lo suyo. Aquí, de tablas.
import * as T from 'three';
import { FIERRO, LADO } from './torre-cable.js';
import { mezcla } from './util.js';

/** Cuánto cuelga una cabina de su cable. */
export const CAE = 3.9;
const MAD = '#a9683a', MADO = '#6e4026', TEJA = '#1d7f80', CREMA = '#fff4de';
/** Una estación, con la salida de las cabinas hacia -z. `suelo(x, z)` da la altura del terreno bajo ella, desde su piso. */
export function estacion(m, v, suelo, piedra) {
  const W = 6.4, z0 = -3.5, z1 = 2.7, zm = (z0 + z1) / 2, L = z1 - z0;
  if (piedra) {
    const y0 = Math.min(suelo(-W / 2, z1), suelo(W / 2, z1), suelo(0, z1)) - 0.4;
    m.bloque(W, -y0 - 0.2, L, ['#8f9ea2', '#b9c0b8'], { y: (y0 - 0.2) / 2, z: zm, r: 0.12 });
    // Sillares sueltos en la cara de enfrente.
    for (let i = 0; i < 19; i++) {
      const fila = i < 5 ? 0 : i < 9 ? 1 : i < 14 ? 2 : 3, y = -0.62 - fila * 0.62;
      if (y > y0 + 0.4) m.bloque(0.72 + (i % 3) * 0.16, 0.34, 0.08, i % 2 ? '#a5b0b0' : '#c9ccc0', { x: -2.6 + (i - [0, 5, 9, 14][fila]) * 1.3 + (fila % 2 ? 0.5 : 0), y, z: z1 + 0.02, r: 0.03 });
    }
  } else for (const x of [-W / 2 + 0.3, 0, W / 2 - 0.3]) for (const z of [z0 + 0.3, zm, z1 - 0.3]) {
    const y = Math.min(suelo(x, z) - 0.5, -0.3);
    m.bloque(0.34, -y, 0.34, MADO, { x, y: y / 2, z, r: 0.05 });
  }
  if (!piedra) for (const z of [z0 + 0.3]) for (const s of [-1, 1]) {
    // Las crucetas de los pilotes, solo donde hay altura.
    const h = -suelo(s * 1.45, z);
    if (h > 0.9) for (const g of [-1, 1]) m.bloque(Math.hypot(2.9, h * 0.8), 0.16, 0.14, MADO, { x: s * 1.45, y: -h * 0.5, z: z - 0.1, rz: g * Math.atan2(h * 0.8, 2.9), r: 0.03 });
  }
  // El andén, de tablas, con su canto.
  m.bloque(W + 0.3, 0.2, L + 0.3, MADO, { y: -0.12, z: zm, r: 0.05 });
  for (let i = 0; i < 12; i++) m.bloque(W + 0.1, 0.08, L / 12 - 0.04, i % 2 ? '#c98f56' : '#d5a068', { y: 0.02, z: z0 + (i + 0.5) * (L / 12), r: 0.02 });
  // Barandas a los lados; por enfrente queda libre el paso de las cabinas.
  const baranda = (a, b) => {
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.1));
    for (let i = 0; i <= n; i++) m.bloque(0.13, 0.95, 0.13, MAD, { x: mezcla(a[0], b[0], i / n), y: 0.48, z: mezcla(a[1], b[1], i / n), r: 0.03 });
    for (const y of [0.52, 0.94]) m.bloque(Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.1, 0.09, 0.12, MAD, { x: (a[0] + b[0]) / 2, y, z: (a[1] + b[1]) / 2, ry: Math.atan2(a[1] - b[1], b[0] - a[0]), r: 0.03 });
  };
  for (const s of [-1, 1]) baranda([s * (W / 2 - 0.1), z0 + 0.1], [s * (W / 2 - 0.1), z1 - 0.1]);
  // El techo a dos aguas sobre la polea.
  const H = CAE + 1.35, tz = 0.95, tl = 4.1;
  for (const s of [-1, 1]) for (const z of [-0.75, 2.5]) m.bloque(0.32, H + 0.2, 0.32, MAD, { x: s * 2.95, y: (H + 0.2) / 2, z, r: 0.05 }).bloque(0.5, 0.26, 0.5, MADO, { x: s * 2.95, y: 0.16, z, r: 0.05 });
  for (const z of [-0.75, 2.5]) {
    m.bloque(6.5, 0.3, 0.26, MADO, { y: H, z, r: 0.05 });
    for (const s of [-1, 1]) m.bloque(1.1, 0.18, 0.18, MADO, { x: s * 2.55, y: H - 0.5, z, rz: -s * 0.8, r: 0.03 });
    // El frontón, de tablas claras, con su montaña.
    const f = new T.Shape().moveTo(-3.1, 0).lineTo(3.1, 0).lineTo(0, 1.72).lineTo(-3.1, 0);
    m.placa(f, 0.12, '#f4dfb6', { y: H + 0.12, z: z - 0.06 });
  }
  for (const k of [-1, 1]) {
    const z = k > 0 ? 2.6 : -0.86, a = new T.Shape().moveTo(-1.02, 0).lineTo(-0.3, 0.98).lineTo(0.06, 0.52).lineTo(0.36, 0.82).lineTo(1.02, 0).lineTo(-1.02, 0), b = new T.Shape().moveTo(-0.53, 0.66).lineTo(-0.3, 0.98).lineTo(-0.06, 0.67).lineTo(-0.22, 0.74).lineTo(-0.34, 0.6).lineTo(-0.53, 0.66);
    m.placa(a, 0.05, TEJA, { y: H + 0.24, z: z - (k > 0 ? 0 : 0.05) }).placa(b, 0.03, CREMA, { y: H + 0.24, z: z + (k > 0 ? 0.05 : -0.08) });
  }
  const falda = Math.hypot(3.7, 2.05), incl = Math.atan2(2.05, 3.7);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    // Cinco hiladas que se montan, como las tejas de la torre.
    const q = (i + 0.5) / 5;
    m.bloque(falda / 5 + 0.14, 0.15, tl + 0.5, i % 2 ? '#1a7274' : '#23908f', { x: s * (3.75 - 3.7 * q), y: H + 0.02 + 2.05 * q, z: tz - 0.08, rz: -s * incl, r: 0.04, de: 'tejuela' });
  }
  m.bloque(0.42, 0.24, tl + 0.7, '#125a5e', { y: H + 2.12, z: tz - 0.08, r: 0.08 });
  // La polea, con sus rayos, y el eje que baja del techo.
  m.pon(new T.TorusGeometry(LADO, 0.13, 8, 40), FIERRO, { y: CAE + 0.1, z: 0.8, rx: Math.PI / 2 });
  for (let i = 0; i < 4; i++) m.bloque(LADO * 2, 0.1, 0.14, '#4b6472', { y: CAE + 0.1, z: 0.8, ry: (i * Math.PI) / 4, r: 0.03 });
  m.cil(0.24, 0.24, 1.6, '#e0a23c', { y: CAE + 0.6, z: 0.8, n: 14 });
  // Un farol colgado de la viga.
  m.cil(0.02, 0.02, 0.5, FIERRO, { x: 2.1, y: H - 0.36, z: 2.62, n: 6 }).cil(0.2, 0.07, 0.16, FIERRO, { x: 2.1, y: H - 0.62, z: 2.62, n: 12 });
  v.esfera(0.17, '#fff3d0', { x: 2.1, y: H - 0.8, z: 2.62, n: 12 });
  return [2.1, H - 0.8, 2.62];
}
/** Un pórtico: dos postes por fuera de las cabinas, la viga y sus poleas. `y`, la altura del cable; `pies`, la del suelo en cada poste. */
export function portico(m, y, pies) {
  const C = '#c9553a', L = 3.62;
  [-1, 1].forEach((s, i) => {
    const alto = y + 0.95 - pies[i];
    m.bloque(0.26, alto + 0.6, 0.26, C, { x: s * L, y: pies[i] + (alto - 0.6) / 2, r: 0.05 }).bloque(0.62, 0.5, 0.62, '#aab3ae', { x: s * L, y: pies[i] + 0.02, r: 0.08 });
    m.bloque(1.25, 0.15, 0.16, C, { x: s * (L - 0.5), y: y + 0.38, rz: -s * 0.8, r: 0.03 });
    m.bloque(0.12, 0.72, 0.12, FIERRO, { x: s * (LADO + 0.24), y: y + 0.42, r: 0.03 });
    for (const z of [-0.3, 0.3]) m.cil(0.17, 0.17, 0.12, FIERRO, { x: s * (LADO + 0.12), y: y - 0.02, z, rz: Math.PI / 2, n: 16 });
    m.bloque(0.08, 0.1, 0.8, '#4b6472', { x: s * (LADO + 0.2), y: y + 0.06, r: 0.02 });
  });
  m.bloque(L * 2 + 0.5, 0.28, 0.32, C, { y: y + 0.86, r: 0.06 });
}
