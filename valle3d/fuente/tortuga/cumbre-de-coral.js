// Los 10 millones y la cumbre: el gran abanico de mar que corona el arrecife, la baranda de conchas con luz, la banca, y la repisa en dos gradas donde caben los cuatro hermanos y Puppy.
import * as T from 'three';
import { MAR, manta, valva } from './piezas-mar.js';
import { hecho, mezcla, paso, semilla, tope } from './util.js';

const { PI, sin, cos, abs, max, min, round } = Math, ARO = PI * 2, C0 = new T.Color(), C1 = new T.Color(), mez = (a, b, t) => `#${C0.set(a).lerp(C1.set(b), tope(t)).getHexString()}`;
export const ABANICO = { tronco: '#4b2f96', rama: '#7b4fd6', punta: '#c79bff', polipo: '#fff3e0', tela: '#8a4fd0', orilla: '#f3b6f0', luz: ['#ffe08e', '#9ff5e2', '#ffc0dc'] };
/**
 * El abanico: una gorgonia de verdad, no una reja. Crece por anillos: cada nudo nace del más cercano del anillo de adentro, y algunos vecinos se cosen entre sí. `R`, su alto; `A`, cuánto abre a cada lado.
 * Cerrado es un abanico chico, a media altura; al llegar se abre como abanico y se enciende del pie a las puntas.
 */
