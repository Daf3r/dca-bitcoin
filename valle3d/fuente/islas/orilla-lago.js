// El lago que queda al otro lado del puerto. Los lugares antiguos conservan su orden.
import * as T from 'three';
import { roca } from './camino.js';
import { lamina } from './enseres-ano.js';
import { TOMA } from './gestos.js';
import { barca } from './laguna.js';
import { banderines, caida, espuma, garza, luces, ovalo } from './obra-orilla.js';
import { P } from './plantas.js';
import { follaje } from './pueblo.js';
import { casco, gajos, lona } from './casas.js';
import { molino } from './lago.js';
import { mirador } from './mirador-puerto.js';
import { mezcla, Modelo, paso, ruido, semilla } from './util.js';
import { cabo, fanal, paloDeOrilla, velaDeCuchillo, tablazon, boteDelPaseo } from './muelles.js';

const { abs, cos, floor, hypot, max, min, PI, sin } = Math;
const MAD = '#a9683a', MADO = '#6e4026', ROJO = '#dd4a34', FIERRO = '#2b3f4c', ORO = '#ffce5a', CUERDA = '#e6cf9c', CB = new T.Color();

const VCORAL = '#e2735a', VCORALO = '#b5503f', VTURQ = '#3fa9a5', VTURQO = '#2a7f80', VSOL = '#f7c65b', VLONA = '#fff1da', VROBLE = '#7a4a32', VTABLA = '#c98a5a', VTABLAO = '#a86a44', VSOGA = '#e9c98b', VLATON = '#ffce5a';
function muelle(m, pts, y, ancho = 1.7, fondo = -1.6, az = semilla(3)) {
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1], [c, d] = pts[i], l = hypot(c - a, d - b), ry = -Math.atan2(d - b, c - a), n = Math.round(l / 0.42);
    m.en({ x: (a + c) / 2, y, z: (b + d) / 2, ry }, () => {
      for (let k = 0; k < n; k++) m.bloque(0.37, 0.11, ancho + (az() - 0.5) * 0.16, ['#c98f56', '#b97c45', '#d5a068'][floor(az() * 3)], { x: -l / 2 + (k + 0.5) * (l / n), z: (az() - 0.5) * 0.06, r: 0.03 });
      for (const s of [-1, 1]) m.bloque(l, 0.16, 0.15, '#7d4c2a', { y: -0.14, z: s * (ancho / 2 - 0.22), r: 0.03 });
      const p = max(1, Math.round(l / 2.2)); for (let k = 0; k <= p; k++) for (const s of [-1, 1]) m.cil(0.12, 0.1, 0.62 - fondo, '#8a5a34', { x: -l / 2 + (k / p) * l, y: 0.52 - (0.62 - fondo) / 2, z: s * (ancho / 2 + 0.02), n: 9 }).esfera(0.13, '#f2dcae', { x: -l / 2 + (k / p) * l, y: 0.53, z: s * (ancho / 2 + 0.02), sy: 0.5, n: 9 });
    });
  }
}

const embarcadero = {
  ramal: [-5.2, 4.2, 0.6], vista: [0.6, 5.6], faroles: [[7.2, 5.4]], arbol: [6.4, 3.6],
  estorba: [[-5.2, 3.6, 1.3], [0, -1, 6.4], [2, 3.2, 3.6], [-7.3, 3.2, 1.0]],
  suelo: (x, z, y) => mezcla(y, -1.5, ovalo(x, z, 0.8, -3.6, 7.6, 8.4, 0.8, 1)),
  haz(c) {
    const { m, v, az } = c, Y = 0.62;
    muelle(m, [[-5.2, 4.5], [-5.2, -1.5]], Y, 1.9, -1.6, az); muelle(m, [[-6.15, -1.9], [5.6, -1.9]], Y, 1.9, -1.7, az);
    // La portada del muelle, con su campana y su techito.
    c.en({ x: -5.2, z: 3.75 }, () => {
      for (const l of [-1, 1]) m.bloque(0.26, 3.5, 0.26, MADO, { x: l * 1.12, y: Y + 1.7, r: 0.05 }).bloque(0.8, 0.15, 0.14, MAD, { x: l * 0.8, y: Y + 2.98, rz: l * -0.8, r: 0.03 });
      m.bloque(2.9, 0.24, 0.3, MAD, { y: Y + 3.42, r: 0.06 }); m.en({ y: Y + 3.56 }, () => lona(m, 3.6, 0.98, 0.62, VCORAL));
      m.torno([[0, 0.5], [0.12, 0.5], [0.2, 0.34], [0.24, 0.1], [0.34, 0], [0.3, -0.02], [0, 0.06]], ORO, { y: Y + 2.62, n: 18 }).esfera(0.07, FIERRO, { y: Y + 2.57, n: 8 }).cil(0.02, 0.02, 0.35, FIERRO, { y: Y + 3.24, n: 5 });
      luces(c, [[-1.7, Y + 3.5, 1.04], [0, Y + 3.5, 1.04], [1.7, Y + 3.5, 1.04]], 0.12, 0.28);
    });
    m.cil(0.16, 0.13, 1.5, '#8a5a34', { x: 5.3, y: Y + 0.55, z: -1.1, n: 10 }).cil(0.16, 0.13, 1.5, '#8a5a34', { x: 5.3, y: Y + 0.55, z: -2.7, n: 10 }).esfera(0.17, '#f2dcae', { x: 5.3, y: Y + 1.3, z: -1.1, sy: 0.5, n: 9 }).esfera(0.17, '#f2dcae', { x: 5.3, y: Y + 1.3, z: -2.7, sy: 0.5, n: 9 });
    // El mástil de las banderas, donde el muelle da la vuelta.
    paloDeOrilla(m, -5.9, Y, -2.6, 6.5, 0.14); m.cil(0.07, 0.07, 2.7, VROBLE, { x: -5.9, y: Y + 5.2, z: -2.44, rz: PI / 2, n: 7 }).cil(0.18, 0.18, 2.3, VLONA, { x: -5.9, y: Y + 5, z: -2.4, rz: PI / 2, n: 9 }); for (let i = 0; i < 5; i++) m.cil(0.2, 0.2, 0.08, VSOGA, { x: -5.9 + (i / 4 - 0.5) * 2, y: Y + 5, z: -2.4, rz: PI / 2, n: 9 });
    paloDeOrilla(m, 0.85, Y, -2.75, 3.7, 0.11); banderines(m, [-5.9, Y + 6.3, -2.6], [0.85, Y + 3.6, -2.75], 0.5, 11); banderines(m, [-5.9, Y + 6.3, -2.6], [-6.3, Y + 3.9, 3.7], 0.35, 8);
    // Dos faroles sobre el muelle y un salvavidas en el poste.
    for (const x of [-2.2, 1.7]) { m.cil(0.08, 0.06, 1.9, VROBLE, { x, y: Y + 0.95, z: -2.7, n: 7 }).cil(0.11, 0.11, 0.2, VSOGA, { x, y: Y + 1.5, z: -2.7, n: 8 }); fanal(m, v, x, Y + 2.11, -2.7, 0.92); c.hal(x, Y + 2.1, -2.7, 1.5); c.lamp(x, Y + 2, -2.2, 5); }
    m.pon(new T.TorusGeometry(0.36, 0.11, 10, 26), (x, y) => ((Math.atan2(y, x) * 2 / PI + 8.5) % 1 < 0.42 ? VCORAL : VLONA), { x: -4.18, y: Y + 0.35, z: 2.2, ry: PI / 2 });
    // La lancha del paseo, con su toldo a rayas.
    const barco = (x, z, k, ry, toldo) => c.en({ x, y: -0.02, z, ry, s: k }, () => {
      const b = barca(); m.pon(b, b.attributes.color.array);
      if (!toldo) return;
      for (const a of [-1.3, 1.25]) for (const b of [-0.55, 0.55]) m.cil(0.04, 0.035, 1.85, '#fff4de', { x: a, y: 0.92, z: b * (a > 0 ? 0.95 : 1), n: 7 });
      const n = 10; for (let i = 0; i < n; i++) lamina(m, 2, 9, (u, w) => { const X = -1.62 + ((i + u) / n) * 3.24, q = (w - 0.5) * 2; return [X, 1.86 + 0.3 * (1 - q * q) - (abs(q) > 0.97 ? 0.1 : 0), -q * 0.86]; }, i % 2 ? VLONA : VCORAL, 0.03);
      for (let i = 0; i < 13; i++) for (const l of [-1, 1]) m.cil(0.1, 0.1, 0.03, i % 2 ? VLONA : VCORAL, { x: -1.5 + i * 0.25, y: 1.8, z: l * 0.87, rx: PI / 2, n: 10 });
      luces(c, [[-1.62, 1.85, 0.92], [0, 1.85, 0.92], [1.62, 1.85, 0.92]], 0.1, 0.24);
    });
    barco(-0.4, 0.85, 1.42, -0.06, true); barco(3.6, -5.6, 0.98, 0.35, false);
    c.oso('pescador', -1.35, 0.8, { y: -0.42, alto: 2.25, ry: 0.35, guarda: true, pose: { saluda: 1, brazo: -1 }, t: 2.2 }); c.oso('osezna', 0.55, 0.8, { y: -0.32, alto: 1.75, ry: 0.1, t: 1.4 });
    m.en({ x: 2.6, y: 0.05, z: 1.15, ry: 0.1 }, () => { m.tubo([[-0.6, 0.2, 0.2], [1.5, -0.35, 0.6]], 0.045, '#c98a4a', { n: 6, tramos: 2 }); });
    // El velero, atrás, y las cuerdas de amarre.
    boteDelPaseo(c, 2.75, Y + 0.06, -2.72);
    m.tubo([[1.65, 0.25, 0.55], [2.1, 0.05, -0.3], [2.5, Y + 0.1, -0.95]], 0.035, '#e6cf9c', { n: 5 }); m.cil(0.1, 0.13, 0.34, '#6e4026', { x: 2.5, y: Y + 0.2, z: -1.0, n: 9 });
    // La carga: canastos, un barril y dos remos apoyados.
    for (const [x, z, s] of [[3.5, -2.3, 1], [4.1, -1.75, 0.8]]) m.torno([[0, 0], [0.26, 0], [0.36, 0.42], [0.4, 0.44], [0.36, 0.48], [0, 0.4]], '#d9a45a', { x, y: Y + 0.05, z, s, n: 14 }); for (let i = 0; i < 9; i++) m.esfera(0.13, i % 2 ? '#ff9a2e' : '#ffc24a', { x: 3.5 + cos(i * 2.4) * 0.2, y: Y + 0.52 + (i % 3) * 0.05, z: -2.3 + sin(i * 2.4) * 0.2, n: 8 });
    c.oso('maestra', 3.5, 4.6, { alto: 2.45, ry: -0.5, guarda: true, pose: { manos: [TOMA.senala, null] }, t: 1.1 });
  },
};

