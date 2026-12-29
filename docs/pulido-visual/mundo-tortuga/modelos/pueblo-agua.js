// Lo del agua y la tierra: el muelle con sus lanchas, la poza de marea (en el sitio de la laguna), el huerto sembrado en lanchas viejas y las salinas (en el sitio de la milpa).
// Las salinas cambian con el año igual que la milpa: de diciembre a abril, sal; de mayo a noviembre, camarón y pescado. Los nombres de las etapas son los de la app.
import * as T from 'three';
import { MAR, cerebro, cuernos, erizo, manta, red, tronco, tubos } from './mar.js';
import { mate } from './materiales.js';
import { abanico, conLuz, PALMA, techoDePalma } from './pueblo-casas.js';
import { mezclaColor as entre, Modelo, semilla } from './util.js';

const { PI, sin, cos, abs, min, max, floor } = Math, ARO = PI * 2;
/** Una lancha: casco, filo, bancas y su franja. Mira a +x; `L`, media eslora. `llena`: adentro va tierra, a esa altura. */
export function lancha(m, { L = 2.0, A = 0.82, H = 0.78, C = [MAR.coral, MAR.cal, MAR.poza], llena, bancas = true, lados = 22 } = {}) {
  const casco = (k, y0, col, dentro) => m.pon(...manta(5, lados, (i, j) => { const a = (j / lados) * ARO, t = i / 5, b = t * PI * 0.5, r = sin(b) ** 0.72, x = cos(a) * L * k * (0.72 + 0.28 * r) * min(1, r + 0.0), z = sin(a) * A * k * r * (1 - 0.35 * cos(a) ** 4), sube = 0.3 * (x / (L * k)) ** 2 * t; return [x, y0 - cos(b) * H * k + sube, z, col(t, a)]; }, dentro));
  casco(1, 0, (t) => (t > 0.9 ? C[1] : C[0]), false); casco(0.93, 0.02, () => (llena === undefined ? MAR.tronco3 : '#6b4a34'), true);
  const b = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * ARO, x = cos(a), z = sin(a); return [x * L * 0.99, 0.3 * x * x + 0.02, z * A * 0.98 * (1 - 0.35 * x ** 4)]; }); m.tubo(b, 0.07, C[2], { cerrado: true, tramos: 36, n: 6 });
  if (bancas) for (const x of [-0.42, 0.18]) m.bloque(0.36, 0.08, A * 1.66, MAR.tronco3, { x: x * L, y: -0.02, r: 0.03 });
  if (llena !== undefined) m.cil(1, 1, 0.08, '#7a563c', { y: llena, sx: L * 0.86, sz: A * 0.76, n: 26 });
}
/** La barca de la poza, en el lugar de la de siempre: los remos adentro, una red y su flotador. */
export function barca() {
  const m = new Modelo(); lancha(m, {}); m.cil(1, 1, 0.05, MAR.tronco3, { y: -0.24, sx: 1.64, sz: 0.63, n: 26 });
  for (const l of [-1, 1]) m.cil(0.045, 0.045, 2.5, MAR.tronco, { x: 0.1, y: 0.16, z: 0.42 * l, rz: PI / 2 - 0.12, ry: 0.16 * l, n: 6 }).bloque(0.62, 0.05, 0.26, MAR.miel, { x: -1.35, y: 0.02, z: 0.2 * l, rz: -0.12, r: 0.02 });
  m.esfera(1, MAR.soga2, { x: 1.18, y: 0.02, sx: 0.42, sy: 0.2, sz: 0.36, n: 10 }); for (let i = 0; i < 4; i++) m.esfera(0.09, i % 2 ? MAR.coral : MAR.cal, { x: 1.0 + i * 0.13, y: 0.2, z: 0.2 - i * 0.13, n: 7 });
  m.tubo([[1.9, 0.3, 0], [2.15, 0.1, 0.05], [2.1, -0.25, 0.1]], 0.03, MAR.soga, { n: 4, tramos: 5 });
  return m.geometria();
}
/** Lo que vive alrededor de la poza: piedras de coral con erizos, conchas, anémonas y algas, en montoncitos a la orilla. `orilla`, puntos [x, z]; `suelo(x, z)`. */
export function poza(m, orilla, suelo, libre) {
  const az = semilla(83), P = ['#e2b9a0', '#d2a890', '#f0d6b8', '#b99a8c']; let n = 0;
  for (const [i, [x, z]] of orilla.entries()) {
    if (!libre(x, z)) continue; const y = suelo(x, z), k = n++;
    m.en({ x, y: y - 0.05, z, ry: az() * 6 }, () => {
      for (let q = 0; q < 3; q++) m.esfera(1, P[(k + q) % 4], { x: (q - 1) * 0.55 + az() * 0.2, y: 0.06, z: az() * 0.5 - 0.25, sx: 0.36 + az() * 0.3, sy: 0.2 + az() * 0.18, sz: 0.3 + az() * 0.16, ry: az() * 3, n: 7, m: 5 });
      m.en({ y: 0.22, x: 0.08 }, () => [() => m.en({ rx: -0.9 }, () => abanico(m, 0.42, [MAR.coral, MAR.cal])), () => anemona(m, 0.3, [MAR.rosa2, '#ffd9cc']), () => m.en({ s: 0.42 }, () => cuernos(m, 1, [MAR.coral, MAR.rosa], k, 1)), () => erizo(m, 0.26, { gajos: 7, n: 2, botones: 2 }), () => m.en({ s: 0.42 }, () => tubos(m, 1, [MAR.poza, '#8fe0d0'], 3, k)), () => cerebro(m, 0.36)][k % 6]());
      if (k % 2) m.en({ x: -0.6, z: 0.2, y: 0.05 }, () => anemona(m, 0.2, [MAR.poza, '#bff0e2']));
    }); void i;
  }
}
export function anemona(m, r, [a, b]) { m.cil(r * 0.8, r, r * 0.8, a, { y: r * 0.3, n: 9 }); for (let i = 0; i < 8; i++) { const g = i * 2.4, q = r * (0.3 + 0.7 * (i / 8)); m.tubo([[cos(g) * q * 0.7, r * 0.6, sin(g) * q * 0.7], [cos(g) * q * 1.25, r * 1.3, sin(g) * q * 1.25]], r * 0.13, i % 2 ? a : b, { n: 4, tramos: 1, tapas: false }).pon(new T.OctahedronGeometry(r * 0.17, 0), b, { x: cos(g) * q * 1.25, y: r * 1.3, z: sin(g) * q * 1.25 }); } }
/** Una lancha varada junto al muelle, con su nombre en color y su red tendida entre dos palos. */
export function varadero(m) {
  m.en({ y: 0.6, rx: 0.16, ry: 0.35 }, () => lancha(m, { L: 1.7, A: 0.72, C: [MAR.poza, MAR.cal, MAR.coral] }));
  for (const x of [-1.5, 1.5]) tronco(m, [[x, -0.2, -1.1], [x * 1.02, 1, -1.12], [x, 1.95, -1.1]], 0.085, { sem: x + 4, n: 6, nudos: 1 });
  red(m, (u, w) => [(u - 0.5) * 3, 1.85 - 0.16 * sin(PI * u) - w * (1.2 - 0.1 * sin(PI * u)), -1.1 + 0.06 * sin(u * 9)], 9, 4, { r: 0.016 }); for (let i = 1; i < 6; i++) m.esfera(0.09, i % 2 ? MAR.coral : MAR.cal, { x: (i / 6 - 0.5) * 3, y: 1.88 - 0.16 * sin((PI * i) / 6), z: -1.1, n: 7 });
}