export const granAbanico = hecho('coral', function granAbanico(m, a, h, { c = 2, R = 15, A = 1.27, ancho = 1.13, K = ABANICO, dia = 0.12 } = {}) {
  const az = semilla(2121), anillos = [[0.2, 5], [0.36, 9], [0.52, 15], [0.68, 21], [0.8, 27], [0.915, 27]], N = [[{ r: 0.03, f: 0 }]];
  anillos.forEach(([r, n], k) => N.push(Array.from({ length: n }, (_, i) => { const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, fin = k === 5; return { r: r * (1 + (az() - 0.5) * 0.05) * (1 - 0.1 * abs(u) ** 3) * (fin ? 1 + 0.075 * cos(i * 2.1) : 1), f: (u + (fin ? 0 : (az() - 0.5) * 0.6) / n) * A * mezcla(0.8, 1, min(1, r * 1.12)) }; })));
  const P = ({ r, f }, z = 0) => [sin(f) * r * R * ancho, cos(f) * r * R, 0.14 * sin(f * 7 + r * 9) + z], g = [0.8, 0.5, 0.36, 0.26, 0.2, 0.16, 0.13];
  const art = (r, luz = 0.2) => ({ c, sinSombra: true, en: [0, 0, 0], ang: 99, s: 0.5, t: [0.04, 0.72], luz, l: [0.42 + r * 0.38, 0.56 + r * 0.42] });
  // La tela: once hojas de coral, lisas y con su orilla en ondas, que se montan un poco una sobre otra. Dan el cuerpo que se ve desde la plaza; las ramas van por encima, como nervios, y sobresalen.
  const HJ = 11; for (let q = 0; q < HJ; q++) { const f0 = ((q + 0.5) / HJ) * 2 * A - A, w = (A / HJ) * 1.16, z = q % 2 ? -0.2 : -0.42, hoja = (i, j, d) => { const u = (j / 8) * 2 - 1, v = i / 9, r = 0.05 + 0.75 * v * (1 - 0.13 * u * u) * (1 + 0.025 * sin(u * 9 + q)) * (1 - 0.05 * abs(f0) ** 2), f = f0 * mezcla(0.86, 1, v) + u * w * (0.55 + 0.45 * v), [x, y] = P({ r, f }); return [x, y, z + 0.5 * v * (1 - u * u) * 0.5 + 0.12 * sin(v * 9 + u * 3) - d, v > 0.95 ? K.orilla : mez(mez(K.tronco, K.tela, v * 1.25), K.orilla, abs(u) > 0.9 ? 0.35 : paso(0.8, 1, v) * 0.4)]; };
    a.con(art(0.45, 0.35), () => { a.pon(...manta(9, 8, (i, j) => hoja(i, j, 0), true)); a.pon(...manta(9, 8, (i, j) => hoja(i, j, 0.1))); }); }
  // Los nudos y sus ramas, con un codo suave; el color aclara hacia la punta.
  for (let k = 1; k < N.length; k++) for (const [i, q] of N[k].entries()) {
    const de = N[k - 1].reduce((b, p) => (abs(p.f * (k > 1 ? 1 : 0) - q.f) < abs(b.f * (k > 1 ? 1 : 0) - q.f) ? p : b)), p = P(de), e = P(q), medio = P({ r: mezcla(de.r, q.r, 0.5), f: mezcla(de.f, q.f, k < 3 ? 0.5 : 0.7) }), t0 = mez('#a071ee', '#e2c8ff', (k - 1) / 5), T0 = k < 2 ? K.rama : t0;
    a.con(art(q.r), () => a.tubo([p, medio, e], (u) => mezcla(g[k - 1], g[k], u), T0, { n: k < 3 ? 7 : 5, tramos: k < 4 ? 4 : 3, tapas: false }));
    // Lo que se cose con el vecino.
    const v = N[k][i + 1]; if (v && k > 1 && k < 6 && (k === 5 || az() < 0.6)) a.con(art(q.r), () => a.tubo([e, P({ r: mezcla(q.r, v.r, 0.5) - 0.012, f: (q.f + v.f) / 2 }), P(v)], g[k] * 0.72, t0, { n: 4, tramos: 2, tapas: false }));
    // Los pólipos: en cada nudo de afuera uno chico; en las puntas, la perla de luz.
    if (k === 6) a.con(art(q.r, 1), () => a.esfera(0.36 + 0.12 * (i % 2 ? 0 : 1), K.luz[Math.floor(i / 3) % 3 === 0 && i % 3 === 0 ? 0 : i % 3 === 0 ? (i / 3) % 3 : (i % 3)], { x: e[0] * 1.012, y: e[1] * 1.012, z: e[2], n: 10 })); else if (k > 2) a.con(art(q.r, 0.8), () => a.esfera(g[k] * 1.35, K.polipo, { x: e[0], y: e[1], z: e[2], n: 5, m: 4 }));
  }
  // El pie: la piedra que lo agarra, con sus raíces y dos vecinos.
  m.pon(new T.IcosahedronGeometry(1, 2), ['#c9566a', '#f09a86'], { y: -0.7, sx: 2.5, sy: 1.7, sz: 1.6 }); for (let i = 0; i < 7; i++) { const f = (i / 7) * ARO + 0.3; m.tubo([[0, 0.7, 0], [cos(f) * 0.9, 0.35, sin(f) * 0.7], [cos(f) * 2, -0.75, sin(f) * 1.35]], (u) => mezcla(0.5, 0.16, u), K.tronco, { n: 6, tramos: 5 }); }
  const w = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(a.m).toArray(); h.push([...w(0, R * 0.42, 0.4), R * 1.25, c, 0.5, '#7a5cff', 0], [...w(0, R * 0.2, 0.6), R * 0.62, c, 0.42, '#ffb46a', dia * 0.4]);
  N[6].forEach((e, i) => { if (i % 3 === 0) { const q = P(e); h.push([...w(q[0] * 1.012, q[1] * 1.012, q[2] + 0.2), 2.3, c, 0.78, K.luz[i % 3 === 0 ? (i / 3) % 3 : 0], dia]); } });
});
/** Una lámpara de concha para la orilla de la cumbre: un abanico chico de pie y su bolita de luz delante. */
export const lamparaDeConcha = hecho('concha', function lamparaDeConcha(m, a, h, { c = 2, l = [0.2, 0.4], C = [MAR.poza, MAR.cal, MAR.cal, '#ffe9d6'] } = {}) {
  m.cil(0.2, 0.27, 0.26, '#f7d9c4', { y: 0.1, n: 9 }); m.en({ y: 0.2, z: -0.12, rx: -0.2 }, () => valva(m, { alto: 0.78, rayos: 7, n: 2, filas: 4, orejas: false, C })); a.con({ c, luz: 1, t: [0, 0.01], l }, () => a.esfera(0.17, '#ffe08e', { y: 0.46, z: 0.16, n: 9 }));
  h.push([...new T.Vector3(0, 0.46, 0.3).applyMatrix4(a.m).toArray(), 1.5, c, l[0], '#ffb95e', 0]);
});
/** La banca: una valva acostada sobre dos pies de coral. Sin respaldo, para que se vea quién se sienta. */
export const bancaDeConcha = hecho('concha', function bancaDeConcha(m) { m.pon(...manta(4, 22, (i, j) => { const f = (j / 22) * ARO, k = [0.01, 0.7, 0.96, 1, 0.9][i]; return [sin(f) * 1.45 * k, [0.66, 0.68, 0.72, 0.6, 0.5][i], cos(f) * 0.56 * k * (1 + 0.04 * cos(f * 9)), i > 1 && j % 2 ? '#7fd6cf' : MAR.cal]; })); for (const x of [-0.85, 0.85]) m.torno([[0.3, 0], [0.2, 0.2], [0.24, 0.42], [0.4, 0.56]], MAR.coral, { x, n: 10 }); });
/**
 * El descanso de las gradas donde se para «Tú»: una terraza de piedra de arena que ensancha la escalera hacia el valle, con su losa a nivel y el muro que baja derecho hasta la ladera, siguiéndola. En el origen de `q` ({ x, y, z, ry }), el centro de la ficha
 * (mide 4 m) a la altura del piso; local, +x es cuesta abajo y +z hacia afuera. `a`, medio largo; `z0` y `z1`, hasta dónde llega a cada lado; `suelo(x, z)`, la ladera en el mundo; `gradas`, [cuántas, alto, huella, ancho] con que la escalera de abajo llega a la losa.
 */
