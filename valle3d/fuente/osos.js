// Los ositos. Cada uno es una sola pieza con huesos: se modela en las medidas del dibujo de la app (100 de alto, los pies en 0)
// y se lleva a escala al ponerlo en su sitio. Todos son blancos; lo que cambia es la ropa.
import * as T from 'three';
import { mate, U } from './materiales.js';
import { mezcla, Modelo, paso, tabla, tope } from './util.js';

const PELO = '#fffaf2', HOCICO = '#fff1e3', NARIZ = '#2a1512', RUBOR = '#f7a68e', OREJA = '#ee9f88', CEJA = '#b98a66', ALMOHADA = '#f0a58c', BLANCO = '#ffffff';
const NAVY = '#1c4d70', NARANJA = '#ff8f2e', ROJO = '#d8432f', ORO = '#ffce5a', CUERO = '#7a4526';
/** Huesos: 0 fijo, 1 cuerpo, 2 cabeza, 3 y 4 brazos (izquierda y derecha de quien mira), 5 y 6 patas, 7 ojos, 8 lo que lleva y se mece. */
const [FIJO, CUERPO, CABEZA, BRAZO_I, BRAZO_D, PATA_I, PATA_D, OJOS, SUELTO] = [0, 1, 2, 3, 4, 5, 6, 7, 8];

const elipse = (cx, cy, cz, rx, ry, rz) => (x, y) => cz + rz * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2));
const mofle = (y) => 0.05 * Math.exp(-((((y - 71) / 26.5 + 0.38) / 0.3) ** 2));
const caraZ = (x, y) => 27 * Math.sqrt(Math.max(0, 1 - (x / (30 * (1 + mofle(y) * Math.min(1, Math.abs(x) / 30)))) ** 2 - ((y - 71) / 26.5) ** 2)), hocicoZ = elipse(0, 60, 19, 15.5, 11, 14);
const TORSO = [[0, 10.5], [13, 11.5], [20, 16], [23.2, 25], [22, 34], [17.5, 43], [12.5, 49], [0, 54]];
const anchoTorso = tabla([[10.5, 6], [16, 20], [25, 23.2], [34, 22], [43, 17.5], [49, 12.5], [54, 4]]);
const FONDO = 0.88;
const torsoZ = (mas = 0) => (x, y) => FONDO * Math.sqrt(Math.max(0, (anchoTorso(y) + mas) ** 2 - x * x));

/** Un parche pegado a una superficie: entre dos curvas, de x0 a x1. Sirve para bocas, mejillas, bolsillos y bordados. */
function tela(m, xs, arriba, abajo, sup, dz, color, ny = 4) {
  const p = [], ix = [], n = xs.length;
  for (const x of xs) for (let j = 0; j <= ny; j++) {
    const y = mezcla(abajo(x), arriba(x), j / ny);
    p.push(x, y, sup(x, y) + dz);
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < ny; j++) {
    const a = i * (ny + 1) + j, b = a + ny + 1;
    ix.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  m.pon(g, color);
}
const reparte = (a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => mezcla(a, b, 0.5 - 0.5 * Math.cos((Math.PI * i) / n)));
const ovalo = (m, cx, cy, rx, ry, sup, dz, color) => {
  const h = (x) => ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
  tela(m, reparte(cx - rx, cx + rx), (x) => cy + h(x), (x) => cy - h(x), sup, dz, color);
};
const linea = (puntos) => (x) => {
  let i = 0;
  while (i < puntos.length - 2 && x > puntos[i + 1][0]) i++;
  const [a, b] = [puntos[i], puntos[i + 1]];
  return mezcla(a[1], b[1], tope((x - a[0]) / (b[0] - a[0])));
};
/** La montañita de la app, bordada. */
function montanita(m, x, y, k, sup, dz, color, nieve) {
  const t = (l) => l.map(([a, b]) => [x + a * k, y + b * k]), c = t([[-9, -6], [-2, 7], [2, 1], [4.5, 4.5], [10, -6]]);
  tela(m, c.map((q) => q[0]), linea(c), () => y - 6 * k, sup, dz, color, 3);
  if (nieve) {
    const s = t([[-4.5, 2.3], [-2, 7], [0.5, 3.3]]), b = t([[-4.5, 2.3], [-2.7, 3], [-1.2, 1.7], [0.5, 3.3]]);
    tela(m, t([[-4.5, 0], [-2.7, 0], [-2, 0], [-1.2, 0], [0.5, 0]]).map((q) => q[0]), linea(s), linea(b), sup, dz + 0.2, nieve, 2);
  }
}
/** Trazo pegado a una superficie. */
const trazo = (m, l, r, sup, dz, color, o = {}) => m.tubo(l.map(([x, y]) => [x, y, sup(x, y) + dz]), r, color, { n: 6, tramos: l.length * 3, ...o });

function cabeza(m, o) {
  m.hueso = CABEZA;
  // La forma: redonda, con los mofletes un poco más anchos que la frente.
  const g = new T.SphereGeometry(1, 32, 22), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), moflete = 1 + mofle(71 + y * 26.5) * Math.abs(p.getX(i));
    p.setXYZ(i, p.getX(i) * 30 * moflete, 71 + y * 26.5, p.getZ(i) * 27);
  }
  g.computeVertexNormals();
  m.pon(g, PELO);
  for (const l of [-1, 1]) {
    // Mechones de la mejilla.
    for (const [x, y, a, k] of [[26.4, 62.6, 2.15, 1], [23.6, 56, 2.45, 1.02], [19, 50.8, 2.75, 0.85]]) m.torno([[0, -5], [5.4, -1], [5, 2.4], [3, 5.6], [1, 7.6], [0, 8.2]], PELO, { x: x * l, y, z: 2, rz: -a * l, s: k, sz: 1.9 * k, n: 14 });
    const [ox, oy, oz, or, giro] = { arriba: [21, 91, -1, 9.8, 0.35], lado: [30.5, 85.5, -2, 9, 0.75], ala: [24.5, 95, -2, 8.6, 0.4] }[o.orejas ?? 'arriba'];
    m.en({ x: ox * l, y: oy, z: oz, rz: -giro * l, ry: 0.12 * l }, () => {
      m.esfera(or, PELO, { sz: 0.62, n: 18 });
      m.sin(() => m.esfera(or * 0.66, OREJA, { z: or * 0.4, y: -0.6, sz: 0.42, n: 14 }));
    });
    m.sin(() => ovalo(m, 19.6 * l, 62, 5.2, 3.9, caraZ, 0.55, RUBOR));
    if (o.cejas !== false) m.sin(() => trazo(m, [[6.6 * l, 82.6], [11 * l, 84.9], [15.6 * l, 82.9]], (t) => 0.7 + 0.75 * Math.sin(Math.PI * t), caraZ, 0.3, o.cejas ?? CEJA));
  }
  m.pon(new T.SphereGeometry(1, 22, 14), HOCICO, { y: 60, z: 19, sx: 15.5, sy: 11, sz: 14 });
  m.sin(() => {
    m.pon(new T.SphereGeometry(1, 18, 12), NARIZ, { y: 67.2, z: 30.6, sx: 6.6, sy: 4.7, sz: 4.3 }).pon(new T.SphereGeometry(1, 10, 8), '#a58a86', { x: -1.9, y: 69.7, z: 33.6, sx: 2.1, sy: 1, sz: 0.8, rx: -0.5 });
    const L = NARIZ;
    if (!o.bigote) trazo(m, [[0, 63.4], [0, 60.2]], 0.75, hocicoZ, 0.1, L);
    if (o.boca === 'abierta' || o.boca === 'diente') {
      const w = 6.2, y0 = 59.8, sube = (x) => y0 + 1.5 * (x / w) ** 2, baja = (x) => y0 - 6.8 * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)) + 1.5 * (x / w) ** 2;
      tela(m, reparte(-w, w), sube, baja, hocicoZ, 0.25, '#7c1f22', 5);
      const lw = 3.9;
      tela(m, reparte(-lw, lw, 8), (x) => y0 - 3.6 - 0.35 * x * x * 0.2, (x) => Math.max(baja(x) + 0.5, y0 - 6.2), hocicoZ, 0.45, '#f08a80', 3);
      trazo(m, reparte(-w - 1.4, w + 1.4, 6).map((x) => [x, sube(x)]), 0.72, hocicoZ, 0.2, L);
      if (o.boca === 'diente') tela(m, [-2.2, 0, 2.2], (x) => sube(x) - 0.5, () => y0 - 3.1, hocicoZ, 0.6, '#ffffff', 2);
    } else if (!o.bigote) for (const l of [-1, 1]) trazo(m, [[0, 60.2], [2.1 * l, 57.9], [4.8 * l, 57.6], [6.9 * l, 60]], 0.75, hocicoZ, 0.1, L);
  });
  // Ojos grandes y vivos, en su propio hueso para parpadear.
  for (const l of [-1, 1]) {
    const x = 11.2 * l, y = 73.2, z = caraZ(x, y);
    if (o.ojos === 'felices') {
      m.sin(() => trazo(m, [[x - 4, y - 1.4], [x - 2.2, y + 1.6], [x + 0.1, y + 2.4], [x + 2.4, y + 1.6], [x + 4, y - 1.4]], 0.95, caraZ, 0.4, NARIZ));
      continue;
    }
    m.hueso = OJOS;
    m.sin(() => {
      m.en({ x, y, z: z - 0.3, ry: 0.4 * l, rx: -0.06 }, () => {
        m.pon(new T.SphereGeometry(1, 18, 14), '#24110f', { sx: 4.25, sy: 5.3, sz: 1.9 });
        m.pon(new T.SphereGeometry(1, 10, 8), BLANCO, { x: -1.3, y: 1.9, z: 1.55, sx: 1.55, sy: 1.8, sz: 0.7 }).pon(new T.SphereGeometry(1, 8, 6), '#ffe9dd', { x: 1.4, y: -2.2, z: 1.5, sx: 0.75, sy: 0.85, sz: 0.5 });
      });
      if (o.pestanas) for (const [a, b] of [[3.2, 3.6], [4.3, 1.6]]) m.tubo([[x + a * l, y + b, caraZ(x + a * l, y + b) + 0.4], [x + (a + 1.6) * l, y + b + 0.8, caraZ(x + a * l, y + b) + 0.9], [x + (a + 2.7) * l, y + b + 2.3, caraZ(x + a * l, y + b) + 0.8]], (t) => 0.75 - 0.5 * t, NARIZ, { n: 5, tramos: 5 });
    });
    m.hueso = CABEZA;
  }
  if (o.copete) for (const [x, a, h] of o.copete === 'rizo' ? [[-1.5, -0.75, 9], [1.6, 0.62, 8]] : [[-3, -0.55, 6.5], [0.4, -0.05, 8.5], [3.6, 0.5, 6.2]]) m.torno([[0, -2], [2.5, 0], [2.2, 2.6], [1.1, h * 0.7], [0, h]], PELO, { x, y: 96.6, z: 3, rz: -a, rx: 0.12, n: 10 });
}

