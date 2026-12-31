// (837) Lo que sale a la plaza de la tortuga en sus fechas: el arco de la boda, la mesa del cumpleaños, la piñata, la Cruz de Mayo, la alfombra de arena, las flores y las velitas. Va en su archivo, que se
// pide cuando hace falta (enseres-ano.js aparta el sitio y lo llena al llegar). Mide y va donde lo del valle; en metros, con el piso en y = 0 y el frente hacia +z.
import * as T from 'three';
import { halos } from './camino.js';
import { arma, enCapa } from './enseres.js';
import { curva, deTela, florcitas, HOJAS, hojita, mono, BLANCO, PAPEL, rama } from './fiestas-flores.js';
import { ARO, CREMA, flor, LILA, MORADO, ORO, papelPicado, velaEnConcha } from './fiestas-util.js';
import { pincel, TIERRA } from './fiestas-velas.js';
import { U } from './materiales.js';
import { cuernos, manta, MAR, red, soga, tronco, valva, vidriecito } from './piezas-mar.js';
import { caparazonChico } from './tortuguita.js';
import { conchita } from './plaza-mar.js';
import { mezcla, Modelo, semilla } from './util.js';

export { arcoDeFlores, canastoDeFlores, palma } from './fiestas-flores.js';
const { abs, atan2, cos, floor, max, min, PI, round, sign, sin, sqrt } = Math, NADA = new T.Vector3(0, 1, 0);
const concha = (m, c, o) => m.es('concha', () => m.pon(...conchita(c), o)), piedra = (m, r, o) => m.es('piedra', () => m.pon(new T.IcosahedronGeometry(r, 2), ['#d9ac90', '#ecd6bc'], { sy: 0.7, ...o }));

// ── La boda ──
/** El arco: dos troncos que el mar curvó, la red del novio hecha cortina, flores, una concha grande arriba y sus hilos de vidrio de mar. */
export function arco() {
  const m = new Modelo(), t = new Modelo(), v = new Modelo(), az = semilla(12), F = [BLANCO, '#ffe3ea', MAR.rosa, BLANCO, '#ff9d8c'];
  const lado = (s) => curva([[s * 2.62, 0, 0], [s * 2.72, 1.5, 0.02], [s * 2.5, 3.1, 0], [s * 1.65, 4.35, 0], [0, 4.9, 0]]);
  for (const s of [-1, 1]) {
    const en = lado(s);
    tronco(m, [[s * 2.62, 0, 0], [s * 2.72, 1.5, 0.02], [s * 2.5, 3.1, 0], [s * 1.65, 4.35, 0], [-s * 0.45, 5, s * 0.1]], 0.17, { sem: 5 + s, nudos: 3, n: 9 });
    // La cortina: tela de vela y, encima, la red. Se recoge a media altura con un moño y abajo se abre.
    const C = (d) => (i, j) => {
      const h = i / 12, u = j / 12, a = en(0.96 - 0.62 * u), nudo = [s * 2.42, 1.95, 0.2], k = h < 0.62 ? (h / 0.62) ** 0.85 : 1, q = h < 0.62 ? 0 : (h - 0.62) / 0.38;
      const p = [mezcla(a[0], nudo[0], k) - s * 0.42 * sin(PI * k) * (1 - u), mezcla(a[1], nudo[1], k), 0.12 + 0.12 * sin(PI * k) + 0.075 * sin(u * 26) * (0.25 + 0.75 * sin(PI * k))];
      p[0] += (u - 0.5) * (0.22 * k + 0.95 * q) * s; p[1] = q ? mezcla(1.95, 0.12, q) : p[1]; p[2] += d + (q ? 0.1 * q * sin(u * 24) + 0.05 : 0);
      return p;
    };
    t.hueso = 0.35;
    t.es('tela', () => t.pon(...manta(12, 12, (i, j) => [...C(0)(i, j), j % 3 === 1 ? '#fbeedd' : '#fffdf7'])));
    red(m, (a, b) => C(0.05)(b * 7.4, a * 12), 9, 6, { r: 0.013, c: MAR.palma3, gFilo: 0.02 });
    mono(m, s * 2.42, 1.97, 0.42, 0.42, MAR.coral);
    // Al pie, piedra, coral de ramas y flores.
    for (const [x, z, r] of [[2.62, 0.05, 0.52], [3.05, 0.2, 0.36], [2.2, 0.26, 0.3]]) piedra(m, r, { x: s * x, y: r * 0.42, z, ry: x * 3 });
    m.en({ x: s * 3.12, y: 0.24, z: 0.12 }, () => cuernos(m, 0.42, [MAR.coral, MAR.rosa], 3 + s));
    const L = [];
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.18 * sqrt(i); L.push([s * 2.6 + cos(a) * r * 1.3, 0.62 - r * 0.38, 0.42 + sin(a) * r * 0.5, [cos(a) * r, 0.7, 0.8], 0.24 + az() * 0.08, F[i % 5]]); hojita(m, 0.42, 0.16, HOJAS[i % 3], { x: s * 2.6 + cos(a) * r, y: 0.35, z: 0.3, rz: -cos(a) * 1.2, rx: 0.8 }); }
    florcitas(m, L);
  }
  // Las flores del arco, más juntas arriba, y el bejuco de playa debajo.
  const L = [];
  for (let i = 0; i < 64; i++) {
    const s = i % 2 ? 1 : -1, u = 1 - (i / 64) ** 1.15 * 0.64, [x, y] = lado(s)(u), a = az() * ARO, r = 0.16 + az() * 0.14, X = x + cos(a) * r, Y = y + sin(a) * r;
    hojita(m, 0.4 + az() * 0.16, 0.15, HOJAS[i % 3], { x: x + cos(a) * 0.12, y: y + sin(a) * 0.12, z: 0.12, rz: a - PI / 2, rx: 0.25 });
    if (i % 3) L.push([X, Y, 0.26 + az() * 0.08, [cos(a) * 0.4, sin(a) * 0.4, 1], 0.2 + az() * 0.1, F[i % 5]]); else flor(m, X, Y, 0.24 + az() * 0.1, 0.24 + az() * 0.1, F[i % 5], ORO, { rx: 1.35, ry: cos(a) * 0.4, capas: 2 });
  }
  florcitas(m, L);
  m.en({ y: 4.86, z: 0.18, rx: 0.06 }, () => valva(m, { alto: 1.25, ancho: 1.12, rayos: 9, filas: 6, n: 3, hondo: 0.2, C: [MAR.coral, '#ffd9c8', MAR.cal, MAR.rosa] }));
  for (let i = -3; i <= 3; i++) flor(m, i * 0.3, 4.86 - 0.05 * abs(i), 0.52 - abs(i) * 0.03, 0.27 - 0.02 * abs(i), F[i + 3 - (i > 1 ? 5 : 0)], ORO, { rx: 1.3, capas: 2, n: 7 });
  // Los hilos de vidrio de mar y conchas.
  for (const [x, n] of [[-1.25, 3], [-0.75, 2], [-0.3, 1], [0.3, 1], [0.75, 2], [1.25, 3]]) {
    const y = lado(sign(x))(1 - abs(x) * 0.29)[1] - 0.12;
    m.cil(0.014, 0.014, n * 0.24 + 0.12, MAR.soga, { x, y: y - n * 0.12, z: 0.1, n: 4 });
    for (let k = 0; k < n; k++) vidriecito(v, 0.105, ['#7fd8e6', '#3fd0a4', '#ffd36a', '#f7836b'][(k + floor(abs(x) * 4)) % 4], { x, y: y - 0.2 - k * 0.24, z: 0.1, sy: 0.95, sx: 0.8, sz: 0.5 });
    concha(m, n % 2 ? MAR.cal : MAR.rosa, { x, y: y - 0.16 - n * 0.24, z: 0.1, rz: PI, s: 0.17 });
  }
  const G = arma(m, v);
  G.add(deTela(t));
  return enCapa(G);
}

