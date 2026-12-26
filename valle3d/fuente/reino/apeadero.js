// (659) La playa del reino: un desembarcadero de piedra con su pabellón de lona a rayas, un estandarte, un muellecito donde rompe la ola y, al fondo, sobre tierra con hierba, los cipreses.
// La hamaca cuelga de dos postes en el mismo sitio. Toma el lugar de ../apeadero.js.
import * as T from 'three';
import { ORO, SILLAR, sillar } from './pizarra.js';
import { caraBola, tallada } from './canteria.js';
import { palmera } from './flora.js';
import { fbm, mezcla, paso, ruido, tinta } from './util.js';

const { sin, cos, PI, floor, abs } = Math, ANIL = '#2c4796', VINO = '#8a2f45', CREMA = '#f6ead0', MAD = '#7a5236';
export const LANCHA = ['#8a2f45', '#fff1d8', '#2c4796', '#2c4796'], COCOS = [];
const PASTO = tinta('#6f9a4e'), PASTO2 = tinta('#87ad58'), TERRON = tinta('#8a7350');
/** Detrás del riel la arena se acaba: primero tierra y luego hierba. */
export function tierra(c, x, z, y, aVia) {
  const d = aVia(x, z), atras = z < -47 - 9 * paso(-46, -60, x) - 2 * paso(-60, -76, x) ? paso(1.6, 4.6, d + (fbm(x * 0.3, z * 0.3, 2) - 0.5) * 3) * paso(0.25, 0.8, y + (ruido(x * 0.7, z * 0.7) - 0.5) * 0.4) : 0;
  if (atras > 0) c.lerp(TERRON, atras).lerp(ruido(x * 0.4, z * 0.4) > 0.5 ? PASTO : PASTO2, paso(0.45, 1, atras));
}
/** Los cipreses: [x, z, talla], en dos grupos y uno suelto, siempre del otro lado del riel. */
const CIPRESES = [[-73.6, -63.4, 7.6], [-70.4, -62.2, 9.6], [-68.2, -64.6, 8.2], [-65.6, -61.8, 6.4], [-55.4, -62.6, 9.9], [-52.6, -60.4, 8], [-50.2, -62, 6.6], [-79.4, -62.2, 6.2], [-44.8, -58, 8.6]];
export function arboleda(h, _HAMACA, az, arena) { for (const [x, z, s] of CIPRESES) palmera(h, x, z, s, 0, 0, az, arena); }

