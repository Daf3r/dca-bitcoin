// (653) Las casas del pueblo del reino: piedra abajo, vigas a la vista, techo de pizarra añil y un hastial sobre la puerta. La misma planta, las mismas puertas y los mismos
// vecinos que las de teja, así que nadie se muda. Toma el lugar de ../aldea.js; los colores de lo demás del pueblo están en tintes.js.
import * as T from 'three';
import { prisma, ventana } from './camino.js';
import { deMuro, piedra } from './canteria.js';
import { ALEROS, mata, PISO, postigo, puerta, PUERTAS, TECHOS, ventanaArco, viveEn } from './pueblo.js';
import { altura } from './terreno.js';
import { mezcla, mezclaColor, obra, semilla } from './util.js';

const { PI, sin, cos, min, max, round, floor, abs, hypot, atan2 } = Math;
export const SILLAR = ['#d9ceb4', '#c6b999', '#e6dcc4', '#b3a88e'], ANILES = ['#2c4796', '#35539f', '#27408a', '#3f5fae', '#304c98'], ORO = '#e2ad45', VIGA = '#6b4a33';
const MAD = '#8a5230', CREMA = '#f3e6c8', VINO = '#8a2f45', FLORES = ['#8f7ad0', '#ffffff', '#e2ad45'];

/** Una piedra vista de lejos: la tapa y cuatro costados en talud. Diez triángulos; un bloque lleva ciento ocho. */
export const sillar = (m, w, h, d, c, { r = 0.05, ...o } = {}) => m.pon(piedra(w, h, d, min(r, w * 0.3, d * 0.3), false, true), c, o);

// ── Las telas ──
/** El pendón: una tela añil lisa, con su filo y una franja dorada. El único símbolo del lugar es la bandera. */
export function pendon(m, x, y, z, w = 0.6, h = 1.5, ry = 0) {
  const f = (a, b, p) => new T.Shape([[-a / 2, 0], [a / 2, 0], [a / 2, -b], [0, -b + p], [-a / 2, -b]].map((q) => new T.Vector2(...q)));
  m.en({ x, y, z, ry }, () => {
    m.cil(0.035, 0.035, w + 0.24, '#8a5a34', { rz: PI / 2, n: 6 });
    for (const s of [-1, 1]) m.esfera(0.07, ORO, { x: s * (w / 2 + 0.14), n: 7 });
    m.placa(f(w, h, w * 0.32), 0.03, ORO, { z: -0.015, bisel: 0.001 }).placa(f(w * 0.84, h - w * 0.12, w * 0.3), 0.03, ANILES[0], { z: 0.012, bisel: 0.001 });
    m.caja(w * 0.13, h * 0.62, 0.02, ORO, { y: -h * 0.36, z: 0.05 });
  });
}
/** Una fila de banderines entre dos puntos. */
function banderola(m, a, b, cae, n) {
  for (let i = 1; i < n; i++) {
    const t = i / n, q = [0, 1, 2].map((k) => mezcla(a[k], b[k], t));
    m.pon(new T.CircleGeometry(0.2, 3).rotateZ(-PI / 2), [ANILES[0], CREMA, VINO, ORO][i % 4], { x: q[0], y: q[1] - cae * 4 * t * (1 - t) - 0.14, z: q[2] + 0.02, sy: 1.5, ry: -atan2(b[2] - a[2], b[0] - a[0]) });
  }
}

