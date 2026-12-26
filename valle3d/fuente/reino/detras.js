// (659) La espalda del reino, que solo se ve en la maqueta: una puerta de agua al pie de la montaña, con su muelle y su barca, y una escalera que sube hasta la atalaya. Antes solo había bosque.
// Toma el lugar de ../detras.js.
import * as T from 'three';
import { chapitel, ORO, pendon, SILLAR, sillar, torreon } from './pizarra.js';
import { brillo, halos } from './camino.js';
import { caraBola, piedra } from './canteria.js';
import { mate } from './materiales.js';
import { ventanaArco } from './pueblo.js';
import { AGUA, altura } from './terreno.js';
import { mezcla, Modelo, semilla, tinta } from './util.js';

const { sin, cos, PI, abs, floor, hypot, max, min, atan2 } = Math;
/** La puerta (mira al norte) y la atalaya. */
const PUERTA = [31, -72.2], ATALAYA = [6.5, -50.5];
/** Por dónde sube la escalera, del costado de la puerta al pie de la torre. */
const SUBE = new T.CatmullRomCurve3([[23.4, -65], [22.4, -60.6], [20.2, -56.6], [15.6, -53.2], [10.4, -51.6]].map(([x, z]) => new T.Vector3(x, 0, z)));
const PASOS = SUBE.getSpacedPoints(34);
export const enDetras = (x, z, r = 0) => hypot(x - ATALAYA[0], z - ATALAYA[1]) < 4.4 + r || (abs(x - PUERTA[0]) < 11 + r && z < PUERTA[1] + 8.5 + r && z > PUERTA[1] - 9) || PASOS.some((p) => hypot(p.x - x, p.z - z) < 2.2 + r);