/** Un brazo: pelo, manga hasta donde llegue y puño. `codo` y `mano` son su postura de reposo. */
function brazo(m, l, o = {}) {
  m.hueso = l < 0 ? BRAZO_I : BRAZO_D;
  const h = [16.5 * l, 43.5, 1], c = o.codo ?? [25.5 * l, 34, 3.5], f = o.mano ?? [24.5 * l, 22.5, 9], largo = o.largo ?? 0.8, gr = o.grueso ?? 1;
  const cur = new T.CatmullRomCurve3([h, c, f].map((q) => new T.Vector3(...q))), en = (t) => cur.getPointAt(t).toArray();
  const t0 = o.manga ? largo - 0.12 : 0, piel = (t) => (7.4 - 1.5 * t) * gr;
  m.tubo([en(t0), en(mezcla(t0, 0.95, 0.33)), en(mezcla(t0, 0.95, 0.66)), en(0.95)], (t) => piel(mezcla(t0, 0.95, t)) - (o.manga ? 0.4 : 0), PELO, { n: 12, tramos: o.manga ? 4 : 8 });
  if (o.manga) {
    const ray = o.rayas, K = ray ? 22 : 8, N = 12;
    m.tubo([h, en(largo * 0.33), en(largo * 0.66), en(largo)], (t) => (piel(t * largo) + 1.1) * gr, ray ? (_x, _y, _z, i) => ray[Math.floor((Math.floor(i / (N + 1)) / (K + 1)) * ray.length * (o.vueltas ?? 3)) % ray.length] : o.manga, { n: N, tramos: K });
    if (o.puno) {
      const a = en(largo - 0.1), b = en(Math.min(1, largo + 0.03)), R = piel(largo - 0.1) + 1.9;
      m.tubo([a, a.map((v, i) => (v + b[i]) / 2), b], (t) => R - 0.5 * Math.abs(t * 2 - 1) ** 4, o.puno, { n: 14, tramos: 4 });
    }
  }
  const d = cur.getTangentAt(1);
  m.esfera(6.5 * gr, PELO, { x: f[0], y: f[1], z: f[2], n: 16 }).esfera(2.7 * gr, PELO, { x: f[0] - 4.6 * l * (o.pulgar ?? 1), y: f[1] + 2.6 - d.y, z: f[2] + 3, n: 10 });
}
const almohadillas = (m, k = 1) => {
  m.esfera(1, ALMOHADA, { y: -2.3 * k, z: 4.6 * k, sx: 5 * k, sy: 4 * k, sz: 1.5 * k, n: 14 });
  for (const [x, y] of [[-5.2, 2.9], [0, 5], [5.2, 2.9]]) m.esfera(1, ALMOHADA, { x: x * k, y: y * k, z: 4.1 * k, sx: 2 * k, sy: 2.1 * k, sz: 1.4 * k, n: 10 });
};
function patas(m, o) {
  for (const l of [-1, 1]) {
    m.hueso = l < 0 ? PATA_I : PATA_D;
    if (o.sentado) {
      // Sentado: las piernas hacia delante y las plantas a la vista.
      m.tubo([[11 * l, 13, 4], [16.5 * l, 10, 12], [19 * l, 9, 18]], (t) => 9 - 0.6 * t, o.pantalon ?? PELO, { n: 12, tramos: 8 });
      m.en({ x: 19.6 * l, y: 9.6, z: 22, rz: -0.22 * l, ry: 0.2 * l, rx: -0.12 }, () => {
        if (!o.bota) {
          m.esfera(1, PELO, { sx: 9.6, sy: 10, sz: 5, n: 18 });
          m.sin(() => almohadillas(m, 1));
        } else {
          m.pon(new T.SphereGeometry(1, 18, 12), o.bota, { y: 0.8, z: -1, sx: 9.6, sy: 11, sz: 6.4 }).pon(new T.CylinderGeometry(1, 1, 1, 22), '#4d2a17', { z: 4, rx: Math.PI / 2, sx: 9, sy: 3, sz: 10.4 });
          m.sin(() => {
            m.pon(new T.CylinderGeometry(1, 1, 1, 22), '#d9ae74', { z: 5.2, rx: Math.PI / 2, sx: 7.4, sy: 1.6, sz: 8.8 });
            for (const y of [-4.6, -1.2, 2.2, 5.2]) m.bloque(9.6 - Math.abs(y) * 0.5, 1.35, 1, '#8a5a34', { y, z: 6.1, r: 0.4 });
          });
        }
      });
      continue;
    }
    const x = 9.6 * l;
    m.cil(7.4, 8.2, 15, o.pantalon ?? PELO, { x, y: 13, n: 16 });
    if (o.bota) {
      const H = o.canaMas ?? 5;
      m.cil(7.6, 8.2, 5 + H, o.bota, { x, y: 5.5 + H / 2, n: 16 }).pon(new T.SphereGeometry(1, 18, 12, 0, 6.2832, 0, 1.75), o.bota, { x: x + 0.6 * l, y: 1.8, z: 4.2, sx: 8.7, sy: 7.4, sz: 11.4 }).pon(new T.CylinderGeometry(1, 1, 1, 22), o.suela ?? '#3b2015', { x: x + 0.6 * l, y: 1.1, z: 4.2, sx: 9, sy: 2.2, sz: 11.8 });
      if (o.calcetin) m.cil(8.7, 8.9, 2.6, o.calcetin, { x, y: 9 + H, n: 16 });
    } else m.esfera(1, PELO, { x: x + 0.6 * l, y: 4.4, z: 4, sx: 8.4, sy: 5.6, sz: 11, n: 16 });
  }
}
const falda = (m, color, o = {}) => {
  const y0 = o.y ?? 7, r = o.r ?? 29, c = o.capas;
  m.torno([[0, y0 + 1.5], [r - 1, y0], [r, y0 + 1.4], [r - 2.4, y0 + 8], [Math.max(r - 6, 25), y0 + 17], [23.4, 33], [21, 36]], color, { sz: 0.9, n: 36 });
  for (const [y, alto, tinte] of c ?? []) {
    const en = tabla([[y0, r], [y0 + 8, r - 2.4], [y0 + 17, Math.max(r - 6, 25)], [33, 23.4]]);
    m.torno([[en(y) + 0.1, y], [en(y) + 0.75, y + alto * 0.5], [en(y + alto) + 0.1, y + alto]], tinte, { sz: 0.9, n: 36 });
  }
};
/** Camisa o chaqueta sobre el torso, de `y0` hasta el cuello. */
function prenda(m, color, y0 = 15, o = {}) {
  const l = [[0, y0 + 1], [anchoTorso(y0) + 1.2, y0 - 0.4], [anchoTorso(y0) + 2.1, y0 + 1]];
  for (const y of [20, 25, 30, 35, 40, 44, 48]) if (y > y0 + 2) l.push([anchoTorso(y) + 1.7, y]);
  l.push([10.5, 51.5], [0, 53]);
  m.torno(l, color, { sz: FONDO + 0.02, n: 34 });
  if (o.borde) m.torno([[anchoTorso(y0) + 1.4, y0 - 0.8], [anchoTorso(y0) + 3, y0 + 0.4], [anchoTorso(y0 + 3) + 2.7, y0 + 3], [anchoTorso(y0 + 3.4) + 1.4, y0 + 3.4]], o.borde, { sz: FONDO + 0.02, n: 30 });
}
const enTorso = (mas) => (x, y) => (FONDO + 0.02) * Math.sqrt(Math.max(0, (anchoTorso(y) + 1.7 + (mas ?? 0)) ** 2 - x * x));
const boton = (m, x, y, r, c, mas) => m.esfera(1, c, { x, y, z: enTorso(mas)(x, y) + 0.2, sx: r, sy: r, sz: r * 0.5, n: 10 });
function bufanda(m, color = ROJO) {
  m.torno([[13, 45.5], [18, 47], [18.6, 49], [16, 51.4], [12, 52.5]], color, { sz: 0.95, n: 26 });
}
/** Un ala de sombrero cuya caída cambia con el ángulo. `a` = 0 mira al frente. */
function ala(m, color, { r0, r1, alza = () => 0, grueso = 1.5, sz = 0.95, y = 0, n = 44 }) {
  const g = new T.LatheGeometry([[r0, -grueso / 2], [(r0 + r1) / 2, -grueso / 2], [r1 - 1, -grueso / 2], [r1, 0], [r1 - 1, grueso / 2], [(r0 + r1) / 2, grueso / 2], [r0, grueso / 2]].map(([a, b]) => new T.Vector2(a, b)), n), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z);
    p.setY(i, p.getY(i) + alza(Math.atan2(x, z), tope((r - r0) / (r1 - r0))));
  }
  g.computeVertexNormals();
  m.pon(g, color, { y, sz });
}
/** La visera de una gorra: solo por delante, más larga al centro. */
function visera(m, color, y, r, largo, sz = 0.92, canto) {
  const N = 26, M = 5, pos = [], ix = [];
  for (const cara of [1, -1]) for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const u = (i / N) * 2 - 1, a = u * 1.28, v = j / M, R = r - 1 + v * (largo * Math.cos(u * 1.5) ** 0.55 + 1);
    pos.push(Math.sin(a) * R, y - v * v * 3.4 - Math.abs(u) ** 3 * 0.6 + cara * (0.95 - 0.55 * v), Math.cos(a) * R * sz);
  }
  const K = (N + 1) * (M + 1);
  for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    const a = c * K + i * (M + 1) + j, b = a + M + 1;
    ix.push(...(c ? [a, b, a + 1, b, b + 1, a + 1] : [a, a + 1, b, b, a + 1, b + 1]));
  }
  for (let i = 0; i < N; i++) {
    const a = i * (M + 1) + M, b = a + M + 1;
    ix.push(a, a + K, b, b, a + K, b + K);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  m.pon(g, color);
  if (canto) m.tubo(Array.from({ length: 13 }, (_, i) => { const u = (i / 12) * 2 - 1, a = u * 1.28, R = r + largo * Math.cos(u * 1.5) ** 0.55; return [Math.sin(a) * R, y - 3.4 - Math.abs(u) ** 3 * 0.6, Math.cos(a) * R * sz]; }), 0.8, canto, { n: 6, tramos: 30 });
}
const gorra = (m, { copa, banda, vis, y = 82.5, alto = 27, filo }) => {
  m.hueso = CABEZA;
  m.en({ y, z: -0.6, rx: -0.07 }, () => {
    const k = alto / 27;
    m.torno([[26, -1], [28.2, 0], [28.4, 6], [28.2, 11 * k], [25.8, 18 * k], [19.5, 23.6 * k], [10, 26.4 * k], [0, 27 * k]], copa, { sz: 0.92, n: 34 });
    m.torno([[28, -0.8], [29.3, 0], [29.4, 5], [28.2, 5.8]], banda, { sz: 0.92, n: 34 });
    if (filo) m.torno([[29, 5], [29.8, 5.6], [29, 6.4]], filo, { sz: 0.92, n: 34 });
    visera(m, vis, 0.6, 28.6, 12.5, 0.92);
    m.esfera(2.4, banda, { y: 27 * k, sy: 0.7, n: 12 });
  });
};

