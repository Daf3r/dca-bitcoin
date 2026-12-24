// Los cuartos de los refugios (500): la pared de tablas con su ventana en arco, lo que hay siempre (farol, mesita con café, alfombra) y el rincón
// de cada oficio. No entran en la app: `retratos.mjs` les saca la foto con `cuartos.json`, con la ventana transparente. Las medidas son las de un oso de 100.
import * as T from 'three';
import { brillo, halos } from './camino.js';
import { mate } from './materiales.js';
import { Modelo, semilla } from './util.js';

const { PI, cos, sin, sqrt, abs } = Math;
const NARANJA = '#f7931a', ORO = '#ffc24a', ORO2 = '#e79a2c', CREMA = '#fff4de', TEAL = '#1d7f80', TEAL2 = '#145f66', ROJO = '#d8482f', AZUL = '#2f6cab', NOCHE = '#17344a', MAD = '#a9683a', MAD2 = '#7a4628', MAD3 = '#c98e59', HIERRO = '#2b3f4c', NIEVE = '#f4f8fb', HOJA = '#3f8f4d', HOJA2 = '#5fae55';
const malla = (m) => {
  const g = new T.Mesh(m.geometria(), mate());
  g.castShadow = g.receiveShadow = true;
  return g;
};
const forma = (l) => new T.Shape(l.map(([x, y]) => new T.Vector2(x, y)));
const curva = (p, n) => new T.SplineCurve(p.map(([x, y]) => new T.Vector2(x, y))).getPoints(n).map((q) => [Math.max(0, q.x), q.y]);

/** La ventana: de qué a qué lado, el alféizar, dónde empieza el arco y hasta dónde sube. */
const V = { a: -139, b: 66, y0: 44, y1: 104, alto: 152 }, CX = (V.a + V.b) / 2, R = (V.b - V.a) / 2, Z = -62;
const arco = (x, mas = 0) => V.y1 + (V.alto - V.y1 + mas) * Math.max(0, 1 - (abs(x - CX) / (R + mas)) ** 2.7) ** (1 / 2.7);
/** El borde del hueco, agrandado en `mas`. */
const hueco = (mas, n = 44) => [[V.a - mas, V.y0 - mas], [V.b + mas, V.y0 - mas], ...Array.from({ length: n + 1 }, (_, i) => { const x = CX + cos((i / n) * PI) * (R + mas); return [x, arco(x, mas)]; })];

function pared(m, tonos) {
  const az = semilla(17), w = 20.5;
  for (let i = 0; i < 24; i++) {
    const x = -246 + i * w, x1 = x + w - 0.9, c = tonos[(az() * 4) | 0], tapa = (y0, y1) => y1 > y0 && m.placa(forma([[x, y0], [x1, y0], [x1, y1], [x, y1]]), 5, c, { z: Z - 5, bisel: 0.5 });
    if (x1 < V.a || x > V.b) { tapa(0, 250); continue; }
    tapa(0, V.y0);
    const p = Array.from({ length: 7 }, (_, k) => { const q = x + ((x1 - x) * k) / 6; return [q, q <= V.a || q >= V.b ? V.y0 : arco(q)]; });
    m.placa(forma([...p, [x1, 250], [x, 250]]), 5, c, { z: Z - 5, bisel: 0.4 });
  }
  // El marco: de afuera hacia adentro, dos molduras; los parteluces y el alféizar.
  const aro = (a, b, z, d, c) => { const f = forma(hueco(a)); f.holes.push(new T.Path(hueco(b).map(([x, y]) => new T.Vector2(x, y)))); m.placa(f, d, c, { z, bisel: 0.7, curva: 4 }); };
  aro(9, 0, Z - 2, 9, MAD2);
  aro(4.6, -1.6, Z + 1, 9, MAD3);
  for (const s of [-1, 1]) { const x = CX + s * 35; m.bloque(4.4, arco(x) - V.y0 + 2, 6, MAD2, { x, y: (arco(x) + V.y0) / 2, z: Z + 2, r: 1.2 }).bloque(1.8, arco(x) - V.y0, 2, MAD3, { x, y: (arco(x) + V.y0) / 2, z: Z + 5.4, r: 0.6 }); }
  m.bloque(R * 2 - 1, 3.8, 5, MAD2, { x: CX, y: V.y1 + 3, z: Z + 2, r: 1.2 });
  m.bloque(R * 2 + 34, 6, 24, MAD3, { x: CX, y: V.y0 - 3, z: Z + 11, r: 1.6 }).bloque(R * 2 + 26, 6, 12, MAD2, { x: CX, y: V.y0 - 9, z: Z + 6, r: 1.4 });
  // El zócalo, la viga de arriba y el suelo.
  m.bloque(520, 13, 6, MAD2, { y: 7, z: Z + 3, r: 1.6 }).bloque(520, 15, 22, MAD2, { y: 184, z: Z + 10, r: 2.4 }).bloque(520, 2.4, 1.4, MAD3, { y: 178, z: Z + 21.4, r: 0.6 });
  for (let k = 0; k < 9; k++) for (let j = 0; j < 4; j++) m.bloque(129.4, 2, 21.4, ['#a86f42', '#9d6539', '#b0774a', '#a46b3f'][(az() * 4) | 0], { x: -260 + j * 130 + (k % 2) * 62, y: -1, z: Z + 8 + k * 22, r: 0.5 });
}

