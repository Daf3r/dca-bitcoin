// Pascua, septiembre y Difuntos en la tortuga.
import { altura, ARO, arma, pisa, banderin, cos, CREMA, enCapa, flor, florecidas, hypot, manta, mallaDeTela, MAR, mezcla, Modelo, normalDe, ORO, perlas, PI, placas, porElFilo, porElSendero, resplandor, semilla, sin, T, U, valva, velaEnConcha, camino } from './fiestas-comun.js';
import { lancha } from './pueblo-agua.js';
import { tronco } from './mar.js';
const AÑIL = '#1f5fc4', BLANCO = '#fff8ee';
const libre = (x, z, r) => !camino.some((q) => hypot(q.p.x - x, q.p.z - z) < r);
/** Pascua: el arrecife amanece florecido de blanco. Flores por el canto de cada franja y una guirnalda por el filo de las placas. */
export function pascuaEnLaTortuga() {
  const G = new T.Group(), L = [], az = semilla(41), Y = new T.Vector3(0, 1, 0), C = ['#ffffff', '#fff4dc', '#ffffff', '#ffe08a', '#fbe3f0'];
  // El arrecife: se camina la ladera de adelante y se siembra donde hay canto, más apretado en las repisas.
  for (let i = 0; i < 14000 && L.length < 760; i++) { const x = mezcla(-34, 40, az()), z = mezcla(-14, 14, az()), y = altura(x, z); if (y < 31.5 || y > 57) continue; const f = ((y - 31.6) / 3.9) % 1; if (f < 0.62 && az() > 0.10) continue; if (!libre(x, z, 1.7)) continue; const N = normalDe(x, z); N.z += 0.55; N.normalize(); const r = 0.80 + az() * 0.72; L.push([x + N.x * 0.1, y + N.y * 0.12, z + N.z * 0.1, N, r, C[Math.floor(az() * 5)]]); }
  placas(0).forEach((p) => porElFilo(p, 1.25, (x, y, z, i, N) => { const n = N.clone().lerp(new T.Vector3(0, 0.3, 1), 0.35).normalize(); L.push([x, y, z, n, i % 3 ? 0.72 : 1.05, i % 3 === 1 ? '#ffe08a' : '#ffffff']); }));
  void Y; G.add(florecidas(L, 6)); return enCapa(G);
}
/** Una vela de lancha, azul, blanca y azul, con su lancha blanca. */
export function velero(m, t, lu, [x, y, z], ry, s) { const o = { x, y, z, ry, s }; m.en(o, () => t.en(o, () => { m.en({ y: 0.45 }, () => lancha(m, { L: 2.7, A: 0.98, H: 0.9, C: [BLANCO, AÑIL, '#cfe2f7'], lados: 18 })); m.cil(0.07, 0.1, 6.15, MAR.tronco2, { y: 2.725, n: 5 });
  for (const [l, h0, h1, w] of [[1, 1.1, 5.5, 2.5], [-1, 1.3, 4.5, 1.7]]) t.pon(...manta(9, 5, (i, j) => { const v = i / 9, u = j / 5, W = w * (1 - v) ** 0.9 + 0.04, b = v < 0.34 || v > 0.66 ? AÑIL : BLANCO; return [l * (0.05 + u * W), mezcla(h0, h1, v), 0.42 * sin(PI * u) * (1 - v) + 0.02, b]; })); lu.push([...new T.Vector3(0, 5.9, 0.1).applyMatrix4(m.m).toArray(), 0.22 * s, '#fff0c0', 7]); })); }
