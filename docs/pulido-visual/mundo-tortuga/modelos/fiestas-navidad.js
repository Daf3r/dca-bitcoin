// La Navidad de la tortuga: el árbol de red y boyas, el nacimiento bajo una concha, las perlas por el filo de las placas y el collar de rama verde y boyas.
import { estrella, figura } from './navidad.js';
import { ARO, arma, AZUL, boya, CREMA, cos, enCapa, entreC, manta, MAR, mezcla, min, Modelo, ORO, perlas, PI, placas, porElAla, porElFilo, ROJO, semilla, sin, T, tono, valva, VERDE, VERDEO } from './fiestas-comun.js';
import { figuraCarita } from './navidad.js';

const PINO = ['#1d5f43', '#2a7a53', '#43996a'];
/** El árbol: una red verde de pesca tendida de un palo de lancha, en seis vuelos con sus puntas; boyas en vez de esferas, soga por guirnalda y vidrio de mar encendido. Mismo sitio y alto que el de la app. */
export function arbolDeRed(m, v, lu, [X, Y, Z], alto) {
  const F = 6, R = alto * 0.33, en = (t) => R * (1 - t) ** 0.9 + 0.08, az = semilla(24), BO = [ROJO, ORO, '#25a79c', CREMA, '#f0705a', AZUL];
  m.en({ x: X, y: Y, z: Z }, () => {
    // El pie: una rueda de arena con filo de conchas y el palo plantado en un barril cortado.
    m.cil(3.0, 3.05, 0.7, [MAR.arena2, '#ecd3a4'], { y: -0.36, n: 30 }); for (let i = 0; i < 22; i++) { const a = (i / 22) * ARO; m.esfera(0.27, i % 3 ? '#f7e3cd' : MAR.rosa, { x: sin(a) * 2.9, y: 0.02, z: cos(a) * 2.9, sy: 0.6, sx: 1.2, ry: a, n: 7, m: 5 }); }
    m.torno([[0, 0], [0.95, 0], [1.16, 0.45], [1.12, 0.95], [0.98, 1.0], [0, 0.92]], (_x, y) => (y > 0.16 && y < 0.3) || (y > 0.7 && y < 0.84) ? MAR.carey : MAR.tronco, { n: 18 }); m.cil(0.13, 0.2, alto - 0.6, [MAR.tronco2, MAR.tronco3], { y: alto / 2, n: 7 });
    for (let i = 0; i < F; i++) {
      const t0 = i / F, r = en(t0), y = 1.55 + t0 * (alto - 1.7), h = ((alto - 1.6) / F) * 1.68, puntas = round_(mezcla(12, 6, t0)), N = puntas * 6;
      // Cada vuelo: tela de red con ondas, más larga en las puntas. Los rombos van pintados: la soga clara sobre el verde.
      m.pon(...manta(7, N, (k, j) => { const u = k / 7, a = (j / N) * ARO + i * 0.5, o = 0.5 + 0.5 * cos(a * puntas), cu = u ** 1.25, q = mezcla(r * 0.16, r * (0.90 + 0.16 * o), cu), yy = y + h * (1 - u) - 0.30 * h * o * cu * cu + 0.05 * h * sin(u * 3); return [sin(a) * q, yy, cos(a) * q, u > 0.93 ? '#e8d9a0' : (k + j) % 2 ? PINO[1] : entreC(PINO[0], PINO[2], u)]; }));
      m.pon(...manta(1, N, (k, j) => { const a = (j / N) * ARO, q = k ? r * 0.92 : r * 0.1; return [sin(a) * q, y + 0.02 + (k ? 0 : 0.5), cos(a) * q, '#123f2b']; }));
      // La malla por encima: hilos cruzados que se ven de cerca y dicen «red».
      const pt = (a, u) => { const o = 0.5 + 0.5 * cos((a - 0) * puntas), cu = u ** 1.25, q = mezcla(r * 0.16, r * (0.90 + 0.16 * o), cu) + 0.035; return [sin(a) * q, y + h * (1 - u) - 0.30 * h * o * cu * cu + 0.05 * h * sin(u * 3) + 0.03, cos(a) * q]; }, H = puntas * 2;
      for (const s of [-1, 1]) for (let k = 0; k < H; k++) { const a0 = (k / H) * ARO + i * 0.5; m.tubo([0.12, 0.4, 0.7, 0.99].map((u) => pt(a0 + (s * u * ARO * 1.1) / H, u)), 0.022, '#cfe0a4', { n: 3, tramos: 4, tapas: false }); }
      for (let k = 0; k < puntas; k++) { const a = (k * ARO) / puntas, q = r * 1.06, rr = mezcla(0.31, 0.19, t0), yy = y - 0.30 * h - rr * 0.75; if ((k + i) % 2 === 0 || i > 2) boya(m, sin(a) * q, yy, cos(a) * q, rr, BO[(k + i * 2) % 6], (k + i) % 3 ? CREMA : ORO); }
      if (i < F - 1) for (let k = 0; k < puntas; k++) if ((k + i) % 2) { const a = ((k + 0.5) * ARO) / puntas, q = r * 0.86; m.en({ x: sin(a) * q, y: y + h * 0.12, z: cos(a) * q, ry: a, rx: -0.42 }, () => valva(m, { alto: mezcla(0.5, 0.34, t0), rayos: 5, filas: 3, n: 2, orejas: false, C: [MAR.coral, CREMA, CREMA, MAR.rosa] })); }
    }
    v.en({ x: X, y: Y, z: Z }, () => estrella(v, 1.05, 0.45, 0.3, { y: alto + 0.75, ry: -0.2 }));
  });
  for (let i = 0; i < 118; i++) { const t = (i + 0.5) / 118, a = t ** 0.8 * 40 + az() * 0.2, y = 1.75 + t * (alto - 2.2), q = en(t * 0.97) * (0.95 + az() * 0.12) + 0.05; lu.push([X + sin(a) * q, Y + y, Z + cos(a) * q, 0.115, ['#ffe2a0', '#7fe6d2', '#ffe2a0', '#ff9d8c', '#ffe2a0', '#ffd35a'][i % 6], 6]); }
}
const round_ = Math.round;
/** El nacimiento: las mismas figuras de siempre, bajo una concha abanico, sobre su bandeja de arena, con la red de fondo recogida. Mide lo mismo que el portal de palma. */
export function nacimientoDeConcha(m, v, ve, x, y, z, ry, s) {
  const o = { x, y, z, ry, s }; m.en(o, () => v.en(o, () => ve.en(o, () => {
    for (let i = 0; i < 7; i++) m.cil(0.25, 0.25, 5.1 + 0.2 * (i % 2), i % 2 ? MAR.tronco : MAR.tronco2, { y: 0.0, z: -1.68 + i * 0.48, rz: PI / 2, n: 7 }); for (let i = 0; i < 15; i++) m.esfera(0.13, i % 3 ? '#f7e3cd' : MAR.rosa, { x: -2.3 + i * 0.329, y: 0.18, z: 1.38, sy: 0.6, n: 6, m: 4 });
    // La concha: la valva de pie es la pared y, echada hacia delante, el techo.
    m.en({ y: 0.05, z: -1.5, rx: 0.03 }, () => valva(m, { alto: 4.5, ancho: 1.02, rayos: 11, hondo: 0.20, n: 3, filas: 8, onda: 0.03, C: ['#e88f86', CREMA, CREMA, '#fbd3c2'] }));
    // Una vara curva sube por detrás: sostiene la estrella y, en la punta, el farolito.
    m.tubo([[0, 0.1, -1.95], [0, 3.0, -2.0], [0, 4.7, -1.55], [0, 4.98, -0.5], [0, 4.62, 0.18]], 0.05, MAR.tronco3, { n: 5, tramos: 14 });
    m.cil(0.014, 0.014, 1.75, '#4a3026', { y: 3.78, z: 0.18, n: 4 }).cil(0.17, 0.05, 0.12, '#33404c', { y: 2.86, z: 0.18, n: 7 }); v.cil(0.12, 0.12, 0.24, '#fff3d0', { y: 2.68, z: 0.18, n: 7 });
    figura(m, -1.02, 0.1, '#3f7fd0', '#fff3e0', 1.12, 0.45); figura(m, 1.02, 0.08, '#8a5a34', '#c98d4b', 1.22, -0.45);
    m.tubo([[1.62, 0.16, 0.5], [1.62, 1.75, 0.47], [1.5, 1.98, 0.47], [1.38, 1.82, 0.47]], 0.045, '#6b4022', { n: 5, tramos: 8 });
    // El Niño, en una almeja en vez de pesebre, sobre zacate de mar seco.
    m.en({ y: 0.2, z: 0.72 }, () => { m.pon(...manta(3, 18, (i, j) => { const a = (j / 18) * ARO, r = [0.12, 0.5, 0.78, 0.7][i] * (i > 1 ? 1 + 0.06 * cos(a * 6) : 1); return [cos(a) * r, [0, 0.14, 0.44, 0.40][i], sin(a) * r * 0.66, i === 2 ? CREMA : j % 3 ? '#f3c9ae' : CREMA]; }));
      m.esfera(1, '#f0cf6a', { y: 0.4, sx: 0.62, sy: 0.15, sz: 0.4, n: 12 }).esfera(1, '#ffffff', { y: 0.55, x: 0.16, sx: 0.42, sy: 0.17, sz: 0.22, n: 10 }); m.en({ x: -0.27, y: 0.64, rx: -0.35 }, () => figuraCarita(m, 0.2, 0, 0)); });
    m.en({ x: -1.72, y: 0.16, z: -0.32, ry: 0.7 }, () => { m.esfera(1, '#a86b42', { y: 0.36, sx: 0.42, sy: 0.38, sz: 0.62, n: 12 }).esfera(0.27, '#a86b42', { y: 0.78, z: 0.6, n: 10 }).esfera(1, '#e9c3a0', { y: 0.68, z: 0.82, sx: 0.17, sy: 0.13, sz: 0.12, n: 8 }); for (const l of [-1, 1]) m.torno([[0, 0.24], [0.05, 0.1], [0.06, 0]], '#fff0d8', { x: 0.17 * l, y: 1.0, z: 0.58, rz: -0.5 * l, n: 5 }).esfera(0.03, '#2c1712', { x: 0.11 * l, y: 0.83, z: 0.82, n: 5 }); });
    estrella(ve, 0.52, 0.22, 0.16, { y: 5.05, z: -0.35 }, 1.75);
  })));
}
/** La pascua en su maceta de concha: hojas de dos caras. Mismo tamaño y sitio que la de la app. */
export function pascuaDeMar(m, x, y, z, s, semi) {
  const az = semilla(semi), hojita = (a, alza, l, w, c, y0, o = [0, 0]) => m.en({ x: o[0], z: o[1], y: y0, ry: a }, () => m.pon(new T.OctahedronGeometry(1.12, 0), c, { z: l * 0.5 * cos(alza), y: l * 0.5 * sin(alza), rx: -alza, sx: w, sy: 0.045, sz: l * 0.55 }));
  m.en({ x, y, z, s }, () => {
    m.pon(...manta(4, 20, (i, j) => { const a = (j / 20) * ARO, r = [0.28, 0.42, 0.52, 0.56, 0.42][i] * (1 + 0.06 * cos(a * 10)); return [sin(a) * r, [0, 0.24, 0.5, 0.64, 0.6][i], cos(a) * r, i === 3 ? CREMA : j % 2 ? '#f0a392' : CREMA]; }, true)); m.cil(0.42, 0.42, 0.03, '#6b4a34', { y: 0.58, n: 10 });
    for (let i = 0; i < 8; i++) hojita(i * 0.785 + az() * 0.3, 0.12 + az() * 0.2, 0.82, 0.22, i % 2 ? VERDE : '#246b44', 0.66);
    for (const [fx, fz, fy, k] of [[0, 0, 0.98, 1], [0.36, 0.16, 0.84, 0.78], [-0.34, 0.2, 0.86, 0.8], [0.04, -0.36, 0.86, 0.75]]) { for (let i = 0; i < 6; i++) hojita(i * 1.047 + az() * 0.2, 0.34, 0.56 * k, 0.17 * k, i % 2 ? '#e2352f' : '#c92330', fy, [fx, fz]); for (let i = 0; i < 4; i++) hojita(i * 1.57 + 0.4, 0.75, 0.34 * k, 0.12 * k, '#f0514a', fy + 0.03, [fx, fz]); m.esfera(0.09 * k, '#ffd45c', { x: fx, y: fy + 0.1, z: fz, n: 6, m: 4 }); }
  });
}
/** Lo de la montaña: las perlas y el collar. El collar va detrás de la cara, en el cuello: no toca la cabeza ni las aletas. */
export const CUELLO = { x: 6.7, y: 13.6, z: 28.2, ry: -0.16, rx: -0.16, R: 10.3, k: 0.95 };
/** El collar de rama verde. En sus medidas: centro en 0, abierto por abajo, de frente a +z. 21 × 19 m. */
export function collar(m, lu) {
  // Una rama gruesa de pino, revuelta, con boyas, conchas y un moño de vela roja al lado derecho.
  const { R, k } = CUELLO, az = semilla(12);
    const pt = (a, r = R) => [sin(a) * r, cos(a) * r * k, 0.5 * cos(a)], N = 38, D0 = 2.36, D1 = ARO - D0; // abierto por abajo: ahí está la barbilla
    m.tubo(Array.from({ length: 25 }, (_, i) => pt(mezcla(-D0, D0, i / 24))), 0.95, VERDEO, { n: 7, tramos: 44 }); void D1;
    for (let i = 0; i < N; i++) for (let q = 0; q < 5; q++) { const a = mezcla(-D0, D0, (i + az() * 0.7) / N), b = q * 1.257 + i * 0.7, [x, y, z] = pt(a, R + cos(b) * 0.75), L = 1.75 + az() * 0.7; m.en({ x, y, z: z + sin(b) * 0.7, rz: -a - 0.5 - cos(b) * 0.9 }, () => m.en({ rx: sin(b) * 0.9 }, () => m.pon(new T.ConeGeometry(0.55, L, 5), [['#2a7a53', '#358a5c', '#4a9d68'][q % 3], i % 3 ? '#79c78d' : '#a5dba4'], { y: L * 0.42 }))); }
    const B = [ROJO, ORO, CREMA, '#25a79c', '#f0705a']; for (let i = 0; i < 13; i++) { const a = mezcla(-D0 * 0.97, D0 * 0.97, i / 12), [x, y, z] = pt(a); if (i === 9) continue; if (i % 3 === 1) m.en({ x, y, z: z + 1.1, rz: -a }, () => valva(m, { alto: 2.3, rayos: 7, filas: 4, n: 2, orejas: false, C: [i % 2 ? MAR.coral : MAR.rosa2, CREMA, CREMA, MAR.rosa] })); else boya(m, x, y, z + 1.2, i % 2 ? 1.05 : 0.92, B[i % 5], i % 5 === 2 ? ROJO : CREMA, 12); }
    // El moño.
    { const a = mezcla(-D0 * 0.97, D0 * 0.97, 9 / 12), [x, y, z] = pt(a); m.en({ x, y, z: z + 1.5, rz: 0.12, s: 1.75 }, () => { for (const s of [-1, 1]) { m.pon(...manta(4, 8, (i, j) => { const u = i / 4, v = j / 8, w = sin(PI * v); return [s * (0.2 + 1.5 * sin(PI * v * 0.5) * (1)), (u - 0.5) * (0.5 + 1.1 * sin(PI * min(1, v * 0.62))), 0.5 * w + 0.12 * cos(u * PI), i % 4 === 0 ? ORO : ROJO]; }, s > 0)); m.pon(...manta(4, 8, (i, j) => { const u = i / 4, v = j / 8, w = sin(PI * v); return [s * (0.2 + 1.5 * sin(PI * v * 0.5)), (u - 0.5) * (0.5 + 1.1 * sin(PI * min(1, v * 0.62))), 0.5 * w + 0.06 * cos(u * PI) - 0.1, '#a8262a']; }, s < 0)); m.bloque(0.62, 2.1, 0.12, ROJO, { x: s * 0.62, y: -1.35, z: 0.1, rz: s * 0.28, r: 0.05 }).bloque(0.64, 0.14, 0.14, ORO, { x: s * 0.86, y: -2.2, z: 0.1, rz: s * 0.28, r: 0.04 }); } m.esfera(0.42, tono(ROJO, 0.9), { z: 0.32, n: 10 }); }); }
    for (let i = 0; i < 26; i++) { const a = mezcla(-D0, D0, (i + 0.5) / 26), b = az() * 6, v = new T.Vector3(...pt(a, R + cos(b) * 0.8)); v.z += 1.5 + 0.3 * sin(b); v.applyMatrix4(m.m); lu.push([v.x, v.y, v.z, 0.32, i % 2 ? '#fff0c0' : '#ffd35a', 5]); }
  
}
export function navidadDeLaTortuga() {
  const G = new T.Group(), m = new Modelo(), lu = [];
  // Una perla cada tanto por el filo de cada placa: miel, y una de color por esquina.
  placas(-6).forEach((p, q) => porElFilo(p, 1.32, (x, y, z, i) => lu.push([x, y, z, i % 4 === 0 ? 0.34 : 0.25, i % 4 === 0 ? ['#ff6a5a', '#5fe0cc', '#ffc53a', '#ff9ad0'][(i / 4 + q) % 4] : '#fff0c0', 4.6])));
  porElAla(1.5, (x, y, z, i) => lu.push([x, y - 0.45, z, i % 2 ? 0.30 : 0.42, i % 2 ? '#fff0c0' : '#7fe6d2', 4.2]), { salta: [[62, 112]] });
  m.en(CUELLO, () => collar(m, lu));
  const q = arma(m); G.add(q, perlas(lu, { fuerza: 0.55 })); return enCapa(G);
}
