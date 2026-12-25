// (554) La playa, detrás del puente: arena oscura al pie de la montaña, palmeras y olas. El tren, después de meterse en el túnel de la portada, sale
// aquí, para en el apeadero y vuelve por donde vino. En los días de playa medio pueblo se viene en él (playa-gente.js). Lo que cambia sale del reloj.
import * as T from 'three';
import { UA } from './agua.js';
import { halos } from './camino.js';
import { arma as junta } from './enseres.js';
import { mate, NIEBLA, RUIDO, U } from './materiales.js';
import { P } from './plantas.js';
import { AGUA, altura } from './terreno.js';
import { fbm, mezcla, Modelo, paso, ruido, semilla, tabla, tinta, tope } from './util.js';

const { sin, cos, PI, max, min, abs, floor, atan2, hypot } = Math;

// ── La arena ──
/** La orilla de adelante, que mira al puente, y la de atrás. */
const ADELANTE = tabla([[-96, -54], [-89, -45], [-81, -40.5], [-70, -38.8], [-60, -38], [-50, -35.5], [-42, -29], [-37, -20], [-33, -8]]);
const ATRAS = tabla([[-96, -57], [-89, -63], [-78, -68], [-62, -69], [-46, -65], [-32, -57], [-18, -50]]);
export const orillaEn = (x) => ADELANTE(x) + 0.7 * sin(x * 0.31) + 0.35 * sin(x * 0.83 + 1);
/** Por dónde va el ramal, y a qué altura queda el riel. */
export const RIEL = 1.62;
const via = new T.CatmullRomCurve3([[-10, -23], [-20, -29.5], [-30, -36.5], [-38, -43.2], [-48, -50], [-60, -54.6], [-76, -56.8]].map(([x, z]) => new T.Vector3(x, RIEL, z)), false, 'centripetal');
via.arcLengthDivisions = 300;
const LARGO = via.getLength(), PUNTOS = via.getSpacedPoints(120);
const aVia = (x, z) => PUNTOS.reduce((d, p) => min(d, hypot(p.x - x, p.z - z)), 99);
/** Lo alto que queda la arena: sube despacio desde el agua, hace un médano al fondo y se aplana bajo el riel. */
export function arena(x, z) {
  const s = orillaEn(x) - z, b = z - ATRAS(x) - 0.9 * sin(x * 0.4), g = (fbm(x * 0.16 + 3, z * 0.16 + 9, 2) - 0.5) * 0.5 * paso(3, 9, s);
  let y = AGUA + (s < 0 ? s * 0.2 : s < 4 ? s * 0.1 : 0.4 + (s - 4) * 0.095) + g;
  y = min(y + 1.5 * paso(14, 21, s) * (0.4 + 1.2 * ruido(x * 0.12 + 5, z * 0.1)), AGUA + b * 0.36);
  y = mezcla(min(y, -1.6), y, paso(-98.5, -96, x));
  const d = aVia(x, z);
  if (d < 4.5 && x > -80) y = mezcla(RIEL - 0.24, y, paso(1.7, 4.2, d));
  return y;
}
const SECA = tinta('#b7a084'), OSCURA = tinta('#957f69'), MOJADA = tinta('#5b4f48'), FONDO = tinta('#5d7d78');
function suelo(m) {
  const x0 = -98, x1 = -16, z0 = -74, z1 = -6, n = 84, k = 70, pos = [], col = [], ix = [], ys = [], c = new T.Color();
  for (let j = 0; j <= k; j++) for (let i = 0; i <= n; i++) {
    const az = i && j && i < n && j < k ? 0.5 : 0, x = mezcla(x0, x1, i / n) + (ruido(i * 1.7, j * 2.3) - 0.5) * az, z = mezcla(z0, z1, j / k) + (ruido(i * 2.1 + 40, j * 1.9) - 0.5) * az, y = arena(x, z);
    pos.push(x, y, z);
    ys.push(y);
    c.copy(OSCURA).lerp(SECA, paso(0.3, 0.72, fbm(x * 0.22, z * 0.3, 3))).lerp(MOJADA, paso(0.16, -0.1, y + (ruido(x, z) - 0.5) * 0.12)).lerp(FONDO, paso(-0.5, -1.6, y));
    c.toArray(col, col.length);
  }
  for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) {
    const a = j * (n + 1) + i, b = a + 1, d = a + n + 1, e = d + 1;
    // Lo que queda hondo o debajo de la roca no se dibuja.
    if (max(ys[a], ys[b], ys[d], ys[e]) < -2.2 || [a, b, d, e].every((q) => altura(pos[q * 3], pos[q * 3 + 2]) > ys[q] + 0.8)) continue;
    ix.push(a, d, b, b, d, e);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  m.pon(g, new Float32Array(col));
}

