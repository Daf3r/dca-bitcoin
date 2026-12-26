// (664) La isla de las garzas, que en este mundo flota: un pedazo de tierra de la noche, con su roca morada y sus cristales, amarrado a la orilla con dos cabos. El amate, el nido y las garzas son
// los de siempre.
import * as T from 'three';
import { TOMA } from '../gestos.js';
import { garza, ovalo } from '../obra-orilla.js';
import { P } from '../plantas.js';
import { follaje } from '../pueblo.js';
import { mezcla, Modelo, paso, ruido, semilla } from '../util.js';

const { abs, cos, floor, hypot, max, min, PI, sin } = Math;
const VCORAL = '#2a8a60', VSOGA = '#f4e6c4', VLATON = '#ffce5a', VROBLE = '#7a4a32', VTABLA = '#c98a5a';
const GRAMA = ['#8cc265', '#a9d06e', '#78b65c', '#98ca68'], GRAMAO = '#5f9f4e', ROCAT = ['#6a5ba6', '#5a4c92', '#4a3f7a', '#8272bd', '#3b3264'], PRADOS = ['#d9a9ea', '#f4a9c2', '#f7d273'];
/** Un pedazo de isla. Arriba, grama con manchas de flores; a los lados, la roca por capas. `perfil`: [cuánto baja del filo, qué parte del radio], de arriba abajo; `cuadra`, 2 es un óvalo y 5 una losa de esquinas redondas. Devuelve el alto de un punto de arriba y dónde queda el filo hacia la cámara. */
export function terron(m, { x, y, z, rx, rz, perfil, sube = 0.3, s = 1, n = 28, vaiven = 1, prados = 0.5, cuadra = 2, aspera = 0.24 }) {
  const onda = (a) => 1 + vaiven * (0.055 * sin(2 * a + s) + 0.045 * sin(3 * a + s * 2.1) + 0.028 * sin(5 * a + s * 3.3)), borde = (a) => onda(a) / (abs(cos(a)) ** cuadra + abs(sin(a)) ** cuadra) ** (1 / cuadra), alto = (k) => sube * (1 - min(1, k) ** 2);
  const anillos = [[alto(0), 0, 0], [alto(0.36), 0.36, 0], [alto(0.7), 0.7, 0], [0, 1, 0], [-0.2, 1.045, 1], ...perfil.map(([d, k]) => [d, k, 2])], fin = perfil.at(-1)[0], pos = [], col = [], K = new T.Color();
  const P = (j, i) => { const [d, k, t] = anillos[j], a = (i / n) * 2 * PI, q = t < 1 ? 1 : 1 + (ruido(cos(a) * 2.6 + s * 5, sin(a) * 2.6 + d * 1.1 + 9) - 0.5) * (t > 1 ? aspera : aspera * 0.4) * (k > 0.1 ? 1 : 0), b = borde(a) * k * q; return [x + cos(a) * rx * b, y + d + (t > 1 && j < anillos.length - 1 ? (ruido(a * 2 + s, d * 3) - 0.5) * 0.26 : 0) * (i % n === 0 ? 0 : 1), z + sin(a) * rz * b]; };
  const cara = (...q) => { for (const p of q) { pos.push(...p); K.toArray(col, col.length); } };
  for (let j = 1; j < anillos.length; j++) for (let i = 0; i < n; i++) {
    const A = P(j - 1, i), B = P(j - 1, (i + 1) % n), C = P(j, (i + 1) % n), D = P(j, i), t = anillos[j][2], u = ruido(A[0] * 0.9 + s, A[2] * 0.9 + j), w = ruido(i * 0.7 + s * 3, j * 1.7);
    if (t === 0) K.set(ruido(D[0] * 0.55 + s * 11, D[2] * 0.8 + 4) > 1 - prados * 0.62 ? PRADOS[floor(u * 2.99)] : GRAMA[floor(u * 3.99)]); else if (t === 1) K.set(GRAMAO); else K.set(ROCAT[(floor((anillos[j][0] / fin) * 4.4 + w * 1.3)) % 5]);
    K.multiplyScalar(0.95 + w * 0.1); if (j > 1) cara(A, B, C); if (anillos[j][1] > 0.02 || j < 2) cara(A, C, D);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
  return { alto: (X, Z) => { const a = Math.atan2((Z - z) / rz, (X - x) / rx); return y + alto(hypot((X - x) / rx, (Z - z) / rz) / borde(a)); }, filo: (X, e = 1) => { const u = max(-1, min(1, (X - x) / rx)), w = (1 - abs(u) ** cuadra) ** (1 / cuadra); return z + rz * w * onda(Math.atan2(w, u)) * e; } };
}
let PRISMA = null; const TONOSC = ['#6fdcf0', '#45b4e6', '#8f9cf0', '#b08cf0', '#5fcbea', '#b9f0fb'];
/** El prisma de un cristal, con su punta. */
const prisma = () => { const q = []; for (let i = 0; i < 6; i++) { const [a, b] = [i, i + 1].map((k) => (k * PI) / 3), A = [cos(a) * 0.17, -0.2, sin(a) * 0.17], B = [cos(b) * 0.17, -0.2, sin(b) * 0.17], C = [cos(b) * 0.21, 0.72, sin(b) * 0.21], D = [cos(a) * 0.21, 0.72, sin(a) * 0.21]; q.push(...A, ...D, ...B, ...B, ...D, ...C, ...D, 0, 1.12, 0, ...C); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); return g; };
/** Un racimo de cristales que cuelga (o nace, con `arriba`): alumbra solo (luz-propia.js). */
export function cristales(v, x, y, z, s, semi, n = 4, arriba = false) {
  PRISMA ??= prisma(); const a = semilla(semi * 13 + 7), c = new Float32Array(PRISMA.attributes.position.count * 3), K = new T.Color(); for (let i = 0; i < c.length / 3; i++) { K.set(TONOSC[floor(i / 3) % 6]); c.set([K.r + 2, K.g + 2, K.b + 2], i * 3); }
  for (let i = 0; i < n; i++) { const g = i * 2.4 + a(), ab = i ? 0.3 + a() * 0.4 : 0.05, k = s * (i ? 0.45 + a() * 0.3 : 1); v.pon(PRISMA, c, { x: x + (i ? cos(g) * s * 0.26 : 0), y, z: z + (i ? sin(g) * s * 0.26 : 0), rx: sin(g) * ab * (arriba ? 1 : -1) + (arriba ? 0 : PI), rz: -cos(g) * ab, s: k }); }
}
/** Un cabo grueso, de dos torones, con su panza; y el noray donde se amarra. */
export const cabo = (m, a, b, cae = 0.3, r = 0.075) => m.tubo(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - 4 * cae * t * (1 - t), mezcla(a[2], b[2], t)]; }), r, VSOGA, { n: 6, tramos: 16 });
export const noray = (m, x, y, z, s = 1) => m.en({ x, y, z, s }, () => { m.cil(0.27, 0.22, 0.95, [VROBLE, VTABLA], { y: 0.36, n: 10 }).cil(0.36, 0.3, 0.16, VCORAL, { y: 0.88, n: 10 }); for (const k of [0.42, 0.55, 0.68]) m.pon(new T.TorusGeometry(0.255, 0.06, 6, 16).rotateX(PI / 2), VSOGA, { y: k }); });
/** Un poste de la borda: roble abajo y tabla arriba, dos vueltas de cabo y su bola de latón. */
export function paloDeOrilla(m, x, y, z, alto, r = 0.13) { m.cil(r * 1.25, r * 0.62, alto, [VROBLE, VTABLA], { x, y: y + alto / 2, z, n: 9 }).esfera(r * 1.15, VLATON, { x, y: y + alto + r * 0.7, z, n: 10 }); for (const k of [0.16, 0.6]) m.cil(r * 1.3, r * 1.3, r * 2, VSOGA, { x, y: y + alto * k, z, n: 9 }); }
/** Lo que flota: se arma en tres modelos aparte y se mece sin salirse de su amarra. */
export function flota(c, hacer, f) { const G = new T.Group(), m = new Modelo(), v = new Modelo(), h = new Modelo(); hacer(m, v, h); for (const [q, t, s] of [[m, c.obra, 1], [v, c.brilla, 0], [h, c.hojas, 1]]) if (q.partes.length) { const o = new T.Mesh(q.geometria(), t); o.castShadow = o.receiveShadow = !!s; G.add(o); } c.extra(G); c.vive((t) => f(G, t)); return G; }

