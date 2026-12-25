// El pueblo: iglesia, kiosco, ceiba, tiendas, casas con teja, fuente, faroles y plaza. Todo lo quieto va en una sola malla;
// los vidrios, en otra que se enciende de noche.
import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { brillo, halos, prisma, roca, ventana } from './camino.js';
import { escuela, PISO_E } from './escuela.js';
import { EPOCA } from './epoca.js';
import { mate, NIEBLA, RUIDO, U } from './materiales.js';
import { UA } from './agua.js';
import { altura } from './terreno.js';
import { Modelo, mezcla, mezclaColor, paso, ruido, semilla } from './util.js';
import { bordilloDeCalle, losaDePlaza, orillaDePlaza } from './calle-del-prado.js';

export const PISO = 0.4; // altura de la plaza
/** Dónde quedaron el alero de cada casa ([punta, punta]) y su puerta ([x, y, z, giro]), para adornarlos. */
export const ALEROS = [], PUERTAS = [];
/** (574) Las casas donde puede vivir alguien de la familia (`app/static/ositos-familia.js`): las partes de su puerta y dónde está. */
let VIVEN = {};
const CREMA = '#fdf0d6', TEJA = ['#d4573a', '#c84a32', '#dd6a48', '#b9422e', '#e07b56'], MAD = '#8a5230', MADO = '#5d331d', MARCO = '#fff4de', NAR = '#e5793c', TEAL = '#1f8f8c';

