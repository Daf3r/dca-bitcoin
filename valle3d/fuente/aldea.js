// (653) Las casas del pueblo de teja: la casa, su tejado, el remate del campanario y el techo del kiosco. Es la obra que cambia de forma de un mundo a otro
// (mundos.mjs); lo que solo cambia de color está en tintes.js. Quién vive en cada casa, dónde está y qué lleva en la fachada lo dice pueblo.js.
import * as T from 'three';
import { prisma, ventana } from './camino.js';
import { ALEROS, mata, postigo, puerta, PUERTAS, TECHOS, viveEn } from './pueblo.js';
import { altura } from './terreno.js';
import { mezclaColor, semilla } from './util.js';

const { PI, abs } = Math;
const TEJA = ['#d4573a', '#c84a32', '#dd6a48', '#b9422e', '#e07b56'], MAD = '#8a5230', MADO = '#5d331d', MADC = '#d39a5b', MARCO = '#fff4de';

/** Un faldón de teja: canales curvos y filas que se montan unas sobre otras. El alero queda en y = 0, z = largo. `cuanto`: la parte ya puesta, del alero hacia arriba. */
export function faldon(w, largo, alto, tonos, az, cuanto = 1) {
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
  if (cuanto < 1) g.setIndex(ix.slice((filas - Math.round(filas * cuanto)) * cols * 48));
  return { g, col };
}
/** Tejado a dos aguas con cumbrera a lo largo de x. Se apoya en y = 0; `d` es el fondo de la casa y `a` el alero. */
export function tejado(m, w, d, alto, { a = 0.42, tonos = TEJA, orilla = '#a83c2a', semi = 1 } = {}) {
  const az = semilla(semi * 97 + 5), largo = d / 2 + a, H = alto * (largo / (d / 2)), baja = -(H - alto), W = w + a * 1.5;
  for (const s of [1, -1]) {
    const { g, col } = faldon(W, largo, H, tonos, az);
    m.en({ y: baja + 0.06, ry: s > 0 ? 0 : Math.PI }, () => { m.pon(g, new Float32Array(col)).partes.at(-1).sinSombra = true; }); // la hace la losa de debajo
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
/** Las puntas de `n` vigas, que asoman bajo el alero del lado `s`. Bajan con el techo, pegadas a su losa: derechas, salían por entre las tejas. */
function cabios(m, { w, h, d, alto }, n, color, s = 1) {
  const a = Math.atan2(alto, d / 2), z = 0.2;
  for (let i = 0; i < n; i++) m.caja(0.13, 0.14, 0.5, color, { x: -w / 2 + 0.35 + (i * (w - 0.7)) / (n - 1), y: h - 0.04 - 0.125 / Math.cos(a) - z * Math.tan(a), z: s * (d / 2 + z), rx: s * a });
}
/** Una casa del pueblo, con lo suyo en la fachada (`extra`). */
export function casa(m, v, o) {
  const { x, z, ry = 0, w = 5.4, d = 4.6, h = 2.75, alto = 1.95, color, zoc, semi = 1, puertaEn = 0, pc = MAD, arcoP = false, postigos, flores = true, chimenea, vidrios = [-1, 1], extra, vive } = o;
  const az = semilla(semi * 31 + 7), y = o.y ?? altura(x, z + (d / 2) * Math.cos(ry)) + 0.02, lado = mezclaColor(color, '#6b4a6e', 0.16);
  const pie = m.pie; m.pie = y; // (869)
  m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, () => {
    m.caja(w + 0.12, 1.6, d + 0.12, '#a89f8d', { y: -0.72, de: 'piedra' }); // cimiento: en la ladera, la casa se apoya entera
    m.pon(bloqueCasa(w, h, d), (px, py) => (Math.abs(px) > w / 2 - 0.02 ? lado : py < 0 ? color : color), { y: h / 2, de: 'cal' });
    m.caja(w + 0.09, 0.62, d + 0.09, zoc, { y: 0.31, de: 'cal' });
    for (const s of [-1, 1]) {
      m.pon(prisma(d, alto, 0.02), lado, { x: (s * (w - 0.02)) / 2, y: h - 0.001, ry: Math.PI / 2, de: 'cal' });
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
    if (vive) TECHOS[vive] = { cumbre: punto(0, h - 0.02 + alto, 0)[1], cuesta: alto / (d / 2) };
    PUERTAS.push([...punto(puertaEn, 1.42, d / 2 + 0.2), ry]);
    const de = m.partes.length;
    puerta(m, puertaEn, d / 2, 0.95, 1.85, pc, { enArco: arcoP });
    if (vive) viveEn(vive, de, punto(puertaEn, 1.1, d / 2 + 0.1));
    for (const s of vidrios) {
      const vx = puertaEn * 0.2 + s * (w / 2 - 1.05);
      ventana(m, v, vx, 1.58, d / 2 + 0.01, 0.92, 0.95, MARCO);
      if (postigos) for (const k of [-1, 1]) postigo(m, vx + k * 0.78, 1.58, d / 2 + 0.05, postigos, 0);
      if (flores) {
        m.bloque(1.25, 0.28, 0.36, '#a8512f', { x: vx, y: 0.92, z: d / 2 + 0.24, r: 0.05 });
        mata(m, vx, 1.0, d / 2 + 0.26, 0.62, az, undefined, 7);
      }
    }
    cabios(m, { w, h, d, alto }, 6, MADO);
    if (chimenea) {
      m.bloque(0.72, 1.9, 0.72, '#c9714c', { x: chimenea, y: h + alto + 0.05, z: -0.7, r: 0.06, de: 'ladrillo' }).bloque(0.92, 0.2, 0.92, '#8f4530', { x: chimenea, y: h + alto + 0.98, z: -0.7, r: 0.05 }).cil(0.2, 0.17, 0.3, '#5d2f22', { x: chimenea, y: h + alto + 1.2, z: -0.7, n: 10 });
    }
    extra?.({ w, d, h, az });
  }));
  m.pie = pie;
}
const bloqueCasa = (() => {
  const g = new Map();
  return (w, h, d) => {
    const k = [w, h, d].join();
    if (!g.has(k)) g.set(k, new T.BoxGeometry(w, h, d));
    return g.get(k);
  };
})();
/** El remate del campanario, sobre una torre de medio ancho `R`: la cúpula. Devuelve cuánto más arriba que ella quedan la esfera y la cruz. */
export function remate(m, R, _F) {
  m.torno([[R, 0], [R, 0.3], [R * 0.95, 0.75], [R * 0.8, 1.25], [R * 0.52, 1.68], [0.2, 1.9], [0, 1.92]], '#e8894c', { y: 10.05, n: 28 });
  for (let i = 0; i < 8; i++) m.en({ y: 10.05, ry: (i / 8) * 6.283 }, () => m.tubo([[R + 0.02, 0.05, 0], [R * 0.97, 0.75, 0], [R * 0.82, 1.27, 0], [R * 0.53, 1.71, 0], [0.12, 1.94, 0]], 0.06, '#c4602f', { n: 5, tramos: 12 }));
  return 0;
}
/** El techo del kiosco: su perfil, para un kiosco de radio `R`, cuánto más alta que la de siempre queda su punta y, si no son los de siempre, de qué color es cada uno de sus dieciséis gajos (`gajo`). */
export const KIOSCO = { perfil: (R) => [[R + 0.75, 0], [R + 0.05, 0.62], [R * 0.6, 1.35], [R * 0.24, 2.05], [0.18, 2.5]], punta: 0, gajo: null, borde: '#f4b857', sello: flor };
export const LOZA = { lados: 14, esmalte: '#167a77', canto: '#bc5835', tabla: '#b86636', hierro: '#194349' };
/** Seis pétalos de loza y un botón de barro en cada gajo verde. */
function flor(m) {
  const s = new T.Shape(), paso = Math.PI / 3;
  s.moveTo(0, 0.11);
  for (let i = 0; i < 6; i++) {
    const a = (i + 0.5) * paso, b = ((i + 1) % 6) * paso;
    s.quadraticCurveTo(0.46 * Math.sin(a), 0.46 * Math.cos(a), 0.11 * Math.sin(b), 0.11 * Math.cos(b));
  }
  m.placa(s, 0.075, '#fff4d8', { z: -0.04, curva: 4 }).cil(0.09, 0.068, 0.045, '#ec8235', { z: 0.055, rx: Math.PI / 2, n: 8 });
}
/** La baranda del puente del tren, a la distancia `z` de la vía y sobre un tramo de `L`: `y`, la altura de la vía. */
export function baranda(m, L, z, y, P, PC) {
  m.bloque(L, 0.12, 0.16, PC, { y: y + 0.36, z, r: 0.03 });
  for (let k = 0; k < 6; k++) m.caja(0.16, 0.6, 0.16, P, { x: -L / 2 + (k + 0.5) * (L / 6), y: y + 0.03, z });
}
/** Lo que un mundo levanta de más: en la plaza y sus orillas, y a los lados de la puerta de la escuela (de ancho `W` y fondo `D`). Aquí, nada. */
export const adornaPlaza = (_m, _v, _hal) => {}, adornaEscuela = (_m, _W, _D) => {};

// ── Las casas que llegan con cada etapa (barrio.js) ──
/** Cuánto más empinado que el de teja es el techo de aquí: uno, igual. */
export const EMPINA = 1;
/** El cuerpo de una casa nueva: paredes, zócalo, hastiales y las cabezas de las vigas. `hueco`: dónde está su puerta y cuánto se abre a cada lado. */
export function cuerpo(m, { w, h, d, alto, color, zoc }) {
  const lado = mezclaColor(color, '#6b4a6e', 0.16);
  m.pon(new T.BoxGeometry(w, h, d), (x) => (abs(x) > w / 2 - 0.02 ? lado : color), { y: h / 2 }).caja(w + 0.09, 0.7, d + 0.09, zoc, { y: 0.35 });
  for (const s of [-1, 1]) m.pon(prisma(d, alto, 0.02), lado, { x: (s * (w - 0.02)) / 2, y: h - 0.001, ry: PI / 2 });
  for (const s of [-1, 1]) cabios(m, { w, h, d, alto }, 7, '#6e4026', s);
}
/** El ojo de buey del hastial del lado `s`. */
export function ojo(m, v, s, { w, h, alto, madera }) {
  m.cil(0.4, 0.4, 0.14, madera ? MADC : MARCO, { x: (s * w) / 2, y: h + alto * 0.32, rz: PI / 2, n: 18 });
  v.cil(0.28, 0.28, 0.08, '#3f7480', { x: s * (w / 2 + 0.05), y: h + alto * 0.32, rz: PI / 2, n: 16 });
}
/** La puerta de una casa nueva, con lo que lleve alrededor. */
export const portal = (m, ...q) => puerta(m, ...q);
/** La chimenea de una casa nueva: `y`, la cumbrera. */
export const chimeneaDe = (m, x, y, z) => m.bloque(0.7, 1.6, 0.7, '#c9714c', { x, y: y - 0.3, z, r: 0.06 }).bloque(0.9, 0.2, 0.9, '#8f4530', { x, y: y + 0.5, z, r: 0.05 });
/** La torre del cuartel, hasta la altura `y`, y su punta sobre la campana. */
export function torreDeVigia(m, y) {
  m.caja(2.1, y + 1.5, 2.1, '#c94a34', { y: (y - 1.5) / 2 });
  m.bloque(2.4, 0.3, 2.4, MARCO, { y: 8.1, r: 0.06 }).bloque(2.3, 0.26, 2.3, MARCO, { y: 5.7, r: 0.06 });
}
export const puntaDeVigia = (m) => m.pon(new T.ConeGeometry(1.9, 1.5, 4, 1), '#7a3d33', { y: 10.5, ry: PI / 4 });
/** El camioncito, asomado al portón del cuartel. */
export function cocheDeBomberos(m, v) {
  m.bloque(2.3, 1.05, 2.2, '#e8452f', { y: 0.95, r: 0.16 }).bloque(2.1, 0.8, 1.2, '#e8452f', { y: 1.75, z: 0.2, r: 0.14 }).bloque(1.8, 0.56, 0.1, '#bfe3ee', { y: 1.8, z: 0.82, r: 0.05 }).bloque(2.4, 0.24, 0.16, MARCO, { y: 0.62, z: 1.1, r: 0.05 });
  for (const s of [-1, 1]) { m.cil(0.42, 0.42, 0.34, '#23262e', { x: s * 0.95, y: 0.42, z: 0.6, rz: PI / 2, n: 22 }).cil(0.2, 0.2, 0.38, MARCO, { x: s * 0.95, y: 0.42, z: 0.6, rz: PI / 2, n: 16 }); v.esfera(0.16, '#fff0b8', { x: s * 0.78, y: 1.02, z: 1.1, n: 14 }); }
  v.bloque(0.5, 0.2, 0.3, '#ffb03a', { y: 2.26, z: 0.2, r: 0.06 });
}
/** (854) La casa de las postales por fecha y del libro de firmas, si en este mapa no es la cabaña de troncos (piezas-sellos.js). @type {((m: any, v: any) => void) | null} */
export const REFUGIO = null;
