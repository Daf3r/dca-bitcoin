// Lo que sale a la plaza un día cualquiera: la hamaca de la siesta, la pizarra, los canastos del mercado, los trompos y las luciérnagas.
// Medidas en metros; el pan, en medidas de oso (va en la mano).
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { lamina } from './enseres-ano.js';
import { luciernagas } from './visitas.js';
import { mezcla, Modelo, semilla } from './util.js';

const ROJO = '#e0493c', ORO = '#ffc53a', TEAL = '#1c9c9c', CREMA = '#fff4de', MAD = '#8a5230', PI = Math.PI, { sin, cos, abs, floor } = Math;

/** Pan francés: dos bolitas pegadas, con su raya. */
export function pan() {
  const m = new Modelo();
  m.en({ y: 1, rz: 0.12 }, () => {
    for (const s of [-1, 1]) m.pon(new T.SphereGeometry(5.6, 20, 14), (_x, y) => (y > 1.6 ? '#dc9345' : y > -2 ? '#eeb765' : '#f7d79c'), { x: s * 4.6, sy: 0.78, sz: 0.86 }).pon(new T.SphereGeometry(1, 12, 8), '#f9dda6', { x: s * 4.7, y: 3.9, sx: 3.4, sy: 0.7, sz: 0.9 });
  });
  return enCapa(arma(m));
}
/** La hamaca entre sus dos horcones; se mece en `grupo.userData.cama`. El oso va acostado dentro de ella. */
export function hamaca(L = 8, H = 3.3, { plana = 1, cuna = 0.62 } = {}) {
  const m = new Modelo(), t = new Modelo(), G = new T.Group(), A = [ROJO, CREMA, TEAL, CREMA, ORO, CREMA];
  for (const s of [-1, 1]) {
    m.cil(0.13, 0.17, H + 0.35, MAD, { x: (s * L) / 2, y: (H + 0.35) / 2, n: 12 }).cil(0.26, 0.3, 0.16, '#6b3f24', { x: (s * L) / 2, y: 0.08, n: 14 }).esfera(0.16, '#a86a3c', { x: (s * L) / 2, y: H + 0.36, sy: 0.6, n: 12 });
    m.pon(new T.TorusGeometry(0.17, 0.045, 7, 18), CREMA, { x: (s * L) / 2, y: H, rx: PI / 2 });
  }
  // La tela, colgada de y = 0 (el eje en que se mece): una cuna honda en medio que se cierra hacia las puntas.
  const W = L * 0.7, honda = (u) => -0.75 - 1.2 * sin(PI * mezcla(0.1, 0.9, u)) ** plana, ancho = (u) => 0.18 + 1.08 * sin(PI * mezcla(0.03, 0.97, u)) ** 0.7;
  const punto = (u, v) => { const a = mezcla(-1.32, 1.2, v), r = ancho(u); return [(u - 0.5) * W, honda(u) + r * cuna * (1 - cos(a)), sin(a) * r]; };
  lamina(t, 40, 18, punto, (_u, v) => A[floor(v * 17.99) % 6], 0.05);
  for (const v of [0, 1]) t.tubo(Array.from({ length: 22 }, (_, i) => punto(i / 21, v)), 0.045, CREMA, { n: 6, tramos: 42 });
  // Los hilos de cada punta y los flecos de la orilla.
  for (const s of [0, 1]) for (let i = 0; i < 7; i++) t.tubo([punto(s, i / 6), [(s - 0.5) * (L - 0.34), 0, 0]], 0.022, CREMA, { n: 4, tramos: 1, tapas: false });
  for (let i = 1; i < 24; i++) { const [x, y, z] = punto(i / 24, 1); t.cil(0.02, 0.035, 0.24, i % 2 ? CREMA : ROJO, { x, y: y - 0.12, z: z + 0.03, n: 5 }); }
  const cama = arma(t);
  cama.position.y = H;
  G.add(arma(m), cama);
  G.userData.cama = cama;
  return enCapa(G);
}
/** La pizarra de la clase: un cerro, el sol y la cuenta de siempre. */
export function pizarra() {
  const m = new Modelo(), W = 4.1, H = 2.35, TIZA = '#fdf8ea';
  for (const s of [-1, 1]) m.tubo([[s * 1.5, 3.55, 0.02], [s * 1.86, 0, 0.42]], 0.075, MAD, { n: 8, tramos: 1 }).tubo([[s * 1.2, 3.3, -0.1], [s * 1.35, 0, -0.85]], 0.06, '#6b3f24', { n: 7, tramos: 1 });
  m.en({ y: 2.2, z: 0.12, rx: -0.1 }, () => {
    m.bloque(W + 0.3, H + 0.3, 0.14, '#b9773f', { r: 0.05 }).bloque(W, H, 0.1, '#1f5a50', { z: 0.05, r: 0.02 }).bloque(W * 0.8, 0.08, 0.2, '#a8642f', { y: -H / 2 - 0.14, z: 0.12, r: 0.03 });
    const raya = (p, r = 0.035, c = TIZA) => m.tubo(p.map(([x, y]) => [x, y, 0.115]), r, c, { n: 6, tramos: p.length * 3 });
    // El cerro con su nieve, el sol y una casita.
    raya([[-1.85, -0.75], [-1.3, 0.05], [-1.0, 0.55], [-0.7, 0.05], [-0.15, -0.75]]);
    raya([[-1.22, 0.18], [-1.08, 0.06], [-0.98, 0.2], [-0.86, 0.06], [-0.78, 0.18]], 0.028);
    raya(Array.from({ length: 13 }, (_, i) => [-1.6 + cos((i * PI) / 6) * 0.19, 0.72 + sin((i * PI) / 6) * 0.19]), 0.035, '#ffd76a');
    for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; raya([[-1.6 + cos(a) * 0.27, 0.72 + sin(a) * 0.27], [-1.6 + cos(a) * 0.38, 0.72 + sin(a) * 0.38]], 0.026, '#ffd76a'); }
    // 1 + 1 = 2
    raya([[0.3, 0.44], [0.42, 0.6], [0.42, 0.05]]); raya([[0.64, 0.32], [0.9, 0.32]]); raya([[0.77, 0.45], [0.77, 0.19]]); raya([[1.06, 0.44], [1.18, 0.6], [1.18, 0.05]]);
    raya([[1.4, 0.4], [1.64, 0.4]]); raya([[1.4, 0.24], [1.64, 0.24]]);
    // El resultado, con dos manzanas debajo.
    for (const x of [0.62, 1.12]) { raya(Array.from({ length: 13 }, (_, i) => [x + cos((i * PI) / 6) * 0.2, -0.55 + sin((i * PI) / 6) * 0.19]), 0.036, '#ff9a86'); raya([[x, -0.36], [x + 0.07, -0.2]], 0.028, '#9fd68a'); }
    for (const [x, c] of [[-0.9, TIZA], [-0.55, '#ffd76a'], [-0.2, '#ff9a86']]) m.cil(0.04, 0.04, 0.2, c, { x, y: -H / 2 - 0.06, z: 0.17, rz: PI / 2, n: 8 });
  });
  // Las mochilas, al pie.
  for (const [x, z, c, d] of [[2.75, 0.55, '#e8505a', '#b93640'], [3.55, 0.75, '#3f7fd0', '#2c5fa3']]) m.en({ x, z, ry: x > 3 ? -0.3 : 0.2, rx: -0.12 }, () => m.bloque(0.72, 0.86, 0.42, c, { y: 0.45, r: 0.17 }).bloque(0.52, 0.36, 0.16, d, { y: 0.3, z: 0.24, r: 0.07 }).tubo([[-0.12, 0.88, 0], [0, 1.02, 0], [0.12, 0.88, 0]], 0.035, d, { n: 6, tramos: 8 }).cil(0.03, 0.03, 0.1, ORO, { y: 0.44, z: 0.33, rz: PI / 2, n: 6 }));
  return enCapa(arma(m));
}
/** El mercado: cuatro canastos en su manta, con lo de la temporada. */
export function canastos() {
  const m = new Modelo(), az = semilla(41);
  m.bloque(7.0, 0.05, 2.5, '#f3e3c2', { y: 0.03, r: 0.02 });
  for (const z of [-1.0, -0.82, 0.82, 1.0]) m.bloque(7.0, 0.06, 0.08, abs(z) > 0.9 ? ROJO : TEAL, { y: 0.035, z, r: 0.02 });
  const cesto = (x, z, s, pon) => m.en({ x, z, s }, () => {
    m.torno([[0, 0.02], [0.5, 0.02], [0.72, 0.3], [0.76, 0.58], [0.82, 0.62], [0.78, 0.68], [0.68, 0.62], [0, 0.5]], (_x, y) => (floor(y * 14) % 2 ? '#d8a25e' : '#bb8443'), { n: 28 });
    pon();
  });
  const monton = (n, r0, f) => { for (let i = 0; i < n; i++) { const r = Math.sqrt((i + 0.3) / n) * r0; f(cos(i * 2.4) * r, 0.98 - r * 0.5, sin(i * 2.4) * r, i); } };
  cesto(-2.55, 0, 1, () => monton(22, 0.56, (x, y, z, i) => m.pon(new T.SphereGeometry(0.17, 12, 9), i % 5 ? '#e2442f' : '#ef7a3a', { x, y: y - 0.12, z, sy: 0.86 }).pon(new T.ConeGeometry(0.05, 0.05, 5), '#4c9a4a', { x, y: y + 0.04, z })));
  cesto(-0.85, 0.16, 1.05, () => { for (let i = 0; i < 15; i++) { const a = i * 2.4, r = Math.sqrt(i / 15) * 0.5; m.en({ x: cos(a) * r, y: 0.86 - r * 0.2, z: sin(a) * r, ry: -a, rz: 0.5 - r }, () => m.tubo([[-0.36, 0.05, 0], [-0.12, -0.05, 0], [0.16, -0.04, 0], [0.38, 0.09, 0]], (t) => 0.1 * sin(PI * mezcla(0.16, 0.9, t)) + 0.02, i % 4 ? '#f4c63c' : '#8fbf4d', { n: 8, tramos: 9 })); } });
  cesto(0.9, 0.1, 1, () => { for (let i = 0; i < 13; i++) { const a = i * 2.4, r = Math.sqrt(i / 13) * 0.46; m.en({ x: cos(a) * r, y: 0.72, z: sin(a) * r, rz: -cos(a) * r * 1.1, rx: sin(a) * r * 1.1 }, () => m.pon(new T.CapsuleGeometry(0.11, 0.4, 5, 10), (_x, y) => (y > -0.05 ? '#ffd65a' : '#ffc53a'), { y: 0.24 }).pon(new T.ConeGeometry(0.15, 0.42, 6), i % 2 ? '#8fbf4d' : '#a9d06a', { y: 0.02 }).tubo([[0, 0.5, 0], [0.03, 0.62, 0.02]], 0.02, '#b98a4a', { n: 4, tramos: 2 })); } });
  cesto(2.6, 0, 1, () => monton(17, 0.54, (x, y, z, i) => m.pon(new T.SphereGeometry(0.2, 14, 10), (_x, yy) => (i % 3 === 0 ? (yy > 0 ? '#ff9a3a' : '#f3c43f') : yy > 0.03 ? '#ffb13d' : '#ff8a2a'), { x, y: y - 0.13, z, sy: 0.92, rz: az() })));
  // La balanza de mano, para que el peso sea justo.
  m.tubo([[1.75, 0.06, 0.82], [1.75, 0.7, 0.82]], 0.035, '#8f99a6', { n: 7, tramos: 1 }).bloque(0.8, 0.05, 0.05, ORO, { x: 1.75, y: 0.7, z: 0.82, r: 0.02 });
  for (const s of [-1, 1]) m.torno([[0, 0], [0.17, 0.02], [0.24, 0.1], [0.21, 0.1], [0, 0.04]], ORO, { x: 1.75 + s * 0.36, y: 0.3, z: 0.82, n: 16 }).tubo([[1.75 + s * 0.36, 0.7, 0.82], [1.75 + s * 0.36, 0.38, 0.82]], 0.012, CREMA, { n: 4, tramos: 1 });
  return enCapa(arma(m));
}
/** Dos trompos que bailan. `userData.gira(t)` los hace girar y cabecear. */
export function trompos() {
  const G = new T.Group(), P = [];
  for (const [a, b] of [[ROJO, ORO], [TEAL, CREMA]]) {
    const m = new Modelo(), g = new T.Group();
    m.torno([[0.02, 0], [0.05, 0.1], [0.2, 0.26], [0.36, 0.5], [0.35, 0.62], [0.24, 0.72], [0.07, 0.76], [0.06, 0.88], [0, 0.89]], (_x, y) => (y < 0.12 ? '#8f99a6' : y > 0.72 ? '#8a5230' : (y > 0.4 && y < 0.5) || (y > 0.58 && y < 0.64) ? b : a), { n: 26 });
    // Una marca, para que se vea girar.
    m.pon(new T.SphereGeometry(0.07, 8, 6), b, { x: 0.34, y: 0.54 }).pon(new T.SphereGeometry(0.07, 8, 6), b, { x: -0.34, y: 0.54 });
    g.add(arma(m));
    G.add(g);
    P.push(g);
  }
  G.userData.gira = (t) => P.forEach((g, i) => {
    const f = t * (0.5 + i * 0.07) + i * 3, k = 0.12 + 0.05 * sin(t * 0.6 + i);
    g.position.set((i ? 1.35 : -1.35) + 0.42 * sin(f), 0.02, 0.3 * cos(f * 1.3));
    g.rotation.set(k * cos(t * 3.1 + i), 0, k * sin(t * 3.1 + i));
    g.scale.setScalar(1.3);
    g.children[0].rotation.y = t * 17;
  });
  return enCapa(G);
}
/** Las luciérnagas de la noche, sobre la plaza. */
export function chispitas() {
  const G = luciernagas(17), vuela = G.userData.mueve;
  // Pequeñas y repartidas por toda la plaza, no en corro como en el claro.
  G.userData.mueve = (t) => vuela(t, -34, 1.2, 106.2, 0.72, 5.4);
  return G;
}
