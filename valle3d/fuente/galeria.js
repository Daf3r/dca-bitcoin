// La Galería del valle (493): el telar, el atril, la losa de la orilla, los cantos del río, el río de los meses y lo que llevan los ositos en
// sus retratos. No entra en la app: son las fotos de `galeria.json` y `galeria-objetos.json`, que corta `fotos.py`.
// Lo que va de frente (el telar, el atril) se mide en unidades de la lámina: 640 × 480, con el cero en el centro y la «y» hacia arriba.
import * as T from 'three';
import { brillo } from './camino.js';
import { mate } from './materiales.js';
import { follaje } from './pueblo.js';
import { fbm, mezcla, mezclaColor, Modelo, paso, ruido, semilla } from './util.js';
import { pino } from './vegetacion.js';

const { PI, cos, sin, hypot, abs, min, max } = Math;
const MAD = '#a4683e', MAD2 = '#85502f', MAD3 = '#c58a55', ORO = '#ffc24a', CREMA = '#f7e6c4', HIERRO = '#2b3f4c';
export const ANIL = ['#7fa9cf', '#3f72ab', '#25508a', '#173566'];
const malla = (m, op) => {
  const g = new T.Mesh(m.geometria(), mate(op));
  g.castShadow = g.receiveShadow = true;
  return g;
};
const luz = (v) => new T.Mesh(v.geometria(), brillo({ vertexColors: true }));

// ── La manta: el telar ──
/** Una madeja colgada: un manojo de hilos en vuelta larga, con su amarre. */
function madeja(m, x, y, z, color, s = 1) {
  m.en({ x, y, z, s }, () => {
    for (const [dx, dz, r] of [[0, 0, 5.2], [2.4, 2.6, 4.2], [-2.6, 2.2, 4.2]]) {
      const l = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 2 * PI; return [dx + sin(a) * (7.4 + 1.6 * max(0, -cos(a))), -26 + cos(a) * 27, dz]; });
      m.tubo(l, r, (px, py, pz) => (sin(px * 1.9 + py * 0.55 + pz * 2) > 0.2 ? color[0] : color[1]), { cerrado: true, n: 12, tramos: 60 });
    }
    m.torno([[8.6, -3.4], [10.4, 0], [8.6, 3.4]], color[2], { y: -25, sz: 0.62, n: 26 });
  });
}
/** Un ovillo: la bola y las vueltas de hilo, cruzadas. */
function ovillo(m, x, y, z, r, [a, b]) {
  m.en({ x, y, z, s: r }, () => {
    m.esfera(0.95, b, { n: 34 });
    for (let k = 0; k < 7; k++) m.en({ rx: 0.5 + k * 0.42, rz: k * 0.9, ry: k * 1.3 }, () => {
      for (const [d, R] of [[-0.24, 0.94], [-0.08, 0.985], [0.08, 0.985], [0.24, 0.94]]) m.pon(new T.TorusGeometry(R, 0.062, 7, 46), k % 2 ? a : b, { z: d });
    });
  });
}
function telar() {
  const m = new Modelo(), az = semilla(7), veta = (x, y, z) => (sin(y * 0.17 + sin(y * 0.05) * 3 + x * 0.6) > 0.55 ? MAD2 : MAD);
  for (const l of [-1, 1]) {
    m.bloque(22, 446, 22, MAD, { x: l * 236, y: 4, r: 4 }).bloque(4, 420, 1.6, MAD3, { x: l * 236, y: 4, z: 11.4, r: 0.7 });
    m.bloque(34, 16, 96, MAD2, { x: l * 236, y: -224, z: 6, r: 5 });
    m.torno([[0, 0], [9, 0], [12, 4], [8, 9], [10, 15], [7, 22], [0, 25]], MAD3, { x: l * 236, y: 226, n: 26 });
    for (const y of [196, -178]) m.cil(21, 21, 9, MAD2, { x: l * 252, y, rz: PI / 2, n: 26 }).cil(8, 8, 12, ORO, { x: l * 254, y, rz: PI / 2, n: 20 });
  }
  // El rodillo de arriba, con lo ya tejido enrollado, y el de abajo, con la urdimbre.
  m.cil(11, 11, 520, MAD, { y: 196, rz: PI / 2, n: 24 }).cil(11, 11, 520, MAD, { y: -178, rz: PI / 2, n: 24 });
  const rollo = new T.CylinderGeometry(20, 20, 432, 72, 216);
  m.pon(rollo, (x, y, z) => {
    const u = ((y + 216) / 18) % 1, v = Math.atan2(z, x) / 0.52, d = abs(u - 0.5) * 2 + abs((v - Math.floor(v)) - 0.5) * 2;
    return abs(abs(y) - 208) < 3 ? '#f1dfb8' : d < 0.42 ? '#ffd27a' : d < 0.78 ? '#e9f0f2' : abs(u - 0.5) > 0.44 ? '#4b7db2' : '#24508a';
  }, { y: 196, rz: PI / 2 });
  m.cil(15, 15, 432, (x, y) => (Math.floor(y / 2.4) % 2 ? '#f3e2bf' : '#d9c299'), { y: -178, rz: PI / 2, n: 40 });
  // La urdimbre: hilo junto a hilo.
  for (let i = 0; i < 133; i++) {
    const x = -211 + i * 3.2;
    m.cil(1.15, 1.15, 352, i % 2 ? '#f6e7c8' : '#e2cda3', { x: x + (az() - 0.5) * 0.3, y: 10, z: i % 2 ? 1.6 : 0, n: 6 });
  }
  // Las varas que separan los hilos y el peine, con sus dos mangos.
  for (const y of [-128, -144]) m.cil(3.4, 3.4, 462, MAD3, { y, z: 1, rz: PI / 2, n: 14 });
  // Las madejas, en sus clavijas.
  [[-236, 118, ['#8fb7da', '#6f9cc6', '#5a86b3']], [-236, 28, ['#3f72ab', '#2f5c93', '#24497a']], [236, 118, ['#1f4478', '#173566', '#102650']]].forEach(([x, y, c]) => {
    m.cil(2.6, 3.4, 18, MAD3, { x, y: y + 3, z: 18, rx: PI / 2 - 0.2, n: 14 });
    madeja(m, x, y, 21, c, 1.12);
  });
  return malla(m);
}
/** La canasta de los ovillos. */
function canasta() {
  const m = new Modelo(), R = (y) => 34 + y * 0.24;
  for (let f = 0; f < 9; f++) for (let k = 0; k < 40; k++) {
    const a = (k / 40) * 2 * PI, y = 3 + f * 4.4;
    m.bloque(5.6, 4.6, 3, (k + f) % 2 ? '#d9a25c' : '#b97f41', { x: cos(a) * (R(y) + ((k + f) % 2 ? 0.9 : -0.6)), y, z: sin(a) * (R(y) + ((k + f) % 2 ? 0.9 : -0.6)), ry: PI / 2 - a, r: 1.4 });
  }
  m.pon(new T.TorusGeometry(R(42), 3.2, 12, 60), '#c58b4a', { y: 42, rx: PI / 2 }).cil(R(0) - 2, R(30) - 2, 32, '#7f5126', { y: 16, n: 30 });
  const C = [['#8fb7da', '#6f9cc6'], ['#3f72ab', '#2f5c93'], ['#f7e6c4', '#dcc69c'], ['#24508a', '#173566'], ['#f39a45', '#d97b27']];
  [[-15, 44, 12, 17, 0], [17, 45, 13, 16, 3], [1, 50, -10, 18, 2], [2, 62, 10, 13, 4], [-20, 48, -14, 15, 1], [21, 48, -13, 15, 0]].forEach(([x, y, z, r, c]) => { ovillo(m, x, y, z, r, C[c]); });
  return malla(m);
}