// ── El cumpleaños ──
/** La mesa: tocones y tablas, el mantel de vela con ondas y, encima, el pastel de tortuga con sus velas. Devuelve [la mesa, las llamas], que se apagan al soplar. */
export function pastel() {
  const m = new Modelo(), t = new Modelo(), f = new Modelo(), L = 4.6, H = 1.2, W = 2.1, y = H + 0.08, ll = [], V = ['#fff3da', '#2fa58f', '#4cc3a6', '#9fe6cb'], PIEL = '#8fd3b6';
  for (const x of [-1.6, 1.6]) for (const z of [-0.6, 0.6]) tronco(m, [[x * 1.08, 0, z], [x, 0.6, z], [x, H - 0.02, z]], 0.13, { n: 7, nudos: 1, sem: x + z * 3 + 9 });
  m.es('palo', () => m.bloque(L, 0.1, W, MAR.tronco3, { y: H - 0.02, r: 0.03 }));
  m.es('tela', () => m.bloque(L + 0.06, 0.05, W + 0.06, '#fffaf0', { y: H + 0.05, r: 0.02 }));
  // La caída del mantel, con comba y orilla de colores.
  for (const [an, fz, ry] of [[L + 0.08, W / 2 + 0.04, 0], [L + 0.08, W / 2 + 0.04, PI], [W + 0.08, L / 2 + 0.04, PI / 2], [W + 0.08, L / 2 + 0.04, -PI / 2]]) {
    const n = round(an / 0.58), N = n * 6;
    t.en({ x: sin(ry) * fz, z: cos(ry) * fz, y: H + 0.05, ry }, () => t.es('tela', () => t.pon(...manta(6, N, (i, j) => { const u = j / N, h = [0, 0.25, 0.5, 0.72, 0.725, 0.86, 1][i], cae = 0.42 + 0.2 * sin(PI * ((u * n) % 1)); return [(u - 0.5) * an * (1 + 0.02 * h), -h * cae, h * (0.03 + 0.04 * sin(u * N * 0.35)), i > 3 ? PAPEL[floor(min(u * n, n - 0.01)) % 5] : '#fffaf0']; }))));
  }
  // Una guirnalda de conchas prendida al frente.
  for (const [a, b] of [[-2.2, 0], [0, 2.2]]) soga(m, [a, H - 0.02, W / 2 + 0.12], [b, H - 0.02, W / 2 + 0.12], 0.13, 5, 0.018, MAR.soga2).forEach(([x, yy, z], i) => concha(m, [MAR.coral, MAR.cal, MAR.poza][i % 3], { x, y: yy, z: z + 0.03, rz: PI, s: 0.17 }));
  // El pastel: base de galleta, piso rosado con su espuma y la tortuga de betún.
  m.cil(1.16, 1.12, 0.06, MAR.palma3, { y: y + 0.02, n: 30 }).torno([[0, 0.05], [1, 0.05], [1.02, 0.1], [0.98, 0.39], [0.98, 0.4], [0.92, 0.48], [0, 0.48]], (_x, a) => (a > 0.395 ? '#fff6e6' : '#ffb1a0'), { y, n: 40 });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * ARO;
    m.esfera(0.085, i % 2 ? '#ffffff' : '#fdebd2', { x: cos(a) * 0.98, y: y + 0.1, z: sin(a) * 0.98, n: 8 }).esfera(0.075, '#ffffff', { x: cos(a) * 0.93, y: y + 0.47, z: sin(a) * 0.93, n: 7 });
    if (i % 2) concha(m, i % 4 === 1 ? MAR.miel : MAR.cal, { x: cos(a) * 1.01, y: y + 0.2, z: sin(a) * 1.01, ry: PI / 2 - a, s: 0.19 });
  }
  const o = { y: y + 0.5, ry: -0.42 };
  m.en(o, () => f.en(o, () => {
    m.cil(0.68, 0.72, 0.1, '#fff3da', { y: 0.03, n: 26 });
    m.en({ y: 0.07 }, () => caparazonChico(m, 0.72, 0.56, V));
    m.tubo([[0, 0.12, 0.6], [0, 0.26, 0.78], [0, 0.42, 0.86]], 0.17, PIEL, { n: 9, tramos: 4 }).esfera(0.27, PIEL, { y: 0.52, z: 0.92, sz: 1.08, n: 16 }).esfera(0.17, '#fff3da', { y: 0.43, z: 1.06, sx: 1.1, sy: 0.62, n: 12 });
    for (const l of [-1, 1]) {
      m.esfera(0.062, '#2c2430', { x: l * 0.165, y: 0.6, z: 1.12, n: 10 }).esfera(0.021, '#ffffff', { x: l * 0.155, y: 0.625, z: 1.17, n: 6 }).esfera(0.05, '#ff9d8c', { x: l * 0.2, y: 0.49, z: 1.1, sz: 0.4, n: 8 });
      m.esfera(1, PIEL, { x: l * 0.76, y: 0.06, z: 0.34, sx: 0.36, sy: 0.075, sz: 0.19, ry: l * 0.5, n: 12 }).esfera(1, PIEL, { x: l * 0.5, y: 0.05, z: -0.6, sx: 0.22, sy: 0.065, sz: 0.14, ry: l * -0.7, n: 10 });
    }
    m.tubo([[-0.07, 0.42, 1.21], [0, 0.4, 1.235], [0.07, 0.42, 1.21]], 0.014, '#2c2430', { n: 4, tramos: 4 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * ARO + 0.5, r = i ? 0.33 : 0, x = cos(a) * r, z = sin(a) * r, b = 0.6 - r * 0.26, p = new T.Vector3(x, b + 0.46, z).applyAxisAngle(NADA, o.ry);
      m.cil(0.035, 0.035, 0.36, [MAR.coral, MAR.miel, MAR.cal][i % 3], { x, y: b + 0.16, z, n: 8 });
      f.torno([[0, 0], [0.045, 0.045], [0.05, 0.09], [0.025, 0.17], [0, 0.25]], '#ffe7a8', { x, y: b + 0.35, z, n: 8 });
      ll.push([p.x, p.y + o.y, p.z, 0.8]);
    }
  }));
  // Platos de concha con dulce de coco, y cocos con su pajilla.
  for (const [x, z, c] of [[-1.72, 0.42, MAR.coral], [-1.55, -0.45, MAR.poza], [1.62, 0.5, MAR.miel], [1.8, -0.4, MAR.coral]]) m.en({ x, y: y + 0.03, z }, () => {
    m.es('concha', () => m.torno([[0, 0], [0.2, 0.02], [0.3, 0.08], [0.28, 0.1], [0.18, 0.05], [0, 0.04]], (a, _b, d) => (floor((atan2(d, a) / ARO + 0.5) * 14) % 2 ? c : CREMA), { n: 28 }));
    for (let i = 0; i < 4; i++) m.bloque(0.12, 0.09, 0.12, i % 2 ? '#ffffff' : '#ffc2cf', { x: (i % 2) * 0.14 - 0.07, y: 0.1, z: (i > 1 ? 1 : 0) * 0.14 - 0.07, ry: i * 0.3, r: 0.03 });
  });
  for (const [x, z, c] of [[-2.05, -0.1, MAR.miel], [2.1, 0.1, MAR.coral]]) m.en({ x, y: y + 0.2, z }, () => m.esfera(0.21, ['#4f8f3e', '#8fc452'], { sy: 1.05, n: 11 }).cil(0.13, 0.14, 0.04, '#fff8ea', { y: 0.2, n: 10 }).tubo([[0.02, 0.2, 0], [0.06, 0.42, 0], [0.16, 0.5, 0]], 0.02, c, { n: 5, tramos: 5 }));
  // Los regalos: envueltos en papel y amarrados con cinta y una concha.
  for (const [x, z, w, h, c, c2, ry] of [[3.0, 0.3, 0.95, 0.8, MAR.poza, MAR.miel, 0.25], [2.95, 0.3, 0.6, 0.5, MAR.coral, CREMA, -0.2], [-3.0, 0.3, 0.85, 0.95, '#a77be0', MAR.miel, -0.25]]) m.en({ x, y: h / 2 + (w === 0.6 ? 0.8 : 0), z, ry }, () => {
    m.bloque(w, h, w * 0.9, c, { r: 0.05 }).bloque(w * 0.16, h + 0.02, w * 0.92, c2, { r: 0.02 }).bloque(w + 0.02, h + 0.021, w * 0.15, c2, { r: 0.02 });
    concha(m, CREMA, { y: h / 2, z: 0.05, rx: -0.4, s: w * 0.36 });
  });
  const G = arma(m), luz = arma(new Modelo(), f, undefined, true, true);
  luz.add(halos(ll, '#ffb04a', 0.6));
  G.add(deTela(t));
  return [enCapa(G), enCapa(luz)];
}
/** El marco de la piñata, dos troncos y su travesaño amarrados con soga, y la concha de papel que cuelga: un abanico por los dos lados con siete rayos que terminan en borla. Devuelve [el marco, la concha]. */
export function pinata() {
  const m = new Modelo(), q = new Modelo(), H = 6.5, W = 3.7;
  for (const s of [-1, 1]) {
    tronco(m, [[W * s, 0, 0], [W * s * 1.02, 2.4, 0.06], [W * s * 0.98, 4.6, 0], [W * s, H + 0.35, 0]], 0.17, { sem: 7 + s, nudos: 3, n: 8 });
    m.es('soga', () => m.torno([[0.17, 0], [0.19, 0.02], [0.17, 0.3]], MAR.soga, { x: W * s, y: H - 0.2, n: 10 }));
    for (const [r, d] of [[0.42, 0], [0.3, 0.42]]) piedra(m, r, { x: W * s + d * s, y: r * 0.4, z: 0.16 + d * 0.3 });
    m.es('tela', () => { for (const [y, c] of [[3.9, MAR.coral], [4.15, MAR.miel], [4.4, MAR.poza]]) m.cil(0.175, 0.175, 0.16, c, { x: W * s * 0.985, y, n: 9 }); });
  }
  tronco(m, [[-W - 0.5, H, 0], [0, H + 0.22, 0.03], [W + 0.5, H, 0]], 0.13, { sem: 2, nudos: 1 });
  soga(m, [-W, H - 0.1, 0.14], [W, H - 0.1, 0.14], 0.45, 13, 0.02).forEach(([x, y, z], i) => { if (abs(x) > 1.1) concha(m, PAPEL[i % 5], { x, y, z, rz: PI, s: 0.26 }); });
  const R = 1.3, A = 1.16, N = 7, C = ['#f2689a', MAR.miel, MAR.coral, MAR.poza, '#a77be0', MAR.miel, '#f2689a'], orilla = (u) => 1 - 0.13 * abs(u * 2 - 1) ** 2.4, gajo = (u) => floor(min(u * N, N - 0.01));
  q.cil(0.026, 0.026, 0.3, MAR.soga, { y: -0.1, n: 5 }).en({ s: 1.22, y: -0.12 }, () => { q.cil(0.022, 0.022, 0.72, MAR.soga, { y: -0.3, n: 5 }).en({ y: -2.02 }, () => q.es('tela', () => {
    // Flecos: cada tira se monta en la de adentro, y por eso el papel se ve escalonado.
    for (const l of [1, -1]) for (let b = 0; b < 8; b++) {
      const r0 = 0.12 + (b / 8) * 0.88, r1 = r0 + 0.17;
      q.pon(...manta(1, 42, (i, j) => { const u = j / 42, a = (u * 2 - 1) * A, r = (i ? r1 : r0) * R * orilla(u) * (1 + 0.05 * sin(PI * ((u * N) % 1))) - (i && j % 2 ? 0.05 : 0), panza = 0.34 * sin(PI * min(1, 0.08 + (i ? r1 - 0.05 : r0) * 0.82)) ** 0.8 + 0.09 * abs(sin(PI * u * N)) * r0; return [sin(a) * r, cos(a) * r, l * (panza + (i ? 0.055 : 0)), b % 2 ? CREMA : C[gajo(u)]]; }, l > 0));
    }
    q.pon(...manta(1, 42, (i, j) => { const u = j / 42, a = (u * 2 - 1) * A, r = R * orilla(u) * (1 + 0.05 * sin(PI * ((u * N) % 1))); return [sin(a) * r, cos(a) * r, i ? 0.12 : -0.12, C[gajo(u)]]; }));
    q.esfera(0.3, MAR.coral, { y: 0.06, sz: 1.1, n: 12 });
    for (const l of [-1, 1]) q.pon(new T.ConeGeometry(0.2, 0.5, 6), MAR.miel, { x: l * 0.34, y: 0.06, rz: l * 1.75, sz: 0.7 });
    for (let i = 0; i < N; i++) {
      const a = ((i + 0.5) / N) * 2 * A - A;
      q.en({ x: sin(a) * R * 1.02, y: cos(a) * R * (1 - 0.1 * abs(a / A) ** 2.4), rz: -a }, () => {
        q.pon(new T.ConeGeometry(0.15, 0.36, 9), C[(i + 2) % 7], { y: 0.14 });
        for (let k = 0; k < 5; k++) q.tubo([[0, 0.28, 0], [(k - 2) * 0.05, 0.44, 0.05 * (k % 2 ? 1 : -1)], [(k - 2) * 0.11, 0.6 + 0.04 * (k % 2), 0.03]], 0.018, C[(i + k) % 7], { n: 4, tramos: 3 });
      });
    }
    for (let i = 0; i < 5; i++) q.tubo([[(i - 2) * 0.05, -0.16, 0], [(i - 2) * 0.1, -0.45, 0.06 * sin(i)], [(i - 2) * 0.12, -0.72 - 0.08 * (i % 2), 0.03]], 0.028, C[(i * 2) % 7], { n: 4, tramos: 4 });
  })); });
  return [enCapa(arma(m)), enCapa(arma(q))];
}

