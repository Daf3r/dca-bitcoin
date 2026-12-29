// Las fiestas de agosto en la tortuga: la carroza es una lancha llena de flores (la primera de San Salvador, en 1809, tenía forma de barco), la rueda lleva conchas por asientos y el papel picado va del arrecife a la aleta alzada: ella sostiene la cuerda.
import { ALETA_ALZADA, altura, ARO, arma, AZUL, banderin, boya, cos, CREMA, cuerda, enCapa, flor, hypot, manta, mallaDeTela, MAR, max, mezcla, min, Modelo, MORADO, NARANJA, ORO, papelPicado, perlas, PI, ROJO, semilla, sin, T, U, valva, VERDE } from './fiestas-comun.js';
import { lancha } from './pueblo-agua.js';
export const TONOS = ['#ff7a2a', '#17a89c', '#ffc22e', '#ef4f8c', '#5cb85c', '#8a5bd0', '#ff5a48', '#3f8fe0'];
/** La carroza: una lancha sobre troncos con ruedas de boya, el trono de concha, un arco de flores y banderitas. Mide 8.4 × 5.6 × 3 m. Mira a +z; la proa, a la derecha. */
export function carroza() {
  const m = new Modelo(), v = new Modelo(), t = new Modelo(), lu = [], az = semilla(8);
  // Las ruedas: cuatro boyas grandes con su eje.
  for (const x of [-2.3, 2.1]) for (const z of [-1.15, 1.25]) m.en({ x, y: 0.62, z }, () => { m.torno([[0, -0.2], [0.5, -0.2], [0.62, -0.1], [0.62, 0.1], [0.5, 0.2], [0, 0.2]], (_x, _y, _z) => ROJO, { rx: PI / 2, n: 18 }); m.torno([[0.0, 0.21], [0.42, 0.21]], CREMA, { rx: PI / 2, n: 14 }); for (let i = 0; i < 5; i++) m.bloque(0.12, 0.8, 0.08, ORO, { rz: (i * PI) / 5, z: 0.22, r: 0.02 }); m.esfera(0.14, ORO, { z: 0.26, n: 7 }); });
  m.en({ y: 1.62 }, () => lancha(m, { L: 3.9, A: 1.42, H: 1.15, C: ['#f0705a', CREMA, '#17a89c'], llena: 0.12, bancas: false, lados: 30 }));
  m.bloque(5.6, 0.14, 2.1, [MAR.tronco2, MAR.tronco3], { y: 1.8, r: 0.04 });
  // El faldón de papel, que tapa los ejes, colgado de su cordel, y su orilla de flores sobre la borda.
  m.tubo([[-3.55, 1.34, 1.3], [-3.3, 1.33, 1.58], [0, 1.31, 1.6], [3.1, 1.33, 1.58], [3.4, 1.34, 1.3]], 0.035, MAR.soga2, { n: 4, tramos: 20 }); for (const x of [-3.2, -1.6, 0, 1.6, 3.0]) m.tubo([[x, 1.66 + 0.02 * x * x, 1.44 - 0.03 * x * x], [x, 1.32, 1.6]], 0.03, MAR.soga2, { n: 4, tramos: 2 });
  for (let i = 0; i < 9; i++) papelPicado(t, -3.1 + i * 0.76, 1.32, 1.62 - 0.05 * (i % 2), 1, 0, 0.74, 0.86, TONOS[i % 8], i);
  for (let i = 0; i < 15; i++) flor(m, -3.5 + i * 0.5, 1.98 + 0.08 * (Math.abs(i - 7) / 7) ** 3, 1.4 - 0.75 * (Math.abs(i - 7) / 7) ** 4, 0.33 + 0.07 * (i % 3), [NARANJA, '#ff6fa6', CREMA, ORO, '#a77be0'][i % 5], i % 5 === 3 ? ROJO : ORO, { rx: 1.05, doble: i % 2 === 0, n: 7 });
  // El trono: un abanico grande de pie, con su asiento.
  m.en({ x: -1.5, y: 1.85, z: -0.75, rx: -0.06 }, () => valva(m, { alto: 3.5, ancho: 1.12, rayos: 11, n: 3, filas: 7, hondo: 0.16, C: ['#ef6a8a', CREMA, ORO, '#ffd9d0'] })); m.bloque(1.5, 0.75, 0.9, ['#17807c', '#25a79c'], { x: -1.5, y: 2.2, z: -0.2, r: 0.14 }).bloque(1.4, 0.18, 0.86, ROJO, { x: -1.5, y: 2.62, z: -0.2, r: 0.08 });
  for (let i = 0; i < 9; i++) { const a = -1.05 + i * 0.2625, r = 3.62; lu.push([-1.5 + sin(a) * r, 1.9 + cos(a) * r, -0.62, 0.13, i % 2 ? '#ffe2a0' : '#ff9d8c', 5]); }
  // El arco de proa a popa, con flores y tiras de papel.
  const arc = (u) => [mezcla(-3.7, 3.55, u), 2.2 + 3.5 * sin(PI * u) ** 0.62, -0.25]; m.tubo(Array.from({ length: 13 }, (_, i) => arc(0.36 + (i / 12) * 0.62)), 0.09, VERDE, { n: 5, tramos: 22 });
  for (let i = 0; i < 13; i++) { const [x, y, z] = arc(0.38 + (i / 12) * 0.6); flor(m, x, y, z + 0.14, i % 2 ? 0.38 : 0.28, [ORO, '#ff6fa6', NARANJA, CREMA][i % 4], i % 4 ? ORO : ROJO, { rx: 1.45, doble: i % 2 === 1, n: 7 }); lu.push([x + 0.2, y - 0.25, z + 0.3, 0.1, '#ffe2a0', 5]); }
  for (let i = 0; i < 5; i++) { const [x, y, z] = arc(0.5 + i * 0.085); banderin(t, x, y - 0.2, z + 0.06, 1, 0, 0.55, 0.8, TONOS[(i * 3) % 8], true); }
  // El mascarón: una tortuguita de madera pintada.
  m.en({ x: 3.95, y: 2.42, z: 0, ry: PI / 2, rx: -0.2, s: 1.0 }, () => { m.esfera(0.42, '#4f86c6', { z: 0.32, sy: 0.88, n: 12 }).esfera(0.62, [MAR.carey2, '#25a79c'], { z: -0.3, sy: 0.62, sz: 1.05, n: 12 }); for (const s of [-1, 1]) m.esfera(0.09, '#241a18', { x: 0.2 * s, y: 0.1, z: 0.66, n: 6 }).esfera(0.035, '#ffffff', { x: 0.2 * s + 0.03, y: 0.14, z: 0.74, n: 5 }).esfera(0.09, '#ff9d92', { x: 0.3 * s, y: -0.06, z: 0.6, sz: 0.5, n: 6 }); m.tubo([[-0.16, -0.12, 0.69], [0, -0.18, 0.73], [0.16, -0.12, 0.69]], 0.022, '#241a18', { n: 4, tramos: 6 }); });
  // La lanza para jalar.
  m.tubo([[3.5, 1.3, 0.1], [5.0, 0.95, 0.35], [6.0, 1.25, 0.5]], 0.05, MAR.soga2, { n: 5, tramos: 8 }); void [az, v, max, min];
  const G = arma(m, null); G.add(mallaDeTela(t), perlas(lu)); return enCapa(G);
}
/** La rueda: doce conchas colgadas de un aro doble, sobre dos patas de tronco. Mide 15 m de alto. Da una vuelta en 72 segundos. */
export function ruedaDeConchas() {
  const R = 6.2, m = new Modelo(), g = new Modelo(), a = new Modelo(), lu = [], N = 10;
  for (const z of [-1.1, 1.1]) for (const s of [-1, 1]) m.tubo([[s * 4.1, -0.6, z * 1.7], [s * 2.0, 3.8, z * 1.3], [0, 7.6, z]], 0.24, MAR.tronco, { n: 6, tramos: 6 }); for (const z of [-1.86, 1.86]) m.bloque(8.8, 0.3, 0.3, MAR.tronco2, { y: 0.2, z, r: 0.05 }); m.cil(0.26, 0.26, 2.9, MAR.tronco2, { y: 7.6, rx: PI / 2, n: 9 });
  m.bloque(10, 0.5, 5.2, [MAR.tronco2, MAR.tronco3], { y: 0.0, r: 0.1 });
  for (const z of [-0.85, 0.85]) { g.pon(new T.TorusGeometry(R, 0.12, 5, 40), (x, y) => (Math.floor((Math.atan2(y, x) / ARO + 1) * 20) % 2 ? '#f0705a' : CREMA), { z }).pon(new T.TorusGeometry(R * 0.52, 0.08, 4, 26), '#17a89c', { z }); for (let i = 0; i < N; i++) { const q = (i / N) * ARO; g.cil(0.06, 0.06, R, i % 2 ? ORO : '#17a89c', { x: cos(q) * R * 0.5, y: sin(q) * R * 0.5, z, rz: q - PI / 2, n: 4 }); } g.en({ z: z * 1.12, rx: z < 0 ? PI : 0 }, () => { for (let k = 0; k < 6; k++) g.en({ rz: (k * PI) / 3 }, () => valva(g, { alto: 1.35, ancho: 0.55, rayos: 3, filas: 3, n: 3, orejas: false, C: [MAR.coral, CREMA, ORO, MAR.rosa] })); }); }
  valva(a, { alto: 1.5, ancho: 1.15, rayos: 7, filas: 4, n: 2, hondo: 0.42, orejas: false, C: ['#ffffff', '#fff3e0', '#fff3e0', '#fff0e8'] }); for (const d of [false, true]) a.pon(...manta(3, 14, (i, j) => { const q = (j / 14) * ARO, r = [0.2, 0.72, 0.92, 0.8][i]; return [sin(q) * r, [-0.05, 0.02, 0.42, 0.4][i] - 0.05, cos(q) * r * 0.75 + 0.35, i === 2 ? CREMA : '#f3f3f3']; }, d)); a.cil(0.03, 0.03, 1.3, '#8a6a4a', { y: 0.95, x: 0.72, z: 0.3, n: 4 }).cil(0.03, 0.03, 1.3, '#8a6a4a', { y: 0.95, x: -0.72, z: 0.3, n: 4 });
  a.cil(0.05, 0.05, 1.5, '#8a6a4a', { y: 1.6, z: 0.33, rz: PI / 2, n: 6 }).cil(0.07, 0.07, 1.86, '#a07c52', { y: 1.6, z: 0.35, rx: PI / 2, n: 7 }); // el eje que la cuelga de los dos aros
  const G = arma(m), gira = arma(g), ag = a.geometria(), con = new T.InstancedMesh(ag, G.children[0].material, N), M = new T.Matrix4(), C = new T.Color(), eje = new T.Group(); con.castShadow = true; con.frustumCulled = false;
  for (let i = 0; i < N; i++) con.setColorAt(i, C.set(TONOS[i % 8])); for (let i = 0; i < 40; i++) { const q = (i / 40) * ARO; lu.push([cos(q) * (R + 0.18), sin(q) * (R + 0.18), 0.95, 0.17, i % 2 ? '#ffe2a0' : TONOS[(i / 2) % 8], 5]); }
  eje.position.y = 7.6; eje.add(gira, perlas(lu, { fuerza: 0.5 })); G.add(eje, con);
  G.userData.mueve = (t) => { const w = (t * ARO) / 72; eje.rotation.z = w; for (let i = 0; i < N; i++) { const q = w + (i / N) * ARO + 0.16; con.setMatrixAt(i, M.makeTranslation(cos(q) * R, 7.6 + sin(q) * R - 1.6, -0.35)); } con.instanceMatrix.needsUpdate = true; }; G.userData.mueve(2); return enCapa(G);
}
/** Una lancha de fiesta en la bahía: su palo, su arco de banderines y luces. */
export function lanchaDeFiesta(m, t, lu, [x, y, z], ry, s, k) { const o = { x, y, z, ry, s }; m.en(o, () => t.en(o, () => { m.en({ y: 0.45 }, () => lancha(m, { L: 2.6, A: 0.95, H: 0.85, C: [TONOS[k % 8], CREMA, TONOS[(k + 3) % 8]], lados: 18 })); m.cil(0.06, 0.08, 4.35, MAR.tronco2, { y: 1.825, n: 5 }); boya(m, 0, 4.1, 0, 0.2, ROJO); for (const l of [-1, 1]) cuerda(m, [0, 3.95, 0], [l * 2.7, 0.95, 0], 0.18, 0.62, (a, b, c, i) => banderin(t, a, b, c, l * 0.66, 0, 0.5, 0.66, TONOS[(i * 2 + k) % 8]), { r: 0.025, tramos: 6 }); for (const l of [-1, 1]) for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5, p = new T.Vector3(l * 2.7 * u, mezcla(3.95, 0.95, u) - 0.7 * u * (1 - u), 0.12).applyMatrix4(m.m); lu.push([p.x, p.y, p.z, 0.16 * s, i % 2 ? '#ffe2a0' : TONOS[(i + k) % 8], 5]); } })); }
/** Dónde va la rueda: en el agua baja, a la izquierda de la aleta que baja, detrás de la vía. */
export const RUEDA = { x: -52, z: 14, ry: 0.35, s: 1.25 };
export function agostoEnLaTortuga() {
  const G = new T.Group(), m = new Modelo(), t = new Modelo(), lu = [], P = (x, z, y) => [x, y, z], asta = (x, z, h) => { const y = altura(x, z); if (!puestas.has(x)) { puestas.add(x); m.tubo([[x, y - 0.6, z], [x + 0.05, y + h * 0.5, z], [x, y + h, z]], (u) => 0.2 - 0.08 * u, MAR.tronco, { n: 6, tramos: 5 }); boya(m, x, y + h + 0.35, z, 0.42, '#ff5a48', CREMA, 10); } return [x, y + h - 0.1, z]; }, puestas = new Set();
  // Las sartas grandes. Las del arrecife van de mesa en mesa; la mayor, a la punta de la aleta alzada.
  const [ax, ay, az_] = ALETA_ALZADA, S = [[P(30.5, -2.5, 46.4), [ax, ay, az_], 5.2, 2.7, 0], [P(-23.5, -4, 42.4), P(-13.6, -1.6, 48.2), 1.6, 1.9, 3], [P(-26.6, -6, 41.2), asta(-30.5, 9.5, 5.2), 1.3, 1.9, 1], [asta(-19.5, 13.2, 7.6), asta(-0.4, 14.4, 6.6), 1.7, 2.1, 5], [asta(-0.4, 14.4, 6.6), asta(19.4, 12.2, 7.4), 1.7, 2.1, 2]];
  for (const [a, b, cae, w, k] of S) { const L = hypot(b[0] - a[0], b[2] - a[2]), dx = (b[0] - a[0]) / L, dz = (b[2] - a[2]) / L; cuerda(m, a, b, cae, w * 1.12, (x, y, z, i) => { papelPicado(t, x, y - 0.05, z, dx, dz, w, w * 0.92, TONOS[(i + k) % 8], i); if (i % 1 === 0) lu.push([x + dx * w * 0.56, y + 0.12, z + dz * w * 0.56, 0.26, '#ffe2a0', 5]); }, { r: 0.07, tramos: 20 }); }
  // El amarre en la aleta: tres vueltas de soga y un moño de papel.
  for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(2.0 + i * 0.12, 0.13, 5, 18), MAR.soga, { x: ax + 0.15 - i * 0.05, y: ay - 0.5 - i * 0.3, z: az_ + 0.25, rx: PI / 2 - 0.1, ry: 0.0, sy: 0.62 });
  // Por la orilla del caparazón, banderines más chicos; y una flor de papel en la esquina de cada placa grande.
  for (const [x, z, ry, s, k] of [[-74, -74, 0.5, 2.3, 0], [-120, -86, -0.3, 2.3, 2], [101, -58, -0.5, 2.3, 4], [120, -84, 0.2, 2.3, 1]]) lanchaDeFiesta(m, t, lu, [x, 0.0, z], ry, s, k);
  const r = ruedaDeConchas(); r.position.set(RUEDA.x, max(-0.3, altura(RUEDA.x, RUEDA.z)) + 0.2, RUEDA.z); r.rotation.y = RUEDA.ry; r.scale.setScalar(RUEDA.s);
  const a = arma(m); a.children[0].receiveShadow = false; G.add(a, mallaDeTela(t), perlas(lu, { fuerza: 0.55 }), r); G.userData.mueve = (q) => r.userData.mueve(q); void [AZUL, MORADO, U]; return enCapa(G);
}
