// (659) Los campos del reino, del pueblo al pie del castillo: muros bajos de piedra seca, un seto, surcos de lavanda, almiares y las ruinas de una ermita con su hiedra. Lo de
// piedra labrada va con la peña (taller.js: `S`) y lo demás con el camino: ni una llamada más. Dónde va cada cosa, en campo-plano.js.
import * as T from 'three';
import { caraBola, CANTO, piedra, tallada } from './canteria.js';
import { ALMIARES, enRuina, FAROLES, LAVANDA, MUROS, RUINA, SETOS, VEREDA } from './campo-plano.js';
import { en } from './forma.js';
import { piedraDeLaLaguna } from './muelle-laguna.js';
import { farolon, P, PIEDRAS, ROCAS, S, todos } from './taller.js';
import { altura } from './terreno.js';
import { mezcla, semilla } from './util.js';

const { PI, abs, sin, cos, atan2, hypot, floor, round, max, min } = Math;
const SECA = ['#b9ae94', '#ada28a', '#c6bca2', '#a2977f', '#cfc5ab'], VERDE = ['#2f6b37', '#6fae4c'];

/** Los puntos de una línea, cada `cada` metros: [x, z, hacia dónde va, metros desde el principio, de qué tramo]. */
function pasos(p, cada) {
  const c = new T.CatmullRomCurve3(p.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), L = c.getLength(), n = max(2, round(L / cada)), r = [];
  for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), t = c.getTangentAt(i / n), k = p.reduce((b, [x, z], j) => { const d = hypot(x - q.x, z - q.z); return d < b[0] ? [d, j] : b; }, [99, 0])[1]; r.push([q.x, q.z, atan2(-t.z, t.x), (i / n) * L, k]); }
  return r;
}
/** Una mata de hierba alta: hojas finas de tres caras que se mecen. */
export function hierbaAlta(m, x, y, z, s, az, tono = ['#4a8a3c', '#8dbf58']) {
  const antes = m.hueso;
  m.hueso = 0.1;
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + az(), h = s * (0.42 + az() * 0.4), d = 0.14 * s + az() * 0.14; m.pon(new T.ConeGeometry(0.075 * s + 0.02, h, 3, 1, true), tono, { x: x + cos(a) * d, y: y + h * 0.42, z: z + sin(a) * d, rz: -cos(a) * 0.45, rx: sin(a) * 0.45, ry: az() * 6 }); }
  m.hueso = antes;
}
/** Un muro de piedra seca: por dentro, un lomo oscuro; por fuera, sus piedras, y arriba las que lo tapan. Alguna se le cayó. */
export function muro(m, { p, alto, paso = null }, az) {
  const l = pasos(p, 0.42), abre = paso && l.map(([x, z]) => { const [a, b] = paso.map((i) => p[i]), u = b[0] - a[0], v = b[1] - a[1], t = ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v); return t > 0 && t < 1; });
  const pos = [], col = [], c = new T.Color(), cara = (q, tono) => { for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...q[i]); c.set(tono).toArray(col, col.length); } };
  const orilla = ([x, z, ry], u, h) => [x + sin(ry) * u, altura(x, z) + h, z + cos(ry) * u];
  for (let i = 0; i + 1 < l.length; i++) {
    if (abre && (abre[i] || abre[i + 1])) continue;
    const a = l[i], b = l[i + 1], h = alto * 0.84;
    cara([orilla(a, 0.31, -0.35), orilla(b, 0.31, -0.35), orilla(b, 0.23, h), orilla(a, 0.23, h)], '#8d836d');
    cara([orilla(b, -0.31, -0.35), orilla(a, -0.31, -0.35), orilla(a, -0.23, h), orilla(b, -0.23, h)], '#8d836d');
    cara([orilla(a, 0.23, h), orilla(b, 0.23, h), orilla(b, -0.23, h), orilla(a, -0.23, h)], '#a69b82');
  }
  for (const [i, s] of [[0, -1], [l.length - 1, 1]]) { const q = l[i], h = alto * 0.84, e = s < 0 ? [-0.31, 0.31] : [0.31, -0.31]; cara([orilla(q, e[0], -0.35), orilla(q, e[1], -0.35), orilla(q, e[1] * 0.75, h), orilla(q, e[0] * 0.75, h)], '#8d836d'); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  m.pon(g, new Float32Array(col));
  const cierra = (s) => abre && abre[max(0, min(l.length - 1, round((s / l.at(-1)[3]) * (l.length - 1))))], en = (s) => { const f = (s / l.at(-1)[3]) * (l.length - 1), i = min(l.length - 2, floor(f)), a = l[i], b = l[i + 1], t = f - i; return [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t), a[2], atan2(altura(b[0], b[1]) - altura(a[0], a[1]), hypot(b[0] - a[0], b[1] - a[1]))]; };
  const L = l.at(-1)[3], pon = (s, u, h, w, al, d, o = {}) => { if (cierra(s)) return; const [x, z, ry, rz] = en(s); m.pon(piedra(round(w * 10) / 10, round(al * 20) / 20, d, 0.05, false, true), SECA[floor(az() * 5)], { x: x + sin(ry) * u, y: altura(x, z) + h, z: z + cos(ry) * u, ry: ry + (az() - 0.5) * 0.12, rz: rz + (az() - 0.5) * 0.08, ...o }); };
  // Las que tapan, y las de cada cara: dos hiladas por delante; por detrás, que casi no se ve, una.
  for (let s = 0.05; s < L - 0.3;) { const w = 0.46 + az() * 0.34; if (az() > 0.06) pon(s + w / 2, 0, alto * 0.86, w - 0.03, 0.17 + az() * 0.09, 0.64); s += w; }
  for (const [u, h, al, k] of [[0.3, 0.14, 0.32, 1], [0.27, 0.45, 0.29, 0.9], [-0.29, 0.34, 0.36, 1.3]]) for (let s = 0.12; s < L - 0.2;) { const w = (0.42 + az() * 0.42) * k; pon(s + w / 2, u, h * (alto / 0.95) + (az() - 0.5) * 0.03, w - 0.03, al, 0.16); s += w; }
  // Piedras al pie y hierba que se mete entre ellas.
  for (let s = 0.6; s < L; s += 1.5 + az() * 1.3) {
    if (cierra(s)) continue;
    const [x, z, ry] = en(s), u = 0.5 + az() * 0.4, X = x + sin(ry) * u, Z = z + cos(ry) * u;
    if (az() < 0.4) m.pon(CANTO[floor(az() * 4)], SECA[floor(az() * 5)], { x: X, y: altura(X, Z) + 0.05, z: Z, sx: 0.26 + az() * 0.16, sy: 0.18, sz: 0.24, ry: az() * 6 }); else hierbaAlta(m, X, altura(X, Z), Z, 0.7 + az() * 0.3, az);
  }
  if (abre) for (const i of paso) pilar(m, ...p[i], 0.5);
}
/** Un pilar de los que cierran un muro, con su tapa en punta. */
function pilar(m, x, z, ry) {
  const y = altura(x, z);
  m.en({ x, y, z, ry }, () => { m.pon(piedra(0.8, 0.5, 0.8, 0.06), SECA[1], { y: 0.05 }).pon(piedra(0.62, 1.4, 0.62, 0.05), SECA[2], { y: 0.7 }).pon(piedra(0.82, 0.16, 0.82, 0.04, true), SECA[4], { y: 1.42 }).pon(tallada(new T.ConeGeometry(0.5, 0.42, 4, 1).rotateY(PI / 4)), SECA[2], { y: 1.7 }); });
}
/** El farol de un poste: brazo de hierro y luz. */
function deBrazo([x, y, z]) { P.cil(0.035, 0.05, 1.5, '#3b3a40', { x: x - 0.02, y: y - 0.55, z: z - 0.22, n: 5 }).bloque(0.06, 0.06, 0.34, '#3b3a40', { x, y: y + 0.2, z: z - 0.1, r: 0.01 }); farolon(x, y - 0.08, z, 0.19); }