function alfombra(m, c = TEAL) {
  m.en({ x: -10, z: 16, sz: 0.44 }, () => {
    m.torno([[0, 0], [104, 0], [105, 0.8], [104, 1.7], [0, 1.7]], ORO, { n: 64 }).torno([[0, 1.7], [97, 1.7], [97.4, 2.2], [97, 2.6], [0, 2.6]], c, { n: 64 }).torno([[72, 2.4], [74, 3.6], [79, 3.6], [81, 2.4]], CREMA, { n: 64 }).torno([[38, 2.4], [40, 3.6], [43, 3.6], [45, 2.4]], ORO, { n: 48 });
  });
  for (let i = 0; i < 40; i++) { const a = (i / 40) * PI * 2; m.bloque(2.6, 1.2, 6, CREMA, { x: -10 + cos(a) * 107, y: 0.8, z: 16 + sin(a) * 107 * 0.44, ry: PI / 2 - a, r: 0.4 }); }
}

export function mesita(m) {
  m.en({ x: -128, z: 14 }, () => {
    m.torno([[0, 40], [31, 40], [32.4, 41.6], [32.4, 43.4], [31, 45], [0, 45]], MAD3, { n: 44 }).torno([[0, 34], [23, 34], [24, 37], [23, 40], [0, 40]], MAD2, { n: 36 });
    for (let k = 0; k < 3; k++) { const a = 0.5 + (k * 2 * PI) / 3; m.tubo([[cos(a) * 13, 36, sin(a) * 13], [cos(a) * 17, 18, sin(a) * 17], [cos(a) * 24, 1.6, sin(a) * 24]], (t) => 3.2 - t, MAD2, { n: 12, tramos: 10 }); }
    m.torno([[0, 45], [12, 45], [15, 46.6], [15.4, 47.6], [14, 47.4], [0, 46.2]], CREMA, { x: -3, z: 6, n: 36 });
    m.en({ x: -3, y: 46.6, z: 6, ry: -0.5 }, () => {
      m.torno([[0, 0], [6, 0], [8.4, 3], [9.4, 9], [9.6, 14], [9, 14.6], [8.4, 14], [8.2, 11.4], [0, 11.4]], NARANJA, { n: 36 }).torno([[0, 11.6], [8.3, 11.6]], '#5a2f1c', { n: 32 }).torno([[9.3, 7], [9.9, 8], [9.9, 9.6], [9.5, 10.6]], CREMA, { n: 36 });
      m.pon(new T.TorusGeometry(4.6, 1.5, 12, 24, PI), NARANJA, { x: 9, y: 8, rz: -PI / 2 });
    });
    m.en({ x: 15, y: 45, z: -8, ry: 0.4 }, () => m.bloque(20, 3.4, 15, TEAL, { y: 1.8, r: 0.8 }).bloque(18, 2.2, 14, CREMA, { x: 0.8, y: 1.8, r: 0.3 }).bloque(17, 3, 13, ROJO, { y: 5.2, ry: 0.3, r: 0.8 }));
  });
}

/** Un farol de colgar. `v`: lo que da luz. */
export function farol(m, v, x, y, z, s = 1.25) {
  m.tubo([[x, 182, z], [x, y + 42 * s, z]], 1, HIERRO, { n: 8, tramos: 1 });
  m.en({ x, y, z, s }, () => {
    m.torno([[0, 0], [11, 0], [11.6, 1.6], [9.4, 4.4], [8, 5], [0, 5]], HIERRO, { n: 30 }).torno([[0, 42], [2.4, 41.4], [3.4, 38], [9.8, 32], [10.4, 30], [8, 29.4], [0, 29.4]], HIERRO, { n: 30 });
    for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; m.tubo([[cos(a) * 8.2, 4, sin(a) * 8.2], [cos(a) * 9, 17, sin(a) * 9], [cos(a) * 8.2, 30.4, sin(a) * 8.2]], 0.7, ORO, { n: 7, tramos: 8 }); }
  });
  v.en({ x, y, z, s }, () => v.torno([[0, 5], [6.8, 5.4], [7.7, 17], [6.8, 29], [0, 29.4]], '#ffe6a6', { n: 28 }));
}