// ── La partitura: el atril ──
function atril() {
  const G = new T.Group(), m = new Modelo(), W = 340, H = 440;
  m.en({ x: -62, y: 8 }, () => {
    // El tablero y su marco; la repisa, con un lápiz.
    m.bloque(W + 30, H + 26, 10, MAD2, { y: 2, z: -12, r: 5 });
    for (const l of [-1, 1]) m.bloque(12, H + 34, 16, MAD, { x: l * (W / 2 + 12), y: 4, z: -8, r: 4 });
    m.bloque(W + 52, 13, 18, MAD, { y: H / 2 + 14, z: -8, r: 5 });
    m.bloque(W + 60, 13, 44, MAD, { y: -H / 2 - 9, z: 12, r: 5 }).bloque(W + 60, 5, 6, MAD3, { y: -H / 2 - 4, z: 34, r: 2 });
    m.en({ x: 96, y: -H / 2 + 1, z: 25, rz: PI / 2 + 0.02 }, () => m.cil(3.1, 3.1, 78, '#f0812e', { n: 6 }).cil(0.5, 3.1, 9, '#f3d9b1', { y: -43.4, n: 12 }).cil(0.2, 1, 3, '#2b3340', { y: -47.6, n: 8 }).cil(3.3, 3.3, 5, '#c9ccd2', { y: 40, n: 14 }).cil(3, 3, 7, '#e98b8b', { y: 46, n: 14 }));
    for (const x of [-92, 92]) m.bloque(22, 20, 9, '#d9a441', { x, y: H / 2 + 2, z: 2, r: 4 }).cil(3, 3, 4, '#8a6420', { x, y: H / 2 + 5, z: 7, rx: PI / 2, n: 14 });
  });
  G.add(malla(m));
  // La hoja: apenas curva, con otra debajo.
  const hoja = (w, h, z, c, dx, dy, rz) => {
    const g = new T.PlaneGeometry(w, h, 40, 50), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w, v = p.getY(i) / h; p.setZ(i, 3.2 * (1 - 4 * u * u) * 0.5 + 5 * paso(0.36, 0.5, u) * paso(0.3, 0.5, -v)); }
    g.computeVertexNormals();
    // La luz del papel va puesta a mano: así la tinta se lee igual en toda la hoja.
    const q = new Modelo().pon(g, (x, y) => mezclaColor(c, '#e9d6ac', 0.1 + 0.42 * paso(0.1, 1, 0.5 - y / h * 0.7 - x / w * 0.5)), { x: -62 + dx, y: 8 + dy, z, rz });
    return new T.Mesh(q.geometria(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }));
  };
  G.add(hoja(W - 2, H - 2, -5, '#d9c292', 3, -2, -0.006), hoja(W - 4, H - 4, -1, '#fff5dd', 0, 0, 0));
  return G;
}

// ── Las piedras: la losa y los cantos ──
/** Una piedra lamida por el río: óvalo aplastado, con su asiento plano, y la veta dorada si es de las extra. */
const TONOS = [['#8d969c', '#b9c1c3'], ['#b7a58c', '#ddcfb6'], ['#6f7f8c', '#9fb0ba'], ['#a98875', '#d3b5a0'], ['#8f9a86', '#bcc6ae'], ['#c9bda6', '#ece3d0'], ['#7a7480', '#a9a2ad'], ['#9b8f84', '#c8bcae']];
const MOLDE = [[1, 0.6], [1, 0.52], [1, 0.66], [1, 0.56], [1, 0.62], [1, 0.5], [1, 0.7], [1, 0.58]];
function canto(k = 0, veta = false) {
  const g = new T.SphereGeometry(1, 220, 150), p = g.attributes.position, [c0, c1] = TONOS[k].map((c) => new T.Color(c)), alto = MOLDE[k][1], col = new Float32Array(p.count * 3), c = new T.Color(), oro = new T.Color('#ffc13d'), oro2 = new T.Color('#fff0b0');
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = fbm(x * 1.4 + 9 * k + y, z * 1.4 + y * 1.2 + k * 3, 3) - 0.5, fino = fbm(x * 9 + k * 5 + z * 3, y * 11 + z * 6, 3);
    // La veta: una banda ondulada que da la vuelta, un poco hundida.
    const d = abs(y * 0.9 + x * (k % 2 ? 0.42 : -0.36) + 0.12 * sin(x * 5 + k) + 0.05 * sin(x * 13) - 0.02), oroK = veta ? 1 - paso(0.045, 0.085, d) : 0;
    c.copy(c0).lerp(c1, paso(0.25, 0.8, fino * 0.55 + (y * 0.5 + 0.5) * 0.5));
    const mota = ruido(x * 26 + k * 7, y * 30 + z * 22);
    if (mota > 0.83) c.multiplyScalar(0.8); else if (mota < 0.14) c.lerp(new T.Color('#ffffff'), 0.22);
    if (oroK) c.lerp(oro.clone().lerp(oro2, paso(0.03, 0, d)), oroK);
    c.toArray(col, i * 3);
    const s = 1 + n * 0.15 - oroK * 0.012, q = Math.pow(abs(y), 0.86) * Math.sign(y);
    x *= s; z *= s * 0.86; y = q * s * alto;
    p.setXYZ(i, x * 50, max(y, -alto * 0.86) * 50, z * 50);
  }
  g.computeVertexNormals();
  const m = new Modelo().pon(g, col, { ry: 0.3 * k });
  return malla(m);
}
/** La losa plana donde se levantan las torres. */
function losa(w = 330, h = 44, d = 150) {
  const g = new T.SphereGeometry(1, 160, 90), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const n = 1 + 0.16 * (fbm(x * 2.2 + 3, z * 2.2 + y, 3) - 0.5), k = Math.pow(abs(x) ** 3.4 + abs(z) ** 3.4, -1 / 3.4) * hypot(x, z) || 1;
    x *= mezcla(1, k, 0.8) * n; z *= mezcla(1, k, 0.6) * n;
    y = y > 0 ? min(y * 1.9, 0.5) + 0.02 * n : y;
    p.setXYZ(i, (x * w) / 2, (y - 0.5) * h, (z * d) / 2);
  }
  g.computeVertexNormals();
  return malla(new Modelo().pon(g, (x, y, z) => { const f = fbm(x * 0.035 + 4, z * 0.05 + y * 0.09, 3); return mezclaColor(mezclaColor('#87919a', '#b4b8b4', paso(0.3, 0.68, f)), '#e6ddc8', 0.3 * paso(-6, 0, y)); }));
}