// ── La piedra ──
/** Un mojón con su punta añil y su luz: marcan dónde empieza el camino del reino. */
function mojon(m, v, hal, x, z, alto = 2.5) {
  const y = altura(x, z) - 0.1;
  m.en({ x, y, z }, () => {
    m.bloque(0.95, 0.4, 0.95, SILLAR[1], { y: 0.2, r: 0.06 }).bloque(0.72, alto, 0.72, SILLAR[0], { y: alto / 2 + 0.3, r: 0.06 }).bloque(0.95, 0.2, 0.95, SILLAR[2], { y: alto + 0.36, r: 0.05 });
    m.pon(new T.ConeGeometry(0.62, 0.95, 4, 1).rotateY(PI / 4), ANILES[1], { y: alto + 0.94 }).esfera(0.1, ORO, { y: alto + 1.46, n: 8 });
  });
  v.caja(0.34, 0.5, 0.06, '#fff0c4', { x, y: y + alto - 0.2, z: z + 0.36 });
  hal.push([x, y + alto - 0.2, z + 0.5, 2]);
}
/** Un techo de punta, en `n` anillos de pizarra: de radio `r` abajo y `alto` hasta la punta. */
export function chapitel(m, r, alto, n, caras, { y = 0, p = 1, vuela = 0.07, ry = 0 } = {}) {
  const q = (t) => r * (1 - t) ** p + 0.03;
  for (let i = 0; i < n; i++) {
    const g = new T.CylinderGeometry(q((i + 1) / n), q(i / n) + vuela, alto / n, caras, 1, true).toNonIndexed();
    g.computeVertexNormals();
    m.pon(g, ANILES[i % 5], { y: y + (alto * (i + 0.5)) / n, ry });
  }
}
/** Una torre redonda, para las orillas del pueblo: hiladas de piedra trabadas, dos ventanas, saeteras y una hiedra que le trepa por un lado. (659) Antes era un cilindro liso. */
export function torreon(m, v, x, z, r, h, mira = 0) {
  const y = altura(x, z) - 0.6, en = { x, y, z, ry: mira }, az = semilla(Math.round(abs(x) * 7)), N = 12, filas = Math.round(h / 0.56), al = h / filas, R = (q) => r * (1.1 - 0.12 * (q / h));
  m.en(en, () => v.en(en, () => {
    m.pon(new T.CylinderGeometry(R(h) - 0.05, R(0) - 0.05, h, 24, 1, true), ['#8f866e', '#b3a88e'], { y: h / 2 });
    for (let f = 0; f < filas; f++) {
      const q = (f + 0.5) * al, k = R(q), w = 2 * k * Math.tan(PI / N);
      for (let i = 0; i < N; i++) { const a = ((i + (f % 2) / 2) / N) * 2 * PI; m.pon(deMuro(w * 0.965, al * 0.93, 0.16, 0.045), f < 2 ? ['#a89d83', '#b3a88e', '#9d9379'][floor(az() * 3)] : SILLAR[floor(az() * 3.4)], { x: sin(a) * (k * cos(PI / N) - 0.02), y: q, z: cos(a) * (k * cos(PI / N) - 0.02), ry: a }); }
    }
    m.pon(new T.CylinderGeometry(r * 1.3, r * 1.02, 0.8, 12, 1), SILLAR[2], { y: h + 0.3 });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; sillar(m, 0.6, 0.7, 0.32, SILLAR[i % 2 ? 0 : 2], { x: sin(a) * r * 1.2, y: h + 1, z: cos(a) * r * 1.2, ry: a }); }
    chapitel(m, r * 1.12, 3.6, 6, 10, { y: h + 0.8, vuela: 0.06 });
    m.pon(new T.ConeGeometry(0.12, 0.7, 6), ORO, { y: h + 4.7 });
    ventanaArco(m, v, 0, h * 0.7, R(h * 0.7) + 0.03, 0.62, 1.2, SILLAR[3], 0);
    for (const [a, q] of [[1.15, 0.42], [-1.2, 0.8], [2.5, 0.62], [-2.4, 0.4]]) m.en({ ry: a }, () => v.en({ ry: a }, () => ventanaArco(m, v, 0, h * q, R(h * q) + 0.02, 0.42, 0.9, SILLAR[3], 0)));
    pendon(m, 0, h * 0.52, r * 1.14, 0.8, 1.7);
    // La hiedra: sube ladeada, ancha abajo y en hilos arriba.
    for (let i = 0; i < 46; i++) { const t = (i / 46) ** 1.15, a = 0.62 + (az() - 0.5) * mezcla(1.15, 0.24, t) + 0.35 * sin(t * 5), q = 0.35 + t * h * 0.78, k = mezcla(0.34, 0.15, t) * (0.8 + az() * 0.5); m.pon(new T.IcosahedronGeometry(k * 1.12, 0).rotateZ(i), i % 4 ? ['#2f6b37', '#6fae4c'] : ['#3c7d3c', '#93c860'], { x: sin(a) * (R(q) + 0.05), y: q, z: cos(a) * (R(q) + 0.05), ry: a, sz: 0.4 }); }
  }));
}
/** El cerco de dovelas de una puerta de arco, por fuera de su marco. */
export function cerco(m, x, z, w, h) {
  const r = w / 2 + 0.14, n = 7;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) sillar(m, 0.34 - (i % 2) * 0.08, (h - r) / 3 - 0.03, 0.2, SILLAR[(i + (s > 0 ? 1 : 0)) % 4], { x: x + s * (r + 0.1), y: ((i + 0.5) * (h - r)) / 3, z: z + 0.06, r: 0.03 });
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n) * PI;
    sillar(m, 0.3, i === 3 ? 0.44 : 0.32, 0.22, SILLAR[i === 3 ? 2 : i % 2], { x: x + cos(a) * (r + 0.1), y: h - r + sin(a) * (r + 0.1), z: z + 0.07, rz: a - PI / 2, r: 0.03 });
  }
}