const petalo = new T.SphereGeometry(1, 9, 7), loto = (m, v, x, y, z, s, t = ['#fff0f6', '#ff5fa6'], abre = 1) => {
  for (const [n, a, l, w] of [[9, 1.12 * abre, 0.62, 0.2], [8, 0.78 * abre, 0.6, 0.19], [6, 0.38 * abre, 0.5, 0.16]]) for (let i = 0; i < n; i++) m.en({ x, y, z, ry: (i / n) * 2 * PI + n, s }, () => m.en({ rx: a }, () => m.pon(petalo, t, { y: l * 0.56, sx: w, sy: l * 0.56, sz: 0.07 })));
  v.esfera(0.15, '#ffd45e', { x, y: y + 0.16 * s, z, s, sy: 0.7 * s, n: 12 });
};
const hojaL = (m, x, z, r, ry, y = -0.27, tono = ['#3f8f55', '#7cc063']) => {
  const pos = [0, 0, 0], ix = [], n = 40, a0 = 0.16, col = []; for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (2 * PI - 2 * a0); for (const [q, h] of [[0.55, 0.012], [0.93, 0.0], [1, 0.14], [1.03, 0.14], [1.0, -0.05]]) pos.push(cos(a) * q * r, h * (r > 0.8 ? 1.25 : 0.8), sin(a) * q * r); }
  for (let i = 0; i < n; i++) { const k = 1 + i * 5; ix.push(0, k + 5, k); for (let j = 0; j < 4; j++) ix.push(k + j, k + 5 + j, k + j + 1, k + j + 1, k + 5 + j, k + 6 + j); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const A = new T.Color(tono[0]), B = new T.Color(tono[1]), R = new T.Color('#c96a5a'), t = new T.Color();
  for (let i = 0; i < pos.length / 3; i++) { const k = (i - 1) % 5, w = floor((i - 1) / 5); t.copy(B).lerp(A, i ? (w % 4 < 1.5 ? 0.5 : 0) : 0); if (i && k >= 2) t.copy(R).lerp(B, 0.35); t.toArray(col, i * 3); }
  m.pon(g, new Float32Array(col), { x, y, z, ry });
};