export const garzas = {
  vista: [0, 6.4], faroles: [[-7.2, 5.6], [7.4, 5.4]], ramal: [4.9, 4.6, -1], arbol: [-7.4, 2.6],
  estorba: [[0, -2, 6.6], [4.8, 3.8, 2.0], [-3, 3, 3.4], [6.9, 1.4, 1]],
  suelo: (x, z, y) => mezcla(y, -1.35, ovalo(x, z, -0.4, -3.2, 8.2, 8.0, 0.8, 1)),
  // La sombra de la isla en el agua: dice que está en el aire.
  tinteAgua: (x, z) => ['#1d6f80', 0.55 * paso(1.15, 0.45, hypot((x - 0.5) / 3.9, (z + 3.3) / 2.6))],
  haz(c) {
    const { m, h, v, az } = c, X = 0.5, Z = -3.6, Y = 2.35, E = 0.8, y0 = Y + 0.22;
    flota(c, (m, v, h) => {
      const t = terron(m, { x: X, y: Y, z: Z, rx: 3.7, rz: 2.5, sube: 0.34, s: 2.3, prados: 0, perfil: [[-0.6, 0.98], [-1.05, 0.8], [-1.5, 0.52], [-1.95, 0.2], [-2.1, 0.04]] });
      cristales(v, X - 0.1, Y - 1.6, Z + 0.35, 1.05, 3, 5); cristales(v, X - 2.0, Y - 0.85, Z + 1.15, 0.8, 5, 3); cristales(v, X + 2.1, Y - 0.85, Z + 1.1, 0.85, 8, 3);
      // El amate de siempre, asomado al agua; sus raíces abrazan la roca y cuelgan por el filo.
      m.en({ x: X, y: y0, z: Z, s: E }, () => h.en({ x: X, y: y0, z: Z, s: E }, () => {
        const q = (l) => l.map(([a, b, d]) => [a - 0.5, b, d + 3.6]);
        m.tubo(q([[1.7, -0.3, -3.7], [1.5, 1.5, -3.6], [0.6, 3.0, -3.4], [-1.0, 4.1, -3.1]]), (t) => 0.52 - 0.26 * t, ['#8a6350', '#b98d72'], { n: 12, tramos: 22 });
        for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, r = 1.0 + az() * 0.6; m.tubo(q([[1.65, 0.7, -3.68], [1.65 + cos(a) * r * 0.55, 0.24, -3.68 + sin(a) * r * 0.5], [1.65 + cos(a) * r, -0.32, -3.68 + sin(a) * r * 0.8]]), (t) => 0.2 - 0.11 * t, '#8a6350', { n: 7, tramos: 8 }); }
        for (const [a, b, d] of [[-2.9, 4.9, -2.7], [-1.4, 5.7, -3.6], [0.4, 5.3, -2.9], [2.0, 4.9, -3.7], [0.8, 4.1, -4.4]]) m.tubo(q([[a > 0 ? 0.7 : -0.4, a > 0 ? 2.9 : 3.7, -3.3], [(a + 0.3) * 0.6, b * 0.82, (d - 3.3) / 2], [a, b, d]]), (t) => 0.2 - 0.13 * t, '#9a7360', { n: 7, tramos: 8 });
        for (const [a, b, d, r] of [[-3.1, 5.1, -2.7, 0.95], [-2.1, 5.6, -3.2, 1.15], [-0.9, 6.1, -3.6, 1.2], [0.5, 5.8, -3.0, 1.1], [1.7, 5.2, -3.7, 1.0], [2.5, 4.7, -3.9, 0.75], [0.7, 4.8, -4.5, 0.9], [-3.9, 4.6, -2.5, 0.62], [-0.4, 5.2, -2.4, 0.8]]) follaje(h, a - 0.5, b, d + 3.6, r, ['#2f7f68', '#8fd08a'], ((a + 9) * 3) | 0);
        for (let i = 0; i < 9; i++) { const a = -4.1 + i * 0.42, l = 0.8 + ((i * 7) % 5) * 0.24, d = 1.1 + (i % 2) * 0.35; h.tubo([[a, 4.5, d], [a + 0.06, 4.5 - l * 0.6, d + 0.05], [a, 4.5 - l, d]], (t) => 0.06 - 0.035 * t, '#79b86a', { n: 5, tramos: 4 }); }
        // El nido y las dos que miran desde arriba.
        m.pon(new T.TorusGeometry(0.42, 0.16, 7, 18), '#b98a52', { x: -1.75, y: 6.95, z: 0.2, rx: PI / 2 }); for (const [a, b] of [[0, 0.1], [-0.2, -0.08], [0.18, -0.06]]) m.esfera(0.13, '#cfe6ee', { x: -1.75 + a, y: 7, z: 0.25 + b, sy: 1.25, n: 9 });
        garza(m, -1.7, 6.95, 0.2, 1.5, 0.3, 'posada'); garza(m, 1.3, 5.95, 0, 1.4, PI - 0.2, 'posada');
      }));
      for (const [a, l, d] of [[-2.2, 1.3, 0.2], [-1.2, 1.7, 0.1], [2.5, 1.2, 0.1], [3.3, 0.9, -0.3]]) { const z = t.filo(X + a, 1.02); h.tubo([[X + a, Y + 0.02, z - 0.1], [X + a + 0.08, Y - 0.35, z + 0.1], [X + a + d * 0.4, Y - l, z - 0.1]], (k) => 0.055 - 0.035 * k, '#6fae62', { n: 5, tramos: 7 }); }
      for (const [a, b, s] of [[-2.3, 0.9, 0.62], [2.4, 0.9, 0.7], [-0.4, 1.7, 0.5]]) P.helecho(h, X + a, t.alto(X + a, Z + b), Z + b, s, az);
      for (let i = 0; i < 26; i++) { const g = i * 2.4 + 0.5, r = 0.35 + 0.6 * ((i % 9) / 9), a = cos(g) * 3.4 * r, b = sin(g) * 2.2 * r; if (hypot(a - 1.0, b) > 0.9) P.flor(h, X + a, t.alto(X + a, Z + b) - 0.02, Z + b, 0.9 + (i % 3) * 0.2, az, PRADOS[i % 3]); }
      // El herraje donde se agarran los cabos.
      for (const [a, b] of [[3.0, 0.9], [-3.1, 0.6]]) m.pon(new T.TorusGeometry(0.2, 0.055, 6, 16), VLATON, { x: X + a, y: Y - 0.05, z: Z + b, ry: 0.5 * Math.sign(a) });
    }, (G, t) => { G.position.y = 0.075 * sin(t * 0.55); G.rotation.set(0, 0, 0.006 * sin(t * 0.41 + 1)); });
    for (const [a, b, x, z] of [[3.0, 0.9, 6.9, 1.4], [-3.1, 0.6, -7.0, -0.9]]) { const y = c.y(x, z); noray(m, x, y, z); cabo(m, [X + a, Y - 0.1, Z + b], [x, y + 0.56, z], 0.22); }
    garza(m, -2.7, -0.62, 1.9, 1.62, PI + 0.3, 'quieta'); garza(m, -6.1, -0.6, -1.0, 1.4, 0.3, 'pesca'); garza(m, 2.5, -0.6, 1.1, 1.5, PI + 0.3, 'pesca');
    // Una más planea sobre el agua, en una vuelta larga.
    const g = new Modelo(); garza(g, 0, 0, 0, 1.5, 0, 'vuela');
    const va = c.extra(new T.Mesh(g.geometria(), c.obra)), alto = 2.5;
    c.vive((t) => { const a = t * 0.23 + 0.5; va.position.set(0.6 + cos(a) * 8, alto + sin(a * 2 + 1) * 0.3, -12.2 + sin(a) * 2.6); va.rotation.set(0.24, -Math.atan2(cos(a) * 2.6, -sin(a) * 8), 0, 'YXZ'); });
    for (const [x, z, s] of [[-6.6, 2.6, 1.15], [-5.8, 3.2, 0.9], [-7.1, -2.8, 1.1], [7.3, -1.0, 1.0]]) P.junco(h, x, max(-0.5, c.y(x, z)), z, s, az);
    // La borda desde donde se miran sin asustarlas: tres postes con su cabo.
    { const p = [[3.1, 2.75], [4.7, 2.5], [6.2, 2.9]].map(([x, z]) => [x, c.y(x, z), z]); for (const [x, y, z] of p) paloDeOrilla(m, x, y - 0.05, z, 1.05, 0.1); for (let i = 1; i < 3; i++) for (const k of [0.45, 0.86]) cabo(m, [p[i - 1][0], p[i - 1][1] + k, p[i - 1][2]], [p[i][0], p[i][1] + k, p[i][2]], 0.07, 0.035); }
    c.lamp(X - 0.6, Y + 1.4, Z + 2.4, 5);
    c.oso('osezno', 3.9, 4.1, { alto: 1.9, ry: PI - 0.55, t: 1, guarda: true }); c.oso('abuela', 5.5, 4.3, { alto: 2.35, ry: PI + 0.5, t: 2, pose: { manos: [TOMA.senala, null] } });
  },
};
