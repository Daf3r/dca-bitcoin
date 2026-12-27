// (654) El juego de piezas del reino: con qué se arman las fiestas medianas en la plaza. Las tradiciones son las mismas, con sus guiones, sus trajes y su comida; cambian el roble, el
// hierro, la piedra y las telas. Cada pieza mide lo que la de siempre, así que ningún guion se toca. Las que aquí son nuevas (el pabellón, el tablado, los estandartes) las pone decorado.js.
// Toma el lugar de ../enseres.js, que sigue debajo con todo lo demás.
import * as T from 'three';
import { arma, enCapa, mesa as deSiempre } from '../enseres.js';
import { halos } from './camino.js';
import { mezcla, Modelo } from './util.js';

export * from '../enseres.js';

const { PI, sin, cos, abs } = Math, VUELTA = PI * 2;
export const R = { roble: '#8f5a34', robleC: '#b57a45', robleM: '#a96f3d', hierro: '#3d3c48', piedra: '#efe3c6', piedraO: '#d3c19a', oro: '#e8b64a', oroC: '#ffd873', azul: '#2f55b8', crema: '#fff3dc', granate: '#b3372c', cera: '#fff6e2', llama: '#ffe7a8' };

/** Una tela que se ve por los dos lados, por cuadritos: `f(u, v)` da el punto. */
export function telaDe(m, nu, nv, f, color) {
  const p = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const a = f(i / nu, j / nv), b = f(i / nu, (j + 1) / nv), c = f((i + 1) / nu, (j + 1) / nv), d = f((i + 1) / nu, j / nv);
    for (const q of [a, b, c, a, c, d, a, c, b, a, d, c]) p.push(...q);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  m.pon(g, color);
}
/** Un poste torneado, con su bola de oro. */
export const poste = (m, x, z, h, r = 0.09) => m.cil(r * 1.7, r * 1.9, 0.26, R.roble, { x, y: 0.13, z, n: 10 }).cil(r, r, h - 0.2, R.robleC, { x, y: h / 2 + 0.1, z, n: 10 }).cil(r * 1.35, r * 1.35, 0.1, R.oro, { x, y: h * 0.62, z, n: 10 }).cil(r * 1.5, r * 1.5, 0.1, R.oro, { x, y: h, z, n: 10 }).esfera(r * 1.7, R.oroC, { x, y: h + 0.19, z, n: 12 });
/** Las ondas que cuelgan del filo de una tela, de `a` a `b`: azules y crema, con su cordón de oro. */
export function ondas(m, a, b, n, alto = 0.42) {
  for (let i = 0; i < n; i++) {
    const en = (t) => a.map((q, k) => mezcla(q, b[k], (i + t) / n)), c = en(0.5);
    telaDe(m, 6, 1, (u, v) => { const [x, y, z] = en(u); return [x, y - v * alto * (0.45 + 0.55 * sin(PI * u)), z]; }, i % 2 ? R.crema : R.azul);
    m.esfera(0.05, R.oroC, { x: c[0], y: c[1] - alto - 0.03, z: c[2], n: 7 });
  }
  m.tubo([a, b], 0.045, R.oro, { n: 6, tramos: 1 });
}
/** Un paño colgado de su vara, con dos franjas de oro y punta en pico. */
export function manto(m, x, y, z, w, h, c = R.azul) {
  telaDe(m, 6, 6, (u, v) => [x + (u - 0.5) * w, y - v * h - (v > 0.99 ? (1 - abs(u - 0.5) * 2) * w * 0.4 : 0), z + 0.05 * sin(u * 9) * v], c);
  for (const l of [-1, 1]) telaDe(m, 1, 6, (u, v) => [x + l * w * 0.36 + (u - 0.5) * w * 0.08, y - v * h - (v > 0.99 ? 0.28 * w * 0.4 : 0), z + 0.05 * sin((l * 0.36 + 0.5) * 9) * v + 0.03], c === R.crema ? R.oro : R.oroC);
}
/** Un candelabro con tres velas. `v` es fuego: sigue encendido cuando se va la luz. */
export function candelabro(m, v, x, y, z, ry = 0) {
  const vela = (a, b, h) => { m.cil(0.055, 0.06, h, R.cera, { x: a, y: b + h / 2, n: 9 }); v.torno([[0, 0], [0.045, 0.05], [0.05, 0.1], [0.027, 0.18], [0, 0.25]], R.llama, { x: a, y: b + h + 0.02, n: 8 }); };
  m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, () => {
    m.torno([[0, 0], [0.2, 0], [0.16, 0.05], [0.04, 0.1], [0.035, 0.5], [0.06, 0.54], [0, 0.56]], R.oro, { n: 14 });
    for (const l of [-1, 0, 1]) {
      const Y = l ? 0.48 : 0.56;
      if (l) m.tubo([[0, 0.36, 0], [l * 0.16, 0.32, 0], [l * 0.26, 0.46, 0]], 0.025, R.oro, { n: 6, tramos: 8 });
      m.cil(0.09, 0.06, 0.05, R.oro, { x: l * 0.26, y: Y, n: 10 });
      vela(l * 0.26, Y + 0.02, l ? 0.26 : 0.32);
    }
  }));
}

