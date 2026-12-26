// (669) Lo que el mundo remendado se pone en las fiestas grandes: lo que cuelga de la cadena, el ribete de la capucha, una cinta en cada aguja, lo de las puntadas y lo de la orilla del camino.
// Va en su propio archivo (aparte.js) y se baja con el valle ya pintado, el día que hay fiesta. Quién lo pide, cuándo entra y de qué color va el hilo: engalana.js.
import * as T from 'three';
import { halos } from './camino.js';
import { AGUJAS, alMundo, CUELGA, piel } from './forma.js';
import { mate } from './materiales.js';
import { OCULTOS } from './monte.js';
import { COLORES, destellos, estrella, luces, oroVivo } from './navidad.js';
import { ANCLAS } from './rey.js';
import { altura, camino } from './terreno.js';
import { mezcla, Modelo, paso, semilla, tope } from './util.js';

const { cos, sin, PI, hypot } = Math, ARO = PI * 2;
const X = '#fff6e6', ROJO = '#cf3b35', PINO = '#2f7f59', MORA = '#6d4699', MORO = '#8f6bbd', AZUL = '#2461ba', NAR = '#ef8425', CEMPA = '#f6a11f', ORO = '#f8c648', ROSA = '#e25f9f', AGUA = '#1c9aa0';
/** Una forma hecha a mano, triángulo a triángulo. */
const suelta = (p) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
/** Lo que se ponga dentro de `f` lleva ese `hueso`: hasta 1.5, tela que se mece; 3, con luz de noche; 4, el rehilete, que da vueltas; 7, globo que se mece con su hilo. */
const con = (m, h, f) => { const antes = m.hueso; m.hueso = h; f(); m.hueso = antes; };
// Cómo entra cada pieza (y cómo se va, al revés): `cuando`, de 0 a 1, a qué altura de la entrada le toca.
/** Nace en un punto y crece desde ahí. */
const nace = (m, en, cuando, f) => { const de = m.partes.length, l = m.lu.length; f(); for (const g of m.partes.slice(de)) g.userData.nace = [...en, cuando]; for (const q of m.lu.slice(l)) q[6] = en; };
/** Se desenrolla: cada punto se ve cuando le toca. `cuando(x, y, z, hueso, i)`. */
const cae = (m, cuando, f) => { const de = m.partes.length; f(); for (const g of m.partes.slice(de)) g.userData.cae = cuando; };
const bola = (r, d = 0) => new T.IcosahedronGeometry(r, d);