// ── El viaje: el río de los meses ──
/** Por dónde baja el río, en metros, visto desde arriba: tres vueltas y la laguna. */
const CAUCE = [[-96, -52], [-70, -45], [-46, -32], [-30, -28.5], [-10, -29.5], [12, -28], [27, -23], [32, -14], [24, -6], [8, -3.6], [-10, -4.6], [-26, -1.5], [-32, 7], [-25, 16], [-9, 19.5], [9, 18.6], [25, 21], [40, 29], [60, 44]];
const curva = new T.CatmullRomCurve3(CAUCE.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal');
export const LINEA = curva.getSpacedPoints(420);
/** Los doce embarcaderos: en qué punto del río están y a qué orilla (-1, la de arriba). */
export const PUERTOS = [[-33, -1], [-14, -1], [5, -1], [21, -1], [17, -1], [1, -1], [-14, -1], [-27, -1], [-20, 1], [-3, 1], [13, 1], [29, 1]];
/** A qué distancia queda el centro del río y por qué parte del recorrido va. */
const deRio = (x, z) => {
  let d = 1e9, i = 0;
  for (let k = 0; k < LINEA.length; k += 3) { const q = (LINEA[k].x - x) ** 2 + (LINEA[k].z - z) ** 2; if (q < d) { d = q; i = k; } }
  let mejor = Infinity, en = i;
  for (let k = max(0, i - 3); k < min(LINEA.length - 1, i + 3); k++) {
    const a = LINEA[k], b = LINEA[k + 1], ux = b.x - a.x, uz = b.z - a.z, u = min(1, max(0, ((x - a.x) * ux + (z - a.z) * uz) / (ux * ux + uz * uz))), q = hypot(a.x + ux * u - x, a.z + uz * u - z);
    if (q < mejor) { mejor = q; en = k + u; }
  }
  return [mejor, en];
};
const ANCHO = 4.7;
const suelo = (x, z) => {
  const [d] = deRio(x, z), lomas = 2.4 * fbm(x * 0.045 + 5, z * 0.05 + 2, 3) + 5 * paso(-44, -70, z);
  return mezcla(-1.5, 0.5 + lomas * paso(ANCHO + 1.5, ANCHO + 9, d), paso(ANCHO - 1.4, ANCHO + 1.6, d));
};
/** Dónde está cada embarcadero: el farol, el muelle y la canoa. Sale de buscar en la curva el tramo de cada vuelta. */
export function puerto(i) {
  const [x, lado] = PUERTOS[i], vuelta = i < 4 ? (z, va) => va > 0 && z < -18 : i < 8 ? (_, va) => va < 0 : (z, va) => va > 0 && z > 8;
  let k = -1;
  for (let j = 1; j < 420; j++) if (vuelta(LINEA[j].z, LINEA[j + 1].x - LINEA[j - 1].x) && (k < 0 || abs(LINEA[j].x - x) < abs(LINEA[k].x - x))) k = j;
  const p = LINEA[k], t = LINEA[k + 1].clone().sub(LINEA[k - 1]).normalize(), n = new T.Vector3(-t.z, 0, t.x);
  if (n.z * lado < 0) n.negate();
  return { p, t, n, k, giro: Math.atan2(t.x, t.z) };
}
/** El letrero del embarcadero `i`: a la derecha en las dos vueltas de arriba, a la izquierda en la de abajo. */
export function letrero(i) {
  const { p, n } = puerto(i), l = i < 8 ? 5.4 : -5.4;
  return [p.x + n.x * (ANCHO + 2.4) + l, p.z + n.z * (ANCHO + 2.4) + (i < 8 ? 0.6 : 0.4)];
}
function rio() {
  const G = new T.Group(), g = new T.PlaneGeometry(260, 250, 520, 500).rotateX(-PI / 2).translate(0, 0, -58), p = g.attributes.position;
  const col = new Float32Array(p.count * 3), c = new T.Color(), PASTO = ['#5d9a57', '#76ae5e', '#4c8a55'].map((v) => new T.Color(v)), ARENA = new T.Color('#e3c48e'), HONDO = new T.Color('#3f6f7f');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = suelo(x, z), [d] = deRio(x, z), f = fbm(x * 0.13, z * 0.15, 3);
    p.setY(i, y);
    c.copy(PASTO[0]).lerp(f > 0.5 ? PASTO[1] : PASTO[2], abs(f - 0.5) * 3.4);
    c.lerp(ARENA, 1 - paso(ANCHO + 0.6, ANCHO + 2.1 + 1.2 * ruido(x * 0.4, z * 0.4), d));
    if (y < -0.2) c.lerp(HONDO, 0.7);
    c.toArray(col, i * 3);
  }
  g.computeVertexNormals();
  G.add(malla(new Modelo().pon(g, col)));
  // El agua: del turquesa de la orilla al azul del centro, con vetas que siguen la corriente.
  const a = new T.PlaneGeometry(190, 130, 950, 650).rotateX(-PI / 2), q = a.attributes.position, ca = new Float32Array(q.count * 3), A0 = new T.Color('#93e0d8'), A1 = new T.Color('#41aec4'), A2 = new T.Color('#2b8db4'), BL = new T.Color('#f2fbf6');
  for (let i = 0; i < q.count; i++) {
    const x = q.getX(i), z = q.getZ(i);
    const [d, k] = abs(x) < 95 ? deRio(x, z) : [99, 0];
    c.copy(A0).lerp(A1, paso(ANCHO - 0.4, ANCHO - 2.2, d)).lerp(A2, paso(ANCHO - 2, 0.6, d));
    // Las vetas de la corriente: largas y finas, a cada lado del centro.
    const e = LINEA[Math.floor(k)], f = LINEA[min(420, Math.floor(k) + 1)], l = (x - e.x) * (f.z - e.z) - (z - e.z) * (f.x - e.x) > 0 ? 1 : -1, s = ruido(k * 0.11 + 3, d * l * 2.6 + 40);
    c.lerp(BL, 0.42 * paso(0.72, 0.84, s) * paso(ANCHO - 0.7, ANCHO - 1.6, d));
    if (abs(d - (ANCHO - 0.12) - 0.25 * sin(k * 0.9)) < 0.16) c.lerp(BL, 0.85);
    c.toArray(ca, i * 3);
  }
  const agua = new T.Mesh(new Modelo().pon(a, ca, { y: -0.34 }).geometria(), mate());
  agua.receiveShadow = true;
  G.add(agua);
  // Los muelles y sus faroles.
  const m = new Modelo();
  for (let i = 0; i < 12; i++) {
    const { p: o, n } = puerto(i), az = semilla(60 + i), x = o.x + n.x * (ANCHO + 0.4), z = o.z + n.z * (ANCHO + 0.4), ry = Math.atan2(n.x, n.z);
    m.en({ x, z, y: 0.55, ry }, () => {
      for (let k = 0; k < 8; k++) m.bloque(3 + az() * 0.16, 0.16, 0.62, [MAD3, '#b97c45', '#d5a068'][k % 3], { z: -2.1 + k * 0.68, x: (az() - 0.5) * 0.08, r: 0.05 });
      for (const l of [-1, 1]) for (const zz of [-2.2, 0.6]) m.cil(0.22, 0.2, 2.6, MAD2, { x: l * 1.42, y: -0.6, z: zz, n: 10 }).esfera(0.22, '#ecd7ad', { x: l * 1.42, y: 0.72, z: zz, sy: 0.5, n: 10 });
      // El farol: alto, para que su luz se vea desde lejos.
      m.cil(0.26, 0.17, 5.4, HIERRO, { x: 2.5, y: 2.2, z: 1.4, n: 12 }).torno([[0, 0], [0.62, 0], [0.55, 0.3], [0.2, 0.5], [0, 0.5]], HIERRO, { x: 2.5, y: -0.45, z: 1.4, n: 16 });
      m.torno([[0, 5.1], [0.5, 5.1], [0.58, 5.8], [0.5, 6.5], [0, 6.5]], '#a9b9bd', { x: 2.5, z: 1.4, n: 18 });
      m.torno([[0, 0], [0.62, 0], [0.7, 0.16], [0.5, 0.3], [0, 0.3]], HIERRO, { x: 2.5, y: 4.8, z: 1.4, n: 18 }).torno([[0, 0], [0.94, 0], [0.9, 0.2], [0.24, 0.8], [0.16, 1.04], [0, 1.1]], HIERRO, { x: 2.5, y: 6.5, z: 1.4, n: 18 });
      for (let k = 0; k < 4; k++) { const e = PI / 4 + (k * PI) / 2; m.cil(0.06, 0.06, 1.5, ORO, { x: 2.5 + cos(e) * 0.62, y: 5.8, z: 1.4 + sin(e) * 0.62, n: 6 }); }
    });
    // Su letrero, en blanco: el mes lo escribe la app.
    const [lx, lz] = letrero(i);
    m.en({ x: lx, z: lz, y: suelo(lx, lz) }, () => {
      for (const l of [-1, 1]) m.bloque(0.42, 3.4, 0.42, MAD2, { x: l * 1.7, y: 1.1, z: -0.2, r: 0.1 });
      m.en({ y: 2.7, rx: -0.6 }, () => m.bloque(5.7, 2.5, 0.42, '#c08a55', { r: 0.18 }).bloque(5.2, 2.0, 0.2, '#e7c08a', { z: 0.2, r: 0.1 }));
    });
  }
  G.add(malla(m));
  // Los árboles, los juncos y las piedras, lejos de los muelles.
  const b = new Modelo(), az = semilla(19), ocupado = Array.from({ length: 12 }, (_, i) => { const { p: o, n } = puerto(i); return [o.x + n.x * 8, o.z + n.z * 8, 6.4]; }), P = pino(11), VERDE = [['#3d7f3f', '#86c35c'], ['#34754a', '#74b566'], ['#c8741f', '#ffb544'], ['#2f6e4c', '#69ab66']];
  // Delante de cada farol no crece nada: la cámara mira desde el sur.
  for (let i = 0; i < 12; i++) { const { p: o, n } = puerto(i); const [a, b] = letrero(i); ocupado.push([o.x, o.z + 8, 5.5], [o.x + n.x * 6, o.z + n.z * 6 + 5, 5], [a, b + 3, 4.6]); }
  for (let i = 0, n = 0; i < 9000 && n < 560; i++) {
    const x = mezcla(-110, 110, az()), z = mezcla(-160, 44, az()), [d] = deRio(x, z), r = 1.7 + az() * 1.2;
    if (d < ANCHO + 2.6 + r || ocupado.some(([a, e, k]) => (a - x) ** 2 + (e - z) ** 2 < (k + r) ** 2) || fbm(x * 0.05 + 8, z * 0.05, 2) < 0.4) continue;
    ocupado.push([x, z, r * 0.62]);
    n++;
    const y = suelo(x, z);
    if (az() < 0.62) b.pon(P, (px, py, pz) => (py < 0.6 && hypot(px, pz) < 0.3 ? '#6b4630' : ['#3f7f5a', '#4d8f63', '#357252'][n % 3]), { x, y: y - 0.1, z, s: r * 0.92, sy: r * 1.02, ry: az() * 6 });
    else { b.tubo([[x, y - 0.2, z], [x + 0.1, y + 1.7, z]], (t) => 0.4 - 0.12 * t, '#7a5438', { n: 8, tramos: 4 }); follaje(b, x, y + 3.1, z, r * 0.95, VERDE[n % 4], n); follaje(b, x + r * 0.7, y + 2.5, z + 0.5, r * 0.6, VERDE[n % 4], n + 1, true); }
  }
  for (let i = 0; i < 150; i++) {
    const k = Math.floor(az() * 410), l = az() < 0.5 ? -1 : 1, o = LINEA[k], t = LINEA[k + 1].clone().sub(o).normalize(), d = ANCHO + 0.2 + az() * 1.3, x = o.x - t.z * d * l, z = o.z + t.x * d * l;
    if (Array.from({ length: 12 }, (_, j) => puerto(j)).some(({ p: q, n }) => hypot(q.x + n.x * ANCHO - x, q.z + n.z * ANCHO - z) < 4.6)) continue;
    const r = 0.35 + az() * 0.75;
    b.pon(new T.SphereGeometry(1, 14, 10), ['#8f9aa0', '#b1a693', '#a4adb0'][i % 3], { x, y: suelo(x, z) + r * 0.2, z, sx: r * 1.3, sy: r * 0.8, sz: r, ry: az() * 6 });
  }
  for (let i = 0; i < 46; i++) {
    const k = Math.floor(az() * 410), l = az() < 0.5 ? -1 : 1, o = LINEA[k], t = LINEA[k + 1].clone().sub(o).normalize(), x = o.x - t.z * (ANCHO + 0.3) * l, z = o.z + t.x * (ANCHO + 0.3) * l;
    if (Array.from({ length: 12 }, (_, j) => puerto(j)).some(({ p: q, n }) => hypot(q.x + n.x * ANCHO - x, q.z + n.z * ANCHO - z) < 4.4)) continue;
    if (Array.from({ length: 12 }, (_, j) => letrero(j)).some(([a, b]) => abs(a - x) < 4.2 && z - b > -1 && z - b < 6)) continue;
    for (let j = 0; j < 5; j++) { const dx = (az() - 0.5) * 1.6, dz = (az() - 0.5) * 1.2, h = 1.7 + az() * 1.1; b.tubo([[x + dx, 0, z + dz], [x + dx * 1.2, h, z + dz]], 0.07, '#7fae58', { n: 5, tramos: 2 }).pon(new T.CapsuleGeometry(0.17, 0.55, 4, 8), '#8a5230', { x: x + dx * 1.2, y: h, z: z + dz }); }
  }
  G.add(malla(b));
  return G;
}
/** La canoa, en medidas de oso: tablas claras por dentro, la borda y un farolito en la proa. */
function canoa() {
  const m = new Modelo(), v = new Modelo(), L = 104, W = 33, H = 30, perfil = (u) => Math.pow(max(0, 1 - abs(u) ** 2.5), 0.62);
  const casco = (k, c, y0) => {
    const nu = 60, nv = 60, pos = [], ix = [], col = [], t = new T.Color();
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = -1 + (2 * i) / nu, a = PI * (j / nv), alza = 16 * abs(u) ** 3.2;
      t.set(typeof c === 'string' ? c : c(1 - sin(a) ** 0.62, cos(a))).toArray(col, col.length);
      pos.push(cos(a) * W * k * perfil(u), y0 + alza + H - sin(a) ** 0.62 * (H + alza * 0.4) * (k < 1 ? 0.9 : 1), u * L * (k < 1 ? 0.965 : 1));
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const q = i * (nv + 1) + j; ix.push(q, q + 1, q + nv + 1, q + 1, q + nv + 2, q + nv + 1); }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    m.pon(g, new Float32Array(col));
  };
  // Por fuera, la franja crema y su filete; por dentro, las tablas.
  casco(1, (h) => (h > 0.5 ? '#fff0d2' : h > 0.4 ? '#f0a23c' : '#c8452f'), 0);
  casco(0.88, (h, c) => (abs((c * 5) % 1) < 0.12 ? '#a8713f' : '#d39a5e'), 2.6);
  for (const l of [-1, 1]) m.tubo(Array.from({ length: 29 }, (_, i) => { const u = -1 + i / 14; return [l * W * 0.96 * perfil(u), H + 16 * abs(u) ** 3.2 + 1.2, u * L]; }), 2.6, '#8a5230', { n: 9, tramos: 60 });
  for (const z of [-44, 40]) m.bloque(2 * W * perfil(z / L) - 5, 3.6, 13, '#b9793f', { y: H - 5, z, r: 1.4 });
  // El farolito de la proa.
  m.tubo([[0, 40, 92], [0, 62, 93], [0, 68, 86]], 1.6, HIERRO, { n: 8 }).torno([[0, 0], [5.6, 0], [6, 1.2], [4, 2.4], [0, 2.4]], HIERRO, { y: 47, z: 84, n: 18 }).torno([[0, 0], [6.4, 0], [6.2, 1.4], [1.4, 6.4], [0, 7]], HIERRO, { y: 60.5, z: 84, n: 18 });
  v.torno([[0, 0], [4, 0], [4.8, 5.6], [4, 11.2], [0, 11.2]], '#ffe3a0', { y: 49.4, z: 84, n: 18 });
  const G = new T.Group();
  G.add(malla(m, { side: T.DoubleSide }), luz(v));
  return G;
}
/** El remo, en la postura de la escoba: las dos patitas en el mismo palo. */
function remo() {
  const m = new Modelo();
  m.en({ rx: -0.2, rz: -0.34 }, () => {
    m.cil(1.5, 1.5, 62, '#c98d4b', { y: -8, n: 12 }).cil(2.6, 2.6, 5, '#8a5230', { y: 23.6, n: 14, rz: PI / 2 });
    m.torno([[0, -21], [3.4, -20], [6.6, -14], [6.4, -4], [3.4, 5], [1.5, 9], [0, 9]], (x, y) => (y < -13 ? '#f0a23c' : '#d9a463'), { y: -46, sz: 0.24, n: 26 });
  });
  return malla(m);
}

