// (662) El pueblo del mundo remendado: un barrio de cada mundo alrededor de la plaza de siempre. Nadie se muda y no falta ningún lugar; las casas están en casas.js. Toma el lugar de ../aldea.js, y de
// ella saca lo que aquí solo cambia de color: el techo de teja, verde; los colores de lo demás, en tintes.js.
import * as T from 'three';
import * as teja from '../aldea.js';
import { casaDeAdobe, casaDelPuerto, casaDeNieve, casaDeRama, torreDeCiudad } from './casas.js';
import { casa as casaDePizarra } from './pizarra.js';
import { follaje, PISO } from './pueblo.js';
import { nieveDelBordillo } from './suelo-plaza.js';
import { altura } from './terreno.js';
import { traduce, viste } from './tinta.js';
import { LAZO } from './tres-plano.js';
import { mezcla, semilla } from './util.js';

export { baranda, chimeneaDe, cocheDeBomberos, cuerpo, EMPINA, faldon, ojo, portal } from '../aldea.js';
const VERDES = ['#2a7a58', '#236b4c', '#338a66', '#1d5c41', '#3d9a74'], MORADAS = ['#5b4aa8', '#6d5abb', '#4c3d92', '#7a68c8', '#54439c'], HILO = '#7dffc0';
/** De qué mundo es cada casa, por su semilla. La fila de atrás se ve por encima de la de adelante: ahí van las altas. */
const BARRIO = { 2: casaDeAdobe, 3: casaDelPuerto, 5: casaDelPuerto, 6: casaDeNieve, 7: torreDeCiudad, 8: torreDeCiudad, 9: casaDeRama, 11: casaDeAdobe, 13: casaDeRama, 14: casaDeNieve };

/** Lo que se ponga dentro de `f` toma, además del color que ya le toque, el de `de`. */
const conColor = (m, de, f) => { const antes = m.tinte, t = traduce((c) => de[c] ?? c); m.tinte = antes ? (c) => antes(t(c)) : t; f(); m.tinte = antes; };
/** El tejado de siempre, de teja verde con la orilla dorada; el de la escuela (semilla 57, y la de «Los vecinos»), morado. */
export function tejado(m, w, d, alto, o = {}) {
  const lila = o.semi === 57 || o.de === 'escuela';
  conColor(m, { '#8c4a33': lila ? '#3c2f78' : '#3b5a4b' }, () => teja.tejado(m, w, d, alto, { ...o, tonos: lila ? MORADAS : (o.tonos ?? VERDES), orilla: lila ? '#3c2f78' : (o.orilla ?? '#e9b95a') }));
}
export const casa = (m, v, o) => (BARRIO[o.semi] ?? casaDePizarra)(m, v, { ...o, extra: o.extra && ((q) => viste('letreros', [m], () => o.extra(q))) });
export const remate = (m, R, F) => { conColor(m, { '#e8894c': '#2a8a60', '#c4602f': '#e9b95a' }, () => teja.remate(m, R, F)); return 0; };
/** El techo del kiosco, de gajos: uno de cada mundo, entre crema y crema. */
const GAJOS = ['#2a8a60', '#3d62b4', '#e2735a', '#7a55b0', '#3fa9a5', '#e9b95a', '#4a4048', '#5d8a3a'];
export const KIOSCO = { ...teja.KIOSCO, borde: '#f1b250', sello: retal, gajo: (i) => (i % 2 ? '#f3e2bd' : GAJOS[i / 2]) };
export const LOZA = { lados: 4, esmalte: '#365565', canto: '#23887e', tabla: '#965a42', hierro: '#354459' };
/** Una pieza de otro barrio, con su ribete y los cuatro puntos que la sujetan. */
function retal(m, i) {
  m.en({ rz: Math.PI / 4 }, () => {
    m.caja(0.43, 0.43, 0.09, '#fff2d2', { z: -0.01 });
    m.caja(0.325, 0.325, 0.026, GAJOS[(i + 3) % GAJOS.length], { z: 0.046 });
    for (const d of [-0.13, 0.13]) {
      m.caja(0.05, 0.14, 0.024, '#fff2d2', { x: d, z: 0.07 });
      m.caja(0.14, 0.05, 0.024, '#fff2d2', { y: d, z: 0.07 });
    }
  });
}