const GRAMA = ['#78b65c', '#a9d06e'], GRAMAO = '#5f9f4e', ROCAT = ['#dba583', '#c98a70', '#b06f63', '#e3b793', '#96606a'], PRADOS = ['#d9a9ea', '#f4a9c2', '#f7d273'];
/** Un pedazo de isla. Arriba, grama; a los lados, la roca por capas. `perfil`: [cuánto baja del filo, qué parte del radio], de arriba abajo; `cuadra`, 2 es un óvalo y 5 una losa de esquinas redondas. Devuelve el alto de un punto de arriba y dónde queda el filo hacia la cámara. */
export function terron(m, { x, y, z, rx, rz, perfil, sube = 0.3, s = 1, n = 28, vaiven = 1, cuadra = 2, aspera = 0.24 }) {
  const onda = (a) => 1 + vaiven * (0.055 * sin(2 * a + s) + 0.045 * sin(3 * a + s * 2.1) + 0.028 * sin(5 * a + s * 3.3)), borde = (a) => onda(a) / (abs(cos(a)) ** cuadra + abs(sin(a)) ** cuadra) ** (1 / cuadra), alto = (k) => sube * (1 - min(1, k) ** 2);
  const anillos = [[alto(0), 0, 0], [alto(0.36), 0.36, 0], [alto(0.7), 0.7, 0], [0, 1, 0], [-0.2, 1.045, 1], ...perfil.map(([d, k]) => [d, k, 2])], fin = perfil.at(-1)[0], pos = [], col = [], K = new T.Color();
  const P = (j, i) => { const [d, k, t] = anillos[j], a = (i / n) * 2 * PI, q = t < 1 ? 1 : 1 + (ruido(cos(a) * 2.6 + s * 5, sin(a) * 2.6 + d * 1.1 + 9) - 0.5) * (t > 1 ? aspera : aspera * 0.4) * (k > 0.1 ? 1 : 0), b = borde(a) * k * q; return [x + cos(a) * rx * b, y + d + (t > 1 && j < anillos.length - 1 ? (ruido(a * 2 + s, d * 3) - 0.5) * 0.26 : 0) * (i % n === 0 ? 0 : 1), z + sin(a) * rz * b]; };
  // (902) La grama cambia de tono poco a poco, en cada esquina. Pintada por triángulos se veía a cuadros, y las flores eran un parche rosado y otro amarillo.
  const cara = (A, B, C, t) => { pos.push(...A, ...B, ...C); for (const [a, , b] of [A, B, C]) { if (!t) K.set(GRAMA[0]).lerp(CB.set(GRAMA[1]), paso(0.2, 0.8, ruido(a * 0.9 + s, b * 0.9))); K.toArray(col, col.length); } };
  for (let j = 1; j < anillos.length; j++) for (let i = 0; i < n; i++) {
    const A = P(j - 1, i), B = P(j - 1, (i + 1) % n), C = P(j, (i + 1) % n), D = P(j, i), t = anillos[j][2], w = ruido(i * 0.7 + s * 3, j * 1.7);
    if (t === 1) K.set(GRAMAO); else K.set(ROCAT[(floor((anillos[j][0] / fin) * 4.4 + w * 1.3)) % 5]);
    K.multiplyScalar(0.95 + w * 0.1); if (j > 1) cara(A, B, C, t); if (anillos[j][1] > 0.02 || j < 2) cara(A, C, D, t);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
  return { alto: (X, Z) => { const a = Math.atan2((Z - z) / rz, (X - x) / rx); return y + alto(hypot((X - x) / rx, (Z - z) / rz) / borde(a)); }, filo: (X, e = 1) => { const u = max(-1, min(1, (X - x) / rx)), w = (1 - abs(u) ** cuadra) ** (1 / cuadra); return z + rz * w * onda(Math.atan2(w, u)) * e; } };
}
/** Las flores de un pedazo de isla: [x, z, tono]. */
const flores = (m, t, az, L) => { for (const [x, z, k] of L) P.flor(m, x, t.alto(x, z) - 0.03, z, 1.5, az, PRADOS[k]); };
let PRISMA = null; const TONOSC = ['#6fdcf0', '#45b4e6', '#8f9cf0', '#b08cf0', '#5fcbea', '#b9f0fb'];
/** Un racimo de cristales que cuelga (o nace, con `arriba`): da su propia luz, como los de las islas grandes. */
export function cristales(v, x, y, z, s, semi, n = 4, arriba = false) {
  PRISMA ??= mergePrisma(); const a = semilla(semi * 13 + 7), c = new Float32Array(PRISMA.attributes.position.count * 3), K = new T.Color(); for (let i = 0; i < c.length / 3; i++) { K.set(TONOSC[floor(i / 3) % 6]); K.b = 1.06; K.toArray(c, i * 3); } // el azul pasado de 1 es su seña: de noche `brillo` les deja su color (camino.js)
  for (let i = 0; i < n; i++) { const g = i * 2.4 + a(), ab = i ? 0.3 + a() * 0.4 : 0.05, k = s * (i ? 0.45 + a() * 0.3 : 1); v.pon(PRISMA, c, { x: x + (i ? cos(g) * s * 0.26 : 0), y, z: z + (i ? sin(g) * s * 0.26 : 0), rx: sin(g) * ab * (arriba ? 1 : -1) + (arriba ? 0 : PI), rz: -cos(g) * ab, s: k }); }
}
const mergePrisma = () => { const q = []; for (let i = 0; i < 6; i++) { const [a, b] = [i, i + 1].map((k) => (k * PI) / 3), A = [cos(a) * 0.17, -0.2, sin(a) * 0.17], B = [cos(b) * 0.17, -0.2, sin(b) * 0.17], C = [cos(b) * 0.21, 0.72, sin(b) * 0.21], D = [cos(a) * 0.21, 0.72, sin(a) * 0.21]; q.push(...A, ...D, ...B, ...B, ...D, ...C, ...D, 0, 1.12, 0, ...C); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); return g; };
/** Un cabo grueso, de dos torones, con su panza; y el noray donde se amarra. */
const noray = (m, x, y, z, s = 1) => m.en({ x, y, z, s }, () => { m.cil(0.27, 0.22, 0.95, [VROBLE, VTABLA], { y: 0.36, n: 10 }).cil(0.36, 0.3, 0.16, VCORAL, { y: 0.88, n: 10 }); for (const k of [0.42, 0.55, 0.68]) m.pon(new T.TorusGeometry(0.255, 0.06, 6, 16).rotateX(PI / 2), VSOGA, { y: k }); });
/** Lo que flota: se arma en tres modelos aparte y se mece sin salirse de su amarra. */
function flota(c, hacer, f) { const G = new T.Group(), m = new Modelo(), v = new Modelo(), h = new Modelo(); hacer(m, v, h); for (const [q, t, s] of [[m, c.obra, 1], [v, c.brilla, 0], [h, c.hojas, 1]]) if (q.partes.length) { const o = new T.Mesh(q.geometria(), t); o.castShadow = o.receiveShadow = !!s; G.add(o); } c.extra(G); c.vive((t) => f(G, t)); return G; }
/** Un arbolito de copa redonda, de los que hay en las islas. */
const COPAS = [['#a77bd6', '#d6b5f2'], ['#ee8fb4', '#ffc6d8'], ['#54b79a', '#a5e0b4'], ['#f3b04d', '#ffdf8e']];
const copita = (m, h, x, y, z, s, k) => { m.cil(0.11 * s, 0.07 * s, 1.0 * s, VROBLE, { x, y: y + 0.42 * s, z, n: 6 }); follaje(h, x, y + 1.35 * s, z, 0.72 * s, COPAS[k], k + 2, true); follaje(h, x + 0.42 * s, y + 1.02 * s, z + 0.16 * s, 0.46 * s, COPAS[k], k + 3, true); };

const garzas = {
  vista: [0, 6.4], faroles: [[-7.2, 5.6], [7.4, 5.4]], ramal: [4.9, 4.6, -1], arbol: [-7.4, 2.6],
  estorba: [[0, -2, 6.6], [4.8, 3.8, 2.0], [-3, 3, 3.4], [6.9, 1.4, 1]],
  suelo: (x, z, y) => mezcla(y, -1.35, ovalo(x, z, -0.4, -3.2, 8.2, 8.0, 0.8, 1)),
  // La sombra de la isla en el agua: dice que está en el aire.
  tinteAgua: (x, z) => ['#1d6f80', 0.55 * paso(1.15, 0.45, hypot((x - 0.5) / 3.9, (z + 3.3) / 2.6))],
  haz(c) {
    const { m, h, az } = c, X = 0.5, Z = -3.6, Y = 2.35, E = 0.8, y0 = Y + 0.22;
    flota(c, (m, v, h) => {
      const t = terron(m, { x: X, y: Y, z: Z, rx: 3.7, rz: 2.5, sube: 0.34, s: 2.3, perfil: [[-0.6, 0.98], [-1.05, 0.8], [-1.5, 0.52], [-1.95, 0.2], [-2.1, 0.04]] });
      cristales(v, X - 0.1, Y - 1.6, Z + 0.35, 1.05, 3, 5); cristales(v, X - 2.0, Y - 0.85, Z + 1.15, 0.8, 5, 3); cristales(v, X + 2.1, Y - 0.85, Z + 1.1, 0.85, 8, 3);
      // El amate de siempre, asomado al agua; sus raíces abrazan la roca y cuelgan por el filo.
      m.en({ x: X, y: y0, z: Z, s: E }, () => h.en({ x: X, y: y0, z: Z, s: E }, () => {
        const q = (l) => l.map(([a, b, d]) => [a - 0.5, b, d + 3.6]);
        m.tubo(q([[1.7, -0.3, -3.7], [1.5, 1.5, -3.6], [0.6, 3.0, -3.4], [-1.0, 4.1, -3.1]]), (t) => 0.52 - 0.26 * t, ['#8a6350', '#b98d72'], { n: 12, tramos: 22 });
        for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, r = 1.0 + az() * 0.6; m.tubo(q([[1.65, 0.7, -3.68], [1.65 + cos(a) * r * 0.55, 0.24, -3.68 + sin(a) * r * 0.5], [1.65 + cos(a) * r, -0.32, -3.68 + sin(a) * r * 0.8]]), (t) => 0.2 - 0.11 * t, '#8a6350', { n: 7, tramos: 8 }); }
        for (const [a, b, d] of [[-2.9, 4.9, -2.7], [-1.4, 5.7, -3.6], [0.4, 5.3, -2.9], [2.0, 4.9, -3.7], [0.8, 4.1, -4.4]]) m.tubo(q([[a > 0 ? 0.7 : -0.4, a > 0 ? 2.9 : 3.7, -3.3], [(a + 0.3) * 0.6, b * 0.82, (d - 3.3) / 2], [a, b, d]]), (t) => 0.2 - 0.13 * t, '#9a7360', { n: 7, tramos: 8 });
        for (const [a, b, d, r] of [[-3.1, 5.1, -2.7, 0.95], [-2.1, 5.6, -3.2, 1.15], [-0.9, 6.1, -3.6, 1.2], [0.5, 5.8, -3.0, 1.1], [1.7, 5.2, -3.7, 1.0], [2.5, 4.7, -3.9, 0.75], [0.7, 4.8, -4.5, 0.9], [-3.9, 4.6, -2.5, 0.62], [-0.4, 5.2, -2.4, 0.8]]) follaje(h, a - 0.5, b, d + 3.6, r, ['#2f7f68', '#8fd08a'], ((a + 9) * 3) | 0);
        for (let i = 0; i < 9; i++) { const a = -4.1 + i * 0.42, l = 0.8 + ((i * 7) % 5) * 0.24, d = 1.1 + (i % 2) * 0.35; h.tubo([[a, 4.5, d], [a + 0.06, 4.5 - l * 0.6, d + 0.05], [a, 4.5 - l, d]], (t) => 0.06 - 0.035 * t, '#79b86a', { n: 5, tramos: 4 }); }
        // El nido y las dos que miran desde arriba.
        m.pon(new T.TorusGeometry(0.42, 0.16, 7, 18), '#b98a52', { x: -1.75, y: 6.95, z: 0.2, rx: PI / 2 }); for (const [a, b] of [[0, 0.1], [-0.2, -0.08], [0.18, -0.06]]) m.esfera(0.13, '#cfe6ee', { x: -1.75 + a, y: 7, z: 0.25 + b, sy: 1.25, n: 9 });
        garza(m, -1.7, 6.95, 0.2, 1.5, 0.3, 'posada'); garza(m, 1.3, 5.95, 0, 1.4, PI - 0.2, 'posada');
      }));
      for (const [a, l, d] of [[-2.2, 1.3, 0.2], [-1.2, 1.7, 0.1], [2.5, 1.2, 0.1], [3.3, 0.9, -0.3]]) { const z = t.filo(X + a, 1.02); h.tubo([[X + a, Y + 0.02, z - 0.1], [X + a + 0.08, Y - 0.35, z + 0.1], [X + a + d * 0.4, Y - l, z - 0.1]], (k) => 0.055 - 0.035 * k, '#6fae62', { n: 5, tramos: 7 }); }
      for (const [a, b, s] of [[-2.3, 0.9, 0.62], [2.4, 0.9, 0.7], [-0.4, 1.7, 0.5]]) P.helecho(h, X + a, t.alto(X + a, Z + b), Z + b, s, az);
      flores(m, t, az, [[-2.9, 0.2, 0], [-1.6, 1.5, 1], [-1.2, 1.2, 2], [1.2, 1.6, 0], [1.7, 1.2, 2], [3, 0.1, 1], [-2.2, -0.7, 2]].map(([a, b, k]) => [X + a, Z + b, k]));
      // El herraje donde se agarran los cabos.
      for (const [a, b] of [[3.0, 0.9], [-3.1, 0.6]]) m.pon(new T.TorusGeometry(0.2, 0.055, 6, 16), VLATON, { x: X + a, y: Y - 0.05, z: Z + b, ry: 0.5 * Math.sign(a) });
    }, (G, t) => { G.position.y = 0.075 * sin(t * 0.55); G.rotation.set(0, 0, 0.006 * sin(t * 0.41 + 1)); });
    for (const [a, b, x, z] of [[3.0, 0.9, 6.9, 1.4], [-3.1, 0.6, -7.0, -0.9]]) { const y = c.y(x, z); noray(m, x, y, z); cabo(m, [X + a, Y - 0.1, Z + b], [x, y + 0.56, z], 0.22); }
    garza(m, -2.7, -0.62, 1.9, 1.62, PI + 0.3, 'quieta'); garza(m, -6.1, -0.6, -1.0, 1.4, 0.3, 'pesca'); garza(m, 2.5, -0.6, 1.1, 1.5, PI + 0.3, 'pesca');
    // Una más planea sobre el agua, en una vuelta larga.
    const g = new Modelo(); garza(g, 0, 0, 0, 1.5, 0, 'vuela');
    const va = c.extra(new T.Mesh(g.geometria(), c.obra)), alto = 2.5;
    c.vive((t) => { const a = t * 0.23 + 0.5; va.position.set(0.6 + cos(a) * 8, alto + sin(a * 2 + 1) * 0.3, -12.2 + sin(a) * 2.6); va.rotation.set(0.24, -Math.atan2(cos(a) * 2.6, -sin(a) * 8), 0, 'YXZ'); });
    for (const [x, z, s] of [[-6.6, 2.6, 1.15], [-5.8, 3.2, 0.9], [-7.1, -2.8, 1.1], [7.3, -1.0, 1.0]]) P.junco(h, x, max(-0.5, c.y(x, z)), z, s, az);
    // La borda desde donde se miran sin asustarlas: tres postes con su cabo.
    { const p = [[3.1, 2.75], [4.7, 2.5], [6.2, 2.9]].map(([x, z]) => [x, c.y(x, z), z]); for (const [x, y, z] of p) paloDeOrilla(m, x, y - 0.05, z, 1.05, 0.1); for (let i = 1; i < 3; i++) for (const k of [0.45, 0.86]) cabo(m, [p[i - 1][0], p[i - 1][1] + k, p[i - 1][2]], [p[i][0], p[i][1] + k, p[i][2]], 0.07, 0.035); }
    c.lamp(X - 0.6, Y + 1.4, Z + 2.4, 5);
    c.oso('osezno', 3.9, 4.1, { alto: 1.9, ry: PI - 0.55, t: 1, guarda: true }); c.oso('abuela', 5.5, 4.3, { alto: 2.35, ry: PI + 0.5, t: 2, pose: { manos: [TOMA.senala, null] } });
  },
};