// ── Los retratos y las estampitas ──
/** La cámara de fuelle del fotógrafo, para llevarla con las dos patitas. */
function camara() {
  const m = new Modelo();
  m.bloque(25, 19, 10, '#3a2c2a', { r: 2.4 }).bloque(25.6, 5, 10.6, '#c98d4b', { y: 7.4, r: 1.6 }).bloque(25.6, 2.4, 10.6, '#e2b06c', { y: -7.6, r: 1 });
  m.torno([[0, 0], [7.4, 0], [7.8, 1.4], [6.6, 3], [6.8, 6.6], [7.4, 7.4], [6, 8.2], [5, 7], [0, 6.4]], '#d9a441', { y: -0.4, z: 4.6, rx: PI / 2, n: 34 }).esfera(1, ['#274c63', '#9fd8e6'], { y: -0.4, z: 11, sx: 4.8, sy: 4.8, sz: 1.6, n: 26 });
  m.esfera(1.2, '#ffffff', { x: -1.6, y: 1.4, z: 12.2, sz: 0.3, n: 10 });
  m.bloque(8, 4.6, 7, '#3a2c2a', { y: 11.6, r: 1.2 }).bloque(5.4, 2.8, 1, '#ffeeb8', { y: 11.8, z: 3.4, r: 0.4 }).cil(1.7, 1.7, 2.2, '#e0503a', { x: 8.6, y: 10.8, n: 14 });
  return malla(m);
}
/** Una piedra de las grandes, para llevarla en brazos. */
const piedra = (k = 0, s = 0.36) => { const g = canto(k); g.scale.setScalar(s); const G = new T.Group(); G.add(g); return G; };
function unOvillo(r = 10, c = ['#3f72ab', '#2f5c93']) { const m = new Modelo(); ovillo(m, 0, 0, 0, r, c); return malla(m); }
/** La manta doblada, con su greca. */
function doblada() {
  const m = new Modelo();
  [0, 1, 2, 3].forEach((i) => m.bloque(62 - i * 1.4, 9, 40, ['#24508a', '#3f72ab', '#24508a', '#3f72ab'][i], { y: 4.5 + i * 8.6, r: 4 }));
  for (let i = 0; i < 9; i++) m.bloque(4.4, 4.4, 1.2, i % 2 ? '#ffd27a' : CREMA, { x: -24 + i * 6, y: 31, z: 19.6, rz: PI / 4, r: 0.4 });
  for (let i = 0; i < 12; i++) m.cil(0.7, 0.5, 8, CREMA, { x: -27 + i * 5, y: 3, z: 20.6, n: 6 });
  return malla(m);
}
/** El álbum, de pie y entreabierto. */
function album() {
  const m = new Modelo();
  m.bloque(56, 66, 12, '#f7ecd2', { y: 35, z: 0, r: 2 }).bloque(60, 70, 3, '#b8482f', { y: 35, z: 7.4, r: 2.4 }).bloque(60, 70, 3, '#9c3a26', { y: 35, z: -7.4, r: 2.4 }).bloque(5, 70, 17, '#8a3120', { x: -29, y: 35, r: 2.4 });
  m.bloque(36, 28, 1.4, CREMA, { x: 3, y: 42, z: 9.2, r: 1 }).bloque(31, 23, 1, '#8fd6db', { x: 3, y: 42, z: 10, r: 0.6 });
  m.pon(new T.ConeGeometry(9, 15, 4), '#6f8aa8', { x: 5, y: 38.6, z: 9.6, ry: PI / 4, sz: 0.12 }).pon(new T.ConeGeometry(7, 11, 4), '#5d9a57', { x: -5, y: 36.4, z: 9.8, ry: PI / 4, sz: 0.12 }).esfera(2.4, ORO, { x: 13, y: 49, z: 10.4, sz: 0.3, n: 14 });
  m.bloque(26, 5, 1.2, ORO, { x: 3, y: 17, z: 9.2, r: 1 });
  return malla(m);
}
/** Un cancionero abierto en su atril, chiquito. */
function atrilito() {
  const m = new Modelo();
  m.tubo([[0, 0, 0], [0, 34, 0]], 2, MAD2, { n: 10, tramos: 2 });
  for (const a of [0.4, 2.5, 4.6]) m.tubo([[0, 9, 0], [cos(a) * 17, 0.6, sin(a) * 13]], 1.6, MAD2, { n: 8, tramos: 2 });
  m.en({ y: 52, rx: -0.16 }, () => {
    m.bloque(64, 40, 3, MAD, { r: 1.4 }).bloque(66, 4, 9, MAD3, { y: -20, z: 3, r: 1.4 });
    for (const l of [-1, 1]) m.bloque(29, 34, 1, '#fff6e0', { x: l * 14.8, y: 1, z: 2.6, ry: l * -0.07, r: 0.4 });
    for (const l of [-1, 1]) for (let i = 0; i < 4; i++) m.bloque(23, 0.8, 0.4, '#a58a68', { x: l * 14.8, y: 12 - i * 7.4, z: 3.5, r: 0.1 });
    for (const [x, y] of [[-21, 9], [-13, 5], [-7, 11], [8, 7], [15, 12], [22, 4]]) m.esfera(1, '#2b3340', { x, y: y - 5, z: 4, sx: 2.6, sy: 2, sz: 0.9, n: 12 }).bloque(0.9, 9, 0.6, '#2b3340', { x: x + 2.2, y: y - 0.6, z: 4, r: 0.2 });
  });
  return malla(m);
}
/** El poste de las flechas: un hito del camino. */
function hitos() {
  const m = new Modelo(), flecha = (l, c) => { const f = new T.Shape(); f.moveTo(-26 * l, -7.5); f.lineTo(19 * l, -7.5); f.lineTo(29 * l, 0); f.lineTo(19 * l, 7.5); f.lineTo(-26 * l, 7.5); f.closePath(); return (y, x, rz) => m.placa(f, 4, c, { x, y, z: 3, rz, bisel: 1 }); };
  m.cil(4, 3.4, 82, MAD2, { y: 41, n: 14 }).esfera(4.6, '#ecd7ad', { y: 82, sy: 0.6, n: 16 });
  flecha(1, '#f0a23c')(66, 5, 0.05); flecha(-1, '#5fa3b8')(47, -5, -0.04); flecha(1, '#f7e6c4')(28, 4, 0.03);
  for (const [x, z, r] of [[-9, 4, 6], [9, 6, 7], [1, 11, 5]]) m.esfera(1, '#9aa5aa', { x, y: 2.5, z, sx: r * 1.2, sy: r * 0.75, sz: r, n: 18 });
  return malla(m);
}
/** El pasaporte de las semanas, con su sello. */
function pasaporte() {
  const m = new Modelo();
  m.bloque(50, 66, 5, '#f7ecd2', { y: 34, r: 2 }).bloque(53, 69, 2.4, '#20607a', { y: 34, z: 3.6, r: 1.1 }).bloque(53, 69, 2.4, '#184a60', { y: 34, z: -3.6, r: 1.1 }).bloque(4, 69, 9, '#184a60', { x: -26, y: 34, r: 1.8 });
  m.pon(new T.TorusGeometry(14, 1.5, 10, 44), ORO, { y: 41, z: 5 }).pon(new T.ConeGeometry(9, 13, 4), ORO, { y: 40, z: 5, ry: PI / 4, sz: 0.14 }).pon(new T.ConeGeometry(5, 7.4, 4), ORO, { x: 6.6, y: 37.2, z: 5, ry: PI / 4, sz: 0.2 });
  for (const [y, w] of [[18, 28], [12, 18]]) m.bloque(w, 2.6, 1, ORO, { y, z: 5, r: 0.4 });
  return malla(m);
}
/** Una foto del valle en su marco de madera, de pie. */
function marco() {
  const m = new Modelo();
  m.en({ y: 32, rx: -0.12 }, () => {
    m.bloque(76, 58, 3, MAD2, { z: -1.6, r: 1.4 }).bloque(64, 46, 1.6, '#8fd6e6', { z: 0.6, r: 0.4 });
    for (const l of [-1, 1]) m.bloque(76, 8, 8, MAD, { y: l * 25.4, z: 1, r: 2 }).bloque(8, 58, 8.4, MAD3, { x: l * 34.6, z: 1, r: 2 });
    m.esfera(5.4, ORO, { x: 17, y: 11, z: 1.6, sz: 0.2, n: 26 });
    const cerro = (q, c, z) => { const f = new T.Shape(); q.forEach(([x, y], i) => (i ? f.lineTo(x, y) : f.moveTo(x, y))); f.closePath(); m.placa(f, 1.2, c, { z, bisel: 0.3 }); };
    cerro([[-30, -21], [-30, -6], [-24, -1], [-8, 16], [3, 2], [8, 5], [30, -11], [30, -21]], '#5f86a3', 1.6);
    cerro([[-13.4, 10.2], [-8, 16], [-2.6, 9.2], [-6, 7], [-9, 9.4]], '#fffaf0', 3);
    cerro([[-30, -21], [-30, -10], [-16, -6], [2, -13], [16, -9], [30, -14], [30, -21]], '#6fb255', 3);
  });
  // El pie, por detrás.
  m.en({ y: 28, z: -13, rx: 0.3 }, () => m.bloque(12, 58, 3, MAD2, { r: 1.2 }));
  return malla(m);
}
/** El certificado: un pergamino con las puntas enrolladas, su sello y su cinta. */
function diploma() {
  const m = new Modelo();
  m.en({ y: 38, rx: -0.1 }, () => {
    m.bloque(54, 64, 2, '#fff3d6', { r: 0.8 });
    for (const l of [-1, 1]) m.cil(5, 5, 60, '#f2dcae', { y: l * 32, z: 1.6, rz: PI / 2, n: 26 }).cil(3, 3, 62, '#cfa468', { y: l * 32, z: 1.6, rz: PI / 2, n: 20 });
    m.bloque(30, 4, 0.8, '#b8482f', { y: 18, z: 1.3, r: 0.3 });
    for (const [y, w] of [[9, 40], [2, 40], [-5, 20]]) m.bloque(w, 2, 0.8, '#b99667', { x: (w - 40) / 2, y, z: 1.3, r: 0.3 });
    for (const l of [-1, 1]) m.bloque(6, 14, 1.2, '#d2543a', { x: 14 + l * 3.4, y: -19.6, z: 3, rz: l * 0.24, r: 0.4 });
    m.torno([[0, 0], [9.6, 0], [10.4, 1.4], [9.2, 3], [7.4, 3.2], [6.8, 2.4], [0, 2.4]], '#eda233', { x: 14, y: -11, z: 3, rx: PI / 2, n: 40 });
    m.esfera(1, '#ffe2a0', { x: 14, y: -11, z: 5.4, sx: 4.6, sy: 4.6, sz: 1.2, n: 22 });
  });
  return malla(m);
}
function torrecita() {
  const G = new T.Group();
  [[0, 0, 0.62, 0], [2, 1, 0.5, 0], [-1.6, 3, 0.38, 0], [1, 5, 0.25, 0]].reduce((y, [x, k, s]) => { const g = canto(k, k === 3), h = 50 * MOLDE[k][1] * s; g.scale.setScalar(s); g.position.set(x, y + h * 0.86, 0); G.add(g); return y + h * 1.74; }, 0);
  return G;
}