/** Un faldón de teja: canales curvos y filas que se montan unas sobre otras. El alero queda en y = 0, z = largo. */
export function faldon(w, largo, alto, tonos, az) {
  const cols = Math.round(w / 0.4), L = Math.hypot(largo, alto), filas = Math.max(3, Math.round(L / 0.55)), pos = [], col = [], ix = [], c = new T.Color(), n = 5;
  const ny = largo / L, nz = alto / L; // normal del faldón
  for (let f = 0; f < filas; f++) for (let k = 0; k < cols; k++) {
    c.set(tonos[Math.floor(az() * tonos.length)]).multiplyScalar(0.94 + az() * 0.12);
    const o = pos.length / 3, u0 = f / filas, u1 = (f + 1.12) / filas;
    for (const [u, lev] of [[u0, 0.0], [Math.min(u1, 1 + 0.12 / filas), 0.085], [Math.min(u1, 1 + 0.12 / filas), 0.0]]) for (let i = 0; i < n; i++) {
      const t = i / (n - 1), x = -w / 2 + ((k + t) * w) / cols, b = Math.sin(Math.PI * t) * 0.105 + lev;
      pos.push(x, alto * (1 - u) + ny * b, largo * u + nz * b);
      (lev === 0 && u !== u0 ? c.clone().multiplyScalar(0.5) : c).toArray(col, col.length);
    }
    for (let r = 0; r < 2; r++) for (let i = 0; i < n - 1; i++) {
      const a = o + r * n + i;
      ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(ix);
  g.computeVertexNormals();
  return { g, col };
}
/** Tejado a dos aguas con cumbrera a lo largo de x. Se apoya en y = 0; `d` es el fondo de la casa y `a` el alero. */
export function tejado(m, w, d, alto, { a = 0.42, tonos = TEJA, orilla = '#a83c2a', semi = 1 } = {}) {
  const az = semilla(semi * 97 + 5), largo = d / 2 + a, H = alto * (largo / (d / 2)), baja = -(H - alto), W = w + a * 1.5;
  for (const s of [1, -1]) {
    const { g, col } = faldon(W, largo, H, tonos, az);
    m.en({ y: baja + 0.06, ry: s > 0 ? 0 : Math.PI }, () => m.pon(g, new Float32Array(col)));
    // La losa de debajo cierra el tejado y le da canto.
    const an = Math.atan2(H, largo), L = Math.hypot(largo, H);
    m.en({ y: baja, ry: s > 0 ? 0 : Math.PI }, () => {
      m.caja(W, 0.12, L + 0.02, '#8c4a33', { y: H / 2 - 0.02, z: largo / 2, rx: an });
      for (const x of [-1, 1]) m.bloque(0.17, 0.24, L + 0.16, orilla, { x: (x * (W + 0.1)) / 2, y: H / 2 + 0.04, z: largo / 2, rx: an, r: 0.05 });
    });
  }
  const n = Math.round(W / 0.55);
  for (let i = 0; i < n; i++) m.cil(0.17, 0.185, W / n + 0.05, tonos[i % 3], { x: -W / 2 + ((i + 0.5) * W) / n, y: baja + H + 0.1, rz: Math.PI / 2, n: 8 });
}
export const arco = (w, h) => {
  const s = new T.Shape(), r = w / 2;
  s.moveTo(-r, 0).lineTo(-r, h - r).absarc(0, h - r, r, Math.PI, 0, true).lineTo(r, 0).lineTo(-r, 0);
  return s;
};
/** Puerta con marco; en arco o recta. */
export function puerta(m, x, z, w, h, color, { enArco = false, marco = '#c99a5c', lisa = false } = {}) {
  const f = (a, b) => (enArco ? arco(a, b) : new T.Shape([[-a / 2, 0], [a / 2, 0], [a / 2, b], [-a / 2, b]].map((p) => new T.Vector2(...p))));
  m.placa(f(w + 0.3, h + 0.16), 0.12, marco, { x, z: z - 0.02, bisel: 0.02 });
  m.placa(f(w, h), 0.09, color, { x, z: z + 0.09, bisel: 0.015 });
  if (!lisa) for (let i = 1; i < 4; i++) m.caja(0.03, h * 0.78, 0.02, mezclaColor(color, '#1a0d08', 0.4), { x: x - w / 2 + (i * w) / 4, y: h * 0.42, z: z + 0.2 });
  m.esfera(0.055, '#ffd05e', { x: x + w * 0.32, y: h * 0.44, z: z + 0.24, n: 8 });
  m.bloque(w + 0.6, 0.12, 0.5, '#d6c6a2', { x, y: 0.05, z: z + 0.3, r: 0.04 });
}
/** Una flor de cinco bolitas y su hoja; sirve para macetas y jardineras. */
export function mata(m, x, y, z, s, az, flores = ['#f2584e', '#ffd05e', '#f58db0'], n = 9) {
  for (let i = 0; i < n; i++) {
    const a = az() * 6.283, r = az() ** 0.6;
    m.esfera(0.5, i % 2 ? '#3f8f4c' : '#57a855', { x: x + Math.cos(a) * r * 0.8 * s, y: y + (0.1 + az() * 0.35) * s, z: z + Math.sin(a) * r * 0.45 * s, s: s * (0.5 + az() * 0.3), n: 6, m: 4 });
  }
  for (let i = 0; i < n; i++) {
    const a = az() * 6.283, r = az() ** 0.5;
    m.esfera(0.12, flores[i % flores.length], { x: x + Math.cos(a) * r * 0.9 * s, y: y + (0.42 + az() * 0.25) * s, z: z + Math.sin(a) * r * 0.5 * s + 0.08 * s, s, n: 6, m: 5 });
  }
}
export function maceta(m, x, y, z, s, az) {
  m.torno([[0, 0], [0.3, 0], [0.42, 0.55], [0.5, 0.56], [0.5, 0.72], [0.4, 0.72], [0.36, 0.62], [0, 0.62]], '#d9703f', { x, y, z, s, n: 14 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.283, k = 0.75 + az() * 0.4;
    m.pon(hoja(), i % 2 ? '#2f8a4d' : '#4aa758', { x, y: y + 0.6 * s, z, ry: a, rx: 0.5 + az() * 0.3, s: s * k });
  }
  for (let i = 0; i < 4; i++) m.esfera(0.15, '#f2584e', { x: x + (az() - 0.5) * 0.8 * s, y: y + (1.15 + az() * 0.4) * s, z: z + (az() - 0.5) * 0.7 * s, s, n: 7, m: 5 });
}
let hojaG;
/** Una hoja larga que se arquea hacia fuera. */
export function hoja() {
  if (hojaG) return hojaG;
  const g = new T.PlaneGeometry(0.34, 1.25, 2, 5).translate(0, 0.625, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / 1.25, w = Math.sin(Math.PI * Math.min(0.96, 0.18 + t * 0.8)) * 1.05;
    p.setXYZ(i, p.getX(i) * w, p.getY(i) * (1 - t * 0.18), t * t * 0.42 - Math.abs(p.getX(i)) * -0.3 * w);
  }
  g.computeVertexNormals();
  // Las dos caras: la hoja se ve desde arriba y desde abajo.
  const a = g.toNonIndexed(), q = a.attributes.position.array, n = a.attributes.normal.array, P = [...q], N = [...n];
  for (let i = 0; i < q.length; i += 9) for (const k of [0, 2, 1]) {
    P.push(q[i + k * 3], q[i + k * 3 + 1], q[i + k * 3 + 2]);
    N.push(-n[i + k * 3], -n[i + k * 3 + 1], -n[i + k * 3 + 2]);
  }
  hojaG = new T.BufferGeometry();
  hojaG.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  hojaG.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  return hojaG;
}

function casa(m, v, o) {
  const { x, z, ry = 0, w = 5.4, d = 4.6, h = 2.75, alto = 1.95, color, zoc, semi = 1, puertaEn = 0, pc = MAD, arcoP = false, postigos, flores = true, chimenea, vidrios = [-1, 1], extra, vive } = o;
  const az = semilla(semi * 31 + 7), y = o.y ?? altura(x, z + (d / 2) * Math.cos(ry)) + 0.02, lado = mezclaColor(color, '#6b4a6e', 0.16);
  m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, () => {
    m.caja(w + 0.12, 1.6, d + 0.12, '#a89f8d', { y: -0.72 }); // cimiento: en la ladera, la casa se apoya entera
    m.pon(bloqueCasa(w, h, d), (px, py) => (Math.abs(px) > w / 2 - 0.02 ? lado : py < 0 ? color : color), { y: h / 2 });
    m.caja(w + 0.09, 0.62, d + 0.09, zoc, { y: 0.31 });
    for (const s of [-1, 1]) {
      m.pon(prisma(d, alto, 0.02), lado, { x: (s * (w - 0.02)) / 2, y: h - 0.001, ry: Math.PI / 2 });
      // Ojo de buey en el hastial.
      m.cil(0.42, 0.42, 0.14, MARCO, { x: (s * w) / 2, y: h + 0.62, rz: Math.PI / 2, n: 18 });
      v.cil(0.29, 0.29, 0.06, '#3f7480', { x: s * (w / 2 + 0.06), y: h + 0.62, rz: Math.PI / 2, n: 16 });
      m.caja(0.03, 0.56, 0.05, MARCO, { x: s * (w / 2 + 0.1), y: h + 0.62 }).caja(0.03, 0.05, 0.56, MARCO, { x: s * (w / 2 + 0.1), y: h + 0.62 });
      ventana(m, v, s * (w / 2 + 0.01), 1.55, 0, 0.8, 0.9, MARCO, { ry: (s * Math.PI) / 2 });
      if (postigos) for (const k of [-1, 1]) postigo(m, s * (w / 2 + 0.05), 1.55, k * 0.68, postigos, (s * Math.PI) / 2);
    }
    m.en({ y: h - 0.02 }, () => tejado(m, w, d, alto, { semi }));
    const punto = (px, py, pz) => new T.Vector3(px, py, pz).applyMatrix4(m.m).toArray(), za = d / 2 + 0.62;
    ALEROS.push([punto(-w / 2 - 0.4, h - 0.46, za), punto(w / 2 + 0.4, h - 0.46, za)]);
    PUERTAS.push([...punto(puertaEn, 1.42, d / 2 + 0.2), ry]);
    const de = m.partes.length;
    puerta(m, puertaEn, d / 2, 0.95, 1.85, pc, { enArco: arcoP });
    if (vive) VIVEN[vive] = { partes: [0, 1, 2, 3, 4, 5].map((i) => [de + i, 0]), en: punto(puertaEn, 1.1, d / 2 + 0.1) };
    for (const s of vidrios) {
      const vx = puertaEn * 0.2 + s * (w / 2 - 1.05);
      ventana(m, v, vx, 1.58, d / 2 + 0.01, 0.92, 0.95, MARCO);
      if (postigos) for (const k of [-1, 1]) postigo(m, vx + k * 0.78, 1.58, d / 2 + 0.05, postigos, 0);
      if (flores) {
        m.bloque(1.25, 0.28, 0.36, '#a8512f', { x: vx, y: 0.92, z: d / 2 + 0.24, r: 0.05 });
        mata(m, vx, 1.0, d / 2 + 0.26, 0.62, az, undefined, 7);
      }
    }
    // Las puntas de las vigas asoman bajo el alero.
    for (let i = 0; i < 6; i++) m.caja(0.13, 0.14, 0.5, MADO, { x: -w / 2 + 0.35 + (i * (w - 0.7)) / 5, y: h - 0.2, z: d / 2 + 0.2 });
    if (chimenea) {
      m.bloque(0.72, 1.9, 0.72, '#c9714c', { x: chimenea, y: h + alto + 0.05, z: -0.7, r: 0.06 }).bloque(0.92, 0.2, 0.92, '#8f4530', { x: chimenea, y: h + alto + 0.98, z: -0.7, r: 0.05 }).cil(0.2, 0.17, 0.3, '#5d2f22', { x: chimenea, y: h + alto + 1.2, z: -0.7, n: 10 });
    }
    extra?.({ w, d, h, az });
  }));
}
const bloqueCasa = (() => {
  const g = new Map();
  return (w, h, d) => {
    const k = [w, h, d].join();
    if (!g.has(k)) g.set(k, new T.BoxGeometry(w, h, d));
    return g.get(k);
  };
})();
function postigo(m, x, y, z, color, ry) {
  m.en({ x, y, z, ry }, () => {
    m.bloque(0.42, 1.06, 0.07, color, { r: 0.025 });
    for (let i = 0; i < 4; i++) m.caja(0.31, 0.05, 0.03, mezclaColor(color, '#3a2a30', 0.22), { y: -0.36 + i * 0.24, z: 0.045 });
  });
}
/** Toldo de franjas con ondas. */
function toldo(m, x, y, z, w, sal, colores) {
  const n = Math.round(w / 0.36), pw = w / n;
  for (let i = 0; i < n; i++) {
    const cx = x - w / 2 + (i + 0.5) * pw, c = colores[i % 2];
    m.caja(pw, 0.06, sal * 1.08, c, { x: cx, y: y - sal * 0.2, z: z + sal / 2, rx: 0.4 });
    m.cil(pw / 2, pw / 2, 0.06, c, { x: cx, y: y - sal * 0.41, z: z + sal * 0.995, rx: Math.PI / 2, n: 12 });
  }
}

function iglesia(m, v, X, Z, camp) {
  const y = PISO, F = '#e27a3f', PIE = '#d9b98a';
  const TX = X - 5.1, tw = 3.1; // torre a la izquierda
  m.en({ x: X, y, z: Z }, () => v.en({ x: X, y, z: Z }, () => {
    const w = 6.4, d = 8.6, h = 4.6;
    m.caja(w - 0.5, h, d, '#efe0cb', { y: h / 2, z: -d / 2 - 0.2 }).caja(w - 0.35, 0.8, d + 0.1, PIE, { y: 0.4, z: -d / 2 - 0.2 });
    m.en({ y: h - 0.02, z: -d / 2 - 0.15, ry: Math.PI / 2 }, () => tejado(m, d - 0.3, w - 0.5, 2.05, { semi: 77, a: 0.4 }));
    m.pon(prisma(w - 0.6, 2, 0.02), '#efe0cb', { y: h - 0.01, z: -d - 0.18 });
    for (const s of [-1, 1]) for (const z of [-2.6, -5.8]) ventanaArco(m, v, s * ((w - 0.5) / 2 + 0.01), 1.9, z, 0.85, 1.7, F, (s * Math.PI) / 2);
    // La fachada, con su frontón curvo.
    const s = new T.Shape(), W = w / 2 + 0.05;
    s.moveTo(-W, 0).lineTo(-W, 5.0).bezierCurveTo(-W, 5.5, -W + 0.2, 5.75, -W + 0.75, 5.8).bezierCurveTo(-W + 1.5, 5.9, -1.75, 6.4, -1.5, 7.1).bezierCurveTo(-1.25, 7.85, -0.6, 8.05, 0, 8.05).bezierCurveTo(0.6, 8.05, 1.25, 7.85, 1.5, 7.1).bezierCurveTo(1.75, 6.4, W - 1.5, 5.9, W - 0.75, 5.8).bezierCurveTo(W - 0.2, 5.75, W, 5.5, W, 5.0).lineTo(W, 0);
    m.placa(s, 0.7, CREMA, { z: -0.35, bisel: 0.04, curva: 14 });
    const borde = s.getPoints(14).filter((p) => p.y > 4.95).map((p) => [p.x, p.y + 0.04, 0.05]);
    m.tubo(borde, 0.17, F, { n: 8, tramos: 90 });
    m.bloque(w + 0.45, 0.32, 0.95, F, { y: 4.0, r: 0.07 }).bloque(w + 0.3, 0.85, 0.95, PIE, { y: 0.42, r: 0.06 });
    for (const k of [-1, 1]) m.bloque(0.5, 3.2, 0.24, '#fff8e6', { x: k * (w / 2 - 0.35), y: 2.4, z: 0.42, r: 0.05 });
    // Rosetón.
    m.cil(1.02, 1.02, 0.2, F, { y: 5.65, z: 0.45, rx: Math.PI / 2, n: 32 }).cil(0.82, 0.82, 0.2, '#fbe3b4', { y: 5.65, z: 0.48, rx: Math.PI / 2, n: 32 });
    v.cil(0.74, 0.74, 0.1, '#1f7d86', { y: 5.65, z: 0.56, rx: Math.PI / 2, n: 32 });
    for (let i = 0; i < 8; i++) v.cil(0.17, 0.17, 0.06, i % 2 ? '#ffd05e' : '#ef7f5e', { x: Math.cos((i / 8) * 6.283) * 0.46, y: 5.65 + Math.sin((i / 8) * 6.283) * 0.46, z: 0.6, rx: Math.PI / 2, n: 14 });
    v.cil(0.18, 0.18, 0.06, '#fff1c9', { y: 5.65, z: 0.6, rx: Math.PI / 2, n: 14 });
    // Portón.
    m.placa(arco(2.15, 3.25), 0.22, F, { z: 0.36, bisel: 0.03, y: 0 }).placa(arco(1.65, 2.95), 0.1, '#6b3c22', { z: 0.6, bisel: 0.015 });
    m.caja(0.05, 2.7, 0.04, '#2f170d', { y: 1.4, z: 0.73 });
    for (const k of [-0.55, -0.28, 0.28, 0.55]) m.caja(0.03, 2.4, 0.03, '#4d2815', { x: k, y: 1.25, z: 0.72 });
    for (const k of [-1, 1]) m.esfera(0.075, '#ffd05e', { x: 0.17 * k, y: 1.35, z: 0.78, n: 8 });
    for (const k of [-1, 1]) ventanaArco(m, v, k * 2.12, 1.45, 0.36, 0.62, 1.5, F, 0);
    m.bloque(3.6, 0.2, 1.3, '#dcc49a', { y: 0.02, z: 0.9, r: 0.05 }).bloque(4.5, 0.16, 2.0, '#cdb288', { y: -0.1, z: 1.1, r: 0.05 });
    const az = semilla(3);
    for (const k of [-1, 1]) maceta(m, k * 1.65, 0.12, 1.2, 0.92, az);
  }));
  // La torre del campanario.
  m.en({ x: TX, y, z: Z - 1.2 }, () => v.en({ x: TX, y, z: Z - 1.2 }, () => {
    m.caja(tw, 6.9, tw, CREMA, { y: 3.45 }).bloque(tw + 0.3, 0.85, tw + 0.3, PIE, { y: 0.42, r: 0.06 }).bloque(tw + 0.42, 0.34, tw + 0.42, F, { y: 6.95, r: 0.07 });
    // El cuerpo de campanas: cuatro pilares y sus arcos.
    const H = 2.7, c = tw - 0.2;
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(0.62, H, 0.62, CREMA, { x: (a * (c - 0.62)) / 2, y: 7.1 + H / 2, z: (b * (c - 0.62)) / 2 });
    for (let i = 0; i < 4; i++) m.en({ y: 7.1, ry: (i * Math.PI) / 2 }, () => {
      const s = new T.Shape(), r = (c - 1.24) / 2;
      s.moveTo(-r - 0.02, H).lineTo(-r - 0.02, H - r - 0.35).absarc(0, H - r - 0.35, r, Math.PI, 0, true).lineTo(r + 0.02, H).lineTo(-r - 0.02, H);
      m.placa(s, 0.5, CREMA, { z: c / 2 - 0.52, curva: 12 });
      m.tubo(Array.from({ length: 13 }, (_, k) => { const a = Math.PI - (k / 12) * Math.PI; return [Math.cos(a) * r, H - r - 0.35 + Math.sin(a) * r, c / 2 + 0.01]; }), 0.1, F, { n: 6, tramos: 24 });
      m.caja(0.09, H - r - 0.35, 0.12, F, { x: -r, y: (H - r - 0.35) / 2, z: c / 2 + 0.01 }).caja(0.09, H - r - 0.35, 0.12, F, { x: r, y: (H - r - 0.35) / 2, z: c / 2 + 0.01 });
      m.caja(c - 1.2, 0.5, 0.14, F, { y: 0.25, z: c / 2 - 0.2 });
    });
    // La campana cuelga de su viga y repica aparte.
    camp.torno([[0, 1.05], [0.16, 1.05], [0.24, 0.95], [0.3, 0.55], [0.42, 0.25], [0.6, 0.05], [0.6, 0], [0, 0]], '#e9ae3c', { y: -1.1, n: 18 }).esfera(0.13, '#8a5a1c', { y: -1.13, n: 8 });
    m.caja(c - 0.7, 0.14, 0.14, MADO, { y: 8.85 });
    m.bloque(tw + 0.4, 0.34, tw + 0.4, F, { y: 9.9, r: 0.07 });
    const R = tw / 2 - 0.02;
    m.torno([[R, 0], [R, 0.3], [R * 0.95, 0.75], [R * 0.8, 1.25], [R * 0.52, 1.68], [0.2, 1.9], [0, 1.92]], '#e8894c', { y: 10.05, n: 28 });
    for (let i = 0; i < 8; i++) m.en({ y: 10.05, ry: (i / 8) * 6.283 }, () => m.tubo([[R + 0.02, 0.05, 0], [R * 0.97, 0.75, 0], [R * 0.82, 1.27, 0], [R * 0.53, 1.71, 0], [0.12, 1.94, 0]], 0.06, '#c4602f', { n: 5, tramos: 12 }));
    m.cil(0.26, 0.2, 0.3, F, { y: 12.05, n: 12 }).esfera(0.27, '#ffce5a', { y: 12.4, n: 14 });
    m.bloque(0.13, 1.25, 0.13, '#8a4e25', { y: 13.1, r: 0.03 }).bloque(0.72, 0.13, 0.13, '#8a4e25', { y: 13.3, r: 0.03 });
    ventanaArco(m, v, 0, 3.6, tw / 2 + 0.01, 0.85, 1.65, F, 0);
    ventanaArco(m, v, tw / 2 + 0.01, 3.6, 0, 0.85, 1.65, F, Math.PI / 2);
    m.cil(0.56, 0.56, 0.16, F, { y: 1.95, z: tw / 2 + 0.03, rx: Math.PI / 2, n: 24 });
    v.cil(0.42, 0.42, 0.06, '#5fb5bd', { y: 1.95, z: tw / 2 + 0.11, rx: Math.PI / 2, n: 24 });
    m.caja(0.06, 0.84, 0.05, '#fff4de', { y: 1.95, z: tw / 2 + 0.15 }).caja(0.84, 0.06, 0.05, '#fff4de', { y: 1.95, z: tw / 2 + 0.15 });
  }));
  // La buganvilla que trepa en la esquina.
  const az = semilla(12);
  for (let i = 0; i < 46; i++) {
    const t = i / 46, yy = 0.3 + t * 3.9, k = 1 - t * 0.55;
    const px = X - 3.45 + (az() - 0.5) * 1.1 * k, pz = Z + 0.55 + az() * 0.25;
    m.esfera(0.42, i % 3 ? '#3a8a4c' : '#2f7544', { x: px, y: y + yy, z: pz, s: 0.75 + az() * 0.5, n: 7, m: 5 });
    m.esfera(0.17, i % 2 ? '#e2408f' : '#f277b4', { x: px + (az() - 0.5) * 0.6, y: y + yy + (az() - 0.5) * 0.4, z: pz + 0.32, s: 0.8 + az() * 0.6, n: 6, m: 5 });
  }
}
function ventanaArco(m, v, x, y, z, w, h, marco, ry) {
  m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, () => {
    m.placa(arco(w + 0.3, h + 0.2), 0.1, marco, { y: -h / 2 - 0.05, z: -0.02, bisel: 0.02 });
    v.placa(arco(w, h), 0.03, '#35707c', { y: -h / 2, z: 0.1 });
    m.caja(0.06, h - 0.05, 0.05, marco, { z: 0.15 }).caja(w, 0.06, 0.05, marco, { y: -0.1, z: 0.15 });
    m.bloque(w + 0.5, 0.13, 0.3, marco, { y: -h / 2 - 0.08, z: 0.08, r: 0.03 });
  }));
}

