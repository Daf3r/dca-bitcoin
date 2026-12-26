// (659) Las estaciones del teleférico en el reino, hermanas de su torre: un zócalo de sillares, postes de madera sobre pilares, techo de pizarra y, al frente, el entramado de las casas.
// El pórtico de la entrada, igual. Las medidas son las de siempre, porque por ahí pasan las cabinas y la gente. Toma el lugar de ../estacion-cable.js.
import * as T from 'three';
import { CAE } from '../estacion-cable.js';
import { deMuro, piedra, tallada } from './canteria.js';
import { FIERRO, LADO } from './torre-cable.js';
import { mezcla, semilla } from './util.js';

export { CAE };
const { PI, min, max, hypot, atan2, round, floor } = Math, TONO = ['#d9ceb4', '#c6b999', '#e6dcc4', '#cfc2a4'], BAJO = ['#a89d83', '#b3a88e'], MAD = '#7a5236', MAD2 = '#94663f', CAL = '#f6ead0', ORO = '#e2ad45', PIZARRA = ['#27408a', '#3f5fae', '#2c4796', '#35539f'];

/** El zócalo: un macizo que baja hasta el suelo, `y0`, forrado de hiladas trabadas. */
function zocalo(m, az, W, z0, z1, y0) {
  const L = z1 - z0, zm = (z0 + z1) / 2, n = max(1, round((-0.22 - y0) / 0.5)), al = (-0.22 - y0) / n;
  m.caja(W - 0.24, -y0 - 0.2, L - 0.24, '#8f866e', { y: (y0 - 0.2) / 2, z: zm });
  for (const [ancho, hondo, ry] of [[W, L / 2, 0], [W, L / 2, PI], [L, W / 2, PI / 2], [L, W / 2, -PI / 2]]) m.en({ z: zm, ry }, () => {
    for (let f = 0; f < n; f++) {
      const k = round(ancho / 1.15), w = ancho / k, corre = f % 2 ? w / 2 : 0;
      for (let i = 0; i <= k - (f % 2 ? 0 : 1); i++) { const a = max(-ancho / 2, -ancho / 2 + i * w - corre), b = min(ancho / 2, -ancho / 2 + (i + 1) * w - corre); if (b - a > 0.1) m.pon(deMuro(b - a - 0.035, al - 0.035, 0.2, 0.05), f > n - 2 ? BAJO[floor(az() * 2)] : TONO[floor(az() * 4)], { x: (a + b) / 2, y: -0.22 - (f + 0.5) * al, z: hondo - 0.1 }); }
    }
  });
}
/** Una falda de pizarra, por hiladas trabadas que se montan. `largo`, a lo hondo del techo. */
function falda(m, az, s, H, tz, largo) {
  const F = 6, N = 6, mide = hypot(3.75, 2.05), incl = atan2(2.05, 3.75);
  m.en({ x: s * 3.8, y: H + 0.0, z: tz, rz: -s * incl }, () => {
    m.caja(mide, 0.08, largo - 0.1, '#1f3672', { x: (-s * mide) / 2, y: -0.03 });
    for (let f = 0; f < F; f++) for (let i = 0; i <= N; i++) {
      const w = largo / N, a = max(-largo / 2, -largo / 2 + (i - (f % 2) / 2) * w), b = min(largo / 2, -largo / 2 + (i + 1 - (f % 2) / 2) * w);
      if (b - a > 0.1) m.pon(piedra(mide / F + 0.12, 0.1, b - a - 0.03, 0.03, false, true), PIZARRA[floor(az() * 4)], { x: -s * mide * ((f + 0.5) / F), y: 0.05, z: (a + b) / 2, rz: s * 0.07 });
    }
  });
}
/** Una estación, con la salida de las cabinas hacia -z. `suelo(x, z)` da la altura del terreno bajo ella, desde su piso. */
export function estacion(m, v, suelo, _piedra) {
  const W = 6.4, z0 = -3.5, z1 = 2.7, zm = (z0 + z1) / 2, L = z1 - z0, az = semilla(41);
  zocalo(m, az, W, z0, z1, min(-0.75, ...[-W / 2, 0, W / 2].flatMap((x) => [z0, zm, z1].map((z) => suelo(x, z)))) - 0.35);
  // El andén: el canto de losas y las tablas.
  m.pon(piedra(W + 0.34, 0.24, L + 0.34, 0.05, true), TONO[2], { y: -0.12, z: zm });
  for (let i = 0; i < 12; i++) m.bloque(W - 0.5, 0.08, L / 12 - 0.04, i % 2 ? '#a87748' : '#b98553', { y: 0.02, z: z0 + (i + 0.5) * (L / 12), r: 0.02 });
  // Barandas a los lados; por enfrente queda libre el paso de las cabinas.
  for (const s of [-1, 1]) {
    const x = s * (W / 2 - 0.1), a = z0 + 0.1, b = z1 - 0.1, n = 6;
    for (let i = 0; i <= n; i++) m.bloque(0.13, 0.95, 0.13, MAD, { x, y: 0.48, z: mezcla(a, b, i / n), r: 0.03 });
    for (const y of [0.52, 0.94]) m.bloque(0.12, 0.09, b - a + 0.1, MAD2, { x, y, z: (a + b) / 2, r: 0.03 });
  }
  const H = CAE + 1.35, tz = 0.95, tl = 4.1;
  // Los postes, sobre un pilar. Los de adelante quedan justo detrás de la cabina: su pilar va un poco afuera.
  for (const s of [-1, 1]) for (const [z, u, q, w] of [[-0.75, 3.12, -0.56, 0.5], [2.5, 3.0, 2.44, 0.62]]) {
    m.pon(piedra(w, 0.98, w, 0.05, true), TONO[0], { x: s * u, y: 0.55, z: q }).pon(piedra(w + 0.12, 0.14, w + 0.08, 0.03, true), TONO[2], { x: s * (u + 0.03), y: 1.08, z: q + 0.02 });
    m.bloque(0.3, H - 0.9, 0.3, MAD, { x: s * 2.97, y: (H + 1.1) / 2, z: z < 0 ? z + 0.04 : z, r: 0.05 });
  }
  // Los dos frontones: la viga, la cal y su entramado.
  for (const z of [-0.75, 2.5]) {
    const d = z > 0 ? 1 : -1, f = new T.Shape([[-3.1, 0], [3.1, 0], [0, 1.72]].map((q) => new T.Vector2(...q)));
    m.bloque(6.7, 0.32, 0.28, MAD, { y: H, z, r: 0.05 }).placa(f, 0.12, CAL, { y: H + 0.12, z: z - 0.06 });
    for (const s of [-1, 1]) {
      m.bloque(1.2, 0.2, 0.2, MAD2, { x: s * 2.5, y: H - 0.52, z, rz: -s * 0.8, r: 0.03 });
      m.bloque(hypot(3.1, 1.72), 0.17, 0.12, MAD, { x: s * 1.55, y: H + 0.92, z: z + d * 0.09, rz: -s * atan2(1.72, 3.1), r: 0.02 });
      m.bloque(1.02, 0.14, 0.1, MAD, { x: s * 0.48, y: H + 0.5, z: z + d * 0.09, rz: s * 0.82, r: 0.02 }).bloque(0.14, 0.74, 0.1, MAD, { x: s * 1.55, y: H + 0.45, z: z + d * 0.09, r: 0.02 });
    }
    m.bloque(0.18, 1.6, 0.13, MAD, { y: H + 0.9, z: z + d * 0.09, r: 0.02 });
  }
  for (const s of [-1, 1]) falda(m, az, s, H, tz - 0.08, tl + 0.55);
  m.bloque(0.36, 0.2, tl + 0.75, '#1f3672', { y: H + 2.14, z: tz - 0.08, r: 0.06 });
  for (const s of [-1, 1]) m.cil(0.03, 0.05, 0.4, ORO, { y: H + 2.4, z: tz - 0.08 + s * (tl / 2 + 0.24), n: 6 }).esfera(0.13, ORO, { y: H + 2.62, z: tz - 0.08 + s * (tl / 2 + 0.24), n: 9 });
  // La polea: el aro de hierro, los rayos de madera y el eje que baja del techo.
  m.pon(new T.TorusGeometry(LADO, 0.13, 7, 36), FIERRO, { y: CAE + 0.1, z: 0.8, rx: PI / 2 });
  for (let i = 0; i < 4; i++) m.bloque(LADO * 2, 0.13, 0.17, i % 2 ? MAD : MAD2, { y: CAE + 0.1, z: 0.8, ry: (i * PI) / 4, r: 0.03 });
  m.cil(0.2, 0.2, 1.6, FIERRO, { y: CAE + 0.6, z: 0.8, n: 12 }).cil(0.36, 0.3, 0.26, ORO, { y: CAE + 0.02, z: 0.8, n: 12 }).bloque(6, 0.26, 0.26, MAD, { y: H + 0.02, z: 0.8, r: 0.04 });
  // Un farol de hierro, colgado de la viga.
  m.cil(0.02, 0.02, 0.5, FIERRO, { x: 2.1, y: H - 0.36, z: 2.62, n: 6 }).cil(0.03, 0.24, 0.18, FIERRO, { x: 2.1, y: H - 0.58, z: 2.62, n: 6 }).cil(0.15, 0.1, 0.06, FIERRO, { x: 2.1, y: H - 0.98, z: 2.62, n: 6 });
  v.cil(0.17, 0.12, 0.28, '#fff3d0', { x: 2.1, y: H - 0.81, z: 2.62, n: 6 });
  return [2.1, H - 0.8, 2.62];
}
/** El pórtico: por fuera de las cabinas, dos pilares de piedra con su poste; arriba, la viga con sus riostras y las poleas. `y`, la altura del cable; `pies`, la del suelo en cada poste. */
export function portico(m, y, pies) {
  const L = 3.68, az = semilla(round(y * 7));
  [-1, 1].forEach((s, i) => {
    const pie = pies[i], alto = y + 0.95 - pie, h = max(0.4, min(alto * 0.5, 3, y - CAE + 0.45 - pie)) /* hasta el borde de la cabina: más alto, le tapaba la cara a quien va en ella */, n = max(2, round((h + 0.6) / 0.52)), al = (h + 0.6) / n;
    for (let f = 0; f < n; f++) { const w = mezcla(0.92, 0.72, f / n), g = f % 2; m.pon(piedra(w, al - 0.03, w, 0.05, f === n - 1), f < 2 ? BAJO[floor(az() * 2)] : TONO[floor(az() * 4)], { x: s * (L + 0.04), y: pie - 0.6 + (f + 0.5) * al, z: 0, ry: g * 0.04 }); }
    m.pon(piedra(0.86, 0.16, 0.86, 0.04, true), TONO[2], { x: s * (L + 0.04), y: pie + h + 0.06 });
    m.bloque(0.3, y + 0.95 - pie - h, 0.3, MAD, { x: s * L, y: (y + 0.95 + pie + h) / 2, r: 0.05 }).bloque(1.25, 0.17, 0.17, MAD2, { x: s * (L - 0.5), y: y + 0.38, rz: -s * 0.8, r: 0.03 });
    m.bloque(0.12, 0.72, 0.12, FIERRO, { x: s * (LADO + 0.24), y: y + 0.42, r: 0.03 });
    for (const z of [-0.3, 0.3]) m.cil(0.17, 0.17, 0.12, FIERRO, { x: s * (LADO + 0.12), y: y - 0.02, z, rz: PI / 2, n: 14 });
    m.bloque(0.08, 0.1, 0.8, '#4b5563', { x: s * (LADO + 0.2), y: y + 0.06, r: 0.02 }).bloque(0.12, 0.38, 0.42, ORO, { x: s * (L + 0.42), y: y + 0.86, r: 0.03 });
  });
  m.bloque(L * 2 + 0.8, 0.3, 0.36, MAD, { y: y + 0.86, r: 0.06 }).pon(tallada(new T.ConeGeometry(0.3, 0.42, 4, 1).rotateY(PI / 4)), PIZARRA[0], { y: y + 1.22 });
}