export function maceta(m, x, y, z, s, c = ROJO) {
  m.torno([[0, 0], [8, 0], [10.6, 13], [12, 13.4], [12.2, 17], [10.6, 17.4], [10, 15], [0, 15]].map(([a, b]) => [a * s, b * s]), c, { x, y, z, n: 32 });
  m.torno([[0, 15], [10.2, 15]].map(([a, b]) => [a * s, b * s]), '#4b3324', { x, y, z, n: 28 });
}
/** Una hoja ancha con su nervio. `l`: su largo; crece hacia arriba y se dobla hacia fuera. */
function hoja(m, l, ancho, dobla, c) {
  const g = new T.PlaneGeometry(1, 1, 8, 16), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, t = p.getY(i) + 0.5, w = ancho * sin(PI * t ** 0.8) ** 0.85, q = dobla * t * t;
    p.setXYZ(i, u * w, l * t * (1 - 0.18 * dobla * t), q * l * 0.55 - abs(u) * w * 0.28 + 0.01);
  }
  g.computeVertexNormals();
  const d = g.clone(), ix = d.index.array;
  for (let j = 0; j < ix.length; j += 3) [ix[j], ix[j + 1]] = [ix[j + 1], ix[j]];
  d.computeVertexNormals();
  m.pon(g, c).pon(d, c);
  m.tubo(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [0, l * t * (1 - 0.18 * dobla * t), dobla * t * t * l * 0.55 + 0.5]; }), (t) => 0.9 - t * 0.6, '#9ccf7c', { n: 6, tapas: false });
}
export const planta = (m, n, l, w, c = [HOJA, HOJA2]) => { for (let i = 0; i < n; i++) m.en({ ry: i * 2.4 + 0.4, rx: 0.16 + 0.44 * (((i * 3) % 4) / 3) }, () => hoja(m, l * (0.78 + 0.22 * (((i * 7) % 5) / 4)), w, 0.4 + 0.5 * (((i * 3) % 4) / 3), c[i % c.length])); };
const estante = (m, x, y, w, z = Z + 14) => { m.bloque(w, 4.4, 26, MAD3, { x, y, z, r: 1.2 }); for (const s of [-1, 1]) m.placa(forma([[0, 0], [16, 0], [0, -14]]), 3.4, MAD2, { x: x + s * (w / 2 - 8) - 1.7, y: y - 2, z: Z + 1, ry: -PI / 2, bisel: 0.4 }); };
const LOMOS = [ROJO, TEAL, ORO2, AZUL, '#8a3f5c', '#4f7d3c', NARANJA, NOCHE];
export function libros(m, x, y, n, az, z = Z + 15) {
  for (let i = 0, q = x; i < n; i++) {
    const w = 4.4 + az() * 3.4, h = 19 + az() * 9, c = LOMOS[(az() * 8) | 0], cae = i === n - 1 ? 0.2 : 0;
    m.en({ x: q + w / 2 + (cae ? 2.6 : 0), y, z, rz: cae }, () => m.bloque(w, h, 17, c, { y: h / 2, r: 1 }).bloque(w + 0.3, 1.4, 17.2, ORO, { y: h * 0.8, r: 0.3 }).bloque(w + 0.3, 1.4, 17.2, ORO, { y: h * 0.24, r: 0.3 }));
    q += w + 0.7;
  }
}