const libro = (m, x, y, z, ry) => m.en({ x, y, z, ry, rx: -0.35 }, () => {
  for (const l of [-1, 1]) m.bloque(12, 15.5, 1.3, ROJO, { x: 5.9 * l, rz: 0.03 * l, ry: -0.3 * l, r: 0.5 }).bloque(10.8, 14, 1.5, '#fff8e6', { x: 5.6 * l, z: 1, ry: -0.3 * l, r: 0.5 });
});

/** Cada vecino: qué se pone y qué lleva. */
const VESTIR = {
  guia(m) {
    base(m, { sentado: true, bota: '#6f3f24', pantalon: '#b98b54', copete: true, brazos: [{ manga: NAVY, puno: NARANJA, codo: [-26, 33, 5], mano: [-23, 21.5, 13] }, { manga: NAVY, puno: NARANJA, codo: [26, 33, 5], mano: [23, 21.5, 13] }] }, () => {
      m.esfera(1, '#b98b54', { y: 16, z: 1, sx: 24, sy: 10, sz: 20, n: 22 });
      prenda(m, NAVY, 19, { borde: NARANJA });
      trazo(m, [[-9, 50], [0, 43], [9, 35], [17, 25]], 3.1, enTorso(), -0.4, ROJO, { n: 8 });
      m.sin(() => montanita(m, -8.5, 32, 0.78, enTorso(), 0.45, NARANJA, '#ffe9c8'));
      m.torno([[12, 47.5], [16.8, 48.5], [16.6, 50.6], [12, 52]], '#153a56', { sz: 0.95, n: 24 });
    });
  },
  camisita(m) {
    base(m, { sentado: true, boca: 'abierta', brazos: [{ manga: '#79c4e8', puno: BLANCO, largo: 0.72 }, { manga: '#79c4e8', puno: BLANCO, largo: 0.72 }] }, () => {
      prenda(m, '#79c4e8', 21, { borde: '#5fb0d8' });
      m.sin(() => {
        tela(m, [-7, -3.5, 0, 3.5, 7], () => 35.5, (x) => 25 + 0.03 * x * x, enTorso(), 0.45, BLANCO);
        montanita(m, 0, 30, 0.5, enTorso(), 0.8, NARANJA);
        boton(m, 0, 44.6, 1.3, '#2f7fae');
        boton(m, 0, 39.8, 1.3, '#2f7fae');
      });
      for (const l of [-1, 1]) m.torno([[0, -1.3], [4.4, -0.6], [4.4, 0.6], [0, 1.3]], BLANCO, { x: 5 * l, y: 49.4, z: 13.6, rx: 1.15, rz: 0.5 * l, sz: 0.62, n: 12 });
    });
  },
  chiquitin(m) {
    base(m, { sentado: true, boca: 'diente', copete: 'rizo', cejas: '#d2ab8c' }, () => m.sin(() => {
      ovalo(m, 0, 29, 12.5, 12.5, torsoZ(), 0.4, '#fff0e2');
      ovalo(m, 0, 24.5, 1.3, 1.5, torsoZ(), 0.7, '#e9bfa6');
    }));
  },
  tu(m) {
    m.hueso = FIJO;
    m.cil(24.5, 25.5, 6.4, NARANJA, { y: -4.2, z: 2, n: 56 }).torno([[23.2, -1], [26.4, -1.4], [26.6, 0.2], [25.6, 1], [23.4, 0.8]], BLANCO, { z: 2, n: 56 }).cil(23.6, 23.6, 1.4, NARANJA, { y: -0.5, z: 2, n: 56 });
    base(m, { orejas: 'lado', cejas: false, pantalon: '#28375a', bota: '#8a4a24', calcetin: ROJO, canaMas: 6, brazos: [{ manga: NAVY, puno: '#e9eef2' }, { manga: NAVY, puno: '#e9eef2', codo: [26, 35, 7], mano: [27.4, 28, 17] }] }, () => {
      prenda(m, NAVY, 16.5);
      m.torno([[24.4, 21], [25.9, 21.6], [25.6, 25.4], [24, 26]], CUERO, { sz: FONDO + 0.02, n: 30 });
      m.bloque(7.6, 7, 2, ORO, { y: 23.5, z: enTorso()(0, 23.5) + 1.2, r: 0.8 });
      bufanda(m);
      m.sin(() => tela(m, [-10, -6, 0, 6, 10], () => 48, linea([[-10, 47], [0, 31], [10, 47]]), enTorso(), 0.9, ROJO));
      m.esfera(2.3, ORO, { y: 46.6, z: 17.6, n: 12 });
      for (const l of [-1, 1]) trazo(m, [[12.5 * l, 47], [15.5 * l, 38], [17 * l, 29]], 1.7, enTorso(), 0, '#c4622a');
      // La mochila, por detrás, con su saco enrollado.
      m.bloque(44, 40, 18, '#e8812f', { x: -11, y: 32, z: -25, r: 5 }).bloque(30, 16, 5, '#f4964a', { x: -10, y: 25, z: -35.5, r: 2 }).cil(6.4, 6.4, 46, '#8fae5a', { x: -11, y: 56, z: -24, rz: Math.PI / 2, n: 16 });
      for (const x of [-24, 2]) m.torno([[6.5, -1.3], [7.3, 0], [6.5, 1.3]], CUERO, { x, y: 56, z: -24, rz: Math.PI / 2, n: 16 });
      for (const [y, z] of [[44, -25], [38, -20.6], [38, -29.4]]) m.cil(3.3, 3.3, 1.2, '#4fb0dd', { x: -33, y, z, rz: Math.PI / 2, n: 6 });
    });
    gorra(m, { copa: '#1f5a86', banda: ROJO, vis: '#174769' });
    m.en({ y: 97, z: 24.5, rx: -0.36 }, () => m.bloque(9, 9, 1.6, NARANJA, { rz: Math.PI / 4, r: 0.6 }).bloque(5, 5, 2, '#ffd9a0', { rz: Math.PI / 4, r: 0.4 }));
    m.hueso = FIJO;
    m.tubo([[21.5, 0, 14.5], [28, 32, 18.5], [34.6, 64, 22.5]], 1.8, '#8a5230', { n: 10, tramos: 6 }).esfera(4.6, '#6f3f20', { x: 35.2, y: 67, z: 22.9, sy: 1.12, n: 14 }).tubo([[33.6, 57, 24], [36.6, 56, 25], [38, 51, 24.6], [37.4, 46, 24]], (t) => 1.3 - 0.5 * t, NARANJA, { n: 6, tramos: 8 });
  },
  panadera(m) {
    base(m, { orejas: 'lado', cejas: false, pestanas: true, boca: 'abierta', pantalon: '#28375a', bota: '#7a3b26', brazos: [{ manga: '#178489', largo: 0.45, codo: [-27, 33, 10], mano: [-15, 27, 24] }, { manga: '#178489', largo: 0.45, codo: [27, 33, 10], mano: [15, 27, 24] }] }, () => {
      prenda(m, '#178489', 15);
      tela(m, reparte(-17, 17, 10), (x) => (Math.abs(x) < 10 ? 46 : 38), () => 14, enTorso(), 1, '#fff6e6');
      m.torno([[12, 23], [18, 24], [21, 33], [21.8, 34], [20, 34.4], [0, 32]], (x, y, z) => ((Math.floor(Math.atan2(z, x) * 5) + Math.floor(y / 3.2)) % 2 ? '#c98a45' : '#a86a2f'), { y: -8, z: 23, sz: 0.62, n: 40 });
      for (const [x, a] of [[-10, 0.3], [-3, 0.08], [4, -0.1], [11, -0.32]]) m.esfera(1, ['#c97b35', '#f0b566'], { x, y: 31, z: 22, sx: 3.9, sy: 12.5, sz: 3.9, rz: a, n: 14 });
    });
    m.hueso = CABEZA;
    m.en({ y: 82, z: -0.5, rx: -0.06 }, () => {
      m.torno([[25.5, -0.5], [28, 0], [28.2, 11], [26, 12]], '#f3ece0', { sz: 0.92, n: 32 });
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283;
        m.esfera(13.5, '#fffdf8', { x: Math.sin(a) * 19, y: 19.5, z: Math.cos(a) * 17, sy: 0.92, n: 16 });
      }
      m.esfera(1, '#fffdf8', { y: 22, sx: 24, sy: 14, sz: 21, n: 20 });
    });
  },
  abuela(m) {
    base(m, { pestanas: true, cejas: false, bota: '#5a2a35', brazos: [{ manga: '#8f2f4b', codo: [-24, 34, 9], mano: [-9, 32, 21] }, { manga: '#8f2f4b', codo: [27, 34, 7], mano: [30, 26, 15] }] }, () => {
      prenda(m, '#b04263', 24);
      falda(m, '#2d3163', { r: 27, capas: [[9, 1.8, '#e06a86'], [14, 1.5, ORO], [21, 1.3, ORO]] });
      tela(m, reparte(-19, 19, 12), () => 47, linea([[-19, 40], [0, 24], [19, 40]]), enTorso(), 1.6, '#c74f6e');
      m.torno([[13, 44], [20.5, 43.5], [20.8, 46.5], [16, 51], [12, 52]], '#9e3655', { sz: 0.95, n: 26 });
    });
    m.hueso = CABEZA;
    for (const l of [-1, 1]) m.esfera(1, '#b9b2c2', { x: 13.5 * l, y: 87.5, z: 0.5, sx: 18.5, sy: 12.6, sz: 26, rz: -0.42 * l, n: 22 }).esfera(1, '#a8a0b3', { x: 28.6 * l, y: 72, z: 2, sx: 4.6, sy: 13, sz: 10.5, rz: 0.14 * l, n: 14 });
    m.esfera(9.5, '#c4bdcd', { y: 103, z: -3, sy: 0.9, n: 18 }).torno([[8.8, -1.4], [10.4, 0], [8.8, 1.4]], '#9c94a8', { y: 98.5, z: -3, n: 20 });
    m.cil(0.8, 0.8, 30, ROJO, { x: 0, y: 103.5, z: -2, rz: 1.1, n: 6 }).esfera(2.4, ORO, { x: -14, y: 110.4, z: -2, n: 10 });
    lentes(m, '#8a4a2a', 6.2);
    m.hueso = FIJO;
    m.tubo([[32.5, 1, 20], [32.5, 20, 20], [32.5, 36, 20], [34.5, 40.5, 20], [38.5, 40.5, 20], [40, 37, 20]], 1.6, '#7a4322', { n: 8, tramos: 24 });
  },
  pescador(m) {
    const R = { rayas: ['#f4f1e6', '#2f6f9a'], vueltas: 3, manga: '#f4f1e6' };
    base(m, { orejas: 'ala', cejas: '#a9a2b4', pantalon: '#e9ad33', bota: '#2f7a5c', suela: '#1f5540', canaMas: 7, bigote: true, brazos: [{ ...R, codo: [-25, 34, 8], mano: [-20, 26, 20] }, { ...R, codo: [26, 35, 8], mano: [24, 29, 20] }] }, () => {
      prenda(m, '#f4f1e6', 30);
      prenda(m, '#efb63c', 13);
      m.esfera(1, '#efb63c', { y: 15, sx: 21, sy: 7, sz: 18, n: 20 });
      m.sin(() => tela(m, reparte(-8, 8, 6), () => 28, (x) => 18 + 0.03 * x * x, enTorso(), 0.7, '#d99a26'));
    });
    m.hueso = CABEZA;
    // La barba, en mechones, y el bigote encima.
    for (const [x, y, z, a, b, c] of [[0, 45, 18, 14, 13, 9], [-13, 51, 15, 11, 12, 9], [13, 51, 15, 11, 12, 9], [-21, 58, 9, 8, 12, 9], [21, 58, 9, 8, 12, 9]]) m.esfera(1, '#c9c2d0', { x, y, z, sx: a, sy: b, sz: c, n: 16 });
    bigote(m, '#e2dce6', 0.9);
    sombrero(m, { ala: '#e3b355', copa: '#edc56e', cinta: '#3f8a63', r1: 43, alto: 19, alza: (a, v) => -v * v * 2.2 + Math.sin(a * 3) * 0.8 * v });
    // La caña, el hilo y el corcho.
    m.hueso = BRAZO_D;
    m.tubo([[21, 21, 14], [25, 32, 24], [33, 62, 52], [38, 80, 74]], (t) => 1.5 - 0.8 * t, '#8a5230', { n: 7, tramos: 22 }).cil(3.4, 3.4, 3, '#4a5560', { x: 24, y: 29.5, z: 25.5, rz: Math.PI / 2, n: 14 });
    m.sin(() => m.tubo([[38, 80, 74], [38.4, 30, 77], [38.6, -26, 78]], 0.34, '#fff8ea', { n: 4, tramos: 8 }));
    m.esfera(2.7, ROJO, { x: 38.6, y: -27.5, z: 78, n: 12 }).esfera(2.72, BLANCO, { x: 38.6, y: -28.6, z: 78, sy: 0.7, n: 12 });
  },
  globero(m) {
    base(m, { orejas: 'ala', bigote: true, pantalon: '#1c7280', bota: '#7a3b26', brazos: [{ manga: '#fff6e6', puno: ROJO }, { manga: '#fff6e6', puno: ROJO, codo: [27, 41, 5], mano: [33, 52, 12] }] }, () => {
      prenda(m, '#fff6e6', 15);
      for (const l of [-1, 1]) tela(m, reparte(5 * l < 0 ? -20.5 : 5, 5 * l < 0 ? -5 : 20.5, 8), (x) => 49 - Math.abs(x) * 0.36, () => 16, enTorso(), 1, '#e0503a', 7);
      for (const y of [22, 29, 36]) boton(m, 0, y, 1.3, ORO, 0.3);
      m.esfera(1, '#1d2b45', { x: -4, y: 48, z: 16.5, sx: 4.2, sy: 2.8, sz: 1.8, n: 12 }).esfera(1, '#1d2b45', { x: 4, y: 48, z: 16.5, sx: 4.2, sy: 2.8, sz: 1.8, n: 12 });
    });
    bigote(m, '#7a4526', 1);
    m.hueso = CABEZA;
    m.en({ y: 85.5, z: -1, rx: -0.08 }, () => {
      ala(m, '#efc968', { r0: 14, r1: 39, sz: 0.93, grueso: 2.4 });
      m.torno([[20.8, 0], [21.6, 1], [21.6, 15.5], [20.4, 16.8], [0, 17.2]], '#f3d57f', { sz: 0.93, n: 34 }).torno([[21.7, 1.4], [22.6, 2], [22.6, 8.4], [21.7, 9]], '#177a80', { sz: 0.93, n: 34 });
    });
    m.hueso = SUELTO;
    const GL = [[27, 125, 0, '#2f8fd0', 1.04], [52, 129, -4, '#f2a32c', 1.04], [40, 108, 15, '#f58aa2', 1.08], [66, 107, 6, '#1f9f86', 1], [54, 92, 19, '#e4442f', 0.96]];
    for (const [x, y, z, c, k] of GL) {
      m.torno([[0, -17], [2.2, -15.6], [5.4, -12.6], [8.6, -8.4], [11.2, -3.4], [12.6, 1.4], [12.8, 5], [12, 8.6], [10.2, 11.6], [7.4, 14], [3.9, 15.5], [0, 16]], c, { x, y, z, s: k, n: 30 }).cil(2.6, 0.7, 2.6, c, { x, y: y - 17.6 * k, z, n: 10 });
      m.sin(() => {
        m.esfera(1, '#ffffff', { x: x - 6.4 * k, y: y + 7 * k, z: z + 8.2 * k, sx: 1.6, sy: 3.4, sz: 1, rz: -0.5, n: 10 });
        m.tubo([[33, 52, 14], [mezcla(33, x, 0.45), mezcla(52, y - 18, 0.55), mezcla(14, z, 0.5)], [x, y - 18 * k, z]], 0.42, '#5a3320', { n: 5, tramos: 10 });
      });
    }
  },
  maestra(m) {
    base(m, { pestanas: true, bota: '#7a2f36', copete: true, brazos: [{ manga: '#f2a32c', puno: '#fff1d8', codo: [-26, 33, 8], mano: [-15, 28, 21] }, { manga: '#f2a32c', puno: '#fff1d8', codo: [26, 33, 8], mano: [13, 28, 22] }] }, () => {
      prenda(m, '#f2a32c', 26);
      falda(m, '#f2a32c', { r: 30, capas: [[9, 2, ROJO], [12.4, 1.6, '#fff1d8'], [29.5, 2.4, ROJO]] });
      m.torno([[13, 44.5], [19.4, 45], [19, 48], [12, 52]], '#fff1d8', { sz: 0.95, n: 26 });
      m.sin(() => [-9, -3, 3, 9].forEach((x, i) => m.esfera(1.7, ['#2f8fd0', ROJO][i % 2], { x, y: 46, z: enTorso()(x, 46) + 1.4, n: 8 })));
      libro(m, 0, 33, 26.5, 0);
    });
    lentes(m, '#6b3a24', 7);
    m.hueso = CABEZA;
    m.en({ x: -19, y: 92, z: 13, rz: 0.35, ry: -0.5, rx: -0.4 }, () => {
      for (let i = 0; i < 6; i++) m.esfera(1, '#f0574a', { x: Math.cos(i * 1.047) * 6, y: Math.sin(i * 1.047) * 6, sx: 4.4, sy: 4.4, sz: 2, n: 12 });
      m.esfera(3.1, ORO, { z: 1.8, sz: 0.7, n: 12 }).esfera(1, '#2f8a5a', { x: 9.5, y: -6, z: -0.8, sx: 6, sy: 2.7, sz: 1, rz: -0.5, n: 10 });
    });
  },
  musico(m) {
    base(m, { orejas: 'ala', bigote: true, ojos: 'felices', pantalon: '#232b52', bota: '#2a1a22', brazos: [{ manga: '#2a3263', puno: ORO, codo: [-27, 33, 9], mano: [-9, 26, 25] }, { manga: '#2a3263', puno: ORO, codo: [28, 37, 7], mano: [31, 36, 21] }] }, () => {
      prenda(m, '#fff6e6', 17);
      for (const l of [-1, 1]) tela(m, reparte(l < 0 ? -21.5 : 6, l < 0 ? -6 : 21.5, 8), (x) => 49 - Math.abs(x) * 0.36, () => 20, enTorso(), 1, '#2a3263', 6);
      m.torno([[21.6, 15.5], [24.8, 16], [25.6, 20.4], [24, 21]], '#c4392e', { sz: FONDO + 0.02, n: 30 });
      bufanda(m);
      // La guitarra, delante del cuerpo.
      m.en({ x: -4, y: 24.5, z: 24, rz: -1.2, rx: -0.12 }, () => {
        const f = new T.Shape();
        f.moveTo(0, -17).bezierCurveTo(13, -17, 16, -5, 9.5, 1).bezierCurveTo(7, 4, 13, 9, 9, 14).bezierCurveTo(5, 18.5, -5, 18.5, -9, 14).bezierCurveTo(-13, 9, -7, 4, -9.5, 1).bezierCurveTo(-16, -5, -13, -17, 0, -17);
        m.placa(f, 4.5, '#d9822f', { z: -2.5, bisel: 0.9, curva: 10 });
        m.sin(() => m.cil(4, 4, 0.6, '#3a1c14', { y: 5, z: 3.1, rx: Math.PI / 2, n: 18 }).bloque(10, 1.8, 1, '#6b3a20', { y: -9, z: 3.2, r: 0.3 }));
        m.bloque(4, 34, 2.4, '#6b3a20', { y: 31, z: 1.8, r: 0.6 }).bloque(7, 9.5, 2.2, '#4a2415', { y: 51, z: 1.4, r: 0.8 });
        m.sin(() => [-1, 0, 1].forEach((x) => m.cil(0.28, 0.28, 56, '#fff1cf', { x: x * 1.1, y: 19, z: 3.6, n: 4 })));
        for (const l of [-1, 1]) for (const y of [48.5, 51.5, 54.3]) m.esfera(1.3, ORO, { x: 4.7 * l, y, z: 1.4, n: 8 });
      });
    });
    bigote(m, '#4a2618', 1.1);
    sombrero(m, { ala: '#6a2440', copa: '#7d2c4c', cinta: ORO, r1: 52, alto: 27, punta: 0.72, alza: (a, v) => v * v * (3 + 9 * Math.sin(a) ** 2) });
    m.hueso = CABEZA;
    m.sin(() => {
      for (let i = 0; i < 30; i++) {
        const a = (i / 30) * 6.283;
        m.esfera(0.95, ORO, { x: Math.sin(a) * 50, y: 85.8 + 3 + 9 * Math.sin(a) ** 2, z: -1 + Math.cos(a) * 47, n: 6 });
      }
      m.en({ y: 105, z: 17.6, rx: -0.2 }, () => m.torno([[0, -0.7], [4, 0], [0, 0.7]], ORO, { rx: Math.PI / 2, n: 4 }));
    });
  },
  osezna(m) {
    base(m, { pestanas: true, bota: '#b03a5a', cejas: '#d2ab8c', brazos: [{ manga: '#f389ab', largo: 0.4 }, { manga: '#f389ab', largo: 0.4 }] }, () => {
      prenda(m, '#f389ab', 26);
      falda(m, '#f389ab', { r: 28, capas: [[8.4, 1.8, '#fff1f4'], [31, 2, '#fff1f4']] });
      m.sin(() => [[-10, 19], [0, 17], [10, 19], [-5, 25], [5, 25]].forEach(([x, y]) => m.esfera(1.3, '#fff1f4', { x, y, z: 0.9 * Math.sqrt(Math.max(0, (30 - (y - 7) * 0.42) ** 2 - x * x)), n: 8 })));
    });
    m.hueso = CABEZA;
    m.en({ x: -13, y: 97, z: 8, rz: 0.32, rx: -0.2, s: 1.15 }, () => {
      for (const l of [-1, 1]) m.esfera(1, '#f0608c', { x: 8 * l, y: 1, sx: 8, sy: 6, sz: 3.6, rz: 0.35 * l, n: 14 }).esfera(1, '#d8436f', { x: 4 * l, y: -6, sx: 2.4, sy: 5, sz: 1.8, rz: 0.4 * l, n: 10 });
      m.esfera(3.4, ORO, { z: 2.4, n: 12 });
    });
  },
  osezno(m) {
    const R = { rayas: ['#fff6e6', '#e0503a'], vueltas: 3, manga: '#fff6e6', largo: 0.62 };
    base(m, { boca: 'diente', copete: true, pantalon: '#178489', bota: '#e0503a', suela: '#fff1d8', cejas: '#d2ab8c', brazos: [R, { ...R, codo: [27, 38, 6], mano: [30, 42, 16] }] }, () => {
      prenda(m, (_x, y) => (Math.floor(y / 4) % 2 ? '#e0503a' : '#fff6e6'), 28);
      prenda(m, '#178489', 12);
      for (const l of [-1, 1]) trazo(m, [[8 * l, 36], [10 * l, 43], [10.5 * l, 49]], 2.1, enTorso(), 0.6, '#178489');
      tela(m, reparte(-10, 10, 8), () => 39, () => 26, enTorso(), 1, '#178489');
      m.sin(() => [-8, 8].forEach((x) => boton(m, x, 37, 1.6, ORO, 1)));
    });
    // El rehilete: el palo en la mano y las aspas que giran.
    m.hueso = BRAZO_D;
    m.cil(0.9, 0.9, 40, '#fff1d8', { x: 31, y: 54, z: 19, n: 7 });
    m.hueso = SUELTO;
    for (let i = 0; i < 8; i++) m.en({ x: 31, y: 74, z: 21, rz: (i * Math.PI) / 4 }, () => m.pon(new T.ConeGeometry(3.6, 13, 4, 1), [ROJO, ORO, '#2f8fd0', '#f7f1e3'][i % 4], { y: 7.4, sz: 0.36 }));
    m.esfera(2.2, ORO, { x: 31, y: 74, z: 22.4, n: 10 });
  },
  cartero(m) {
    base(m, { orejas: 'lado', cejas: false, pantalon: '#27406f', bota: '#33221f', brazos: [{ manga: '#3f78c4', puno: ORO }, { manga: '#3f78c4', puno: ORO, codo: [27, 34, 8], mano: [23, 32, 19] }] }, () => {
      prenda(m, '#3f78c4', 15);
      m.torno([[24, 18.5], [25.6, 19], [25.6, 22.4], [24, 23]], '#26355a', { sz: FONDO + 0.02, n: 30 });
      m.sin(() => [30, 36, 42].forEach((y) => boton(m, 0, y, 1.5, ORO)));
      trazo(m, [[-11, 48], [0, 38], [10, 29], [17, 21]], 1.9, enTorso(), 0.2, CUERO);
      m.bloque(8, 18, 20, '#a5622f', { x: 27.5, y: 15, z: 1, r: 2 }).bloque(8.8, 9, 21, '#8a4e24', { x: 27.6, y: 20.5, z: 1, r: 2 });
      m.torno([[13, 45], [18.2, 46], [17.6, 49], [12, 52]], '#2d5fa6', { sz: 0.95, n: 24 });
    });
    gorra(m, { copa: '#4a8ad4', banda: '#26406f', vis: '#1f3058', filo: ORO, alto: 24 });
    m.en({ y: 95.5, z: 25.6, rx: -0.3 }, () => m.bloque(11, 7.6, 1.4, '#ffe9b0', { r: 0.6 }).sin(() => m.tubo([[-4.6, 2.9, 1], [0, -0.6, 1], [4.6, 2.9, 1]], 0.5, '#b5742a', { n: 5, tramos: 8 })));
    m.hueso = BRAZO_D;
    m.en({ x: 22, y: 38, z: 25, rx: -0.2, ry: -0.2, rz: -0.12 }, () => m.bloque(17, 11.5, 1, '#fffaf0', { r: 0.4 }).sin(() => m.tubo([[-7.6, 5, 0.6], [0, -1.4, 0.6], [7.6, 5, 0.6]], 0.45, '#c9ab8a', { n: 5, tramos: 8 }).esfera(1, ROJO, { y: -1.4, z: 0.8, sx: 1.9, sy: 1.9, sz: 0.5, n: 10 })));
  },
};
function lentes(m, color, r) {
  m.hueso = CABEZA;
  m.sin(() => {
    for (const l of [-1, 1]) {
      m.pon(new T.TorusGeometry(r, 0.85, 8, 26), color, { x: 11 * l, y: 72.4, z: 28.6, ry: 0.24 * l });
      m.tubo([[(11 + r) * l, 73, 27.2], [26 * l, 75, 18], [29.5 * l, 76.5, 4]], 0.75, color, { n: 6, tramos: 8 });
    }
    m.tubo([[-11 + r, 73, 29.6], [0, 74.6, 31], [11 - r, 73, 29.6]], 0.8, color, { n: 6, tramos: 6 });
  });
}
function bigote(m, color, k) {
  m.hueso = CABEZA;
  for (const l of [-1, 1]) m.tubo([[0.6 * l, 62.2, 33.4], [6 * k * l, 60.4, 32.6], [12 * k * l, 58.6, 28.6], [17.4 * k * l, 60.6, 24], [19.6 * k * l, 65, 22.4]], (t) => 0.7 + 3.3 * k * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)) ** 0.8, color, { n: 10, tramos: 18 });
}
/** Sombrero de ala ancha: la copa abraza la cabeza y las orejas asoman por el ala, a los lados. */
function sombrero(m, { ala: a, copa, cinta, r1, alto, alza, punta = 0.8 }) {
  m.hueso = CABEZA;
  m.en({ y: 85.8, z: -1, rx: -0.07 }, () => {
    ala(m, a, { r0: 13, r1, alza, sz: 0.94, grueso: 2.2 });
    m.torno([[21.4, -0.4], [22, 1], [mezcla(22, 22 * punta, 0.35), alto * 0.5], [22 * punta, alto * 0.86], [22 * punta - 3.5, alto], [5, alto * 0.965], [0, alto * 0.95]], copa, { sz: 0.94, n: 32 });
    m.torno([[22, 0.4], [22.9, 1.2], [mezcla(22, 22 * punta, 0.22) + 0.9, 7], [mezcla(22, 22 * punta, 0.24), 7.6]], cinta, { sz: 0.94, n: 32 });
  });
}
function base(m, o, ropa) {
  const alza = (f) => (o.sentado ? m.en({ y: -9 }, f) : f());
  patas(m, o);
  alza(() => {
    m.hueso = CUERPO;
    m.torno(TORSO, PELO, { sz: FONDO, n: 30 }).cil(12.5, 12.5, 8, PELO, { y: 48, n: 18 });
    m.esfera(5.6, PELO, { y: 18, z: -21, n: 12 });
    if (o.pantalon && !o.sentado) m.torno([[0, 7.5], [9, 7.6], [17, 9.4], [21.6, 13.5], [23.2, 18], [22, 22], [0, 23]], o.pantalon, { sz: FONDO + 0.02, n: 30 });
    ropa?.();
    const [a, b] = o.brazos ?? [{}, {}];
    brazo(m, -1, a);
    brazo(m, 1, b);
    cabeza(m, o);
  });
  m.hueso = CUERPO;
}
// Un trozo «sin contorno»: ojos, bocas y bordados, que ya son línea.
Modelo.prototype.sin = function (f) {
  const h = this.hueso, n = this.partes.length;
  f(this);
  for (const p of this.partes.slice(n)) p.attributes.hueso.array.fill(100 + (p.attributes.hueso.array[0] % 100));
  this.hueso = h;
  return this;
};

