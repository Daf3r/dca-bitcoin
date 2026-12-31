// Las casas de la playa: tres siluetas (muro de cal con techo de concha, rancho de palma con corredor, torre de caracol de tornillo) y el horno de erizo de la panadería.
// Cada una se pone en m (lo quieto) y v (los vidrios), con su frente en z = d / 2, y devuelve su contrato: `puerta` [x, y, z], `alero` [punta, punta] y `de`, desde qué pieza van las siete de la puerta.
import * as T from 'three';
import { MAR, manta, palmaDosAguas, tronco, valva } from './piezas-mar.js';
import { apuntaVentana, brillo } from './camino.js';
import { mate } from './materiales.js';
import { hecho, mezcla, mezclaColor as entre, Modelo, paso, semilla } from './util.js';

const { PI, sin, cos, abs, max, min, hypot, floor } = Math, ARO = PI * 2;
export const VIDRIO = '#3a7480';
export const sombra = (c, k = 0.8) => `#${new T.Color(c).multiplyScalar(k).getHexString()}`;
export const los2 = (m, v, q, f) => m.en(q, () => v.en(q, f));
/** Un punto de la planta: cuadrada de esquinas muy redondas. `e` 2, un óvalo; `e` 8, casi una caja. a = 0 es el frente. */
export const planta = (a, w, d, e = 3.4) => { const s = sin(a), c = cos(a), k = (abs(s) ** e + abs(c) ** e) ** (-1 / e); return [(s * k * w) / 2, (c * k * d) / 2]; };
/** Una vuelta entera por filas de abajo arriba: `f(a, i)` da [x, y, z, color]. */
export function ronda(m, filas, n, f) {
  const [g, c] = manta(filas, n, (i, j) => f((j / n) * ARO, i), true), N = g.attributes.normal, a = new T.Vector3(), b = new T.Vector3();
  // La primera columna y la última son la misma: con la misma normal, no se ve la costura.
  for (let i = 0; i <= filas; i++) { const p = i * (n + 1), q = p + n; a.fromBufferAttribute(N, p).add(b.fromBufferAttribute(N, q)).normalize(); N.setXYZ(p, a.x, a.y, a.z); N.setXYZ(q, a.x, a.y, a.z); }
  return m.pon(g, c);
}
/** Muro de cal: `perfil` [[cuánto abre, alto], …] de abajo arriba. */
export const muro = hecho('salitre', function muro(m, w, d, h, color, { e = 3.4, n = 28, panza = 0.03, pie = 0.9 } = {}) {
  const P = [[1.01, -0.5], [1.01 + panza, 0.04 * h], [1 + panza, 0.3 * h], [1, 0.66 * h], [0.985, h]];
  ronda(m, 4, n, (a, i) => { const [x, z] = planta(a, w * P[i][0], d * P[i][0], e); return [x, P[i][1], z, i < 2 ? sombra(color, pie) : color]; });
});
/** Zócalo de piedra de coral: piedras redondas, desparejas, sobre un ruedo más oscuro. `frente`: solo las que se ven. */
export const zocalo = hecho('estrella', function zocalo(m, w, d, alto, { e = 3.4, sem = 1, C = ['#e9cfae', '#f3dcc0', '#e2b9a0'], n = 22, bulto = true, libre } = {}) {
  const az = semilla(sem * 19 + 4); ronda(m, 2, n, (a, i) => { let k = [0.1, 0.12, 0.0][i], [x, z] = planta(a, w * 1.03 + k * 2, d * 1.03 + k * 2, e); if (libre !== undefined && z > 0 && abs(x - libre) < 0.8) { k = -0.16; z = planta(a, w * 1.03 + k * 2, d * 1.03 + k * 2, e)[1]; } return [x, [-1.5, alto * 0.9, alto][i], z, i === 2 ? C[1] : sombra(C[0], 0.72)]; }); // delante de la puerta se mete: si no, le tapaba el pie
  if (!bulto) return; const L = (w + d) * 1.72, N = Math.round(L / 0.62);
  for (let i = 0; i < N; i++) { const a = ((i + az() * 0.3) / N) * ARO, [x, z] = planta(a, w * 1.03 + 0.2, d * 1.03 + 0.2, e); if (z < -d * 0.3 || (libre !== undefined && z > 0 && abs(x - libre) < 0.95)) continue; m.esfera(1, C[Math.floor(az() * 3)], { x, y: alto * (0.3 + (i % 2) * 0.3), z, ry: Math.atan2(x / w, z / d), sx: 0.3 + az() * 0.09, sy: alto * (0.3 + az() * 0.08), sz: 0.13, n: 7, m: 5 }); }
});
/** La puerta: marco de concha en arco, hoja de madera, tres juntas, tirador y umbral. Siete piezas, en ese orden: la app las pinta. */
export const arco = (w, h) => { const s = new T.Shape(), r = w / 2; s.moveTo(-r, 0).lineTo(-r, h - r).absarc(0, h - r, r, PI, 0, true).lineTo(r, 0).lineTo(-r, 0); return s; };
export function portal(m, x, z, w, h, color, { marco = MAR.cal, hondo = 0.14, y = 0 } = {}) {
  const de = m.partes.length;
  m.placa(arco(w + 0.36, h + 0.2), hondo, marco, { x, y, z: z - 0.02, bisel: 0.03, curva: 7 }).placa(arco(w, h), 0.09, color, { x, y, z: z + hondo - 0.05, bisel: 0.015, curva: 7 });
  for (let i = 1; i < 4; i++) m.caja(0.03, h * 0.74, 0.02, entre(color, '#1a0d08', 0.4), { x: x - w / 2 + (i * w) / 4, y: y + h * 0.4, z: z + hondo + 0.06 });
  m.esfera(0.06, MAR.miel, { x: x + w * 0.32, y: y + h * 0.44, z: z + hondo + 0.1, n: 8 }).cil(w * 0.62, w * 0.7, 0.14, '#ecd6b4', { x, y: y + 0.04, z: z + 0.2, sz: 0.72, n: 14 });
  return de;
}
/** Ventana redonda: un aro de concha y su vidrio. `ceja`: un abanico chico encima. */
export function ojo(m, v, x, y, z, r, { ry = 0, marco = MAR.cal, vidrio = VIDRIO, cruz = true, n = 16, ceja } = {}) {
  los2(m, v, { x, y, z, ry }, () => {
    apuntaVentana(m.m, r * 2.02, r * 2.02, 0.058, false, true);
    m.torno([[r * 0.98, -0.04], [r * 1.34, -0.04], [r * 1.36, 0.1], [r * 1.2, 0.17], [r * 0.98, 0.09]], marco, { rx: PI / 2, n }); v.pon(new T.CircleGeometry(r * 1.02, n), vidrio, { z: 0.05 });
    if (cruz) m.caja(0.055, r * 2, 0.05, marco, { z: 0.09 }).caja(r * 2, 0.055, 0.05, marco, { z: 0.09 });
    if (ceja) m.en({ y: r * 1.15, z: 0.06, rx: 0.5 }, () => abanico(m, r * 1.25, [ceja, MAR.cal]));
  });
}
/** Un abanico ligero, para adornar: unos 200 triángulos. */
export const abanico = (m, alto, [a, b] = [MAR.rosa2, MAR.cal], o = {}) => valva(m, { alto, rayos: 7, n: 2, filas: 5, ancho: 1.32, onda: 0.045, hondo: 0.2, C: [a, b, b, MAR.rosa], orejas: false, bandas: 1, ...o });