/** El rincón de cada refugio, a la derecha de la ventana. Lo que brilla va en `v`; `h` son los halos: x, y, z y tamaño. */
const X = 122;
const RINCON = {
  cabana(m, v, h) {
    // La chimenea de piedra con su repisa, el fuego y los leños.
    const az = semilla(5), P = ['#8d8a86', '#7b7874', '#9c9893', '#6f6d6b'];
    m.bloque(92, 190, 20, '#5c5a5a', { x: X + 6, y: 95, z: Z + 10, r: 1 });
    for (let f = 0; f < 12; f++) for (let k = 0; k < 5; k++) {
      const x = X - 32 + k * 19, y = 9 + f * 15.4;
      if (y < 82) continue;
      // Una hilera sí y otra no, corrida medio sillar, con sus dos medios en las orillas.
      if (f % 2) { if (k < 4) m.bloque(17.8, 14.2, 12 + az() * 3, P[(az() * 4) | 0], { x: x + 9.5, y, z: Z + 20, r: 3.4 }); else for (const s of [-1, 1]) m.bloque(8.6, 14.2, 12 + az() * 3, P[(az() * 4) | 0], { x: X + 6 + s * 42.8, y, z: Z + 20, r: 3 }); } else m.bloque(17.8, 14.2, 12 + az() * 3, P[(az() * 4) | 0], { x, y, z: Z + 20, r: 3.4 });
    }
    m.bloque(62, 74, 4, '#241a1c', { x: X + 6, y: 38, z: Z + 21, r: 0.5 });
    for (const s of [-1, 1]) for (let k = 0; k < 5; k++) m.bloque(16, 14.6, 18, P[(az() * 4) | 0], { x: X + 6 + s * 38.6, y: 7.6 + k * 15.2, z: Z + 23, r: 3 });
    m.bloque(104, 9, 34, MAD3, { x: X + 6, y: 86, z: Z + 25, r: 2 }).bloque(94, 5, 28, MAD2, { x: X + 6, y: 79.6, z: Z + 23, r: 1.4 });
    m.bloque(98, 5, 40, '#7b7874', { x: X + 6, y: 2.5, z: Z + 32, r: 2 });
    for (const [x, y, r, a] of [[-9, 11, 5.6, 0.1], [11, 11, 5.4, -0.12], [1, 19, 5, 0.3]]) m.en({ x: X + 6 + x, y, z: Z + 32, ry: a }, () => m.cil(r, r, 30, MAD2, { rz: PI / 2 + a * 0.4, n: 16 }).cil(r * 0.86, r * 0.86, 30.6, '#e0b27a', { rz: PI / 2 + a * 0.4, n: 16 }));
    for (const [x, s, c] of [[-13, 0.8, '#ff8a24'], [12, 0.9, '#ff7a1c'], [0, 1.36, '#ffb33a'], [-3, 0.8, '#fff0b0']]) v.torno(curva([[0, 0], [7, 6], [8.6, 14], [5, 24], [2, 33], [0, 40]], 20).map(([a, b]) => [a * s, b * s]), c, { x: X + 6 + x, y: 17, z: Z + 33 + (s < 0.85 ? 5 : 0), sz: 0.6, n: 20 });
    h.push([X + 6, 38, Z + 40, 4.2]);
    // Sobre la repisa: un reloj no, que ya hay torre; un cuadrito del cerro, una vela y un jarrito.
    m.en({ x: X - 12, y: 91, z: Z + 33, rx: -0.12 }, () => m.bloque(34, 28, 3, ORO2, { y: 14, r: 1 }).bloque(28, 22, 2, '#9fd3da', { y: 14, z: 1.4, r: 0.4 }).placa(forma([[-13, 0], [-3, 13], [2, 8], [6, 11], [13, 0]]), 1.4, TEAL, { y: 4, z: 2, bisel: 0.3 }).placa(forma([[-3, 13], [-6.4, 8.6], [-3, 9.6], [0.4, 9.6]]), 1.8, NIEVE, { y: 4, z: 2, bisel: 0.2 }));
    maceta(m, X + 36, 90.6, Z + 33, 0.72, TEAL);
    m.en({ x: X + 36, y: 101, z: Z + 33 }, () => planta(m, 7, 20, 4));
  },
  mirador(m) {
    maceta(m, X + 14, 0, -18, 2.1);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; m.pon(new T.TorusGeometry(2.1, 0.8, 8, 14), ORO, { x: X + 14 + cos(a) * 24, y: 31.6, z: -18 + sin(a) * 24, ry: PI / 2 - a }); }
    m.en({ x: X + 14, y: 31, z: -18 }, () => planta(m, 11, 74, 14));
    // El catalejo del mirador, en su repisa, y la carta del lago.
    m.en({ x: X + 6, y: 146, z: Z + 2 }, () => m.bloque(62, 40, 2.6, MAD2, { r: 1 }).bloque(56, 34, 2, '#f3dfb4', { z: 1.2, r: 0.4 }).placa(forma([[-20, -8], [-9, 9], [-3, 1], [4, 6], [12, -8]]), 1.2, '#b98a4e', { x: -2, z: 2, bisel: 0.3 }).torno([[0, 0], [9, 0], [9, 0.8], [0, 0.8]], '#6fb7c4', { x: 15, y: -8, z: 2.2, rx: PI / 2, sz: 0.5, n: 26 }).tubo([[-22, -11, 3], [-12, -13, 3], [-4, -10, 3], [4, -12.6, 3], [22, -11, 3]], 0.7, ROJO, { n: 6 }));
  },
  observatorio(m) {
    m.torno([[0, 0], [31, 0], [32, 2.4], [30, 5], [0, 5]], MAD2, { x: X + 8, z: -20, n: 40 });
    m.en({ x: X + 6, y: 5, z: -20, s: 1.36, ry: 2.6 }, () => {
      for (const a of [0.6, 2.7, 4.8]) m.tubo([[cos(a) * 3, 52, sin(a) * 3], [cos(a) * 19, 0, sin(a) * 19]], (t) => 2.6 - 0.7 * t, MAD, { n: 10, tramos: 3 }).cil(2.8, 2.8, 2, ORO, { x: cos(a) * 19, y: 1, z: sin(a) * 19, n: 14 });
      m.cil(4.6, 5.8, 6, AZUL, { y: 53, n: 22 }).esfera(4.6, ORO, { y: 58, n: 20 });
      m.en({ y: 63, rz: 0.56 }, () => {
        const c = (x0, x1, r0, r1, t) => m.torno([[0, x0], [r0 - 0.6, x0], [r0, x0 + 0.6], [r1, x1 - 0.6], [r1 - 0.6, x1], [0, x1]].map(([r, y]) => [r, -y]).reverse(), t, { rz: PI / 2, n: 34 });
        c(-32, -26, 3.4, 3.8, '#3a2a2a'); c(-26.4, -8, 4.2, 4.2, ORO2); c(-9, 8, 6, 6.2, ORO); c(7, 34, 8.2, 9, ORO); c(31, 40, 11, 11.4, AZUL);
        for (const [x, r] of [[-26, 5], [-8.4, 7], [7.4, 9.4]]) c(x - 1.4, x + 1.4, r, r, AZUL);
        m.esfera(1, ['#7fe0d6', '#e9fffb'], { x: 39.4, sx: 2.2, sy: 9.6, sz: 9.6, n: 28 });
      });
    });
    // El mapa de estrellas.
    m.en({ x: X + 24, y: 146, z: Z + 2 }, () => {
      m.bloque(60, 46, 2.6, ORO2, { r: 1 }).bloque(54, 40, 2, NOCHE, { z: 1.2, r: 0.4 });
      const E = [[-20, 8], [-11, 13], [-3, 7], [5, 9], [9, -1], [-1, -6], [18, 12], [20, -11], [-18, -12]];
      for (const [i, [x, y]] of E.entries()) m.esfera(i % 3 ? 1.3 : 1.9, i % 2 ? CREMA : ORO, { x, y, z: 3, n: 12 });
      for (let i = 0; i < 5; i++) m.tubo([[...E[i], 2.6], [...E[i + 1], 2.6]], 0.4, '#8fb6d8', { n: 6, tramos: 1 });
    });
  },
  faro(m, v, h) {
    m.en({ x: X + 10, z: -24 }, () => {
      m.torno([[0, 0], [32, 0], [32, 5], [29, 6], [25, 64], [27, 66], [27, 69], [0, 69]], CREMA, { n: 44 });
      for (const [y, r] of [[14, 29.2], [38, 27.1]]) m.torno([[0, y], [r, y], [r - 1.1, y + 13], [0, y + 13]], ROJO, { n: 44 });
      m.torno([[0, 69], [35, 69], [36, 71], [35, 74], [0, 74]], MAD2, { n: 44 }).torno([[0, 118], [27, 118], [28, 121], [16, 133], [5, 142], [3, 146], [0, 148]], ROJO, { n: 40 }).esfera(3.4, ORO, { y: 149, n: 18 });
      for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; m.cil(1.4, 1.4, 45, HIERRO, { x: cos(a) * 23, y: 96, z: sin(a) * 23, n: 8 }).cil(1, 1, 13, HIERRO, { x: cos(a) * 33, y: 80, z: sin(a) * 33, n: 8 }); }
      m.pon(new T.TorusGeometry(33, 1.1, 8, 44), HIERRO, { y: 86, rx: PI / 2 });
    });
    v.torno([[0, 76], [9, 77], [13, 90], [14, 97], [13, 104], [9, 116], [0, 117]], '#fff0b8', { x: X + 10, z: -24, n: 30 });
    h.push([X + 10, 97, 0, 7]);
  },
  estacion(m, v, h) {
    m.en({ x: X + 4, z: -22 }, () => {
      m.bloque(66, 7, 46, HIERRO, { y: 16, r: 2 }).bloque(70, 56, 48, ROJO, { y: 46, r: 9 }).bloque(72, 6, 50, ORO, { y: 40, r: 2 }).bloque(66, 11, 44, '#a5341f', { y: 77, r: 5 }).bloque(40, 6, 24, HIERRO, { y: 85, r: 2 });
      for (const x of [-22, 0, 22]) m.bloque(19, 25, 3, ORO, { x, y: 58, z: 24, r: 1.4 }).bloque(15.6, 21.6, 3, ['#3f7f92', '#bfe9ee'], { x, y: 58, z: 25, r: 1 });
      m.placa(forma([[-14, 0], [-3, 13], [2, 7], [6, 10], [13, 0]]), 1.6, CREMA, { y: 23, z: 24.4, bisel: 0.4 });
      m.tubo([[0, 88, 0], [9, 103, 0], [9, 118, 0], [0, 127, 0]], 3.2, HIERRO, { n: 12, tramos: 18 });
      for (const x of [-11, 11]) m.cil(6.4, 6.4, 4, ORO, { x, y: 131 + x * 0.22, rx: PI / 2, n: 26 }).cil(2, 2, 5.4, HIERRO, { x, y: 131 + x * 0.22, rx: PI / 2, n: 14 });
      m.bloque(28, 5, 5, HIERRO, { y: 128, rz: 0.22, r: 1.4 }).tubo([[-40, 131.8, 0], [90, 159.6, 0]], 1.5, '#54646d', { n: 8, tramos: 1 }).bloque(9, 13, 34, HIERRO, { x: -42, y: 131.4, z: -18, r: 1.6 });
      for (const x of [-20, 20]) for (const z of [-14, 14]) m.bloque(6, 12, 6, MAD2, { x, y: 6, z, r: 1 });
    });
    farol(m, v, X + 52, 92, -20, 0.7);
    h.push([X + 52, 104, -14, 2]);
  },
  jardin(m) {
    estante(m, X + 8, 118, 92); estante(m, X + 8, 62, 92);
    const MA = [[-28, 120, ROJO, 0], [4, 120, TEAL, 1], [36, 120, ORO2, 2], [-26, 64, ORO2, 1], [8, 64, ROJO, 2], [38, 64, TEAL, 0]];
    for (const [x, y, c, k] of MA) {
      maceta(m, X + 8 + x, y, Z + 16, 0.9, c);
      m.en({ x: X + 8 + x, y: y + 13.4, z: Z + 16 }, () => {
        if (k === 0) planta(m, 8, 25, 5.4);
        else if (k === 1) for (const [a, b, q] of [[0, 21, '#ff8fa8'], [-7, 15, '#ffd166'], [6, 14, '#ff8fa8']]) { m.tubo([[0, 0, 0], [a * 0.6, b * 0.6, 2], [a, b, 3]], 0.9, HOJA, { n: 7 }); for (let i = 0; i < 6; i++) { const t = (i * PI) / 3; m.esfera(2.7, q, { x: a + cos(t) * 3.4, y: b + sin(t) * 3.4, z: 3.6, sz: 0.5, n: 12 }); } m.esfera(2.3, ORO, { x: a, y: b, z: 4.6, n: 12 }); }
        else { m.esfera(8.4, HOJA2, { y: 8, sy: 1.16, n: 22 }); for (let i = 0; i < 10; i++) m.en({ ry: (i * PI) / 5 }, () => m.tubo([[0, -1, 5.4], [0, 8, 8.7], [0, 17, 3]], 0.7, '#e3f0c0', { n: 6 })); m.esfera(3, '#ff7f9c', { y: 18, n: 14 }); }
      });
    }
    maceta(m, X + 26, 0, -8, 1.6); m.en({ x: X + 26, y: 23, z: -8 }, () => planta(m, 9, 38, 8));
  },
  biblioteca(m) {
    const az = semilla(9);
    m.bloque(96, 164, 5, '#4f2c22', { x: X + 10, y: 82, z: Z + 4, r: 1 });
    for (const s of [-1, 1]) m.bloque(7, 168, 30, MAD2, { x: X + 10 + s * 48, y: 84, z: Z + 16, r: 1.6 });
    for (let k = 0; k < 5; k++) m.bloque(94, 5, 28, MAD3, { x: X + 10, y: 6 + k * 40, z: Z + 16, r: 1.2 });
    libros(m, X - 32, 8.6, 11, az); libros(m, X - 32, 48.6, 6, az); libros(m, X - 32, 88.6, 12, az); libros(m, X - 2, 128.6, 7, az);
    m.en({ x: X + 32, y: 48.6, z: Z + 18 }, () => m.torno([[0, 0], [9, 0], [9.4, 2], [3, 4], [2, 7], [0, 7]], ORO2, { n: 26 }).esfera(10, '#5fa9c4', { y: 19, n: 30 }).pon(new T.TorusGeometry(12, 1, 8, 36), ORO, { y: 19, rz: 0.4 }).esfera(4, HOJA2, { x: 3, y: 23, z: 7.4, sz: 0.4, n: 16 }).esfera(3.4, HOJA2, { x: -4, y: 15, z: 7.6, sz: 0.4, sy: 1.3, n: 16 }));
    m.en({ x: X - 20, y: 128.6, z: Z + 18 }, () => m.torno([[0, 0], [7, 0], [8, 5], [5, 14], [3.4, 19], [4.6, 22], [0, 21]], TEAL, { n: 28 }));
  },
  molino(m) {
    m.en({ x: X + 8, y: 108, z: Z + 20 }, () => {
      m.cil(9, 9, 34, MAD2, { z: -10, rx: PI / 2, n: 26 }).torno([[0, 0], [12, 0], [12, 4], [7, 9], [0, 10]], ORO2, { rx: PI / 2, z: 6, n: 30 });
      for (let k = 0; k < 4; k++) m.en({ rz: (k * PI) / 2 + 0.36, z: 7 }, () => {
        m.bloque(4, 62, 3.4, MAD2, { y: 34, r: 1 });
        for (let i = 0; i < 6; i++) m.bloque(18, 1.8, 2, MAD3, { x: 9, y: 17 + i * 9, z: 0.6, r: 0.5 });
        m.bloque(1.8, 47, 2, MAD3, { x: 17.6, y: 39.5, z: 0.6, r: 0.5 }).bloque(15, 44, 1, CREMA, { x: 9.4, y: 39.5, z: -1, r: 0.3 });
      });
    });
    for (const [x, z, s, c] of [[-14, -14, 1, '#efd09c'], [22, -20, 1.14, '#e8c48a'], [6, 4, 0.86, '#f3d8a9']]) m.en({ x: X + 10 + x, z, s }, () => m.torno(curva([[17, 0], [21, 6], [21, 24], [16, 36], [9, 41], [9, 44], [14, 50], [11, 51], [0, 47]], 30).concat([[0, 47]]), c, { n: 34 }).torno([[0, 0], [17, 0]], c, { n: 20 }).pon(new T.TorusGeometry(9.4, 1.6, 10, 28), MAD2, { y: 42.5, rx: PI / 2 }));
  },
  reloj(m) {
    // La caja, la esfera sin agujas (las pone la app) y el péndulo.
    m.en({ x: X + 8, z: Z + 18 }, () => {
      m.bloque(66, 14, 34, MAD2, { y: 7, r: 2 }).bloque(56, 160, 28, MAD, { y: 88, r: 2 }).bloque(64, 60, 32, MAD2, { y: 138, r: 3 });
      m.placa(forma([[-36, 0], [-20, 14], [0, 21], [20, 14], [36, 0]]), 32, MAD3, { y: 167, z: -16, bisel: 1 });
      m.bloque(38, 78, 3, ORO2, { y: 60, z: 13.4, r: 1.6 }).bloque(33, 73, 3, '#2b2130', { y: 60, z: 14.2, r: 1 });
      m.torno([[0, 0], [26, 0], [27, 2], [25, 4], [23.6, 3], [0, 3]], ORO, { y: 138, z: 16, rx: PI / 2, n: 54 }).torno([[0, 3], [23, 3], [23, 3.6], [0, 3.6]], CREMA, { y: 138, z: 16, rx: PI / 2, n: 50 });
      for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; m.bloque(i % 3 ? 1.4 : 2.4, i % 3 ? 3.4 : 5.4, 1, NOCHE, { x: sin(a) * 19, y: 138 + cos(a) * 19, z: 20, rz: -a, r: 0.3 }); }
      m.cil(1.2, 1.2, 50, ORO, { x: 4, y: 66, z: 18, rz: 0.12, n: 10 }).torno([[0, 0], [10, 0], [11, 1.6], [10, 3.2], [0, 4]], ORO, { x: 7.4, y: 40, z: 16.4, rx: PI / 2, n: 36 });
    });
  },
  puente(m) {
    // La maqueta del puente colgante, sobre su mesa.
    m.bloque(104, 7, 46, MAD3, { x: X, y: 52, z: -26, r: 2 });
    for (const x of [-44, 44]) for (const z of [-15, 15]) m.bloque(6.4, 50, 6.4, MAD2, { x: X + x, y: 25, z: -26 + z, r: 1.4 });
    m.en({ x: X, y: 56, z: -26 }, () => {
      for (const s of [-1, 1]) {
        m.torno(curva([[21, 0], [18, 12], [11, 26], [5, 34], [0, 37]], 16), TEAL2, { x: s * 38, n: 7, ry: s }).torno([[9, 27.6], [5.4, 33.6], [0, 37.6]], NIEVE, { x: s * 38, n: 7, ry: s });
        for (const z of [-5, 5]) m.bloque(3, 44, 3, ROJO, { x: s * 21, y: 30, z, r: 0.8 });
        m.bloque(3, 3, 13, ROJO, { x: s * 21, y: 47, r: 0.8 });
      }
      for (let i = 0; i < 15; i++) m.bloque(3.4, 1.6, 11, i % 2 ? MAD3 : MAD, { x: -25 + i * 3.6, y: 22 - 2.4 * sin((i / 14) * PI), r: 0.4 });
      for (const z of [-5, 5]) { const y = (x) => 24 + 26 * (x / 21) ** 2 * 0.92; m.tubo(Array.from({ length: 13 }, (_, i) => { const x = -21 + i * 3.5; return [x, y(x), z]; }), 0.8, CREMA, { n: 7 }); for (let i = 1; i < 8; i++) { const x = -21 + i * 5.25; m.cil(0.4, 0.4, y(x) - 21, CREMA, { x, y: (y(x) + 21) / 2, z, n: 6 }); } }
      m.torno([[0, 0], [15, 0], [15, 1.4], [0, 1.4]], '#5fb6c8', { sx: 1.2, n: 34 });
    });
    m.en({ x: X + 6, y: 146, z: Z + 2 }, () => m.torno([[0, 0], [22, 0], [23, 2], [22, 4], [0, 4]], ORO2, { rx: PI / 2, n: 44 }).torno([[0, 4], [19, 4], [19, 4.8], [0, 4.8]], CREMA, { rx: PI / 2, n: 40 }).placa(forma([[-3.6, 0], [0, 16], [3.6, 0]]), 1.6, ROJO, { z: 5, rz: -0.6, bisel: 0.3 }).placa(forma([[-3.6, 0], [0, -16], [3.6, 0]].reverse()), 1.6, NOCHE, { z: 5, rz: -0.6, bisel: 0.3 }).esfera(2.4, ORO, { z: 6.6, n: 14 }));
  },
  planetario(m, v, h) {
    m.en({ x: X + 6, z: -24 }, () => {
      m.torno([[0, 0], [28, 0], [29, 3], [24, 6], [7, 11], [4, 20], [4, 70], [0, 70]], MAD2, { n: 40 }).torno([[4, 38], [7, 41], [4, 44]], ORO, { n: 26 });
      m.en({ y: 92, rx: 0.36, rz: -0.16 }, () => {
        for (const [r, a, s, c] of [[26, 0.6, 4.4, '#d98a4a'], [36, 2.3, 6, '#4f9ac4'], [47, 4, 8, '#e6b566']]) {
          m.pon(new T.TorusGeometry(r, 0.9, 8, 64), ORO, { rx: PI / 2 }).esfera(s, c, { x: cos(a) * r, z: sin(a) * r, n: 26 });
          if (s === 8) m.torno([[10, -0.5], [14, 0], [10, 0.5]], CREMA, { x: cos(a) * r, z: sin(a) * r, rz: 0.3, n: 34 });
          if (s === 6) m.esfera(1.8, NIEVE, { x: cos(a) * r + 9, y: 3, z: sin(a) * r, n: 14 });
        }
      });
    });
    v.esfera(13, '#ffd46a', { x: X + 6, y: 92, z: -24, n: 32 });
    h.push([X + 6, 92, -6, 3.6]);
  },
  sol(m, v, h) {
    m.en({ x: X + 8, y: 118, z: Z + 6 }, () => {
      m.torno([[0, 0], [24, 0], [26, 3], [23, 7], [0, 9]], ORO, { rx: PI / 2, n: 50 });
      for (let i = 0; i < 16; i++) m.en({ rz: (i * PI) / 8 }, () => m.placa(forma(i % 2 ? [[-4.4, 0], [4.4, 0], [0, 17]] : [[-5.6, 0], [5.6, 0], [2.6, 12], [0, 26], [-2.6, 12]]), 3, i % 2 ? ORO2 : ORO, { y: 27, z: 1, bisel: 0.7 }));
      for (const s of [-1, 1]) m.esfera(2.3, NOCHE, { x: s * 8, y: 3, z: 8.6, n: 14 }).esfera(3.6, '#f59a52', { x: s * 14, y: -5, z: 6.6, sz: 0.4, n: 16 });
      m.tubo([[-7, -5, 8.6], [0, -9.4, 9], [7, -5, 8.6]], 1.1, NOCHE, { n: 8 });
    });
    maceta(m, X + 4, 0, -14, 1.5, TEAL);
    m.en({ x: X + 4, y: 21, z: -14 }, () => {
      for (const [x, y, k] of [[-12, 34, 0.8], [11, 27, 0.7]]) {
        m.tubo([[0, 0, 0], [x * 0.4, y * 0.5, 1], [x, y, 5]], 1.3, HOJA, { n: 8 });
        m.en({ x, y, z: 6, s: k, rx: 0.1 }, () => { for (let i = 0; i < 14; i++) m.en({ rz: (i * PI) / 7 }, () => m.esfera(1, ORO, { y: 11.4, sx: 2.7, sy: 6.4, sz: 1.2, n: 14 })); m.torno([[0, 0], [7.4, 0], [8, 1.6], [0, 4]], MAD2, { rx: PI / 2, n: 28 }); });
      }
      for (const a of [0.4, 2.6, 4.4]) m.en({ ry: a }, () => hoja(m, 20, 6, 1, HOJA2));
    });
    h.push([X + 8, 118, -20, 5]);
  },
};