// ── La Cruz de Mayo ──
/** La fruta de mayo, con su medida. */
const FRUTA = {
  mango: (m, o) => m.esfera(0.19, ['#ffb02e', '#e8503a'], { sy: 1.18, sz: 0.86, rz: 0.4, n: 11, ...o }),
  naranja: (m, o) => m.esfera(0.165, '#ff962e', { n: 10, ...o }),
  nance: (m, o) => { for (let i = 0; i < 5; i++) m.esfera(0.075, i % 2 ? '#ffd23a' : '#f4bf2c', { ...o, x: o.x + cos(i * 1.26) * 0.1, y: o.y - 0.06 + (i === 4 ? 0.08 : 0), z: o.z + sin(i * 1.26) * 0.08, n: 7 }); },
  coco: (m, o) => m.esfera(0.25, ['#4f8f3e', '#8fc452'], { sy: 1.1, n: 11, ...o }),
  maranon: (m, o) => m.esfera(0.16, ['#ffb02e', '#e2382f'], { sy: 1.22, n: 10, ...o }).esfera(0.06, '#7a5a3c', { ...o, y: o.y - 0.2, sx: 1.4, n: 6 }),
  guineo: (m, o) => m.en(o, () => { for (let i = 0; i < 6; i++) m.en({ ry: (i - 2.5) * 0.3 }, () => m.tubo([[0, 0.16, 0], [0, 0.02, 0.16], [0, -0.14, 0.2], [0, -0.26, 0.14]], (t) => 0.028 + 0.036 * sin(PI * (0.12 + 0.8 * t)), i % 3 ? '#ffd23f' : '#e9c22f', { n: 6, tramos: 5 })); m.cil(0.04, 0.06, 0.16, '#6f7a34', { y: 0.2, n: 6 }); }),
  pina: (m, o) => m.en(o, () => { m.esfera(0.24, (x, y, z) => ((floor(y * 16) + floor((atan2(z, x) + PI) * 3)) % 2 ? '#f0b23a' : '#d08a2a'), { sy: 1.32, n: 14 }); for (let i = 0; i < 9; i++) m.pon(new T.ConeGeometry(0.05, 0.42, 4), HOJAS[i % 3], { x: sin(i * 0.7) * 0.07, y: 0.44, z: cos(i * 0.7) * 0.07, rx: cos(i * 0.7) * 0.5, rz: -sin(i * 0.7) * 0.5 }); }),
  sandia: (m, o) => m.en(o, () => { const s = new T.Shape(), e = new T.Shape(); s.absarc(0, 0, 0.36, PI, ARO).closePath(); e.absarc(0, 0, 0.29, PI, ARO).closePath(); m.placa(s, 0.12, '#3f8f4a', { z: -0.06 }).placa(e, 0.14, '#ee4f56', { z: -0.07, y: -0.001 }); for (let i = 0; i < 4; i++) m.esfera(0.022, '#2c2026', { x: -0.15 + i * 0.1, y: -0.1 - 0.05 * (i % 2), z: 0.075, n: 5 }); }),
};
/** La cruz: dos palos que trajo el mar, amarrados con soga y vestidos como se visten aquí: cortina de papel en los brazos, gallardetes, sartas de fruta y más fruta al pie, sobre hojas de huerta. Detrás, ramas de palma. */
export function cruzDeMayo() {
  const m = new Modelo(), t = new Modelo(), Y = 3.3, PALO = ['#8f6a48', '#d9b98e'];
  for (const s of [-1, 1]) for (const [a, b, l] of [[2.3, 2.3, 0.85], [1.6, 3.7, 0.95], [0.7, 4.5, 0.85]]) rama(m, [[s * 0.35, 0.3, -0.7], [s * a * 0.72, b * 0.62, -0.78], [s * a * 1.12, b, -0.72], [s * (a * 1.12 + 0.55), b - 0.12, -0.56]], { largo: l, cae: 0.55 });
  // La grada: arena con filo de conchas y, encima, hojas de huerta.
  m.es('pisada', () => m.pon(...manta(4, 30, (i, j) => { const a = (j / 30) * ARO, r = [0.02, 1.2, 1.62, 1.8, 1.86][i]; return [sin(a) * r * 1.12, [0.36, 0.36, 0.32, 0.12, -0.02][i], cos(a) * r * 0.74 + 0.12, i > 2 ? '#d3a063' : '#f0d6a0']; })));
  for (let i = 0; i < 19; i++) { const a = -1.9 + (i / 18) * 3.8; concha(m, [MAR.coral, MAR.cal, MAR.rosa2, MAR.miel][i % 4], { x: sin(a) * 2.04, y: 0.05, z: cos(a) * 1.34 + 0.14, ry: a, rx: -0.55, s: 0.3 }); }
  for (let i = 0; i < 9; i++) { const a = -1.5 + (i / 8) * 3; hojita(m, 1.15, 0.24, HOJAS[i % 2], { x: sin(a) * 0.55, y: 0.38 + (i % 2) * 0.012, z: 0.2 + cos(a) * 0.3, ry: a, rx: PI / 2 - 0.06 }); }
  tronco(m, [[0.02, 0.1, 0], [-0.03, 1.5, 0.02], [0.03, 3, 0], [0, 4.75, 0]], 0.25, { sem: 11, nudos: 3, n: 10, c: PALO });
  tronco(m, [[-1.75, Y - 0.03, 0.2], [0, Y + 0.05, 0.22], [1.75, Y, 0.2]], 0.21, { sem: 13, nudos: 1, n: 9, c: PALO });
  m.es('soga', () => { for (const r of [-0.75, 0.75]) for (const d of [-0.05, 0.05]) m.pon(new T.TorusGeometry(0.34, 0.045, 5, 14), MAR.soga, { y: Y + 0.02 + d * r, z: 0.12, ry: PI / 2 + r, x: d }); });
  // La cortina blanca de los brazos y, por delante, los flecos de color.
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { papelPicado(t, s * (0.62 + i * 0.62), Y - 0.12, 0.42, 1, 0, 0.58, 0.8, BLANCO, i); papelPicado(t, s * (0.62 + i * 0.62), Y - 0.1, 0.45, 1, 0, 0.58, 0.24, [MAR.coral, MAR.poza][i], 2); }
  // Papel rizado en espiral sobre el palo y la corona de veranera en el cruce.
  m.es('tela', () => { for (let i = 0; i < 34; i++) { const h = 0.75 + (i / 34) * 3.8, a = i * 0.62; if (abs(h - Y) >= 0.4) m.pon(new T.ConeGeometry(0.075, 0.24, 4), PAPEL[floor(i / 3) % 5], { x: cos(a) * 0.25, y: h, z: sin(a) * 0.25, rx: PI, sz: 0.55, ry: -a }); } });
  const L = [];
  for (let i = 0; i < 20; i++) { const a = (i / 20) * ARO, r = 0.36 + 0.04 * (i % 2); hojita(m, 0.24, 0.09, HOJAS[i % 3], { x: cos(a) * r, y: Y + sin(a) * r, z: 0.42, rz: a - PI / 2 }); L.push([cos(a) * r, Y + sin(a) * r, 0.5, [cos(a) * 0.4, sin(a) * 0.4, 1], 0.155, ['#f2487f', '#ff8fb5', '#c94fb0', BLANCO][i % 4]]); }
  for (const [x, y] of [[0, 4.8], [-1.78, Y], [1.78, Y]]) for (let i = 0; i < 6; i++) L.push([x + cos(i * 1.05) * 0.15, y + sin(i * 1.05) * 0.15, 0.3, [cos(i * 1.05), sin(i * 1.05), 1.4], 0.17, ['#f2487f', MAR.miel, BLANCO][i % 3]]);
  florcitas(m, L);
  // Las sartas de fruta cuelgan de los brazos, con su cáñamo.
  for (const [x, F] of [[-1.48, ['mango', 'nance', 'maranon']], [-0.86, ['naranja', 'guineo']], [0.86, ['maranon', 'naranja']], [1.48, ['guineo', 'nance', 'mango']]]) { const l = 0.86 + F.length * 0.36; m.cil(0.014, 0.014, l, MAR.soga, { x, y: Y - 0.1 - l / 2, z: 0.36, n: 4 }); F.forEach((q, i) => FRUTA[q](m, { x, y: Y - 1.12 - i * 0.4, z: 0.38 })); }
  // Los gallardetes, de la punta de cada brazo a su estaca.
  for (const s of [-1, 1]) { m.es('palo', () => m.cil(0.045, 0.055, 0.8, MAR.tronco2, { x: s * 2.64, y: 0.36, z: 0.76, rz: -s * 0.2, n: 6 })); soga(m, [s * 1.74, Y + 0.02, 0.24], [s * 2.62, 0.5, 0.75], 0.12, 5, 0.018).forEach(([x, y, z], i) => papelPicado(t, x, y, z, 1, 0, 0.36, 0.42, PAPEL[(i + (s > 0 ? 2 : 0)) % 5], i)); }
  [['pina', -0.95, 0.62, 0.5], ['coco', -0.5, 0.6, 0.42], ['mango', -0.18, 0.54, 0.78], ['mango', 0.16, 0.54, 0.86], ['sandia', 0.62, 0.78, 0.62], ['naranja', 1.0, 0.52, 0.72], ['naranja', 1.2, 0.5, 0.42], ['guineo', -1.32, 0.66, 0.46], ['maranon', -0.62, 0.58, 0.9], ['nance', 0.42, 0.47, 1.0], ['coco', 1.36, 0.6, 0.14], ['naranja', -0.98, 0.51, 0.94], ['mango', 0.04, 0.8, 0.55], ['maranon', 0.8, 0.57, 0.98], ['nance', -0.3, 0.47, 1.12], ['naranja', 0.3, 0.52, 0.55]].forEach(([q, x, y, z]) => FRUTA[q](m, { x, y, z, ...(q === 'sandia' && { ry: -0.15, rz: 0.12, rx: -0.12 }), ...(q === 'guineo' && { rx: -0.5, ry: 0.3 }) }));
  const G = arma(m);
  G.add(deTela(t));
  return enCapa(G);
}

