// (651) La capital, la torre de los libros y la terraza de la corona, donde está la bandera de la meta.
import * as T from 'three';
import { prisma } from './camino.js';
import { ARO, caraPlana, tallada } from './canteria.js';
import { ANIL, BLANCA, farolon, FUEGOS, LIBRERIA, LIBROS, LIGERA, P, pano, PIEDRAS, PORTAL, REAL, S, TE, todos, torre, ventanita, VIDRIERA, VITRAL } from './taller.js';
import { mezcla, semilla } from './util.js';
/** El castillo: lo más alto y lo más claro. Nace de su peña, encima de la cascada: la fachada con su balcón entre dos agujas, la torre mayor atrás y las alas que bajan por la roca. */
export function capital() {
  const X = 37.4, Z = -15, y = 42.6, f = { de: BLANCA, tejas: REAL };
  torre(X + 4.6, Z - 1.6, 36, 49.4, 3.1, { ...f, techo: 4.8, n: 12, luces: 0 }); for (const a of [-0.5, 0.05, 0.6]) todos({ x: X + 4.6, y: 45.4, z: Z - 1.6, ry: a }, () => { S.bloque(1.3, 4.4, 0.24, '#f2dfb4', { y: 0.6, z: 3.02, r: 0.05 }); ventanita(0, 0.6, 3.18, 0.86, 3.7); });
  for (const a of [1.75, 2.6, 3.45, 4.3]) todos({ x: X + 4.6, y: 45.6, z: Z - 1.6, ry: a }, () => { S.bloque(1.2, 2.9, 0.24, '#f2dfb4', { z: 3.02, r: 0.05 }); ventanita(0, 0, 3.18, 0.8, 2.3); }); for (const a of [2.18, 3.02, 3.87]) todos({ x: X + 4.6, y: 44, z: Z - 1.6, ry: a }, () => S.bloque(0.9, 8, 1.1, BLANCA, { y: -1.4, z: 3.4, r: 0.08 }).bloque(1.1, 0.34, 1.3, '#f3dfae', { y: 2.7, z: 3.4, r: 0.05 }));
  todos({ x: X - 1.9, y: y - 0.6, z: Z, ry: Math.PI }, () => { for (const a of [-1.5, 1.5]) { S.bloque(1.3, 3.6, 0.24, '#f2dfb4', { x: a, y: 5.4, z: 0.5, r: 0.05 }); ventanita(a, 5.4, 0.66, 0.86, 3); } S.pon(new T.CylinderGeometry(0.95, 0.95, 0.24, 14), '#f2dfb4', { y: 9.6, z: 0.5, rx: Math.PI / 2 }); ventanita(0, 9.6, 0.66, 1.2, 1.2); for (const a of [-3, 0, 3]) S.bloque(0.9, 8.4, 1.2, BLANCA, { x: a, y: 0.4, z: 0.6, r: 0.08 }).bloque(1.1, 0.34, 1.4, '#f3dfae', { x: a, y: 4.7, z: 0.6, r: 0.05 }); });
  torre(X + 8, Z - 0.4, 43, 47.6, 1.05, { ...f, techo: 2.8, n: 8, luces: 1, ancha: 0.3 }); // la torre mayor y su hermana
  torre(X - 6.6, Z + 0.6, 33.6, 46.2, 1.95, { ...f, techo: 4, luces: 2, mira: -0.2 }); torre(X + 9, Z + 2.4, 31, 44.6, 1.6, { ...f, techo: 3.8, luces: 2, mira: 0.3 });
  todos({ x: X - 1.9, y: y - 0.6, z: Z }, () => {
    // Las alas, con almenas, y los contrafuertes que se agarran de la peña.
    for (const [a, w, h] of [[-4.6, 3.6, 3.4], [5.6, 4, 2]]) { S.bloque(w, h + 9, 3, BLANCA, { x: a, y: h / 2 - 4.5, z: 1.4, r: 0.1 }).bloque(w + 0.2, 0.4, 3.4, '#f3dfae', { x: a, y: h, z: 1.4, r: 0.06 }); for (let i = 0; i < 3; i++) S.bloque(0.75, 0.75, 0.5, BLANCA, { x: a + (i - 1) * 1.2, y: h + 0.55, z: 2.8, r: 0.06 }); ventanita(a, h - 1.9, 2.94, 0.7, 1.9); }
    // La fachada.
    S.bloque(6.2, 17.4, 6, BLANCA, { y: 0.1, z: 2.6, r: 0.12 }).pon(prisma(6.2, 3.7, 6), BLANCA, { y: 8.8, z: 2.6 }); for (const l of [-1, 1]) TE.bloque(Math.hypot(4.1, 3.1) + 0.6, 0.34, 7, REAL, { x: l * 1.72, y: 10.75, z: 2.7, rz: -l * Math.atan2(4.1, 3.1), r: 0.06 });
    P.bloque(6.5, 0.34, 6.3, '#e8b64a', { y: 8.7, z: 2.6, r: 0.06 }).cil(0.05, 0.05, 0.9, '#e8b64a', { y: 13.1, z: 5.7, n: 5 }).esfera(0.24, '#ffd873', { y: 13.6, z: 5.7, n: 8 });
    S.bloque(4.5, 5.1, 0.24, '#f2dfb4', { y: 6, z: 5.64, r: 0.05 }).pon(new T.CylinderGeometry(2.25, 2.25, 0.24, 22), '#f2dfb4', { y: 8.5, z: 5.64, rx: Math.PI / 2 }); VITRAL.m = P.m; VITRAL.caja(3.8, 4.9, 0.1, '#ffffff', { y: 6.05, z: 5.76 }).pon(new T.CircleGeometry(1.9, 22, 0, Math.PI), '#ffffff', { y: 8.5, z: 5.81 }); VIDRIERA.copy(new T.Vector3(0, 8.4, 5.8).applyMatrix4(P.m));
    for (const a of [-0.64, 0.64]) P.bloque(0.13, 5.6, 0.12, '#e8b64a', { x: a, y: 6.3, z: 5.86, r: 0.02 }); for (const h of [5.2, 6.9]) P.bloque(3.8, 0.12, 0.12, '#e8b64a', { y: h, z: 5.86, r: 0.02 }); P.torno([[0.92, -0.06], [1.06, -0.06], [1.06, 0.06], [0.92, 0.06], [0.92, -0.06]], '#e8b64a', { y: 8.6, z: 5.88, rx: Math.PI / 2, n: 18 });
    // El balcón, con su baranda dorada y dos paños.
    S.bloque(6.6, 0.5, 2.2, '#f3dfae', { y: 2.7, z: 6.4, r: 0.08 }).bloque(4.4, 0.7, 1.4, BLANCA, { y: 2.1, z: 6.1, r: 0.1 }); for (let i = 0; i <= 10; i++) P.bloque(0.12, 0.95, 0.12, '#e8b64a', { x: (i / 10 - 0.5) * 6.3, y: 3.4, z: 7.36, r: 0.02 }); P.bloque(6.6, 0.16, 0.2, '#ffd873', { y: 3.94, z: 7.36, r: 0.03 });
    for (const l of [-1, 1]) { pano(l * 2.3, 1.7, 5.7, 0.9, 2.4); farolon(l * 1.75, 0.6, 6, 0.24); }
    // La puerta mayor, arriba de tres gradas.
    S.bloque(3, 3.6, 0.3, '#f3dfae', { y: -1.4, z: 5.64, r: 0.05 }).pon(new T.CylinderGeometry(1.5, 1.5, 0.3, 14), '#f3dfae', { y: 0.4, z: 5.64, rx: Math.PI / 2 }); P.bloque(2.2, 3.4, 0.3, '#7a4526', { y: -1.4, z: 5.74, r: 0.04 }).pon(new T.CylinderGeometry(1.1, 1.1, 0.3, 14), '#7a4526', { y: 0.3, z: 5.74, rx: Math.PI / 2 }); for (let i = 0; i < 3; i++) S.bloque(4.2 + i * 0.8, 0.5, 1, BLANCA, { y: -3.2 - i * 0.45, z: 6 + i * 0.6, r: 0.05 });
  });
  for (const l of [-1, 1]) torre(X - 1.9 + l * 3.7, Z + 5.2, 35, 47.4, 1, { ...f, techo: 3.4, n: 8, luces: 2 }); // las dos agujas de la fachada
  // En el recodo de la subida, la atalaya de siempre.
  torre(1.2, -8.6, 34, 44.4, 1.7, { techo: 4, luces: 2, mira: -0.4, de: BLANCA, tejas: ANIL[1] });
}
/** La torre de los libros: alta, sola en su risco, con sus ventanales, el balcón y los libros abiertos que le dan vueltas. */
export function libreria() {
  const [x, z] = LIBRERIA, y = 34.4; torre(x, z, y - 3, y + 9.6, 2.5, { techo: 5, n: 12, luces: 0, tono: 1 });
  todos({ x, y, z }, () => {
    for (const a of [-1.62, 0.36, 0.88, 1.4, 2.35, 3.25, 4.15]) P.en({ ry: a }, () => { S.en({ ry: a }, () => S.bloque(1, 4.6, 0.2, '#fbf4e2', { y: 6.2, z: 2.46, r: 0.06 })); ventanita(0, 6.2, 2.58, 0.64, 4); for (const h of [5.2, 6.2, 7.2]) P.bloque(0.7, 0.1, 0.1, '#e8d5a6', { y: h, z: 2.62, r: 0.02 }); });
    // La repisa con su baranda da la vuelta entera, menos por donde está la puerta.
    const a0 = PORTAL.mira + 0.5, vuelta = ARO - 1; S.pon(tallada(new T.CylinderGeometry(3.5, 2.7, 0.6, 11, 1, false, a0, vuelta)), '#f6edd8', { y: 3 }); for (let i = 0; i < 14; i++) { const a = a0 + (i / 13) * vuelta; P.cil(0.06, 0.06, 0.8, '#e8b64a', { x: Math.sin(a) * 3.3, y: 3.7, z: Math.cos(a) * 3.3, n: 4 }); } P.tubo(Array.from({ length: 19 }, (_, i) => { const a = a0 + (i / 18) * vuelta; return [Math.sin(a) * 3.31, 4.13, Math.cos(a) * 3.31]; }), 0.09, '#e8b64a', { n: 5, tramos: 26 });
    P.en({ ry: PORTAL.mira }, () => { S.en({ ry: PORTAL.mira }, () => S.bloque(1, 2, 0.2, '#fbf4e2', { y: 8.1, z: 2.46, r: 0.06 })); ventanita(0, 8.1, 2.58, 0.64, 1.5); });
  });
  portal(x + Math.sin(PORTAL.mira) * PORTAL.lejos, z + Math.cos(PORTAL.mira) * PORTAL.lejos);
  const TAPAS = ['#b9482f', '#2f8a7c', '#d08a2c', '#8a3c62', '#2c4796', '#4f7a3a'], az = semilla(61);
  const NL = LIGERA() ? 8 : 12; for (let i = 0; i < NL; i++) { const t = i / NL, a = i * 2.4, r = mezcla(5.5, 4, t) + (az() - 0.5) * 0.6, h = mezcla(11, 16.2, t), k = mezcla(1.45, 1.02, az());
    LIBROS.push([new T.Matrix4().compose(new T.Vector3(x + Math.sin(a) * r, y + h, z + Math.cos(a) * r), new T.Quaternion().setFromEuler(new T.Euler(1 + (az() - 0.5) * 0.5, a + (az() - 0.5) * 0.7, (az() - 0.5) * 0.5, 'YXZ')), new T.Vector3(k, k, k)), TAPAS[i % 6], i / NL]); }
}
/** (680) La puerta de la torre, del alto de un vecino: un arco de piedra clara adosado al muro, con su umbral, su clave dorada y dos faroles. Las hojas las mueven los tres hermanos (tres.js). */
function portal(x, z) {
  const { mira, piso, arco: { w: W, h: H } } = PORTAL, az = semilla(83), c = () => ['#fbf4e2', '#f3e6c8', '#f8eed6'][(az() * 3) | 0];
  todos({ x, y: piso, z, ry: mira }, () => {
    for (const l of [-1, 1]) { for (let i = 0; i < 4; i++) S.bloque(0.72 + (i % 2) * 0.12, 0.7, 1.5, c(), { x: l * (W + 0.35), y: 0.3 + i * 0.68, z: -0.1, r: 0.06 }); P.bloque(0.98, 0.16, 1.66, '#e8b64a', { x: l * (W + 0.36), y: H - W + 0.06, z: -0.1, r: 0.03 }); }
    for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * Math.PI, k = i === 4; (k ? P : S).en({ x: Math.cos(a) * (W + 0.36), y: H - W + 0.1 + Math.sin(a) * (W + 0.36), z: -0.1, rz: a - Math.PI / 2 }, () => (k ? P : S).bloque(0.62, k ? 0.92 : 0.72, k ? 1.66 : 1.5, k ? '#e8b64a' : c(), { r: 0.06 })); }
    const f = new T.Shape(); f.moveTo(-W - 0.1, -0.3); f.lineTo(W + 0.1, -0.3); f.lineTo(W + 0.1, H - W + 0.1); f.absarc(0, H - W + 0.1, W + 0.1, 0, Math.PI, false); P.pon(new T.ShapeGeometry(f, 12), '#0e1219', { z: -0.62 });
    S.bloque(3.3, 1, 2.3, '#e6d6b4', { y: -0.5, z: 0.35, r: 0.08 });
    for (const l of [-1, 1]) { P.bloque(0.1, 0.1, 0.5, '#5a4a40', { x: l * (W + 0.4), y: 3.35, z: 0.85 }); farolon(l * (W + 0.4), 3, 1.05, 0.2); }
  });
}
/** Un libro abierto: dos tapas y sus hojas, que se levantan hacia el lomo. */
export function libro(m, hojas, c) { for (const l of [-1, 1]) { if (hojas) for (let i = 0; i < 3; i++) m.caja(0.94 - i * 0.05, 0.09, 1.3, '#fff8e6', { x: l * 0.5, y: 0.1 + i * 0.075, rz: l * (0.2 + i * 0.05) }); else m.caja(1.06, 0.09, 1.5, c, { x: l * 0.53, y: 0.02, rz: l * 0.2 }); } if (!hojas) m.caja(0.22, 0.1, 1.5, c, { y: -0.08 }); }
/** La cumbre: la terraza de la corona. Siete puntas de piedra con su remate dorado, más altas atrás; adelante y por la izquierda, por donde llega el camino, queda abierta. */
export function corona(b, ha, o) {
  todos({ x: o.x, y: o.y, z: o.z }, () => {
    S.pon(caraPlana(5.1, 4.7, 1.5, 18), PIEDRAS[2], { y: -0.72, sz: 0.86 }).pon(caraPlana(5.3, 5.1, 0.24, 18), '#fbf4e2', { y: 0.02, sz: 0.86 });
    const N = 5, en1 = (i) => mezcla(0.12, 1.5, i / (N - 1)), R = 4.6; /* se abren a la derecha: detrás de la bandera, solo cielo */
    for (let i = 0; i < N; i++) { const a = en1(i), h = [2.6, 3.4, 3, 2.3, 1.6][i], x = Math.cos(a) * R, z = -Math.sin(a) * R * 0.86; S.pon(caraPlana(0.4, 0.66, h, 6), '#fbf4e2', { x, y: h / 2, z }); P.pon(tallada(new T.ConeGeometry(0.56, 1.3, 6, 1)), ['#d99a2e', '#ffd873'], { x, y: h + 0.5, z }); farolon(x, h + 1.16, z, 0.19); }
    for (let i = 0; i + 1 < N; i++) { const a = (en1(i) + en1(i + 1)) / 2, x = Math.cos(a) * R, z = -Math.sin(a) * R * 0.86, ry = Math.atan2(-Math.cos(a), Math.sin(a)); S.bloque(1.62, 1.15, 0.42, PIEDRAS[0], { x, y: 0.6, z, ry, r: 0.06 }); P.bloque(1.66, 0.16, 0.5, '#e8b64a', { x, y: 1.24, z, ry, r: 0.04 }); }
    // El catalejo de quien mira las estrellas.
    S.pon(caraPlana(2.5, 1.5, 1.9, 12), PIEDRAS[2], { x: 5.1, y: -0.92, z: 2 }).pon(caraPlana(2.66, 2.5, 0.24, 12), '#fbf4e2', { x: 5.1, y: 0.02, z: 2 }); // su balcón, a la derecha
    P.en({ x: 6.7, z: 2.3 }, () => { for (const a of [0.4, 2.5, 4.6]) P.tubo([[0, 1.9, 0], [Math.cos(a) * 0.8, 0.1, Math.sin(a) * 0.8]], 0.07, '#7a4f30', { n: 5, tramos: 2 }); P.en({ y: 2.05, rz: 0.55, ry: -0.5 }, () => P.cil(0.2, 0.27, 1.9, '#e8b64a', { rz: -Math.PI / 2, n: 12 }).cil(0.31, 0.31, 0.24, '#2c4796', { x: 0.9, rz: -Math.PI / 2, n: 12 })); });
  });
  { const p = [o.x - 4.3, o.y, o.z - 1.2]; P.torno([[0, 0], [0.42, 0], [0.3, 0.3], [0.22, 0.9], [0.3, 1.1], [0.8, 1.5], [0.86, 1.68], [0.76, 1.66], [0, 1.5]], '#8a6a3a', { x: p[0], y: p[1], z: p[2], n: 12 }); const q = new T.Vector3(p[0], p[1] + 1.55, p[2]); q.a = -99; q.s = 0.8; FUEGOS.push(q); } // el brasero al pie de la bandera: siempre encendido, porque es la meta
  b.push([o.x - 3.4, o.y, o.z - 2.8, 8.3, 1.35, '#ffb43c']); ha.push([o.x, o.y + 1.6, o.z + 1, 4]);
}
