// (654) El reino en fiestas: lo que se cuelga de las murallas, las puertas, las torres y el camino en las seis fiestas grandes. Sale de la fecha, no del turno: dura el día entero y no
// aparece ni se quita a media tarde. Va en una malla más las luces; se arma al llegar la fiesta y se suelta al terminar. De dónde se cuelga lo apunta la obra (taller.js: `ANCLAS`).
// Qué fiesta toca lo dice la app (dia-3d.js: `galaDelDia`), que lo saca de cielo.js. Que nada roce la piedra lo mide tests/la_subida.mjs.
import * as T from 'three';
import { ARO } from './canteria.js';
import { halos } from './camino.js';
import { en, PENAS, PUERTAS, TERRAPLEN } from './forma.js';
import { mate, U } from './materiales.js';
import { COLORES, destellos, estrella, luces, ORO, oroVivo, regalo, ROJO } from './navidad.js';
import { ANCLAS } from './taller.js';
import { altura, camino } from './terreno.js';
import { mezcla, Modelo, paso, semilla } from './util.js';

const TELAS = {
  navidad: [['#b3262b', '#e8b64a', '#f6ead2']], santa: [['#5d3a86', '#f3ead2', '#4d2f72'], ['#6b4597', '#f3ead2', '#5a3780']],
  pascua: [['#fffaf0', '#e8b64a', '#f3ead2']],
  agosto: [['#1a8f96', '#ffd35a', '#fff3dc'], ['#ee7a22', '#ffd35a', '#fff3dc'], ['#e0a21c', '#fff3dc', '#b3372c'], ['#d9518c', '#ffe3ef', '#fff3dc']],
  patria: [['#ffffff', '#1f5cb4', '#1f5cb4']], difuntos: [['#6f4a96', '#f0a63a', '#f3ead2'], ['#f3ead2', '#6f4a96', '#f0a63a']], meta: [['#fff6e2', '#f2862a', '#ffd873']],
};
// En la puerta grande está la bandera del campamento, que es naranja: ahí nunca va un paño naranja.
/** Dónde va un paño: [x, y de arriba, z, hacia dónde mira, ancho, largo]. En las puertas, las torres y los muros; ninguno por delante del camino. */
// Lo que hay que separar cada uno de su muro, que no es liso ni recto. Lo mide tests/la_subida.mjs: si la obra cambia, se vuelve a medir.
const SEPARA = [0, 0, 0.2, 0.25, 0.47, 0.48, 0.89, 0, 0, 0.44, 0.38, 0.39, 0.25, 0.27, 0.27, 0.28, 0.93, 1.02, 0.25, 0.33];
const SOBRAN = [6, 10, 16, 17]; // en el 6, el 16 y el 17 hay algo delante; en el 10 cae la cifra del campamento y se leería mal
/** Cuánto más sale la panza de una guirnalda para librar un contrafuerte: [tramo, metros]. En los de `NO`, no cabe. */
const PANZAS = new Map([[2, 1.57], [4, 0.06], [5, 0.24], [8, 1.38], [11, 1.04], [17, 0.95], [27, 1.28], [31, 1.39], [35, 0.63], [36, 0.67], [39, 0.8], [40, 0.46], [41, 0.42], [43, 0.4], [46, 0.84], [47, 0.46], [48, 0.4], [49, 0.4]]), NO = [2, 10, 11, 13, 14, 27, 31, 33];
export function sitiosDePano(todos) {
  const [px, pz, py, pr] = PUERTAS[0], c = Math.cos(pr), s = Math.sin(pr), L = [];
  for (const l of [-1, 1]) L.push([px + l * 4.75 * c + 2.06 * s, py + 7.8, pz - l * 4.75 * s + 2.06 * c, pr, 2, 6.2]); // las dos torres de la puerta grande
  for (const l of [-1, 1]) L.push([PUERTAS[1][0] + l * 5.6, 38.6, PUERTAS[1][1] + 1.5, PUERTAS[1][3], 1.25, 7]); // los pilares del árbol
  for (const l of [-1, 1]) L.push([35.5 + l * 2.3, 43.8, -9.14, 0, 1.05, 3]); // el balcón de la capital
  L.push([30.55, 44.6, -12.3, -0.2, 1.3, 5], [46.9, 43.4, -10.86, 0.3, 1.1, 4.4], [0.55, 41.6, -6.84, -0.4, 1.2, 4.6]); // la torre de la izquierda, la de la derecha y la atalaya
  for (const a of [-0.27, 0.43]) L.push([TERRAPLEN[0] + Math.sin(a) * 4.74, 26.2, TERRAPLEN[1] + Math.cos(a) * 4.74, a, 1.7, 7]); // el terraplén
  if (todos) for (const [k, g, h] of [[0, 108.6, 3.6], [0, 101, 3.6], [0, 73, 2.8], [0, 54, 2.8], [0, 37, 3.6], [0, 28.6, 3.6], [1, 94, 3.2], [1, 82, 3.2], [1, 39.4, 3]]) { const [x, z] = en(k, g, 0.5), [a, b] = en(k, g, -0.5), q = Math.hypot(a - x, b - z), u = (a - x) / q, w = (b - z) / q; L.push([x + u * 0.56, PENAS[k].piso(x) - 0.1, z + w * 0.56, Math.atan2(u, w), 1.7, h]); }
  return L.map((q, i) => { const s = SEPARA[i] ?? 0; return [q[0] + Math.sin(q[3]) * s, q[1], q[2] + Math.cos(q[3]) * s, ...q.slice(3)]; }).filter((_, i) => !SOBRAN.includes(i));
}
/** Un paño que cuelga de su vara: el fondo, dos franjas y la punta en pico. Lo de abajo se mece. */
function pano(m, [x, y, z, ry, w, h], [fondo, franja, filo], { tres = false } = {}) {
  m.en({ x, y, z, ry }, () => {
    m.hueso = 0; m.cil(0.07, 0.07, w + 0.5, '#e8b64a', { rz: Math.PI / 2, n: 6 }); for (const l of [-1, 1]) m.esfera(0.13, '#ffd873', { x: l * (w / 2 + 0.28), n: 6 });
    const N = 6, tira = (x0, x1, c, dz) => {
      const p = [], q = []; for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N, Y = (u, t) => -t * h + (t === 1 ? -(1 - Math.abs(u) / (w / 2)) * w * 0.42 : 0); for (const [a, t] of [[x0, t0], [x0, t1], [x1, t1], [x0, t0], [x1, t1], [x1, t0]]) { p.push(a, Y(a, t), dz); q.push(t); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); m.pon(g, c); m.partes.at(-1).attributes.hueso.array.set(q);
    };
    const f = tres ? w * 0.18 : w * 0.36, e = w / 2;
    if (tres) { tira(-e, -f, franja, 0.05); tira(-f, 0, fondo, 0.05); tira(0, f, fondo, 0.05); tira(f, e, franja, 0.05); }
    else { tira(-e, -f, franja, 0.05); tira(-f, -f + 0.07, filo, 0.05); tira(-f + 0.07, 0, fondo, 0.05); tira(0, f - 0.07, fondo, 0.05); tira(f - 0.07, f, filo, 0.05); tira(f, e, franja, 0.05); }
  });
}
/** Un gallardete en lo alto de una torre: el asta y su tela larga, que se va al viento. */
function gallardete(m, x, y, z, [a, b], largo = 3.4) {
  m.hueso = 0; m.cil(0.05, 0.07, 2.6, '#e8b64a', { x, y: y + 1.3, z, n: 5 }).esfera(0.15, '#ffd873', { x, y: y + 2.7, z, n: 6 });
  const N = 7; for (const [l, c] of [[1, a], [-1, b]]) { const p = [], q = [], R = 0.46; for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N; for (const [t, u] of [[t0, 0], [t1, 0], [t1, l], [t0, 0], [t1, l], [t0, l]]) { p.push(x + 0.06 + t * largo, y + 2.1 - t * 0.5 + u * R * (1 - t * 0.92), z); q.push(t); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); m.pon(g, c); m.partes.at(-1).attributes.hueso.array.set(q); }
}
/** Por dónde corren las guirnaldas: el filo de las murallas y el cordón de las dos subidas, siempre por debajo de quien camina. Cada tramo, de clavo en clavo. */
export function colgaderos(sep = 3.3) {
  const T1 = [], echa = (l, anillo) => { let ult = null, van = []; for (const q of l) { if (!q) { ult = null; van = []; continue; } if (!ult) { ult = q; continue; } const d = Math.hypot(q[0] - ult[0], q[1] - ult[1], q[2] - ult[2]); if (d < sep) { van.push(q); continue; } if (d < sep * 1.9) { let s = 0; for (const p of van) s = Math.max(s, ((p[0] - ult[0]) * (q[2] - ult[2]) - (p[2] - ult[2]) * (q[0] - ult[0])) / Math.hypot(q[0] - ult[0], q[2] - ult[2]) * (((ult[3] + q[3]) * (q[2] - ult[2]) - (ult[4] + q[4]) * (q[0] - ult[0])) > 0 ? 1 : -1)); T1.push([Object.assign([...ult], { panza: s }), q, anillo]); } ult = q; van = []; } };
  for (const { k, sube, l } of ANCLAS.muros) echa(l.map((q) => q && [q[0] + q[3] * 0.24, q[1] + sube * 0.86, q[2] + q[4] * 0.24, q[3], q[4]]), k);
  const { abajo, arriba } = ANCLAS.filos; for (const [l, k] of [[abajo, 1], [arriba, 2]]) { const f = []; for (let i = 1; i < l.length; i++) for (let j = 0; j < 4; j++) f.push(l[0].map((_, n) => mezcla(l[i - 1][n], l[i][n], j / 4) + (n === 0 ? l[i][3] * 0.3 : n === 2 ? l[i][4] * 0.3 : 0))); echa(f, k); }
  T1.forEach(([a], i) => { if (sep === 3.3) a.panza += PANZAS.get(i) ?? 0; }); return T1.filter((_, i) => sep !== 3.3 || !NO.includes(i));
}
/** De clavo a clavo. Si el muro hace panza entre los dos, la cuerda la sigue. */
const cuerda = (m, a, b, cae) => { const en = (t) => { const k = 4 * t * (1 - t), s = (a.panza ?? 0) * k, n = s && Math.hypot(a[3] + b[3], a[4] + b[4]); return [mezcla(a[0], b[0], t) + (s && (s * (a[3] + b[3])) / n), mezcla(a[1], b[1], t) - cae * k, mezcla(a[2], b[2], t) + (s && (s * (a[4] + b[4])) / n)]; }; m.hueso = 0; m.tubo(Array.from({ length: 5 }, (_, i) => en(i / 4)), 0.035, '#5a4632', { n: 3, tramos: 6, tapas: false }); return en; };
/** Una hoja de papel picado: con su fleco y un hueco en medio. */
const HOJA = (() => { const s = new T.Shape(); s.moveTo(-0.5, 0); s.lineTo(-0.5, -0.9); for (let i = 0; i < 4; i++) { s.lineTo(-0.5 + i * 0.25 + 0.125, -1.08); s.lineTo(-0.5 + (i + 1) * 0.25, -0.9); } s.lineTo(0.5, 0); s.closePath(); const p = new T.Path(); [[0, -0.2], [0.24, -0.5], [0, -0.8], [-0.24, -0.5]].forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); s.holes.push(p); return new T.ShapeGeometry(s); })();
const PICO = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.46, 0, 0, 0, -1.15, 0, 0.46, 0, 0], 3)); g.computeVertexNormals(); return g; })();
/** Una corona de ciprés: el aro verde y lo suyo encima, flores de papel o moños y bolas. */
function coronon(m, x, y, z, ry, r, colores, mono = '') {
  const az = semilla(Math.round(x * 13 + y * 7)); m.hueso = 0;
  m.en({ x, y, z, ry }, () => {
    m.pon(new T.TorusGeometry(r, r * 0.27, 6, 18), ['#1f5a38', '#3a8a52']);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * ARO; m.pon(new T.IcosahedronGeometry(r * mezcla(0.16, 0.24, az()), 0), colores[i % colores.length], { x: Math.cos(a) * r, y: Math.sin(a) * r, z: r * 0.24, rz: az() * 6 }); }
    if (mono) { for (const l of [-1, 1]) m.pon(new T.ConeGeometry(r * 0.3, r * 0.62, 7), mono, { x: l * r * 0.32, y: -r * 0.98, z: r * 0.36, rz: l * 1.45 }).pon(new T.BoxGeometry(r * 0.2, r * 0.85, 0.05), mono, { x: l * r * 0.2, y: -r * 1.45, z: r * 0.3, rz: l * 0.24 }); m.esfera(r * 0.17, '#ffd873', { y: -r * 0.98, z: r * 0.42, n: 8 }); }
  });
}
/** Lo que va prendido: de día es papel o cáscara; al caer la noche alumbra por dentro. */
const prendido = (m, f) => { const antes = m.hueso; m.hueso = 3; f(); m.hueso = antes; };
/** Nada se pone en la línea entre la cámara (monitor y teléfono) y la cara de un vecino o de «Tú», por donde vaya. */
const OJOS = [[0, 23.8, 220], [-102, 45, 200]];
const estorba = (x, y, z, r) => { const mira = ([a, b, c], R) => OJOS.some(([ox, oy, oz]) => { const d = Math.hypot(a - ox, b - oy, c - oz), e = Math.hypot(x - ox, y - oy, z - oz); return e < d && Math.hypot((x - ox) * d / e - a + ox, (y - oy) * d / e - b + oy, (z - oz) * d / e - c + oz) < R + r; }); return ANCLAS.caras.some((c) => mira(c, 1.5)) || camino.some((q) => mira([q.p.x, q.p.y + 5.3, q.p.z], 1.7)); };
/** Lo que se para encima de una almena: su centro y su altura. */
const sobreAlmena = (f) => { let j = 0; for (const { k, sube, l } of ANCLAS.muros) for (let i = 0; i + 1 < l.length; i++) { const a = l[i], b = l[i + 1]; if (a && b && lejosDelMuro(a, b, sube)) f((a[0] + b[0]) / 2 - a[3] * 0.35, (a[1] + b[1]) / 2 + sube + 0.79, (a[2] + b[2]) / 2 - a[4] * 0.35, Math.atan2(a[3], a[4]), j++, k); } };
const lejosDelMuro = (a, b, sube) => { const x = (a[0] + b[0]) / 2 - a[3] * 0.35, z = (a[2] + b[2]) / 2 - a[4] * 0.35, y = a[1] + sube; return !camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 1.8 && Math.abs(c.p.y - y) < 5); };
/** Un farolito de papel, con su tapa y su base. */
function farolito(m, lu, x, y, z, c, i) {
  prendido(m, () => (i % 3 === 0 ? m.pon(new T.OctahedronGeometry(0.56, 0), [c, '#fff0c0'], { x, y, z, sy: 1.12 }) : m.pon(new T.CylinderGeometry(0.4, 0.33, 0.9, i % 3 === 1 ? 6 : 4), [c, '#fff0c0'], { x, y, z, ry: i })));
  m.hueso = 0; m.cil(0.14, 0.32, 0.14, '#6b4a33', { x, y: y + 0.52, z, n: 6 }).cil(0.34, 0.24, 0.12, '#6b4a33', { x, y: y - 0.5, z, n: 6 }); lu.push([x, y, z, 0.1, '#ffa040', 24]);
}
/** Un ayote con su cara de luz. */
function ayote(m, lu, x, y, z, ry, r) {
  m.hueso = 0; m.en({ x, y, z, ry }, () => {
    for (let i = 0; i < 7; i++) { const a = (i / 7) * ARO; m.pon(new T.IcosahedronGeometry(1, 1), i % 2 ? '#ef7d22' : '#f8953a', { x: Math.cos(a) * r * 0.42, y: r * 0.72, z: Math.sin(a) * r * 0.42, sx: r * 0.62, sy: r * 0.76, sz: r * 0.62 }); }
    m.cil(r * 0.09, r * 0.14, r * 0.5, '#5f8a3c', { y: r * 1.6, rz: 0.25, n: 5 });
    prendido(m, () => { for (const l of [-1, 1]) m.pon(new T.CircleGeometry(r * 0.25, 3).rotateZ(Math.PI / 2), '#ffd257', { x: l * r * 0.36, y: r * 0.95, z: r * 1.04 }); m.pon(new T.CircleGeometry(r * 0.42, 9, Math.PI, Math.PI), '#ffd257', { y: r * 0.62, z: r * 1.05 }); });
  }); lu.push([x + Math.sin(ry) * r, y + r * 0.8, z + Math.cos(ry) * r, 0.06, '#ff9a34', 48 * Math.min(1, r)]);
}
/** Una palma alzada: el nervio curvo y sus hojas. */
function palmon(m, x, y, z, ry, s) {
  const en = (t) => [t * t * 1.5 * s, (t * 5.2 - t * t * 1.1) * s, 0]; m.hueso = 0;
  m.en({ x, y, z, ry }, () => { m.tubo([0, 0.25, 0.5, 0.75, 1].map(en), (t) => 0.1 * s * (1 - t * 0.7), '#8a9a3e', { n: 4, tramos: 8 }); for (let i = 3; i < 15; i++) for (const l of [-1, 1]) { const t = i / 15, [a, b] = en(t), L = (1.5 - Math.abs(t - 0.5) * 1.3) * s; m.pon(new T.ConeGeometry(0.13 * s, L, 3).translate(0, L / 2, 0), ['#6f9a3a', '#d8cf78'], { x: a, y: b, rz: -t * 0.7 - l * 0.95, rx: l * 0.25, sz: 0.4 }); } });
}
/** La alfombra de aserrín: una sola, de la que se hace en la plaza a la puerta grande. Las orillas quedan libres: ahí se ven las losas y los faroles. */
const DE_LA_PLAZA = () => { const q = camino[0], c = new T.CubicBezierCurve3(new T.Vector3(-29, 0.2, 105.45), new T.Vector3(-25, 0.2, 105.4), new T.Vector3(q.p.x, 0.2, q.p.z).addScaledVector(DIR(), -4), new T.Vector3(q.p.x, q.p.y, q.p.z)); return Array.from({ length: 12 }, (_, i) => { const t = i / 12, d = c.getTangent(t), l = Math.sign(q.w.x * -DIR().z + q.w.z * DIR().x) || 1; return { p: c.getPoint(t), w: new T.Vector3(-d.z * l, 0, d.x * l).normalize(), k: q.k * t }; }); };
const DIR = () => new T.Vector3().subVectors(camino[1].p, camino[0].p).setY(0).normalize();
function alfombra(m) {
  const C = [...DE_LA_PLAZA(), ...camino.filter((c) => c.p.z > 29.4 && c.p.y < 13.4)], W = 1.06, F = 8, p = [], col = []; let s = 0, ant = null; const c = new T.Color();
  const tinta = (u, v) => { const a = Math.abs(u), k = ((v % 5.2) + 5.2) % 5.2, d = Math.abs(k - 2.6), o = Math.floor(v / 5.2) % 2; if (a > 0.8) return Math.floor(v / 0.65) % 2 ? '#f3c63a' : '#c2314a'; if (a > 0.66) return '#fbf4e2'; const r = a * 2.1 + d * 0.72; return r < 0.42 ? '#ffd23f' : r < 0.95 ? (o ? '#d8413a' : '#e76aa8') : r < 1.3 ? '#fbf4e2' : r < 1.75 ? (o ? '#3f7fd0' : '#7d4fb0') : d > 2.2 ? '#fbf4e2' : '#2f9a5a'; };
  const L = []; for (const q of C) { if (ant) s += q.p.distanceTo(ant); ant = q.p; L.push([q, s]); }
  const en = (i, t, u) => { const [a, sa] = L[i], [b, sb] = L[i + 1], X = (k) => mezcla(a.p[k], b.p[k], t) + mezcla(a.w[k], b.w[k], t) * u * W; return [X('x'), mezcla(a.p.y + a.k * u * W, b.p.y + b.k * u * W, t) + 0.3, X('z'), mezcla(sa, sb, t)]; };
  for (let i = 0; i + 1 < L.length; i++) { const n = Math.max(1, Math.round((L[i + 1][1] - L[i][1]) / 0.42)); for (let j = 0; j < n; j++) for (let f = 0; f < F * 2; f++) { const u0 = f / F - 1, u1 = (f + 1) / F - 1, A = en(i, j / n, u0), B = en(i, j / n, u1), D = en(i, (j + 1) / n, u0), E = en(i, (j + 1) / n, u1); for (const q of [A, D, E, A, E, B]) p.push(q[0], q[1], q[2]); c.set(tinta((u0 + u1) / 2, A[3])); for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b); } }
  if (!p.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); m.hueso = 0; m.pon(g, new Float32Array(col));
}
/** El frente del arco de una puerta: [centro x, y del centro del medio punto, z, giro, radio]. */
const ARCOS = () => { const [[x, z, y, r], [a, b, c, d]] = PUERTAS; return [[x + Math.sin(r) * 1.45, y + 5.7, z + Math.cos(r) * 1.45, r, 3.4], [a + Math.sin(d) * 1.45, c + 6.4, b + Math.cos(d) * 1.45, d, 5.1]]; };
/** Una guirnalda gorda que sigue el arco de la puerta, con lo que se le ponga cada tanto. */
function arcada(m, [x, y, z, ry, r], verde, cada, f) { m.en({ x, y, z, ry }, () => { m.hueso = 0; m.tubo(Array.from({ length: 13 }, (_, i) => { const a = -0.24 + (i / 12) * (Math.PI + 0.48); return [Math.cos(a) * r, Math.sin(a) * r, 0]; }), 0.3, verde, { n: 6, tramos: 30 }); const n = Math.round((r * (Math.PI + 0.4)) / cada); for (let i = 0; i <= n; i++) { const a = -0.2 + (i / n) * (Math.PI + 0.4); f(Math.cos(a) * r, Math.sin(a) * r, 0.26, i); } }); }
/** De la plaza a la puerta: palos por la orilla de atrás del camino y una cuerda de uno a otro. Por atrás y más abajo que la cara de quien sube. */
function delCamino(m, f) {
  let ult = null, s = 0, ant = null; for (const q of camino) { if (ant) s += q.p.distanceTo(ant.p); if (q.p.y > 12.6 || q.p.z > 98) { ant = q; continue; } ant = q; if (ult && s < 6.4) continue; const l = q.w.z < 0 ? 1 : -1, x = q.p.x + q.w.x * 2.3 * l, z = q.p.z + q.w.z * 2.3 * l, y = altura(x, z), p = [x, y + 3.1, z]; m.hueso = 0; m.cil(0.07, 0.09, 3.3, '#8a5634', { x, y: y + 1.55, z, n: 5 }).esfera(0.15, '#ffd873', { x, y: y + 3.28, z, n: 6 }); if (ult) f(ult, p, Math.atan2(-(p[2] - ult[2]), p[0] - ult[0])); ult = p; s = 0; }
}
const ANIL_B = ['#1f5cb4', '#ffffff'], LUZ_DE = [['#ff4d3d', '#ffc53a', '#3fc46a', '#48a8ff', '#ff7ac2'], ['#ff5a45', '#ffd06a', '#ffe9b8'], ['#ffe2a0', '#fff4d6']];
/** Lo de cada fiesta: a `m`, telas y papel; a `lu`, las luces. */
const ARMA = {
  // Navidad: luces de almena en almena, cada anillo con las suyas; coronas en las puertas y la estrella en la torre más alta del castillo.
  navidad(m, lu, extra) {
    let k = 0; for (const [a, b, anillo] of colgaderos()) { const en = cuerda(m, a, b, 0.42), L = Math.hypot(a[0] - b[0], a[2] - b[2]), n = Math.max(3, Math.round(L / 0.95)); for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.5) / n); lu.push([x, y - 0.12, z, 0.155, LUZ_DE[anillo][k++ % LUZ_DE[anillo].length], 6.5]); } }
    for (const [x, y, z, r, h] of ANCLAS.techos) { const n = Math.max(10, Math.round(r * 6)), V = 2.6; for (let i = 0; i < n; i++) { const t = (i + 0.4) / n, a = t * V * ARO, R = r * (1 - t) + 0.12; lu.push([x + Math.sin(a) * R, y + h * t + 0.1, z + Math.cos(a) * R, 0.14, y > 40 ? (i % 3 ? '#ffe2a0' : '#fff4d6') : LUZ_DE[0][i % 5], 6.5]); } } // cada techo de torre, con su espiral
    { const az = semilla(29), [a, b, c] = PUERTAS[1]; for (let i = 0; i < 54; i++) { const u = az() * 2 - 1, v = az(); lu.push([a + (1.7 + u * 4.9) * 1.4, c + 14.2 + v * 3.6 * (1 - u * u * 0.55), b + 1.2 + Math.sqrt(1 - u * u * 0.9) * 2.6 * (1 - v * 0.5), 0.17, LUZ_DE[0][i % 5], 6.5]); } } // el árbol del arco, entero
    const puestas = new Set([0, 1, 4, 5, 6, 7]); sitiosDePano(false).forEach((q, i) => puestas.has(i) && pano(m, q, TELAS.navidad[0]));
    ARCOS().forEach((q, i) => { arcada(m, q, ['#1f5a38', '#3a8a52'], 0.9, (x, y, z, j) => { m.pon(new T.IcosahedronGeometry(0.24, 0), j % 2 ? '#d93a32' : '#ffc94d', { x, y, z }); }); if (!i) coronon(m, q[0], q[1] + q[4] + 0.2, q[2] + 0.3, q[3], 1.15, ['#d93a32', '#ffc94d'], '#d93a32'); });
    for (const [X, Y, Z, s] of ANCLAS.pinos) for (let i = 0; i < 9; i++) { const t = (i + 0.4) / 9, a = i * 2.2, r = s * mezcla(1, 0.12, t); lu.push([X + Math.sin(a) * r, Y + s * mezcla(0.9, 3.5, t), Z + Math.cos(a) * r, 0.12, i % 2 ? COLORES[i % 5] : '#ffe2a0', 6]); }
    const [x, y, z] = [42, 56.4, -16.6]; estrella(extra.oro, 1.85, 0.78, 0.5, {}); extra.en = [x, y, z + 0.4]; extra.halos.push([x, y, z + 0.8, 7.5]); extra.rayos.push([x, y, z + 1.2, 6.5]);
    for (const [dx, dz, w, h, c, ci, ry] of [[-7.6, 5.4, 1.5, 1.3, '#3f8fe0', '#fff1dc', 0.3], [-9, 4.4, 1.2, 1.7, ROJO, ORO, -0.3], [-6.4, 6.4, 1, 0.9, '#3aa06a', ORO, 0.1]]) { const X = PUERTAS[0][0] + dx, Z = PUERTAS[0][1] + dz; regalo(m, X, altura(X, Z), Z, w, h, w * 0.9, c, ci, ry); }
  },
  // Semana Santa: mantos morados, palmas en las puertas y la alfombra que sube por el camino. El jueves y el viernes, además, los libros se guardan en su torre.
  santa(m, _lu, _extra, { calla, pascua }) {
    if (calla) alfombra(m); sitiosDePano(true).forEach((q, i) => pano(m, q, pascua ? TELAS.pascua[0] : TELAS.santa[i % 2])); // la alfombra se hace el jueves y el viernes; el domingo de Pascua, todo de blanco
    const [x, z, y] = PUERTAS[0]; if (!calla) { for (const l of [-1, 1]) for (const [e, s, g] of [[3.5, 1.15, 0], [6.8, 0.95, 0.4]]) palmon(m, x + l * e, y - 0.2, z + 2.6, l > 0 ? g : Math.PI - g, s); ARCOS().forEach((q) => arcada(m, q, ['#6f9a3a', '#a9b75a'], 1.3, (a, b, c, j) => { m.pon(new T.ConeGeometry(0.2, 1, 4), ['#7fa142', '#d8cf78'], { x: a, y: b, z: c, rz: j * 0.9 }); })); }
  },
  // Agosto: papel picado de almena en almena, paños de cuatro colores y gallardetes en las torres.
  agosto(m) {
    const P = ['#ee7a22', '#1a9a9f', '#ffc02e', '#e0589a', '#fff3dc']; let k = 0;
    for (const [a, b] of colgaderos()) { const en = cuerda(m, a, b, 0.3), L = Math.hypot(a[0] - b[0], a[2] - b[2]), ry = Math.atan2(a[3], a[4]), n = Math.max(2, Math.round(L / 1.12)); for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.5) / n); m.hueso = 0.75; m.pon(HOJA, P[k++ % 5], { x: x + a[3] * 0.06, y, z: z + a[4] * 0.06, ry, s: 1.18 }); } }
    delCamino(m, (a, b, ry) => { const en = cuerda(m, a, b, 0.45), n = Math.max(3, Math.round(Math.hypot(a[0] - b[0], a[2] - b[2]) / 1.2)); for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.5) / n); m.hueso = 0.75; m.pon(HOJA, P[k++ % 5], { x, y, z, ry, s: 1.1 }); } });
    sitiosDePano(true).forEach((q, i) => pano(m, q, TELAS.agosto[i % 4])); ANCLAS.puntas.forEach(([x, y, z], i) => gallardete(m, x, y, z, [P[i % 4], P[(i + 2) % 4]]));
    ARCOS().forEach((q) => arcada(m, q, '#fff3dc', 0.75, (x, y, z, j) => { m.pon(new T.IcosahedronGeometry(0.36, 0), P[j % 4], { x, y, z }); }));
  },
  // Septiembre: azul y blanco, y un farolito de papel sobre cada almena, que la noche del 14 alumbran el reino entero.
  patria(m, lu) {
    const F = ['#ffb43c', '#ff7a4a', '#ffe08a', '#ff9a5a', '#ff8fb0', '#ffd05a']; let k = 0;
    for (const [a, b] of colgaderos()) { const en = cuerda(m, a, b, 0.3), L = Math.hypot(a[0] - b[0], a[2] - b[2]), ry = Math.atan2(a[3], a[4]), n = Math.max(2, Math.round(L / 1.05)); for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.5) / n); m.hueso = 0.75; m.pon(PICO, ANIL_B[k++ % 2], { x: x + a[3] * 0.06, y, z: z + a[4] * 0.06, ry }); } }
    let j = 0; sobreAlmena((x, y, z, _ry, i) => { if (i % 2 === 0 && !estorba(x, y + 0.6, z, 0.7)) farolito(m, lu, x, y + 0.56, z, F[j % 6], j++); });
    { let s = 0, lado = 1, ant = null; for (const q of camino) { if (ant) s += q.p.distanceTo(ant); ant = q.p; if (q.p.y > 12.6 || q.p.z > 97 || s < 2.6) continue; s = 0; lado = -lado; const x = q.p.x + q.w.x * 2.1 * lado, z = q.p.z + q.w.z * 2.1 * lado, y = altura(x, z); m.hueso = 0; m.cil(0.09, 0.12, 1.5, '#a8703f', { x, y: y + 0.65, z, n: 6 }); farolito(m, lu, x, y + 1.95, z, F[j % 6], j++); } } // el río de farolitos, de la plaza a la puerta
    sitiosDePano(true).forEach((q) => pano(m, q, TELAS.patria[0], { tres: true })); ANCLAS.puntas.forEach(([x, y, z]) => gallardete(m, x, y, z, ANIL_B));
  },
  // Los difuntos: coronas de ciprés con flores de papel, una vela en cada ventana y, para la calabiuza, ayotes con luz sobre las almenas.
  difuntos(m, lu) {
    const F = ['#f39a1e', '#ffd23f', '#f6f0e6', '#8a5fd0', '#e76aa8']; let k = 0, u = 0;
    for (const [a, b] of colgaderos()) { const en = cuerda(m, a, b, 0.5), n = Math.max(3, Math.round(Math.hypot(a[0] - b[0], a[2] - b[2]) / 0.62)); for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.5) / n); m.pon(new T.IcosahedronGeometry(0.24 + (i % 2) * 0.07, 0), F[k++ % 5], { x: x + a[3] * 0.1, y: y - 0.05, z: z + a[4] * 0.1, ry: k }); } const [x, y, z] = en(0.5); if (u++ % 2) { m.cil(0.03, 0.03, 0.5, '#5a4632', { x: x + a[3] * 0.5, y: y - 0.2, z: z + a[4] * 0.5, n: 3 }); ayote(m, lu, x + a[3] * 0.5, y - 1.5, z + a[4] * 0.5, Math.atan2(a[3], a[4]) * 0.8, 0.62); } } // un ayotito con luz, colgado de una guirnalda sí y otra no
    let j = 0; sobreAlmena((x, y, z, ry, i, anillo) => { if (i % 4 === 2 && anillo < 2 && !(anillo === 0 && x < 0) && !estorba(x, y + 0.8, z, 1.1)) ayote(m, lu, x, y - 0.05, z, ry * 0.6, 0.9 + (j++ % 3) * 0.12); }); // ninguno junto a la bandera del campamento, que es del mismo color
    const [x, z, y] = PUERTAS[0]; for (const [dx, dz, r] of [[-6.4, 4.6, 1.05], [13.4, 5.4, 1.25], [15.6, 4.6, 0.9]]) { const X = x + dx, Z = z + dz; ayote(m, lu, X, Math.min(y, altura(X, Z)) - 0.05, Z, dx > 0 ? -0.2 : 0.2, r); }
    { let s = 0, lado = 1, ant = null; for (const q of camino) { if (ant) s += q.p.distanceTo(ant); ant = q.p; if (q.p.y > 12 || q.p.z > 94 || s < 7.4) continue; s = 0; lado = -lado; const X = q.p.x + q.w.x * 2.7 * lado, Z = q.p.z + q.w.z * 2.7 * lado; ayote(m, lu, X, altura(X, Z) - 0.05, Z, 0.1, 0.9 + (j++ % 2) * 0.16); } } // y por el camino, de la plaza a la puerta
    ARCOS().forEach((q) => arcada(m, q, ['#1f5a38', '#3a8a52'], 0.62, (a, b, c, i) => { m.pon(new T.IcosahedronGeometry(0.38, 0), F[i % 5], { x: a, y: b, z: c, rz: i }); }));
    for (const [a, b, c, ry, w] of sitiosDePano(true)) coronon(m, a, b - 1.5, c, ry, Math.min(1.1, w * 0.62), F, '#6f4a96');
    for (const [q, w, h] of ANCLAS.ventanas) { if (!w || w < 0.5) continue; const p = new T.Vector3(w * 0.12, -h / 2 + 0.05, 0.3).applyMatrix4(q); m.hueso = 0; m.cil(0.09, 0.09, 0.34, '#fff6e2', { x: p.x, y: p.y + 0.1, z: p.z, n: 5 }); lu.push([p.x, p.y + 0.42, p.z, 0.11, '#ffc062', 9]); }
  },
  // La fiesta de una meta: paños naranja, gallardetes en cada torre y luces de oro. Los libros abren la ronda.
  meta(m, lu, extra, { de }) {
    const P = ['#fff1d6', '#e8b64a']; if (!de) { let k = 0; for (const [a, b] of colgaderos()) { const en = cuerda(m, a, b, 0.42), n = Math.max(3, Math.round(Math.hypot(a[0] - b[0], a[2] - b[2]) / 1)); for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.5) / n); lu.push([x, y - 0.12, z, 0.15, k++ % 3 ? '#ffcf6a' : '#ff8f3a', 6.5]); } } delCamino(m, (a, b) => { const en = cuerda(m, a, b, 0.45); for (let i = 0; i < 7; i++) { const [x, y, z] = en((i + 0.5) / 7); lu.push([x, y - 0.12, z, 0.17, k++ % 3 ? '#ffcf6a' : '#ff8f3a', 6]); } }); }
    sitiosDePano(!de).forEach((q) => pano(m, q, TELAS.meta[0])); ANCLAS.puntas.forEach(([x, y, z]) => gallardete(m, x, y, z, P, 4.2));
    ARCOS().forEach((q) => arcada(m, q, '#ffd873', 0.7, (x, y, z, j) => { m.pon(new T.IcosahedronGeometry(0.34, 0), j % 2 ? '#f2862a' : '#fff3dc', { x, y, z }); }));
  },
};
/** Los difuntos y las patrias se alumbran con velas y candiles: siguen cuando se va la luz. */
const DE_FUEGO = ['patria', 'difuntos'];
/** Lo que se va colgando o descolgando: el paño baja desde su vara, y lo demás aparece a pedacitos. */
const PASA = 'if (uEntra < .999) { float q = fract(sin(dot(floor(vMundo.xy*7.) + floor(vMundo.z*7.), vec2(12.9898, 78.233)))*43758.5453); if ((vH > 0. && vH < 1.5 ? .65*vH + .3*q : q) > uEntra) discard; }';
const pizca = (entra) => mate({ side: T.DoubleSide, uniforms: { uEntra: entra } }, {
  cabezaV: 'attribute float hueso; varying float vH; uniform float uReloj, uCalla;',
  // Las telas se mecen hacia afuera del muro, nunca hacia adentro, cada seis segundos. El jueves y el viernes santo, casi nada.
  vertice: 'vH = hueso; if (hueso > 0. && hueso < 1.5) { float f = uReloj*1.0472 + position.x*.55 + position.y*.7 + position.z*.3, q = hueso*hueso*(1. - .85*uCalla); transformed += normal*q*.17*(1. + sin(f)); transformed.x += q*.06*sin(f + 1.7); transformed.y += q*.05*sin(f + .8); }',
  cabeza: 'varying float vH; uniform float uReloj, uEntra;',
  color: `${PASA} if (vH > 0. && vH < 1.5) diffuseColor.rgb *= 1. + .13*vH*sin(vMundo.x*2.6 + vMundo.y*.9 + uReloj*1.0472);`, // los pliegues
  brillo: 'if (vH > 2.5) outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1.22,1.02,.78) + vec3(.10,.03,0.), uNoche); else outgoingLight += diffuseColor.rgb*vec3(1.,.72,.44)*uNoche*(vH > 0. ? .42 : .20);',
});
/** Una fiesta armada, con cuánto ha entrado (`entra`, de 0 a 1). */
function arma(cual, q) {
  const g = new T.Group(), entra = { value: 0 }, m = new Modelo(), oro = new Modelo(), lu = [], extra = { oro, halos: [], rayos: [], en: [0, 0, 0] };
  m.detalle = 0.8;
  ARMA[cual](m, lu, extra, q);
  const o = new T.Mesh(m.geometria(), pizca(entra)), alFinal = [];
  o.receiveShadow = true;
  g.add(o);
  if (lu.length) g.add(luces(lu, { entra, fuego: DE_FUEGO.includes(cual) }));
  if (oro.partes.length) { const e = new T.Mesh(oro.geometria(), oroVivo()); e.position.set(...extra.en); alFinal.push(e); }
  if (extra.halos.length) alFinal.push(halos(extra.halos, '#ffc860', 0.6));
  if (extra.rayos.length) alFinal.push(destellos(extra.rayos));
  if (alFinal.length) g.add(...alFinal);
  g.traverse((h) => h.layers.set(1)); // como lo demás pequeño, no se repite en el espejo del agua
  return Object.assign(g, { entra, va: 1, pasa(k) { entra.value = k; alFinal.forEach((h) => { h.visible = k > 0.7; if (h.isMesh && h.material.vertexColors) h.scale.setScalar(paso(0.7, 1, k)); }); } });
}
/** Cuánto tarda en colgarse lo de una fiesta, y en subir los libros, en segundos. */
const TARDA = 2.6;
/** El reino en fiestas. `pon({ de, meta }, deUna)`: la fiesta del día y si se cruzó una meta; `mueve(dt)`, lo que se está colgando o descolgando. */
export function engalana() {
  const G = new T.Group(), puestas = new Map(), va = { calla: 0, meta: 0 }, hacia = { calla: 0, meta: 0 };
  const suelta = (k, g) => { g.traverse((h) => { h.geometry?.dispose(); h.material?.dispose(); }); G.remove(g); puestas.delete(k); };
  const anima = () => { U.uCalla.value = paso(0, 1, va.calla); U.uGala.value = paso(0, 1, va.meta); };
  return {
    grupo: G,
    pon({ de = '', meta = false }, deUna) {
      const cual = de === 'calla' || de === 'pascua' ? 'santa' : de, piden = [[cual && `${de}|${meta}`, cual], [meta && `meta|${cual}`, 'meta']].filter(([k]) => k), q = { de: cual, calla: de === 'calla', pascua: de === 'pascua' };
      Object.assign(hacia, { calla: q.calla ? 1 : 0, meta: meta ? 1 : 0 });
      for (const [k, g] of puestas) if (!piden.some(([p]) => p === k)) { g.va = 0; if (deUna) suelta(k, g); }
      for (const [k, c] of piden) {
        let g = puestas.get(k);
        if (!g) { g = arma(c, q); puestas.set(k, g); G.add(g); g.pasa(0); }
        g.va = 1;
        if (deUna) g.pasa(1);
      }
      if (deUna) { Object.assign(va, hacia); anima(); }
    },
    mueve(dt) {
      const d = dt / TARDA, hasta = (x, y) => x + Math.sign(y - x) * Math.min(d, Math.abs(y - x));
      if (va.calla !== hacia.calla || va.meta !== hacia.meta) { for (const k of ['calla', 'meta']) va[k] = hasta(va[k], hacia[k]); anima(); }
      for (const [k, g] of puestas) if (g.entra.value !== g.va) { g.pasa(hasta(g.entra.value, g.va)); if (!g.entra.value) suelta(k, g); }
    },
  };
}