// ── Semana Santa, mayo y los difuntos ──
/** La alfombra: arena de mar teñida, con la cruz de palma al centro, lirios, conchas y peces en espejo, olas en la cenefa y, alrededor, un filo de conchas de verdad con ocho velas. */
export function alfombra(L = 12.4, A = 5.2) {
  const c = document.createElement('canvas'), W = 1860, H = 780, x = c.getContext('2d'), az = semilla(23), K = { ...TIERRA, rosa: '#f3a59b', verde: '#2f8a6a' }, X = W / 2, Y = H / 2, { tapa, disco, flor: lirio, concha: valvita, ola, rombo, pez } = pincel(x);
  c.width = W; c.height = H;
  for (const [t, d] of [[K.blanco, 0], [K.morado, 26], [K.oro, 150], [K.poza, 168], [K.morado2, 196]]) tapa(t, () => x.rect(d, d, W - d * 2, H - d * 2));
  for (let i = 0; i < 17; i++) for (const b of [92, H - 88]) ola(212 + i * 89.5, b, 34, i % 2 ? K.lila : K.blanco);
  for (let i = 0; i < 6; i++) for (const a of [90, W - 90]) ola(a, 214 + i * 70, 32, i % 2 ? K.lila : K.blanco);
  for (const [a, b, g] of [[90, 90, -0.78], [W - 90, 90, 0.78], [90, H - 90, -2.36], [W - 90, H - 90, 2.36]]) { disco(a, b, 62, K.oro); valvita(a, b, 40, g, K.coral, K.blanco); }
  // El centro: un resplandor de arena clara y la cruz tejida de palma.
  for (let i = 0; i < 32; i++) { const t = (i / 32) * ARO, r = i % 2 ? 168 : 146; tapa(i % 2 ? K.oro : K.blanco, () => { x.moveTo(X + cos(t - 0.09) * 60, Y + sin(t - 0.09) * 60); x.lineTo(X + cos(t) * r * 1.12, Y + sin(t) * r); x.lineTo(X + cos(t + 0.09) * 60, Y + sin(t + 0.09) * 60); }); }
  disco(X, Y, 118, K.blanco);
  for (const [b, w, h] of [[Y, 34, 196], [Y - 34, 124, 34]]) {
    tapa('#8f7a2e', () => x.rect(X - w / 2, b - h / 2, w, h));
    const n = round(max(w, h) / 17);
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n - 0.5, q = i % 2 ? '#e9d77a' : '#c3b04a'; if (w > h) rombo(X + t * w, b, 8, h * 0.42, q); else rombo(X, b + t * h, w * 0.42, 8, q); }
  }
  for (const s of [-1, 1]) {
    lirio(X + s * 372, Y, 128, K.blanco, K.lila, 12);
    for (const b of [-1, 1]) {
      valvita(X + s * 236, Y + b * 118, 46, b > 0 ? PI : 0, K.rosa, K.blanco); lirio(X + s * 560, Y + b * 98, 62, K.blanco, '#ffe2f0', 8); pez(X + s * 478, Y + b * 142, 34, s > 0 ? PI : 0, K.oro, K.morado);
      x.strokeStyle = K.verde; x.lineWidth = 15; x.lineCap = 'round'; x.beginPath(); x.moveTo(X + s * 290, Y + b * 82); x.quadraticCurveTo(X + s * 372, Y + b * 190, X + s * 500, Y + b * 60); x.stroke();
      for (let i = 0; i < 5; i++) tapa('#55b08a', () => x.ellipse(X + s * (300 + i * 42), Y + b * (118 + 32 * sin(i * 0.8)), 22, 10, s * b * (0.7 - i * 0.35), 0, 7));
    }
    valvita(X + s * 636, Y, 50, (s * PI) / 2, K.coral, K.blanco);
  }
  for (let i = 0; i < 26000; i++) { x.fillStyle = az() < 0.5 ? 'rgba(255,250,230,.22)' : 'rgba(50,20,30,.15)'; x.fillRect(az() * W, az() * H, 2.6, 2.6); }
  const t = new T.CanvasTexture(c), h = [], q = new Modelo(), f = new Modelo();
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const o = new T.Mesh(new T.PlaneGeometry(L, A).rotateX(-PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...U, uDib: { value: t } }, vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vQ; uniform sampler2D uDib; uniform vec3 uLuz; uniform float uNoche, uFaroles; float az(vec2 p){ return fract(sin(dot(p, vec2(12.98, 78.23)))*43758.5); }
      void main(){ vec2 b = min(vQ, 1. - vQ)*vec2(${L.toFixed(1)}, ${A.toFixed(1)}); float a = smoothstep(.0, .10, min(b.x, b.y) + (az(floor(vQ*vec2(620., 300.))) - .5)*.09); vec3 c = texture2D(uDib, vQ).rgb*(.94 + .10*az(floor(vQ*vec2(1240., 520.)))); c *= mix(mix(vec3(1.), uLuz, .35)*.90, vec3(.44,.42,.60) + vec3(.62,.40,.16)*uFaroles, uNoche); gl_FragColor = vec4(c, a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
  o.renderOrder = 1;
  // El filo de conchas, puesto a mano, y las velas.
  const una = (a, b, i, s, l) => q.es('concha', () => q.pon(...manta(2, 8, (k, j) => { const g = (j / 8) * ARO, r = [0.01, 0.1, 0.17][k] * (1 + 0.12 * cos(g * 5)); return [a + sin(g) * r * (l ? 0.8 : 1.05), [0.13, 0.1, 0][k], b + cos(g) * r * (l ? 1.05 : 0.8), k === 2 ? CREMA : [MAR.rosa, CREMA, LILA, '#f4c9a0'][(i + s) % 4]]; })));
  for (let i = 0; i < 40; i++) for (const s of [0, 1]) una(-L / 2 + 0.15 + (i * (L - 0.3)) / 39, (s - 0.5) * (A + 0.12), i, s);
  for (let i = 1; i < 16; i++) for (const s of [0, 1]) una((s - 0.5) * (L + 0.12), -A / 2 + (i * A) / 16, i, s, true);
  for (const [a, b] of [[-L / 2 - 0.5, A / 2 + 0.35], [L / 2 + 0.5, A / 2 + 0.35], [-2.1, A / 2 + 0.55], [2.1, A / 2 + 0.55]]) for (const s of [-1, 1]) h.push([...velita(q, f, a, b * s, 0.42, [MORADO, '#e9d6f7'], 1.5), 0.8]);
  const G = arma(q, f, undefined, true, true);
  G.add(o, halos(h, '#ffb04a', 0.6));
  return enCapa(G);
}
/** Una vela en su concha, con la llama aparte. Devuelve dónde alumbra. */
const velita = (m, f, x, z, s, c, alta) => { const [a, y, b] = velaEnConcha(m, x, 0.01, z, s, c, alta); f.torno([[0, 0], [0.15 * s, 0.14 * s], [0.14 * s, 0.34 * s], [0, 0.78 * s]], '#ffd98a', { x: a, y: y - 0.37 * s, z: b, n: 6 }); return [a, y, b]; };
/** Velitas en el suelo, cada una en su concha. `donde`: [x, z] */
export function velitas(donde) {
  const m = new Modelo(), f = new Modelo(), h = donde.map(([x, z], i) => [...velita(m, f, x, z, 0.34, [['#f9b7a6', '#c9a6ea', '#ffc08a'][i % 3], CREMA], 1 + (i % 3) * 0.3), 1.2]), G = arma(m, f, undefined, true, true);
  G.add(halos(h, '#ffb04a', 0.6));
  return enCapa(G);
}
/** Las macetas de flores, en su olla de concha. `donde`: [x, z, radio, …colores] */
export function flores(donde) {
  const m = new Modelo(), az = semilla(51);
  m.chica = 0.25;
  for (const [x, z, r, ...t] of donde) m.en({ x, z, ry: az() * 0.6 - 0.3, s: r }, () => {
    m.es('concha', () => m.pon(...manta(4, 20, (i, j) => { const a = (j / 20) * ARO, q = [0.26, 0.42, 0.54, 0.58, 0.44][i] * (1 + 0.06 * cos(a * 10)); return [sin(a) * q, [0, 0.22, 0.46, 0.6, 0.56][i], cos(a) * q, i === 3 ? CREMA : j % 2 ? '#e9b9a6' : CREMA]; }, true)));
    m.es('tierra', () => m.cil(0.44, 0.44, 0.03, '#6b4a34', { y: 0.55, n: 10 }));
    for (let i = 0; i < 15; i++) { const a = i * 2.4, q = sqrt(i / 15) * 0.66; flor(m, cos(a) * q, 0.98 - q * 0.5, sin(a) * q, 0.27, t[i % t.length], ORO, { rx: 0.35 + 0.8 * sin(a) * q, n: 7, capas: i % 2 ? 1 : 2 }); }
    for (let i = 0; i < 9; i++) hojita(m, 0.5, 0.13, i % 2 ? '#3f8a4c' : '#58a35e', { x: cos(i * 0.7) * 0.36, y: 0.6, z: sin(i * 0.7) * 0.36, ry: PI / 2 - i * 0.7, rx: 1.15 });
  });
  return enCapa(arma(m));
}