// ── El ramal ──
/** Dónde está la boca del túnel, contada desde el principio del ramal. */
const BOCA = (() => { let m = 1e9, r = 0; for (let i = 0; i <= 200; i++) { const p = via.getPointAt(i / 200), d = hypot(p.x + 30.5, p.z + 36.9); if (d < m) [m, r] = [d, (i / 200) * LARGO]; } return r; })();
const en = (s) => via.getPointAt(tope(s / LARGO));
const rumbo = (s) => { const t = via.getTangentAt(tope(s / LARGO)); return atan2(-t.z, t.x); };
function ramal(m) {
  const PI1 = '#cdbb98', PC = '#e4d6b6', PO = '#b09c78', R = 1.6, H = 2.95, y0 = RIEL - 0.25, sale = BOCA + 3.6, b = en(sale), t = via.getTangentAt(sale / LARGO); // (621) más afuera: en su sitio de antes, la ladera le tapaba el arco
  // La boca, de los mismos sillares que la otra.
  m.en({ x: b.x, z: b.z, ry: atan2(t.x, t.z) }, () => {
    const f = new T.Shape();
    f.moveTo(-3, -4).lineTo(-3, y0 + H + 1.15).lineTo(3, y0 + H + 1.15).lineTo(3, -4).lineTo(R, -4).lineTo(R, y0 + H - R).absarc(0, y0 + H - R, R, 0, PI, false).lineTo(-R, -4).lineTo(-3, -4);
    m.placa(f, 6, PI1, { z: -6, curva: 14, bisel: 0.03 }).bloque(6.7, 0.42, 6.3, PC, { y: y0 + H + 1.3, z: -2.9, r: 0.08 }).bloque(1.6, 0.8, 1.5, PC, { y: y0 + H + 1.75, z: -0.7, r: 0.1 });
    for (let k = 0; k < 13; k++) { const a = ((k + 0.5) / 13) * PI; m.bloque(0.48, k === 6 ? 0.95 : 0.66, 0.2, k % 2 ? PC : PO, { x: cos(a) * (R + 0.3), y: y0 + H - R + sin(a) * (R + 0.3), z: 0.08, rz: a - PI / 2, r: 0.05 }); }
    for (const l of [-1, 1]) for (let k = 0; k < 7; k++) m.bloque(0.5 + (k % 2) * 0.24, 0.5, 0.16, k % 2 ? PC : PO, { x: l * 2.68, y: y0 - 0.6 + k * 0.56, z: 0.06, r: 0.05 });
    m.caja(R * 2, y0 + H + 4, 0.1, '#0d0a14', { y: (y0 + H - 4) / 2 - 0.4, z: -1.9 });
  });
  // El balasto, los durmientes y los rieles, hasta el tope.
  const FIN = LARGO - 1, n = 54, pos = [], ix = [];
  for (let i = 0; i <= n; i++) {
    const s = mezcla(BOCA - 1.5, FIN, i / n), p = en(s), a = rumbo(s), sx = sin(a), sz = cos(a);
    [[-1.7, -0.5], [-1.05, -0.17], [1.05, -0.17], [1.7, -0.5]].forEach(([l, y]) => pos.push(p.x + sx * l, RIEL + y + (ruido(s * 2, l * 3) - 0.5) * 0.05, p.z + sz * l));
    if (i < n) for (let q = 0; q < 3; q++) { const u = i * 4 + q; ix.push(u, u + 1, u + 4, u + 1, u + 5, u + 4); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  m.pon(g, '#8c8177');
  for (let s = BOCA - 1; s < FIN - 0.4; s += 0.68) { const p = en(s); m.bloque(0.27, 0.12, 1.6, '#6b4630', { x: p.x, y: RIEL - 0.12, z: p.z, ry: rumbo(s), r: 0.03 }); }
  for (const l of [-0.5, 0.5]) m.tubo(Array.from({ length: 26 }, (_, i) => { const s = mezcla(BOCA - 1.5, FIN, i / 25), p = en(s), a = rumbo(s); return [p.x + sin(a) * l, RIEL - 0.03, p.z + cos(a) * l]; }), 0.05, '#5b6570', { n: 6, tramos: 90 });
  const f = en(FIN), a = rumbo(FIN);
  m.en({ x: f.x, y: RIEL, z: f.z, ry: a }, () => { for (const l of [-0.62, 0.62]) m.bloque(0.24, 1.1, 0.24, '#6b4630', { x: 0.1, y: 0.4, z: l, r: 0.04 }); m.bloque(0.24, 0.42, 1.9, '#e0452f', { y: 0.74, r: 0.05 }); for (const l of [-0.5, 0.5]) m.bloque(0.26, 0.44, 0.34, '#fff1dc', { y: 0.74, z: l, r: 0.05 }); });
}

// ── Las palmeras ──
/** Una palmera: el tronco se cimbra hacia un lado y las hojas caen en arco, con sus hojuelas. `cae`, cuánto se inclina y hacia dónde. */
export function palmera(m, x, z, alto, cae, hacia, az) {
  const y = arena(x, z) - 0.15, dx = cos(hacia) * cae, dz = sin(hacia) * cae, eje = (u) => [x + dx * u * u, y + alto * u, z + dz * u * u], [cx, cy, cz] = eje(1);
  m.tubo(Array.from({ length: 9 }, (_, i) => eje(i / 8)), (t) => 0.3 - 0.13 * t + 0.12 * (1 - t) ** 6, (_x, py) => ((py - y) * 2.6) % 1 < 0.24 ? '#7d6249' : '#a5876a', { n: 9, tramos: 34 });
  m.esfera(0.3, '#7f9a45', { x: cx, y: cy, z: cz, sy: 0.9, n: 10 });
  for (let i = 0; i < 4; i++) { const a = i * 1.7 + hacia; m.esfera(0.2, i % 2 ? '#8a5a2c' : '#9c6b36', { x: cx + cos(a) * 0.3, y: cy - 0.26, z: cz + sin(a) * 0.3, n: 9 }); }
  const N = 11, pos = [], col = [], V = new T.Vector3(), c = new T.Color(), A = tinta('#2f7d4a'), B = tinta('#8cc455');
  for (let h = 0; h < N; h++) {
    const a = (h / N) * 2 * PI + (az() - 0.5) * 0.35, L = 3.3 + az() * 0.7, sube = h % 2 ? 1.0 + az() * 0.5 : 2.1 + az() * 0.6, baja = h % 2 ? 3.4 : 3.5, ca = cos(a), sa = sin(a);
    const rib = (u) => V.set(cx + ca * L * u * (1 - 0.12 * u), cy + 0.12 + sube * u - baja * u * u, cz + sa * L * u * (1 - 0.12 * u));
    const K = 12;
    for (let k = 0; k < K; k++) for (const l of [-1, 1]) {
      const u0 = 0.06 + (k / K) * 0.94, u1 = min(1, u0 + 1.5 / K), um = (u0 + u1) / 2, w = 1.22 * sin(PI * mezcla(0.16, 0.93, um)) ** 0.75;
      const p = rib(u0).toArray(), q = rib(u1).toArray(), r = rib(min(1.06, um + 0.12)).toArray();
      r[0] += -sa * l * w; r[2] += ca * l * w; r[1] -= 0.42 * w;
      pos.push(...(l > 0 ? [...p, ...r, ...q] : [...p, ...q, ...r]));
      for (const v of l > 0 ? [0, 1, 0] : [0, 0, 1]) { c.copy(A).lerp(B, 0.2 + 0.35 * um + 0.4 * v + (az() - 0.5) * 0.12); c.toArray(col, col.length); }
    }
    m.tubo([0, 0.35, 0.7, 1].map((u) => rib(u).toArray()), (t) => 0.055 - 0.04 * t, '#9fb35a', { n: 4, tramos: 8 });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  // Las caras miran hacia arriba: la luz entra pareja en la copa.
  const no = g.attributes.normal.array;
  for (let i = 0; i < no.length; i += 3) if (no[i + 1] < 0) { no[i] *= -1; no[i + 1] *= -1; no[i + 2] *= -1; }
  m.pon(g, new Float32Array(col));
}
/** De cuáles cuelga la hamaca: a qué lados de su centro, y a qué altura. */
export const HAMACA = { x: -83.2, z: -52, l: 4.75, alto: 3.75 };
const PALMERAS = [
  [HAMACA.x - HAMACA.l, HAMACA.z, 8.6, 1.5, PI], [HAMACA.x + HAMACA.l, HAMACA.z, 9.4, 1.1, -0.3], [-70.5, -61.6, 9.8, 2.2, 2.7], [-62.6, -62.8, 8.4, 1.6, 0.3], [-54, -60.8, 10.2, 2.4, -0.2], [-45.4, -57.6, 8.8, 1.9, 0.5],
  [-91.2, -53.2, 7.4, 2.2, 2.9], [-44.6, -34.9, 7.6, 2.4, 2.5], [-76.8, -63, 7.6, 1.2, 1.8],
];

// ── El apeadero y lo que se queda en la arena ──
export const ANDEN = { x: -60.5, z: -51.8, ry: -0.24, y: RIEL + 0.16 };
function apeadero(m, v, az) {
  m.en({ x: ANDEN.x, z: ANDEN.z, ry: ANDEN.ry }, () => {
    const y = ANDEN.y;
    for (let i = 0; i < 26; i++) m.bloque(0.5, 0.1, 2.0 + az() * 0.08, ['#c98f56', '#b97c45', '#d5a068'][i % 3], { x: (i - 12.5) * 0.53, y: y - 0.05, z: 0, r: 0.02 });
    for (let i = 0; i < 5; i++) for (const l of [-0.8, 0.8]) m.cil(0.1, 0.12, 1.9, '#7a4f2c', { x: (i - 2) * 3.2, y: y - 1, z: l, n: 8 });
    // La ramada: cuatro horcones, el techo de palma y una banca.
    const X = -4.1, W = 4.8, D = 2.6;
    for (const a of [-1, 1]) for (const l of [-1, 1]) m.cil(0.11, 0.13, 3.1 + (l < 0 ? 0 : 0.0), '#8a5a34', { x: X + a * (W / 2 - 0.35), y: y + 1.5, z: l * 0.86, n: 9 });
    for (const l of [-1, 1]) for (let f = 0; f < 4; f++) {
      const n = 26, w = W + 0.7 - f * 0.12;
      for (let i = 0; i < n; i++) m.pon(new T.ConeGeometry(0.17, 0.95, 5), ['#c9a55c', '#b8924a', '#d8b974', '#a98341'][(i + f * 2 + (l > 0 ? 1 : 0)) % 4], { x: X + ((i + 0.5) / n - 0.5) * w, y: y + 3.02 + f * 0.36, z: l * (D / 2 + 0.12 - f * 0.4), rx: PI + l * 0.86, rz: (az() - 0.5) * 0.16, sz: 0.55 });
    }
    m.cil(0.16, 0.16, W + 0.5, '#a07a3c', { x: X, y: y + 4.36, rz: PI / 2, n: 9 });
    m.bloque(3.2, 0.14, 0.62, '#b97c45', { x: X, y: y + 0.72, z: -0.4, r: 0.04 }).bloque(3.2, 0.5, 0.1, '#c98f56', { x: X, y: y + 1.24, z: -0.7, rx: -0.1, r: 0.04 });
    for (const a of [-1.3, 1.3]) m.bloque(0.16, 0.66, 0.5, '#7a4f2c', { x: X + a, y: y + 0.33, z: -0.4, r: 0.03 });
    // El farol de la ramada.
    m.cil(0.02, 0.02, 0.5, '#22323f', { x: X, y: y + 3.6, z: 0.2, n: 5 }).cil(0.24, 0.06, 0.16, '#22323f', { x: X, y: y + 3.36, z: 0.2, n: 6 });
    v.en({ x: ANDEN.x, z: ANDEN.z, ry: ANDEN.ry }, () => v.cil(0.12, 0.17, 0.34, '#fff3d0', { x: X, y: y + 3.1, z: 0.2, n: 6 }));
    // El letrero: el sol sobre la ola, pintado en una tabla.
    m.en({ x: 5.4, y, z: 0.62, ry: 0.2 }, () => {
      for (const a of [-0.85, 0.85]) m.cil(0.08, 0.1, 2.5, '#7a4526', { x: a, y: 1.1, z: -0.08, n: 8 });
      m.bloque(2.5, 1.25, 0.14, '#a8683a', { y: 2.05, r: 0.05 }).bloque(2.24, 1.0, 0.1, '#ffe9bf', { y: 2.05, z: 0.05, r: 0.04 });
      m.cil(0.27, 0.27, 0.06, '#ff9d2e', { y: 2.2, z: 0.1, rx: PI / 2, n: 20 });
      for (let i = 0; i < 7; i++) { const q = (i / 6) * PI; m.bloque(0.05, 0.14, 0.05, '#ff9d2e', { x: cos(q) * 0.4, y: 2.2 + sin(q) * 0.4, z: 0.1, rz: q - PI / 2, r: 0.01 }); }
      for (const [k, c] of [[0, '#1f8f9c'], [1, '#12707e']]) m.tubo(Array.from({ length: 13 }, (_, i) => [(i / 12 - 0.5) * 2.05, 1.95 - k * 0.17 + 0.07 * sin(i * 1.05 + k), 0.115]), 0.065, c, { n: 6, tramos: 40 });
    });
  });
  // Una lancha varada, de colores.
  m.en({ x: -91.6, y: arena(-90.6, -49.8) + 0.24, z: -49.6, ry: 0.62, rz: 0.1, s: 1.12 }, () => {
    const n = 22, f = 10, pos = [], col = [], ix = [], tonos = ['#e0563a', '#fff1d8', '#1f8f8c', '#1f8f8c'].map(tinta), W = (u) => 0.95 * sin(PI * mezcla(0.13, 0.985, 1 - u)) ** 0.62, alto = (u) => 0.72 + 0.55 * u ** 3 + 0.1 * (1 - u) ** 2;
    for (const [grueso, dentro] of [[1, 0], [0.88, 1]]) for (let i = 0; i <= n; i++) for (let j = 0; j <= f; j++) {
      const u = i / n, v = (j / f) * 2 - 1, w = W(u) * grueso, y = abs(v) ** 2.2 * alto(u) + (dentro ? 0.09 * (1 - abs(v)) : 0) + 0.24 * u ** 4;
      pos.push((u - 0.5) * 4.9 * (dentro ? 0.97 : 1), y, v * w);
      (dentro ? tinta('#d9b98a') : tonos[floor(tope((1 - y / alto(u)) * 4.4, 0, 3))]).toArray(col, col.length);
      if (i < n && j < f) { const a = dentro * (n + 1) * (f + 1) + i * (f + 1) + j, b = a + f + 1; ix.push(...(dentro ? [a, a + 1, b, a + 1, b + 1, b] : [a, b, a + 1, a + 1, b, b + 1])); }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
    m.pon(g, new Float32Array(col));
    for (const l of [-1, 1]) m.tubo(Array.from({ length: 12 }, (_, i) => { const u = i / 11; return [(u - 0.5) * 4.9, alto(u) + 0.24 * u ** 4, l * W(u) * 0.95]; }), 0.055, '#fff1d8', { n: 6, tramos: 30 });
    for (const [x, w] of [[-1.2, 1.5], [0.2, 1.7]]) m.bloque(0.34, 0.08, w, '#b97c45', { x, y: 0.55, r: 0.02 });
    m.tubo([[-1.9, 0.85, 0.75], [0.2, 0.8, 0.95], [2.6, 0.78, 1.05]], 0.04, '#c98f56', { n: 6, tramos: 6 }).bloque(0.8, 0.05, 0.3, '#e8a33a', { x: 2.8, y: 0.78, z: 1.06, r: 0.02 });
  });
  // Piedras donde la arena toca la roca, y en la punta.
  const roca = ['#7d828c', '#92959b', '#6f747f', '#a09f9c'];
  for (const [x, z, s] of [[-41.6, -29.6, 1.5], [-39.4, -26.4, 1.1], [-43.4, -31.8, 0.7], [-39.4, -21.6, 1.3], [-94, -55.2, 1.5], [-95.6, -52.4, 1.0], [-92.4, -57.6, 0.9], [-90.6, -44.8, 0.6], [-36.4, -43, 0.9], [-34, -46.4, 1.4], [-32, -49.6, 1.0], [-68.4, -64.2, 0.8]]) {
    const o = { x, y: min(arena(x - s, z), arena(x + s, z), arena(x, z - s), arena(x, z + s), arena(x, z) - s * 0.1) + s * 0.28, z, sy: 0.72, sx: 1.15 }, c = roca[floor(az() * 4)]; // asentadas también en la cuesta (621)
    Object.assign(o, { ry: az() * 6, rx: az() * 0.5 });
    if (aVia(x, z) > 1.5 + s) m.pon(new T.IcosahedronGeometry(s, 1), c, o);
  }
  // En el médano, zacate y matas que se agarran a la arena.
  for (let i = 0; i < 74; i++) {
    const x = -90 + az() * 54, z = mezcla(ATRAS(x) + 2.5, orillaEn(x) - 10, az()), y = arena(x, z), f = az();
    if (aVia(x, z) < 2.6 || y < 0.9 || hypot(x - ANDEN.x, z - ANDEN.z) < 7.5 || hypot(x - HAMACA.x, z - HAMACA.z) < 5.6 || altura(x, z) > y) continue;
    if (f < 0.62) P.hierba(m, x, y, z, 1.5 + az(), az); else if (f < 0.86) P.mata(m, x, y, z, 0.62 + az() * 0.4, az, ['#7fae5a', '#9cc466', '#6a9f58']); else P.maguey(m, x, y, z, 0.7 + az() * 0.3);
  }
  // Conchas, estrellas y un coco caído.
  for (let i = 0; i < 26; i++) { const x = -90 + az() * 46, z = orillaEn(x) - 2.6 - az() * 6.5; m.pon(new T.SphereGeometry(0.13, 7, 5), ['#fff1dc', '#ffd2c0', '#f4b9a0', '#e9dcc4'][i % 4], { x, y: arena(x, z) + 0.03, z, sy: 0.45, ry: az() * 6 }); }
  for (const [x, z, c] of [[-74.6, -42.9, '#ff8a5a'], [-52.4, -40.2, '#ffb04a']]) for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI + x; m.pon(new T.ConeGeometry(0.085, 0.3, 6), c, { x: x + cos(a) * 0.13, y: arena(x, z) + 0.05, z: z + sin(a) * 0.13, rz: -PI / 2, ry: -a, sz: 0.6 }); }
  for (const [x, z] of [[-76.6, -50.6], [-66.8, -58.8]]) m.esfera(0.24, '#8a5a2c', { x, y: arena(x, z) + 0.16, z, n: 11 });
}

// ── Las olas ──
/** Cada cuánto llega una, y entre qué y qué sube por la arena (metros desde la orilla). */
export const OLA = 7.5, BAJA = -0.7, SUBE = 2.5, ROMPE = 0.34;
/** El turno de la ola en ese punto de la orilla, de 0 a 1: hasta `ROMPE` sube, y luego se va. No llega a la vez a toda la playa. */
export const turno = (t, x) => { const u = t / OLA + 0.05 * sin(x * 0.17) + 0.035 * sin(x * 0.43 + 2); return [u - floor(u), floor(u)]; };
/** Hasta dónde moja en ese turno. */
export const moja = (u) => mezcla(BAJA, SUBE, u < ROMPE ? paso(0, ROMPE, u) : 1 - paso(ROMPE, 1, u));
function olas() {
  const x0 = -95, x1 = -38, n = 114, k = 26, S0 = -13, S1 = 3.2, pos = [], que = [], ix = [];
  for (let j = 0; j <= k; j++) for (let i = 0; i <= n; i++) {
    const x = mezcla(x0, x1, i / n), s = mezcla(S0, S1, j / k), z = orillaEn(x) - s;
    pos.push(x, max(AGUA + 0.04, arena(x, z) + 0.045), z);
    que.push(s, paso(0, 6, x - x0) * paso(0, 5, x1 - x));
    if (i < n && j < k) { const a = j * (n + 1) + i, b = a + n + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('que', new T.Float32BufferAttribute(que, 2));
  g.setIndex(ix);
  const TURNO = `float turno(float x){ return fract(uTiempo/${OLA.toFixed(2)} + .05*sin(x*.17) + .035*sin(x*.43 + 2.)); } float cresta(float u, float s){ return s - mix(-12., -.2, u); }`;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...U, ...UA },
    vertexShader: `attribute vec2 que; uniform float uTiempo; varying vec2 vQ; varying vec3 vMundo; ${TURNO}
      void main(){ vQ = que; vec3 p = position; float u = turno(p.x), d = cresta(u, que.x);
        p.y += .55*que.y*smoothstep(0., .45, u)*smoothstep(1., .9, u)*(d > 0. ? exp(-d*d*2.2) : exp(-d*d*.5))*smoothstep(1., -.6, que.x);
        vMundo = p; gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.); }`,
    fragmentShader: /* glsl */ `varying vec2 vQ; varying vec3 vMundo; uniform vec3 uAgua, uAguaBaja, uEspuma, uBrillo; ${NIEBLA}
      ${RUIDO}
      ${TURNO}
      void main(){
        float s = vQ.x, x = vMundo.x, u = turno(x), r = ruido(vec2(x*1.3, vMundo.z*1.3)), fino = ruido(vec2(x*4.6 + uTiempo*.12, vMundo.z*4.6));
        // Hasta dónde llega el agua en la arena, con el borde en ondas; y hasta dónde llegó, que se queda mojado un rato.
        float llega = mix(${BAJA.toFixed(2)}, ${SUBE.toFixed(2)}, u < ${ROMPE} ? smoothstep(0., ${ROMPE}, u) : 1. - smoothstep(${ROMPE}, 1., u)) + (r - .5)*.55 + .22*sin(x*1.1);
        float agua = smoothstep(.04, -.04, s - llega), filo = agua*smoothstep(-.42, -.06, s - llega);
        float encaje = smoothstep(.30, .02, abs(fino*.7 + .3*r - .5)*2.2)*smoothstep(-2.6, 0., s - llega)*agua*(u < ${ROMPE} ? 1. : 1. - .75*smoothstep(${ROMPE}, .8, u));
        // La que viene: el lomo, claro adelante y oscuro atrás, y la cresta que se va llenando de espuma.
        float d = cresta(u, s), nace = smoothstep(.02, .5, u), alto = nace*smoothstep(1., .9, u)*(d > 0. ? exp(-d*d*2.2) : exp(-d*d*.5));
        float rota = smoothstep(.3, .85, u + (r - .5)*.3), blanca = nace*smoothstep(1., .95, u)*smoothstep(-.16 - .75*rota, -.05, d)*smoothstep(.34, .1, d)*smoothstep(.62 - .62*rota, .8 - .5*rota, fino*.55 + r*.55);
        vec3 c = mix(uAguaBaja, uAgua, smoothstep(-.2, -9., s))*mix(1., d > 0. ? .82 : 1.12, alto);
        float a = max(agua*mix(.5, .16, smoothstep(-2.5, 1., s))*smoothstep(-7., -2., s), alto*.55);
        float mojado = (1. - agua)*smoothstep(${(SUBE + 0.5).toFixed(2)}, 1.6, s + (r - .5)*.7)*.3*(u < ${ROMPE} ? .65 : 1.);
        c = mix(c, vec3(.05, .05, .07), step(a, mojado)); a = max(a, mojado);
        float e = max(max(filo*.95, encaje*.85), blanca*.95);
        c = mix(c, uEspuma, e); a = max(a, e)*vQ.y;
        if (a < .01) discard;
        gl_FragColor = vec4(conNiebla(c, vMundo), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.renderOrder = 6;
  m.layers.set(1);
  return m;
}

// ── El tren, de este lado ──
/** En su vuelta de 64 segundos, cuando ya entró en el túnel de la portada: sale aquí, para en el apeadero y se va antes de volver a asomar por el puente. */
const VIENE = 28.5, LLEGA = 39, SEVA = 52, SEFUE = 62, PARA = LARGO - 5.6, DENTRO = BOCA - 5;
const M = new T.Matrix4();
/** Cuánto lleva andado la máquina por el ramal, y si está parada, de 0 a 1. */
export function delTren(tt) {
  if (tt < VIENE || tt > SEFUE) return null;
  const k = tt < SEVA ? 1 - (1 - tope((tt - VIENE) / (LLEGA - VIENE))) ** 2 : 1 - tope((tt - SEVA) / (SEFUE - SEVA)) ** 2;
  return { s: mezcla(DENTRO, PARA, k), para: paso(LLEGA - 0.4, LLEGA + 0.2, tt) * (1 - paso(SEVA - 0.2, SEVA + 0.4, tt)) };
}
function conduce({ piezas, humo, tt }, t) {
  const w = tt(t), v = delTren(w);
  if (!v || piezas.some(([g]) => g.visible && g.position.z > 0)) return;
  piezas.forEach(([g, d]) => {
    const q = v.s - d, p = en(q);
    g.visible = q > BOCA - 1.2;
    if (!g.visible) return;
    g.position.set(p.x, RIEL + sin(t * 9 + d) * 0.012 * (1 - v.para), p.z);
    g.rotation.y = rumbo(q);
  });
  // Bufa parado y echa humo al andar: copos que suben, crecen y se deshacen.
  const N = 16, DURA = 2.6, p = en(v.s + 1.35);
  for (let i = 0; i < N; i++) {
    const cada = DURA / N, k = floor(w / cada) - i, edad = w - k * cada, u = edad / DURA, nace = delTren(k * cada), q = nace && en(nace.s + 1.35), a = sin(k * 12.9) * 0.5 + 0.5;
    if (!nace || nace.s < BOCA || (nace.para > 0.5 && k % 3)) { humo.setMatrixAt(i, M.makeScale(0, 0, 0)); continue; }
    const r = (0.28 + u ** 0.5 * (0.5 + a * 0.36)) * (1 - paso(0.7, 1, u));
    humo.setMatrixAt(i, M.makeScale(r, r * 0.92, r).setPosition((q ?? p).x + u * 0.9 + (a - 0.5) * 0.5 * u, RIEL + 2.85 + u ** 0.5 * 2.2, (q ?? p).z + sin(k * 7.7) * 0.4 * u));
  }
  humo.instanceMatrix.needsUpdate = true;
}

/** @param {any} tren el de siempre: aquí se toma prestado mientras está en el túnel */
export function playa(tren) {
  const G = new T.Group(), m = new Modelo(), h = new Modelo(), az = semilla(554);
  const s = new Modelo(), luz = new Modelo();
  suelo(s);
  ramal(m);
  apeadero(m, luz, az);
  for (const p of PALMERAS) palmera(h, ...p, az);
  // La arena lleva su grano y las rayitas que deja el viento.
  const granos = new T.Mesh(s.geometria(), mate({}, { cabeza: RUIDO, color: 'float gr = ruido(vMundo.xz*vec2(7., 11.)), on = sin((vMundo.z + 1.3*ruido(vMundo.xz*.55) + .22*vMundo.x)*6.5), al = smoothstep(.25, .9, vMundo.y); diffuseColor.rgb *= .9 + .2*gr + .05*on*al*ruido(vMundo.xz*.3 + 4.);' }));
  granos.castShadow = granos.receiveShadow = true;
  const tierra = junta(m, luz), palmas = new T.Mesh(h.geometria(), mate({ side: T.DoubleSide }, { vertice: 'float vie = smoothstep(2.4, 11., position.y)*(.16 + .3*uVie); transformed.x += vie*(sin(uTiempo*1.15 + position.x*.21) + .35*sin(uTiempo*2.7 + position.z*.9 + position.x)); transformed.y += vie*.3*sin(uTiempo*1.6 + position.x*.8 + position.z*.6);', cabezaV: 'uniform float uViento;\n#define uVie uViento' }));
  palmas.castShadow = palmas.receiveShadow = true;
  const [fx, fz] = [ANDEN.x - 4.1 * cos(ANDEN.ry), ANDEN.z + 4.1 * sin(ANDEN.ry)];
  G.add(granos, tierra, palmas, olas(), halos([[fx, ANDEN.y + 3.1, fz + 0.3, 4.4], [fx, ANDEN.y + 0.6, fz + 1.2, 7]], '#ffb04a', 0.5));
  // Lo pequeño no hace falta en el espejo del agua.
  G.traverse((o) => o.layers.set(1));
  return { grupo: G, /** El vagón donde va el equipaje. */ vagon: tren.userData.taller.piezas[2][0], tt: tren.userData.taller.tt, mueve(t) { conduce(tren.userData.taller, t); } };
}