/** El huerto: dos lanchas viejas llenas de tierra, en el lugar de los surcos, un ruedo de arena y la cerca de palitos con soga. `pon(u, v, f)` pone algo en el suelo del huerto. */
export function lanchasDelHuerto(m, pon, { W, D, FILAS, y0 = () => 0 }) {
  for (const [v, C] of [[FILAS.frente, [MAR.poza, MAR.cal, MAR.coral]], [FILAS.fondo, [MAR.coral, MAR.cal, MAR.poza]]]) pon(0.12, v, () => m.en({ y: 0.36, rz: Math.atan((y0(2, v) - y0(-2, v)) / 4) }, () => { m.en({ sy: 0.72 }, () => lancha(m, { L: 2.85, A: 0.74, H: 0.8, C, llena: -0.28, bancas: false, lados: 26 })); for (const s of [-1, 1]) m.bloque(0.3, 0.3, 1.0, MAR.tronco2, { x: s * 1.5, y: -0.46, r: 0.06 }); m.tubo([[2.75, 0.24, 0], [3.0, 0.05, 0.16], [3.1, -0.3, 0.1]], 0.03, MAR.soga2, { n: 4, tramos: 4 }); }));
  const palos = []; for (let u = -W / 2; u <= W / 2 + 0.01; u += 1.0) palos.push([u, -D / 2]); for (let v = -D / 2 + 1; v <= D / 2; v += 0.95) { palos.push([-W / 2, v]); if (abs(v - FILAS.paso) > 0.75) palos.push([W / 2, v]); }
  for (const [i, [u, v]] of palos.entries()) pon(u, v, () => { m.cil(0.055, 0.075, 1.0, i % 2 ? MAR.tronco3 : MAR.tronco, { y: 0.42, rz: ((i % 3) - 1) * 0.05, n: 6 }); if (i % 3 === 0) m.esfera(0.11, i % 2 ? MAR.coral : MAR.cal, { y: 0.98, n: 7 }); });
}