export function descanso(m, q, suelo, { a = 2.3, z0 = -1.5, z1 = 2.7, gradas = null } = {}) {
  const k = cos(q.ry), s = sin(q.ry), S = (x, z) => suelo(q.x + x * k + z * s, q.z - x * s + z * k) - q.y, zm = (z0 + z1) / 2, b = (z1 - z0) / 2, n = 32, az = semilla(round(abs(q.x) * 10));
  // La losa vuela un poquito sobre el muro; el muro va en hiladas parejas y se mete en el suelo punto por punto: no cuelga de nada.
  const borde = (j) => { const f = (j / n) * ARO, u = sin(f), w = cos(f), e = 5, r = (abs(u) ** e + abs(w) ** e) ** (-1 / e); return [u * r, w * r]; }, F = [[0.01, 0, '#f6e2b8'], [0.93, 0, '#f6e2b8'], [1.0, -0.05, '#fff0d2'], [1.0, -0.36, '#f3d9a8'], [0.94, -0.4, '#c9a56c']], H = 14, C = ['#ecd09b', '#e0bf88', '#f0d8a8'];
  m.en(q, () => {
    m.pon(...manta(F.length + H - 1, n, (i, j) => { const [u, w] = borde(j % n), h = i - F.length, [r, y, c] = F[i] ?? [0.945 + 0.012 * h + (h % 2 ? 0.02 : 0), -0.44 - 0.62 * h, C[h % 3]], x = u * a * r, z = zm + w * b * r; return [x, i < 4 ? y : max(y, S(x, z) - 0.45), z, i < F.length ? c : mez(c, '#c79c66', ((j * 7 + h * 5) % 11) / 26)]; }));
    // Unas piedras salidas en la cara de afuera, y la orilla de piedritas del camino.
    for (let i = 0; i < 9; i++) { const x = -a * 0.62 + (i % 3) * a * 0.56 + (Math.floor(i / 3) % 2) * 0.35, y = -0.92 - Math.floor(i / 3) * 1.1; if (y > S(x, z1) + 0.4) m.esfera(1, ['#e3c48e', '#d9b57c', '#f0d8a8'][(i * 2) % 3], { x: x + 0.3 * sin(i * 2.3), y: y + 0.16 * sin(i * 4.1), z: z1 - 0.13 + 0.035 * Math.floor(i / 3), sx: 0.4 + az() * 0.1, sy: 0.23, sz: 0.13, n: 7, m: 5 }); }
    for (let i = 0; i < 6; i++) { const x = -a * 0.5 + i * a * 0.27 + az() * 0.1; m.pon(new T.IcosahedronGeometry(1, 0), ['#fff4e4', '#ffd3bd', '#f7e6cc'][i % 3], { x, y: 0.05, z: z1 - 0.2, sx: 0.2 + az() * 0.1, sy: 0.12, sz: 0.15, ry: az() * 3 }); }
    // Al pie, cantos medio enterrados de tamaños distintos: el muro nace de ellos y no de un corte en la arena.
    for (let j = 0; j < n; j++) { const [u, w] = borde(j), x = u * a * 1.0, z = zm + w * b * 1.0, y = S(x, z); if (y > -0.75 || y < -8.4) continue; const g = 0.26 + az() * 0.3; m.esfera(1, ['#ecd6ae', '#f7e6cc', '#d9b98a', '#ffd3bd'][(j * 7) % 4], { x: x + u * 0.12, y: y + g * 0.1, z: z + w * 0.12, sx: g * (1 + az() * 0.5), sy: g * (0.62 + az() * 0.25), sz: g * (0.9 + az() * 0.3), ry: az() * 3, rz: (az() - 0.5) * 0.5, n: 8, m: 5 }); }
    if (gradas) { const [N, alto, huella, W] = gradas; for (let i = 1; i <= N; i++) { const x = a - 0.05 + (i - 0.5) * huella, y = -alto * i, p = min(S(x, -0.5), S(x, 0.5), y - 0.5) - 0.2; m.caja(huella + 0.06, y - p, W, i % 2 ? '#fbe3bf' : '#efcf9f', { x, y: (y + p) / 2, z: 0.02 * (i % 2) }); } }
  });
}
/** Una mesa de coral: crece en vuelo desde su pie, con el borde en ondas y los anillos de cada año. `y`, su piso; `alto`, cuánto baja hasta el pie, y `pie`, hacia dónde se corre. */
const mesa = hecho('estrella', function mesa(m, { x, y, z, rx, rz, alto, C, tapa, s, pie = -1.2 }) {
  const n = 88, borde = Array.from({ length: n }, (_, j) => { const f = (j / n) * ARO, a = sin(f), q = cos(f), e = 4.2, k = (abs(a) ** e + abs(q) ** e) ** (-1 / e), o = 1 + 0.012 * sin(f * 11 + s) + 0.01 * sin(f * 5 - s); return [a * k * rx * o, q * k * rz * o]; });
  const F = [[0.01, 0, tapa[0]], [0.62, 0, tapa[0]], [0.66, 0, tapa[1]], [0.86, 0, tapa[0]], [0.9, 0, tapa[1]], [0.965, -0.01, tapa[0]], [1.01, -0.1, '#fff1dc'], [1.025, -0.26, '#fff1dc'], [0.99, -0.46, C[0]], [0.84, -alto * 0.3, C[0]], [0.66, -alto * 0.56, C[1]], [0.52, -alto * 0.8, C[1]], [0.43, -alto, C[1]], [0.27, -alto * 1.16, C[1]], [0.01, -alto * 1.26, C[1]]];
  // Por debajo, los nervios: uno sí y uno no, más hondo; hacia el pie se borran. Acaba en una punta redonda que se mete en el arrecife.
  m.pon(...manta(F.length - 1, n, (i, j) => { const [k, dy, c] = F[i], [a, b] = borde[j % n], u = max(0, i - 8) / 4, h = 0.5 - 0.5 * cos((j / 4) * ARO), q = k * (i > 8 ? 1 - 0.075 * h * (1 - min(1, u * 1.35)) : 1); return [x + a * q, y + dy, z + b * q + pie * u, i > 7 ? mez(mez(c, C[1], 0.62 * h), '#3a1540', 0.1 + 0.3 * min(1, u * 0.8)) : c]; }));
});
/**
 * La repisa de los cuatro hermanos y Puppy: dos mesas de coral pegadas al pico de la izquierda. En la de arriba, su manta y su trampilla; en la de abajo, medio cuerpo más baja, los cojines del más chico y de Puppy. Las medidas son las de tres-lugares.js: `piso`, a qué altura
 * va la de arriba; `T`, la de abajo (`TABLADO`); `E`, sus gradas hasta el camino (`ESCALERA`).
 */