/** Un seto podado, con alguna flor. */
function seto(m, { p, alto }, az) {
  for (const [x, z, ry, s] of pasos(p, 0.92)) { m.hueso = 0.02; m.pon(caraBola(0.7, floor(s * 3)), ['#2c6a38', '#79b552'], { x, y: altura(x, z) + alto * 0.42, z, ry, sx: 1.12, sy: (alto / 1.3) * (0.95 + az() * 0.12), sz: 0.8 }); for (let i = 0; i < 2; i++) m.pon(new T.OctahedronGeometry(0.075), ['#ffffff', '#c3b0ee', '#ffffff'][i], { x: x + (az() - 0.5) * 0.9, y: altura(x, z) + alto * (0.66 + az() * 0.3), z: z + 0.42 + az() * 0.1 }); m.hueso = 0; }
}
/** La lavanda: surcos de matas grises con sus espigas. */
function lavanda(m, az) {
  for (const [x0, x1, za, zb] of LAVANDA) for (let x = x0; x < x1; x += 0.58) {
    const z = mezcla(za, zb, (x - x0) / (x1 - x0)) + (az() - 0.5) * 0.1, y = altura(x, z), s = 0.9 + az() * 0.25;
    m.pon(CANTO[floor(az() * 4)], ['#4f7a45', '#7da864'], { x, y: y + 0.08, z, sx: 0.4 * s, sy: 0.24 * s, sz: 0.4 * s, ry: az() * 6 });
    m.hueso = 0.05;
    // La flor: una almohada morada y sus espigas, que la redondean.
    m.pon(CANTO[floor(az() * 4)], ['#58459c', '#9a83dd'], { x, y: y + 0.34 * s, z, sx: 0.4 * s, sy: 0.22 * s, sz: 0.38 * s, ry: az() * 6 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + az() * 0.5, r = Math.sqrt((i + 0.4) / 9), h = (0.5 - r * 0.1 + az() * 0.1) * s; m.pon(new T.ConeGeometry(0.1, h, 4, 1, true), i % 3 ? ['#6f5bb8', '#bba6f4'] : ['#8a76d2', '#dccffd'], { x: x + cos(a) * 0.34 * r * s, y: y + (0.42 - 0.12 * r) * s + h * 0.36, z: z + sin(a) * 0.31 * r * s, rz: -cos(a) * 0.7 * r, rx: sin(a) * 0.7 * r }); }
    m.hueso = 0;
  }
}
/** Un almiar: la paja amontonada alrededor de su palo. */
function almiar(m, [x, z, k], az) {
  m.en({ x, y: altura(x, z) - 0.06, z, s: k, ry: az() * 6 }, () => {
    m.torno([[0, 2.5], [0.16, 2.42], [0.5, 2.02], [0.86, 1.45], [1.08, 0.85], [1.12, 0.45], [1.0, 0], [0, 0]].reverse(), ['#b28a3c', '#f2d382'], { n: 13 }).cil(0.05, 0.06, 0.7, '#7a5236', { y: 2.7, n: 5 });
    for (const [y, r] of [[1.02, 1.045], [1.72, 0.7]]) m.torno([[r - 0.02, y - 0.05], [r + 0.05, y], [r - 0.06, y + 0.05]], '#8a6a3a', { n: 13 });
    for (let i = 0; i < 16; i++) { const a = i * 0.393 + az() * 0.2; m.pon(new T.ConeGeometry(0.09, 0.62, 3, 1, true), i % 2 ? '#e2bf69' : '#c99f4c', { x: cos(a) * 1.04, y: 0.24, z: sin(a) * 1.04, rz: cos(a) * 0.34, rx: -sin(a) * 0.34 }); }
  });
}

// ── La ermita ──
const FILA = 0.66, H = (k) => k * FILA - RUINA.y; // las hiladas que pinta la piedra van a esta altura: por ahí se rompe el muro
/** Un muro en pie, de `prof` de grueso: `l`, hasta dónde llega cada pedazo y a qué hilada. Las piedras que faltan dejan el borde a escalones. */
function lienzo(l, prof, ventana, o, tono) {
  const s = new T.Shape(), a = l[0][0];
  s.moveTo(a, -1.6);
  l.slice(1).forEach(([x, k], i) => { s.lineTo(l[i][0], H(k)); s.lineTo(x, H(k)); });
  s.lineTo(l.at(-1)[0], -1.6);
  s.lineTo(a, -1.6);
  if (ventana) s.holes.push(ventana);
  S.pon(tallada(new T.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -prof / 2)), tono, o);
}
function ermita(m, az) {
  const { x, z, ry, y } = RUINA, VX = -0.35, A = 0.82, Y0 = 1.3, Y1 = 2.75, R = A * 2;
  todos({ x, y, z, ry }, () => {
    // El piso, sobre su basamento, y las gradas.
    S.bloque(6.7, 2.6, 5.9, PIEDRAS[1], { y: -1.3, r: 0.08 }).bloque(6.9, 0.24, 6.1, '#f1e6cc', { y: -0.13, r: 0.05 });
    for (let i = 0; i < 4; i++) S.bloque(2.3 + i * 0.12, 0.9, 0.62, i % 2 ? PIEDRAS[0] : '#f6edd8', { x: -0.5, y: -0.78 - i * 0.32, z: 3.2 + i * 0.46, r: 0.05 });
    // El muro del fondo, con su ventana en punta; los de los lados bajan a escalones.
    const w = new T.Path();
    w.moveTo(VX - A, Y0); w.lineTo(VX + A, Y0); w.lineTo(VX + A, Y1);
    w.absarc(VX - A, Y1, R, 0, PI / 3, false);
    w.absarc(VX + A, Y1, R, (2 * PI) / 3, PI, false);
    w.lineTo(VX - A, Y0);
    lienzo([[-3, 0], [-2.35, 18], [-1.7, 19], [-1.05, 20], [0.55, 21], [1.1, 20], [1.65, 18], [2.25, 16], [3, 14]], 0.82, w, { z: -2.45 }, PIEDRAS[0]);
    lienzo([[-2.1, 0], [-1.3, 17], [-0.5, 16], [0.7, 15], [1.7, 14], [2.6, 13]], 0.74, null, { x: -2.62, ry: -PI / 2 }, PIEDRAS[1]);
    lienzo([[-2.1, 0], [-1.35, 15], [-0.5, 13]], 0.74, null, { x: 2.62, ry: -PI / 2 }, PIEDRAS[1]);
    lienzo([[1.5, 0], [2.05, 15], [2.7, 16]], 0.74, null, { x: 2.62, ry: -PI / 2 }, PIEDRAS[1]);
    // El cerco de la ventana, por las dos caras, su repisa y el parteluz roto.
    for (const f of [-2.03, -2.87]) for (const l of [-1, 1]) {
      for (let i = 0; i < 4; i++) { const a = ((i + 0.5) / 4) * (PI / 3), c = VX - l * A; S.bloque(0.3, 0.42, 0.14, i % 2 ? '#f6edd8' : '#e3d5b4', { x: c + l * cos(a) * (R + 0.14), y: Y1 + sin(a) * (R + 0.14), z: f, rz: l * a, r: 0.03 }); }
      for (let i = 0; i < 3; i++) S.bloque(i % 2 ? 0.42 : 0.3, 0.46, 0.14, i % 2 ? '#e3d5b4' : '#f6edd8', { x: VX + l * (A + (i % 2 ? 0.2 : 0.14)), y: Y0 + 0.24 + i * 0.49, z: f, r: 0.03 });
    }
    S.bloque(2.4, 0.2, 1.06, '#f6edd8', { x: VX, y: Y0 - 0.06, z: -2.45, r: 0.04 }).bloque(0.2, 0.95, 0.2, '#f6edd8', { x: VX, y: Y0 + 0.5, z: -2.45, r: 0.03 });
    // Las columnas: una en pie, dos quebradas.
    const col = (u, v, h, capitel) => { S.bloque(0.86, 0.24, 0.86, '#f1e6cc', { x: u, y: 0.1, z: v, r: 0.04 }).pon(tallada(new T.CylinderGeometry(0.27, 0.32, h, 9, 1)), '#f6edd8', { x: u, y: 0.2 + h / 2, z: v }); if (capitel) S.pon(tallada(new T.CylinderGeometry(0.46, 0.29, 0.34, 8, 1)), '#f6edd8', { x: u, y: 0.36 + h, z: v }).bloque(0.94, 0.2, 0.94, '#e9dcbb', { x: u, y: 0.62 + h, z: v, r: 0.03 }); };
    col(1.45, -0.6, 2.5, true); col(1.45, 1.5, 0.75); col(-1.55, 1.7, 1.15);
    // El altar, donde alguien deja una luz.
    S.bloque(1.5, 0.78, 0.62, '#efe2c6', { x: VX, y: 0.36, z: -1.45, r: 0.05 }).bloque(1.74, 0.16, 0.8, '#fbf4e2', { x: VX, y: 0.8, z: -1.45, r: 0.04 });
    P.cil(0.02, 0.02, 0.8, '#3b3a40', { x: VX, y: 3.66, z: -2.1, n: 4 });
    farolon(VX, 3.12, -2.1, 0.22);
  });
  // Lo que se cayó, medio enterrado en la hierba.
  for (const [u, v, w, h, d, g, r] of [[3.9, 2.2, 0.9, 0.5, 0.6, 0.7, 0.16], [4.2, 0.6, 0.7, 0.45, 0.6, 2, -0.2], [2.4, 4.1, 1, 0.5, 0.66, -0.3, 0.14], [-3.9, 0.9, 0.8, 0.5, 0.6, 1.1, -0.12], [3.5, 3.6, 0.62, 0.42, 0.56, 1.9, 0.3], [-3.4, 3.9, 0.7, 0.44, 0.56, 0.4, 0.2]]) { const [X, Z] = enRuina(u, v); S.bloque(w, h, d, PIEDRAS[floor(az() * 3)], { x: X, y: altura(X, Z) + h * 0.24, z: Z, ry: g, rz: r, rx: r * 0.6, r: 0.05 }); }
  for (const [u, v, g] of [[4.5, 3.1, 0.5], [1.4, 4.9, -0.2]]) { const [X, Z] = enRuina(u, v); S.pon(tallada(new T.CylinderGeometry(0.29, 0.3, 0.95, 9, 1).rotateZ(PI / 2)), '#f6edd8', { x: X, y: altura(X, Z) + 0.2, z: Z, ry: g, rz: 0.06 }); }
  // La hiedra: baja del hombro izquierdo, rodea la ventana y se descuelga por el muro del lado; y otra mata del lado roto.
  m.en({ x, y, z, ry }, () => {
    m.hueso = 0.015;
    // Las de arriba, redondas; las que trepan por una cara, aplastadas contra ella y con dos más chicas al lado.
    const hoja = (u, h, v, r, i) => { const alto = i < 3 || r > 0.41, lado = abs(u) > 2.55 && v > -1.9, t = i % 3 ? VERDE : ['#3a7a3a', '#8cc45c']; if (alto) return m.pon(caraBola(r, i), t, { x: u, y: h, z: v, sy: 0.86, ry: i }); [[0, 0, 1], [0.8, -0.55, 0.62], [-0.62, -0.7, 0.55]].forEach(([a, b, k], j) => m.pon(j ? new T.IcosahedronGeometry(r, 0).rotateY(i + j) : caraBola(r, i + j), t, { x: u + (lado ? 0 : a * r), y: h + b * r, z: v + (lado ? a * r : 0), sx: k * (lado ? 0.36 : 1), sy: k * 0.9, sz: k * (lado ? 1 : 0.36) })); };
    [[-2.75, 3.72, -2.4, 0.5], [-2.35, 4.25, -2.35, 0.42], [-1.9, 4.62, -2.3, 0.36], [-2.5, 3.1, -2.02, 0.44], [-2.05, 3.5, -2.0, 0.34], [-2.6, 2.4, -1.96, 0.4], [-2.05, 2.65, -1.98, 0.26], [-2.3, 1.75, -1.94, 0.34], [-2.5, 1.1, -1.9, 0.3], [-1.6, 4.05, -2.0, 0.24], [-2.6, 2.5, -1.2, 0.42], [-2.62, 1.85, -0.5, 0.36], [-2.3, 1.45, -0.9, 0.3], [-2.95, 1.6, -1.0, 0.36], [-2.98, 0.9, -0.2, 0.34], [-2.64, 1.2, 0.5, 0.3], [-3.0, 0.3, 0.9, 0.36], [2.35, 2.05, -2.3, 0.42], [2.75, 1.5, -2.1, 0.44], [2.9, 0.9, -1.7, 0.36], [2.98, 0.2, -1.2, 0.4], [2.6, 1.98, 2.3, 0.36], [2.95, 1.5, 2.5, 0.3], [3.3, -0.4, 1.6, 0.42], [-3.3, -0.4, 2.2, 0.44], [1.45, 3.2, -0.6, 0.3], [1.62, 2.75, -0.4, 0.2]].forEach(([u, h, v, r], i) => hoja(u, h, v, r, i));
    // Hebras que cuelgan.
    for (const [u, h, v, n] of [[-1.72, 3.75, -1.98, 4], [2.0, 1.75, -1.98, 3], [2.98, 1.1, 2.2, 3]]) for (let i = 0; i < n; i++) m.pon(CANTO[i % 4], VERDE, { x: u + (i % 2) * 0.1, y: h - i * 0.24, z: v, sx: 0.13 - i * 0.015, sy: 0.15, sz: 0.08 });
    m.hueso = 0;
  });
  for (let i = 0; i < 15; i++) { const a = i * 0.42 - 0.3, [X, Z] = enRuina(cos(a) * (3.7 + az() * 0.5), sin(a) * (3.5 + az() * 0.7)); hierbaAlta(m, X, altura(X, Z) - 0.03, Z, 0.8 + az() * 0.5, az); }
}
/** Las piedras de paso que suben del sendero a la ermita. */
function vereda(m, az) {
  for (const [x, z, ry, s] of pasos(VEREDA, 0.86)) m.pon(CANTO[floor(s * 3) % 4], ['#d8ccb0', '#c6b999', '#e2d8c0'][floor(az() * 3)], { x: x + (az() - 0.5) * 0.16, y: altura(x, z) + 0.02, z: z + (az() - 0.5) * 0.12, sx: 0.46, sy: 0.12, sz: 0.36, ry: ry + az() - 0.5 });
}
/** Donde en las fiestas cuelga algo del muro (fiestas-reino.js), sin peñascos delante. */
const CUELGA = [[11, 27.4], [15.3, 29.2], [31.5, 25.6], [42.3, 22.6], [51, 16.6], [-7.8, 23.4]];
const baja = (x, z) => min(1, max(0, (min(...CUELGA.map(([a, b]) => hypot(a - x, b - z))) - 1.5) / 1.6));
/** El pie de la muralla: la tierra que se le amontona, y encima peñascos en grupos, hierba alta y alguna mata. Se abre en la puerta y donde sale el agua. */
function pie(m, az) {
  const libre = (g) => !(g > 106 && g < 123) && !(g > 57 && g < 71), tono = ['#7a6a48', '#8d7b55', '#6f6142', '#97865f'];
  for (const [de, a] of [[166, 123], [106, 71], [57, 14]]) {
    const pos = [], col = [], ix = [], c = new T.Color(), n = round((de - a) / 1.6), F = 4;
    for (let i = 0; i <= n; i++) { const g = mezcla(de, a, i / n), sale = (2.9 + 1.6 * sin(g * 0.37) + 0.9 * sin(g * 0.93 + 2)) * min(1, 0.35 + min(i, n - i) * 0.3); for (let j = 0; j <= F; j++) { const [x, z] = en(0, g, 0.5 - (j / F) * (sale + 0.5)); pos.push(x, altura(x, z) + (j < 3 ? baja(x, z) : 1) * [0.62, 0.4, 0.2, 0.07, -0.14][j] * (0.8 + az() * 0.4), z); c.set(tono[floor(az() * 4)]).toArray(col, col.length); if (i < n && j < F) { const k = i * (F + 1) + j; ix.push(k, k + 1, k + F + 1, k + 1, k + F + 2, k + F + 1); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); if (g.attributes.normal.getY(3) < 0) { g.setIndex(ix.map((_, i) => ix[i - (i % 3) + [0, 2, 1][i % 3]])); g.computeVertexNormals(); }
    m.pon(g, new Float32Array(col));
  }
  for (let g = 163; g > 16; g -= 3.1 + az() * 3) {
    if (!libre(g + 1) || !libre(g - 1)) continue;
    const grupo = az(), lejos = (x, z) => [[9.4, 31.4], [13.6, 35.4], [-1.9, 31.2], [6.9, 30.8], [-10.4, 37]].every(([a, b]) => hypot(a - x, b - z) > 2.1);
    for (let i = 0; i < 4; i++) {
      const [x, z] = en(0, g + (az() - 0.5) * 3.4, -0.4 - az() * 2.4), y = altura(x, z);
      if (!lejos(x, z)) continue;
      if (grupo < 0.42 && i < 3 && baja(x, z) > 0.8) { const s = [1.15, 0.7, 0.42][i] * (0.8 + az() * 0.5); ROCAS.pon(new T.IcosahedronGeometry(s, 0), '#ffffff', { x, y: y + s * 0.16, z, ry: az() * 6, rx: az() * 0.5, sx: 1.25, sy: 0.86 }); } else if (grupo > 0.8 && i < 2 && baja(x, z) > 0.8) m.pon(caraBola(0.6 + az() * 0.34, i + floor(g)), ['#2c6a38', '#6faf4e'], { x, y: y + 0.26, z, sy: 0.78, ry: az() * 6 }); else if (baja(x, z) > 0.8) hierbaAlta(m, x, y + 0.02, z, 1 + az() * 0.7, az, i % 2 ? ['#6b8f3f', '#c9cf77'] : undefined);
    }
  }
}
/** Entre el muro de arriba y el castillo: hierba en manchas, margaritas y alguna piedra. */
function claro(m, az) {
  for (let i = 0; i < 90; i++) {
    const x = 3 + az() * 24, z = 36.4 + az() * 15, y = altura(x, z), g = sin(x * 0.55 + 1) + cos(z * 0.7 + x * 0.2) + az() * 0.9;
    if (g < 0.75 || [[9.4, 31.4], [13.6, 35.4]].some(([a, b]) => hypot(a - x, b - z) < 2.6) || ALMIARES.some(([a, b, k]) => hypot(a - x, b - z) < 1.5 * k)) continue;
    if (i % 9 === 0) m.pon(CANTO[i % 4], SECA[i % 5], { x, y: y + 0.06, z, sx: 0.42, sy: 0.26, sz: 0.36, ry: az() * 6 }); else hierbaAlta(m, x, y, z, 0.62 + az() * 0.4, az);
    if (i % 2) for (let k = 0; k < 3; k++) { const a = x + (az() - 0.5) * 1.3, b = z + (az() - 0.5) * 1.1, h = 0.26 + az() * 0.16; m.pon(new T.ConeGeometry(0.02, h, 3, 1, true), '#5b9a45', { x: a, y: y + h / 2, z: b }).pon(new T.CircleGeometry(0.1, 7).rotateX(-PI / 2.6), ['#ffffff', '#fff3c4', '#d9cdf2'][k], { x: a, y: y + h, z: b }).pon(new T.OctahedronGeometry(0.035), '#e8b64a', { x: a, y: y + h + 0.02, z: b }); }
  }
}
/** Todo el prado. `m`: el modelo del camino, que se mece. */
export function campo(m) {
  const az = semilla(659);
  MUROS.forEach((q) => muro(m, q, az));
  SETOS.forEach((q) => seto(m, q, az));
  ALMIARES.forEach((q) => almiar(m, q, az));
  lavanda(m, az); ermita(m, az); vereda(m, az); pie(m, semilla(83)); claro(m, semilla(36)); piedraDeLaLaguna();
  FAROLES.forEach((q, i) => { if (i !== 1) deBrazo(q); });
}
/** El resplandor de cada farol, para los halos: [x, y, z, tamaño]. */
export const halosDelCampo = () => FAROLES.map(([x, y, z]) => [x, y - 0.05, z + 0.1, 1.5]);