// ── Las salinas ──
/** Los estanques: tres a lo ancho y dos a lo hondo, con sus bordos de lodo y tablas. [u0, u1, v0, v1]. */
const ESTANQUES = [-4.55, -1.68, 1.68].flatMap((u, i) => [[u, [-1.98, 1.38, 4.55][i], -2.3, -0.18], [u, [-1.98, 1.38, 4.55][i], 0.18, 2.3]]);
/** Qué se ve cada temporada: el agua, y qué se hace. Las etapas llevan el nombre que ya usa la app para la milpa. */
export const TEMPORADAS = {
  rastrojo: { agua: ['#f2dcd2', '#fff6ea'], hace: 'sal' }, // de diciembre a abril
  siembra: { agua: ['#58c3b8', '#9fe3d2'], hace: 'semilla' }, // mayo
  jilote: { agua: ['#2fa79c', '#6fd0bd'], hace: 'crece' }, // julio
  doblada: { agua: ['#2b8f8a', '#5fbfa6'], hace: 'crece' }, // de mediados de agosto a octubre
  tapisca: { agua: ['#6cb8a4', '#b8dcc0'], hace: 'cosecha' }, // noviembre
};
/** La parcela entera. `aqui(u, v)` da [x, z] en el valle y `altura(x, z)` el suelo. */
export function salinas(etapa, { aqui, altura, ry, an, al }) {
  const m = new Modelo(), az = semilla(77), { agua, hace } = TEMPORADAS[etapa] ?? TEMPORADAS.rastrojo, base = max(...[-1, 0, 1].flatMap((a) => [-1, 1].map((b) => altura(...aqui((a * an) / 2, (b * al) / 2))))) - 0.02;
  const NX = 40, NZ = 24, dentro = (u, v) => max(...ESTANQUES.map(([a, b, c, d]) => min(u - a, b - u, v - c, d - v)));
  m.pon(...manta(NZ, NX, (j, i) => { const u = (i / NX - 0.5) * (an + 1.2), v = (j / NZ - 0.5) * (al + 1.1), o = 0.98 - (abs(u / (an / 2 + 0.6)) ** 6 + abs(v / (al / 2 + 0.55)) ** 6) ** (1 / 6), [x, z] = aqui(u, v), s = altura(x, z), q = dentro(u, v); return [x, o <= 0.01 ? min(s, base) - 0.18 : q > 0.06 ? base - 0.06 : base + 0.17 + (az() - 0.5) * 0.03, z, q > 0.06 ? '#b99a80' : ['#cfa77c', '#c2996f', '#d9b48a'][floor(az() * 3)]]; }));
  const pon = (u, v, f, y = base) => { const [x, z] = aqui(u, v); m.en({ x, y, z, ry }, f); };
  // El agua quieta de cada estanque: lisa, clara al centro; en seca, con su costra de sal a la orilla.
  for (const [k, [a, b, c, d]] of ESTANQUES.entries()) {
    const seco = hace === 'sal' && k % 3 !== 1; pon((a + b) / 2, (c + d) / 2, () => { m.pon(...manta(4, 6, (i, j) => { const u = j / 6 - 0.5, v = i / 4 - 0.5, r = max(abs(u), abs(v)) * 2; return [u * (b - a), 0.055, v * (d - c), hace === 'sal' ? (seco ? (r > 0.6 ? '#ffffff' : '#f6e6dc') : r > 0.8 ? '#ffffff' : '#a9ded6') : entre(agua[1], agua[0], r)]; }));
      if (hace === 'sal' && seco) { const n = k % 2 ? 3 : 4; for (let i = 0; i < n; i++) monton(m, ((i + 0.5) / n - 0.5) * (b - a) * 0.86, 0.05, ((i % 2) - 0.5) * 0.8, 0.86 + az() * 0.3); }
      if (hace === 'semilla') for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(0.2 + i * 0.12, 0.018, 3, 14).rotateX(PI / 2), '#e8fff8', { x: (az() - 0.5) * 0.4, y: 0.08, z: (az() - 0.5) * 0.3 });
    });
  }
  // Las compuertas de tabla entre estanque y estanque, y el canal por donde entra el mar.
  for (const [u, v] of [[-1.83, -1.2], [1.53, 1.1], [-1.83, 1.2], [1.53, -1.2]]) pon(u, v, () => { m.bloque(0.12, 0.62, 0.7, MAR.tronco, { y: 0.28, r: 0.03 }).bloque(0.16, 0.09, 0.92, MAR.tronco3, { y: 0.62, r: 0.03 }); for (const s of [-1, 1]) m.cil(0.06, 0.07, 0.8, MAR.tronco2, { y: 0.26, z: s * 0.4, n: 6 }); });
  // Lo de cada temporada, junto al bordo de adelante.
  if (hace === 'sal') {
    pon(-3.1, 2.62, () => { for (const [x, z, s] of [[0, 0, 1], [0.62, 0.06, 0.92], [0.3, 0.02, 0.9]]) m.en({ x, y: x === 0.3 ? 0.62 : 0.12, z, s }, () => saco(m)); });
    pon(0.2, 0.02, () => m.en({ y: 0.32, rz: 0.0, rx: 0.16 }, () => rastrillo(m))); pon(3.3, 2.6, () => { m.en({ y: 0.17 }, () => canasto(m, () => monton(m, 0, 0.32, 0, 0.62))); });
  } else if (hace === 'cosecha') { pon(-3.2, 2.62, () => m.en({ y: 0.18 }, () => canasto(m, () => { for (let i = 0; i < 9; i++) m.en({ x: cos(i * 2.4) * 0.05 * i, y: 0.46, z: sin(i * 2.4) * 0.05 * i, ry: i * 2, s: 0.62 }, () => camaron(m)); }))); pon(-2.2, 2.66, () => m.en({ y: 0.18 }, () => canasto(m, () => { for (let i = 0; i < 5; i++) m.en({ x: (i - 2) * 0.13, y: 0.52, z: (i % 2) * 0.14, rz: 1.1, ry: i, s: 0.8 }, () => pescado(m)); }))); }
  if (hace !== 'sal') { pon(3.6, 2.66, () => { for (const x of [-0.7, 0.7]) tronco(m, [[x, 0, 0], [x, 1.7, 0]], 0.06, { n: 6, nudos: 0 }); red(m, (a, b) => [(a - 0.5) * 1.4, 1.62 - 0.12 * sin(PI * a) - b * 1.05, 0.05 * sin(a * 7)], 6, 4, { r: 0.015 }); }); }
  // El ranchito de sombra, sobre el bordo del fondo; y dos cocoteros a los lados: el cocotal sigue detrás, con las palmeras del valle.
  pon(3.4, -2.35, () => { for (const a of [-0.8, 0.8]) for (const b of [-0.42, 0.42]) m.cil(0.055, 0.07, 1.75, MAR.tronco2, { x: a, y: 0.86, z: b, n: 6 }); m.en({ y: 1.72 }, () => techoDePalma(m, 1.9, 1.1, 0.62, { a: 0.24, capas: 2, sem: 71, hoja: 0.3, fleco: 0.16, e: 5 })); });
  return m.geometria();
}
/** Un montoncito de sal. */
export const monton = (m, x, y, z, s = 1) => m.pon(...manta(3, 12, (i, j) => { const a = (j / 12) * ARO, r = [0.46, 0.27, 0.12, 0.01][i] * (1 + 0.05 * sin(a * 3 + x)); return [sin(a) * r, [0, 0.3, 0.52, 0.6][i], cos(a) * r, ['#e6eef2', '#f7fbfc', '#ffffff', '#ffffff'][i]]; }, true), { x, y, z, s });
const saco = (m) => m.torno([[0, 0], [0.26, 0.02], [0.32, 0.22], [0.27, 0.54], [0.15, 0.64], [0.2, 0.74], [0, 0.72]], '#ecdcb6', { n: 12 }).cil(0.175, 0.175, 0.06, MAR.coral, { y: 0.64, n: 10 });
const canasto = (m, f) => { m.torno([[0, 0], [0.34, 0], [0.46, 0.4], [0.5, 0.44], [0.42, 0.42], [0, 0.34]], [PALMA[0], PALMA[2]], { n: 14 }); f(); };
/** El rastrillo de tabla con que se arrima la sal. */
export const rastrillo = (m) => m.cil(0.035, 0.035, 2.2, MAR.tronco3, { rz: PI / 2, n: 6 }).bloque(0.08, 0.2, 0.8, MAR.tronco, { x: 1.1, y: -0.04, r: 0.03 });
/** Un camarón, de lado, y un pescado: van nadando a flor de agua. Miden 0.6 y 0.7 de largo. */
export function camaron(m, fino = true) { m.tubo([[-0.28, 0, 0], [-0.12, 0.13, 0], [0.08, 0.15, 0], [0.24, 0.04, 0]], (t) => 0.035 + 0.055 * t, (_x, _y, _z, i) => (floor(i / 6) % 3 ? '#f58a6a' : '#ffd0b8'), { n: fino ? 6 : 4, tramos: fino ? 6 : 4, tapas: fino }); m.pon(new T.ConeGeometry(0.09, 0.14, 4), MAR.coral, { x: -0.33, y: -0.04, rz: 0.9, sz: 0.4 }); if (fino) for (const s of [-1, 1]) m.tubo([[0.28, 0.06, s * 0.03], [0.44, 0.16, s * 0.12]], 0.008, MAR.coral, { n: 3, tramos: 1, tapas: false }).esfera(0.02, MAR.tinta, { x: 0.27, y: 0.09, z: s * 0.05, n: 5, m: 4 }); }
export function pescado(m) { m.esfera(1, ['#dcecec', '#4f97a8'], { y: 0.04, sx: 0.3, sy: 0.12, sz: 0.085, n: 9 }).pon(new T.ConeGeometry(0.12, 0.2, 4), '#4f97a8', { x: -0.36, y: 0.04, rz: -PI / 2, sz: 0.3 }).pon(new T.ConeGeometry(0.07, 0.14, 4), '#3f8496', { x: 0.02, y: 0.16, sz: 0.3 }); for (const s of [-1, 1]) m.esfera(0.018, MAR.tinta, { x: 0.2, y: 0.07, z: s * 0.062, n: 5, m: 4 }); }
/** Lo que nada en los estanques, en el lugar de cada mata de maíz: larvas en mayo, camarones después, y al final camarones con algún pescado. */
export function nadan(etapa) { const m = new Modelo(); m.en({ y: -0.04 }, () => { if (etapa === 'siembra') for (let i = 0; i < 6; i++) m.esfera(0.035, i % 2 ? '#ffb79c' : MAR.cal, { x: cos(i * 2.4) * 0.08 * i, y: 0.02, z: sin(i * 2.4) * 0.08 * i, sx: 1.8, n: 5, m: 4 }); else { camaron(m, false); m.en({ x: -0.3, z: 0.3, ry: 0.5, s: 0.85 }, () => (etapa === 'jilote' ? camaron(m, false) : pescado(m))); m.pon(new T.TorusGeometry(0.34, 0.014, 3, 14).rotateX(PI / 2), '#dff7ef', { x: 0.1, y: 0.0 }); } }); return m.geometria(); }
/** El chuzo pasa a ser la vara de medir el agua, y la cosecha, un canasto de camarón y otro de pescado o de sal. */
export function vara() { const m = new Modelo(); m.cil(1.5, 1.7, 66, (_x, y) => (floor((y + 40) / 6) % 2 ? MAR.coral : MAR.cal), { n: 8 }); m.partes.length = 0; for (let i = 0; i < 11; i++) m.cil(1.6, 1.6, 6.1, i % 2 ? MAR.coral : MAR.cal, { y: -30 + i * 6, n: 8 }); m.esfera(2.6, MAR.miel, { y: 34, n: 8 }); const o = new T.Mesh(m.geometria(), mate()); o.castShadow = true; return o; }
export function cosechado() { const m = new Modelo(); canasto(m, () => { for (let i = 0; i < 14; i++) m.en({ x: cos(i * 2.4) * 0.028 * i, y: 0.46 + (i < 5 ? 0.08 : 0), z: sin(i * 2.4) * 0.028 * i, ry: i * 2, s: 0.7 }, () => camaron(m)); }); m.en({ x: 1.12, z: 0.1 }, () => canasto(m, () => { for (let i = 0; i < 6; i++) m.en({ x: (i - 2.5) * 0.12, y: 0.52, z: (i % 2) * 0.16 - 0.08, rz: 1.1, ry: i, s: 0.9 }, () => pescado(m)); })); const o = new T.Mesh(m.geometria(), mate()); o.castShadow = o.receiveShadow = true; o.scale.setScalar(1.2); return o; }

