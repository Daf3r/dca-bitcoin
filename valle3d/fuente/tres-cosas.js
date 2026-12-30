// (671) Las cosas de los tres hermanos: su nieve, la trampilla y la bodega del atajo, la manta, la tablita que dice dónde andan y lo que usan en cada rato. Cada pieza se
// dibuja en el `Modelo` que se le da, en metros, para que lo que se queda quieto salga en una sola malla. Aquí no se decide dónde va nada: eso es de `tres-lugares.js`.
import * as T from 'three';
import { arma } from './enseres.js';
import { altura, lejosDelCamino } from './terreno.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { PI, abs, cos, hypot, max, min, sign, sin, sqrt } = Math;
const AZUL = '#1f4f7a', CIELO = '#79c4e8', CREMA = '#fff1dc', NARANJA = '#f0812e', CAFE = '#8a5230', OSCURO = '#5b3323', PIEDRA = ['#889fb0', '#7890a3', '#96acba', '#8098aa', '#a3b7c4'];

/** Una lámina que se ve por los dos lados: `f(u, v)` da su punto. */
function lamina(a, b, f) {
  const g = new T.PlaneGeometry(1, 1, a, b), p = g.attributes.position, G = new T.BufferGeometry();
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i) + 0.5, p.getY(i) + 0.5));
  g.computeVertexNormals();
  const n = Array.from(g.attributes.normal.array), q = Array.from(g.index.array), r = q.map((i) => i + p.count);
  for (let i = 0; i < r.length; i += 3) [r[i], r[i + 1]] = [r[i + 1], r[i]];
  G.setAttribute('position', new T.Float32BufferAttribute([...p.array, ...p.array], 3));
  G.setAttribute('normal', new T.Float32BufferAttribute([...n, ...n.map((x) => -x)], 3));
  G.setIndex([...q, ...r]);
  return G;
}
/** Una tela echada, con su ondulación. */
function echada(a, f, alto) {
  const g = new T.PlaneGeometry(a, f, 3, 14).rotateX(-PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, alto(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  return g;
}
/** Una huella: la palma y tres deditos. */
const huellita = (m, r, c, o) => m.en(o, () => {
  m.cil(r * 0.52, r * 0.52, 0.05, c, { y: -r * 0.16, rx: PI / 2, n: 16 });
  for (const [x, y, k] of [[-0.46, 0.36, 0.2], [0, 0.56, 0.22], [0.46, 0.36, 0.2]]) m.cil(r * k, r * k, 0.05, c, { x: x * r, y: y * r, rx: PI / 2, n: 12 });
});

/** La manta: tejida a rayas, con sus flecos. `a` × `f`, lo que mide. (764) Una de sus puntas cae al tablado: las rayas de `punta`, la primera y la última, siguen por el borde, a `orilla` metros, hasta las tablas. */
export function manta(m, { baja, punta: [i0, i1] }, orilla, a = 7.9, f = 3.4) {
  const C = ['#c2453a', '#f3dcb4', '#2f7f8c', '#f0a23a', '#f3dcb4', '#c2453a', '#7a4a6a', '#f3dcb4', '#2f7f8c', '#f0a23a', '#c2453a'], n = C.length;
  C.forEach((c, i) => m.pon(echada(a / n + 0.004, f, (x, z) => 0.05 + 0.035 * sin(z * 2.1 + i * 0.7) * cos(x * 3 + i)), c, { x: ((i + 0.5) / n - 0.5) * a }));
  for (const l of [-1, 1]) for (let i = 0; i < 30; i++) m.tubo([[l * a * 0.5, 0.06, ((i + 0.5) / 30 - 0.5) * f], [l * (a * 0.5 + 0.24), 0.03, ((i + 0.5) / 30 - 0.5) * f + 0.05 * sin(i * 2.3)]], 0.03, '#f3dcb4', { n: 4, tramos: 1, tapas: false });
  const w = a / n, x0 = i0 * w - a / 2, x1 = (i1 + 1) * w - a / 2, cae = new T.CatmullRomCurve3([[f / 2 - 0.04, 0.07], [orilla - 0.1, 0.09], [orilla + 0.1, -0.12], [orilla + 0.17, -0.5 * baja], [orilla + 0.23, 0.24 - baja], [orilla + 0.44, 0.07 - baja], [orilla + 1.7, 0.05 - baja]].map(([z, y]) => new T.Vector3(0, y, z)), false, 'centripetal'), L = cae.getLength();
  /** Un punto de la punta: `k`, de la manta (0) a su orilla (1), que va de sesgo. */
  const en = (x, k) => { const q = (x - x0) / (x1 - x0), p = cae.getPointAt((k * (L - 1.15 * (1 - q) ** 1.3)) / L); return [x + 0.05 * k * sin(k * 7 + x), p.y + 0.02 * sin(k * 11 + x * 4), p.z + 0.05 * sin(x * 5 + 1) * paso(0.2, 0.6, k)]; };
  for (let i = i0; i <= i1; i++) m.pon(lamina(2, 26, (u, v) => en(i * w - a / 2 + u * w, 1 - v)), C[i]);
  for (let i = 0; i < 11; i++) { const x = mezcla(x0, x1, (i + 0.5) / 11), p = en(x, 0.995); m.tubo([p, [p[0] - 0.1, p[1] - 0.01, p[2] + 0.2]], 0.028, '#f3dcb4', { n: 4, tramos: 1, tapas: false }); }
}

/**
 * (762) El tablado que les alarga el sitio: tablas de lado a lado sobre dos vigas, sus puntales clavados abajo y dos gradas por donde se baja. Contado desde el medio de su orilla de atrás, a la altura de las tablas; `sube`, cuánto queda
 * arriba el piso de donde se baja. Sin baranda: por delante se sientan con las patitas al aire.
 */
export function tablado(m, { baja: sube, ancho: W, fondo: F, grada, pata: [px, py, pz], lugar }, [A, B, C] = ['#c98d4b', '#b97d43', '#8a5230']) {
  const n = 6, f = F / n;
  for (let i = 0; i < n; i++) m.bloque(W + (i % 2 ? 0.12 : -0.06), 0.16, f - 0.05, i % 2 ? A : B, { x: 0.05 * sin(i * 4.1), y: -0.08, z: (i + 0.5) * f, r: 0.045 });
  for (const l of [-1, 1]) {
    const x = l * px;
    m.bloque(0.26, 0.3, F + 0.1, C, { x, y: -0.31, z: F / 2 - 0.1, r: 0.05 }).tubo([[x, -0.36, F - 0.35], [x, py, pz]], 0.13, C, { n: 7, tramos: 1 });
    // Los postes de la orilla, con su mecate.
    for (const z of [0.25, F - 0.3]) m.cil(0.09, 0.11, 1, C, { x: l * (W / 2 - 0.12), y: 0.4, z, n: 7 }).esfera(0.13, NARANJA, { x: l * (W / 2 - 0.12), y: 0.94, z, n: 9 });
    m.tubo(Array.from({ length: 7 }, (_, i) => [l * (W / 2 - 0.12), 0.76 - 0.22 * sin((PI * i) / 6), mezcla(0.25, F - 0.3, i / 6)]), 0.045, '#e9d3a4', { n: 5, tramos: 8 });
  }
  // (764) Un cojín para cada uno, con su botón.
  for (const [q, c] of [['peque', '#2fb3bb'], ['peluche', '#d9573a']]) m.en({ x: lugar[q], z: F - 0.72 }, () => m.pon(new T.SphereGeometry(1, 22, 10), c, { y: 0.1, sx: 0.98, sy: 0.13, sz: 0.74 }).pon(new T.TorusGeometry(1, 0.04, 5, 30), '#fff1dc', { y: 0.1, rx: PI / 2, sx: 0.98, sy: 0.74 }));
  for (let i = 1; i < 3; i++) m.bloque(1.7, (sube * i) / 3, 0.44, i % 2 ? B : A, { x: grada, y: (sube * i) / 6, z: (2.5 - i) * 0.44 - 0.2, r: 0.05 });
}

/** La tablita de «¿dónde andamos?»: el valle pintado y una ficha con su huella para cada uno. `f`: dónde cuelga cada ficha, [x, y] de -1 a 1. */
export function tablita(m, f = [[-0.7, -0.62], [0.1, -0.1], [0.5, 0.3]], monte = '#aab8c6') {
  const W = 4.4, H = 2.9, Y = 3.1;
  for (const l of [-1, 1]) m.cil(0.13, 0.16, 4.7, CAFE, { x: l * (W / 2 + 0.05), y: 2.35, z: -0.06, n: 9 });
  // (878) Cinco tablas con dos travesaños y sus clavos: desde la cumbre se mira por la espalda, y era una plancha lisa.
  for (let i = 0; i < 5; i++) m.bloque(W + 0.3 - (i % 2) * 0.08, (H + 0.3) / 5 - 0.03, 0.16, ['#a8673c', '#96582f', '#b5754a'][(i * 2) % 3], { y: Y + ((i - 2) * (H + 0.3)) / 5, z: -0.05, r: 0.04 });
  for (const l of [-1, 1]) {
    m.bloque(0.3, H + 0.1, 0.1, '#7d4a2b', { x: l * 1.45, y: Y, z: -0.17, r: 0.03 });
    for (let i = 0; i < 5; i++) m.cil(0.045, 0.045, 0.04, '#d8c9a8', { x: l * 1.45 + (i % 2 ? 0.06 : -0.06), y: Y + ((i - 2) * (H + 0.3)) / 5, z: -0.23, rx: PI / 2, n: 7 });
  }
  m.caja(W, H, 0.06, '#fff4de', { y: Y, z: 0.05 });
  for (const l of [-1, 1]) m.en({ y: Y + H / 2 + 0.34, z: 0.02, rx: l * 0.5 }, () => m.bloque(W + 1, 0.12, 0.86, '#c4522f', { z: l * 0.36, r: 0.05 }));
  const placa = (pts, c, z) => m.pon(new T.ShapeGeometry(new T.Shape(pts.map(([x, y]) => new T.Vector2((x * W) / 2, Y + (y * H) / 2)))), c, { z });
  placa([[-0.98, -0.97], [0.98, -0.97], [0.98, -0.3], [0.5, -0.2], [0, -0.34], [-0.5, -0.24], [-0.98, -0.34]], '#9ccc74', 0.085);
  placa([[-0.98, -0.3], [-0.5, -0.22], [-0.24, -0.28], [-0.3, -0.02], [-0.98, -0.02]], '#5fb7c9', 0.087);
  placa([[-0.3, -0.3], [0.12, 0.62], [0.34, 0.7], [0.5, 0.58], [0.95, -0.24], [0.4, -0.36]], monte, 0.09);
  placa([[0.12, 0.62], [0.34, 0.7], [0.5, 0.58], [0.43, 0.42], [0.3, 0.5], [0.2, 0.4]], '#fff4de', 0.094);
  for (const [x, y, c] of [[-0.78, -0.58, '#d9573a'], [-0.6, -0.66, '#e2a23a'], [-0.42, -0.58, '#d9573a']]) {
    placa([[x - 0.07, y - 0.1], [x + 0.07, y - 0.1], [x + 0.07, y + 0.04], [x - 0.07, y + 0.04]], '#fffaf0', 0.095);
    placa([[x - 0.1, y + 0.03], [x + 0.1, y + 0.03], [x, y + 0.18]], c, 0.098);
  }
  m.tubo([[-0.3, -0.7], [0, -0.62], [0.12, -0.36], [0.44, -0.18], [0.12, 0.06], [0.34, 0.26], [0.32, 0.5]].map(([x, y]) => [(x * W) / 2, Y + (y * H) / 2, 0.1]), 0.035, NARANJA, { n: 5, tramos: 40 });
  f.forEach(([x, y], i) => m.en({ x: (x * W) / 2, y: Y + (y * H) / 2, z: 0.17 }, () => {
    m.cil(0.4, 0.4, 0.1, [AZUL, CIELO, CREMA][i], { rx: PI / 2, n: 24 }).pon(new T.TorusGeometry(0.4, 0.045, 8, 26), [NARANJA, '#ffffff', CAFE][i], { z: 0.03 });
    huellita(m, 0.34, [NARANJA, '#ffffff', CAFE][i], { z: 0.06 });
    m.cil(0.05, 0.05, 0.12, OSCURO, { y: 0.5, rx: PI / 2, n: 8 });
  }));
}

/** La bandeja del té: tres tazas y la jarra de peltre. Queda en la manta mientras andan fuera, y en casa la lleva el guía. */
export function bandeja(m) {
  const taza = (x, z, c, s) => m.en({ x, y: 0.1, z, s }, () => m.torno([[0, 0.02], [0.27, 0.02], [0.32, 0.56], [0.27, 0.56], [0.25, 0.1], [0, 0.1]], c, { n: 16 }).torno([[0, 0.42], [0.28, 0.42]], OSCURO, { n: 14 }).tubo([[0.3, 0.47, 0], [0.5, 0.4, 0], [0.49, 0.2, 0], [0.28, 0.15, 0]], 0.045, c, { n: 6, tramos: 7 }));
  m.bloque(2.5, 0.1, 1.5, '#b97d43', { y: 0.05, r: 0.04 });
  for (const l of [-1, 1]) m.bloque(2.5, 0.14, 0.1, CAFE, { y: 0.12, z: 0.72 * l, r: 0.03 }).bloque(0.1, 0.14, 1.5, CAFE, { x: 1.22 * l, y: 0.12, r: 0.03 });
  taza(-0.86, 0.26, AZUL, 0.98);
  taza(0.02, 0.36, CIELO, 0.86);
  taza(0.82, 0.24, '#f0c25a', 0.74);
  m.en({ y: 0.1, z: -0.24, s: 0.92 }, () => m.torno([[0, 0], [0.5, 0], [0.56, 0.12], [0.44, 0.7], [0.3, 1], [0.34, 1.12], [0.26, 1.12], [0, 1.02]], '#2f7f8c', { n: 18 }).tubo([[0.42, 0.42, 0], [0.7, 0.66, 0], [0.82, 1, 0]], (t) => 0.12 - 0.05 * t, '#2f7f8c', { n: 7, tramos: 6 })
    .tubo([[-0.34, 0.94, 0], [-0.78, 0.8, 0], [-0.74, 0.3, 0], [-0.5, 0.2, 0]], 0.055, '#e9eef0', { n: 6, tramos: 9 }).esfera(0.09, '#e9eef0', { y: 1.2, n: 9 }));
}

/** El oso de nieve que cuida la cumbre, con su bufanda. Se queda donde está: detrás del guía cuando ellos vuelven. */
export function osoDeNieve(m, [N, S] = ['#f6faff', '#dbe7f4']) {
  const C = '#23262b';
  m.esfera(1.75, S, { sy: 0.12, n: 22 }).esfera(1.12, N, { y: 0.92, sy: 0.92, n: 26 }).esfera(0.88, N, { y: 2.3, sx: 1.08, sy: 0.94, n: 26 });
  for (const l of [-1, 1]) {
    m.esfera(0.27, N, { x: 0.64 * l, y: 3, z: -0.05, n: 14 }).esfera(0.14, '#f3b8b0', { x: 0.65 * l, y: 3.02, z: 0.16, n: 10 }).esfera(0.085, C, { x: 0.3 * l, y: 2.44, z: 0.78, n: 10 });
    m.esfera(0.36, N, { x: 0.92 * l, y: 1.35, z: 0.42, sy: 1.25, n: 14 }).esfera(0.4, N, { x: 0.52 * l, y: 0.3, z: 0.86, n: 14 });
  }
  m.esfera(0.33, N, { y: 2.16, z: 0.72, sx: 1.15, sy: 0.8, n: 16 }).esfera(0.13, C, { y: 2.29, z: 1.01, sx: 1.3, n: 12 });
  for (let i = -2; i <= 2; i++) m.esfera(0.035, C, { x: i * 0.085, y: 2.03 + i * i * 0.018, z: 1.02 - abs(i) * 0.03, n: 7 });
  m.pon(new T.TorusGeometry(0.66, 0.17, 10, 30), '#e8612c', { y: 1.66, rx: PI / 2, sz: 0.8 }).bloque(0.32, 0.86, 0.13, '#e8612c', { x: 0.34, y: 1.28, z: 0.92, rx: -0.12, rz: 0.12, r: 0.05 }).bloque(0.33, 0.12, 0.14, '#fff1d6', { x: 0.385, y: 0.93, z: 0.965, rx: -0.12, rz: 0.12, r: 0.03 });
}

/** Lo que mide su nieve: medio ancho y medio fondo. */
export const ALERO = [5.45, 4.5];

/** (772) A la derecha de la manta la curva se abre para que al girar con la charola
 * quepan los dos pies. Al otro lado sostiene los dos postes de la tablita
 * y la bandeja. La roca de abajo conserva su forma. */
export function radioDelRellano(c, s, n, y, bulto = 1) {
  const original = (abs(c) ** n + abs(s) ** n) ** (-1 / n) * bulto;
  const esquina = paso(0.4, 0.56, c) * paso(0.1, 0.43, s) * paso(-3.2, -0.45, y);
  const tablita = paso(-0.42, -0.88, c) * paso(0.34, 0.01, s) * paso(-3.8, -0.5, y);
  return mezcla(mezcla(original, (c ** 8 + s ** 8) ** (-1 / 8), esquina), ((c / 1.44) ** 8 + s ** 8) ** (-1 / 8), tablita);
}
/**
 * El rellano de los tres, más ancho: un hombro de roca que baja hasta la ladera, con su nieve encima. El de siempre da para tres sentados (7.5 × 5 m), pero de pie se salían del borde. Es una pieza
 * aparte, que no toca el terreno: la nieve queda 12 cm por encima de donde se pone. El arroyo, que nace en ese rellano, sale por una grieta al pie.
 */
export function alero(m) {
  const az = semilla(90), N = 42, M = 14, [A, F] = ALERO, bulto = Array.from({ length: N }, (_, i) => 1 + 0.045 * sin(i * 1.27) + 0.035 * sin(i * 0.61 + 2) + (az() - 0.5) * 0.05);
  const borde = (i, k, y) => {
    const q = i % N, a = (q / N) * 2 * PI, c = cos(a), s = sin(a);
    const e = radioDelRellano(c, s, 2.5, y, bulto[q]) * k;
    return [c * e * A, y, s * e * F];
  };
  const piel = (R, liso, n = N) => {
    const P = [], I = [];
    for (const r of R) for (let i = 0; i < n; i++) P.push(...r(i * (N / n)));
    R.slice(1).forEach((_, j) => { for (let i = 0; i < n; i++) { const p = j * n + i, q = j * n + ((i + 1) % n); if ((i + j) % 2 || liso) I.push(p, q, p + n, q, q + n, p + n); else I.push(p, q, q + n, p, q + n, p + n); } });
    let g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setIndex(I);
    if (!liso) g = g.toNonIndexed();
    g.computeVertexNormals();
    return g;
  };
  // La nieve de encima: plana donde pisan, y el borde cuelga más en unas partes que en otras.
  const cuelga = Array.from({ length: N }, (_, i) => 0.55 + 0.35 * sin(i * 0.9 + 1) + az() * 0.5);
  m.pon(piel([(i) => borde(i, 0.001, 0.13), (i) => borde(i, 0.55, 0.12), (i) => borde(i, 0.94, 0.115), (i) => borde(i, 0.98, 0.01), (i) => borde(i, 1, -0.22)], true), '#f4f8fd');
  m.pon(piel([(i) => borde(i, 1, -0.22), (i) => borde(i, 1.005, -0.25 - cuelga[i % N])], false), '#eaf2fb');
  // La roca: lascas grandes que bajan casi a plomo y se abren al pie. Lo que mira hacia arriba guarda nieve.
  const roto = Array.from({ length: 6 }, () => Array.from({ length: N }, () => az() - 0.5)), capa = (n, k, y) => (i) => { const q = i % N, r = roto[n]; return borde(i, k + 0.15 * r[q], y + 1.5 * r[(q + 5) % N]); };
  const roca = piel([(i) => borde(i, 0.985, -0.3 - cuelga[i % N] * 0.8), capa(0, 0.97, -2.6), capa(1, 1.05, -5.2), capa(2, 1.1, -8), capa(3, 1.2, -11.5)], false, M), n = roca.attributes.normal;
  const tonos = Array.from({ length: n.count / 3 }, (_, f) => (n.getY(f * 3) > 0.26 ? '#eef4fa' : PIEDRA[(az() * 5) | 0]));
  m.pon(roca, (_x, _y, _z, v) => tonos[(v / 3) | 0]);
  // La grieta por donde sale el arroyo, con su hielo.
  m.en({ x: -1.62, y: -5.6, z: F + 0.02, rx: -0.1 }, () => {
    m.pon(new T.ShapeGeometry(new T.Shape([[-1.15, -1.6], [1.05, -1.6], [0.8, 0.3], [0.15, 1.35], [-0.5, 0.7], [-1, -0.2]].map((p) => new T.Vector2(...p)))), '#16283a', { z: 0.42 });
    for (const [x, y, z, r] of [[-1.35, -1, 0.35, 0.62], [1.3, -0.9, 0.35, 0.7], [-0.95, 0.5, 0.3, 0.5], [0.85, 0.85, 0.28, 0.46], [0.1, 1.6, 0.25, 0.5]]) m.pon(new T.IcosahedronGeometry(r, 0), PIEDRA[(az() * 5) | 0], { x, y, z, rx: az() * 3, ry: az() * 3 });
  });
  for (let i = 4; i < N / 2 - 3; i++) { const h = 0.35 + az() * 0.75, [x, , z] = borde(i, 0.985, 0); if (az() > 0.45) m.pon(new T.ConeGeometry(0.09 + h * 0.06, h, 6), '#d3e8f6', { x, y: -0.24 - cuelga[i] - h / 2 + 0.06, z, rx: PI }); }
}

/**
 * De su nieve al camino: una escalera ancha, tallada en un ventisquero. `P`: por dónde baja, [x, z]; `y0`, `y1`: de qué altura a cuál; `n`: cuántos escalones; `plano`: los metros que sigue a nivel antes del
 * primero y después del último. Devuelve a qué altura se pisa en el metro `d`, para que quien baja ponga ahí las patitas.
 */
export function escalera(P, y0, y1, n, plano = [1, 0.6]) {
  const c = new T.CatmullRomCurve3(P.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), L = c.getLength(), huella = (L - plano[0] - plano[1]) / n, alza = (y0 - y1) / n;
  const piso = (d) => { const u = tope((d - plano[0]) / huella, 0, n), i = min(n - 1, Math.floor(u)); return y0 - alza * (i + paso(0.7, 1, u - i)); };
  return { c, L, piso, huella, alza, y0, y1, n, plano };
}
export function nieveDeEscalera(m, e, w = 1.5) {
  const { c, L, piso, alza, y0, y1, n, plano, huella } = e, nu = Math.round(L * 9), nl = 11, nc = 8, P = [], C = [], I = [], fila = nl * 2 + nc + 1;
  /** Sin escalones: por ahí va el cordón de nieve de cada orilla y, de él, el montón que baja a la ladera. Así solo se ven gradas donde se pisa. */
  const rampa = (d) => mezcla(y0, y1, paso(-0.05, 1.05, tope((d - plano[0]) / (n * huella)))) + 0.2 * paso(0.5, 1.5, d) - 0.02;
  /** Al llegar al camino el montón se acaba en redondo, no de un corte. */
  const muere = (d) => paso(L - 1.5, L - 0.15, d);
  const tierra2 = (x, z) => altura(x, z) - 0.6;
  for (let i = 0; i <= nu + 1; i++) {
    const u = min(1, i / nu), d = u * L, q = c.getPointAt(u), t = c.getTangentAt(u), nx = -t.z, nz = t.x, fin = i > nu, W = w * mezcla(1, 0.84, paso(0.7, 1, u)), alto = piso(d), cae = abs(piso(d + 0.06) - piso(d - 0.06)) / alza, orilla = [[], []];
    for (const l of [-1, 1]) {
      let corta = false;
      for (let j = 1, r = W * 0.86; j <= nl; j++) {
        r += j < 4 ? 0.13 : 0.3 + 0.05 * sin(d * 0.8 + l);
        let k = r - W * 0.86, x = q.x + nx * l * r, z = q.z + nz * l * r;
        const ola = 0.22 * sin(d * 1.15 + l * 1.3) * paso(0.3, 1.4, k), y = rampa(d) - 0.1 * k - 1.75 * max(0, k - 0.22) ** 1.12 + ola, tierra = altura(x, z);
        // No se mete en el camino, y donde ya toca la ladera se acaba.
        if (corta || y < tierra - 0.3 || lejosDelCamino(x, z) < 1.3) { corta = true; r -= j < 4 ? 0.13 : 0.3 + 0.05 * sin(d * 0.8 + l); x = q.x + nx * l * r; z = q.z + nz * l * r; }
        orilla[(l + 1) / 2].push([x, fin || corta || j === nl ? tierra2(x, z) : mezcla(y, altura(x, z) - 0.2, muere(d)), z, k > 1.3 ? '#c9d8e6' : k > 0.55 ? '#e3edf6' : '#f7fbff']);
      }
    }
    const centro = Array.from({ length: nc + 1 }, (_, j) => { const v = (j / nc) * 2 - 1, r = v * W * 0.86, a = abs(v), x = q.x + nx * r, z = q.z + nz * r; return [x, fin ? altura(x, z) - 0.6 : mezcla(mezcla(alto, rampa(d), paso(0.78, 1, a) * (1 - muere(d))), altura(x, z) + 0.04, muere(d) * paso(0, 0.7, max(a, paso(L - 0.5, L, d)))), z, cae > 0.1 && a < 0.8 ? '#bdd0e2' : a < 0.6 ? '#e6eef7' : '#f7fbff']; });
    for (const [x, y, z, k] of [...orilla[0].reverse(), ...centro, ...orilla[1]]) { P.push(x, y, z); C.push(k); }
    if (i) for (let j = 1; j < fila; j++) { const b = (i - 1) * fila + j - 1, f = i * fila + j - 1; I.push(b, b + 1, f, b + 1, f + 1, f); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  if (g.attributes.normal.getY(fila * 3 + nl + 4) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); }
  m.pon(g, (_x, _y, _z, i) => C[i]);
}

/** Lo que mide la trampilla: medio hueco. */
export const HUECO = 1.95;
/** La trampilla: el marco de tablones, la nieve barrida alrededor y, debajo de las hojas, el hoyo con su escalera. */
export function trampilla(m, r = HUECO, [barrida, copo] = ['#dfeaf4', '#ffffff']) {
  const az = semilla(12), W = r + 0.22;
  m.pon(new T.CylinderGeometry(r * 1.62, r * 1.7, 0.05, 30), barrida, { y: 0.01 });
  for (const [a0, a1] of [[2, 2.75], [3.5, 4.2], [5, 5.9]]) for (let i = 0; i < 5; i++) { const a = mezcla(a0, a1, i / 4), d = r * 1.62 + az() * 0.18; m.esfera(0.34 + az() * 0.2, copo, { x: cos(a) * d, y: 0.05, z: sin(a) * d, sy: 0.5, n: 12 }); }
  m.bloque(r * 2, 0.03, r * 2, '#0e1522', { y: 0.05, r: 0.01 });
  for (let i = 0; i < 7; i++) m.bloque((r * 2) / 7 - 0.05, 0.03, 0.62, i % 2 ? '#5b3a26' : '#4d3020', { x: (i - 3) * ((r * 2) / 7), y: 0.065, z: -r + 0.31, r: 0.01 });
  for (const x of [-0.42, 0.42]) m.cil(0.07, 0.07, 0.12, '#c98d4b', { x, y: 0.12, z: -r + 0.24, n: 8 });
  for (const l of [-1, 1]) m.bloque(0.44, 0.3, W * 2 + 0.44, '#9c6735', { x: l * W, y: 0.09, r: 0.07 }).bloque(W * 2, 0.28, 0.44, '#ab733e', { y: 0.09, z: l * W, r: 0.07 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.cil(0.09, 0.09, 0.06, '#3b2a20', { x: x * W, y: 0.26, z: z * W, n: 10 });
}
/** Una de sus dos hojas (`l`: -1 o 1), contada desde la bisagra: tres tablas, dos travesaños y su argolla. */
export function hoja(m, l, r = HUECO) {
  for (let i = 0; i < 3; i++) m.bloque(r / 3 - 0.035, 0.13, r * 2 - 0.04, i % 2 ? '#cf944f' : '#bd8042', { x: -l * (i + 0.5) * (r / 3), r: 0.045 });
  for (const z of [-0.6, 0.6]) m.bloque(r - 0.16, 0.09, 0.3, '#7a4a2b', { x: -l * r * 0.5, y: 0.1, z: z * r, r: 0.03 });
  m.bloque(0.3, 0.07, 0.5, '#3b4753', { x: -l * (r - 0.3), y: 0.09, r: 0.03 }).pon(new T.TorusGeometry(0.24, 0.055, 8, 22), '#4a5866', { x: -l * (r - 0.36), y: 0.15, rx: PI / 2 + 0.1 });
}

/** Lo que mide la puerta de la bodega: medio ancho y alto. */
export const ARCO = { w: 1.6, h: 3.75 };
/** Las gradas de la bodega: de qué metro a cuál, saliendo de la puerta, y a qué altura se pisan. Van corridas a la izquierda: a la derecha está un farol del sendero. */
export const GRADAS_BODEGA = [[-0.7, 1.2, 0.11], [1.2, 2, -0.35], [2, 2.75, -0.81], [2.75, 3.45, -1.24]];
const arcada = (w, h) => { const s = new T.Shape(); s.moveTo(-w, -0.4); s.lineTo(w, -0.4); s.lineTo(w, h - w); s.absarc(0, h - w, w, 0, PI, false); return new T.ShapeGeometry(s, 16); };
/** La bodega de la cabaña: por aquí se sale del atajo, ya de la talla de los vecinos. Un arco de piedra metido en la ladera y un farol (`luz`, su vidrio); sus dos hojas van aparte (`porton`). */
export function bodega(m, luz, mar = false) {
  const az = semilla(77), { w: W, h: H } = ARCO, P = () => ['#9aa6a8', '#84959c', '#aab4b2', '#8c9a9c'][(az() * 4) | 0];
  for (const l of [-1, 1]) for (let i = 0; i < 4; i++) m.bloque(0.74 + az() * 0.12, 0.56, 1.1, P(), { x: l * (W + 0.36), y: 0.1 + i * 0.57, ry: az() * 0.08 - 0.04, r: 0.08 });
  for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * PI; m.en({ x: cos(a) * (W + 0.36), y: H - W + sin(a) * (W + 0.36), rz: a - PI / 2 }, () => m.bloque(0.72, i === 4 ? 0.9 : 0.72, 1.1, i === 4 ? '#c3cbc6' : P(), { r: 0.08 })); }
  // El murete de cada lado, que baja con la ladera, y el pasto que lo cubre.
  for (const l of [-1, 1]) for (let i = 0; i < (l < 0 ? 4 : 2); i++) for (let j = 0; j < 5 - i * (l < 0 ? 1 : 2); j++) m.bloque(0.9, 0.56, 0.8, P(), { x: l * (W + 1.16 + i * 0.82), y: -0.3 + j * 0.56 + az() * 0.04, z: -0.12 + i * 0.16, ry: l * -0.16 * i + az() * 0.08, r: 0.09 });
  for (let i = 0; i < 13; i++) { const a = mezcla(0.02, 0.98, i / 12) * PI; m.pon(new T.IcosahedronGeometry(0.62 + az() * 0.3, 1), ['#4f9a48', '#62ad50', '#3f8a4a'][i % 3], { x: cos(a) * (W + 1.7), y: H - W - 0.5 + sin(a) * (W + 1.15), z: -0.62 - az() * 0.4, sy: 0.55 }); }
  m.pon(arcada(W + 0.1, H + 0.05), '#0e1219', { z: -0.62 });
  // La del mar sale a la arena, sin gradas, y detrás la tapa una peña: ahí la montaña apenas empieza.
  if (mar) {
    for (const [x, y, z, r, a, h, b] of [[0, 0.6, -2.7, 2.5, 1.25, 1.62, 0.84], [-2.3, 0.2, -1.7, 1.5, 1.1, 1.3, 0.9], [2.4, 0.1, -1.8, 1.6, 1.05, 1.2, 0.9]]) m.pon(new T.IcosahedronGeometry(r, 2), '#7d828c', { x, y, z, sx: a, sy: h, sz: b, ry: x });
    m.bloque(3.1, 1.2, 1.9, '#b9b7a4', { y: -0.49, z: 0.25, r: 0.07 });
  }
  // Las gradas de la entrada, de losa, metidas en la ladera.
  else GRADAS_BODEGA.forEach(([a0, a1, y], i) => m.bloque(i ? 2.5 : 3.1, 1.5, a1 - a0 + 0.05, i % 2 ? '#a9a994' : '#b9b7a4', { x: i ? -0.62 : 0, y: y - 0.75, z: (a0 + a1) / 2, r: 0.07 }));
  // El farol, colgado de la clave.
  m.tubo([[0, H + 0.5, 0.5], [0, H + 0.62, 0.9], [0, H + 0.36, 1.05]], 0.05, '#22323f', { n: 6 }).cil(0.2, 0.26, 0.1, '#22323f', { y: H + 0.2, z: 1.05, n: 8 });
  luz.cil(0.17, 0.15, 0.36, '#ffe3a0', { y: H - 0.04, z: 1.05, n: 8 });
}
/** Dónde gira cada hoja de una puerta: a un lado, y a cuánto de ella. */
export const bisagra = ({ w, sale = 0.42 }) => [w - 0.03, sale];
/** Una hoja de la puerta (`l`: -1 o 1), contada desde su bisagra: cuatro tablas cortadas a la medida del arco, dos herrajes y su argolla. Cerradas tapan el hueco entero. */
export function porton(m, l, arco = ARCO, [claro, hondo, herraje] = ['#c9713a', '#b9622f', OSCURO]) {
  const { w: W, h: H } = arco, BISAGRA = bisagra(arco), n = 4, a = (BISAGRA[0] - 0.015) / n, alto = (x) => H - W + sqrt(max(0, (W - 0.03) ** 2 - x * x)) - 0.05;
  for (let i = 0; i < n; i++) {
    const x0 = i * a + 0.012, x1 = (i + 1) * a - 0.012, f = new T.Shape(), cae = (x) => alto(BISAGRA[0] - x);
    f.moveTo(-l * x0, 0.02);
    f.lineTo(-l * x1, 0.02);
    for (let j = 0; j <= 4; j++) { const x = mezcla(x1, x0, j / 4); f.lineTo(-l * x, cae(x)); }
    f.closePath();
    m.pon(new T.ExtrudeGeometry(f, { depth: 0.12, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 4 }), i % 2 ? claro : hondo, { z: -0.06 });
  }
  for (const y of [0.62, 2.05]) m.bloque(W - 0.3, 0.15, 0.2, herraje, { x: -l * (W / 2 - 0.12), y, r: 0.04 });
  m.pon(new T.TorusGeometry(0.12, 0.026, 7, 18), '#2b343c', { x: -l * (BISAGRA[0] - 0.24), y: 1.32, z: 0.12 }).esfera(0.05, '#2b343c', { x: -l * (BISAGRA[0] - 0.24), y: 1.45, z: 0.1, n: 8 });
}
/** (862) De qué se pinta lo fijo de su casa, si no es liso. En el mundo remendado, de tela. */
export const PANO = null;
/** Lo oscuro de la bodega: diez velos muy juntos en una sola malla, del fondo hacia afuera. Quien sale va apareciendo, y quien entra se apaga poco a poco. */
export function penumbra(arco = ARCO) {
  const P = [], I = [], n = 10;
  for (let i = 0; i < n; i++) { const g = arcada(arco.w + 0.04, arco.h), q = g.attributes.position, b = P.length / 3, z = mezcla(-0.4, 0.32, i / (n - 1)); for (let j = 0; j < q.count; j++) P.push(q.getX(j), q.getY(j), z); for (const x of g.index.array) I.push(b + x); }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  G.setIndex(I);
  const o = new T.Mesh(G, new T.MeshBasicMaterial({ color: '#0e1219', transparent: true, opacity: 0.185, depthWrite: false, fog: false }));
  o.renderOrder = 3;
  return o;
}

/** Un pescado de la laguna. */
export function pescado(m) {
  m.esfera(0.5, '#3fa7b5', { sx: 1.5, sy: 0.78, sz: 0.5, n: 18 }).esfera(0.46, '#f6e7bd', { y: -0.09, sx: 1.42, sy: 0.66, sz: 0.5, n: 16 });
  for (const l of [-1, 1]) m.esfera(0.075, '#23262b', { x: 0.5, y: 0.08, z: 0.2 * l, n: 8 });
  m.pon(new T.ConeGeometry(0.42, 0.62, 4), '#f0a23a', { x: -0.92, rz: -PI / 2, sz: 0.3 }).pon(new T.ConeGeometry(0.24, 0.42, 4), '#f0a23a', { y: 0.46, rz: 0.5, sz: 0.3 });
}

/** La salpicadura: una corona, las gotas que suben y caen y dos aros que se abren. `mueve(k)`, de 0 a 1; `r`, el ancho. Es una sola malla que se mueve, no una nueva en cada cuadro. */
export function salpicadura(r, material) {
  const m = new Modelo(), az = semilla(23), N = 26, GOTAS = 30, de = [];
  const suma = (f, clase) => { const n = m.partes.length; f(); for (const p of m.partes.slice(n)) de.push([p.attributes.position.count, clase, p.attributes.position.array.slice()]); };
  suma(() => m.pon(lamina(N * 3, 2, (u, v) => { const a = u * 2 * PI; return [sin(a), v * (0.62 + 0.38 * abs(sin(u * N * 1.5))) * (0.62 - 0.36 * cos(a)), cos(a)]; }), '#effdff'), { corona: true });
  for (let i = 0; i < GOTAS; i++) { const a = az() * 2 * PI, v = 0.5 + az(), g = (0.045 + az() * 0.07) * r * 0.62; suma(() => m.esfera(g, i % 3 ? '#ffffff' : '#bdf0f2', { n: 7, m: 5 }), { a, v }); }
  for (const [d, g] of [[0.85, 0.05], [1.35, 0.035]]) suma(() => m.pon(new T.TorusGeometry(1, g, 5, 44), '#ffffff', { rx: PI / 2 }), { aro: d });
  const g = m.geometria(), p = g.attributes.position, o = new T.Mesh(g, material);
  o.visible = false;
  o.frustumCulled = false;
  return {
    malla: o,
    mueve(k) {
      o.visible = k > 0 && k < 1;
      if (!o.visible) return;
      const sube = sin(PI * k), cae = 1 - paso(0.8, 1, k);
      let i = 0;
      for (const [n, q, A] of de) for (let j = 0; j < n; j++, i++) {
        const x = A[j * 3], y = A[j * 3 + 1], z = A[j * 3 + 2];
        if (q.corona) { const l = hypot(x, z) || 1, w = r * (0.8 + 0.4 * k + 0.26 * y * y); p.setXYZ(i, (x / l) * w, y * r * 1.5 * sube - 0.05, (z / l) * w); }
        else if (q.aro) { const w = r * (q.aro + k * 0.7) * cae; p.setXYZ(i, x * w, 0.02 + y * (1.4 - k) * cae, z * w); }
        else { const w = r * (0.6 + q.v * k * 1.4), h = r * (3.4 * q.v * k - 3.3 * k * k) + 0.1, v = h > 0 ? 1 : 0; p.setXYZ(i, sin(q.a) * w + x * v, max(h, -0.2) + y * v, cos(q.a) * w + z * v); }
      }
      p.needsUpdate = true;
    },
  };
}

/** Un terrón de nieve: redondo no, con bultos. `f`: lo achatado, de alto y de fondo. */
function terron(r, n, [ay, az] = [0.6, 0.9]) {
  const g = new T.SphereGeometry(r, 18, 12), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).divideScalar(r);
    const k = 1 + 0.13 * sin(v.x * 3.1 + n) * cos(v.z * 2.7 + n * 2) + 0.09 * sin(v.y * 5 + v.x * 4 + n * 3) + 0.06 * cos(v.z * 7.3 - v.x * 5 + n);
    p.setXYZ(i, v.x * r * k, v.y * r * k * (v.y < 0 ? ay * 0.5 : ay), v.z * r * k * az);
  }
  g.computeVertexNormals();
  return g;
}
/**
 * La nieve con la que salen del atajo, en medidas de oso (671): un montón echado a un lado de la cabeza, un pedazo sobre la oreja y migas en los hombros. `en`: de qué cuelga, la cabeza o el cuerpo; `p`: dónde, contado desde
 * ahí; `sale`: en qué momento de la sacudida se suelta, y `va`: hacia dónde cae.
 */
export const NIEVE = [
  { en: 2, p: [10, 44, -1], sale: 0.42, va: [62, 26, 14], hace: (m) => m.pon(terron(14.5, 1), '#f7fbff', { rz: -0.3 }).pon(terron(8.5, 4, [0.75, 0.8]), '#ffffff', { x: -5.5, y: 5.5, z: 6 }).pon(terron(7, 7, [0.8, 1]), '#eef5fc', { x: 7, y: 3.2, z: -7 }).pon(terron(3.6, 9, [0.8, 1]), '#ffffff', { x: -14, y: 3, z: 8 }).pon(terron(2.6, 3, [0.8, 1]), '#ffffff', { x: 9.5, y: -1.5, z: 13 }) },
  { en: 2, p: [-15, 43, -4], sale: 0.3, va: [-54, 20, 22], hace: (m) => m.pon(terron(6, 5, [0.7, 1]), '#f7fbff', { rz: 0.4 }).pon(terron(3, 2, [0.8, 1]), '#ffffff', { x: -5.5, y: -3, z: 5 }).pon(terron(2, 8, [0.8, 1]), '#ffffff', { x: 5, y: 1.5, z: 9 }) },
  { en: 1, p: [0, 0, 0], sale: 0.36, va: [16, 8, 40], hace: (m) => { for (const [x, y, z, r, n] of [[21, 33.5, 3, 4.6, 1], [26, 29.5, 0, 3.2, 2], [17, 32, 10, 2.4, 3], [-22, 33, 2, 3.6, 4], [-27, 28.5, 3, 2.4, 5], [-17.5, 32, 9, 2, 6]]) m.pon(terron(r, n, [0.7, 1]), n % 2 ? '#f7fbff' : '#ffffff', { x, y, z }); } },
];

// ── Para la noche (676) ──
/** La almohada, un poco hundida. */
export const almohada = (m, a = 0.95, f = 0.72) => m.pon(new T.SphereGeometry(1, 26, 14), '#fff6e2', { y: 0.27, sx: a, sy: 0.28, sz: f }).pon(new T.TorusGeometry(1, 0.045, 6, 34), '#d9573a', { y: 0.27, rx: PI / 2, sx: a, sy: f });
/** El libro de cuentos, abierto y en medidas de oso: sus dos pastas, las hojas y un dibujo. `mueve(k)` lo abre (1) o lo cierra (0). */
export function libroGrande() {
  const G = new T.Group(), lomo = new Modelo().bloque(2.6, 2.2, 31.4, '#6b2029', { y: -0.4, r: 0.8 });
  const lados = [-1, 1].map((l) => {
    const m = new Modelo(), x = 12 * l;
    m.bloque(24, 1.4, 31, '#8f2f3a', { x, r: 0.6 }).bloque(22.2, 2.8, 28.6, '#fff8e8', { x: x - 0.4 * l, y: 1.9, r: 0.8 });
    m.sin(() => {
      for (let i = 0; i < 6; i++) if (l > 0 || i > 3) m.caja(16 - (i % 3) * 2.4, 0.2, 1.1, '#9a8a78', { x: x - 0.4 * l, y: 3.35, z: -9.6 + i * 4 });
      // El dibujo: su montaña, con el sol.
      if (l < 0) m.caja(17, 0.2, 12, '#a9dcea', { x: x + 0.4, y: 3.35, z: -5.6 }).pon(new T.ShapeGeometry(new T.Shape([[-7.5, 0], [-1, 8.4], [1.4, 6.4], [7.5, 0]].map((q) => new T.Vector2(...q)))), '#7f94a6', { x: x + 0.4, y: 3.5, z: -0.6, rx: -PI / 2 }).pon(new T.ShapeGeometry(new T.Shape([[-3, 5.8], [-1, 8.4], [1.4, 6.4], [2.8, 4.9], [0.6, 5.4], [-0.9, 4.6]].map((q) => new T.Vector2(...q)))), '#ffffff', { x: x + 0.4, y: 3.54, z: -0.6, rx: -PI / 2 }).cil(1.5, 1.5, 0.1, '#ffc53a', { x: x + 6, y: 3.5, z: -9, n: 14 });
    });
    // La pasta: un marco dorado y, en la de adelante, la montaña con su sol.
    m.sin(() => {
      for (const [w, f, dx, dz] of [[19, 0.7, 0, -13], [19, 0.7, 0, 13], [0.7, 26.7, -9.2, 0], [0.7, 26.7, 9.2, 0]]) m.caja(w, 0.3, f, '#e8b445', { x: x + dx, y: -0.72, z: dz });
      if (l < 0) m.en({ x, y: -0.86, rx: PI / 2 }, () => m.pon(new T.ShapeGeometry(new T.Shape([[-7, -6], [-1.4, 4.6], [0.8, 1.8], [2.2, 3.4], [7, -6]].map((q) => new T.Vector2(...q)))), '#e8b445').pon(new T.CircleGeometry(1.7, 16), '#e8b445', { x: 4.4, y: 6.6 }));
    });
    const o = new T.Group();
    o.add(arma(m));
    G.add(o);
    return o;
  });
  G.add(arma(lomo));
  return { grupo: G, mueve(k) { lados.forEach((o, i) => { o.rotation.z = (i ? 1 : -1) * mezcla(1.5, 0.14, k); }); } };
}
/** Las rayas de la cobija, y sus tres maneras de estar: doblada sobre la almohada (0), extendida en el aire detrás de él (1) y encima del chiquitín (2). `mueve(k)`, de 0 a 2. Es una sola malla que se mueve. */
const RAYAS = ['#2f7f8c', '#f3dcb4', '#c2453a', '#f3dcb4', '#f0a23a', '#f3dcb4', '#7a4a6a', '#f3dcb4', '#2f7f8c'];
/** (765) Las del más chico y la de Puppy, que van en la misma malla: de día están enrolladas dentro de su cojín; salen, ruedan hasta las patitas y se desenrollan hacia arriba. `pies`, dónde empieza, y `da`, hacia dónde sube, en radianes. */
const LARGAS = 35, ANCHAS = 20, PLIEGUES = (LARGAS + 1) * (ANCHAS + 1);
function cobijita({ cojin: [cx, cy, cz], pies: [px, py, pz], da, largo, alto, ancho, bajo = 0.1, colores }, n0, P, C, I) {
  const c = new T.Color(), s = sin(da), o = Math.cos(da), pon = (i, x, y, z) => { for (const k of [i, i + PLIEGUES]) { P[(n0 + k) * 3] = x; P[(n0 + k) * 3 + 1] = y; P[(n0 + k) * 3 + 2] = z; } };
  for (let i = 0; i <= LARGAS; i++) for (let j = 0; j <= ANCHAS; j++) {
    const k = n0 + i * (ANCHAS + 1) + j, b = k + ANCHAS + 1, m = PLIEGUES;
    c.set(i > LARGAS - 2 ? '#fff6e2' : colores[Math.floor(i / 5) % colores.length]).toArray(C, k * 3); c.toArray(C, (m + k) * 3);
    if (i < LARGAS && j < ANCHAS) I.push(k, b, k + 1, k + 1, b, b + 1, m + k, m + k + 1, m + b, m + k + 1, m + b + 1, m + b);
  }
  return (k) => {
    const sale = paso(0, 1, k), sube = paso(1, 2, k);
    for (let i = 0; i <= LARGAS; i++) for (let j = 0; j <= ANCHAS; j++) {
      const u = i / LARGAS, v = (j / ANCHAS - 0.5) * 2, w = min(u, sube), r = 0.13 * paso(0, 0.12, u - w), g = (u - w) * largo * 6, h = mezcla(bajo, 1, paso(0, 0.42, w)), a = min(1, abs(v) / 0.72);
      // `x`, a lo ancho; `y`, hacia arriba; `d`, desde los pies: lo que ya se echó sigue el bulto, y lo que falta va en rollo por delante.
      const x = v * ancho * mezcla(0.82, 1, h), y = 0.04 + (1 - a ** 3) ** 0.6 * alto * h + r * (1 - Math.cos(g)) + 0.02 * sin(u * 19 + v * 5) * a, d = w * largo + r * sin(g);
      const X = px + s * d + o * x, Y = py + y, Z = pz + o * d - s * x;
      pon(i * (ANCHAS + 1) + j, mezcla(cx + (X - px) * 0.3, X, sale), mezcla(cy, Y, sale) + 0.35 * sin(PI * sale), mezcla(cz + (Z - pz) * 0.3, Z, sale));
    }
  };
}
/** @param {T.Material} material @param {{ doblada: number[], echada: number[], largo: number, alto: number, ancho: number, chicas?: any[] }} op dónde queda, [x, y, z], y lo que tapa: de los pies al pecho, hasta qué altura y a cuánto de cada lado */
export function cobija(material, { doblada, echada: [ex, ey, ez], largo, alto, ancho, chicas = [] }) {
  const A = 36, B = 40, n = (A + 1) * (B + 1), nn = 2 * (n + chicas.length * PLIEGUES), P = new Float32Array(nn * 3), C = new Float32Array(nn * 3), I = [], c = new T.Color();
  // Doblada: siete capas, una encima de otra.
  const plegada = (u, v) => { const K = 7, w = v * K, i = min(K - 1, Math.floor(w)), f = w - i, lado = i % 2 ? 1 - f : f, vira = 1 - (2 * abs(f - 0.5)) ** 6; return [doblada[0] + (u - 0.5) * 1.5, doblada[1] + 0.05 + i * 0.075 + 0.075 * f * (1 - vira), doblada[2] + (lado - 0.5) * 0.95 * (1 + 0.02 * i)]; };
  // Encima: sigue el bulto del cuerpo, cae a los lados hasta el suelo y por las patitas se cierra.
  const tapa = (u, v) => {
    const q = 1 - u, k = mezcla(1, 0.92, paso(0.2, 0.8, q)) * sqrt(max(0, 1 - max(0, (min(0.985, q) - 0.82) / 0.18) ** 2.6)), a = (v - 0.5) * 4.1, w = tope(a, -1.5, 1.5), b = min(1, abs(a) / 1.5), y = max(0.035, (1 - abs(sin(w)) ** 3.2) ** 0.55 * alto * k), z = sign(a) * abs(sin(w)) ** 0.9 * ancho * mezcla(0.9, 1, k) + sign(a) * max(0, abs(a) - 1.5) * 0.7;
    return [ex + (u - 0.5) * largo, ey + y + 0.03 * sin(q * 21 + v * 9) * b, ez + z + 0.06 * b * sin(q * 17)];
  };
  // En el aire: colgando de su orilla de arriba, que es la que le cae por delante.
  const colgada = (u, v) => [ex + 0.35 + (u - 0.5) * largo, ey + 0.35 + 3 * v, ez - 1.65 + 0.16 * sin(u * 11 + v * 2) * (0.4 + v) - 0.35 * v];
  const D = [], E = [], F = [];
  for (let i = 0; i <= A; i++) for (let j = 0; j <= B; j++) {
    const u = i / A, v = j / B, k = i * (B + 1) + j;
    D.push(plegada(u, v)); E.push(tapa(u, v)); F.push(colgada(u, v));
    c.set(i === A ? '#fff6e2' : RAYAS[min(RAYAS.length - 1, Math.floor(u * RAYAS.length))]).toArray(C, k * 3); c.toArray(C, (n + k) * 3);
    if (i < A && j < B) { const b = k + B + 1; I.push(k, k + 1, b, k + 1, b + 1, b, n + k, n + b, n + k + 1, n + k + 1, n + b, n + b + 1); }
  }
  const saca = chicas.map((q, i) => cobijita(q, 2 * (n + i * PLIEGUES), P, C, I)), g = new T.BufferGeometry(), p = new T.BufferAttribute(P, 3);
  for (const f of saca) f(0);
  g.setAttribute('position', p); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(I);
  g.addGroup(0, Infinity, 0); // cambia mientras se dobla: nadie la junta con otras
  const o = new T.Mesh(g, material);
  o.castShadow = o.receiveShadow = true;
  o.frustumCulled = false;
  let va = -1, va2 = 0;
  return {
    malla: o,
    /** `k2`: las de los dos de abajo, de 0 (dentro de su cojín) a 2 (tapados). */
    mueve(k, k2 = 0) {
      if (abs(k - va) < 1e-4 && abs(k2 - va2) < 1e-4) return;
      if (k2 !== va2) for (const f of saca) f(k2);
      va = k; va2 = k2;
      const echa = k > 1, e = paso(0, 1, echa ? k - 1 : k);
      for (let i = 0; i < n; i++) {
        const v = (i % (B + 1)) / B, a = echa ? F[i] : D[i], b = echa ? E[i] : F[i];
        // Al extenderla, primero sube y luego se abre; al echársela, la orilla de adelante le pasa por encima.
        const w = echa ? e : tope(e * 1.35 - 0.35 * v), y = mezcla(a[1], b[1], w) + (echa ? 1.7 * v * sin(PI * e) : 0.7 * sin(PI * w));
        P[i * 3] = P[(n + i) * 3] = mezcla(a[0], b[0], w); P[i * 3 + 1] = P[(n + i) * 3 + 1] = y; P[i * 3 + 2] = P[(n + i) * 3 + 2] = mezcla(a[2], b[2], w);
      }
      p.needsUpdate = true;
      g.computeVertexNormals();
    },
  };
}

/** El paraguas grande de los días de lluvia: el palo sale de la nieve, y arriba se abre. `mueve(k)`, de 0 (guardado) a 1 (abierto). `r`, lo que tapa; `h`, a qué altura queda la orilla. */
export function paraguas(r = 4.4, h = 6.7) {
  const G = new T.Group(), N = 10, sube = 1.75, palo = arma(new Modelo().cil(0.1, 0.12, h + sube, '#e9d9bd', { y: (h + sube) / 2, n: 10 }).esfera(0.24, '#ffe0a0', { y: h + sube + 0.2, n: 12 })), m = new Modelo();
  // Diez gajos con su comba, contados desde la punta; la orilla hace ondas.
  const gajo = (i) => lamina(5, 6, (u, v) => { const a = ((i + u) / N) * 2 * PI, q = v * r * (1 - 0.055 * (1 - (2 * abs(u - 0.5)) ** 2) * v), y = -sube * (0.35 * v + 0.65 * v * v) - 0.16 * v * v * (1 - (2 * abs(u - 0.5)) ** 2); return [sin(a) * q, y, cos(a) * q]; });
  for (let i = 0; i < N; i++) m.pon(gajo(i), i % 2 ? '#fff4dc' : '#d9573a');
  const tela = arma(m);
  tela.position.y = h + sube;
  G.add(palo, tela);
  return { grupo: G, mueve(k) { const p = paso(0, 0.5, k), a = paso(0.45, 1, k); G.visible = k > 0.01; palo.scale.y = max(0.01, p); tela.position.y = (h + sube) * p; tela.scale.set(mezcla(0.08, 1, a) * p, mezcla(2, 1, a) * max(0.01, p), mezcla(0.08, 1, a) * p); } };
}