const RIO = (z) => -0.2 + sin(z * 0.28 + 1) * 0.75 + max(0, z - 10) * 0.16;
const vado = {
  campo: -9, faroles: [[-6.4, 5.4], [6.5, 5.6]], arbol: [-7.2, 3.4],
  estorba: [[0, -3.5, 5.6], [0, 1, 3.4], [0, 4.5, 3.1], [0, 8.6, 3.2], [0.6, 12, 3], [1.4, 16, 3.2], [2.4, 21, 3.6], [-3.3, 6.2, 0.9], [-4.9, 1.0, 1.1], [5.0, 0.8, 1.1]],
  suelo: (x, z, y) => { const d = abs(x - RIO(z)), poza = mezcla(y, -1.2, ovalo(x, z, 0, -5.2, 6.0, 5.6, 0.72, 1)); return min(poza, mezcla(-0.95, y, paso(1.7, 3.0, d + 9 * paso(-3.5, -4.1, z)))); },
  tinteAgua: (x, z) => ['#1d6f80', 0.5 * paso(1.15, 0.45, hypot(x / 3.7, (z + 5.2) / 2.4))],
  sinCama: (x) => abs(x) < 3.0, sinBrasa: (x) => abs(x) < 2.9,
  piso: (x, s) => (abs(x) < 3 ? 0.14 : s),
  haz(c) {
    const { m, h, v, az } = c, Y = 4.15, Z = -5.3;
    // El islote de donde baja el agua: nace en una pocita, corre por su canalito y cae al vado.
    const t = terron(m, { x: 0, y: Y, z: Z, rx: 3.9, rz: 2.35, sube: 0.36, s: 5.2, vaiven: 0.7, perfil: [[-0.6, 0.97], [-1.15, 0.76], [-1.8, 0.5], [-2.5, 0.24], [-3.0, 0.04]] }), F = t.filo(0, 1.05);
    cristales(v, -1.25, Y - 1.75, Z + 0.9, 1.15, 4, 4); cristales(v, 1.45, Y - 1.7, Z + 0.9, 1.05, 6, 4); cristales(v, -2.7, Y - 0.85, Z + 0.95, 0.85, 7, 3); cristales(v, 2.8, Y - 0.85, Z + 0.95, 0.9, 9, 3);
    caida(c, [[0, Y + 0.42, Z - 0.9], [0, Y + 0.38, Z + 0.4], [0.02, Y + 0.14, F - 0.12], [0.04, Y - 0.35, F + 0.2], [0.02, Y - 2.2, F + 0.34], [0, -0.32, F + 0.42]], (k) => 1.35 + k * 0.7, 26); espuma(m, 0, -0.28, F + 0.6, 1.5, 0.6, 30);
    for (const s of [-1, 1]) for (const [k, a] of [[-0.6, 0.3], [0.15, 0.26], [0.95, 0.3], [1.7, 0.27]]) m.pon(roca((k * 3 + 4) | 0), ['#c98a70', '#ecc9a4'], { x: s * (0.92 + az() * 0.1), y: t.alto(s * 0.9, Z + k) + 0.06, z: Z + k, s: a, ry: k * 7 + s });
    copita(m, h, -2.35, t.alto(-2.35, Z - 0.1) - 0.05, Z - 0.1, 1.25, 0); copita(m, h, 2.5, t.alto(2.5, Z - 0.3) - 0.05, Z - 0.3, 1.35, 1); copita(m, h, 1.55, t.alto(1.55, Z + 0.7) - 0.05, Z + 0.7, 0.8, 3); follaje(h, -1.4, t.alto(-1.4, Z + 1.1) + 0.1, Z + 1.1, 0.36, COPAS[2], 1, true);
    for (const [a, l] of [[-3.0, 1.1], [-1.9, 1.6], [1.8, 1.4], [2.9, 1.0]]) { const z = t.filo(a, 1.02); h.tubo([[a, Y + 0.02, z - 0.1], [a + 0.08, Y - 0.4, z + 0.08], [a, Y - l, z - 0.08]], (k) => 0.055 - 0.035 * k, '#6fae62', { n: 5, tramos: 7 }); }
    flores(m, t, az, [[-3.2, 0.3, 2], [-2.8, 1.1, 1], [-1.9, 1.5, 0], [2, 1.4, 2], [3, 0.6, 0], [3.3, -0.3, 1]].map(([a, b, k]) => [a, Z + b, k]));
    // Sujeto por dos cabos a los norays de la orilla.
    for (const [s, x, z] of [[-1, -4.9, 1.0], [1, 5.0, 0.8]]) { const y = c.y(x, z), a = [s * 3.2, Y - 0.12, t.filo(s * 3.2, 0.98)]; noray(m, x, y, z, 1.1); m.pon(new T.TorusGeometry(0.2, 0.055, 6, 16), VLATON, { x: a[0], y: a[1] - 0.1, z: a[2] + 0.12, ry: s * 0.6 }); cabo(m, [a[0], a[1] - 0.25, a[2] + 0.12], [x, y + 0.62, z], 0.16); }
    for (const [x, z, s] of [[-3.2, 1.5, 0.7], [3.1, 3.1, 0.62], [-2.9, 4.6, 0.5], [3.4, -0.6, 0.8], [3.3, 11.6, 0.55], [-1.9, 12.4, 0.6], [4.6, 15.8, 0.7], [-0.9, 17.5, 0.55]]) m.pon(roca((s * 10) | 0), ['#b06f63', '#e8c09c'], { x, y: c.y(x, z) + 0.1, z, s, ry: s * 9 });
    // Las cinco piedras del paso: pedacitos de isla que flotan a un palmo del agua, con su cristal encendido.
    for (let i = 0; i < 5; i++) { const x = -2.28 + i * 1.14, z = c.senda(x) + (i % 2 ? 0.24 : -0.2), r = 0.56 + (i % 2) * 0.06; m.torno([[0, -0.36], [r * 0.3, -0.24], [r * 0.82, -0.05], [r * 1.05, 0.03]], ['#96606a', '#dba583'], { x, z, ry: i, sz: 0.92, n: 9 }).torno([[r * 1.05, 0.02], [r, 0.1], [r * 0.82, 0.14], [0, 0.15]], ['#c98a70', '#f3d8b4'], { x, z, ry: i, sz: 0.92, n: 9 }); m.torno([[r * 0.98, 0.095], [r * 0.86, 0.15], [r * 0.7, 0.152]], '#8cc265', { x, z, ry: i, sz: 0.92, n: 9 }); v.cil(0.24, 0.24, 0.03, '#6fdcf0', { x, y: 0.158, z, n: 6 }); m.pon(new T.TorusGeometry(0.25, 0.035, 5, 6), VLATON, { x, y: 0.157, z, rx: PI / 2 }); }
    // Un pasamano de cabo, del lado del agua, dice por dónde se cruza.
    { const p = [-3.35, 0, 3.35].map((x) => [x, x ? c.y(x, c.senda(x) - 1.05) - 0.05 : -1, c.senda(x) - 1.05]); for (const [x, y, z] of p) paloDeOrilla(m, x, y, z, 1.2 - y, 0.1); for (let i = 1; i < 3; i++) for (const k of [0.62, 1.05]) cabo(m, [p[i - 1][0], k, p[i - 1][2]], [p[i][0], k, p[i][2]], 0.1, 0.045); }
    c.hal(-1.6, 0.4, 8.6, 1.3); c.hal(1.6, 0.4, 8.6, 1.3); c.lamp(0, 1.4, 9.4, 4.6); c.lamp(0, 1.6, -1.4, 4.4); c.lamp(-1.4, Y + 1.6, Z + 1.6, 4.4);
    c.animal('rana', 3.0, 5.9, { alto: 0.95, ry: -0.5, y: c.y(3.0, 5.9) }); c.animal('rana', -4.2, 3.0, { alto: 0.8, ry: 0.6 }); // sobre la piedra quedaba hundida
    c.oso('osezna', 2.0, 2.5, { y: -0.62, alto: 1.95, ry: -0.35, guarda: true, pose: { saluda: 1, brazo: 0 }, t: 1.6 }); c.oso('globero', 4.4, 5.2, { alto: 2.45, ry: -0.6, guarda: true, t: 2.4 });
  },
};