const { PI, sin } = Math, CABO = '#ead6a6', haciaMi = new T.Vector3(0, 0, 1), giro = new T.Quaternion(), angulos = new T.Euler();
/** El giro que pone de cara a `n` lo que mira al frente. */
const mirando = (n) => { angulos.setFromQuaternion(giro.setFromUnitVectors(haciaMi, new T.Vector3(...n).normalize()), 'YXZ'); return { rx: angulos.x, ry: angulos.y, rz: angulos.z }; };
/** Cómo se agarra la punta de una cuerda en `p`. Devuelve por dónde va hasta quedar en el aire. */
const PUNTA = {
  /** El hoyo con su aro de latón, por donde entra en la tela, que mira a `n`. Va por encima de ella hasta la orilla, `o`. */
  ojal(m, p, n, o) {
    m.en({ x: p[0], y: p[1], z: p[2], ...mirando(n) }, () => m.pon(new T.CircleGeometry(0.14, 9), '#3a2a22', { z: 0.06 }).pon(new T.TorusGeometry(0.155, 0.05, 4, 10), '#ffce5a', { z: 0.055 }));
    return [p, ...[[0.09, 0.08], [0.24, 0.12], [1, 0.1]].map(([t, k]) => p.map((q, i) => mezcla(q, o[i], t) + n[i] * k))];
  },
  /** Un aro clavado en lo que mira a `n`, y ella anudada, con su cabo suelto. */
  argolla(m, p, n) {
    const q = p.map((v, i) => v + n[i] * 0.14);
    m.en({ x: p[0], y: p[1], z: p[2], ...mirando(n) }, () => m.cil(0.1, 0.1, 0.05, '#c98f34', { rx: PI / 2, n: 7 }).pon(new T.TorusGeometry(0.12, 0.036, 4, 9), '#ffce5a', { z: 0.1, ry: PI / 2 }));
    m.esfera(0.11, CABO, { x: q[0], y: q[1], z: q[2] + 0.02, sy: 0.85, n: 7, m: 5 }).tubo([[q[0], q[1], q[2] + 0.04], [q[0] + 0.05, q[1] - 0.18, q[2] + 0.1], [q[0] + 0.02, q[1] - 0.36, q[2] + 0.07]], (t) => 0.036 + 0.018 * t, CABO, { n: 4, tramos: 3, tapas: false });
    return [q];
  },
  /** Dos vueltas a algo redondo que crece hacia `n`: de radio `r`, y sale por `de`. */
  vuelta(m, p, n, r, de) { m.en({ x: p[0], y: p[1], z: p[2], ...mirando(n) }, () => { for (const z of [-0.06, 0.07]) m.pon(new T.TorusGeometry(r, 0.058, 4, 14), z > 0 ? CABO : '#cfb27a', { z }); }); return [de]; },
};
/** Un punto de la vela del puerto: a `x` de su centro y a `u` de la cumbrera al alero (casas.js: `lona`). */
const vela = (x, u) => { const k = (x / 3.007) ** 2, a = 2.818 + 0.34 * k; return [x - 25.8, 2.774 + a + (0.16 * k - 0.02 - a) * u - 0.3 * sin(PI * u), 91.4 + 2.78 * u]; };
/** Un ojal en la vela, del lado `s`; y una argolla en la pizarra de la librería. */
const enVela = (s, u) => ['ojal', vela(s * 2.45, u), new T.Vector3(-0.14 * s, 1, 1.065 + 0.34 * Math.cos(PI * u)).normalize().toArray(), vela(s * 3.04, u)], enPizarra = (u) => ['argolla', [-21.51 - 0.478 * u, 6.17 - 3.47 * u, 90.38 + 2.627 * u], [-0.14, 0.6, 0.79]];
/** Las cuerdas, dos puntas cada una y lo que cuelga. Por entre la ceiba y la panadería se sale de la plaza a pie: ahí van por encima de cualquier sombrero. */
const CUERDAS = [
  [['vuelta', [-39.2, 4.42, 91.2], [0, 1, 0.07], 0.95, [-38.4, 4.42, 91.75]], ['argolla', [-35.42, 4.36, 92.53], [0, 0, 1]], 0.12],
  [['vuelta', [-37.86, 5.25, 91.4], [0.76, 0.64, 0.1], 0.45, [-37.65, 5.2, 91.8]], ['argolla', [-35.5, 5.8, 92.62], [0, 0, 1]], 0.14],
  // De la panadería a la vela: del pilar, del pretil, del horno y de su chimenea.
  [['argolla', [-30.02, 3.1, 94.4], [0, 0, 1]], enVela(-1, 0.8), 0.14],
  [['argolla', [-30.12, 3.93, 93.5], [0, 1, 0]], enVela(-1, 0.54), 0.12],
  [['argolla', [-30.44, 4.55, 92.11], [0.75, 0.55, 0.37]], enVela(-1, 0.3), 0.14],
  [['vuelta', [-31.28, 5.42, 91.5], [0, 1, 0.07], 0.3, [-31.02, 5.42, 91.66]], enVela(-1, 0.09), 0.2],
  // De la vela a la librería.
  ...[[0.8, 0.8], [0.54, 0.57], [0.3, 0.34], [0.09, 0.11]].map(([a, b]) => [enVela(1, a), enPizarra(b), 0.12]),
];
/** Las casas de la plaza, cosidas unas con otras: cuerdas de dos hebras que cuelgan de techo a techo, y el hilo de luz que va de una a otra y las aprieta. */
function cosidas(m, v) {
  const n = 5, medio = CUERDAS.map(([a, b, cae]) => {
    const [A, B] = [a, b].map(([como, ...q]) => PUNTA[como](m, ...q)), en = (t) => A.at(-1).map((q, i) => mezcla(q, B.at(-1)[i], t) - (i === 1 ? cae * 4 * t * (1 - t) : 0));
    m.tubo([...A, ...[0.25, 0.5, 0.75].map(en), ...B.reverse()], 0.058, (_x, _y, _z, i) => (((i % (n + 1)) % n) + 2 * Math.floor(i / (n + 1))) % n < 2 ? '#a98a52' : '#f0dfb4', { n, tramos: 18, tapas: false });
    return en;
  });
  for (const de of [[0, 1], [2, 3, 4, 5], [6, 7, 8, 9]]) v.tubo(de.flatMap((k, i) => { const [x, y, z] = medio[k](i % 2 ? 0.62 : 0.4), s = i % 2 ? 0.05 : -0.05; return [[x - s, y - 0.09, z + 0.07], [x + s, y + 0.09, z + 0.07]]; }), 0.04, HILO, { n: 5, tramos: 14 });
}
/** Las capitas de los oseznos, tendidas en el patio de la escuela: el lazo va alto, que por debajo se pasa. (686) En medio, la grande, que casi llega al suelo: detrás se esconde el chiquitín de los tres hermanos. Las otras van chicas y junto a su poste, que al asomarse no le caigan en la cabeza. */
function capitas(m) {
  const { a: A, b: B, alto: H } = LAZO, ya = altura(...A), yb = altura(...B), hacia = Math.atan2(A[1] - B[1], B[0] - A[0]), en = (t) => [mezcla(A[0], B[0], t), mezcla(ya, yb, t) + H - 0.8 * t * (1 - t), mezcla(A[1], B[1], t)];
  for (const [[x, z], y] of [[A, ya], [B, yb]]) m.cil(0.1, 0.075, H + 0.3, '#8a5f3a', { x, y: y + H / 2 + 0.02, z, n: 7 }).esfera(0.13, '#e9b95a', { x, y: y + H + 0.2, z, n: 8 });
  m.tubo([0, 0.25, 0.5, 0.75, 1].map(en), 0.03, '#f3e2bd', { n: 4, tramos: 10 });
  const capa = new T.Shape([[-0.18, 0], [0.18, 0], [0.37, -0.8], [0.13, -0.72], [-0.11, -0.84], [-0.37, -0.76]].map((q) => new T.Vector2(...q)));
  [[0.06, '#c4423a'], [0.15, '#e9b95a'], [0.85, '#7a55b0'], [0.94, '#3d62b4']].forEach(([t, c]) => { const [x, y, z] = en(t); m.placa(capa, 0.05, c, { x, y, z, ry: hacia }); });
  // La grande: con sus pliegues, el cuello, un broche y el pespunte de la orilla.
  const [x, y, z] = en(0.5), N = 16, F = 5, al = y - altura(x, z) - 0.42, P = [], I = [], C = [], col = ['#2a8a60', '#37a374', '#1f7350'].map((c) => new T.Color(c));
  for (const l of [1, -1]) { const b = P.length / 3; for (let j = 0; j <= F; j++) for (let i = 0; i <= N; i++) { const u = (i / N) * 2 - 1, w = j / F; P.push(u * (0.74 + 0.44 * w), -al * w - 0.08 * w * Math.cos(u * 9), l * 0.03 + 0.13 * w * Math.sin(u * 11)); C.push(col[Math.sin(u * 11) * l > 0.4 ? 1 : Math.sin(u * 11) * l < -0.5 ? 2 : 0]); } for (let j = 0; j < F; j++) for (let i = 0; i < N; i++) { const p = b + j * (N + 1) + i, q = p + N + 1; I.push(...(l > 0 ? [p, q, p + 1, p + 1, q, q + 1] : [p, p + 1, q, p + 1, q + 1, q])); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  m.pon(g, (_x, _y, _z, i) => C[i], { x, y, z, ry: hacia });
  m.en({ x, y, z, ry: hacia }, () => { m.tubo([[-0.76, 0.02, 0.02], [0, -0.02, 0.06], [0.76, 0.02, 0.02]], 0.1, '#e9b95a', { n: 6, tramos: 8 }).torno([[0, 0], [0.2, 0], [0.2, 0.07], [0, 0.09]], '#f3d58a', { y: -0.05, z: 0.13, rx: Math.PI / 2, n: 12 }); for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 4.5 - 1; m.bloque(0.15, 0.05, 0.03, '#f7e8c2', { x: u * 1.13, y: -al + 0.2 - 0.08 * Math.cos(u * 9), z: 0.06 + 0.12 * Math.sin(u * 11), r: 0.01 }); } });
}
/** (666) Una rama más de la ceiba, hacia la plaza: de ella cuelga quien trepa cuando el cartero le alcanza una carta (guiones-diez.js: `RAMA`). Sin ella, su hilo salía del aire. */
function ramaAlta(m, hojas) {
  m.tubo([[-38.8, PISO + 4.5, 91.7], [-37.8, PISO + 6.2, 93.4], [-36.6, PISO + 7.2, 95.6], [-35.5, PISO + 7.5, 97.4]], (t) => 0.38 - 0.24 * t, '#8f7760', { n: 8, tramos: 12 });
  for (const [x, y, z, r, s] of [[-35.5, 7.7, 97.5, 0.95, 1], [-36.3, 7.9, 96.3, 1.15, 2], [-34.9, 7.9, 96.7, 0.8, 3], [-37.2, 8.1, 95, 1.3, 4]]) follaje(hojas, x, PISO + y, z, r, ['#3d7f3f', '#7fb552'], s);
}
export const adornaPlaza = (m, v, _hal, hojas) => { cosidas(m, v); nieveDelBordillo(m); capitas(m); ramaAlta(m, hojas); }, adornaEscuela = (_m, _W, _D) => {};

/** Piedra y pizarra del reino: el cuartel, su torre y el palomar (668). */
export const PIEDRA = ['#c9c2b0', '#b9b1a0', '#d6cfbd', '#aba392'], PIZARRA = ['#3f5f94', '#4a6da6', '#36527f', '#5479b2'];
/** Los sillares que se ven en las esquinas. */
export function esquinas(m, { w, d, h }, tonos, az) { for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < h / 0.52; i++) m.bloque(i % 2 ? 0.7 : 0.46, 0.46, i % 2 ? 0.46 : 0.7, tonos[Math.floor(az() * tonos.length)], { x: a * (w / 2 - (i % 2 ? 0.2 : 0.09)), y: 0.26 + i * 0.52, z: b * (d / 2 - (i % 2 ? 0.09 : 0.2)), r: 0.06 }); }
/** (668) La torre del cuartel, hasta la altura `y`: de piedra, con su pendón rojo; y su punta de pizarra. */
export function torreDeVigia(m, y) {
  const crema = '#fff4de', forma = (l) => new T.Shape(l.map((q) => new T.Vector2(...q)));
  m.caja(2.1, y + 1.5, 2.1, PIEDRA[1], { y: (y - 1.5) / 2 });
  esquinas(m, { w: 2.1, d: 2.1, h: y - 0.2 }, PIEDRA, semilla(77));
  m.placa(forma([[-0.42, 0], [0.42, 0], [0.42, -1.5], [0, -1.95], [-0.42, -1.5]]), 0.05, '#d9402f', { y: 5.4, z: 1.1 }).placa(forma([[-0.42, 0], [0.42, 0], [0.42, -0.2], [-0.42, -0.2]]), 0.08, '#ffc94d', { y: 5.5, z: 1.1 });
  m.bloque(2.4, 0.3, 2.4, crema, { y: 8.1, r: 0.06 }).bloque(2.3, 0.26, 2.3, crema, { y: 5.7, r: 0.06 });
}
export const puntaDeVigia = (m) => m.pon(new T.ConeGeometry(1.9, 1.5, 4, 1), '#3f5f94', { y: 10.5, ry: Math.PI / 4 });