const TONOS = { observatorio: ['#4c5276', '#454b6d', '#535a80', '#484e72'], mirador: ['#2f716c', '#2a6863', '#357a74', '#2d6d68'], faro: ['#4b5a78', '#455370', '#526181', '#485674'], estacion: ['#8d4a43', '#84443e', '#96514a', '#884741'], jardin: ['#357a72', '#2f716a', '#3b837a', '#33766e'], reloj: ['#4f6384', '#495c7b', '#566a8d', '#4c5f7f'], puente: ['#3f6c86', '#3a657e', '#45748f', '#3d6982'], planetario: ['#43497e', '#3d4375', '#4a5088', '#404679'] };
const MADERA = ['#a1643f', '#97603d', '#aa6b45', '#9c613c'];

export const CUARTOS = {
  cuarto(tipo) {
    const m = new Modelo(), v = new Modelo(), h = [[-104, 146, -10, 3.4]];
    pared(m, TONOS[tipo] ?? MADERA);
    alfombra(m, { estacion: AZUL, faro: AZUL, sol: ROJO, molino: '#4f7d3c' }[tipo]);
    mesita(m);
    farol(m, v, -104, 128, -16);
    RINCON[tipo](m, v, h);
    const g = malla(m), luz = new T.Mesh(v.geometria(), brillo({ vertexColors: true }));
    // El resplandor suma luz sin tapar: por la ventana se tiene que ver lo de afuera.
    const brilla = halos(h, '#ffb04a', 0.34);
    Object.assign(brilla.material, { blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor });
    g.add(luz, brilla);
    return g;
  },
  /** El rótulo de «Nombre de la montaña»: dos tablas colgadas de dos cuerdas, con el centro limpio para el texto. */
  tabla() {
    const m = new Modelo();
    m.bloque(290, 34.4, 9, '#7d4526', { y: 17.4, r: 3 }).bloque(286, 34.4, 9, '#744022', { x: 1, y: -17.4, r: 3 });
    for (const s of [-1, 1]) {
      m.bloque(13, 76, 6, MAD2, { x: s * 122, z: -7, r: 2 }).tubo([[s * 122, 35, 1], [s * 122, 74, 1]], 2.4, '#d9a75c', { n: 8, tramos: 1 }).pon(new T.TorusGeometry(5, 1.8, 10, 22), ORO, { x: s * 122, y: 33, z: 5 });
      for (const y of [17, -17]) m.esfera(3.4, ORO, { x: s * 134, y, z: 5, sz: 0.6, n: 18 });
      for (const y of [18, -18]) m.bloque(150, 1.1, 0.5, '#5e3019', { x: s * 30, y: y + s * 8, z: 4.6, r: 0.2 });
    }
    return malla(m);
  },
  // Lo que el anfitrión lleva en la mano, con el centro en el origen y del tamaño de una moneda.
  salvavidas() { const m = new Modelo(); for (let i = 0; i < 8; i++) m.pon(new T.TorusGeometry(15, 5, 14, 10, PI / 4 + 0.01), i % 2 ? CREMA : ROJO, { rz: (i * PI) / 4 }); return malla(m); },
  boleto() { const m = new Modelo(); m.bloque(34, 20, 1.6, ORO, { r: 1 }).bloque(30, 16, 1, CREMA, { z: 0.8, r: 0.4 }).bloque(1, 16, 0.6, ORO2, { x: 7, z: 1.4, r: 0.2 }).placa(forma([[-9, 0], [-2, 8], [1, 4], [4, 6], [8, 0]]), 0.8, TEAL, { x: -4, y: -4, z: 1.2, bisel: 0.2 }); return malla(m); },
  brote() { const m = new Modelo(); maceta(m, 0, -16, 0, 0.95, TEAL); m.en({ y: -2 }, () => { m.tubo([[0, 0, 0], [1, 8, 0], [0, 15, 0]], 1.2, HOJA, { n: 8 }); for (const s of [-1, 1]) m.en({ y: 13, rz: -s * 0.8, ry: 0.2 * s }, () => hoja(m, 15, 5, 0.3, HOJA2)); }); return malla(m); },
  espiga() { const m = new Modelo(); for (const [x, a] of [[-4, 0.2], [0, 0], [4, -0.22]]) m.en({ x, rz: a, y: -14 }, () => { m.tubo([[0, 0, 0], [0, 30, 0]], 0.9, ORO2, { n: 7, tramos: 1 }); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) m.esfera(1, ORO, { x: s * 2.2, y: 17 + i * 3.6, rz: -s * 0.5, sx: 1.9, sy: 3.6, sz: 1.9, n: 12 }); m.esfera(1, ORO, { y: 40, sx: 1.8, sy: 3.8, sz: 1.8, n: 12 }); }); return malla(m); },
  relojito() { const m = new Modelo(); m.torno([[0, 0], [14, 0], [15.4, 2], [14, 5], [12.6, 4], [0, 4]], ORO, { rx: PI / 2, z: -2, n: 40 }).torno([[0, 4], [12.6, 4], [12.6, 4.5], [0, 4.5]], CREMA, { rx: PI / 2, z: -2, n: 36 }).cil(1.6, 1.6, 4, ORO2, { y: 16.6, n: 12 }).pon(new T.TorusGeometry(3.4, 1, 8, 20), ORO2, { y: 21 }).bloque(1.6, 9, 0.8, NOCHE, { y: 4, z: 3, r: 0.2 }).bloque(1.6, 7, 0.8, NOCHE, { x: 2.6, y: 1.2, z: 3, rz: -1.2, r: 0.2 }); return malla(m); },
  rumbo() { const m = new Modelo(); m.torno([[0, 0], [14, 0], [15.4, 2], [14, 5], [12.6, 4], [0, 4]], ORO2, { rx: PI / 2, z: -2, n: 40 }).torno([[0, 4], [12.6, 4], [12.6, 4.5], [0, 4.5]], CREMA, { rx: PI / 2, z: -2, n: 36 }).placa(forma([[-2.6, 0], [2.6, 0], [0, 10]]), 0.8, ROJO, { z: 2.8, rz: -0.5, bisel: 0.2 }).placa(forma([[2.6, 0], [-2.6, 0], [0, -10]]), 0.8, NOCHE, { z: 2.8, rz: -0.5, bisel: 0.2 }).esfera(1.6, ORO, { z: 3.8, n: 12 }); return malla(m); },
  planeta() { const m = new Modelo(); m.esfera(11, ['#c8863e', '#f3c67c'], { n: 34 }).torno([[14, -0.8], [20, 0], [14, 0.8]], CREMA, { rz: 0.34, rx: 0.36, n: 48 }); return malla(m); },
};