/** Una hoja que crece en el aire: el tallo sube del agua haciendo curva, y debajo le cuelgan raicitas con su gota. */
const hojaAlta = (m, v, x, z, y, r, ry, d = 0.5) => { hojaL(m, x, z, r, ry, y); m.torno([[0, -0.3], [r * 0.2, -0.2], [r * 0.62, -0.07], [r * 0.98, -0.01]], ['#8a4f6e', '#c97a92'], { x, y, z, n: 20 }); m.tubo([[x - d, -0.9, z + 0.1], [x - d * 0.2, y * 0.35, z + 0.05], [x + d * 0.35, y * 0.72, z], [x, y - 0.25, z]], (t) => 0.1 - 0.035 * t, ['#4a8a4e', '#8cc265'], { n: 7, tramos: 14 }); for (let i = 0; i < 4; i++) { const a = i * 1.6 + ry, l = 0.32 + ((i * 7) % 3) * 0.14, X = x + cos(a) * r * 0.55, W = z + sin(a) * r * 0.55; m.tubo([[X, y - 0.05, W], [X + 0.04, y - 0.1 - l * 0.6, W], [X, y - 0.1 - l, W]], 0.022, '#c97a92', { n: 4, tramos: 3, tapas: false }); v.esfera(0.07, '#9fe9f7', { x: X, y: y - 0.16 - l, z: W, sy: 1.35, n: 7 }); } };
/** Un botón que ya casi es globo: gajos de colores, su cuellito y el tallo que lo sujeta. */
const globito = (m, x, z, H, r, k, giro = 0) => { const T3 = [[VCORAL, VLONA], ['#ee8fb4', '#ffe3ec'], [VSOL, VLONA], ['#a88be0', '#eadcff']][k]; m.tubo([[x - 0.5, -0.9, z + 0.1], [x - 0.35, H * 0.4, z], [x + 0.22, H * 0.74, z], [x, H - r * 1.1, z]], (t) => 0.075 - 0.03 * t, ['#4a8a4e', '#8cc265'], { n: 6, tramos: 14 }); m.en({ x, y: H, z, s: r }, () => { gajos(m, [[0.2, -1.12], [0.62, -0.72], [0.94, -0.1], [0.96, 0.32], [0.7, 0.78], [0.3, 1.1], [0.06, 1.42]], 10, T3, 0, giro); for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.en({ ry: a }, () => m.pon(petalo, GRAMAO, { y: -0.92, z: 0.34, rx: 0.75, sx: 0.2, sy: 0.42, sz: 0.06 })); } }); };
const ninfas = {
  faroles: [[-7.5, 5.8], [7.6, 5.7]], vista: [0, 6.2], arbol: [7.5, 3.2],
  estorba: [[0, -1.5, 7], [-3, 3, 4], [3, 3, 4]],
  suelo: (x, z, y) => mezcla(y, -1.1, ovalo(x, z, 0, -1.4, 7.9, 8.2, 0.86, 1)),
  tinteAgua: (x, z, h) => ['#2f8a86', 0.35 * paso(0, 0.5, h)],
  haz(c) {
    const { m, v } = c;
    // Abajo, las del agua: pocas, y donde están las ranas y la osezna que brinca.
    for (const [x, z, r, a] of [[0.6, 2.9, 1.45, 2], [-3.2, 3.0, 1.2, 0.4], [2.7, 4.3, 0.75, 4.4], [-1.6, 4.5, 0.7, 1.4], [5.9, 3.2, 0.72, 0.2], [-5.6, 2.2, 0.8, 5]]) hojaL(m, x, z, r, a);
    hojaAlta(m, v, 3.9, 1.0, 0.42, 1.75, 4, 0.4); loto(m, v, -3.0, -0.24, 2.9, 0.85); loto(m, v, 2.1, -0.24, 1.6, 0.8, ['#fff0c0', '#ffa01e']);
    // Las demás suben por el aire como peldaños, cada una con su flor, y entre ellas los botones que ya parecen globos. Van en dos grupos: uno se mece cuando el otro ya vuelve.
    const pie = (G, t, f) => { G.rotation.set(0.016 * sin(t * 0.43 + f), 0, 0.034 * sin(t * 0.52 + f * 1.7)); };
    flota(c, (m, v) => {
      for (const [x, z, y, r, a, k, s] of [[-1.3, 0.3, 1.0, 1.35, 5.2, 0, 1.15], [-4.9, -2.0, 2.55, 1.3, 1, 1, 0.95], [2.5, -4.4, 3.3, 1.2, 3, 0, 0.95]]) { hojaAlta(m, v, x, z, y, r, a, 0.7); loto(m, v, x, y + 0.03, z, s, [['#fff0f6', '#ff4f9c'], ['#ffffff', '#ffb0d2']][k]); }
      globito(m, -6.3, -3.6, 4.4, 0.72, 0, 0.2); globito(m, 0.7, -5.4, 5.2, 0.8, 2, 0.4); globito(m, 5.6, -2.9, 3.9, 0.66, 1, 0);
    }, (G, t) => pie(G, t, 0));
    flota(c, (m, v) => {
      for (const [x, z, y, r, a, k, s] of [[-3.6, -0.6, 1.75, 1.2, 2.2, 0, 1.0], [-3.0, -4.6, 3.6, 1.35, 0.5, 1, 1.05], [5.2, -1.4, 1.9, 1.15, 5, 0, 0.9]]) { hojaAlta(m, v, x, z, y, r, a, -0.6); loto(m, v, x, y + 0.03, z, s, [['#fff0c0', '#ffa01e'], ['#fff0f6', '#ff4f9c']][k]); }
      globito(m, -4.6, -6.2, 5.6, 0.78, 3, 0); globito(m, 3.9, -6.2, 5.0, 0.74, 0, 0.5); globito(m, -1.4, -3.4, 3.1, 0.55, 1, 0.3);
    }, (G, t) => pie(G, t, 2.6));
    // Los globitos se alumbran como farolitos de papel.
    for (const [x, y, z, r] of [[-6.3, 4.4, -3.6, 1.7], [0.7, 5.2, -5.4, 1.9], [5.6, 3.9, -2.9, 1.6], [-4.6, 5.6, -6.2, 1.8], [3.9, 5, -6.2, 1.8], [-1.4, 3.1, -3.4, 1.4]]) c.hal(x, y - 0.1, z + 0.8, r);
    for (const [x, y, z] of [[-1.3, 1.3, 0.3], [-4.9, 2.9, -2.0], [-3.0, 3.9, -4.6], [2.5, 3.6, -4.4], [5.2, 2.2, -1.4], [-3.6, 2.0, -0.6]]) c.hal(x, y, z + 0.4, 1.1);
    c.lamp(-1.5, 1.9, 1.8, 4.6); c.lamp(4.6, 2.6, -1.6, 5); c.lamp(-4.4, 4.2, -2.6, 5.6); c.lamp(0.8, 5.2, -3.8, 5);
    c.oso('osezno', 3.9, 1.0, { y: 0.71, alto: 1.95, ry: -0.5, guarda: true, pose: { brinca: 0.5 }, t: 2 }); c.oso('panadera', 6.1, 5.4, { alto: 2.45, ry: -1.15, guarda: true, pose: { manos: [TOMA.senala, null] }, t: 1.2 });
    c.animal('rana', 0.7, 2.9, { alto: 1.0, ry: -0.3, y: -0.24 }); c.animal('rana', -3.6, 3.4, { alto: 0.85, ry: 0.7, y: -0.24 });
  },
};

