// (651) Las casas, las cuadras y los puestos de cada anillo, y sus árboles.
import * as T from 'three';
import { prisma } from './camino.js';
import { ARO, caraPlana } from './canteria.js';
import { en, PENAS } from './forma.js';
import { ANIL, farolon, lejosDe, P, PAREDES_DE, PIEDRAS, ROCAS, S, TE, TECHOS_DE, todos, ventanita } from './taller.js';
import { altura } from './terreno.js';
import { mezcla, semilla } from './util.js';
export const PORTON = ['#2f8a7c', '#b9482f', '#d08a2c', '#7a4526', '#8a3c62'];
/** Cuántas van: de ahí salen sus colores. Se cuenta desde cero cada vez que se arma, para que cada casa tenga siempre los suyos. */
let CASAS = 0;
export const cuentaDeNuevo = () => { CASAS = 0; };
/** Una casa para un oso de aquí (3.4 m), con las paredes y las tejas de su anillo. `tipo`: 0, de entramado; 1, con torrecita; 2, con balcón y el techo de lado; 3, adosada, de una sola agua. `n`, pisos. */
export function casa(x, y, z, ry, w, n, az, tipo = 0, anillo = 0) {
  const i = CASAS++, de = (l, k) => l[(i * k) % l.length], c = de(PAREDES_DE[anillo], 2), p = de(PORTON, 3), t = de(TECHOS_DE[anillo], 1), H = 4.5 + (n - 1) * 3.6, d = tipo === 3 ? 3.4 : 4.1, alto = tipo === 3 ? 2.2 : tipo === 2 ? 2.7 : w * 0.82, Z = d / 2;
  todos({ x, y, z, ry }, () => {
    P.bloque(w, H + 1.4, d, c, { y: H / 2 - 0.7, r: 0.1 }); S.bloque(w + 0.24, 1.5, d + 0.24, PIEDRAS[1], { y: 0.05, r: 0.08 });
    const lado = az() < 0.5 ? -1 : 1, chica = w < 4.7, X = tipo === 1 ? -(w * 0.5 - 1.6) : lado * (w * 0.5 - (chica ? 1.12 : 1.6)), viga = anillo ? '#6b4a33' : '#fff3dc';
    if (tipo < 2) { // el techo de dos aguas, de frente
      const k = Math.atan2(alto, w / 2), L = Math.hypot(alto, w / 2) + 0.75; P.pon(prisma(w, alto - 0.35, d), c, { y: H }); for (const l of [-1, 1]) TE.bloque(L, 0.3, d + 1.1, t, { x: l * (w / 4 + 0.14), y: H + alto / 2 - 0.1, z: 0.1, rz: -l * k, r: 0.06 });
      ventanita(0, H + alto * 0.34, Z + 0.06, 0.7, 0.9); P.bloque(0.95, 1.15, 0.1, p, { y: H + alto * 0.34, z: Z + 0.01, r: 0.04 });
      if (!tipo) { P.bloque(w + 0.1, 0.24, 0.12, viga, { y: H, z: Z + 0.03, r: 0.03 }); for (const l of [-1, 1]) P.bloque(0.2, alto * 0.62, 0.1, viga, { x: l * w * 0.17, y: H + alto * 0.3, z: Z + 0.03, r: 0.03 }).bloque(0.2, H, 0.1, viga, { x: l * (w / 2 - 0.12), y: H / 2, z: Z + 0.02, r: 0.03 }).bloque(0.17, 1.7, 0.08, viga, { x: l * w * 0.29, y: H + 0.75, z: Z + 0.02, rz: l * 0.75, r: 0.03 }); }
    } else if (tipo === 2) { // el techo de lado y un balcón corrido
      const k = Math.atan2(alto, d / 2), L = Math.hypot(alto, d / 2) + 0.7; P.pon(prisma(d, alto - 0.3, w), c, { y: H, ry: Math.PI / 2 }); for (const l of [-1, 1]) TE.bloque(w + 1, 0.3, L, t, { y: H + alto / 2 - 0.08, z: l * (d / 4 + 0.14), rx: l * k, r: 0.06 });
      const b = n > 1 ? 4 : 3.75; P.bloque(w * 0.8, 0.2, 1.3, '#8a5634', { y: b, z: Z + 0.6, r: 0.04 }).bloque(w * 0.8, 0.14, 0.14, '#8a5634', { y: b + 1, z: Z + 1.16, r: 0.03 }); for (let i = 0; i <= 6; i++) P.bloque(0.12, 1, 0.12, '#a8703f', { x: (i / 6 - 0.5) * w * 0.78, y: b + 0.5, z: Z + 1.16, r: 0.02 }); for (let i = 0; i < 5; i++) P.esfera(0.26, ['#e84d6f', '#ffd35a', '#f58ab0', '#4f9a48', '#e84d6f'][i], { x: (i / 4 - 0.5) * w * 0.6, y: b + 1.12, z: Z + 1.2, n: 6 });
    } else { TE.bloque(w + 0.9, 0.3, Math.hypot(alto, d) + 0.9, t, { y: H + alto / 2, z: 0.15, rx: Math.atan2(alto, d), r: 0.06 }); P.bloque(w, alto, 0.4, c, { y: H + alto / 2 - 0.2, z: -Z + 0.3, r: 0.05 }); const lado = new T.Shape([[-Z, 0], [Z, 0], [Z, alto - 0.3]].map((q) => new T.Vector2(...q))); for (const l of [-1, 1]) P.pon(new T.ExtrudeGeometry(lado, { depth: 0.2, bevelEnabled: false }).translate(0, 0, -0.1), c, { x: l * (w / 2 - 0.12), y: H, ry: Math.PI / 2 }); } // un costado de una sola agua: en punta, se salía por el techo
    if (tipo === 1) { const u = w / 2 - 0.1, h = H + 1.6; S.pon(caraPlana(1.12, 1.24, h, 8), PIEDRAS[2], { x: u, y: h / 2 - 0.5, z: Z - 0.2 }); TE.pon(caraPlana(0.02, 1.6, 3, 8), t, { x: u, y: h + 1, z: Z - 0.2 }); P.esfera(0.17, '#ffd873', { x: u, y: h + 2.6, z: Z - 0.2, n: 7 }); ventanita(u, H - 0.2, Z + 0.86, 0.5, 1); }
    P.bloque(2.1, 2.9, 0.16, '#fff7e8', { x: X, y: 1.45, z: Z + 0.03, r: 0.05 }).pon(new T.CylinderGeometry(1.05, 1.05, 0.16, 16), '#fff7e8', { x: X, y: 2.84, z: Z + 0.03, rx: Math.PI / 2 }); // el marco
    P.bloque(1.62, 2.8, 0.2, p, { x: X, y: 1.4, z: Z + 0.07, r: 0.04 }).pon(new T.CircleGeometry(0.81, 12, 0, Math.PI), p, { x: X, y: 2.78, z: Z + 0.18 }).esfera(0.1, '#ffce5a', { x: X + 0.5, y: 1.5, z: Z + 0.24, n: 6 });
    const v = (a, b, W = 1.15, A = 1.4) => { P.bloque(W + 0.34, A + 0.34, 0.15, p, { x: a, y: b, z: Z + 0.03, r: 0.04 }); ventanita(a, b, Z + 0.13, W, A); if (tipo !== 2 && az() < 0.7) for (let i = 0; i < 4; i++) P.esfera(0.2, ['#e84d6f', '#ffd35a', '#f58ab0', '#4f9a48'][i], { x: a - 0.45 + i * 0.3, y: b - A / 2 - 0.2, z: Z + 0.28, n: 6 }); };
    // En una casa angosta, la puerta se arrima a su esquina y la ventana es menuda: si no, el marco de una pasa por encima de la otra.
    if (chica) v(-lado * (w * 0.5 - 0.68), 2.2, 0.74, 1.3); else if (tipo === 1 && w < 5.5) v(w * 0.5 - 1.95, 2.1, 0.84); else v(-Math.sign(X) * (w * 0.5 - (tipo === 1 ? 2 : 1.35)), 2.1);
    for (let i = 1; i < n; i++) { v(-w * 0.24, 5.9 + (i - 1) * 3.6); v(tipo === 1 ? w * 0.1 : w * 0.24, 5.9 + (i - 1) * 3.6); }
    if (tipo !== 1) S.bloque(0.8, 2.6, 0.8, PIEDRAS[1], { x: -lado * w * 0.28, y: H + alto * 0.8, z: -0.6, r: 0.06 });
    { const q = chica ? X : X + Math.sign(X) * 1.35, y = chica ? 4.3 : 3.12; P.bloque(0.09, 0.09, 0.5, '#3b3a40', { x: q, y, z: Z + 0.2, r: 0.02 }); farolon(q, y - 0.22, Z + 0.4, 0.16); } // de su brazo: antes flotaba delante de la pared
  });
}
export function caserio() {
  const az = semilla(23);
  // [anillo, grados, cuánto adentro, ancho, pisos, hechura]: en grupos, con su hueco de roca entre uno y otro.
  for (const [k, g, e, w, n, tipo] of [[0, 93.6, 9, 5, 1, 0], [0, 82.4, 8.2, 5.2, 1, 2], [0, 155.6, 5.1, 3.7, 1, 0], [0, 21, 11.2, 5.6, 1, 1]]) { const [x, z] = en(k, g, e), [xa, za] = en(k, g + 3, e), [xb, zb] = en(k, g - 3, e); casa(x, (g === 21 ? 19.95 : PENAS[k].piso(x) + 0.05), z, Math.atan2(-(zb - za), xb - xa) * 0.55, w, n, az, tipo, k); } // la de la izquierda del agua da a la vuelta de arriba
  for (const [x, z, ry, w, n, tipo] of [[14, 5.8, 0, 6, 2, 0], [20.9, 5.2, 0.12, 5.2, 1, 1], [27.4, 4, 0.22, 4.8, 1, 3]]) casa(x, PENAS[1].piso(x) + 0.05, z, ry, w, n, az, tipo, 1); // las tres del segundo anillo, una al lado de la otra
}
/** La primera cuadra, lo que se ve por la puerta grande: dos casas del pueblo, unas gradas que suben entre ellas y una puerta con luz al fondo. */
export function cuadraUno() {
  const az = semilla(41), y = PENAS[0].piso(2) + 0.08; casa(-1.7, y, 16.6, 0.1, 3.7, 1, az, 0, 0); casa(9.2, y + 0.4, 17.4, -0.24, 5, 1, az, 2, 0);
  todos({ x: 4, y, z: 17.6, ry: -0.04 }, () => {
    for (let i = 0; i < 7; i++) P.bloque(3.4, 0.5, 0.9, i % 2 ? '#e3cd9d' : '#ecdab0', { y: 0.2 + i * 0.42, z: -i * 0.72, r: 0.06 }); for (const l of [-1, 1]) for (let i = 1; i < 7; i += 2) P.pon(new T.IcosahedronGeometry(0.46, 1), ['#3f9a4a', '#58ad46', '#2f8a4c'][(i + l + 1) % 3], { x: l * 2.1, y: 0.75 + i * 0.42, z: -i * 0.72 });
    S.bloque(4.4, 8, 0.8, PIEDRAS[2], { y: 4, z: -5.5, r: 0.06 }).pon(new T.CylinderGeometry(1.42, 1.42, 0.5, 14), '#fbf4e2', { y: 5.4, z: -5.2, rx: Math.PI / 2 }).bloque(2.84, 2.6, 0.5, '#fbf4e2', { y: 4.1, z: -5.2, r: 0.05 }); ventanita(0, 4.6, -4.92, 2.1, 3.4);
    for (const l of [-1, 1]) farolon(l * 1.7, 5.4, -4.7, 0.26);
    // La fila de banderines que cruza la calle, de poste a poste.
    for (const l of [-1, 1]) P.cil(0.09, 0.12, 8.2, '#7a4f30', { x: l * 4.4, y: 3.7, z: 1.4, n: 7 }).esfera(0.17, '#ffd873', { x: l * 4.4, y: 7.9, z: 1.4, n: 7 });
    for (let i = 1; i < 12; i++) { const t = i / 12; P.pon(new T.CircleGeometry(0.34, 3).rotateZ(-Math.PI / 2), ['#d9382f', '#fff3dc', '#2f8a7c', '#f0a216'][i % 4], { x: mezcla(-4.4, 4.4, t), y: 7.4 - 4 * t * (1 - t) * 1.5, z: 1.4, sy: 1.5 }); }
    P.tubo([[-4.4, 7.7, 1.4], [-2.2, 6.6, 1.4], [0, 6.25, 1.4], [2.2, 6.6, 1.4], [4.4, 7.7, 1.4]], 0.05, '#7a5a3c', { n: 4, tramos: 12 });
  });
}
/** El patio del segundo anillo: el pozo con su cubo y su puesto. */
export function patio() {
  const y = 27.5; todos({ x: 4.4, y, z: 5, ry: 0.3 }, () => {
    S.pon(caraPlana(1.35, 1.5, 1.5, 12), PIEDRAS[1], { y: 0.7 }).pon(caraPlana(1.5, 1.4, 0.24, 12), '#f6edd8', { y: 1.5 }); P.pon(new T.CircleGeometry(1.16, 18), '#3f8fa8', { y: 1.64, rx: -Math.PI / 2 });
    for (const l of [-1, 1]) P.bloque(0.24, 3.4, 0.24, '#7a4f30', { x: l * 1.3, y: 3, r: 0.04 }); P.cil(0.16, 0.16, 2.7, '#a8703f', { y: 3.9, rz: Math.PI / 2, n: 8 }).cil(0.03, 0.03, 1.1, '#ecd9a8', { y: 3.3, n: 5 }).cil(0.34, 0.26, 0.5, '#b8814d', { y: 2.6, n: 10 }); TE.pon(prisma(2.6, 1.3, 3.2), ANIL[1], { y: 4.6, ry: Math.PI / 2 });
  });
  // El puesto del segundo anillo, pegado a la peña.
  puesto(9.2, 27.85, 3, 0.16, '#d9382f', 1);
}
export function arbol(x, y, z, s, c, az) { P.cil(0.16 * s, 0.32 * s, 2.6 * s, '#6d4a30', { x, y: y + 1.1 * s, z, n: 7 }); for (let i = 0; i < 11; i++) { const a = az() * ARO, r = az() ** 0.6 * 1.5; P.esfera((0.75 + az() * 0.5) * s, c, { x: x + Math.cos(a) * r * s, y: y + (3 + (az() - 0.4) * 1.3) * s, z: z + Math.sin(a) * r * s, n: 9, sy: 0.8, ry: az() * 6 }); } }
/** Un pino sencillo, con o sin nieve. */
export function pinito(m, x, y, z, s, az, nieve = 0) {
  const T1 = nieve ? ['#3f7d72', '#dceaf0'] : ['#1f5c46', '#4a9a5a'], g = az() * 6;
  m.cil(0.12 * s, 0.19 * s, 1.7 * s, '#5b3b28', { x, y: y - 0.05 * s, z, n: 3, abierto: true }); // el tronco baja hondo: en lo empinado se le veía el corte
  for (const [r, h, u] of [[1.05, 1.5, 1], [0.82, 1.35, 1.8], [0.55, 1.2, 2.6]]) m.pon(new T.ConeGeometry(r * s, h * s, 6, 1, true), T1, { x, y: y + u * s, z, ry: g + u });
}
/** Un puesto con su toldo de rayas y su fruta. */
function puesto(x, y, z, ry, c, d) {
  todos({ x, y, z, ry }, () => {
    for (const a of [-1.5, 1.5]) for (const b of [-0.9, 0.9]) P.cil(0.08, 0.08, 3.6 + (b < 0 ? 0.5 : 0), '#8a5634', { x: a, y: 1.8, z: b, n: 6 }); for (let i = 0; i < 6; i++) P.bloque(0.58, 0.1, 2.5, i % 2 ? '#fff7e8' : c, { x: -1.45 + i * 0.58, y: 3.75, z: 0.1, rx: 0.24, r: 0.03 });
    P.bloque(3, 1.1, 0.9, '#b8814d', { y: 0.55, z: 0.7, r: 0.06 }); for (let i = 0; i < 12; i++) P.esfera(0.2, [['#d9382f', '#ffd35a'], ['#4f9a48', '#ff9a3c'], ['#8a3c62', '#e8b64a']][d][i % 2], { x: -1.25 + (i % 6) * 0.5, y: 1.25, z: 0.5 + Math.floor(i / 6) * 0.4, n: 7 }); });
}
/** Donde la muralla toca el pasto: peñascos medio enterrados y maleza, para que no corte recto. */
export function piedemuro() {
  const az = semilla(83); for (let g = 164; g > 18; g -= 2.3) { if (g < 122 && g > 107) continue; const [x, z] = en(0, g + az() * 1.6, -1.9 - az() * 2.4); if (Math.hypot(x - 36.7, z - 26.4) < 4.6 || !lejosDe(x, 12.6, z, 2.6)) continue; const s = mezcla(0.55, 1.7, az() ** 2), y = altura(x, z);
    if (az() < 0.6) ROCAS.pon(new T.IcosahedronGeometry(s, 0), '#ffffff', { x, y: y + s * 0.14, z, ry: az() * 6, sx: 1.3, sy: 0.8 }); else for (let i = 0; i < 2; i++) P.pon(new T.IcosahedronGeometry(mezcla(0.6, 1.05, az()), 1), ['#2c6a38', '#6faf4e'], { x: x + (az() - 0.5) * 1.6, y: y + 0.3, z: z + (az() - 0.5) * 1.2, sy: 0.75 }); }
}
/** El mercado del primer anillo: tres toldos. */
export function mercado() { for (const [g, c, d] of [[44, '#d9382f', 0], [38, '#f0a216', 1], [32, '#2f8a7c', 2]]) { const [x, z] = en(0, g, 8.8); puesto(x, PENAS[0].piso(x) + 0.05, z, Math.atan2(PENAS[0].cx - x, PENAS[0].cz - z) + Math.PI, c, d); } }