/**
 * Techo de concha de abanico, boca abajo: los rayos salen de la charnela, arriba y atrás, y abren hasta el alero, que va en ondas.
 * Se asienta en y = 0 sobre una casa de w × d. `C`: [valle, raya, filo].
 */
export const techoDeConcha = hecho('concha', function techoDeConcha(m, w, d, alto, { C = [MAR.coral, MAR.rosa, MAR.cal], rayos = 17, n = 3, vuela = 0.5, filas = 8, e = 2.7, atras = 0.24, onda = 0.13 } = {}) {
  const N = rayos * n, W = w + vuela * 2, D = d + vuela * 2, hz = -atras * d, col = (k, r) => { const banda = 0.5 + 0.5 * cos((r * 2.6 + 0.1) * ARO); return entre(entre(C[0], C[1], k ** 1.3), C[2], max(paso(0.9, 0.97, r), banda ** 8 * 0.45 * paso(0.2, 0.5, r))); };
  const en = (r, a, baja = 0) => { const k = cos(a * rayos), [ex, ez] = planta(a, W * (1 + 0.022 * k), D * (1 + 0.022 * k), e); return [ex * r, alto * (1 - r ** 2.15) + onda * k * r ** 0.9 - 0.12 * r - baja, hz + (ez - hz) * r]; };
  ronda(m, filas, N, (a, i) => { const r = 1 - (i / filas) * 0.955; return [...en(r, a), col(0.5 + 0.5 * cos(a * rayos), r)]; });
  m.pon(...manta(2, N, (i, j) => { const a = (j / N) * ARO; return [...en([1, 0.965, 0.5][i], a, [0, 0.13, 0.12][i]), i ? sombra(C[1], 0.8) : C[2]]; }));
  // La charnela, con sus dos orejas.
  m.en({ y: alto + 0.02, z: hz, s: 0.5 + w * 0.05 }, () => { m.esfera(0.3, C[2], { sy: 0.62, sz: 0.8, n: 10 }); for (const l of [-1, 1]) m.en({ x: l * 0.42, y: -0.03, z: -0.12, rz: -l * 0.24 }, () => m.bloque(0.62, 0.15, 0.4, C[0], { r: 0.07 })); });
});
/** Casa de cal redonda con techo de concha. */
export function casaConcha(m, v, { w = 5.3, d = 4.6, h = 2.75, alto = 1.95, color = MAR.cal, techo = [MAR.coral, MAR.rosa, MAR.cal], pc = MAR.poza, puertaEn = 0, sem = 1, fino = true, vidrios = [-1, 1], ceja } = {}) {
  muro(m, w, d, h, color, { n: fino ? 32 : 20 }); zocalo(m, w, d, 0.5, { sem, libre: puertaEn, bulto: fino, n: fino ? 32 : 20 });
  m.en({ y: h - 0.05 }, () => techoDeConcha(m, w, d, alto, { C: techo, ...(fino ? {} : { rayos: 13, n: 3, filas: 5 }) }));
  const de = portal(m, puertaEn, d / 2 - 0.02, 0.98, 1.86, pc); for (const s of vidrios) ojo(m, v, puertaEn * 0.2 + s * (w / 2 - 1.02), 1.62, d / 2 - 0.09, 0.42, { n: fino ? 18 : 12, ceja: fino ? ceja ?? techo[0] : undefined });
  for (const s of [-1, 1]) ojo(m, v, s * (w / 2 - 0.03), 1.62, 0, 0.38, { ry: (s * PI) / 2, n: 12 });
  return { de, puerta: [puertaEn, 1.42, d / 2 + 0.2], alero: [[-w / 2 - 0.1, h - 0.14, d / 2 + 0.5], [w / 2 + 0.1, h - 0.14, d / 2 + 0.5]], cima: [0, h + alto, -0.24 * d] };
}
/** Un abanico de pie, visto de frente por su lado hondo: los rayos salen de la charnela, abajo, y el filo va en ondas. `alto`, `ancho` en radianes a cada lado. `C`: [valle, raya, filo, espalda]. */
export const respaldo = hecho('concha', function respaldo(m, alto, { ancho = 0.98, rayos = 9, n = 4, filas = 9, onda = 0.05, hondo = 0.2, C = [MAR.poza2, '#4fc3b3', MAR.cal, MAR.rosa2] } = {}) {
  const N = rayos * n, en = (r, u, atras = 0) => { const k = cos(u * PI * rayos), a = u * ancho, R = alto * r * (1 - 0.12 * abs(u) ** 2.4) * (1 + 0.028 * k * r); return [sin(a) * R, cos(a) * R, -hondo * alto * sin(PI * 0.9 * min(1, r)) * cos(u * 1.2) + onda * alto * 0.5 * k * r - atras + 0.16 * alto * r * r]; };
  const col = (r, u) => { const k = 0.5 + 0.5 * cos(u * PI * rayos), b = 0.5 + 0.5 * cos(r * ARO * 2.6); return entre(entre(C[0], C[1], k ** 1.3), C[2], max(paso(0.9, 0.96, r), b ** 8 * 0.4 * paso(0.25, 0.5, r))); }, f = (i) => 0.06 + 0.94 * (i / filas) ** 0.9;
  m.pon(...manta(filas, N, (i, j) => { const u = (j / N) * 2 - 1, r = f(i); return [...en(r, u), col(r, u)]; }, true)).pon(...manta(filas, N, (i, j) => { const u = (j / N) * 2 - 1, r = f(i); return [...en(r, u, 0.12 + 0.05 * alto * r), entre(C[3], C[2], paso(0.85, 1, r))]; }));
  m.tubo(Array.from({ length: N + 1 }, (_, j) => en(1, (j / N) * 2 - 1, 0.06 + 0.025 * alto)), 0.03 * alto, C[2], { n: 6, tramos: N * 2 });
  for (const l of [-1, 1]) m.pon(...manta(filas, 1, (i, j) => [...en(f(i), l, j ? 0.12 + 0.05 * alto * f(i) : 0), C[2]], l > 0));
});
/** La casa de la almeja: el muro redondo, una azotea de concha baja y, detrás, la otra valva parada como respaldo. De lejos se lee un abanico, no una sombrilla. */
export function casaRespaldo(m, v, { w = 5.3, d = 4.6, h = 2.75, color = '#f8d388', techo = [MAR.poza2, '#4fc3b3', MAR.cal, MAR.rosa2], pc = MAR.coral, puertaEn = 0, sem = 1, ceja = MAR.coral } = {}) {
  muro(m, w, d, h, color, { n: 32 }); zocalo(m, w, d, 0.5, { sem, libre: puertaEn, n: 32 });
  // La valva de abajo: un labio en ondas que hace de alero, y adentro la azotea lisa con su nácar.
  const R = 11; ronda(m, 5, R * 4, (a, i) => { const k = cos(a * R), [r, y] = [[1.0, -0.22], [1.13, 0.06], [1.17, 0.24], [1.08, 0.33], [0.7, 0.24], [0.01, 0.2]][i], [x, z] = planta(a, w * r * (1 + (i && i < 4 ? 0.022 * k : 0)), d * r * (1 + (i && i < 4 ? 0.022 * k : 0)), 2.8); return [x, h + y + (i > 0 && i < 4 ? 0.07 * k : 0), z, i === 0 ? sombra(techo[1], 0.75) : i < 3 ? entre(techo[0], techo[1], 0.5 + 0.5 * k) : i === 3 ? MAR.cal : '#ffe6d8']; });
  m.en({ y: h - 0.35, z: -d * 0.18, rx: -0.1 }, () => respaldo(m, 3.75, { C: techo }));
  const de = portal(m, puertaEn, d / 2 - 0.02, 0.98, 1.86, pc); for (const s of [-1, 1]) ojo(m, v, s * (w / 2 - 1.02), 1.62, d / 2 - 0.09, 0.42, { n: 18, ceja }); for (const s of [-1, 1]) ojo(m, v, s * (w / 2 - 0.03), 1.62, 0, 0.38, { ry: (s * PI) / 2, n: 12 });
  return { de, puerta: [puertaEn, 1.42, d / 2 + 0.2], alero: [[-w / 2 - 0.1, h + 0.05, d / 2 + 0.34], [w / 2 + 0.1, h + 0.05, d / 2 + 0.34]], cima: [0, h + 3.4, -0.4 * d] };
}
/** La almeja entreabierta: el muro es la valva de abajo, con sus costillas; la de arriba, sujeta por detrás, se levanta y deja ver la luz de adentro. */
export function casaEntreabierta(m, v, { w = 5.3, d = 4.6, h = 2.5, techo = [MAR.rosa2, '#ffd0c0', MAR.cal], pc = MAR.carey, sem = 1, fino = false } = {}) {
  const R = 9; ronda(m, 6, R * 4, (a, i) => { const k = cos(a * R), [r, y] = [[0.86, -0.5], [0.93, 0.0], [1.03, 0.9], [1.08, 1.7], [1.12, h - 0.1], [1.07, h + 0.04], [0.93, h - 0.1]][i], q = 1 + 0.03 * k * paso(0, 0.9, y), [x, z] = planta(a, w * r * q, d * r * q, 2.7); return [x, y + (i > 3 ? 0.13 * k : 0), z, i > 4 ? MAR.cal : entre(techo[0], techo[1], 0.35 + 0.65 * (0.5 + 0.5 * k))]; }); zocalo(m, w * 0.9, d * 0.9, 0.4, { sem, libre: 0, bulto: fino, n: 20, e: 2.7 });
  const g = 0.27, hz = -d / 2 - 0.1, techoEn = (z) => h + 0.02 + Math.tan(g) * (z - hz); ronda(v, 1, 24, (a, i) => { const [x, z] = planta(a, w * 0.9, d * 0.9, 2.7); return [x, i ? techoEn(z) : h - 0.2, z, VIDRIO]; });
  for (let i = -4; i <= 4; i++) { const [x, z] = planta(i * 0.36, w * 0.92, d * 0.92, 2.7), t = techoEn(z); m.cil(0.075, 0.075, t - h + 0.2, i % 2 ? MAR.cal : '#ffd0c0', { x, y: (t + h - 0.2) / 2, z, n: 6 }); }
  m.en({ y: h + 0.02, z: hz, rx: -g }, () => m.en({ z: -hz + 0.12 }, () => techoDeConcha(m, w + 0.2, d + 0.2, 1.35, { C: techo, rayos: 13, n: 3, filas: 6, vuela: 0.4, atras: 0.5 })));
  const de = portal(m, 0, d / 2 + 0.12, 0.98, 1.8, pc); for (const s of [-1, 1]) ojo(m, v, s * (w / 2 - 1.0), 1.5, d / 2 + 0.06, 0.36, { n: 12 });
  return { de, puerta: [0, 1.42, d / 2 + 0.34], alero: [[-w / 2 - 0.1, h, d / 2 + 0.6], [w / 2 + 0.1, h, d / 2 + 0.6]], cima: [0, h + 2.6, 0] };
}
/** Rancho de palma: muro de color sobre piedra de coral y un corredor de postes de madera lavada. */
export function casaRancho(m, v, { w = 5.2, d = 4.5, h = 2.85, alto = 1.9, color = MAR.cal, pc = MAR.poza, puertaEn = 0, sem = 1, fino = true, vidrios = [-1, 1] } = {}) {
  muro(m, w, d, h, color, { e: 6, n: fino ? 32 : 24, panza: 0 }); zocalo(m, w, d, 0.72, { e: 6, sem, libre: puertaEn, bulto: fino, C: ['#e8bfa6', '#f4dcc0', '#d9a08c'], n: fino ? 32 : 24 });
  m.en({ y: h - 0.05, z: 0.1 }, () => techoDePalma(m, w, d + 0.1, alto, { a: 0.72, capas: fino ? 4 : 3, sem, hoja: fino ? 0.4 : 0.56 }));
  const F = d / 2 + 0.44, Y = h - 0.36, X = w / 2 + 0.06, l = fino ? [-X, -X * 0.36, X * 0.36, X].filter((x) => abs(x - puertaEn) > 0.72) : [-X, X];
  for (const [i, x] of l.entries()) tronco(m, [[x, -0.1, F], [x + 0.03, Y / 2, F + 0.02], [x, Y, F]], 0.115, { sem: sem * 3 + i, n: 6, nudos: fino ? 1 : 0 });
  tronco(m, [[-X - 0.14, Y, F], [0, Y + 0.05, F], [X + 0.14, Y, F]], 0.1, { sem: sem + 5, n: 6, nudos: 0 });
  const de = portal(m, puertaEn, d / 2, 0.98, 1.86, pc, { marco: MAR.tronco3 });
  for (const s of vidrios) ojo(m, v, puertaEn * 0.2 + s * (w / 2 - 1.02), 1.6, d / 2, 0.4, { n: fino ? 18 : 12 }); for (const s of [-1, 1]) ojo(m, v, s * (w / 2), 1.6, 0, 0.36, { ry: (s * PI) / 2, n: 12, marco: MAR.tronco3 });
  return { de, puerta: [puertaEn, 1.42, d / 2 + 0.2], alero: [[-w / 2 - 0.4, h - 0.56, d / 2 + 0.86], [w / 2 + 0.4, h - 0.56, d / 2 + 0.86]], cima: [0, h + alto, 0.1] };
}
/** Un caracol de tornillo de una sola piel: gira, se afina y lleva su canal entre vuelta y vuelta. Devuelve `radio(y)`. */
export const tornillo = hecho('concha', function tornillo(m, R, H, { vueltas = 6, L = 0.34, C = ['#f7e3c8', MAR.rosa, MAR.cal], n = 20, k = 5, giro = PI } = {}) {
  const T0 = 1 - Math.exp(-L * vueltas), q = (s) => Math.exp(-L * max(0, s)), Y = (s) => (H * (1 - q(s))) / T0, filas = (vueltas + 1) * k;
  ronda(m, filas, n, (a, i) => { const s = i / k + a / ARO - 1, f = (i % k) / k, b = i % k ? sin(PI * f) ** 0.6 : 0, r = i === filas ? 0.02 : R * q(s) * (0.83 + 0.2 * b), y = i === filas ? H : s < 0 ? -0.4 * -s : min(H, Y(s)); return [sin(a + giro) * r, y, cos(a + giro) * r, i % k === 0 ? C[1] : entre(C[0], C[2], b * (f > 0.45 ? 1 : 0.35))]; });
  m.esfera(0.12, C[1], { y: H - 0.02, n: 7 }); return (y) => R * (1 - (y / H) * T0);
});
/** Torre delgada de caracol, con su portalito y tres ventanitas que suben. */
export function casaTorre(m, v, { R = 1.75, H = 7.6, C = ['#cfe3ee', '#6d9fc4', '#fff6e6'], pc = MAR.coral, sem = 1, fino = true } = {}) {
  const r = tornillo(m, R, H, { C, n: fino ? 24 : 18 }), F = R * 1.02 + 0.12; zocalo(m, R * 2.02, R * 2.02, 0.42, { e: 2, sem, libre: 0, bulto: fino, n: 18 });
  m.placa(arco(1.44, 2.12), 0.62, MAR.cal, { z: F - 0.66, bisel: 0.03, curva: 7 }); const de = portal(m, 0, F, 0.92, 1.72, pc, { marco: C[1] });
  m.en({ y: 2.02, z: F - 0.12, rx: 0.42 }, () => abanico(m, 0.72, [C[1], MAR.cal]));
  for (const [y, a] of [[2.95, -0.5], [4.1, 0.42], [5.15, -0.25]]) { const q = r(y) * 1.0; ojo(m, v, sin(a) * q, y, cos(a) * q, 0.27 - (y - 2.95) * 0.03, { ry: a, n: 12, cruz: false }); }
  return { de, puerta: [0, 1.42, F + 0.2], alero: [[-0.8, 2.3, F + 0.3], [0.8, 2.3, F + 0.3]], cima: [0, H, 0], torre: true };
}
/**
 * Techo de palma a cuatro aguas con cumbrera corta y esquinas redondas, como los ranchos de la costa. Se asienta en y = 0 sobre w × d y vuela `a`.
 * Las hojas van desparejas de ancho y de largo; cada capa, corrida media hoja.
 */