/** La mesa larga de roble con sus caballetes, el camino de tela y los candelabros. Encima va la misma cena de siempre. */
function tabla(m, v) {
  const L = 7.6, Y = 1.24;
  for (const x of [-2.9, 2.9]) {
    for (const l of [-1, 1]) m.bloque(0.2, 1.58, 0.2, R.roble, { x, y: 0.6, rx: l * 0.82, r: 0.04 });
    m.bloque(0.26, 0.14, 1.5, R.roble, { x, y: 1.1, r: 0.04 });
  }
  m.bloque(5.9, 0.16, 0.16, R.roble, { y: 0.6, r: 0.04 });
  for (let i = 0; i < 4; i++) m.bloque(L, 0.16, 0.41, i % 2 ? R.robleC : R.robleM, { y: Y, z: (i - 1.5) * 0.43, r: 0.04 });
  for (const x of [-L / 2 + 0.3, L / 2 - 0.3]) m.bloque(0.12, 0.19, 1.74, R.hierro, { x, y: Y, r: 0.02 });
  telaDe(m, 16, 1, (u, w) => [mezcla(-L / 2 - 0.04, L / 2 + 0.04, u), Y + 0.1, (w - 0.5) * 0.66], R.azul);
  for (const l of [-1, 1]) {
    telaDe(m, 16, 1, (u, w) => [mezcla(-L / 2 - 0.04, L / 2 + 0.04, u), Y + 0.105, l * 0.28 + (w - 0.5) * 0.07], R.oroC);
    m.en({ x: l * (L / 2 + 0.05), y: Y + 0.095, ry: (l * PI) / 2 }, () => manto(m, 0, 0, 0, 0.66, 0.6));
  }
  for (const [x, z, ry] of VELAS) candelabro(m, v, x, Y + 0.1, z, ry);
}
/** Entre los tamales y el pavo, y entre el pavo y la ponchera, sin tocar ninguno. */
const VELAS = [[-1.36, 0, 0], [1.13, -0.42, PI / 2]];
tabla.velas = VELAS.map(([x, z]) => [x, 2.24, z + 0.05, 1.25]);
export const mesa = (fiesta = true) => deSiempre(fiesta, tabla);