function kiosco(m, v, X, Z) {
  const R = 2.15, y = PISO, n = 8, AZ = '#1c9c9c', AZO = '#157d80';
  m.en({ x: X, y, z: Z, ry: Math.PI / 8 }, () => {
    m.cil(R + 0.25, R + 0.2, 0.75, '#e8cfa0', { y: 0.37, n }).cil(R + 0.36, R + 0.36, 0.16, '#fff1d6', { y: 0.8, n });
    m.cil(0.62, 0.62, 0.5, '#e8cfa0', { y: 0.2, z: R + 0.2, n: 4, ry: 0.785 });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283, x = Math.cos(a) * R, z = Math.sin(a) * R;
      m.cil(0.12, 0.1, 2.75, '#fffaf0', { x, y: 2.25, z, n: 10 }).cil(0.18, 0.18, 0.16, AZ, { x, y: 0.96, z, n: 10 }).cil(0.13, 0.2, 0.2, AZ, { x, y: 3.55, z, n: 10 });
      const b = a + Math.PI / n, L = 2 * R * Math.sin(Math.PI / n), q = R * Math.cos(Math.PI / n);
      m.en({ x: Math.cos(b) * q, z: Math.sin(b) * q, ry: -b + Math.PI / 2 }, () => {
        // La reja, abierta por delante para subir.
        if (Math.abs(b - Math.PI / 2 + Math.PI / 8) > 0.3) {
          m.caja(L, 0.1, 0.1, '#fffaf0', { y: 1.75 }).caja(L, 0.07, 0.07, '#fffaf0', { y: 1.12 });
          for (let k = 0; k < 5; k++) m.caja(0.055, 0.62, 0.055, '#fffaf0', { x: (k - 2) * (L / 5.4), y: 1.43 });
        }
        m.placa(encaje(L), 0.06, AZ, { y: 3.4, z: -0.03 });
      });
    }
    m.cil(R + 0.12, R + 0.12, 0.16, '#fffaf0', { y: 3.7, n });
    // El techo, de gajos.
    const g = 16, perfil = [[R + 0.75, 0], [R + 0.05, 0.62], [R * 0.6, 1.35], [R * 0.24, 2.05], [0.18, 2.5]];
    for (let i = 0; i < g; i++) {
      const c = i % 2 ? '#fff3dc' : i % 4 ? AZO : AZ, geo = new T.LatheGeometry(perfil.map(([a, b]) => new T.Vector2(a, b)), 2, (i / g) * 6.283 + 0.196, 6.283 / g);
      m.pon(geo, c, { y: 3.72 });
      m.pon(new T.CircleGeometry(0.29, 10, Math.PI, Math.PI), c, { x: Math.sin(((i + 0.5) / g) * 6.283 + 0.196) * (R + 0.735), y: 3.74, z: Math.cos(((i + 0.5) / g) * 6.283 + 0.196) * (R + 0.735), ry: ((i + 0.5) / g) * 6.283 + 0.196, sx: 1.9, sy: 1.1 });
    }
    m.pon(new T.CylinderGeometry(0.1, R + 0.66, 0.4, 16, 1, false), '#8a6b4a', { y: 3.88 });
    m.cil(0.32, 0.26, 0.32, NAR, { y: 6.3, n: 12 }).cil(0.24, 0.02, 0.8, '#ffce5a', { y: 6.82, n: 12 });
    m.cil(0.02, 0.02, 0.6, MADO, { y: 3.35, n: 5 }).cil(0.3, 0.14, 0.3, AZO, { y: 3.12, n: 10 });
  });
  v.esfera(0.2, '#ffe7b0', { x: X, y: y + 2.9, z: Z, n: 10 });
}
function encaje(L) {
  const s = new T.Shape(), r = L * 0.42;
  s.moveTo(-L / 2, 0.24).lineTo(-L / 2, -0.55).quadraticCurveTo(-L / 2 + 0.1, 0.02, 0, 0.05).quadraticCurveTo(L / 2 - 0.1, 0.02, L / 2, -0.55).lineTo(L / 2, 0.24).lineTo(-L / 2, 0.24);
  void r;
  return s;
}