export const PALMA = ['#a5834f', '#cba566', '#ecd49a'];
/** Una capa de palma con flecos: el cuerpo de cada hoja, abombado, y de tres a cuatro tiras sueltas en la punta, cada una con su largo, su tono y su ladeo. Las hojas no van parejas: unas son más anchas y otras quedan más arriba. */
const capaDeFlecos = hecho('palma', function capaDeFlecos(m, a, b, { n = 24, fleco = 0.34, sale = 0.06, tonos = PALMA, sem = 1 } = {}) {
  const az = semilla(sem * 77 + 3), P = [], K = [], q = new T.Color(), N = new T.Vector3(), ex = new T.Vector3(), ey = new T.Vector3(), tri = (...v) => { for (const [p, c] of v) { P.push(...p); q.set(c).toArray(K, K.length); } }, mz = (A, B, t) => A.map((v, k) => v + (B[k] - v) * t), T4 = [tonos[0], entre(tonos[0], tonos[1], 0.5), tonos[1], tonos[2]], U = Array.from({ length: n + 1 }, (_, i) => (i && i < n ? (i + (az() - 0.5) * 0.62) / n : i / n));
  for (let i = 0; i < n; i++) {
    const u0 = U[i], u1 = U[i + 1], um = (u0 + u1) / 2, k = az(), A0 = a(u0), A1 = a(u1), B0 = b(u0), B1 = b(u1), Bm = b(um), Am = a(um), corto = 0.05 + 0.2 * az(), b0 = mz(B0, A0, corto), b1 = mz(B1, A1, corto), claro = T4[2 + (k > 0.6 ? 1 : 0)], lado = T4[k < 0.25 ? 0 : 1];
    N.copy(ex.fromArray(A1).sub(ey.fromArray(A0))).cross(ey.fromArray(Bm).sub(new T.Vector3(...Am))).normalize().multiplyScalar(-sale * (0.7 + az())); const bm = mz(Bm, Am, corto * 0.7).map((v, j) => v + N.getComponent(j) * 1.5), am = Am.map((v, j) => v + N.getComponent(j) * 0.6);
    tri([A0, lado], [b0, lado], [bm, claro]); tri([A0, lado], [bm, claro], [am, claro]); tri([am, claro], [bm, claro], [b1, lado]); tri([am, claro], [b1, lado], [A1, lado]);
    const D = mz(Am, Bm, 1).map((v, j) => v - Am[j]), L = hypot(...D) || 1, F = k > 0.5 ? 4 : 3; for (let f = 0; f < F; f++) { const t0 = f / F, t1 = (f + 1) / F, x0 = t0 < 0.5 ? mz(b0, bm, t0 * 2) : mz(bm, b1, t0 * 2 - 1), x1 = t1 <= 0.5 ? mz(b0, bm, t1 * 2) : mz(bm, b1, t1 * 2 - 1), l = fleco * (0.45 + 1.25 * az()), w = (az() - 0.5) * 0.9, mm = mz(x0, x1, 0.5 + w), pt = mm.map((v, j) => v + (D[j] / L) * l - (j === 1 ? l * (0.3 + 0.4 * az()) : 0)); tri([x0, claro], [pt, T4[1 + floor(az() * 3)]], [x1, lado]); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(K));
});
export const techoDePalma = hecho('palma', function techoDePalma(m, w, d, alto, { a = 0.55, capas = 4, hoja = 0.42, sem = 1, fleco = 0.26, tonos = PALMA, cumbrera = true, e = 4.2 } = {}) {
  const W = w + a * 2, D = d + a * 2, R = max(0.25, (w - d) / 2 + 0.75), baja = (-alto * a) / (d / 2) * 0.62, az = semilla(sem * 23 + 5), f0 = az() * 6;
  const en = (t, ang, sale = 0) => { const [x, z] = planta(ang, W, D, e), rx = max(-R, min(R, x * 0.62)), k = t ** 0.94; return [mezcla(x, rx, k) * (1 + sale / W), mezcla(baja, alto, t) - 0.13 * sin(PI * t) * alto * 0.5, mezcla(z, 0, k) * (1 + sale / D)]; };
  for (let k = 0; k < capas; k++) {
    const t0 = k / capas, t1 = min(0.985, (k + 1.22) / capas), n = Math.round(((W + D) * 1.72 * (1 - t0 * 0.6)) / hoja), ang = (u) => u * ARO + (k % 2) * (PI / n) + (0.3 / n) * ARO * sin(u * ARO * Math.round(n * 0.34) + f0 + k);
    capaDeFlecos(m, (u) => en(t1, ang(u)), (u) => en(t0, ang(u), 0.12), { n, fleco: fleco * (k ? 0.85 : 1), sale: 0.05, sem: sem * 9 + k, tonos });
  }
  m.pon(...manta(1, 20, (i, j) => { const q = en(i ? 0.45 : 0.01, (j / 20) * ARO); return [q[0] * 0.97, q[1] - 0.06, q[2] * 0.97, sombra(tonos[0], 0.7)]; }));
  if (cumbrera) { m.tubo([[-R - 0.28, alto + 0.07, 0], [0, alto + 0.01, 0], [R + 0.28, alto + 0.07, 0]], 0.17, tonos[0], { n: 7, tramos: 4 }); const q = Math.max(2, Math.round(R * 2.2)); for (let i = 0; i < q; i++) m.cil(0.2, 0.2, 0.12, MAR.soga, { x: mezcla(-R, R, i / (q - 1)), y: alto + 0.03, rz: PI / 2, n: 7 }); }
  return { baja, en };
});

/** La cúpula de un erizo morado: costillas de la frente a la base y púas cortas y gruesas que rompen el contorno. Donde se echa el gato y se posan los pájaros va pelada. */
const cupulaDeErizo = hecho('coral', function cupulaDeErizo(m, A, B, C) {
  const G = 14, N = G * 3, VINO = '#5b2558', VINO2 = '#8a3f7d', PUA = '#4a1d49', PUNTA = '#c77fb4';
  ronda(m, 9, N, (a, i) => { const b = (1 - i / 9) * PI * 0.5 + 0.02 * (i / 9), g = 0.5 + 0.5 * cos(a * G), R = 0.95 + 0.05 * g; return [sin(a) * sin(b) * A * R, cos(b) * B, cos(a) * sin(b) * C * R, entre(VINO, VINO2, g)]; });
  const LIBRE = [[1.08, 0.4], [-1.1, 0.35], [2.3, 0.3]];
  for (let i = 0; i < 7; i++) {
    const b = 0.3 + i * 0.2, n = max(6, Math.round((sin(b) * (A + C) * PI) / 0.82));
    for (let k = 0; k < n; k++) {
      const a = ((k + (i % 2) * 0.5) / n) * ARO, x = sin(a) * sin(b) * A, y = cos(b) * B, z = cos(a) * sin(b) * C, L = 0.44 + 0.1 * sin(k * 2.7 + i * 1.9);
      if (LIBRE.some(([p, q]) => hypot(x - p, z - q) < 0.5) || (i > 4 && cos(a) > 0.84) || (i > 5 && cos(a) < -0.6)) continue; // ni donde se echa el gato ni detrás del letrero
      const nx = x / A ** 2, ny = y / B ** 2, nz = z / C ** 2;
      m.en({ x: x * 0.97, y, z: z * 0.97, ry: Math.atan2(nx, nz) }, () => m.en({ rx: Math.atan2(hypot(nx, nz), ny) * 0.92 }, () => m.pon(new T.CylinderGeometry(0.075, 0.18, L, 6, 2, true), (_x, q) => (q > L * 0.2 ? PUNTA : q > -L * 0.2 ? VINO2 : PUA), { y: L / 2 - 0.04 }).pon(new T.ConeGeometry(0.076, 0.07, 6), PUNTA, { y: L - 0.006 })));
    }
  }
});
/** La panadería: un horno de erizo. La cúpula con sus costillas y botones, la chimenea de coral, el mostrador con el pan y la boca del horno encendida. */
export function panaderia(m, v, { w = 6, d = 4.9, h = 2.35, pc = MAR.tronco, sem = 2 } = {}) {
  muro(m, w, d, h, MAR.cal, { n: 36, e: 3 }); zocalo(m, w, d, 0.5, { sem, libre: 0, n: 36, e: 3 });
  // El ruedo donde se asienta la cúpula: una soga gruesa de cal.
  ronda(m, 4, 36, (a, i) => { const k = [-0.02, 0.2, 0.26, 0.14, -0.1][i], [x, z] = planta(a, w + k * 2, d + k * 2, 2.8); return [x, h + [-0.12, -0.08, 0.06, 0.2, 0.24][i], z, i < 2 ? MAR.cal2 : MAR.cal]; });
  m.en({ y: h + 0.1 }, () => cupulaDeErizo(m, w / 2 + 0.02, 2.62, d / 2 + 0.02));
  m.torno([[0.62, 0], [0.5, 0.16], [0.36, 0.3], [0.33, 0.85], [0.46, 0.95], [0.46, 1.06], [0.3, 1.04], [0.26, 0.8]], (_x, y) => (y > 0.9 ? '#5a2a22' : y > 0.2 ? '#c9805a' : '#a7603f'), { y: h + 2.55, n: 14 }); // la chimenea, de barro tiznado
  const F = d / 2 - 0.04, de = portal(m, 0, F, 1.0, 1.9, pc), X = w / 2 - 1.02;
  // A la izquierda, el mostrador: la ventana ancha con su repisa, a la altura de siempre.
  los2(m, v, { x: -X, z: F - 0.08 }, () => { m.placa(arco(1.62, 1.35), 0.16, MAR.tronco3, { y: 1.05, bisel: 0.02, curva: 6 }); v.placa(arco(1.34, 1.18), 0.03, VIDRIO, { y: 1.08, z: 0.16, curva: 6 }); m.bloque(1.9, 0.13, 0.62, MAR.tronco, { y: 1.1, z: 0.4, r: 0.05 }); for (const s of [-1, 1]) m.bloque(0.12, 0.5, 0.4, MAR.tronco2, { x: s * 0.7, y: 0.82, z: 0.28, r: 0.04 }); });
  for (const [i, x] of [-0.5, 0, 0.5].entries()) m.esfera(0.24, ['#e7a653', '#d98f42', '#efb868'][i], { x: -X + x, y: 1.3, z: F + 0.34, sx: 1.1, sy: 0.62, sz: 0.62, n: 10 });
  // A la derecha, la boca del horno: ladrillo de coral y la lumbre adentro.
  los2(m, v, { x: X, z: F - 0.1 }, () => { m.placa(arco(1.66, 1.42), 0.2, MAR.rosa2, { y: 0.62, bisel: 0.03, curva: 6 }); m.placa(arco(1.3, 1.16), 0.04, '#5a2a22', { y: 0.72, z: 0.2, curva: 6 }); v.placa(arco(1.02, 0.86), 0.03, '#ff9a3c', { y: 0.74, z: 0.25, curva: 6 }); v.esfera(0.3, '#ffd766', { y: 0.96, z: 0.26, sz: 0.2, n: 9 }); m.bloque(1.86, 0.14, 0.5, MAR.cal2, { y: 0.62, z: 0.32, r: 0.05 }); });
  m.esfera(0.26, '#e09a48', { x: X, y: 0.86, z: F + 0.24, sx: 1.2, sy: 0.7, n: 10 });
  // El letrero: una hogaza sobre una concha.
  m.en({ y: 2.42, z: F + 0.16, rx: -0.12 }, () => { abanico(m, 1.5, [MAR.poza, MAR.cal], { ancho: 1.25, n: 3, rayos: 9 }); m.en({ y: 0.72, z: 0.46 }, () => { m.esfera(0.5, '#e09a48', { sx: 1.05, sy: 0.56, sz: 0.34, n: 14 }); for (const x of [-0.26, 0, 0.26]) m.tubo([[x - 0.05, 0.18, 0.12], [x + 0.02, 0, 0.19], [x + 0.07, -0.14, 0.13]], 0.042, '#ffe3ae', { n: 5, tramos: 4 }); }); });
  return { de, puerta: [0, 1.42, d / 2 + 0.2], alero: [[-w / 2 - 0.05, h + 0.0, d / 2 + 0.3], [w / 2 + 0.05, h + 0.0, d / 2 + 0.3]], cima: [0, h + 3.7, 0] };
}
/** Los techos a dos aguas de las demás casas del valle (el barrio, la estación, las casitas): la misma palma, por dos lados. Más pajiza que la de mar.js: bajo la luz de la app, el dorado se iba a mostaza. `tono`: teñida, la que se escoge en «Mi casa». */
export function dosAguas(m, w, d, alto, { a = 0.42, semi = 1, tono } = {}) {
  const antes = m.tinte, t = tono && new T.Color(tono);
  m.tinte = (c) => {
    if (!(c instanceof Float32Array)) return antes ? antes(c) : c;
    const q = Float32Array.from(c);
    for (let i = 0; i < q.length; i += 3) {
      if (t) { const k = (q[i] * 0.3 + q[i + 1] * 0.59 + q[i + 2] * 0.11) / 0.42; q[i] = t.r * k; q[i + 1] = t.g * k; q[i + 2] = t.b * k; } else { q[i] *= 0.96; q[i + 1] *= 0.96; q[i + 2] *= 1.45; }
    }
    return q;
  };
  palmaDosAguas(m, w, d, alto, { a, capas: 3, sem: semi, fleco: 0.26 });
  m.tinte = antes;
}
/** Una pieza suelta con sus vidrios, para la hoja. */
export const conLuz = (f) => { const m = new Modelo(), v = new Modelo(), g = new T.Group(); f(m, v); const o = new T.Mesh(m.geometria(), mate()); o.castShadow = o.receiveShadow = true; g.add(o); if (v.partes.length) g.add(new T.Mesh(v.geometria(), brillo({ vertexColors: true }))); return g; };