// ── Las piezas ──
/** Una hoja de papel picado y un banderín. */
const HOJA = (() => {
  const s = new T.Shape(), p = new T.Path(); s.moveTo(-0.5, 0); s.lineTo(-0.5, -0.9);
  for (let i = 0; i < 4; i++) { s.lineTo(-0.375 + i * 0.25, -1.08); s.lineTo(-0.25 + i * 0.25, -0.9); }
  s.lineTo(0.5, 0); s.closePath(); [[0, -0.2], [0.24, -0.5], [0, -0.8], [-0.24, -0.5]].forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); s.holes.push(p);
  return new T.ShapeGeometry(s);
})(), PICO = suelta([-0.46, 0, 0, 0, -1.15, 0, 0.46, 0, 0]);
/** Un paño que cuelga de su vara: el fondo, dos franjas y la punta en pico. Lo de abajo se mece. */
function pano(m, [x, y, z, w, h], [fondo, franja, filo], tres) {
  m.en({ x, y, z }, () => {
    m.cil(0.08, 0.08, w + 0.5, '#e8b64a', { rz: PI / 2, n: 6 }); for (const l of [-1, 1]) m.esfera(0.15, '#ffd873', { x: l * (w / 2 + 0.28), n: 6 });
    const N = 6, e = w / 2, tira = (x0, x1, c) => {
      const p = [], q = [], Y = (u, t) => -t * h + (t === 1 ? -(1 - Math.abs(u) / e) * w * 0.42 : 0);
      for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N; for (const [u, t] of [[x0, a], [x0, b], [x1, b], [x0, a], [x1, b], [x1, a]]) { p.push(u, Y(u, t), 0.05); q.push(t); } }
      m.pon(suelta(p), c); m.partes.at(-1).attributes.hueso.array.set(q);
    };
    const f = w * (tres ? 0.18 : 0.36);
    if (tres) { tira(-e, -f, franja); tira(-f, 0, fondo); tira(0, f, fondo); tira(f, e, franja); } else { tira(-e, -f, franja); tira(-f, -f + 0.07, filo); tira(-f + 0.07, 0, fondo); tira(0, f - 0.07, fondo); tira(f - 0.07, f, filo); tira(f, e, franja); }
  });
}
/** Un gallardete de dos colores, que se va al viento a la derecha. */
function cinta(m, x, y, z, colores, L, R) {
  const N = 8; cae(m, (_x, _y, _z, h) => 0.35 + 0.6 * h, () => colores.forEach((c, i) => {
    const l = i ? -1 : 1, p = [], q = [];
    for (let k = 0; k < N; k++) { const a = k / N, b = (k + 1) / N; for (const [t, u] of [[a, 0], [b, 0], [b, l], [a, 0], [b, l], [a, l]]) { p.push(x + t * L, y - t * t * L * 0.1 + u * R * (1 - t * 0.9), z); q.push(t); } }
    m.pon(suelta(p), c); m.partes.at(-1).attributes.hueso.array.set(q);
  }));
}
/** Un farolito de papel con luz, puesto en un palo. */
function farolito(m, lu, x, y, z, c, i, s) {
  con(m, 3, () => (i % 3 === 0 ? m.pon(new T.OctahedronGeometry(0.5 * s, 0), [c, '#fff0c0'], { x, y, z, sy: 1.14 }) : m.pon(new T.CylinderGeometry(0.37 * s, 0.31 * s, 0.82 * s, i % 3 === 1 ? 6 : 4), [c, '#fff0c0'], { x, y, z, ry: i })));
  m.cil(0.13 * s, 0.3 * s, 0.13 * s, '#6b4a33', { x, y: y + 0.48 * s, z, n: 6 }).cil(0.31 * s, 0.22 * s, 0.11 * s, '#6b4a33', { x, y: y - 0.46 * s, z, n: 6 }); lu.push([x, y, z, 0.1, '#ffa040', 24 * s]);
}
/** Un ayote con su cara de luz. */
function ayote(m, lu, x, y, z, ry, r) {
  m.en({ x, y, z, ry }, () => {
    for (let i = 0; i < 7; i++) { const a = (i / 7) * ARO; m.pon(bola(1, 1), i % 2 ? '#ef7d22' : '#f8953a', { x: cos(a) * r * 0.42, y: r * 0.72, z: sin(a) * r * 0.42, sx: r * 0.62, sy: r * 0.76, sz: r * 0.62 }); } m.cil(r * 0.09, r * 0.14, r * 0.5, '#5f8a3c', { y: r * 1.6, rz: 0.25, n: 5 });
    con(m, 3, () => { for (const l of [-1, 1]) m.pon(new T.CircleGeometry(r * 0.25, 3).rotateZ(PI / 2), '#ffd257', { x: l * r * 0.36, y: r * 0.95, z: r * 1.04 }); m.pon(new T.CircleGeometry(r * 0.42, 9, PI, PI), '#ffd257', { y: r * 0.62, z: r * 1.05 }); });
  });
  lu.push([x + sin(ry) * r, y + r * 0.8, z + cos(ry) * r, 0.06, '#ff9a34', 48 * Math.min(1, r)]);
}
/** Una palma alzada: el nervio curvo y sus hojas. */
function palmon(m, x, y, z, ry, s) {
  const en = (t) => [t * t * 1.5 * s, (t * 5.2 - t * t * 1.1) * s, 0];
  m.en({ x, y, z, ry }, () => {
    m.tubo([0, 0.25, 0.5, 0.75, 1].map(en), (t) => 0.1 * s * (1 - t * 0.7), '#8a9a3e', { n: 4, tramos: 8 });
    for (let i = 3; i < 15; i++) for (const l of [-1, 1]) { const t = i / 15, [a, b] = en(t), L = (1.5 - Math.abs(t - 0.5) * 1.3) * s; m.pon(new T.ConeGeometry(0.13 * s, L, 3).translate(0, L / 2, 0), ['#6f9a3a', '#d8cf78'], { x: a, y: b, rz: -t * 0.7 - l * 0.95, rx: l * 0.25, sz: 0.4 }); }
  });
}
/** Una vela de cera con su llama. */
const vela = (m, x, y, z, s) => { m.cil(0.11 * s, 0.11 * s, 0.5 * s, '#fff6e2', { x, y: y + 0.25 * s, z, n: 6 }); con(m, 3, () => m.pon(new T.OctahedronGeometry(0.13 * s, 0), ['#ffd257', '#fff0c0'], { x, y: y + 0.68 * s, z, sy: 1.7 })); };
/** Una flor gorda, vista de lejos; una de cinco pétalos, de cara a quien mira; y un pompón de cempasúchil, dos bolas de pétalos, la de adentro más oscura. */
const flor = (m, x, y, z, r, c, i) => m.pon(bola(r), c, { x, y, z, ry: i * 1.7, rx: i });
const florecita = (m, x, y, z, r, c, i, d = 1) => m.en({ x, y, z, rz: i * 1.1, rx: -0.15 }, () => { for (let k = 0; k < 5; k++) { const a = (k / 5) * ARO; m.pon(bola(r * 0.52, d), c, { x: cos(a) * r * 0.62, y: sin(a) * r * 0.62, sz: 0.42 }); } m.pon(bola(r * 0.36, d), c === '#ffd23f' ? '#fff6e2' : '#ffc53a', { z: r * 0.24 }); });
const pompon = (m, x, y, z, r, c, i) => { m.pon(bola(r, 1), c, { x, y, z, rx: i, ry: i * 1.7 }).pon(bola(r * 0.62), '#d9660f', { x, y, z: z + r * 0.52, rx: i * 2.1 }); };
/** Un rehilete de papel en su palo. Las aspas nacen en su eje, y alrededor de ese punto dan vueltas. */
function rehilete(m, x, y, z, [a, b, c], h) {
  m.cil(0.05, 0.07, h, '#fff1da', { x, y: y + h / 2 - 0.1, z, n: 5 }).cil(0.13, 0.13, 0.1, '#ffce5a', { x, y: y + h, z: z + 0.2, rx: PI / 2, n: 8 });
  const p = [], col = new Float32Array(72), k = new T.Color();
  for (let i = 0; i < 4; i++) { const q = (i * PI) / 2, R = (u, v, w) => [u * cos(q) - v * sin(q), u * sin(q) + v * cos(q), w]; p.push(...R(0, 0, 0.06), ...R(0.78, 0.1, 0), ...R(0.62, 0.72, 0.03), ...R(0, 0, 0.06), ...R(0.62, 0.72, 0.03), ...R(0.1, 0.34, 0.16)); }
  for (let i = 0; i < 24; i++) k.set(i % 6 > 2 ? b : Math.floor(i / 6) % 2 ? a : c).toArray(col, i * 3);
  con(m, 4, () => m.pon(suelta(p), col, { x, y: y + h, z: z + 0.12 }));
}