/** El techo de un toldo de feria, con sus postes: a dos aguas, a rayas y con ondas. Debajo cabe cualquier puesto de hoy. */
export function toldo(m, { alto: H = 3.5, cumbre: C = 4.4, ancho: W = 2.05 } = {}) {
  const D = 1.05;
  for (const x of [-W, W]) for (const z of [-D, D]) poste(m, x, z, H, 0.08);
  for (let i = 0; i < 10; i++) for (const l of [-1, 1]) telaDe(m, 1, 5, (u, t) => [-W + ((i + u) / 10) * W * 2, mezcla(C, H, t) - 0.14 * sin(PI * t), l * D * t], i % 2 ? R.crema : R.azul);
  for (const x of [-W, W]) telaDe(m, 4, 1, (u, t) => { const z = (u - 0.5) * 2 * D; return [x, mezcla(mezcla(C, H, abs(z) / D) - 0.14 * sin((PI * abs(z)) / D), H, t), z]; }, R.crema);
  ondas(m, [-W, H, D + 0.02], [W, H, D + 0.02], 8, 0.36);
  for (const l of [-1, 1]) ondas(m, [l * (W + 0.02), H, -D], [l * (W + 0.02), H, D], 4, 0.36);
  m.tubo([[-W - 0.12, C + 0.02, 0], [W + 0.12, C + 0.02, 0]], 0.06, R.oro, { n: 7, tramos: 1 });
  for (const x of [-W - 0.14, W + 0.14]) m.esfera(0.13, R.oroC, { x, y: C + 0.02, n: 10 });
}
/** Un farol de hierro, con su vela dentro; su centro va en (x, y, z). */
function farol(m, v, x, y, z = 0) {
  v.cil(0.2, 0.15, 0.44, '#ffe9b0', { x, y, z, n: 6 });
  m.cil(0.02, 0.3, 0.2, R.hierro, { x, y: y + 0.32, z, n: 6 }).cil(0.2, 0.2, 0.06, R.hierro, { x, y: y - 0.25, z, n: 6 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * VUELTA; m.tubo([[x + sin(a) * 0.15, y - 0.22, z + cos(a) * 0.15], [x + sin(a) * 0.21, y + 0.23, z + cos(a) * 0.21]], 0.018, R.hierro, { n: 4, tramos: 1 }); }
}
/** El puesto de feria: el toldo, el mostrador con sus paños y cuatro cajas de lo que se vende. `que`: el color de cada caja. */
export function puesto(que = ['#e88a2c', '#d8402c', '#7fb552', '#ffd35a']) {
  const m = new Modelo(), v = new Modelo();
  toldo(m);
  m.bloque(3.6, 0.14, 1.3, R.robleC, { y: 1.1, r: 0.04 }).bloque(3.3, 1.02, 0.1, R.roble, { y: 0.53, z: 0.5, r: 0.03 });
  for (const x of [-1.6, 1.6]) m.bloque(0.16, 1.05, 1.1, R.roble, { x, y: 0.53, r: 0.03 });
  for (const x of [-1, 0, 1]) m.en({ x, y: 1.08, z: 0.64 }, () => manto(m, 0, 0, 0, 0.72, 0.5, x ? R.azul : R.granate));
  que.forEach((c, k) => {
    const x = -1.2 + k * 0.8;
    m.bloque(0.66, 0.24, 0.62, R.roble, { x, y: 1.28, z: 0.1, r: 0.03 });
    for (let i = 0; i < 9; i++) m.esfera(0.13, c, { x: x - 0.2 + (i % 3) * 0.2, y: 1.44 + (i === 4 ? 0.07 : 0), z: -0.09 + Math.floor(i / 3) * 0.19, n: 8 });
  });
  m.tubo([[1.5, 3.45, 0.7], [1.5, 3.02, 0.7]], 0.02, R.hierro, { n: 5, tramos: 1 });
  farol(m, v, 1.5, 2.64, 0.7);
  const G = arma(m, v, undefined, true, true);
  G.add(halos([[1.5, 2.64, 0.8, 1.2]], '#ffc46a', 0.4));
  return enCapa(G);
}

/** El pabellón redondo de lona: detrás de los novios, de quien cuenta el cuento y de la foto. Doce gajos, y las cortinas granates recogidas. */
export function pabellon() {
  const m = new Modelo(), r = 2.3, H = 2.9, N = 12, abre = (i) => i === 2 || i === 3, P = (a, q, y) => [cos(a) * q, y, sin(a) * q];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * VUELTA + VUELTA / 24 - PI / 12, b = a + VUELTA / N, c = i % 2 ? R.crema : R.azul;
    telaDe(m, 3, 7, (u, t) => P(mezcla(a, b, u), 0.1 + (r + 0.12) * t ** 1.35, mezcla(5.1, H, t)), c);
    if (!abre(i)) telaDe(m, 4, 3, (u, t) => P(mezcla(a, b, u), r + 0.09 * t * sin(u * PI * 3), mezcla(H, 0.02, t)), c);
    telaDe(m, 6, 1, (u, t) => P(mezcla(a, b, u), r + 0.16, H + 0.02 - t * 0.44 * (0.4 + 0.6 * sin(PI * u))), i % 2 ? R.azul : R.oroC);
  }
  for (const l of [-1, 1]) telaDe(m, 4, 8, (u, t) => { const s = 1 - 0.62 * sin(PI * Math.min(1, t * 1.25)) * 0.9; return [l * (1.22 - u * 0.95 * s), mezcla(H, 0.05, t), r * 0.9 + 0.14 + 0.07 * sin(u * 14)]; }, R.granate);
  m.pon(new T.TorusGeometry(r + 0.13, 0.05, 6, 40).rotateX(PI / 2), R.oro, { y: H + 0.02 }).cil(0.06, 0.08, 1.7, R.oro, { y: 5.7, n: 7 }).esfera(0.16, R.oroC, { y: 6.6, n: 12 });
  telaDe(m, 8, 1, (u, t) => [0.06 + u * 1.7, 6.35 - u * 0.2 - (t - 0.5) * 0.55 * (1 - u * 0.95), 0.08 * sin(u * 6)], R.granate);
  return enCapa(arma(m));
}
/** El estandarte de pie: uno a cada lado de lo que se celebra. El color dice la fiesta. */
export function estandarte(c = R.azul) {
  const m = new Modelo();
  m.torno([[0, 0], [0.5, 0], [0.42, 0.16], [0.18, 0.24], [0.1, 0.4]], R.piedra, { n: 10 });
  poste(m, 0, 0, 4.3, 0.065);
  m.tubo([[-0.72, 3.95, 0.1], [0.72, 3.95, 0.1]], 0.05, R.oro, { n: 7, tramos: 1 });
  for (const l of [-1, 1]) m.esfera(0.1, R.oroC, { x: l * 0.76, y: 3.95, z: 0.1, n: 9 });
  manto(m, 0, 3.92, 0.13, 1.16, 2.3, c);
  return enCapa(arma(m));
}
/** El tablado, de fondo: nadie se sube. `varas`, los dos postes de atrás con sus banderines; delante de una pantalla sobran. */
export function tablado(varas = true) {
  const m = new Modelo(), W = 5.6, D = 2.6, Y = 0.72, F = -D / 2 + 0.12;
  for (let i = 0; i < 7; i++) m.bloque(W, 0.12, D / 7 - 0.02, i % 2 ? R.robleC : R.robleM, { y: Y, z: -D / 2 + (i + 0.5) * (D / 7), r: 0.02 });
  for (const x of [-W / 2 + 0.15, 0, W / 2 - 0.15]) for (const z of [-D / 2 + 0.15, D / 2 - 0.2]) m.bloque(0.2, Y, 0.2, R.roble, { x, y: Y / 2, z, r: 0.03 });
  ondas(m, [-W / 2, Y, D / 2 + 0.02], [W / 2, Y, D / 2 + 0.02], 12, 0.5);
  for (const l of [-1, 1]) ondas(m, [l * (W / 2 + 0.02), Y, -D / 2], [l * (W / 2 + 0.02), Y, D / 2], 5, 0.5);
  for (const [i, h] of [[0, 0.24], [1, 0.48]]) m.bloque(1.3, 0.12, 0.42, R.robleC, { y: h, z: D / 2 + 0.72 - i * 0.4, r: 0.03 }).bloque(1.1, h, 0.3, R.roble, { y: h / 2, z: D / 2 + 0.68 - i * 0.4, r: 0.02 });
  if (varas) {
    const X = W / 2 - 0.12;
    for (const x of [-X, X]) poste(m, x, F, 3.5, 0.07);
    m.tubo([[-X, 3.45, F], [0, 3, F], [X, 3.45, F]], 0.025, R.crema, { n: 5, tramos: 16 });
    for (let i = 0; i < 11; i++) { const t = (i + 0.5) / 11, x = mezcla(-X, X, t), y = 3.45 - 0.45 * 4 * t * (1 - t); telaDe(m, 1, 1, (u, w) => [x + (u - 0.5) * 0.4 * (1 - w * 0.96), y - w * 0.52, F + 0.02], [R.azul, R.crema, R.oroC, R.granate][i % 4]); }
  }
  return enCapa(arma(m));
}
/** El farol de hierro en su poste, para lo que se hace de noche. */
export function farolDePie(lado = 1) {
  const m = new Modelo(), v = new Modelo(), x = 0.62 * lado;
  m.torno([[0, 0], [0.34, 0], [0.28, 0.2], [0.1, 0.3]], R.piedra, { n: 10 }).cil(0.05, 0.06, 3, R.hierro, { y: 1.7, n: 8 }).tubo([[0, 3.1, 0], [0.1 * lado, 3.5, 0], [0.5 * lado, 3.55, 0], [x, 3.25, 0]], 0.04, R.hierro, { n: 6, tramos: 14 }).esfera(0.09, R.oroC, { y: 3.2, n: 9 });
  farol(m, v, x, 2.72);
  const G = arma(m, v, undefined, true, true);
  G.add(halos([[x, 2.72, 0.2, 1.7]], '#ffc46a', 0.5));
  return enCapa(G);
}
/** La banca de roble, con patas de piedra. */
export function banca() {
  const m = new Modelo();
  for (const l of [-1, 1]) m.bloque(0.34, 0.62, 0.62, R.piedra, { x: l * 1.05, y: 0.31, r: 0.06 });
  for (let i = 0; i < 2; i++) m.bloque(2.8, 0.12, 0.34, i ? R.robleC : R.robleM, { y: 0.68, z: (i - 0.5) * 0.37, r: 0.04 });
  return enCapa(arma(m));
}
/** Los dos pedestales de piedra de un arco: `x`, hasta dónde se abre. */
export function pedestales(x) {
  const m = new Modelo();
  for (const l of [-1, 1]) m.bloque(1, 0.9, 1, R.piedra, { x: l * x, y: 0.45, r: 0.06 }).bloque(1.16, 0.14, 1.16, R.piedraO, { x: l * x, y: 0.95, r: 0.04 });
  return enCapa(arma(m));
}
/** El barril, dos cajones y un saco: lo que se arrima a un puesto. */
export function carga() {
  const m = new Modelo();
  m.torno([[0, 0], [0.46, 0], [0.58, 0.4], [0.6, 0.62], [0.58, 0.84], [0.46, 1.24], [0.4, 1.24], [0.4, 1.16], [0, 1.16]], R.robleC, { x: -0.95, n: 18 });
  for (const [y, r] of [[0.22, 0.545], [0.42, 0.59], [0.82, 0.59], [1.02, 0.54]]) m.pon(new T.TorusGeometry(r, 0.035, 5, 24).rotateX(PI / 2), R.hierro, { x: -0.95, y });
  const caja = (x, y, z, w, ry, c) => m.en({ x, y, z, ry }, () => {
    for (const l of [-1, 1]) for (const h of [0.14, 0.4]) m.bloque(w, 0.2, 0.06, R.robleC, { y: h, z: l * 0.34, r: 0.02 }).bloque(0.06, 0.2, 0.68, R.robleC, { x: l * (w / 2 - 0.03), y: h, r: 0.02 });
    for (let i = 0; i < 8; i++) m.esfera(0.16, c, { x: ((i % 4) - 1.5) * w * 0.22, y: 0.44, z: i < 4 ? -0.15 : 0.15, n: 8 });
  });
  caja(0.35, 0, 0, 1, 0.1, '#e0574a');
  caja(0.42, 0.52, 0.02, 0.9, -0.15, '#e88a2c');
  m.pon(new T.SphereGeometry(1, 16, 12), '#d9c49a', { x: 1.35, y: 0.42, z: 0.3, sx: 0.46, sy: 0.5, sz: 0.4 }).cil(0.12, 0.22, 0.2, '#d9c49a', { x: 1.35, y: 0.94, z: 0.3, n: 10 }).cil(0.14, 0.14, 0.06, R.oro, { x: 1.35, y: 0.88, z: 0.3, n: 10 });
  return enCapa(arma(m));
}