/** La tina de roble donde cae el agua. */
const tina = (m, x, y, z, r) => { m.torno([[r * 0.9, 0], [r * 1.02, 0.1], [r * 1.05, 0.62], [r * 0.93, 0.66], [r * 0.9, 0.46]], [VROBLE, VTABLA], { x, y, z, n: 22 }).cil(r * 0.94, r * 0.94, 0.05, '#6fd0e2', { x, y: y + 0.48, z, n: 22 }); for (const k of [0.16, 0.5]) m.pon(new T.TorusGeometry(r * 1.045, 0.045, 5, 24).rotateX(PI / 2), VLATON, { x, y: y + k, z }); espuma(m, x, y + 0.5, z - r * 0.35, r * 0.55, r * 0.34, 12, 9); };
const escalinata = {
  ramal: [0, 5.0, 0], estorba: [[0, -3, 11.5], [-9, 3, 3.6], [9, 3, 3.6], [0, 4, 5], [-13.4, 1.2, 1.9], [13.6, 1.4, 2.2]], faroles: [[-15.5, 5.8], [15.5, 5.8]], arbol: [-14.4, 3.4], menos: { arbol: 0.8 },
  suelo: (x, z, y, H) => mezcla(y, H + 0.7, ovalo(x, z, 0, -2, 13.5, 8.6, 0.8, 1)),
  // La plaza, de tablas anchas.
  tinte: (c, x, z, _y, { g }) => { const d = max(abs(x) / 10.8, abs(z - 0.8) / 5.4); if (z > 2.6) { c.lerp(CB.set(floor(z * 1.4) % 2 ? '#dcb78c' : '#d0a374'), 0.94 * paso(1.02, 0.94, d + (g - 0.5) * 0.05)); } else c.lerp(CB.set('#b9a27f'), 0.5 * paso(1.2, 0.9, d)); },
  haz(c) {
    const { m, h, v, az, H } = c, y = H + 0.66, Z = -3.2, N = 6, A = 1.18, D0 = 11.6, IN = 1.36;
    const top = y + N * A, zp = Z + D0 / 2 + 1.7, zt = Z + (D0 - (N - 1) * IN * 1.45) / 2 - 0.1, ne = 26, zE = (f) => mezcla(zp, zt, f);
    // La pirámide de siempre, en cinco cuerpos de la roca de las islas, cada uno con su grama; el filo queda siempre detrás de las gradas.
    const T5 = [[9.9, 5.9], [8.4, 5.0], [6.9, 4.1], [5.4, 3.2], [3.9, 2.3]].map(([rx, rz], i) => { const f = (i + 1) / 5; return terron(m, { x: 0, y: mezcla(y, top, f) - 0.04, z: zE(f) - rz - 0.4, rx, rz, sube: 0.06, s: 3.1 + i * 2.3, n: 40, vaiven: 0.22, cuadra: 5, aspera: 0.07, perfil: [[-0.5, 1.0], [-0.95, 1.035], [-1.5, 1.06]] }); });
    const suelo = (i) => mezcla(y, top, (i + 1) / 5) + 0.02;
    // Los tableros con su greca, en los cuerpos de siempre.
    for (const i of [1, 3]) for (const s of [-1, 1]) { const x = s * 3.0, z = T5[i].filo(x, 1.035) + 0.1, Y = suelo(i) - 0.74; m.bloque(1.2, 0.58, 0.1, VTURQO, { x, y: Y, z, rx: -0.12, r: 0.04 }); m.tubo([[-0.44, -0.17], [-0.44, 0.17], [-0.08, 0.17], [-0.08, -0.04], [0.16, -0.04], [0.16, 0.17], [0.45, 0.17], [0.45, -0.17]].map(([a, b]) => [x + a, Y + b, z + 0.07 - b * 0.12]), 0.04, VLONA, { n: 5, tramos: 42 }); }
    // El relleno debajo de las gradas, de la misma roca.
    { const f = new T.Shape().moveTo(zp - 0.35, y - 0.3).lineTo(zt - 0.6, top - 0.5).lineTo(zt - 3, top - 0.5).lineTo(zt - 3, y - 0.3).lineTo(zp - 0.35, y - 0.3); m.placa(f, 3.5, '#c98a70', { x: 1.75, ry: -PI / 2 }); }
    // La gran escalinata, de tablones, con su baranda de cabo: abajo dos fanales grandes.
    for (let i = 0; i < ne; i++) { const t = i / ne, yy = mezcla(y, top, (i + 1) / ne); m.bloque(3.9, (top - y) / ne + 0.1, 0.52, ['#e2b88a', '#d8b083', '#cf9f70'][i % 3], { y: yy - (top - y) / ne / 2 - 0.05, z: mezcla(zp, zt, t) - 0.1, r: 0.04 }); }
    const l0 = hypot(zp - zt, top - y), an = Math.atan2(top - y, zp - zt);
    for (const s of [-1, 1]) {
      m.bloque(0.34, 0.62, l0 + 0.5, [VROBLE, VTABLAO], { x: s * 2.06, y: (y + top) / 2 - 0.02, z: (zp + zt) / 2, rx: an, r: 0.07 });
      const p = Array.from({ length: 7 }, (_, i) => { const t = 0.04 + (i / 6) * 0.94; return [s * 2.12, mezcla(y, top, t) + 0.1, zE(t)]; }); for (const [a, b, d] of p.slice(1)) paloDeOrilla(m, a, b, d, 1.15, 0.1);
      for (let i = 1; i < 7; i++) cabo(m, [p[i - 1][0], p[i - 1][1] + 1.05, p[i - 1][2]], [p[i][0], p[i][1] + 1.05, p[i][2]], 0.12, 0.05);
      m.cil(0.5, 0.42, 1.25, [VROBLE, VTABLA], { x: s * 2.35, y: y + 0.55, z: zp + 0.35, n: 12 }); for (const k of [0.4, 0.8]) m.pon(new T.TorusGeometry(0.47, 0.07, 6, 18).rotateX(PI / 2), VSOGA, { x: s * 2.35, y: y + k, z: zp + 0.35 });
      fanal(m, v, s * 2.35, y + 1.62, zp + 0.35, 1.7); c.hal(s * 2.35, y + 1.7, zp + 0.35, 1.9); c.lamp(s * 2.35, y + 1.9, zp + 1.1, 6);
      // El agua baja de terraza en terraza hasta su tina.
      const x = [4.3, 4.9, 5.5, 6.1].map((k) => k * s), S = [3, 2, 1, 0].map(suelo), F = [3, 2, 1, 0].map((i, k) => T5[i].filo(x[k], 1.05)), agua = [[x[0] - s * 0.4, S[0] + 0.08, F[0] - 1.0]];
      for (let k = 0; k < 4; k++) { const abajo = k < 3 ? S[k + 1] + 0.08 : y + 0.5; agua.push([x[k], S[k] + 0.06, F[k] - 0.1], [x[k] + s * 0.06, S[k] - 0.5, F[k] + 0.2], [x[k] + s * 0.12, abajo, F[k] + 0.32]); if (k < 3) espuma(m, x[k] + s * 0.14, abajo - 0.02, F[k] + 0.46, 0.5 + k * 0.06, 0.2, 8, 3 + k); }
      caida(c, agua, (k) => 0.75 + k * 0.4, 56); tina(m, x[3] + s * 0.12, y - 0.06, F[3] + 0.72, 1.0);
      cristales(v, s * 7.4, S[2] - 0.05, T5[1].filo(s * 7.3, 0.72), 1.15, 5 + s, 4, true); cristales(v, s * 8.9, S[3] - 0.05, T5[0].filo(s * 8.7, 0.72), 1.0, 8 + s, 3, true);
    }
    // Quienes viven en las terrazas: arbolitos de colores y matas.
    for (const [x, i, e, s, k] of [[-3.2, 3, 0.55, 0.95, 1], [3.3, 3, 0.5, 0.9, 0], [-6.0, 2, 0.5, 1.2, 0], [6.1, 2, 0.45, 1.25, 1], [-7.6, 1, 0.2, 1.3, 3], [7.7, 1, 0.15, 1.3, 2]]) copita(m, h, x, suelo(i) - 0.05, T5[i].filo(x, e), s, k);
    for (const [x, i, k] of [[-3.1, 2, 2], [3.2, 2, 3], [-3.3, 0, 1], [3.4, 0, 0], [-7.7, 0, 2], [7.6, 0, 1]]) follaje(h, x, suelo(i) + 0.12, T5[i].filo(x, 0.93), 0.36, COPAS[k], i + k, true);
    // Arriba, la casa del barco: paredes de tabla, tres puertas con luz y el casco de techo.
    const Zt = Z - 0.5; m.bloque(6.0, 0.3, 3.0, VTABLAO, { y: top + 0.1, z: Zt, r: 0.06 }); for (const x of [-2.55, -0.95, 0.95, 2.55]) { m.cil(0.24, 0.2, 1.95, [VROBLE, VTABLA], { x, y: top + 1.15, z: Zt + 1.0, n: 10 }); for (const k of [0.5, 1.75]) m.cil(0.27, 0.27, 0.2, VSOGA, { x, y: top + k, z: Zt + 1.0, n: 10 }); }
    m.bloque(5.8, 1.9, 1.5, '#e2b88a', { y: top + 1.15, z: Zt - 0.55, r: 0.06 }); for (const k of [0.55, 0.95, 1.35, 1.75]) m.caja(5.84, 0.05, 0.05, VTABLAO, { y: top + k, z: Zt + 0.2 });
    for (const x of [-1.75, 0, 1.75]) { m.bloque(1.16, 1.85, 0.12, VTURQO, { x, y: top + 1.08, z: Zt + 0.22, r: 0.05 }); m.caja(0.9, 1.65, 0.1, '#4a2a20', { x, y: top + 1.02, z: Zt + 0.26 }); v.bloque(0.62, 1.1, 0.06, '#ffb84a', { x, y: top + 0.85, z: Zt + 0.32, r: 0.1 }); c.hal(x, top + 1.0, Zt + 1.3, 1.5); }
    m.bloque(6.2, 0.3, 3.0, VLONA, { y: top + 2.2, z: Zt, r: 0.06 }).bloque(5.7, 0.7, 2.5, VTURQO, { y: top + 2.66, z: Zt, r: 0.06 }).bloque(6.1, 0.24, 2.9, VLONA, { y: top + 3.08, z: Zt, r: 0.06 }); for (let i = 0; i < 7; i++) m.cil(0.2, 0.2, 0.1, i % 2 ? VLONA : VCORAL, { x: -2.4 + i * 0.8, y: top + 2.66, z: Zt + 1.28, rx: PI / 2, n: 18 });
    m.en({ y: top + 3.12, z: Zt }, () => casco(m, 3.9, 1.95, 2.5, VCORAL, VCORALO, 1)); c.lamp(0, top + 1.3, Zt + 2.6, 6.5);
    // Dos banderas de color y dos fanales grandes en la plaza.
    for (const s of [-1, 1]) { paloDeOrilla(m, s * 4.15, suelo(3) - 0.1, Z - 0.6, 4.6, 0.11); lamina(m, 12, 6, (u, w) => [s * 4.2 + s * (0.06 + u * 1.9 - 0.3 * (1 - abs(w - 0.5) * 2) * paso(0.6, 1, u)), suelo(3) + 4.4 - w * 1.15 - u * 0.1, Z - 0.6 + sin(u * 6 + s) * 0.16 * u], s > 0 ? VSOL : VTURQ, 0.03); const Y = c.y(s * 7.8, 4.4); m.cil(0.4, 0.3, 1.5, [VROBLE, VTABLA], { x: s * 7.8, y: Y + 0.7, z: 4.4, n: 12 }); for (const k of [0.4, 1.1]) m.pon(new T.TorusGeometry(0.37, 0.06, 6, 18).rotateX(PI / 2), VSOGA, { x: s * 7.8, y: Y + k, z: 4.4 }); fanal(m, v, s * 7.8, Y + 1.95, 4.4, 2); c.hal(s * 7.8, Y + 2, 4.4, 2.2); c.lamp(s * 7.8, Y + 2.2, 5.2, 7); }
    // La gente: unos suben, otra señala, y el guía explica.
    const esc = (t) => [mezcla(y, top, t) + 0.02, mezcla(zp, zt, t) + 0.1]; { const [a, b] = esc(0.34); c.oso('osezno', -0.8, b, { y: a, alto: 1.95, ry: PI - 0.35, t: 1.1, guarda: true }); const [a2, b2] = esc(0.62); c.oso('dama', 0.75, b2, { y: a2, alto: 2.3, ry: 0.15, t: 2, pose: { saluda: 1, brazo: 0 } }); }
    c.oso('astronomo', -4.6, 4.9, { alto: 2.6, ry: 0.5, t: 1.3, pose: { manos: [null, TOMA.senala] } }); c.oso('osezna', -3.2, 5.2, { alto: 1.95, ry: PI + 0.5, t: 1.8 }); c.oso('sombrerero', 4.3, 4.9, { alto: 2.6, ry: -0.5, guarda: true, t: 1.2 }); c.oso('forastera', 5.9, 5.6, { alto: 2.5, ry: -1.1, t: 2.4 }); c.animal('venado', -11.4, 2.2, { alto: 2.1, ry: 0.5 }); c.animal('cria', -10.3, 3.1, { alto: 1.3, ry: 0.7 });
    P.guineo(h, -12.6, c.y(-12.6, -1.6), -1.6, 1.5, az); P.guineo(h, 13.0, c.y(13, -2), -2, 1.5, az); P.arbol(h, 12.6, c.y(12.6, -4.8), -4.8, 1.7, az); P.arbol(h, -12.4, c.y(-12.4, -5.2), -5.2, 1.6, az); for (const [x, z] of [[-10.6, 3.9], [10.8, 3.2], [-9.6, 5.8], [10.2, 5.6], [-12.6, 4.4]]) P.maguey(h, x, c.y(x, z), z, 0.95, az, 0);
    for (const s of [-1, 1]) luces(c, [[s * 2.35, y + 1.5, zp + 0.1], [s * 2.12, mezcla(y, top, 0.5) + 1.2, zE(0.5) + 0.12], [s * 2.12, top + 1.1, zt + 0.1]], 0.2, 0.36); luces(c, [[-3.0, top + 2.2, Zt + 1.62], [0, top + 2.2, Zt + 1.62], [3.0, top + 2.2, Zt + 1.62]], 0.16, 0.3); for (const [i, w] of [[1, 7.4], [3, 4.8]]) for (const s of [-1, 1]) luces(c, Array.from({ length: 4 }, (_, k) => { const x = s * mezcla(2.7, w, k / 3); return [x, suelo(i) + 0.02, T5[i].filo(x, 1.05)]; }), 0.1, 0.4);
  },
};