// ── Dónde va cada cosa: lo dicen la cadena, la capucha, las costuras y el camino ──
/** Por debajo de la cadena, de lado a lado: [x, y, z] parejos. La cadena cuelga, y lo de abajo la sigue. */
const deLaCadena = (n, baja = 0.75) => Array.from({ length: n }, (_, i) => { const q = ((i + 0.5) / n) * (CUELGA.length - 1), k = Math.min(CUELGA.length - 2, Math.floor(q)), f = q - k; return [mezcla(CUELGA[k][0], CUELGA[k + 1][0], f), mezcla(CUELGA[k][2], CUELGA[k + 1][2], f) - baja, CUELGA[k][1] + 0.3]; });
/** Lo que cuelga de ella: siete paños u ocho hojas de papel picado. */
const colgaduras = (m, telas, tres = false) => deLaCadena(7).forEach(([x, y, z], i) => cae(m, (_x, _y, _z, h) => i * 0.08 + 0.4 * h, () => pano(m, [x, y, z, 1.95, 3.1], telas[i % telas.length], tres)));
const papeles = (m, C) => deLaCadena(8, 0.62).forEach(([x, y, z], i) => nace(m, [x, y, z], i * 0.09, () => con(m, 0.7, () => m.pon(HOJA, C[i % C.length], { x, y, z, s: 2.15, sy: 2.7 }))));
/** El ribete de la capucha, de cabo a cabo, hasta donde se hunde en la túnica; `f(x, y, z, i)`, cada tantos metros. */
const elRibete = () => { const R = ANCLAS.ribete, n = R.findIndex(([x, y, z]) => piel(x, y, z + 0.25) < -0.3); return n < 0 ? R : R.slice(0, n); };
const trepa = (y) => 0.8 * tope((y - 35) / 18); // sube por los dos lados y se cierra en el pico
const porElRibete = (m, cada, f) => { const R = elRibete(); let s = 0, i = 0; for (let k = 1; k < R.length; k++) { s += hypot(R[k][0] - R[k - 1][0], R[k][1] - R[k - 1][1], R[k][2] - R[k - 1][2]); if (s >= cada) { s = 0; const [x, y, z] = R[k]; nace(m, [x, y + 0.2, z], trepa(y), () => f(x, y, z, i++)); } } };
/** Banderines de tela, cosidos a su cordón. */
function banderines(m, C) {
  const Z = 0.42, R = elRibete().filter((_, i) => i % 4 === 0).map(([x, y, z]) => [x, y + 0.2, z + Z]); cae(m, (_x, y) => trepa(y), () => m.tubo(R, 0.05, '#5a4632', { n: 4, tramos: R.length * 2, tapas: false }));
  porElRibete(m, 1.5, (x, y, z, i) => con(m, 0.7, () => m.pon(PICO, C[i % C.length], { x, y: y + 0.2, z: z + Z, s: 1.25 })));
}
/** De peluche: bolas grandes y chicas, una pegada a la otra. */
const peluche = (m) => { const az = semilla(12); porElRibete(m, 0.86, (x, y, z, i) => m.pon(bola(0.95 * (0.86 + az() * 0.3), 1), i % 3 ? '#ffffff' : '#eef3f6', { x: x + (az() - 0.5) * 0.2, y, z: z + 0.25, rx: az() * 6 })); };
/** En cada puntada de cuerda, algo. `cual(x, y, z, hacia el frente)`, si no van todas. */
const enPuntadas = (m, f, cual) => { let i = 0; for (const [x, y, z, a, b, c] of ANCLAS.puntadas) if (!cual || cual(x, y, z, c)) { const en = [x + a * 0.34, y + b * 0.34, z + c * 0.34]; nace(m, en, 0.9 * tope(y / 50), () => f(...en, i++)); } };
/** Una cinta al viento en la punta de cada aguja. La del frente de 1M, no: ahí está su bandera. */
const cintas = (m, C, L = 5) => AGUJAS.slice(0, 5).forEach(([x, z, , , p], i) => cinta(m, x, p - 0.3, z + 0.3, C[i % C.length], L * (i === 2 || i === 3 ? 1.2 : 1), 0.42));
/** Las dos orillas del camino, por dentro del muro, cada `cada` metros hasta la cumbre; donde pasa por dentro, no. */
const orillas = (m, cada, f) => { let s = cada * 0.4, va = 0, ant = null, i = 0; for (const { p, w } of camino) { const d = ant ? p.distanceTo(ant) : 0; ant = p; s += d; va += d; if (s < cada || p.y > 60 || OCULTOS.some(([a, b]) => va > a && va < b)) continue; s = 0; const l = i % 2 ? 1.12 : -1.12, en = [p.x + w.x * l, p.y + 0.12, p.z + w.z * l]; nace(m, en, (0.95 * va) / camino.largo, () => f(...en, i++)); } };
/** Junto a la avenida, sobre el suelo. `atras`: del lado del monte, para lo alto (`2`, uno sí y uno no); lo de delante es bajo y nunca tapa a quien sube. */
function porLaAvenida(m, cada, atras, f) {
  let s = cada * 0.6, ant = null, i = 0;
  for (const { p, w, que } of camino) { if (ant) s += p.distanceTo(ant); ant = p; if (que || p.y > 9.8 || p.z > 97 || p.z < 41 || s < cada) continue; s = 0; const l = 2.35 * (w.z < 0 ? 1 : -1) * (atras === true || (atras === 2 && i % 2) ? 1 : -1), x = p.x + w.x * l, z = p.z + w.z * l, y = altura(x, z); nace(m, [x, y, z], 0.08 * i, () => f(x, y, z, i++)); }
}
/** La alfombra de aserrín, de la plaza al primer puente: una sola. Las orillas quedan libres: ahí se ven las losas y los faroles. */
function alfombra(m) {
  const q0 = camino[0], DIR = new T.Vector3().subVectors(camino[1].p, q0.p).setY(0).normalize(), c = new T.CubicBezierCurve3(new T.Vector3(-29, 0.2, 105.45), new T.Vector3(-25, 0.2, 105.4), new T.Vector3(q0.p.x, 0.2, q0.p.z).addScaledVector(DIR, -4), q0.p.clone());
  const C = [...Array.from({ length: 12 }, (_, i) => { const t = i / 12, d = c.getTangent(t), l = Math.sign(q0.w.x * -DIR.z + q0.w.z * DIR.x) || 1; return { p: c.getPoint(t), w: new T.Vector3(-d.z * l, 0, d.x * l).normalize(), k: q0.k * t }; }), ...camino.slice(0, camino.findIndex((q) => q.que))], W = 1.06, F = 8, p = [], col = [], va = [], k0 = new T.Color();
  // El dibujo: la orilla a cuadros, un filo claro y una flor cada cinco metros. `u`, a lo ancho; `v`, los metros que lleva.
  const tinta = (u, v) => { const a = Math.abs(u), d = Math.abs((((v % 5.2) + 5.2) % 5.2) - 2.6), o = Math.floor(v / 5.2) % 2; if (a > 0.8) return Math.floor(v / 0.65) % 2 ? '#f3c63a' : '#7a4bb0'; if (a > 0.66) return '#fbf4e2'; const r = a * 2.1 + d * 0.72; return r < 0.42 ? '#ffd23f' : r < 0.95 ? (o ? '#d8413a' : '#e76aa8') : r < 1.3 ? '#fbf4e2' : r < 1.75 ? (o ? '#3f7fd0' : '#7d4fb0') : d > 2.2 ? '#fbf4e2' : '#2f9a5a'; };
  let s = 0, ant = null; const L = C.map((q) => { if (ant) s += q.p.distanceTo(ant); ant = q.p; return [q, s]; }), en = (i, t, u) => { const [a, sa] = L[i], [b, sb] = L[i + 1], K = (k) => mezcla(a.p[k], b.p[k], t) + mezcla(a.w[k], b.w[k], t) * u * W; return [K('x'), mezcla(a.p.y + a.k * u * W, b.p.y + b.k * u * W, t) + 0.3, K('z'), mezcla(sa, sb, t)]; };
  for (let i = 0; i + 1 < L.length; i++) { const n = Math.max(1, Math.round((L[i + 1][1] - L[i][1]) / 0.42)); for (let j = 0; j < n; j++) for (let f = 0; f < F * 2; f++) { const u0 = f / F - 1, u1 = (f + 1) / F - 1, A = en(i, j / n, u0), B = en(i, j / n, u1), D = en(i, (j + 1) / n, u0), E = en(i, (j + 1) / n, u1); for (const q of [A, D, E, A, E, B]) { p.push(q[0], q[1], q[2]); va.push(q[3]); } k0.set(tinta((u0 + u1) / 2, A[3])); for (let k = 0; k < 6; k++) col.push(k0.r, k0.g, k0.b); } }
  cae(m, (_x, _y, _z, _h, i) => va[i] / s, () => m.pon(suelta(p), new Float32Array(col))); // se tiende desde la plaza
}
/** El velo de Jueves y Viernes Santo: una tela morada que cae de la frente y tapa la cara. Se apoya en lo que la máscara tenga más afuera, y por eso no la roza. */
function velo(m) {
  const NU = 34, NV = 26, P = 0.5, alto = (j) => 6.35 - (j / NV) * 17, arco = (v) => (v > -2 ? 7 * tope(1 - ((v + 2) / 9) ** 1.7) ** 0.72 : 7 - 0.03 * (v + 2) ** 2) + 0.05, ancho = (i, j) => (i / NU - 0.5) * 2 * arco(alto(j));
  // Lo que sobresale la máscara, medido una vez cada medio metro: preguntarle por cada punto de la tela eran diez veces más cuentas.
  const Q = [], mide = (a, b) => { const k = a * 100 + b; return (Q[k] ??= ANCLAS.enMascara(tope(a * P - 6.2, -6.2, 6.2), tope(b * P - 8.6, -8.6, 6.4))); }, W = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = tope(ancho(i, j), -6.2, 6.2), v = tope(alto(j), -8.6, 6.4); let w = 3; for (let a = Math.max(0, Math.round((u + 5.2) / P)); a <= Math.min(25, Math.round((u + 7.2) / P)); a++) for (let b = Math.max(0, Math.round((v + 7.7) / P)); b <= Math.min(30, Math.round((v + 9.5) / P)); b++) w = Math.max(w, mide(a, b)); W.push(w); }
  const liso = (i, j) => { let s = 0, n = 0; for (let a = -2; a <= 2; a++) for (let b = -1; b <= 1; b++) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x > NU || y > NV) continue; s += W[y * (NU + 1) + x]; n++; } return s / n; };
  const pos = [], col = [], I = [], c = new T.Color(), O = new T.Color(ORO);
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const k = j / NV, f = sin(i * 1.18 + sin(k * 3) * 0.5) * 0.62 + sin(i * 0.47 + 1.3) * 0.38; pos.push(...alMundo(ancho(i, j) * (1 - 0.03 * k), alto(j), Math.max(liso(i, j), 4.6) + 0.8 + 0.62 * f * (0.18 + 0.9 * k))); c.set(MORA).multiplyScalar(0.78 + 0.42 * f); if (j >= NV - 1) c.copy(O); col.push(c.r, c.g, c.b); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i; I.push(a, a + NU + 1, a + 1, a + 1, a + NU + 1, a + NU + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(I); g.computeVertexNormals(); cae(m, (_x, _y, _z, h) => 1.6 * h, () => m.pon(g, new Float32Array(col)));
  m.partes.at(-1).attributes.hueso.array.forEach((_, i, H) => { H[i] = 0.02 + 0.58 * (Math.floor(i / (NU + 1)) / NV); }); // casi no se mece, y al ponerlo cae desde la frente
}