/** Una lona a dos aguas y a rayas, con su caída y sus ondas. Mide `w` × `d`; va de `y0` a `y1`. */
function lona(m, w, d, y0, y1) {
  const N = 12, pos = [], col = [], a = tinta(ANIL), b = tinta(CREMA), V = (x, y, z) => [x, y, z], cara = (p, q, r, s, c) => { for (const t of [p, q, r, p, r, s]) { pos.push(...t); c.toArray(col, col.length); } };
  // Cada paño baja del caballete con panza; los de las puntas cierran como una tienda.
  const T1 = w * 0.3, sube = (k) => mezcla(y0, y1, k ** 1.45);
  for (const l of [-1, 1]) for (let i = 0; i < N; i++) {
    const x0 = (i / N - 0.5) * w, x1 = ((i + 1) / N - 0.5) * w, c = i % 2 ? b : a, arriba = (x) => Math.max(-T1, Math.min(T1, x * 0.62));
    for (let k = 0; k < 4; k++) { const u = k / 4, v = (k + 1) / 4, P = (x, q) => V(mezcla(x, arriba(x), q), sube(q), l * mezcla(d / 2, 0, q)); const q = [P(x0, u), P(x1, u), P(x1, v), P(x0, v)]; if (l > 0) cara(...q, c); else cara(q[1], q[0], q[3], q[2], c); }
    // La caída, en picos.
    const y = y0 - 0.42, m1 = (x0 + x1) / 2, z = l * (d / 2 + 0.01), q = [V(x0, y, z), V(m1, y - 0.2, z), V(x1, y, z)];
    for (const t of l > 0 ? [q[0], q[2], V(x1, y0, z), q[0], V(x1, y0, z), V(x0, y0, z), q[0], q[1], q[2]] : [q[2], q[0], V(x1, y0, z), V(x1, y0, z), q[0], V(x0, y0, z), q[1], q[0], q[2]]) { pos.push(...t); (i % 2 ? b : a).toArray(col, col.length); }
  }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const z0 = (i / 6 - 0.5) * d, z1 = ((i + 1) / 6 - 0.5) * d, c = i % 2 ? b : a, x = (s * w) / 2, P = (z, q) => V(mezcla(x, s * T1, q), sube(q), mezcla(z, 0, q));
    for (let k = 0; k < 4; k++) { const u = k / 4, v = (k + 1) / 4, q = [P(z0, u), P(z1, u), P(z1, v), P(z0, v)]; if (s < 0) cara(...q, c); else cara(q[1], q[0], q[3], q[2], c); }
    const y = y0 - 0.42, q = [V(x, y, z0), V(x, y - 0.2, (z0 + z1) / 2), V(x, y, z1)];
    for (const t of s < 0 ? [q[0], q[2], V(x, y0, z1), q[0], V(x, y0, z1), V(x, y0, z0), q[0], q[1], q[2]] : [q[2], q[0], V(x, y0, z1), V(x, y0, z1), q[0], V(x, y0, z0), q[1], q[0], q[2]]) { pos.push(...t); c.toArray(col, col.length); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  m.pon(g, new Float32Array(col));
}
/** Un poste con su basa de piedra y su bola. */
const poste = (m, x, y, z, h, o = {}) => m.en({ x, y, z, ...o }, () => { sillar(m, 0.62, 0.5, 0.62, SILLAR[1], { y: 0.12, r: 0.06 }); m.cil(0.1, 0.13, h, MAD, { y: h / 2, n: 8 }).cil(0.15, 0.15, 0.1, ORO, { y: h * 0.985, n: 8 }).esfera(0.16, ORO, { y: h + 0.12, n: 9 }); });

export function obraDelApeadero(m, v, az, { ANDEN, HAMACA, arena, orillaEn }) {
  m.en({ x: ANDEN.x, z: ANDEN.z, ry: ANDEN.ry }, () => {
    const y = ANDEN.y, L = 13.9, D = 2.1, tono = () => SILLAR[floor(az() * 3.4)];
    // El andén: muro de sillares, cornisa y losas.
    m.caja(L - 0.3, 2.2, D - 0.3, '#8f866e', { y: y - 1.25 });
    for (let f = 0; f < 3; f++) {
      const n = 11, w = L / n, q = y - 0.42 - f * 0.52;
      for (const l of [-1, 1]) for (let i = 0; i < n; i++) sillar(m, w - 0.04, 0.49, 0.22, f === 2 ? SILLAR[3] : tono(), { x: (i + 0.5 - n / 2) * w + (f % 2 ? 0.3 : 0) * (i < n - 1 ? 1 : 0), y: q, z: l * (D / 2 - 0.08), r: 0.04 });
      for (const l of [-1, 1]) sillar(m, 0.24, 0.49, D, tono(), { x: l * (L / 2 - 0.1), y: q, r: 0.04 });
    }
    for (let i = 0; i < 12; i++) sillar(m, L / 12 - 0.03, 0.2, D + 0.24, ['#d8ccb0', '#cdbf9f', '#e2d8c0'][floor(az() * 3)], { x: (i - 5.5) * (L / 12), y: y - 0.1, r: 0.035 });
    // Tres gradas hacia la arena, delante del pabellón.
    for (let i = 0; i < 3; i++) sillar(m, 2.6 + i * 0.35, 0.5, 0.5, SILLAR[i % 3], { x: 0.35, y: y - 0.42 - i * 0.27, z: D / 2 + 0.3 + i * 0.36, r: 0.05 });
    // El pabellón, donde estaba la ramada: la misma banca y el mismo farol.
    const X = -4.1, W = 4.8;
    for (const a of [-1, 1]) for (const l of [-1, 1]) m.cil(0.09, 0.11, 3.1, MAD, { x: X + a * (W / 2 - 0.35), y: y + 1.5, z: l * 0.86, n: 8 }).cil(0.17, 0.19, 0.16, ORO, { x: X + a * (W / 2 - 0.35), y: y + 0.08, z: l * 0.86, n: 8 });
    m.en({ x: X }, () => { lona(m, W + 0.7, 2.9, y + 3.06, y + 4.62); m.cil(0.06, 0.06, W * 0.6 + 0.3, MAD, { y: y + 4.6, rz: PI / 2, n: 7 }); for (const s of [-1, 1]) { m.esfera(0.15, ORO, { x: s * (W * 0.33), y: y + 4.7, n: 9 }).cil(0.035, 0.035, 0.9, MAD, { x: s * W * 0.33, y: y + 5.1, n: 5 }).placa(new T.Shape([[0, 0], [0.85, 0.17], [0, 0.42]].map((q) => new T.Vector2(...q))), 0.03, s < 0 ? VINO : ORO, { x: s * W * 0.33 + 0.03, y: y + 5.1 }); } });
    m.bloque(3.2, 0.14, 0.62, '#94663f', { x: X, y: y + 0.72, z: -0.4, r: 0.04 }).bloque(3.2, 0.5, 0.1, '#a87748', { x: X, y: y + 1.24, z: -0.7, rx: -0.1, r: 0.04 });
    for (const a of [-1.3, 1.3]) sillar(m, 0.24, 0.66, 0.5, SILLAR[1], { x: X + a, y: y + 0.33, z: -0.4 });
    m.cil(0.02, 0.02, 0.5, '#22323f', { x: X, y: y + 3.6, z: 0.2, n: 5 }).cil(0.24, 0.06, 0.16, '#22323f', { x: X, y: y + 3.36, z: 0.2, n: 6 });
    v.en({ x: ANDEN.x, z: ANDEN.z, ry: ANDEN.ry }, () => v.cil(0.12, 0.17, 0.34, '#fff3d0', { x: X, y: y + 3.1, z: 0.2, n: 6 }));
    // El estandarte: el sol sobre la ola, bordado en un paño que cuelga de su travesaño.
    m.en({ x: 5.4, y, z: 0.5, ry: 0.2 }, () => {
      for (const a of [-1.12, 1.12]) poste(m, a, 0, 0, 3.3);
      m.cil(0.06, 0.06, 2.6, MAD, { y: 3.02, rz: PI / 2, n: 7 });
      const p = (k) => new T.Shape([[-0.92, 0.94], [0.92, 0.94], [0.92, -0.72], [0, -1.05], [-0.92, -0.72]].map(([a, b]) => new T.Vector2(a * k, b * k)));
      m.placa(p(1), 0.05, ORO, { y: 2.0 }).placa(p(0.92), 0.07, ANIL, { y: 2.0 });
      m.cil(0.26, 0.26, 0.05, '#ffc65c', { y: 2.28, z: 0.09, rx: PI / 2, n: 18 });
      for (let i = 0; i < 7; i++) { const q = (i / 6) * PI; m.bloque(0.05, 0.14, 0.04, '#ffc65c', { x: cos(q) * 0.39, y: 2.28 + sin(q) * 0.39, z: 0.09, rz: q - PI / 2, r: 0.01 }); }
      for (const [k, c] of [[0, '#f6ead0'], [1, '#8fb0e6']]) m.tubo(Array.from({ length: 11 }, (_, i) => [(i / 10 - 0.5) * 1.5, 1.93 - k * 0.2 + 0.06 * sin(i * 1.25 + k), 0.09]), 0.05, c, { n: 5, tramos: 24 });
    });
  });
  // Los postes de la hamaca, un poco echados hacia afuera.
  for (const s of [-1, 1]) { const x = HAMACA.x + s * HAMACA.l, y = arena(x, HAMACA.z), h = HAMACA.alto + arena(HAMACA.x, HAMACA.z) - y + 0.95; poste(m, x, y - 0.2, HAMACA.z, h, { rz: -s * 0.06 }); m.placa(new T.Shape([[0, 0], [1.1, 0.2], [0, 0.5]].map((q) => new T.Vector2(...q))), 0.03, s < 0 ? VINO : ANIL, { x: x + s * h * 0.057 + 0.08, y: y + h - 0.95, z: HAMACA.z }); }
  // El muellecito, frente al pabellón, donde nadie pasa ni juega de sillares que entran al agua y dos bolardos con su argolla.
  const x = -60, z = orillaEn(x), fin = 6.2, alto = arena(x, z - 3) + 0.42;
  m.en({ x, z, ry: 0.1 }, () => {
    m.caja(1.9, 2.6, fin + 3, '#8f866e', { y: alto - 1.5, z: fin / 2 - 1.6 });
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) for (let f = 0; f < 3; f++) sillar(m, 0.34, 0.5, 1.0, f === 2 ? '#7f7a66' : tono2(az), { x: s * 0.92, y: alto - 0.38 - f * 0.52, z: -2.6 + i * 1.03 + (f % 2) * 0.2, r: 0.05 });
    for (let f = 0; f < 3; f++) for (const s of [-1, 1]) sillar(m, f % 2 ? (s < 0 ? 1.3 : 0.84) : s < 0 ? 0.84 : 1.3, 0.5, 0.4, f === 2 ? '#7f7a66' : tono2(az), { x: (f % 2 ? (s < 0 ? -0.43 : 0.66) : s < 0 ? -0.66 : 0.43), y: alto - 0.38 - f * 0.52, z: fin - 0.02, r: 0.05 });
    for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const w = i % 2 === (s < 0 ? 0 : 1) ? 1.42 : 0.84; sillar(m, w, 0.22, 0.74, ['#d8ccb0', '#c3b596', '#e2d8c0', '#b9ab8d'][floor(az() * 4)], { x: s * (1.15 - w / 2), y: alto - 0.06, z: -2.7 + i * 0.77, r: 0.045 }); }
    // Nace de la arena: el testero cerrado y dos gradas, medio enterradas.
    for (const s of [-1, 1]) sillar(m, 1.12, 0.6, 0.34, SILLAR[s < 0 ? 1 : 0], { x: s * 0.57, y: alto - 0.44, z: -2.96, r: 0.05 });
    [[2.6, 0.86, 3.5, 0.2], [3.1, 0.6, 4.1, 0.07]].forEach(([w, d, a, q], i) => { for (const s of [-1, 1]) sillar(m, w * (s < 0 === !i ? 0.58 : 0.42) - 0.03, 0.5, d, [SILLAR[2], SILLAR[0], SILLAR[1]][(i + (s > 0)) % 3], { x: s < 0 === !i ? (s * w * 0.42) / 2 : (s * w * 0.58) / 2, y: arena(x - 0.1 * a, z - a) + q - 0.25, z: -a, r: 0.06 }); });
    for (const s of [-1, 1]) m.cil(0.2, 0.26, 0.62, SILLAR[3], { x: s * 0.8, y: alto + 0.3, z: fin - 0.6, n: 9 }).esfera(0.24, SILLAR[1], { x: s * 0.8, y: alto + 0.62, z: fin - 0.6, n: 8, sy: 0.6 }).pon(new T.TorusGeometry(0.15, 0.03, 5, 12), ORO, { x: s * 0.8, y: alto + 0.26, z: fin - 0.34 });
  });
  // Al pie de los cipreses, matas y espliego.
  for (const [a, b, s] of CIPRESES) for (let i = 0; i < 3; i++) { const g = az() * 6.28, d = 1.1 + az() * 1.1, px = a + cos(g) * d, pz = b + sin(g) * d, r = (0.34 + az() * 0.3) * (s / 8); if (abs(arena(px, pz)) > 0.4) m.pon(tallada(caraBola(r, i)), i ? ['#3c7438', '#7fae5a'] : ['#6f5cae', '#a58be0'], { x: px, y: arena(px, pz) + r * 0.4, z: pz, sy: 0.75 }); }
}
const tono2 = (az) => SILLAR[floor(az() * 3.4)];