/** Una barca de remos, con su gallardete. */
function barca(m) {
  const n = 14, f = 8, pos = [], col = [], ix = [], W = (u) => 0.8 * sin(PI * mezcla(0.1, 0.99, 1 - u)) ** 0.6, H = (u) => 0.62 + 0.4 * u ** 3;
  for (const dentro of [0, 1]) for (let i = 0; i <= n; i++) for (let j = 0; j <= f; j++) {
    const u = i / n, v = (j / f) * 2 - 1; pos.push((u - 0.5) * 4.2 * (dentro ? 0.96 : 1), abs(v) ** 2.2 * H(u) + dentro * 0.08 * (1 - abs(v)), v * W(u) * (dentro ? 0.88 : 1)); tinta(dentro ? '#c79a62' : abs(v) > 0.86 ? '#f6ead0' : '#8a2f45').toArray(col, col.length);
    if (i < n && j < f) { const a = dentro * (n + 1) * (f + 1) + i * (f + 1) + j, b = a + f + 1; ix.push(...(dentro ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1])); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
  m.pon(g, new Float32Array(col)).bloque(0.3, 0.07, 1.3, '#94663f', { x: -0.6, y: 0.48, r: 0.02 }).bloque(0.3, 0.07, 1.4, '#94663f', { x: 0.7, y: 0.5, r: 0.02 }).cil(0.05, 0.05, 2.6, '#7a5236', { x: 0.1, y: 1.5, n: 6 });
  m.placa(new T.Shape([[0, 0], [1.1, 0.2], [0, 0.46]].map((q) => new T.Vector2(...q))), 0.03, '#2c4796', { x: 0.14, y: 2.3 });
}
export function detras() {
  const m = new Modelo(), v = new Modelo(), az = semilla(659), hal = [], tono = () => SILLAR[floor(az() * 3.4)], en = { x: PUERTA[0], y: AGUA, z: PUERTA[1], ry: PI };
  // ── La puerta de agua ──
  const W = 11, H = 7.6, A = 1.9, Y = 2.5; // ancho, alto, medio arco y dónde arranca
  m.en(en, () => v.en(en, () => {
    const f = new T.Shape(); f.moveTo(-W / 2, -4.6).lineTo(-A, -4.6).lineTo(-A, Y).absarc(0, Y, A, PI, 0, true).lineTo(A, -4.6).lineTo(W / 2, -4.6).lineTo(W / 2, H).lineTo(-W / 2, H).lineTo(-W / 2, -4.6);
    m.placa(f, 5, '#8f866e', { z: -5, curva: 12 });
    const al = 0.62; for (let r = 0; r < 14; r++) for (let i = -6; i <= 6; i++) {
      const w = 1.02, x = (i + (r % 2) / 2) * w, y = -0.8 + (r + 0.5) * al;
      if (abs(x) > W / 2 - 0.4 || y > H - 0.2 || (y < Y ? abs(x) < A + 0.62 : hypot(x, y - Y) < A + 0.78)) continue;
      sillar(m, w - 0.04, al - 0.04, 0.3, y < 0.5 ? '#7f7a66' : tono(), { x, y, z: 0.02, r: 0.05 });
    }
    for (let i = 0; i < 13; i++) { const a = ((i + 0.5) / 13) * PI; m.pon(piedra(0.56, i === 6 ? 1.05 : 0.8, 0.5, 0.06), i % 2 ? SILLAR[2] : SILLAR[1], { x: cos(a) * (A + 0.36), y: Y + sin(a) * (A + 0.36), z: 0.05, rz: a - PI / 2 }); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) sillar(m, 0.62 + (i % 2) * 0.2, 0.6, 0.5, i % 2 ? SILLAR[2] : SILLAR[1], { x: s * (A + 0.36), y: Y - 0.36 - i * 0.62, z: 0.05, r: 0.06 });
    // El rastrillo, a medio subir; adentro, gradas que suben y una luz.
    for (let i = -3; i <= 3; i++) m.caja(0.11, 2.6 - abs(i) * 0.12, 0.11, '#3a4250', { x: i * 0.54, y: Y + 0.9 - abs(i) * 0.08, z: -0.9 }).pon(new T.ConeGeometry(0.09, 0.3, 4).rotateX(PI), '#3a4250', { x: i * 0.54, y: Y - 0.52, z: -0.9 });
    for (const y of [Y - 0.1, Y + 0.55, Y + 1.2]) m.caja(3.6, 0.1, 0.09, '#3a4250', { y, z: -0.9 });
    m.caja(4.4, 7, 0.2, '#2a2638', { y: 1, z: -4.8 }); for (let i = 0; i < 5; i++) m.caja(3.8, 0.4, 0.8, SILLAR[3], { y: 0.0 + i * 0.36, z: -2.2 - i * 0.6 });
    v.caja(1.1, 1.5, 0.1, '#ffd98f', { y: 3.1, z: -4.66 }); hal.push([0, 2.4, -0.4, 4.6]);
    // Almenas, el paño con la montaña y dos torres.
    m.pon(piedra(W, 0.34, 1.0, 0.07, true), SILLAR[2], { y: H - 0.05, z: -0.1 }); for (let i = 0; i < 7; i++) sillar(m, 0.86, 0.86, 0.5, i % 2 ? SILLAR[0] : SILLAR[2], { x: (i - 3) * 1.36, y: H + 0.5, z: 0.1 });
    for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) sillar(m, 1.18, 0.16, 1.08, ['#d8ccb0', '#c3b596', '#e2d8c0'][floor(az() * 3)], { x: (i - 4) * 1.21, y: H + 0.05, z: -1.1 - j * 1.1, r: 0.03 });
    pendon(m, 0, H - 0.5, 0.42, 1.5, 2.1);
    for (const s of [-1, 1]) m.en({ x: s * (W / 2 + 0.6), z: -0.4 }, () => v.en({ x: s * (W / 2 + 0.6), z: -0.4 }, () => {
      const R = 1.85, T0 = 9.4, N = 12; m.pon(new T.CylinderGeometry(R - 0.06, R + 0.1, T0 + 4.6, 20, 1, true), '#8f866e', { y: (T0 - 4.6) / 2 });
      for (let r = 0; r < 17; r++) { const y = -0.8 + (r + 0.5) * 0.6, w = 2 * R * Math.tan(PI / N); if (y > T0) break; for (let i = 0; i < N; i++) { const a = ((i + (r % 2) / 2) / N) * 2 * PI; m.pon(piedra(w * 0.96, 0.57, 0.2, 0.05), y < 0.5 ? '#7f7a66' : tono(), { x: sin(a) * R * 0.97, y, z: cos(a) * R * 0.97, ry: a }); } }
      m.pon(new T.CylinderGeometry(R * 1.25, R, 0.7, 12, 1), SILLAR[2], { y: T0 + 0.3 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; sillar(m, 0.62, 0.66, 0.32, SILLAR[i % 2 ? 0 : 2], { x: sin(a) * R * 1.16, y: T0 + 0.95, z: cos(a) * R * 1.16, ry: a }); }
      chapitel(m, R * 1.1, 3.4, 6, 10, { y: T0 + 0.8, vuela: 0.06 }); m.pon(new T.ConeGeometry(0.12, 0.7, 6), ORO, { y: T0 + 4.5 });
      ventanaArco(m, v, 0, 5.4, R + 0.06, 0.6, 1.3, SILLAR[3], 0); m.caja(0.2, 1.1, 0.1, '#4a4438', { y: 2.6, z: R + 0.05 });
    }));
    // El muelle, a la izquierda de quien sale: losas, gradas al agua, dos bolardos y la barca.
    m.en({ x: -5.6, z: 3.9 }, () => {
      m.caja(6.6, 5.4, 3.9, '#8f866e', { y: -1.95 }); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) sillar(m, 1.12, 0.26, 1.0, ['#d8ccb0', '#c3b596', '#e2d8c0'][floor(az() * 3)], { x: (i - 2.5) * 1.15, y: 0.82, z: (j - 1.5) * 1.03, r: 0.04 });
      for (let i = 0; i < 6; i++) for (const y of [0.4, -0.12]) sillar(m, 1.1, 0.48, 0.24, y > 0 ? tono() : '#7f7a66', { x: (i - 2.5) * 1.15 + (y > 0 ? 0.1 : -0.1), y, z: 2.0 });
      for (let i = 0; i < 3; i++) sillar(m, 0.6, 0.4, 2.4, SILLAR[i % 3], { x: 3.5 + i * 0.5, y: 0.5 - i * 0.34, z: 0.4 });
      for (const x of [-2.6, 2.4]) m.cil(0.18, 0.24, 0.6, SILLAR[3], { x, y: 1.2, z: 1.6, n: 8 }).esfera(0.22, SILLAR[1], { x, y: 1.5, z: 1.6, n: 8, sy: 0.6 });
      m.cil(0.07, 0.09, 2.5, '#4b5563', { x: -2.9, y: 2.1, z: -1.2, n: 7 }); v.esfera(0.26, '#ffdf9a', { x: -2.9, y: 3.5, z: -1.2, n: 10 }); m.pon(new T.ConeGeometry(0.36, 0.4, 6), '#2b3440', { x: -2.9, y: 3.9, z: -1.2 });
    });
    hal.push([-8.5, 3.5, 2.7, 3.4]);
    m.en({ x: -4.2, y: -0.12, z: 7.2, ry: 0.16 }, () => barca(m));
  }));
  // ── La escalera: un escalón por paso, asentado en la cuesta, y un pretil del lado del agua ──
  PASOS.forEach((p, i) => {
    const t = SUBE.getTangentAt(i / (PASOS.length - 1)), g = atan2(t.x, t.z), y = max(altura(p.x, p.z), i ? 0 : -9), nx = cos(g), nz = -sin(g), l = nz < 0 ? 1 : -1, bx = p.x + nx * l * 1.35, bz = p.z + nz * l * 1.35;
    sillar(m, 2.3, 0.9, 0.62, SILLAR[i % 3], { x: p.x, y: y - 0.22, z: p.z, ry: g, r: 0.05 });
    sillar(m, 0.42, 1.7, 0.66, tono(), { x: bx, y: min(altura(bx, bz), y) + 0.35, z: bz, ry: g, r: 0.06 });
  });
  // ── La atalaya, y al lado un brasero que se ve desde el agua ──
  torreon(m, v, ...ATALAYA, 2.3, 11.6, PI - 0.25);
  { const x = ATALAYA[0] + 3.4, z = ATALAYA[1] - 1.6, y = altura(x, z); m.cil(0.5, 0.36, 0.4, '#5b4636', { x, y: y + 1.55, z, n: 10 }).cil(0.16, 0.4, 1.6, SILLAR[3], { x, y: y + 0.6, z, n: 8 }); for (const [a, h, c] of [[0, 1, '#ffb23e'], [2.1, 0.7, '#ff8f2e'], [4.2, 0.76, '#ffd36a']]) v.pon(new T.ConeGeometry(0.24, h, 6), c, { x: x + sin(a) * 0.16, y: y + 1.75 + h / 2, z: z + cos(a) * 0.16 }); }
  // Hiedra y matas al pie de las piedras.
  for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, x = PUERTA[0] + s * (W / 2 + 2.4 + az() * 2.2), z = PUERTA[1] + 0.6 + az() * 4.6, y = altura(x, z), r = 0.4 + az() * 0.6; if (y > 0) m.pon(caraBola(r, i % 5), i % 3 ? ['#2f6b37', '#6fae4c'] : ['#3c7d3c', '#93c860'], { x, y: y + r * 0.3, z, sy: 0.75 }); }
  const o = new T.Mesh(m.geometria(), mate({ side: T.DoubleSide })); o.castShadow = o.receiveShadow = true;
  const aqui = ([x, y, z, r]) => [PUERTA[0] - x, AGUA + y, PUERTA[1] - z, r], fuego = [ATALAYA[0] + 3.4, altura(ATALAYA[0] + 3.4, ATALAYA[1] - 1.6) + 2.2, ATALAYA[1] - 1.9, 4.4];

  return [o, new T.Mesh(v.geometria(), brillo({ vertexColors: true })), halos([...hal.map(aqui), fuego], '#ffb04a', 0.5)];
}