// ── Las fiestas ──
/** `m`, lo que va en una sola malla; `lu`, las luces; `x`, la estrella y dónde va. */
const ARMA = {
  // Navidad: un foquito en cada puntada, el ribete de la capucha de peluche blanco, paños rojos y verdes en la cadena y la estrella en la aguja más alta.
  navidad(m, lu, x) {
    enPuntadas(m, (a, b, c, i) => lu.push([a, b, c, 0.34, COLORES[i % COLORES.length], 8])); peluche(m); colgaduras(m, [[ROJO, ORO, X], [X, PINO, ORO]]);
    const [ax, az, , , p] = AGUJAS[2]; x.en = [ax, p + 1.5, az + 0.4]; estrella(x.oro, 1.9, 0.8, 0.5);
    porLaAvenida(m, 8.6, true, (a, b, c, i) => { if (c > 92 && a < -8) return; m.cil(0.08, 0.11, 3.1, '#8a5634', { x: a, y: b + 1.5, z: c, n: 6 }); con(m, 3, () => estrella(m, 0.92, 0.42, 0.3, { x: a, y: b + 3.7, z: c, rz: (i % 2 ? 1 : -1) * 0.14 })); lu.push([a, b + 3.7, c + 0.3, 0.05, '#ffd98a', 30]); });
  },
  // Semana Santa: todo morado y quieto. Jueves y Viernes, el velo en la cara, la alfombra en la avenida y ninguna cinta.
  santa(m) { colgaduras(m, [[MORA, X, MORO], [MORO, X, MORA]]); porLaAvenida(m, 7.4, true, (a, b, c, i) => palmon(m, a, b - 0.1, c, i % 2 ? 0.4 : PI - 0.4, 0.66)); },
  calla(m) { colgaduras(m, [[MORA, X, MORO], [MORO, X, MORA]]); velo(m); alfombra(m); },
  // Pascua: blanco, y una flor en cada puntada.
  pascua(m) {
    const F = ['#fffaf0', '#ffd23f', '#f7b6cf', '#bfe3c4']; enPuntadas(m, (a, b, c, i) => florecita(m, a, b, c, 0.8, F[i % 4], i, 0)); colgaduras(m, [[X, ORO, '#fff0cf']]);
    porElRibete(m, 1.15, (x, y, z, i) => florecita(m, x, y, z + 0.5, 0.86 + (i % 3) * 0.12, F[i % 4], i)); cintas(m, [[X, ORO]]);
  },
  // Agosto: papel picado de la cadena, banderines en la capucha, una cinta de cada color en las agujas, globos amarrados a las puntadas de abajo y rehiletes.
  agosto(m) {
    const P = [NAR, AGUA, ORO, ROSA], G = ['#f0453f', '#ffc53a', '#2f9fe0', '#e25f9f', '#3fbf6f'], r = 0.62; papeles(m, [...P, X]); banderines(m, P); cintas(m, [[NAR, ORO], [AGUA, X], [ROSA, ORO], [AGUA, ORO]], 6);
    enPuntadas(m, (a, b, c, i) => { if (i % 4) return; for (let k = 0; k < 3; k++) { const g = k * 2.1 + i, d = { x: a + cos(g) * 0.62, y: b + 3.1 + (k % 2) * 0.75, z: c + sin(g) * 0.4, sy: 1.18 }; m.tubo([[a, b, c], [d.x, d.y - r, d.z]], 0.035, '#fff3dc', { n: 3, tramos: 1, tapas: false }); con(m, 7, () => m.pon(new T.SphereGeometry(r, 10, 8), G[(i + k) % 5], d)); } }, (_x, y, z, frente) => y < 17 && z > 20 && frente > 0);
    porLaAvenida(m, 6.2, 2, (a, b, c, i) => rehilete(m, a, b, c, [P[i % 4], X, P[(i + 1) % 4]], i % 2 ? 2.7 : 1.5));
  },
  // Septiembre: azul y blanco. Un farolito de papel cada tantos pasos, hasta la cumbre.
  patria(m, lu) {
    const F = ['#ffb43c', '#ff7a4a', '#ffe08a', '#ff9a5a', '#ff8fb0', '#ffd05a']; colgaduras(m, [[X, AZUL, AZUL]], true); cintas(m, [[AZUL, X]], 6.4); banderines(m, [X, AZUL]);
    orillas(m, 5.6, (a, b, c, i) => { const h = i % 2 ? 1.7 : 1.15; m.cil(0.06, 0.08, h, '#a8703f', { x: a, y: b + h / 2, z: c, n: 5 }); farolito(m, lu, a, b + h + 0.4, c, F[i % 6], i, 1.12); });
  },
  // Los difuntos: una corona de cempasúchil alrededor de la capucha, velas en la orilla del camino, ayotes en la avenida y papel picado morado.
  difuntos(m, lu) {
    const F = [CEMPA, '#ffd23f', CEMPA, '#ef7d22', '#f6f0e6', MORO], az = semilla(9); papeles(m, [MORA, CEMPA, ROSA, X]); cintas(m, [[MORA, CEMPA]]);
    porElRibete(m, 0.62, (x, y, z, i) => { const c = F[i % 6], en = [x + (az() - 0.5) * 0.5, y + (az() - 0.5) * 0.4, z + 0.35], r = 0.62 + az() * (c === CEMPA || c === '#ef7d22' ? 0.2 : 0.16); (c === CEMPA || c === '#ef7d22' ? pompon : florecita)(m, ...en, r, c, i); });
    orillas(m, 4.2, (a, b, c, i) => { if (b < 9.8 && i % 3 === 0) { ayote(m, lu, a, b - 0.05, c, 0.1, 0.7); return; } vela(m, a, b, c, 1.25); lu.push([a, b + 0.85, c, 0.05, '#ffb04a', 30]); });
    enPuntadas(m, (a, b, c, i) => { flor(m, a, b, c, 0.55, F[i % 6], i); flor(m, a + 0.6, b + 0.15, c + 0.1, 0.4, F[(i + 2) % 6], i); }, (_x, y) => y < 30);
  },
  // La meta: el hilo se vuelve de oro desde la plaza hasta la cumbre (engalana.js), y cada puntada enciende su foquito.
  meta(m, lu) {
    const G = ['#ffcf6a', '#fff0b8', '#ff8f3a']; enPuntadas(m, (a, b, c, i) => lu.push([a, b, c, 0.3, G[i % 3], 8])); colgaduras(m, [[X, NAR, ORO], [ORO, X, NAR]]); cintas(m, [[NAR, ORO], [ORO, X]], 7);
    porElRibete(m, 1.3, (x, y, z, i) => lu.push([x, y, z + 0.4, 0.26, G[i % 3], 7]));
  },
};
/** Los difuntos y las patrias se alumbran con velas y candiles: siguen cuando se va la luz. */
const DE_FUEGO = ['patria', 'difuntos'];
/** Una vuelta entera, y un número entero de veces por hora: `uReloj` vuelve a cero en punto y así nada brinca. */
const ritmo = (v) => ((Math.round((v * 3600) / ARO) * ARO) / 3600).toFixed(7);
/** Lo que tarda cada pieza en crecer, del total de la entrada. */
const CRECE = 0.3;
/** «Tú» ocupa el camino de lado a lado: lo que está a la orilla se agacha cuando llega y sale otra vez detrás de él. De cuántos metros a cuántos; lo de abajo del puente cuelga y no estorba. */
const [PEGADO, LIBRE] = [1.9, 2.8], ALTO = 3, cabe = ([x, y, z], q) => paso(PEGADO, LIBRE, hypot(x - q.x, (y - q.y) * ALTO, z - q.z));
const tela = (entra, tu) => mate({ side: T.DoubleSide, uniforms: { uEntra: entra, uTu: tu } }, {
  cabezaV: 'attribute float hueso; attribute vec4 nace; varying float vH, vCae; uniform vec3 uTu; uniform float uReloj, uCalla, uEntra;',
  vertice: `vH = hueso; vCae = abs(nace.w); vec3 o = transformed;
    if (hueso > 0. && hueso < 1.5) { float f = uReloj*${ritmo(1.35)} - o.x*.5 + o.y*.7 + o.z*.3, k = hueso*hueso*(1. - .8*uCalla); transformed += normal*k*.17*(1. + sin(f)); transformed.x += k*(.12 + .09*sin(f + 1.7)); transformed.y += k*.05*sin(f + .8); }
    else if (hueso > 6.5) { transformed.x += .22*sin(uReloj*${ritmo(0.8)} + o.x*.7); transformed.y += .10*sin(uReloj*${ritmo(1.1)} + o.z); }
    else if (hueso > 3.5) { float a = uReloj*${ritmo(1.5)} + nace.x*2. + .8*sin(uReloj*${ritmo(0.4)} + nace.x), c = cos(a), s = sin(a); vec2 q = o.xy - nace.xy; transformed.xy = nace.xy + vec2(c*q.x - s*q.y, s*q.x + c*q.y); }
    if (nace.w >= 0.) transformed = mix(nace.xyz, transformed, smoothstep(0., ${CRECE.toFixed(2)}, uEntra*${(1 + CRECE).toFixed(2)} - nace.w)*smoothstep(${PEGADO.toFixed(1)}, ${LIBRE.toFixed(1)}, length((nace.xyz - uTu)*vec3(1., ${ALTO.toFixed(1)}, 1.))));`,
  cabeza: 'varying float vH, vCae; uniform float uReloj, uEntra;',
  color: `if (vCae > uEntra*${(1 + CRECE).toFixed(2)}) discard; if (vH > 0. && vH < 1.5) diffuseColor.rgb *= 1. + .13*vH*sin(vMundo.x*2.6 + vMundo.y*.9 + uReloj*${ritmo(1.3)});`, // los pliegues
  brillo: 'if (vH > 2.5 && vH < 3.5) outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1.22,1.02,.78) + vec3(.10,.03,0.), uNoche); else outgoingLight += diffuseColor.rgb*vec3(1.,.78,.56)*uNoche*.34;',
});
/** De dónde sale cada punto, para el sombreador: [x, y, z, cuándo]; si se desenrolla, no se mueve de su sitio y el «cuándo» va en negativo. */
function nacen(partes) {
  const N = new Float32Array(partes.reduce((n, g) => n + g.attributes.position.count, 0) * 4); let v = 0;
  for (const { attributes: { position: { array: P }, hueso: { array: H } }, userData: { nace: en, cae: cuando } } of partes) for (let i = 0; i < H.length; i++, v += 4) {
    if (cuando) N[v + 3] = -0.001 - cuando(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], H[i], i); else N.set(en, v);
  }
  return new T.BufferAttribute(N, 4);
}
const BRILLO = 7; // lo que alcanza el destello de la estrella
/** Una fiesta armada, con cuánto ha entrado (`pasa(k)`, de 0 a 1) y por dónde va «Tú» (`cede(q)`). Una malla, las luces y, en Navidad, la estrella. Primero se cuelga todo y después se enciende. */
export function arma(cual) {
  const g = new T.Group(), entra = { value: 0 }, prende = { value: 0 }, tu = { value: new T.Vector3(0, -99, 0) }, m = new Modelo(), lu = [], x = { oro: new Modelo(), en: null }, M = new T.Matrix4(); let alFinal = [];
  m.detalle = 0.8; m.lu = lu; ARMA[cual](m, lu, x);
  const de = nacen(m.partes), o = new T.Mesh(m.geometria(), tela(entra, tu)), L = lu.length ? luces(lu, { entra: prende, fuego: DE_FUEGO.includes(cual) }) : null, [cuerpo, halo] = L?.children ?? []; o.geometry.setAttribute('nace', de); o.receiveShadow = true; g.add(o);
  if (L) g.add(L);
  if (x.en) { const [a, b, c] = x.en, e = new T.Mesh(x.oro.geometria(), oroVivo()); e.position.set(a, b, c); alFinal = [e, halos([[a, b, c + 0.6, BRILLO]], '#ffc860', 0.6), destellos([[a, b, c + 0.8, BRILLO]])]; g.add(...alFinal); }
  g.traverse((h) => h.layers.set(1)); // como lo demás pequeño, no se repite en el espejo del agua
  return Object.assign(g, {
    entra, va: 1,
    pasa(k) {
      entra.value = k; prende.value = paso(0.55, 1, k); const q = paso(0.7, 1, k);
      for (const h of alFinal) { h.visible = q > 0; const { en } = h.geometry.attributes; if (en) { en.array[3] = BRILLO * q; en.needsUpdate = true; } else h.scale.setScalar(q); }
    },
    cede(q) {
      if (tu.value.distanceToSquared(q) < 1e-4) return;
      tu.value.copy(q);
      if (!L) return;
      const { en } = halo.geometry.attributes;
      lu.forEach(([x, y, z, r, , h = 5.5, base], i) => { const k = base ? cabe(base, q) : 1, e = r * h * k; if (Math.abs(en.array[i * 4 + 3] - e) < 1e-4) return; en.array[i * 4 + 3] = e; en.needsUpdate = true; cuerpo.setMatrixAt(i, M.makeScale(r * k, r * k * 1.2, r * k).setPosition(x, y, z)); cuerpo.instanceMatrix.needsUpdate = true; });
    },
  });
}