const deGeo = (g) => { const o = new T.Mesh(g, mate()); o.castShadow = o.receiveShadow = true; return o; }, llano = { aqui: (u, v) => [u, v], altura: () => 0, ry: 0, an: 9.6, al: 5 };
const conMatas = (e) => { const g = new T.Group(); g.add(deGeo(salinas(e, llano))); const k = deGeo(nadan(e)), az = semilla(4); for (let s = 0; s < 4; s++) for (let i = 0; i < 10; i++) { const o = k.clone(); o.position.set((i - 4.5) * 0.94, 0.14, (s - 1.5) * 1.25); o.rotation.y = az() * 6; if (az() < 0.55) g.add(o); } return g; };
export const PIEZAS = {
  salinasEnSeca: () => deGeo(salinas('rastrojo', llano)), estanquesEnLluvias: () => conMatas('jilote'), estanquesMayo: () => conMatas('siembra'), cosechaNoviembre: () => conMatas('tapisca'), barca: () => deGeo(barca()), varadero: () => conLuz((m) => varadero(m)),
  poza: () => conLuz((m) => poza(m, Array.from({ length: 7 }, (_, i) => [cos(i * 0.9) * 2.6, sin(i * 0.9) * 1.7]), () => 0, () => true)), huerto: () => conLuz((m) => lanchasDelHuerto(m, (u, v, f) => m.en({ x: u, z: v }, f), { W: 6, D: 4.8, FILAS: { frente: 1.65, paso: 0.55, fondo: -0.6 } })), vara: () => { const o = vara(); o.scale.setScalar(0.035); return o; }, cosechado,
};