const muro = (w, a, vanos, hombro = 0) => { const s = new T.Shape(); s.moveTo(-w / 2, 0).lineTo(w / 2, 0); if (hombro) { s.lineTo(w / 2, a - hombro * 0.55).quadraticCurveTo(w / 2 - hombro * 0.1, a - hombro * 0.1, w / 2 - hombro, a).lineTo(-w / 2 + hombro, a).quadraticCurveTo(-w / 2 + hombro * 0.1, a - hombro * 0.1, -w / 2, a - hombro * 0.55); } else s.lineTo(w / 2, a).lineTo(-w / 2, a); s.lineTo(-w / 2, 0); for (const [x, an, al, b = 0] of vanos) { const p = new T.Path(), r = an / 2; p.moveTo(x - r, b).lineTo(x - r, b + al - r).absarc(x, b + al - r, r, PI, 0, true).lineTo(x + r, b).lineTo(x - r, b); s.holes.push(p); } return s; };
const arco = {
  ramal: [0, 5.2, 0], estorba: [[0, -2, 9.0], [-7, 3, 3], [7, 3, 3], [0, 4, 5], [-10.6, 2, 2.2], [10.6, 2, 2.2]], faroles: [[-15.4, 5.8], [15.4, 5.8]], arbol: [-13.2, 3.2],
  suelo: (x, z, y, H) => mezcla(y, H + 0.8, ovalo(x, z, 0, -1.4, 12.6, 7.8, 0.8, 1)),
  tinte: (c, x, z, y, { g }) => { const d = max(abs(x) / 9.2, abs(z - 1.2) / 5.4), r = hypot(x, z - 2.2), a = Math.atan2(z - 2.2, x); c.lerp(CB.set(((r * 0.92) % 1) < 0.09 || ((a / (2 * PI) + 1) * max(6, floor(r * 0.92) * 7 + 6)) % 1 < 0.05 ? '#a9886a' : g > 0.52 ? '#e8caa0' : '#dcb98c'), 0.92 * paso(1.02, 0.94, d + (g - 0.5) * 0.08)); },
  haz(c) {
    const { m, h, v, az, H } = c, y = H + 0.78, Z = -2.2, F = 1.7, CAL = '#e2b88a', CAL2 = '#fff1da', TJ = VCORAL, PI1 = VTABLAO;
    const cuerpo = (f, yy, t = CAL) => m.placa(f, F, t, { y: yy, z: Z - F / 2, curva: 22, bisel: 0.06 });
    // Tres cuerpos: abajo los tres pasos, en medio tres campanas y arriba la mayor.
    m.bloque(16.4, 0.7, 3.0, PI1, { y: y + 0.1, z: Z, r: 0.1 }); const V1 = [[0, 3.5, 4.7, 0.3], [-4.9, 2.3, 3.5, 0.3], [4.9, 2.3, 3.5, 0.3]], V2 = [[-2.9, 1.75, 2.5, 0.5], [0, 1.75, 2.5, 0.5], [2.9, 1.75, 2.5, 0.5]], V3 = [[0, 2.1, 2.5, 0.3]];
    cuerpo(muro(15.2, 5.9, V1.map(([x, a, b, d]) => [x, a, b, d - 0.02])), y + 0.4); m.bloque(15.9, 0.4, F + 0.75, TJ, { y: y + 6.42, z: Z, r: 0.1 }).bloque(15.5, 0.24, F + 0.5, CAL2, { y: y + 6.12, z: Z, r: 0.06 });
    cuerpo(muro(12.2, 3.7, V2, 2.0), y + 6.6); m.bloque(8.6, 0.34, F + 0.6, TJ, { y: y + 10.36, z: Z, r: 0.08 }); cuerpo(muro(5.4, 3.3, V3, 1.5), y + 10.5); m.bloque(2.6, 0.26, F + 0.45, TJ, { y: y + 13.86, z: Z, r: 0.07 });
    for (const [w, a, q, yy, b] of [[15.2, 5.9, V1, y + 0.4, 0], [12.2, 3.7, V2, y + 6.6, 2], [5.4, 3.3, V3, y + 10.5, 1.5]]) tablazon(m, w, a, q, yy, Z + F / 2 + 0.07, 0.6, b);
    for (const s of [-1, 1]) velaDeCuchillo(m, [s * 6.3, y + 10.1, Z + 0.5], [s * 13.5, c.y(s * 13.6, 1) + 3.5, 1], [s * 8.3, y + 3, Z + 1.3], 0.75, [VLONA, VLONA, s > 0 ? VTURQ : VSOL, VLONA, s > 0 ? VTURQ : VSOL, VLONA]);
    for (const x of [-7.2, -2.75, 2.75, 7.2]) m.bloque(0.9, 5.6, 0.5, VROBLE, { x, y: y + 3.3, z: Z + F / 2 + 0.1, r: 0.07 }).bloque(0.98, 0.34, 0.6, VSOGA, { x, y: y + 4.6, z: Z + F / 2 + 0.1, r: 0.12 }).bloque(1.15, 0.3, 0.75, PI1, { x, y: y + 5.7, z: Z + F / 2 + 0.12, r: 0.06 }).bloque(1.15, 0.5, 0.75, PI1, { x, y: y + 0.7, z: Z + F / 2 + 0.12, r: 0.06 });
    for (const x of [-7.2, -2.75, 2.75, 7.2]) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) m.bloque(0.27, 0.27, 0.05, (i + j) % 2 ? VTURQ : VLONA, { x: x - 0.3 + i * 0.3, y: y + 1.15 + j * 0.3, z: Z + F / 2 + 0.37, r: 0.02 });
    const dov = ([x, a, b, d], yy) => { const r = a / 2, n = Math.round(r * 7) | 1; for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * PI; m.bloque(0.4, i === (n - 1) / 2 ? 0.62 : 0.46, 0.14, i % 2 ? VLONA : VCORAL, { x: x + cos(t) * (r + 0.22), y: yy + d + b - r + sin(t) * (r + 0.22), z: Z + F / 2 + 0.1, rz: t - PI / 2, r: 0.04 }); } }; V1.forEach((q) => dov(q, y + 0.4)); V2.forEach((q) => dov(q, y + 6.6)); V3.forEach((q) => dov(q, y + 10.5));
    // Las cuatro campanas, una por cada millón, con su yugo; de noche las alumbra un farol por dentro.
    const campana = (x, yy, s, g = 0) => m.en({ x, y: yy, z: Z, s, rz: g }, () => { m.bloque(1.5, 0.26, 0.4, MADO, { y: 0.12, r: 0.06 }).torno([[0, -0.12], [0.2, -0.12], [0.32, -0.26], [0.38, -0.62], [0.46, -0.98], [0.66, -1.22], [0.68, -1.34], [0.58, -1.34], [0.4, -1.05], [0, -0.9]], ['#ff9d1f', '#ffcf5c'], { n: 30 }).torno([[0.4, -0.72], [0.44, -0.77], [0.42, -0.82]], '#8a5a14', { n: 30 }).cil(0.05, 0.05, 0.7, FIERRO, { y: -1.1, n: 7 }).esfera(0.15, FIERRO, { y: -1.46, n: 10 }); });
    campana(-2.9, y + 6.6 + 2.62, 1.05, 0.16); campana(0, y + 6.6 + 2.62, 1.05, -0.08); campana(2.9, y + 6.6 + 2.62, 1.05, 0.1); campana(0, y + 10.5 + 2.45, 1.28, -0.12); for (const [x, yy] of [[-2.9, 8.0], [0, 8.0], [2.9, 8.0], [0, 11.7]]) c.hal(x, y + yy, Z + 1.2, 1.7);
    // Remates, la estrella de arriba y las cuerdas que bajan.
    for (const x of [-7.4, -5.4, 5.4, 7.4]) m.torno([[0, 0], [0.34, 0], [0.3, 0.2], [0.14, 0.34], [0.34, 0.72], [0.26, 1.02], [0.07, 1.3], [0, 1.5]], CAL2, { x, y: y + 6.6, z: Z, n: 18 }); { const e = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * 0.6283, q = i % 2 ? 0.3 : 0.7; e[i ? 'lineTo' : 'moveTo'](sin(a) * q, cos(a) * q); } v.placa(e, 0.16, '#ffd45e', { y: y + 14.9, z: Z - 0.08, bisel: 0.06 }); m.cil(0.07, 0.07, 0.6, FIERRO, { y: y + 14.2, z: Z, n: 7 }); c.hal(0, y + 14.9, Z + 0.4, 1.8); }
    m.tubo([[-2.9, y + 7.6, Z + 0.1], [-2.98, y + 4.2, Z + 1.5], [-2.9, y + 1.5, Z + 3.0]], 0.045, CUERDA, { n: 5, tramos: 16 }); m.tubo([[2.9, y + 7.6, Z + 0.1], [2.95, y + 4.4, Z + 1.35], [3.4, y + 2.2, Z + 2.5]], 0.045, CUERDA, { n: 5, tramos: 16 }).esfera(0.1, ROJO, { x: 3.4, y: y + 2.15, z: Z + 2.5, sy: 1.6, n: 8 });
    // La bugambilia trepa por el lado derecho; dos bancas de azulejo, y los escalones.
    const B = [['#a81f6a', '#ff6fb4'], ['#b8286f', '#ff8cc4'], ['#2f6f42', '#7cc06a']]; for (let i = 0; i < 74; i++) { const t = i / 74, x = 7.7 - t * t * 5.4 + (az() - 0.5) * 1.3, yy = y + 0.7 + t * 6.6 + (az() - 0.5) * 0.9; follaje(h, x, yy, Z + F / 2 + 0.2 + az() * 0.3, 0.34 + az() * 0.28, B[az() < 0.3 ? 2 : i % 2], i, i % 3 > 0); } for (let i = 0; i < 22; i++) follaje(h, -7.6 + (az() - 0.5) * 1.4, y + 0.6 + az() * 2.2, Z + F / 2 + 0.2 + az() * 0.3, 0.3 + az() * 0.24, B[az() < 0.4 ? 2 : 1], i, true);
    for (let i = 0; i < 3; i++) m.bloque(17.2 + i * 0.7, 0.22, 0.6, i % 2 ? '#c79a6a' : '#d8b083', { y: y + 0.28 - i * 0.2, z: Z + 1.75 + i * 0.5, r: 0.05 }); for (const s of [-1, 1]) { m.bloque(2.8, 0.5, 0.8, CAL, { x: s * 6.9, y: y + 0.3, z: 3.2, r: 0.08 }).bloque(3.0, 0.14, 0.95, TJ, { x: s * 6.9, y: y + 0.62, z: 3.2, r: 0.05 }); for (let i = 0; i < 8; i++) m.bloque(0.26, 0.26, 0.04, i % 2 ? VTURQ : VSOL, { x: s * 6.9 - 1.05 + i * 0.3, y: y + 0.3, z: 3.62, r: 0.02 }); }
    for (const s of [-1, 1]) paloDeOrilla(m, s * 13.6, c.y(s * 13.6, 1) - 0.1, 1, 3.9, 0.13);
    for (const s of [-1, 1]) { m.cil(0.03, 0.03, 0.5, FIERRO, { x: s * 4.9, y: y + 4, z: Z + 1.1, n: 5 }); fanal(m, v, s * 4.9, y + 3.3, Z + 1.1, 1.1); c.hal(s * 4.9, y + 3.3, Z + 1.1, 1.7); c.lamp(s * 4.9, y + 3.2, Z + 2.2, 6.5); } c.lamp(0, y + 3.0, Z + 3.0, 7.5); c.lamp(-1.6, y + 8.4, Z + 3.0, 7.0); c.lamp(2.2, y + 9.6, Z + 3.2, 7.5);
    // El campanero cuelga de la cuerda; otros se tapan las orejas.
    c.oso('cartero', -1.9, Z + 2.75, { y: y + 0.1, alto: 2.5, ry: -0.35, t: 1.2, guarda: true, pose: { manos: [TOMA.pregon, null] } }); c.oso('osezno', 1.15, 2.7, { alto: 1.95, ry: -0.5, guarda: true, t: 1.6, pose: { manos: [TOMA.sube, TOMA.sube] } }); c.oso('osezna', 3.15, 3.5, { alto: 1.95, ry: -0.7, t: 1.2, pose: { saluda: 1, brazo: 0 } }); c.oso('musico', -6.4, 4.5, { alto: 2.55, ry: 0.4, t: 1.7 }); c.oso('tallador', 6.4, 4.4, { alto: 2.4, ry: -0.4, t: 1.3 });
    P.palma(h, -10.6, c.y(-10.6, -4.6), -4.6, 1.55, az); P.palma(h, 10.8, c.y(10.8, -4.8), -4.8, 1.5, az); P.arbol(h, 13.4, c.y(13.4, -4.4), -4.4, 1.5, az); P.arbol(h, -13.6, c.y(-13.6, -4.6), -4.6, 1.45, az);
    luces(c, Array.from({ length: 9 }, (_, i) => [-7.8 + i * 1.95, y + 6.2, Z + 1.35]), 0.22, 0.34); luces(c, [[-4.4, y + 10.2, Z + 1.25], [0, y + 10.2, Z + 1.25], [4.4, y + 10.2, Z + 1.25]], 0.16, 0.32);
  },
};

export const LAGO = { faro: mirador, molino, embarcadero, garzas, vado, ninfas, arco, escalinata };