const materialOso = () => mate({}, {
  // Una luz de borde los separa del fondo y el blanco no se apaga nunca del todo.
  brillo: `float borde = pow(1. - max(dot(normal, normalize(vViewPosition)), 0.), 2.6);
    outgoingLight = max(outgoingLight, diffuseColor.rgb*mix(vec3(.50,.47,.46), vec3(.30,.34,.50), uNoche));
    outgoingLight += diffuseColor.rgb*mix(vec3(.34,.27,.2), vec3(.34,.44,.7), uNoche)*borde*(.4 + .6*max(normal.y*.5 + .5, 0.));`,
});
export const grosor = { value: 0.0009 };
const materialContorno = () => {
  const m = new T.MeshBasicMaterial({ color: '#5b382e', side: T.BackSide, fog: false });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uGrosor: grosor, uNoche: U.uNoche });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uGrosor;')
      .replace('#include <project_vertex>', 'float lejos = length((modelViewMatrix*vec4(transformed, 1.)).xyz); transformed += normalize(objectNormal)*min(lejos*uGrosor/length(modelMatrix[0].xyz), 2.6);\n#include <project_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNoche;').replace('#include <opaque_fragment>', 'outgoingLight *= mix(1., .42, uNoche);\n#include <opaque_fragment>');
  };
  return m;
};
let PIEL, LINEA;
/** Lo que se ponen encima según la época; va en el mismo esqueleto. `dy` baja la prenda en los que están sentados. */
const PRENDAS = {
  gorro(m, dy) {
    m.hueso = CABEZA;
    m.en({ y: 88.5 + dy, z: -1, rx: -0.12, rz: -0.1 }, () => {
      m.torno([[20.5, 0], [21.5, 3], [20, 9], [15.6, 16], [10.5, 22], [6.4, 26], [0, 28]], '#d9382f', { sz: 0.92, n: 30 });
      m.tubo([[1, 23, 0], [7, 28.5, 0.5], [15, 28, 1.5], [21.5, 21.5, 2.5], [24.5, 13.5, 3]], (t) => 7.6 - 4.4 * t, '#d9382f', { n: 12, tramos: 12 });
      for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283; m.esfera(5, '#fffaf0', { x: Math.sin(a) * 21.4, y: 1.4 + Math.sin(i * 2.4) * 0.5, z: Math.cos(a) * 19.8, sy: 0.92, n: 11 }); }
      m.esfera(6, '#fffaf0', { x: 25.4, y: 10.5, z: 3.2, n: 14 });
    });
  },
  bufanda(m, dy, [a, b] = ['#d9382f', '#fff1dc']) {
    m.hueso = CUERPO;
    const raya = (x, _y, z) => (Math.floor((Math.atan2(x, z) / 6.2832 + 0.5) * 14) % 2 ? a : b);
    m.torno([[14, 44.6], [20, 45.4], [22.4, 48.4], [21, 51.6], [15.5, 53.6]], raya, { y: dy, sz: 0.97, n: 56 });
    // Las dos puntas, cruzadas a un lado.
    for (const [x, y, rz, k] of [[9.5, 40, 0.14, 1], [15, 41.5, 0.42, 0.86]]) m.en({ x, y: y + dy, z: 20.4 - (k < 1 ? 2.6 : 0), rz, rx: -0.12, s: k }, () => {
      for (let i = 0; i < 4; i++) m.bloque(8.4, 4.2, 2.6, i % 2 ? b : a, { y: 5 - i * 4, r: 0.9 });
      for (const f of [-3, -1, 1, 3]) m.caja(0.9, 3, 0.9, i2(f, a, b), { x: f, y: -10.4 });
    });
  },
};
const i2 = (f, a, b) => (f % 4 === 1 || f % 4 === -3 ? a : b);
const moldes = new Map();
function molde(quien, prenda, ...tonos) {
  const clave = [quien, prenda, ...tonos].join();
  if (moldes.has(clave)) return moldes.get(clave);
  const m = new Modelo();
  m.detalle = 0.74;
  if (prenda) PRENDAS[prenda](m, SENTADOS.has(quien) ? -9 : 0, tonos.length ? tonos : undefined);
  else VESTIR[quien](m);
  const g = m.geometria(), h = g.attributes.hueso, n = h.count, si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    si[i * 4] = h.getX(i) % 100;
    sw[i * 4] = 255;
  }
  g.setAttribute('skinIndex', new T.BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true));
  const ix = g.index.array, fuera = [];
  for (let i = 0; i < ix.length; i += 3) if (h.getX(ix[i]) < 100) fuera.push(ix[i], ix[i + 1], ix[i + 2]);
  g.deleteAttribute('hueso');
  const c = new T.BufferGeometry();
  for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) c.setAttribute(k, g.attributes[k]);
  c.setIndex(fuera);
  moldes.set(clave, [g, c]);
  return moldes.get(clave);
}
const SENTADOS = new Set(['guia', 'camisita', 'chiquitin']), PIVOTE = { globero: [33, 52, 13], osezno: [31, 74, 21] };