export const repisaDeCinco = hecho('estrella', function repisaDeCinco(m, a, h, { c = 2, piso, T: { x, z, baja, ancho: W, fondo: F, grada, lugar }, E }) {
  const en = (q, f) => m.en(q, () => a.en(q, f)), y1 = piso - baja;
  mesa(m, { x: x - 0.45, y: piso, z: z - 4.66, rx: 6.95, rz: 4.7, alto: 6.4, C: ['#ff8f7a', '#c9566a'], tapa: ['#ffd9c4', '#ffc4ab'], s: 5, pie: 0.4 });
  mesa(m, { x, y: y1, z: z + F / 2 - 0.2, rx: W / 2 + 0.3, rz: F / 2 + 0.38, alto: 4.6, C: ['#a77be0', '#6d4bb0'], tapa: ['#e6d5fb', '#d3bdf5'], s: 9, pie: -1.9 });
  // Dos gradas de piedra de coral entre una y otra, y un cojín de esponja para cada uno.
  for (let i = 1; i < 3; i++) m.bloque(1.7, (baja * i) / 3, 0.44, i % 2 ? '#fff1dc' : '#ffd9c4', { x: x + grada, y: y1 + (baja * i) / 6, z: z + (2.5 - i) * 0.44 - 0.2, r: 0.07 });
  for (const [q, C] of [['peque', ['#2fb3bb', '#8fe3dc']], ['peluche', ['#f0a92e', '#ffe9a8']]]) m.torno([[0, -0.02], [0.94, 0], [1.02, 0.08], [0.9, 0.19], [0, 0.23]], C, { x: x + lugar[q], y: y1, z: z + F - 0.72, sz: 0.76, n: 22 });
  // Las lámparas, en las esquinas, donde no le tapan la cara a nadie.
  for (const [qx, qy, qz, l] of [[x - 6.6, piso, z - 1.1, 0.12], [x - W / 2 + 0.1, y1, z + F - 0.25, 0.16], [x + W / 2 - 0.1, y1, z + F - 0.25, 0.2]]) en({ x: qx, y: qy, z: qz, ry: qx < x ? 0.4 : -0.4 }, () => lamparaDeConcha(m, a, h, { c, l: [l, l + 0.2] }));
  // Las gradas al camino: una concha por escalón, sobre una rama de coral que las carga.
  const { c: K, L, plano, huella, n } = E, en1 = (d) => { const u = tope(d / L), p = K.getPointAt(u), t = K.getTangentAt(u); return [p.x, p.z, Math.atan2(t.x, t.z)]; };
  for (let i = 0; i <= n; i++) {
    const d0 = i ? plano[0] + (i - 0.24) * huella : 0.1, d1 = i < n ? plano[0] + (i + 0.76) * huella : L + 0.1, [gx, gz, ry] = en1((d0 + d1) / 2), gy = E.piso(min(L, (i ? plano[0] + (i + 0.3) * huella : 0.3)));
    m.en({ x: gx, y: gy, z: gz, ry }, () => { m.bloque(2.1, 0.22, d1 - d0 + 0.14, i % 2 ? '#fff1dc' : '#ffd9c4', { y: -0.11, r: 0.09 }).bloque(1.7, 0.3, d1 - d0, '#e58c86', { y: -0.34, r: 0.1 }); });
  }
  for (const l of [-0.62, 0.62]) m.tubo(Array.from({ length: 7 }, (_, i) => { const d = mezcla(-0.6, L + 0.2, i / 6), [gx, gz, ry] = en1(tope(d, 0, L)); return [gx + cos(ry) * l, E.piso(tope(d, 0, L)) - 0.72 - 0.5 * sin((PI * i) / 6), gz - sin(ry) * l]; }), 0.24, ['#c9566a', '#ff8f7a'], { n: 7, tramos: 14 });
  // El mecate, por el lado de la peña: de cara al valle no les tapa nada.
  const palos = [0.12, 0.4, 0.68, 0.96].map((u) => { const [gx, gz, ry] = en1(u * L); return [gx + cos(ry) * 1.02, E.piso(u * L), gz - sin(ry) * 1.02]; });
  for (const [px, py, pz] of palos) m.cil(0.08, 0.11, 1.15, '#fff1dc', { x: px, y: py + 0.5, z: pz, n: 7 }).esfera(0.14, '#f0604f', { x: px, y: py + 1.1, z: pz, n: 8 });
  for (let i = 1; i < palos.length; i++) { const [p, q] = [palos[i - 1], palos[i]]; m.tubo([0, 0.5, 1].map((u) => [mezcla(p[0], q[0], u), mezcla(p[1], q[1], u) + 0.92 - 0.24 * sin(PI * u), mezcla(p[2], q[2], u)]), 0.045, MAR.soga, { n: 5, tramos: 6, tapas: false }); }
});