// ── El tejado ──
const VETAS = [['#ffffff', 0], ['#c9d2e6', 0.35], ['#8fc0c9', 0.4], ['#d3b8e0', 0.3]].map(([c, k]) => [new T.Color(c), k]);
/** Un faldón de pizarra: cada laja es una cara apenas levantada, con su canto. Ocho triángulos donde la teja lleva veinticuatro. `veta`: a qué azul tira, de cuatro; así una
 * fila de casas no es una sola franja. Los tonos de la teja (`_tonos`) aquí no cuentan. `cuanto`: la parte ya puesta, del alero hacia arriba. */
export function faldon(w, largo, alto, _tonos, az, cuanto = 1, veta = 0) {
  const lejos = obra.detalle < 1, L = hypot(largo, alto), cols = round(w / (lejos ? 0.8 : 0.54)), filas = max(3, round(L / (lejos ? 0.85 : 0.6))), ny = largo / L, nz = alto / L;
  const pos = [], col = [], c = new T.Color(), desde = filas - round(filas * cuanto);
  for (let f = 0; f < filas; f++) for (let k = -1; k < cols; k++) {
    c.set(ANILES[floor(az() * 5)]).lerp(...VETAS[veta]).multiplyScalar(0.86 + az() * 0.26);
    const u0 = f / filas, u1 = min(1 + 0.05 / filas, (f + 1.06) / filas), d = f % 2 ? 0.5 : 0, x0 = max(-w / 2, -w / 2 + ((k + d) * w) / cols + 0.012), x1 = min(w / 2, -w / 2 + ((k + 1 + d) * w) / cols - 0.012);
    if (x1 - x0 < 0.03 || f < desde) continue;
    const p = (x, u, q) => [x, alto * (1 - u) + ny * q, largo * u + nz * q], A = p(x0, u0, 0.02), B = p(x1, u0, 0.02), C = p(x1, u1, 0.1), D = p(x0, u1, 0.1), E = p(x0, u1, 0), F = p(x1, u1, 0);
    pos.push(...D, ...C, ...B, ...D, ...B, ...A, ...E, ...F, ...C, ...E, ...C, ...D);
    for (let i = 0; i < 6; i++) c.toArray(col, col.length);
    c.multiplyScalar(0.5);
    for (let i = 0; i < 6; i++) c.toArray(col, col.length);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex([...Array(pos.length / 3).keys()]);
  g.computeVertexNormals();
  return { g, col };
}
/** El tejado: el mismo sitio y el mismo alero que el de teja, más empinado, con su cumbrera y dos remates dorados. */
export function tejado(m, w, d, alto, { a = 0.42, semi = 1 } = {}) {
  alto *= EMPINA;
  const az = semilla(semi * 97 + 5), largo = d / 2 + a, H = alto * (largo / (d / 2)), baja = -(H - alto), W = w + a * 1.5, an = atan2(H, largo), L = hypot(largo, H);
  for (const s of [1, -1]) {
    const { g, col } = faldon(W, largo, H, null, az, 1, semi % 4), ry = s > 0 ? 0 : PI;
    m.en({ y: baja + 0.06, ry }, () => m.pon(g, new Float32Array(col)));
    m.en({ y: baja, ry }, () => {
      m.caja(W, 0.12, L + 0.02, '#5a4636', { y: H / 2 - 0.02, z: largo / 2, rx: an });
      for (const x of [-1, 1]) m.bloque(0.2, 0.26, L + 0.16, VIGA, { x: (x * (W + 0.1)) / 2, y: H / 2 + 0.04, z: largo / 2, rx: an, r: 0.05 });
    });
  }
  m.caja(W + 0.1, 0.2, 0.26, '#223873', { y: baja + H + 0.1 });
  for (const s of [-1, 1]) m.pon(new T.ConeGeometry(0.13, 0.62, 6), ORO, { x: (s * W) / 2, y: baja + H + 0.5 }).esfera(0.13, ORO, { x: (s * W) / 2, y: baja + H + 0.2, n: 7 });
}
/** Cuánto más empinado que el de teja. */
export const EMPINA = 1.5;

// ── La casa ──
const cajas = new Map();
const caja = (w, h, d) => { const k = [w, h, d].join(); if (!cajas.has(k)) cajas.set(k, new T.BoxGeometry(w, h, d)); return cajas.get(k); };
/** La pared encalada sobre su zócalo de piedra: sillar a sillar solo al frente, que es donde se ve. `libre(x)`: ahí hay puerta. */
export function muros(m, { w, h, d, az, cal, lado, libre }) {
  m.pon(caja(w, h, d), (px) => (abs(px) > w / 2 - 0.02 ? lado : cal), { y: h / 2 }).caja(w + 0.12, 1.02, d + 0.12, SILLAR[1], { y: 0.5 });
  const n = round(w / 0.77), a = w / n;
  for (let f = 0; f < 2; f++) for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i + 0.5 + (f ? 0.25 : -0.05)) * a;
    if (!libre(x) && abs(x) < w / 2 - 0.2) sillar(m, a * 0.88, 0.42, 0.1, SILLAR[floor(az() * 4)], { x, y: 0.27 + f * 0.47, z: d / 2 + 0.07, r: 0.04 });
  }
}
/** Las vigas del frente: dos en las esquinas, una sobre la piedra y otra bajo el alero. Con `hueco`, la de abajo se corta a los lados de la puerta. */
export function vigas(m, w, h, z, hueco) {
  for (const s of [-1, 1]) sillar(m, 0.22, h - 1, 0.2, VIGA, { x: s * (w / 2 - 0.08), y: 1 + (h - 1) / 2, z: z - 0.02, r: 0.04 });
  const W = w / 2 + 0.05;
  for (const [a, b] of hueco ? [[-W, hueco[0] - hueco[1]], [hueco[0] + hueco[1], W]] : [[-W, W]]) if (b > a) m.bloque(b - a, 0.18, 0.16, VIGA, { x: (a + b) / 2, y: 1.06, z: z + 0.02, r: 0.03 });
  m.bloque(w + 0.1, 0.2, 0.18, VIGA, { y: h - 0.14, z: z + 0.02, r: 0.03 });
}
/** El hastial de un costado, con su entramado. */
export function hastial(m, s, { w, h, d, H, lado }) {
  const x = s * (w / 2 + 0.02);
  m.pon(prisma(d, H, 0.02), lado, { x: (s * (w - 0.02)) / 2, y: h - 0.001, ry: PI / 2 }).bloque(0.14, 0.2, d - 0.16, VIGA, { x, y: h, r: 0.03 }).bloque(0.14, H * 0.92, 0.2, VIGA, { x, y: h + H * 0.45, r: 0.03 });
  // Los tornapuntas suben abiertos y acaban debajo de la pizarra: un palmo más y asoman por el techo.
  const [z0, y0, a] = [0.12, 0.1, 0.62], L = (H - 0.24 - y0 - (2 * H * z0) / d) / (cos(a) + (2 * H * sin(a)) / d);
  for (const k of [-1, 1]) sillar(m, 0.12, L, 0.16, VIGA, { x, y: h + y0 + (L / 2) * cos(a), z: k * (z0 + (L / 2) * sin(a)), rx: k * a, r: 0.03 });
}
/** El color de una casa, encalado: en una pared de piedra los de siempre gritaban. Devuelve el del frente y el de los lados. */
export const encala = (color) => { const cal = mezclaColor(color, '#f4ead2', 0.42); return [cal, mezclaColor(cal, '#6b5a6e', 0.16)]; };
/** Un hastial al frente, sobre la puerta: la silueta picuda de las casas de arriba. */
export function buhardilla(m, v, x, y, z, cal, semi) {
  const g = 1.9, u = 2;
  m.pon(prisma(g, u, 1.5), cal, { x, y, z: z - 0.85 });
  for (const k of [-1, 1]) m.bloque(hypot(u, g / 2) + 0.42, 0.13, 2, ANILES[(semi + (k > 0 ? 1 : 0)) % 5], { x: x + k * (g / 4 + 0.1), y: y + u / 2 + 0.02, z: z - 0.68, rz: -k * atan2(u, g / 2), r: 0.03 });
  ventanaArco(m, v, x, y + 0.62, z - 0.06, 0.5, 0.78, VIGA, 0);
  m.pon(new T.ConeGeometry(0.09, 0.5, 6), ORO, { x, y: y + u + 0.4, z: z + 0.2 });
}
/** La chimenea, de piedra: `y`, la cumbrera. */
export const chimeneaDe = (m, x, y, z) => m.bloque(0.78, 2.6, 0.78, SILLAR[1], { x, y: y - 0.1, z, r: 0.06 }).bloque(1, 0.22, 1, SILLAR[2], { x, y: y + 1.2, z, r: 0.05 }).cil(0.2, 0.17, 0.3, '#4b3a33', { x, y: y + 1.42, z, n: 8 });
/** Una casa del pueblo, con lo suyo en la fachada (`extra`). */
export function casa(m, v, o) {
  const { x, z, ry = 0, w = 5.4, d = 4.6, h = 2.75, alto = 1.95, color, semi = 1, puertaEn = 0, pc = MAD, postigos, flores = true, chimenea, vidrios = [-1, 1], extra, vive } = o;
  const az = semilla(semi * 31 + 7), y = o.y ?? altura(x, z + (d / 2) * cos(ry)) + 0.02, [cal, lado] = encala(color), Z = d / 2, H = alto * EMPINA, en = { x, y, z, ry };
  m.en(en, () => v.en(en, () => {
    m.caja(w + 0.16, 1.6, d + 0.16, '#978c78', { y: -0.72 });
    muros(m, { w, h, d, az, cal, lado, libre: (q) => abs(q - puertaEn) < 0.85 });
    vigas(m, w, h, Z);
    for (const s of [-1, 1]) {
      hastial(m, s, { w, h, d, H, lado });
      ventana(m, v, s * (w / 2 + 0.01), 1.75, 0, 0.8, 0.9, VIGA, { ry: (s * PI) / 2 });
    }
    m.en({ y: h - 0.02 }, () => tejado(m, w, d, alto, { semi }));
    const punto = (px, py, pz) => new T.Vector3(px, py, pz).applyMatrix4(m.m).toArray(), za = Z + 0.62;
    ALEROS.push([punto(-w / 2 - 0.4, h - 0.46, za), punto(w / 2 + 0.4, h - 0.46, za)]);
    if (vive) TECHOS[vive] = { cumbre: punto(0, h - 0.02 + H, 0)[1], cuesta: H / (d / 2) };
    PUERTAS.push([...punto(puertaEn, 1.42, Z + 0.2), ry]);
    const de = m.partes.length;
    puerta(m, puertaEn, Z, 0.95, 1.95, pc, { enArco: true, marco: '#8f7452' });
    if (vive) viveEn(vive, de, punto(puertaEn, 1.1, Z + 0.1));
    cerco(m, puertaEn, Z, 0.95, 1.98);
    for (const s of vidrios) {
      const vx = puertaEn * 0.2 + s * (w / 2 - 1.05);
      ventanaArco(m, v, vx, 1.75, Z + 0.01, 0.78, 1.02, VIGA, 0);
      if (postigos) for (const k of [-1, 1]) postigo(m, vx + k * 0.72, 1.7, Z + 0.05, mezclaColor(color, '#2c3350', 0.35), 0);
      if (flores) { m.bloque(1.2, 0.26, 0.34, '#7a5236', { x: vx, y: 1, z: Z + 0.26, r: 0.05 }); mata(m, vx, 1.08, Z + 0.28, 0.6, az, FLORES, 7); }
    }
    if (!extra) buhardilla(m, v, puertaEn, h + 0.5, Z, cal, semi); // donde hay letrero, no
    if (chimenea) chimeneaDe(m, chimenea, h + H, -0.7);
    if (!extra && semi % 2) pendon(m, puertaEn + (puertaEn > 0 ? -1 : 1) * 1.02, h - 0.3, Z + 0.22, 0.5, 1.25);
    extra?.({ w, d, h, az });
  }));
}