/** Un oso listo para vivir: `obj` va a la escena y `anima(t, …)` lo mueve. `fase` evita que todos hagan lo mismo a la vez. */
export function oso(quien, { alto = 3.3, fase = 0, cabeza: giro = 0 } = {}) {
  PIEL ??= materialOso();
  LINEA ??= materialContorno();
  const [g, c] = molde(quien), dy = SENTADOS.has(quien) ? -9 : 0;
  const puntos = [[0, 0, 0], [0, 12 + dy, 0], [0, 49 + dy, 0], [-16.5, 44 + dy, 1], [16.5, 44 + dy, 1], [-9.6, 19, 0], [9.6, 19, 0], [0, 73.2 + dy, 24], PIVOTE[quien] ?? [0, 0, 0]], padre = [-1, 0, 1, 1, 1, 0, 0, 2, quien === 'osezno' ? 4 : 1];
  const b = puntos.map(() => new T.Bone());
  b.forEach((h, i) => {
    const p = padre[i] < 0 ? [0, 0, 0] : puntos[padre[i]];
    h.position.set(...puntos[i].map((v, k) => v - p[k]));
    if (padre[i] >= 0) b[padre[i]].add(h);
  });
  const obj = new T.Group(), cuerpo = new T.SkinnedMesh(g, PIEL), linea = new T.SkinnedMesh(c, LINEA), base0 = b.map((h) => h.position.clone());
  obj.add(b[0], cuerpo, linea);
  obj.updateMatrixWorld(true);
  const esq = new T.Skeleton(b);
  cuerpo.bind(esq, new T.Matrix4());
  linea.bind(esq, new T.Matrix4());
  cuerpo.castShadow = cuerpo.receiveShadow = true;
  cuerpo.frustumCulled = linea.frustumCulled = false;
  linea.layers.set(1);
  obj.scale.setScalar(alto / 100);
  const [, cu, ca, bi, bd, pi, pd, oj, su] = b;
  /** `anda` (0 a 1) y `zanco` (vueltas de paso) para caminar; `saluda` y `brinca` de 0 a 1; `mira` = [x, y] hacia el puntero. */
  const anima = (t, { anda = 0, zanco = 0, saluda = 0, brinca = 0, mira = [0, 0], brazo: cual = -1, toca = 0, mece = 0, cielo = 0 } = {}) => {
    const f = t + fase * 7.3, res = Math.sin(f * 1.9), w = zanco * Math.PI * 2, s = Math.sin(w), bote = Math.abs(Math.cos(w)) * anda, sal = Math.sin(Math.PI * brinca);
    cu.position.y = base0[1].y + bote * 2.6 + sal * 9;
    cu.scale.set(1 + res * 0.007, 1 + res * 0.014 - sal * 0.02, 1 + res * 0.012);
    cu.rotation.set(anda * 0.07, 0, s * 0.055 * anda + Math.sin(f * 0.61) * 0.012);
    // La cabeza va por su cuenta: mira a un lado, se queda, y vuelve.
    const lado = paso(0.25, 0.75, Math.sin(f * 0.37 + fase) * 0.5 + 0.5) * 2 - 1;
    ca.rotation.set(-0.02 + Math.sin(f * 0.53) * 0.03 - mira[1] * 0.12 - saluda * 0.05 - cielo * 0.26, giro + lado * 0.2 * (1 - anda * 0.6) + mira[0] * 0.28, Math.sin(f * 0.44 + 1.3) * 0.045 + saluda * 0.09 * cual - s * 0.05 * anda);
    ca.position.y = base0[2].y + res * 0.35;
    const alza = paso(0, 1, saluda), v = Math.sin(t * 9.5) * 0.32 * alza;
    for (const [h, l] of [[bi, -1], [bd, 1]]) {
      const mio = l === cual || cual === 0 ? alza : 0; // 0: los dos brazos
      h.rotation.set(-s * l * 0.55 * anda + mio * 0.04, 0, l * (res * 0.018 + sal * 0.7 + mio * 1.74) + (mio ? v : 0));
      h.scale.setScalar(1 + mio * 0.24);
    }
    if (toca) {
      bi.rotation.x += Math.sin(t * 10.5) * 0.09;
      cu.rotation.z += mece * 0.05;
      ca.rotation.z += mece * 0.07;
    }
    pi.rotation.x = s * 0.62 * anda;
    pd.rotation.x = -s * 0.62 * anda;
    pi.position.y = base0[5].y + Math.max(0, -Math.cos(w)) * 2.2 * anda + sal * 9;
    pd.position.y = base0[6].y + Math.max(0, Math.cos(w)) * 2.2 * anda + sal * 9;
    // Parpadeo: cada 3 a 5 segundos; a veces, doble.
    const c0 = 3.4 + (fase * 1.7) % 1.8, u = f % c0, doble = Math.floor(f / c0) % 3 === 0, cierra = Math.max(1 - Math.abs(u - 0.09) / 0.09, doble ? 1 - Math.abs(u - 0.33) / 0.09 : 0, 0);
    oj.scale.y = 1 - 0.9 * paso(0, 0.8, cierra);
    if (quien === 'globero') su.rotation.set(Math.sin(f * 0.9) * 0.05, 0, Math.sin(f * 0.7) * 0.07);
    if (quien === 'osezno') su.rotation.z = -t * 3.2 - zanco * 2;
  };
  anima(0);
  /** Le pone una prenda de temporada y la devuelve, para enseñarla o guardarla. */
  const viste = (prenda, ...tonos) => {
    const [pg, pc] = molde(quien, prenda, ...tonos), P = new T.Group(), a = new T.SkinnedMesh(pg, PIEL), l = new T.SkinnedMesh(pc, LINEA);
    P.add(a, l);
    a.bind(esq, new T.Matrix4());
    l.bind(esq, new T.Matrix4());
    a.castShadow = a.receiveShadow = true;
    a.frustumCulled = l.frustumCulled = false;
    P.traverse((h) => h.layers.set(1));
    obj.add(P);
    return P;
  };
  return { obj, anima, viste, quien, alto };
}
export const QUIENES = Object.keys(VESTIR);