/** Agua que corre: la de la fuente usa el mismo dibujo que el río. */
export function aguaViva() {
  return new T.ShaderMaterial({
    uniforms: { ...U, ...UA }, side: T.DoubleSide,
    vertexShader: 'varying vec2 vS; varying vec3 vMundo; void main(){ vS = uv; vMundo = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo,1.); }',
    fragmentShader: `varying vec2 vS; varying vec3 vMundo; uniform vec3 uRio, uRioBajo, uEspuma; ${NIEBLA} ${RUIDO}
      void main(){ vec3 c = mix(uRioBajo, uRio, .3);
      // u < 2: disco, con ondas que salen del centro. u ≥ 2: chorro.
      if (vS.x < 2.) { float o = sin(vS.x*26. - uTiempo*3.2 + ruido(vMundo.xz*2.)*2.); c = mix(c, uEspuma, smoothstep(.80, .97, o)*.45*(1. - vS.x*.5)); }
      else { float f = ruido(vec2(vS.x*6., vS.y*7. - uTiempo*6.)); c = mix(uRioBajo, uEspuma, smoothstep(.30, .62, f)); }
      gl_FragColor = vec4(conNiebla(c, vMundo), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
}
function fuente(m, X, Z) {
  const y = PISO, P = '#efe3c8', PO = '#cbb894', AZ = '#e08a4f';
  m.torno([[0, 0], [2.75, 0], [2.75, 0.2], [2.5, 0.26], [2.42, 0.36], [2.42, 0.72], [2.56, 0.8], [2.58, 0.96], [2.2, 0.98], [2.12, 0.86], [2.12, 0.5], [0, 0.5]], P, { x: X, y, z: Z, n: 40 });
  for (let i = 0; i < 16; i++) m.bloque(0.42, 0.24, 0.07, i % 2 ? AZ : '#2f9ba0', { x: X + Math.cos((i / 16) * 6.283) * 2.44, y: y + 0.54, z: Z + Math.sin((i / 16) * 6.283) * 2.44, ry: -(i / 16) * 6.283 + Math.PI / 2, r: 0.03 });
  m.torno([[0.5, 0.4], [0.34, 0.75], [0.24, 1.3], [0.3, 1.5], [0.7, 1.62], [1.28, 1.86], [1.36, 2.0], [1.24, 2.02], [1.1, 1.92], [0.24, 1.86]], PO, { x: X, y, z: Z, n: 28 });
  m.torno([[0.2, 1.8], [0.15, 2.3], [0.2, 2.45], [0.5, 2.56], [0.62, 2.7], [0.56, 2.72], [0.1, 2.66]], P, { x: X, y, z: Z, n: 20 }).cil(0.1, 0.05, 0.3, '#ffce5a', { x: X, y: y + 2.85, z: Z, n: 10 });
  // El barquito de papel de siempre.
  m.pon(new T.ConeGeometry(0.42, 0.24, 4).rotateX(Math.PI), '#e8573c', { x: X + 1.4, y: y + 0.86, z: Z + 0.95, sx: 1.2, sz: 0.55 }).pon(prisma(0.5, 0.62, 0.03), '#fff6e2', { x: X + 1.42, y: y + 0.96, z: Z + 0.95 });
  const g = new Modelo(), partes = [];
  const disco = (r, h) => {
    const c = new T.CircleGeometry(r, 30).rotateX(-Math.PI / 2).translate(X, y + h, Z), u = c.attributes.uv;
    for (let i = 0; i < u.count; i++) u.setXY(i, Math.hypot(u.getX(i) - 0.5, u.getY(i) - 0.5) * 2, 0);
    partes.push(c.toNonIndexed());
  };
  disco(2.14, 0.8);
  disco(1.2, 1.96);
  disco(0.52, 2.69);
  const chorro = (R0, h0, R1, h1, n, alto, r) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + 0.3, pts = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8, R = mezcla(R0, R1, t);
        pts.push(new T.Vector3(X + Math.cos(a) * R, y + mezcla(h0, h1, t) + 4 * alto * t * (1 - t), Z + Math.sin(a) * R));
      }
      const c = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 10, r, 5), u = c.attributes.uv;
      for (let k = 0; k < u.count; k++) u.setXY(k, 2.5 + u.getY(k), u.getX(k));
      partes.push(c.toNonIndexed());
    }
  };
  chorro(0.05, 2.95, 0.45, 2.7, 4, 0.28, 0.035);
  chorro(0.55, 2.7, 0.95, 1.98, 7, 0.1, 0.045);
  chorro(1.28, 2.0, 1.85, 0.82, 10, 0.16, 0.055);
  void g;
  return partes;
}

function ceiba(m, hojas, X, Z) {
  const y = PISO - 0.05, g = new T.CylinderGeometry(1, 1, 1, 26, 12).translate(0, 0.5, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), q = Math.hypot(p.getX(i), p.getZ(i));
    // Contrafuertes: las raíces altas de la ceiba.
    const raiz = Math.max(0, Math.cos(a * 5 + 0.7)) ** 1.6 * 1.7 * (1 - Math.min(1, t * 2.4)) ** 2.2, r = q * (1.02 - t * 0.34 + (1 - Math.min(1, t * 5)) ** 2 * 0.25 + raiz + paso(0.8, 1, t) * 0.25);
    p.setXYZ(i, Math.cos(a) * r, t * 4.6 - 0.1, Math.sin(a) * r);
  }
  g.computeVertexNormals();
  m.pon(g, ['#7d6754', '#a98f70'], { x: X, y, z: Z });
  const az = semilla(21), ram = [[-3.9, 7.4, 0.6], [-2.1, 8.4, -1.4], [0.5, 8.7, 0.7], [2.6, 8.3, -0.9], [4.2, 7.2, 0.5], [0.9, 7.6, 2.4], [-1.4, 7.4, 2.2]];
  for (const [a, b, c] of ram) m.tubo([[X + a * 0.05, y + 3.6, Z + c * 0.05], [X + a * 0.32, y + 4.9, Z + c * 0.4], [X + a * 0.8, y + b * 0.86, Z + c * 0.85]], (t) => 0.55 - 0.36 * t, '#8f7760', { n: 8, tramos: 10 });
  // Una rama baja hacia la plaza, con su mata en la punta: ahí se posa el tecolote.
  m.tubo([[X + 0.35, y + 2.7, Z + 0.45], [X + 1.5, y + 3.75, Z + 1.1], [X + 2.7, y + 4.05, Z + 1.95], [X + 3.9, y + 4.5, Z + 2.5]], (t) => 0.4 - 0.3 * t, '#8f7760', { n: 8, tramos: 14 });
  for (const [a, b, c, r] of [[4.1, 4.7, 2.5, 0.62], [4.5, 4.45, 2.2, 0.42], [3.75, 4.95, 2.85, 0.4]]) follaje(hojas, X + a, y + b, Z + c, r, ['#3d7f3f', '#7fb552'], 2, true);
  for (const [a, b, c] of ram) for (let i = 0; i < 6; i++) {
    const r = (i ? 0.95 + az() * 0.55 : 1.85), x = a + (i ? (az() - 0.5) * 3.2 : 0), z = c + (i ? (az() - 0.5) * 2.6 : 0), yy = b + (i ? (az() - 0.4) * 1.6 : 0);
    follaje(hojas, X + x, y + yy, Z + z, r, ['#3d7f3f', '#7fb552'], i + Math.round(a * 3));
  }
}
const copas = [];
/** Una bola de hojas: esfera con bultos y luz arriba. */
export function follaje(m, x, y, z, r, colores, semi = 0, chica = false) {
  semi = (Math.abs(semi) % 5) + (chica ? 5 : 0);
  if (!copas[semi]) {
    const g = mergeVertices(new T.IcosahedronGeometry(1, chica ? 1 : 2).deleteAttribute('uv').deleteAttribute('normal')), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 0.86 + 0.26 * ruido(a * 2.3 + semi * 7 + b, c * 2.3 + b * 2.1 + 4);
      p.setXYZ(i, a * k, Math.max(b * k * 0.86, -0.62), c * k);
    }
    // Normales entre las de la bola y las de los bultos: volumen redondo con algo de relieve.
    g.computeVertexNormals();
    const n = g.attributes.normal, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.set(p.getX(i), p.getY(i) + 0.1, p.getZ(i)).normalize().multiplyScalar(0.7).add(new T.Vector3().fromBufferAttribute(n, i)).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
    }
    copas[semi] = g;
  }
  m.pon(copas[semi], colores, { x, y, z, s: r, ry: semi * 1.3 });
}

export function farol(m, v, x, z, hal) {
  const y = PISO, H = '#22323f';
  m.torno([[0.34, 0], [0.34, 0.16], [0.2, 0.3], [0.15, 0.7], [0.085, 0.85], [0.075, 3.55], [0.16, 3.65], [0.16, 3.75], [0, 3.75]], H, { x, y, z, n: 12 }).cil(0.05, 0.05, 0.85, H, { x, y: y + 3.25, z, rz: Math.PI / 2, n: 6 });
  m.cil(0.2, 0.32, 0.08, H, { x, y: y + 3.78, z, n: 6 }).cil(0.44, 0.1, 0.34, H, { x, y: y + 4.66, z, n: 6 }).esfera(0.09, '#ffce5a', { x, y: y + 4.9, z, n: 8 });
  for (let i = 0; i < 6; i++) m.tubo([[x + Math.cos(i * 1.047) * 0.2, y + 3.82, z + Math.sin(i * 1.047) * 0.2], [x + Math.cos(i * 1.047) * 0.34, y + 4.5, z + Math.sin(i * 1.047) * 0.34]], 0.025, H, { n: 4, tramos: 1, tapas: false });
  v.cil(0.17, 0.3, 0.64, '#fff3d0', { x, y: y + 4.16, z, n: 6 });
  hal.push([x, y + 4.16, z, 3.4]);
}
/** Una guirnalda entre dos puntos; devuelve dónde van sus bombillas. */
function guirnalda(m, a, b, cae, n) {
  const r = [], p = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    p.push([mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)]);
  }
  m.tubo(p, 0.025, '#4a3026', { n: 4, tramos: 20, tapas: false });
  for (let i = 1; i < n; i++) {
    const t = i / n;
    r.push([mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t) - 0.14, mezcla(a[2], b[2], t)]);
  }
  return r;
}

/** La plaza: adoquines dibujados una vez en un lienzo que se repite, con borde de piedra. */
export const PLAZA = [[-90, 94.2], [-64, 94], [-48, 93.8], [-24.5, 93.8], [-20.6, 95], [-18.2, 98], [-17.4, 102.5], [-19.6, 107], [-24, 110.6], [-32, 113.4], [-44, 115], [-60, 115.8], [-90, 116]];
function plaza(m) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const k = c.getContext('2d'), az = semilla(8);
  k.fillStyle = '#c79560';
  k.fillRect(0, 0, 512, 512);
  const filas = 12, alto = 512 / filas;
  for (let f = 0; f < filas; f++) {
    const n = 7, w = 512 / n, d = f % 2 ? w / 2 : 0;
    for (let i = -1; i < n + 1; i++) {
      const tono = ['#e4b57f', '#dcab74', '#e9bf8b', '#d8a56c', '#e6ba84', '#cf9d68'][Math.floor(az() * 6)];
      for (const x of [i * w + d, i * w + d + (i === n ? -512 - w : 0)]) {
        k.fillStyle = tono;
        k.beginPath();
        k.roundRect(x + 2.5, f * alto + 2.5, w - 5, alto - 5, 9);
        k.fill();
        k.fillStyle = 'rgba(255,240,210,.22)';
        k.beginPath();
        k.roundRect(x + 5, f * alto + 5, w - 12, 5, 3);
        k.fill();
      }
    }
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const curva = orillaDePlaza();
  const malla = new T.Mesh(losaDePlaza(), mate({ vertexColors: false, map: t }, { cabeza: RUIDO, color: 'float mp = ruido(vMundo.xz*.35) + .5*ruido(vMundo.xz*1.1); diffuseColor.rgb *= .90 + .14*mp;' }));
  malla.receiveShadow = true;
  // El bordillo, piedra a piedra.
  const b = new T.CatmullRomCurve3(curva.map((q) => q.clone())), n = Math.round(b.getLength() / 0.95), q = b.getSpacedPoints(n);
  for (let i = 0; i < n; i++) {
    const a = q[i], e = q[i + 1];
    if (a.z < 96 && a.x < -21) continue;
    m.bloque(a.distanceTo(e) + 0.02, 0.5, 0.5, az() < 0.5 ? '#cdbb98' : '#b9a684', { x: (a.x + e.x) / 2, y: PISO - 0.12 + az() * 0.05, z: (a.z + e.z) / 2, ry: Math.atan2(a.z - e.z, e.x - a.x), r: 0.1 });
  }
  bordilloDeCalle(m);
  return malla;
}

/** Letrero del tejado, con dos patas. */
function letrero(m, y, z, dibujo, fondo, marco, ovalado) {
  const s = new T.Shape();
  if (ovalado) s.absellipse(0, 0, 1.15, 0.68, 0, 6.283);
  else {
    const w = 0.98, h = 0.62, r = 0.2;
    s.moveTo(-w + r, -h).lineTo(w - r, -h).quadraticCurveTo(w, -h, w, -h + r).lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h).lineTo(-w + r, h).quadraticCurveTo(-w, h, -w, h - r).lineTo(-w, -h + r).quadraticCurveTo(-w, -h, -w + r, -h);
  }
  m.en({ y, z }, () => {
    for (const x of [-0.55, 0.55]) m.bloque(0.13, 1.3, 0.13, MADO, { x, y: -0.8, z: -0.06, r: 0.03 });
    m.placa(s, 0.14, marco, { bisel: 0.03, curva: 28 });
    m.en({ z: 0.13, sx: 0.83, sy: 0.78 }, () => m.placa(s, 0.06, fondo, { curva: 28 }));
    m.en({ z: 0.24 }, () => dibujo(m));
  });
}

export function pueblo() {
  VIVEN = {};
  ALEROS.length = PUERTAS.length = 0; // al montar el valle otra vez en la misma página, las bombillas y las coronas salían repetidas
  const m = new Modelo(), v = new Modelo(), h = new Modelo(), hal = [], az = semilla(17), G = new T.Group();
  const camp = new Modelo();
  iglesia(m, v, -51.2, 95.2, camp);
  kiosco(m, v, -44.2, 96.6);
  ceiba(m, h, -39.2, 91.2);
  const pan = () => {
    // La hogaza de la panadería.
    m.pon(new T.SphereGeometry(0.62, 18, 10), '#e09a48', { sy: 0.5, sz: 0.3, sx: 1.05 });
    for (const x of [-0.3, 0, 0.3]) m.tubo([[x - 0.06, 0.2, 0.13], [x + 0.02, 0, 0.2], [x + 0.08, -0.16, 0.14]], 0.045, '#ffd894', { n: 5, tramos: 6 });
  };
  casa(m, v, { vive: 'panaderia', x: -32.9, y: PISO, z: 91.6, w: 6.0, d: 4.9, h: 2.9, alto: 2.1, color: '#4f9fd6', zoc: '#2f6cab', semi: 2, postigos: '#fff4de', pc: '#8a5230', chimenea: 1.5, flores: false, extra: ({ w, d, h: H }) => {
    letrero(m, H + 1.35, d / 2 - 0.35, pan, '#c13f2c', '#f0b94e', true);
    for (const s of [-1, 1]) for (const k of [-0.22, 0.22]) m.esfera(0.2, '#e7a653', { x: s * (w / 2 - 1.05) + k, y: 1.3, z: d / 2 + 0.12, sx: 1.05, sy: 0.6, sz: 0.5, n: 10 });
    maceta(m, w / 2 - 0.35, 0, d / 2 + 0.55, 1, az); // (560) estaba en la boca del callejón, y quien salía por ahí la atravesaba
  } });
  casa(m, v, { vive: 'plaza', x: -25.8, y: PISO, z: 91.4, w: 5.3, d: 4.6, h: 2.75, color: '#f2bd4c', zoc: '#c97434', semi: 3, arcoP: true, pc: TEAL, extra: ({ d }) => {
    maceta(m, 2.45, 0, d / 2 + 0.55, 0.95, az);
  } });
  casa(m, v, { vive: 'libreria', x: -19.2, y: PISO, z: 90.8, ry: -0.18, w: 5.0, d: 4.5, h: 2.75, color: '#fbeedb', zoc: '#1d7f80', semi: 4, puertaEn: -1.65, pc: TEAL, vidrios: [], extra: ({ d, h: H }) => {
    letrero(m, H + 1.25, d / 2 - 0.35, () => {
      for (const s of [-1, 1]) m.en({ x: 0.33 * s, ry: -0.28 * s }, () => { m.bloque(0.62, 0.66, 0.07, '#fff6e2', { r: 0.03 }); for (const k of [-0.14, 0, 0.14]) m.caja(0.4, 0.035, 0.02, '#d08a4a', { y: k, z: 0.045 }); });
    }, '#1b7f78', '#f0b94e', false);
    // El escaparate de la librería y su toldo.
    m.bloque(2.7, 1.5, 0.14, '#1d7f80', { x: 0.75, y: 1.45, z: d / 2 + 0.04, r: 0.04 });
    v.caja(2.4, 1.15, 0.06, '#2f6470', { x: 0.75, y: 1.5, z: d / 2 + 0.12 });
    const lib = ['#e8573c', '#ffd05e', '#2f9ba0', '#f58db0', '#4f7fc4', '#fff0d0', '#7fb552'];
    for (let i = 0; i < 13; i++) { const hh = 0.42 + az() * 0.3; m.bloque(0.14, hh, 0.16, lib[i % 7], { x: -0.28 + i * 0.172, y: 0.98 + hh / 2, z: d / 2 + 0.24, r: 0.02, rz: i % 5 === 4 ? 0.18 : 0 }); }
    m.bloque(2.75, 0.12, 0.42, '#fff4de', { x: 0.75, y: 0.88, z: d / 2 + 0.22, r: 0.03 });
    toldo(m, 0.75, 2.62, d / 2 + 0.04, 2.9, 1.0, [TEAL, '#fff4de']);
    maceta(m, 2.85, 0, d / 2 + 0.3, 0.85, az);
  } });
  // La fila de atrás, en la ladera.
  const fila = [
    [-60.5, 67, 0.1, '#e98f6f', '#8f4a3a', 5], [-52.6, 64.6, 0.02, '#f2bd4c', '#b0683a', 6], [-44.8, 66.6, 0.05, '#fbeedb', '#4c8f8a', 7], [-36.9, 64.2, -0.03, '#7fcdb4', '#8a6242', 8], [-29.4, 66.2, -0.1, '#5fa8dc', '#8a6242', 9], [-22.6, 68.6, -0.26, '#e58f8a', '#7d3a4c', 10],
    [-69, 71, 0.18, '#8fc3d8', '#4f6f8a', 11], [-74, 88, 0.2, '#f2bd4c', '#a85a34', 12], [-67.2, 86, 0.12, '#e98f6f', '#7d3a2c', 13], [-79, 76, 0.2, '#fbeedb', '#1d7f80', 14],
  ];
  fila.forEach(([x, z, ry, color, zoc, semi], i) => casa(m, v, { vive: ['', 'amarilla', 'blanca', 'menta', 'celeste', 'rosada'][i], x, z, ry, w: 5 + (i % 3) * 0.3, d: 4.4, color, zoc, semi, arcoP: i % 2 === 1, pc: i % 3 === 1 ? TEAL : i % 3 ? '#7d3a4c' : MAD, postigos: i % 2 ? null : '#fff4de', chimenea: i % 3 === 1 ? 1.4 : 0 }));
  // Losas que bajan de cada casa a la plaza.
  for (const [x, z, ry] of fila.slice(1, 6)) for (let i = 0; i < 9; i++) {
    const zz = z + 3.6 + i * 1.75, xx = x + Math.sin(i * 0.9 + x) * 0.35 + ry * i;
    if (zz > 87 || (Math.abs(xx + 39.2) < 2.6 && zz > 86)) continue;
    m.bloque(1.5, 0.22, 0.85, i % 2 ? '#e3d3ad' : '#d3c19a', { x: xx, y: altura(xx, zz) + 0.05, z: zz, ry: (az() - 0.5) * 0.2, r: 0.07 });
  }
  const fu = fuente(m, -45.6, 104.2);
  for (const [x, z] of [[-47.6, 95.6], [-36.9, 95.7], [-29.1, 95.6], [-22.4, 97.3], [-55.6, 107.5], [-19.2, 105.4]]) farol(m, v, x, z, hal);
  // Guirnaldas de luces entre el kiosco, la ceiba y los faroles.
  const Y = PISO, focos = [
    ...guirnalda(m, [-42.2, Y + 4.1, 97.2], [-36.9, Y + 3.9, 95.7], 0.55, 9), ...guirnalda(m, [-36.9, Y + 3.9, 95.7], [-29.1, Y + 3.9, 95.6], 0.75, 12), ...guirnalda(m, [-29.1, Y + 3.9, 95.6], [-22.4, Y + 3.9, 97.3], 0.65, 11), ...guirnalda(m, [-46.2, Y + 4.1, 97.2], [-47.6, Y + 3.9, 95.6], 0.2, 4),
  ];
  // El puesto de frutas, bancas y una bicicleta.
  m.en({ x: -29.4, y: PISO, z: 97.4, ry: 0.06 }, () => {
    m.bloque(2.6, 0.85, 1.1, '#b9703c', { y: 0.45, r: 0.05 }).bloque(2.8, 0.12, 1.3, '#d99a58', { y: 0.92, r: 0.04 });
    for (const x of [-1.25, 1.25]) for (const z of [-0.5, 0.5]) m.cil(0.05, 0.05, 2.5, MADO, { x, y: 1.25, z, n: 6 });
    toldo(m, 0, 2.95, -0.75, 3.0, 1.65, ['#dd4a34', '#fff4de']);
    const fr = ['#e8573c', '#ffb53d', '#7fb552', '#f7d25a', '#c9384a'];
    for (let c = 0; c < 5; c++) for (let i = 0; i < 9; i++) m.esfera(0.13, fr[c], { x: -1.05 + c * 0.52 + ((i % 3) - 1) * 0.15, y: 1.06 + (i > 6 ? 0.16 : 0), z: 0.05 + (Math.floor(i / 3) - 1) * 0.26, n: 7, m: 6 });
  });
  for (const [x, z, ry] of [[-41.6, 98.4, 0], [-51.6, 110.2, 2.5], [-37.5, 111.7, 3.0]]) m.en({ x, y: PISO, z, ry }, () => {
    for (const k of [0, 1]) m.bloque(2.3, 0.1, 0.26, '#c07a42', { y: 0.62, z: -0.16 + k * 0.3, r: 0.03 }).bloque(2.3, 0.24, 0.08, '#c07a42', { y: 0.95 + k * 0.32, z: -0.38 - k * 0.07, rx: -0.18, r: 0.03 });
    for (const s of [-1, 1]) m.bloque(0.12, 0.62, 0.62, '#22323f', { x: s * 0.9, y: 0.31, z: -0.02, r: 0.03 }).bloque(0.1, 1.0, 0.1, '#22323f', { x: s * 0.9, y: 0.92, z: -0.42, rx: -0.16, r: 0.03 });
  });
  bici(m, -24.1, 97.0, 0.12);
  const deEscuela = escuela(m, v, hal, { tejado, maceta });
  // Macetas y matas a la orilla de la plaza.
  for (const [x, z, s] of [[-20.4, 108.8, 1.15], [-19.6, 94.9, 0.9], [-54.6, 99, 1], [-41.8, 94.6, 0.8]]) maceta(m, x, PISO, z, s, az);
  const suelo = plaza(m);
  // De qué vértice a qué vértice va cada puerta, para pintarla del color de quien vive ahí (familia.js).
  const van = [0];
  for (const g of m.partes) van.push(van.at(-1) + g.attributes.position.count);
  for (const q of Object.values(VIVEN)) q.partes = q.partes.map(([i]) => [van[i], van[i + 1]]);
  const quieto = new T.Mesh(m.geometria(), mate()), vid = new T.Mesh(v.geometria(), brillo({ vertexColors: true })), verde = new T.Mesh(h.geometria(), hojasMate());
  quieto.castShadow = quieto.receiveShadow = verde.castShadow = verde.receiveShadow = true;
  // Las bombillas de colores.
  const BC = ['#ffd27a', '#ff9e6b', '#fff0c0', '#ffb84d'], bm = new Modelo();
  focos.forEach(([x, y, z], i) => bm.esfera(0.1, BC[i % 4], { x, y, z, sy: 1.3, n: 7, m: 6 }));
  const bomb = new T.Mesh(bm.geometria(), brillo({ vertexColors: true, noche: '#ffcf7a', fuerza: 1.5, cuerda: 1 }));
  const agua = new T.Mesh(junta(fu), aguaViva());
  G.add(quieto, vid, verde, suelo, bomb, agua, halos([...hal, ...focos.filter((_, i) => i % 2 === 0).map(([x, y, z]) => [x, y, z, 0.85]), [-44.2, PISO + 2.9, 96.6, 3], [-32.6, 2.2, 95.2, 3.4], [-25.9, 2.2, 94.8, 3], [-19.2, 2.4, 94.2, 3.2], [-51.2, 6, 96.6, 3.4], ...fila.map(([x, z]) => [x, altura(x, z) + 1.7, z + 3.4, 2.8])], '#ffae4a', 0.5));
  void roca;
  const campana = new T.Mesh(camp.geometria(), mate());
  campana.position.set(-51.2 - 5.1, PISO + 8.85, 95.2 - 1.2);
  campana.castShadow = true;
  G.add(campana);
  G.userData.campana = campana;
  G.userData.plaza = suelo; // la maqueta la corta en su borde (622)
  // (561) Las hojas que se abren cuando los tres vuelven del teleférico: de qué vértice a cuál y su bisagra.
  const c = Math.cos(-0.18), s = Math.sin(-0.18), LIBRERIA = [-19.2 - 2.12 * c + 2.35 * s, PISO, 90.8 + 2.12 * s + 2.35 * c];
  G.userData.hojas = { malla: quieto, hojas: { casa: [{ partes: [VIVEN.libreria.partes[1][0], VIVEN.libreria.partes[5][1]], en: LIBRERIA }], escuela: deEscuela.map(([i, n, x, z]) => ({ partes: [van[i], van[i + n]], en: [x, PISO_E, z] })) } };
  G.userData.casas = { malla: quieto, puertas: VIVEN };
  return G;
}
function bici(m, x, z, ry) {
  m.en({ x, y: PISO, z, ry }, () => {
    for (const s of [-1, 1]) {
      m.pon(new T.TorusGeometry(0.42, 0.055, 6, 22), '#3b4450', { x: s * 0.72, y: 0.47 });
      for (let i = 0; i < 6; i++) m.caja(0.012, 0.8, 0.012, '#c9d2d6', { x: s * 0.72, y: 0.47, rz: (i * Math.PI) / 6 });
      m.cil(0.06, 0.06, 0.14, '#c9d2d6', { x: s * 0.72, y: 0.47, rx: Math.PI / 2, n: 8 });
    }
    const R = '#e0452f', t = (a, b, r = 0.045, c = R) => m.tubo([a, b], r, c, { n: 6, tramos: 1 });
    t([-0.72, 0.47, 0], [-0.1, 0.42, 0]);
    t([-0.72, 0.47, 0], [-0.25, 1.02, 0]);
    t([-0.1, 0.42, 0], [-0.27, 1.12, 0]);
    t([-0.1, 0.42, 0], [0.5, 1.05, 0]);
    t([-0.25, 1.0, 0], [0.5, 1.05, 0]);
    t([0.72, 0.47, 0], [0.46, 1.3, 0]);
    t([0.46, 1.3, -0.28], [0.46, 1.3, 0.28], 0.035, '#3b2a22');
    m.bloque(0.42, 0.1, 0.2, '#3b2a22', { x: -0.3, y: 1.16, r: 0.045 });
    m.torno([[0, 0], [0.2, 0], [0.27, 0.3], [0.24, 0.3], [0.18, 0.05]], '#c98a4a', { x: 0.78, y: 1.0, n: 12 });
    const az = semilla(6);
    mata(m, 0.78, 1.22, 0, 0.42, az, undefined, 6);
  });
}
/** Hojas: se mecen con el viento y llevan pinceladas claras y oscuras. `seco`, de 0 a 1: cuánto se dora esta planta en la época seca (epoca.js); en negativo, cada hoja
 * según su color, para lo que va junto en una sola malla: el pasto claro se seca y los pinos no. */
export function hojasMate({ seco = 0, ...op } = {}) {
  return mate({ ...op, uniforms: { uSeco: { value: seco } } }, {
    cabezaV: '', cabeza: `uniform float uPaseo;${RUIDO}\n${EPOCA}\nuniform float uSeco;`, lumbre: '.62', // las hojas no brillan junto a un farol como una pared
    vertice: `
      #ifdef USE_INSTANCING
      float fz = instanceMatrix[3].x*.31 + instanceMatrix[3].z*.23;
      #else
      float fz = position.x*.22 + position.z*.17;
      #endif
      float me = max(position.y, 0.)*.011; transformed.x += sin(uTiempo*1.15 + fz)*me + sin(uTiempo*2.3 + fz*2.1)*me*.35; transformed.z += cos(uTiempo*.9 + fz)*me*.6;`,
    color: `vec3 vh = vMundo - vec3(uPaseo*step(200., vMundo.z), 0., 0.); float ho = ruido(vh.xz*2.6 + vh.y*2.1)*.6 + ruido(vh.xy*4.7 + vh.z*1.7)*.4; vec3 co = diffuseColor.rgb; diffuseColor.rgb *= .80 + .5*smoothstep(.34, .70, ho);
      float se = uSeco < 0. ? -uSeco*smoothstep(.04, .34, (co.r - co.b)/co.g)*step(co.r, co.g) : uSeco;
      if (se*uSeca > .004) diffuseColor.rgb = secado(diffuseColor.rgb, clamp(ruido(vh.xz*.085 + 3.)*.7 + ho*.3, 0., 1.), se)*(1. + .3*uSeca*se*se);`,
  });
}
/** Une geometrías que solo llevan posición y uv. */
export function junta(lista) {
  let n = 0;
  for (const g of lista) n += g.attributes.position.count;
  const p = new Float32Array(n * 3), u = new Float32Array(n * 2);
  let i = 0;
  for (const g of lista) {
    p.set(g.attributes.position.array, i * 3);
    u.set(g.attributes.uv.array, i * 2);
    i += g.attributes.position.count;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  g.setAttribute('uv', new T.BufferAttribute(u, 2));
  return g;
}