// ── Los talleres ──
/** El árbol de las estaciones, por partes: el tronco con sus ramas, una bola de copa de cada estación y su fruto. La app lo arma. */
function tronco() {
  const m = new Modelo(), c = (x, y, z) => (sin(x * 0.9 + z * 0.7 + sin(y * 0.12) * 2) > 0.45 ? '#7a5440' : fbm(x * 0.12, y * 0.05 + z * 0.1, 3) > 0.52 ? '#a37a58' : '#8f6748');
  m.tubo([[1, -2, 0], [-1, 22, 0], [3, 46, 1], [2, 70, 0], [5, 104, -2]], (t) => 14.5 - 8.5 * t ** 0.7, c, { n: 22, tramos: 46 });
  for (const [a, r] of [[0.2, 1], [1.5, 0.8], [2.7, 1.05], [3.9, 0.75], [5.2, 0.9]]) m.tubo([[cos(a) * 3, 20, sin(a) * 3], [cos(a) * 12, 7, sin(a) * 12], [cos(a) * 26 * r, 0, sin(a) * 22 * r], [cos(a) * 34 * r, -3, sin(a) * 28 * r]], (t) => 7.4 - 5.6 * t, c, { n: 14, tramos: 22 });
  for (const [q, r] of [[[[0, 36, 0], [-18, 52, 2], [-46, 66, 3], [-64, 80, 0]], 7.4], [[[2, 56, 0], [-6, 74, 4], [-22, 92, 4], [-29, 104, 0]], 6], [[[3, 44, 0], [20, 60, -2], [40, 72, 0], [54, 88, 0]], 7]]) m.tubo(q, (t) => r - (r - 2.6) * t, c, { n: 14, tramos: 26 });
  return malla(m);
}
const COPAS = { flor: ['#ff86bb', '#ffc4de'], lluvia: ['#3c8a45', '#93d25f'], viento: ['#d96a28', '#ffc35a'], diciembre: ['#2f7a52', '#8ccf86'] };
function copa(estacion = 'lluvia') {
  const m = new Modelo();
  [[0, 0, 0, 40, 0], [-24, -9, 12, 22, 1], [23, -11, 14, 21, 2], [3, 20, 10, 23, 3], [-13, 12, 24, 18, 4], [17, 9, 25, 17, 1]].forEach(([x, y, z, r, k]) => { follaje(m, x, y, z, r, COPAS[estacion], k); });
  return malla(m);
}
function fruto() {
  const m = new Modelo();
  m.esfera(1, (x, y) => mezclaColor('#f0902a', '#ffd257', paso(-0.7, 0.7, y - x * 0.3)), { sx: 9, sy: 8.6, sz: 9, n: 34 }).tubo([[0, 7.4, 0], [0.6, 11, 0], [2, 13.4, 0]], 0.9, '#6a4030', { n: 8, tramos: 6 });
  m.en({ x: 1.5, y: 12, rz: -0.5, ry: 0.3 }, () => m.esfera(1, '#5fae4c', { x: 5.6, sx: 6, sy: 1.1, sz: 2.8, n: 18 }));
  return malla(m);
}
/** Los dos muelles, de frente, en medidas de la lámina: en cada uno, un frasco grande y uno delgado, vacíos (lo que llevan lo pinta la app). */
export const FRASCOS = [[-228, 47], [-136, 26], [136, 47], [228, 26]];
function muelles() {
  const G = new T.Group(), m = new Modelo(), az = semilla(31), PISO = -118;
  for (const l of [-1, 1]) m.en({ x: l * 182, y: PISO }, () => {
    for (let k = 0; k < 6; k++) m.bloque(222 + az() * 5, 8, 16.4, [MAD3, '#b97c45', '#d2a068', '#c0854c'][k % 4], { x: (az() - 0.5) * 4, y: -4, z: 43 - k * 17.4, r: 1.8 });
    m.bloque(214, 12, 7, MAD2, { y: -13, z: 42, r: 2 });
    for (const x of [-100, 100]) for (const z of [49, -44]) m.cil(8.4, 7.6, 170, (px, y, pz) => (sin(y * 0.2 + px + pz) > 0.5 ? MAD2 : '#93593a'), { x, y: -63, z, n: 20 }).torno([[0, 0], [8.6, 0], [8.2, 3], [5, 5.2], [0, 6]], '#ecd7ad', { x, y: 22, z, n: 22 });
    // Un cabo entre los dos postes de atrás.
    m.tubo(Array.from({ length: 9 }, (_, i) => [-100 + i * 25, 12 - 13 * sin((i / 8) * PI), -44]), 2, '#e6cd98', { n: 8, tramos: 40 });
    // La tabla del nombre, en blanco: la escribe la app.
    for (const x of [-34, 34]) m.tubo([[x, -9, 46], [x, -26, 47]], 1.3, '#e6cd98', { n: 6, tramos: 3 });
    m.bloque(104, 25, 5, '#a86f42', { y: -35, z: 47, r: 2.4 }).bloque(97, 19, 2, '#f3d9ab', { y: -35, z: 50, r: 1.6 });
  });
  G.add(malla(m));
  for (const [x, r] of FRASCOS) {
    const H = 262, v = new T.Mesh(new T.LatheGeometry([[0, 0], [r - 3, 0], [r, 3], [r, H - 22], [r - 3, H - 12], [r - 4, H - 6], [r - 1, H]].map((q) => new T.Vector2(...q)), 64), new T.MeshStandardMaterial({ color: '#e4fbfa', transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0, depthWrite: false, side: T.DoubleSide }));
    v.position.set(x, PISO, 0);
    const k = new Modelo();
    k.pon(new T.TorusGeometry(r - 1, 2.6, 12, 70), '#eefaf8', { x, y: PISO + H, rx: PI / 2 });
    // El cordel del cuello, con su nudo.
    for (const y of [15, 18.6]) k.pon(new T.TorusGeometry(r - 1.6, 1.9, 8, 60), '#d8b677', { x, y: PISO + H - y, rx: PI / 2 });
    k.tubo([[x + r * 0.2, PISO + H - 17, r], [x + r * 0.26, PISO + H - 30, r + 3], [x + r * 0.2, PISO + H - 40, r + 2]], 1.6, '#d8b677', { n: 7, tramos: 8 }).tubo([[x + r * 0.2, PISO + H - 17, r], [x + r * 0.06, PISO + H - 28, r + 3], [x + r * 0.08, PISO + H - 36, r + 2]], 1.6, '#d8b677', { n: 7, tramos: 8 });
    G.add(v, malla(k));
  }
  return G;
}

export const GALERIA = { tronco, copa, fruto, muelles, telar, canasta, atril, canto, losa, rio, canoa, remo, camara, piedra, ovillo: unOvillo, doblada, album, atrilito, torrecita, hitos, pasaporte, marco, diploma };