// ── Las casas que llegan con cada etapa (barrio.js) ──
/** El cuerpo de una casa nueva, con la misma obra que las de siempre. `hueco`: dónde está su puerta y cuánto se abre a cada lado. */
export function cuerpo(m, { w, h, d, alto, color, semi = 1, hueco }) {
  const [cal, lado] = encala(color);
  muros(m, { w, h, d, az: semilla(semi * 31 + 7), cal, lado, libre: (x) => abs(x - hueco[0]) < hueco[1] + 0.12 });
  vigas(m, w, h, d / 2, hueco);
  for (const s of [-1, 1]) hastial(m, s, { w, h, d, H: alto * EMPINA, lado });
}
/** En el hastial van las vigas a la vista: aquí no hay ojo de buey. */
export function ojo(_m, _v, _s, _c) {}
/** La puerta de una casa nueva, con su cerco de piedra: de dovelas si es de arco; si no, dos jambas y un dintel. */
export function portal(m, x, z, w, h, color, o) {
  puerta(m, x, z, w, h, color, { ...o, marco: '#8f7452' });
  if (o?.enArco) { cerco(m, x, z, w, h + 0.03); return; }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) sillar(m, 0.36 - (i % 2) * 0.1, h / 4 - 0.03, 0.2, SILLAR[(i + (s > 0 ? 1 : 0)) % 4], { x: x + s * (w / 2 + 0.3), y: ((i + 0.5) * h) / 4, z: z + 0.06, r: 0.03 });
  m.bloque(w + 0.96, 0.32, 0.24, SILLAR[2], { x, y: h + 0.26, z: z + 0.07, r: 0.04 });
}
/** La torre del cuartel, de piedra, hasta la altura `y`, y su punta de pizarra sobre la campana. */
export function torreDeVigia(m, y) {
  const az = semilla(119);
  m.caja(2.1, y + 1.5, 2.1, SILLAR[1], { y: (y - 1.5) / 2 });
  for (const ry of [0, PI / 2, PI, -PI / 2]) m.en({ ry }, () => { for (let i = 0; i < 9; i++) { const f = i * 0.85 + 0.35, x = (az() - 0.5) * 1.2; if (abs(f - 3.9) > 0.85 && abs(f - 6.9) > 0.85) sillar(m, 0.62, 0.36, 0.1, SILLAR[floor(az() * 4)], { x, y: f, z: 1.06, r: 0.04 }); } });
  m.bloque(2.4, 0.3, 2.4, SILLAR[2], { y: 8.1, r: 0.06 }).bloque(2.3, 0.26, 2.3, SILLAR[2], { y: 5.7, r: 0.06 });
}
export const puntaDeVigia = (m) => { m.en({ ry: PI / 4 }, () => chapitel(m, 1.75, 2.1, 4, 4, { y: 9.74 })); m.pon(new T.ConeGeometry(0.1, 0.5, 6), ORO, { y: 12 }); };
/** El carro de agua, asomado al portón del cuartel: un tonel con aros sobre dos ruedas de radios, su bomba de mano y dos faroles. */
export function cocheDeBomberos(m, v) {
  const R = VINO, HIERRO = '#33424e';
  m.bloque(1.7, 0.16, 2.3, VIGA, { y: 0.72, r: 0.04 });
  m.en({ y: 1.42, z: -0.1, rx: PI / 2 }, () => {
    m.torno([[0, -0.95], [0.5, -0.95], [0.62, -0.5], [0.66, 0], [0.62, 0.5], [0.5, 0.95], [0, 0.95]], R, { n: 22 });
    for (const y of [-0.72, -0.26, 0.26, 0.72]) { const r = 0.665 - 0.2 * abs(y) ** 2.2; m.torno([[r, y - 0.06], [r + 0.03, y], [r, y + 0.06]], ORO, { n: 22 }); }
  });
  m.cil(0.2, 0.2, 0.05, ORO, { y: 1.42, z: 0.87, rx: PI / 2, n: 14 }).cil(0.06, 0.06, 0.26, ORO, { y: 1.2, z: 0.96, rx: PI / 2, n: 8 });
  for (const s of [-1, 1]) {
    m.en({ x: s * 1, y: 0.56, z: 0.35, ry: PI / 2 }, () => {
      m.pon(new T.TorusGeometry(0.5, 0.07, 7, 24), HIERRO).cil(0.12, 0.12, 0.2, ORO, { rx: PI / 2, n: 10 });
      for (let i = 0; i < 4; i++) m.caja(0.07, 0.98, 0.07, MAD, { rz: (i * PI) / 4 });
    });
    m.cil(0.035, 0.035, 0.6, HIERRO, { x: s * 0.72, y: 1.05, z: 1.08, n: 6 }).torno([[0, 0.26], [0.16, 0.12], [0, 0.12]], HIERRO, { x: s * 0.72, y: 1.5, z: 1.08, n: 8 });
    v.cil(0.12, 0.09, 0.24, '#fff0b8', { x: s * 0.72, y: 1.48, z: 1.08, n: 8 });
  }
  // La bomba, encima: el cuerpo de bronce y el balancín.
  m.cil(0.15, 0.18, 0.44, ORO, { y: 2.24, z: -0.1, n: 12 }).bloque(1.7, 0.09, 0.09, VIGA, { y: 2.46, z: -0.1, rz: 0.12, r: 0.03 });
  for (const s of [-1, 1]) m.cil(0.05, 0.05, 0.5, ORO, { x: s * 0.82, y: 2.46 + s * 0.1, z: -0.1, rx: PI / 2, n: 8 });
}