/** Las nueve lanchas de septiembre: del 7 al 15 llega una cada día. En la bahía, a los dos lados de ella. */
export const NUEVE = [[-72, -76, 0.4, 2.0], [100, -58, -0.3, 2.0], [-86, -94, 0.1, 2.0], [117, -80, -0.1, 2.0], [-58, -112, 0.5, 2.0], [-121, -84, 0.3, 2.0], [97, -108, -0.5, 2.1], [-98, -128, 0.2, 2.1], [131, -106, -0.2, 2.1]];
export function septiembreEnLaTortuga() {
  const G = new T.Group(), dias = []; for (const [x, z, ry, s] of NUEVE) { const m = new Modelo(), t = new Modelo(), lu = []; velero(m, t, lu, [x, 0.05, z], ry, s); const g = arma(m); g.add(mallaDeTela(t)); dias.push(g); G.add(g); }
  // Banderines azules y blancos por el sendero del caparazón y, el 14 en la noche, farolitos de papel de un lado y del otro.
  const m = new Modelo(), t = new Modelo(), f = [], q = [];
  porElSendero(4.4, (p, w) => { const l = altura(p.x + w.x * 3, p.z + w.z * 3) < altura(p.x - w.x * 3, p.z - w.z * 3) ? 1 : -1; q.push([p.x + w.x * 1.45 * l, p.y + 1.5, p.z + w.z * 1.45 * l]); }, { de: 106, a: 300 });
  q.forEach(([x, y, z]) => { m.cil(0.08, 0.1, 1.9, BLANCO, { x, y: y - 0.85, z, n: 5 }); }); let k = 0;
  for (let i = 0; i < q.length - 1; i++) { const A = q[i], B = q[i + 1], L = hypot(B[0] - A[0], B[2] - A[2]); if (L > 7) continue; const n = 4, dx = (B[0] - A[0]) / L, dz = (B[2] - A[2]) / L; m.tubo([0, 0.25, 0.5, 0.75, 1].map((u) => [mezcla(A[0], B[0], u), mezcla(A[1], B[1], u) - 1.2 * u * (1 - u), mezcla(A[2], B[2], u)]), 0.045, BLANCO, { n: 3, tramos: 5, tapas: false }); for (let j = 0; j < n; j++) { const u = (j + 0.5) / n; banderin(t, mezcla(A[0], B[0], u), mezcla(A[1], B[1], u) - 1.2 * u * (1 - u), mezcla(A[2], B[2], u), dx, dz, 0.98, 1.35, k++ % 2 ? BLANCO : AÑIL); } }
  porElSendero(2.7, (p, w, i) => { for (const l of [-1, 1]) f.push([p.x + w.x * 1.35 * l, p.y + 0.62, p.z + w.z * 1.35 * l, 0.29, (i + (l > 0 ? 1 : 0)) % 2 ? '#8cc2ff' : '#fff6e0', 4.2]); });
  const g = arma(m); g.add(mallaDeTela(t)); G.add(g); const fa = perlas(f, { late: 0.8, fuerza: 0.42 }); G.add(fa);
  G.userData.pon = (d) => { const n = Number((d.hoy ?? '2026-09-15').slice(-2)) - 6; dias.forEach((o, i) => { o.visible = i < n; }); fa.visible = n >= 8 && U.uFaroles.value > 0.02; }; G.userData.mueve = () => { fa.visible = Boolean(G.userData.farolitos ?? true) && U.uFaroles.value > 0.02 && dias[7].visible; };
  G.children.forEach((o) => o); return enCapa(G);
}
/** Difuntos: velas en su concha que se van flotando de la aleta a la bahía, y flores anaranjadas y moradas por donde suben las almas: el sendero y la orilla. Sin nada más. */
export function difuntosEnLaTortuga() {
  const G = new T.Group(), m = new Modelo(), f = new Modelo(), h = [], az = semilla(9), L = [], TO = ['#ff9420', '#ffb02e', '#ff7a1c', '#8a52c0', '#ffcf5a'];
  // La fila que se va: sale de detrás de la aleta y se abre hacia la bahía, a la izquierda, y otra a la derecha. De lejos son puntos de luz sobre el agua.
  const luces = []; for (let i = 0; i < 88; i++) { const u = (i + 0.5) / 88, a = u ** 0.85, x = mezcla(-46, -112, a) + 15 * sin(a * 5) + (az() - 0.5) * (6 + 26 * a), z = mezcla(-58, -210, a) + (az() - 0.5) * 16; luces.push([x, 0.03, z, 1.05 + az() * 0.5]); }
  for (let i = 0; i < 46; i++) { const u = (i + 0.5) / 46, x = mezcla(84, 150, u) + (az() - 0.5) * (6 + 22 * u), z = mezcla(-22, -170, u) + (az() - 0.5) * 14; if (z > -70 && altura(x, z) > -0.25) continue; luces.push([x, 0.03, z, 1.05 + az() * 0.5]); }
  const q = new Modelo(), qf = new Modelo(); velaEnConcha(q, qf, 0, 0, 0, 1, [MAR.rosa, CREMA], { alta: 0.9 }); const base = arma(q, null, qf), M = new T.Matrix4(), E = new T.Quaternion(), U3 = new T.Vector3(), im = base.children.map((o) => { const i = new T.InstancedMesh(o.geometry, o.material, luces.length); i.frustumCulled = false; return i; });
  const mece = (t) => { luces.forEach(([x, y, z, s], i) => { E.setFromEuler(new T.Euler(0.07 * sin(t * 0.9 + i), i * 2.4 + 0.1 * sin(t * 0.3 + i), 0.07 * cos(t * 0.8 + i * 1.7))); M.compose(new T.Vector3(x + 0.35 * sin(t * 0.21 + i), y + 0.06 * sin(t * 1.1 + i * 2), z + 0.3 * cos(t * 0.17 + i)), E, U3.setScalar(s)); for (const o of im) o.setMatrixAt(i, M); }); for (const o of im) o.instanceMatrix.needsUpdate = true; }; mece(2);
  const ha = resplandor(luces.map(([x, , z, s]) => [x, 1.5 * s, z, 2.2 * s]), '#ffa63f', 0.6); G.add(...im, ha);
  // Las flores: una vereda a cada lado del sendero hasta lo alto de la aleta, y otra al pie de la cara, en la arena.
  porElSendero(0.62, (p, w, i, s) => { for (const l of [-1, 1]) { const k = 1.75 + az() * 1.0, x = p.x + w.x * k * l, z = p.z + w.z * k * l, y = pisa(x, z, p, s); if (Math.abs(y - p.y) > 1.2) continue; const n = normalDe(x, z); n.y += 0.4; n.normalize(); L.push([x, y + 0.14, z, n, 0.62 + az() * 0.36, TO[(i + (l > 0 ? 2 : 0)) % 5]]); } }, { de: 1, a: 126 });
  porElSendero(5.6, (p, w, i, s) => { for (const l of [-1, 1]) { const x = p.x + w.x * 1.7 * l, z = p.z + w.z * 1.7 * l, y = pisa(x, z, p, s); if (Math.abs(y - p.y) > 1.1) continue; const [a, b, c] = velaEnConcha(m, f, x, y + 0.03, z, 0.5, i % 2 ? ['#ffb36a', CREMA] : ['#a077cc', '#eadcf6'], { alta: 1.2 }); h.push([a, b, c, 1.7]); } }, { de: 3, a: 126 });
  for (let i = 0; i < 90; i++) { const x = mezcla(-7, 24, i / 89) + (az() - 0.5), z = 53 + 3.4 * cos((i / 89 - 0.5) * 2.4) + az() * 1.7, y = altura(x, z); L.push([x, y + 0.12, z, normalDe(x, z), 0.75 + az() * 0.4, TO[Math.floor(az() * 5)]]); }
  G.add(arma(m, null, f), resplandor(h, '#ffa63f', 0.75), florecidas(L, 8)); G.userData.mueve = mece; return enCapa(G);
}
/** La cruz de palo de mar: dos troncos lavados con su corona de flores, sobre tres gradas de arena con conchas y velas. 4.4 × 4.3 × 2.6 m. Sin nombres ni retratos. */
export function cruzDeMar() {
  const m = new Modelo(), f = new Modelo(), h = [], az = semilla(3), TO = ['#ff9420', '#ffb02e', '#8a52c0', CREMA, '#ff7a1c'];
  [[4.4, 0.34, 2.6], [3.3, 0.34, 1.9], [2.1, 0.34, 1.2]].forEach(([w, a, d], i) => m.bloque(w, a + 0.04, d, ['#cda069', '#ecd2a0'], { y: 0.17 + i * 0.34, z: -0.3 * i * 0.4, r: 0.1 })); m.en({ y: 0.3, z: -1.3, rx: 0.0 }, () => valva(m, { alto: 4.9, ancho: 0.98, rayos: 11, filas: 7, n: 3, hondo: 0.16, orejas: false, C: ['#d9c6ea', CREMA, CREMA, CREMA] })); tronco(m, [[0, 0.9, -0.25], [0.04, 2.4, -0.22], [0, 4.2, -0.25]], 0.17, { sem: 4 }); tronco(m, [[-1.15, 3.12, -0.12], [0, 3.2, -0.08], [1.15, 3.14, -0.12]], 0.14, { sem: 7 }); for (const r of [-0.7, 0.7]) m.pon(new T.TorusGeometry(0.24, 0.05, 5, 12), MAR.soga, { y: 3.18, z: -0.12, ry: PI / 2 + r, sy: 1.2 });
  for (let i = 0; i < 17; i++) { const a = (i / 17) * ARO; flor(m, sin(a) * 0.72, 3.16 + cos(a) * 0.72, -0.02, 0.25, TO[i % 5], ORO, { rx: 1.5, doble: true, n: 7 }); }
  for (let i = 0; i < 40; i++) { const g = i % 3, w = [2.0, 1.5, 0.9][g], x = (az() * 2 - 1) * w, z = [1.12, 0.62, 0.25][g] - az() * 0.18; flor(m, x, 0.40 + g * 0.34, z, 0.17 + az() * 0.1, TO[i % 5], ORO, { rx: 0.5, n: 7, doble: i % 2 === 0 }); } for (const [x, g] of [[-1.8, 0], [-0.9, 0], [0.9, 0], [1.8, 0], [-1.3, 1], [1.3, 1], [-0.6, 2], [0.6, 2]]) { const [a, b, c] = velaEnConcha(m, f, x, 0.36 + g * 0.34, [0.82, 0.34, 0.0][g], 0.3, g % 2 ? ['#a077cc', '#eadcf6'] : ['#ffb36a', CREMA], { alta: 1.3 + 0.3 * g }); h.push([a, b, c, 1.1]); }
  const G = arma(m, null, f); G.add(resplandor(h, '#ffa63f', 0.65)); return enCapa(G);
}
/** El corralito de nidos de la Pascua: estacas y soga, los nidos marcados con su concha y la cruz florecida. 6.2 × 1.2 × 3 m. */
export function corralDeNidos() {
  const m = new Modelo(), E = []; for (let i = 0; i < 9; i++) { const u = i / 8, x = mezcla(-3.1, 3.1, u), z = -1.3 + 0.35 * sin(u * PI); E.push([x, z]); m.cil(0.07, 0.09, 1.15, MAR.tronco3, { x, y: 0.5, z, n: 5 }); } for (let i = 0; i < 8; i++) for (const y of [0.5, 0.92]) m.tubo([[E[i][0], y, E[i][1]], [(E[i][0] + E[i + 1][0]) / 2, y - 0.09, (E[i][1] + E[i + 1][1]) / 2], [E[i + 1][0], y, E[i + 1][1]]], 0.028, MAR.soga, { n: 3, tramos: 3, tapas: false });
  // El arco de flores blancas, detrás de los nidos: es la puerta por donde salen al mar.
  const P = (u) => [mezcla(-3.0, 3.0, u), 0.2 + 4.6 * sin(PI * u) ** 0.55, -1.15]; m.tubo(Array.from({ length: 13 }, (_, i) => P(i / 12)), 0.13, '#5f9f52', { n: 5, tramos: 26 }); for (let i = 0; i < 46; i++) { const u = (i + 0.5) / 46, [x, y, z] = P(u); flor(m, x + 0.16 * sin(i * 2.4), y + 0.16 * cos(i * 3.1), z + 0.16 + 0.06 * (i % 3), 0.32 + 0.09 * (i % 3), i % 5 === 2 ? '#ffe08a' : i % 7 === 3 ? '#fbd3e2' : '#ffffff', ORO, { rx: 1.35, ry: 0, doble: i % 2 === 0, n: 7 }); }
  for (const [x, z, a] of [[-2.1, -0.2, 0], [-0.1, -0.5, 1], [1.9, -0.1, 0]]) { m.torno([[1.05, 0], [0.7, 0.34], [0.46, 0.3], [0.2, 0.05], [0, 0.0]], ['#c08d58', '#f4deb2'], { x, z, n: 16 }); if (!a) for (let i = 0; i < 7; i++) m.esfera(0.1, '#fffaf0', { x: x + 0.2 * cos(i * 0.9) * (i ? 1 : 0), y: 0.08 + (i === 0 ? 0.05 : 0), z: z + 0.2 * sin(i * 0.9) * (i ? 1 : 0), n: 7 }); m.en({ x: x - 0.75, y: 0, z: z - 0.45 }, () => { m.cil(0.04, 0.04, 0.9, MAR.tronco2, { y: 0.45, n: 5 }); m.en({ y: 0.85, s: 0.42 }, () => valva(m, { alto: 1, rayos: 7, filas: 3, n: 2, orejas: false, C: [MAR.coral, CREMA, CREMA, MAR.rosa] })); }); }
  E.forEach(([x, z], i) => flor(m, x, 1.1, z + 0.08, 0.26, i % 3 === 1 ? '#ffe08a' : '#ffffff', ORO, { rx: 0.9, doble: true, n: 7 })); return enCapa(arma(m));
}