// ── Lo demás del pueblo ──
/** El remate del campanario, sobre una torre de medio ancho `R`: la aguja de pizarra y sus cuatro pináculos. Devuelve cuánto más arriba que la cúpula quedan la esfera y la cruz. */
export function remate(m, R, _F) {
  chapitel(m, R * 1.24, 4.9, 7, 8, { y: 10.05, p: 1.08, ry: PI / 8 });
  for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.42, 0.8, 0.42, SILLAR[2], { x: a * R, y: 10.35, z: b * R, r: 0.05 }).pon(new T.ConeGeometry(0.34, 1, 4, 1).rotateY(PI / 4), ORO, { x: a * R, y: 11.2, z: b * R });
  return 2.88;
}
/** El techo del kiosco, en punta: su perfil, para un kiosco de radio `R`, y cuánto más alta que la de siempre queda su punta. */
export const KIOSCO = { perfil: (R) => [[R + 0.75, 0], [R * 0.86, 0.72], [R * 0.5, 1.7], [R * 0.2, 2.9], [0.12, 3.7]], punta: 1.1 };
/** El pretil almenado del puente del tren, a la distancia `z` de la vía y sobre un tramo de `L`: `y`, la altura de la vía. */
export function baranda(m, L, z, y, P, PC) {
  m.caja(L, 0.36, 0.2, PC, { y: y + 0.02, z });
  for (let k = 0; k < 6; k++) m.caja(0.5, 0.92, 0.26, P, { x: -L / 2 + (k + 0.5) * (L / 6), y: y + 0.03, z });
}
/** Las dos torres redondas de las orillas del pueblo, los banderines, los pendones de los faroles y los mojones donde empieza el camino. */
export function adornaPlaza(m, v, hal) {
  const y = PISO + 3.9;
  banderola(m, [-36.9, y, 95.7], [-29.1, y, 95.6], 0.75, 14);
  banderola(m, [-29.1, y, 95.6], [-22.4, y, 97.3], 0.65, 12);
  for (const [x, z] of [[-47.6, 95.6], [-36.9, 95.7], [-29.1, 95.6], [-22.4, 97.3], [-58.4, 107.5], [-19.2, 105.4]]) pendon(m, x + 0.62, PISO + 3.5, z + 0.05, 0.56, 1.35);
  for (const [x, z] of [[-11.5, 93.9], [-7.6, 97.4]]) mojon(m, v, hal, x, z);
  torreon(m, v, -13.2, 78.5, 1.9, 7.6, 0.1);
  torreon(m, v, -86.5, 69, 2, 8.4, 0.35);
}
/** Las dos torrecitas de los lados de la escuela, que mide `W` por `D`. */
export function adornaEscuela(m, W, D) {
  for (const s of [-1, 1]) {
    const x = s * (W / 2 + 0.1), z = D / 2 - 0.1;
    for (let f = 0; f < 5; f++) m.pon(new T.CylinderGeometry(0.66, 0.7, 1.1, 10, 1, true), SILLAR[f % 3], { x, y: -0.6 + f * 1.1, z });
    m.cil(0.86, 0.72, 0.3, SILLAR[2], { x, y: 4.5, z, n: 10 });
    m.en({ x, z }, () => chapitel(m, 0.88, 2.32, 4, 8, { y: 4.62 }));
    m.pon(new T.ConeGeometry(0.09, 0.5, 6), ORO, { x, y: 7.1, z });
  }
}
