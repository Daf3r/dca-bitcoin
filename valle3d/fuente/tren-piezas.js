// (876) Lo que comparten los trenes de los tres mapas: la rueda de radios, las bielas, la caja de un vagón con sus ventanas de verdad y quien va asomado. Cada mapa arma el suyo con
// esto en `tren-vestido.js`. Medidas en metros, hacia adelante en +x, con el riel en y = 0; lo que rueda va en su propia pieza (tren.js la gira a la par de lo que avanza).
import * as T from 'three';
import { estatuaLigera } from './osos.js';
import { Modelo } from './util.js';

const { PI, cos, sin } = Math;
export const HOLLIN = '#262a33', ACERO = '#59616c', LATON = '#b98d42', LATON_V = '#8a6a34';
/** Donde pisa la rueda, y por dónde andan las bielas. */
export const TROCHA = 0.56;

/** Las dos ruedas de un eje, de una pieza: llanta con pestaña, radios que se afinan, cubo y, si mueve bielas, contrapeso y muñón. */
export function eje(r, { n = 8, llanta = ACERO, rayo = '#b8442e', cubo = LATON, an = 0.1, brazo = 0, cortes = 20 } = {}) {
  const m = new Modelo();
  m.cil(0.05, 0.05, TROCHA * 2, HOLLIN, { rx: PI / 2, n: 6, de: 'metal' });
  for (const l of [-1, 1]) m.en({ z: TROCHA * l }, () => {
    m.torno([[r * 0.84, -an / 2], [r, -an / 2], [r, an / 2], [r * 0.84, an / 2], [r * 0.84, -an / 2]], llanta, { rx: PI / 2, n: cortes, de: 'metal' });
    m.torno([[r * 0.8, -an * 0.36], [r * 0.87, -an * 0.36], [r * 0.87, an * 0.36], [r * 0.8, an * 0.36]], rayo, { rx: PI / 2, n: cortes, de: 'pintura' });
    for (let k = 0; k < n; k++) { const a = (k / n) * PI * 2 + 0.2; m.caja(r * 0.72, 0.034 + r * 0.05, an * 0.4, rayo, { x: cos(a) * r * 0.48, y: sin(a) * r * 0.48, rz: a, de: 'pintura' }); }
    m.cil(r * 0.17, r * 0.2, an * 1.5, cubo, { rx: PI / 2, n: 9, de: 'metal' });
    if (!brazo) return;
    // El contrapeso, del lado contrario al muñón de la biela.
    const a0 = l > 0 ? PI : PI / 2, f = new T.Shape();
    f.absarc(0, 0, r * 0.82, a0 - 0.62, a0 + 0.62, false); f.lineTo(cos(a0 + 0.5) * r * 0.5, sin(a0 + 0.5) * r * 0.5); f.lineTo(cos(a0 - 0.5) * r * 0.5, sin(a0 - 0.5) * r * 0.5);
    m.placa(f, an * 0.6, rayo, { z: -an * 0.3, curva: 5, de: 'pintura' });
    m.cil(0.045, 0.045, 0.24, ACERO, { x: -cos(a0) * brazo, y: -sin(a0) * brazo, z: 0.09 * l, rx: PI / 2, n: 7, de: 'metal' });
  });
  return m;
}
/** Una biela de `l` metros, del muñón (en 0, 0) hacia `+x`: con sus dos ojos y su canal. */
export function biela(l, z, c = '#8d96a1', g = 0.05) {
  const m = new Modelo();
  m.caja(l, 0.075, g, c, { x: l / 2, z, de: 'metal' }).caja(l - 0.2, 0.026, g + 0.012, ACERO, { x: l / 2, z, de: 'metal' });
  for (const x of [0, l]) m.cil(0.085, 0.085, g + 0.03, LATON, { x, z, rx: PI / 2, n: 9, de: 'metal' });
  return m;
}
/** El émbolo que entra y sale del cilindro, con su cruceta. */
export function embolo(l, z) {
  const m = new Modelo();
  return m.cil(0.028, 0.028, l, '#aeb6bf', { x: l / 2, z, rz: PI / 2, n: 6, de: 'metal' }).bloque(0.16, 0.15, 0.1, ACERO, { z, r: 0.02, de: 'metal' });
}
/** Remaches: cabecitas de ocho caras. `l`, dónde: [x, y, z, hacia dónde salen]. */
const CLAVO = new T.OctahedronGeometry(1, 0);
export function remaches(m, l, r = 0.024, c = LATON_V) { m.pegado(() => { for (const [x, y, z] of l) m.pon(CLAVO, c, { x, y, z, s: r, de: 'metal' }); }); return m; }
/** Una fila de remaches entre dos puntos. */
export const fila = ([a, b, c], [d, e, f], n) => Array.from({ length: n }, (_, i) => { const k = n > 1 ? i / (n - 1) : 0; return [a + (d - a) * k, b + (e - b) * k, c + (f - c) * k]; });
/** El enganche con su gancho, y los dos topes. */
export function engancha(m, x, l, { y = 0.6, tope = LATON, fierro = HOLLIN } = {}) {
  m.caja(0.34, 0.09, 0.12, fierro, { x: x + 0.13 * l, y, de: 'metal' }).pon(new T.TorusGeometry(0.075, 0.026, 5, 9), ACERO, { x: x + 0.3 * l, y, rx: PI / 2, de: 'metal' });
  for (const z of [-0.42, 0.42]) m.cil(0.05, 0.05, 0.16, fierro, { x: x + 0.05 * l, y, z, rz: PI / 2, n: 7, de: 'metal' }).cil(0.105, 0.105, 0.035, tope, { x: x + 0.14 * l, y, z, rz: PI / 2, n: 10, de: 'metal' });
}
/** Dónde va la puerta: lo de siempre (forasteros.js la abre y la cierra). */
export const PUERTA = 1.28, HP = PUERTA / 2;
/**
 * Lo de adentro de un vagón de `L` por `W`: el piso, el cielo raso y la pared del fondo, que de noche es la luz de adentro (`v`); delante, a contraluz, los parteluces de las ventanas del otro
 * lado, el respaldo y la red de los bultos. `y`: [piso, antepecho, dintel, techo]. `abierto`: el fondo del hueco de la puerta, que nadie lo atraviese (forasteros.js).
 */
export function adentro(m, v, { L, W, y: [y0, y1, y2, y3], dentro = '#5a3726', piso = '#4a3024', cielo = '#7a5a3c', asiento = '#7c2f33', bultos = ['#8a5a34', '#5b6d4a'], abierto = false, fondo = -0.42 }) {
  const x1 = L / 2;
  m.caja(L - 0.04, 0.06, W - 0.04, piso, { y: y0 + 0.02, de: 'madera' }).caja(L - 0.04, 0.05, W - 0.04, cielo, { y: y3 - 0.03, de: 'madera' });
  const pone = (a, b, z) => {
    const n = Math.max(1, Math.round((b - a) / 0.62)), w = (b - a) / n, x = (a + b) / 2;
    v.caja(b - a, y2 - y1 + 0.24, 0.02, dentro, { x, y: (y1 + y2) / 2, z });
    m.pegado(() => {
      for (let i = 0; i <= n; i++) m.caja(0.09, y2 - y1 + 0.24, 0.03, piso, { x: a + i * w, y: (y1 + y2) / 2, z: z + 0.02, de: 'madera' });
      m.caja(b - a, 0.24, 0.07, asiento, { x, y: y1 - 0.02, z: z + 0.09, de: 'tela' }).caja(b - a, 0.025, 0.2, piso, { x, y: y2 - 0.05, z: z + 0.1, de: 'madera' });
      for (let i = 0; i < n; i += 2) m.bloque(0.26, 0.12, 0.16, bultos[(i / 2) % 2], { x: a + (i + 0.5) * w, y: y2 + 0.025, z: z + 0.1, r: 0.02, de: 'cuero' });
    });
    for (let i = 0; i < n; i++) if (i % 2) v.esfera(0.05, '#fff6d8', { x: a + (i + 0.5) * w, y: y2 - 0.1, z: z + 0.2, n: 7, m: 4 });
  };
  if (abierto) { m.caja(PUERTA, y3 - y0, 0.03, dentro, { y: (y0 + y3) / 2, z: -0.5 }); pone(-x1 + 0.08, -HP, fondo); pone(HP, x1 - 0.08, fondo); } else pone(-x1 + 0.08, x1 - 0.08, fondo);
}
/**
 * La caja de un vagón, hueca: antepecho, postes y friso con los vanos abiertos, y lo de adentro. `vanos`: el centro de cada ventana; `av`, su ancho. `pared(m, x, y, w, h, z, l)` cubre cada
 * tramo ciego: tablas, lámina… `abierto`: sin la puerta de este lado.
 */
export function caja(m, v, op) {
  const { L, W, y: [y0, y1, y2, y3], vanos, av, pared, marco, puerta = true, abierto = false } = op, e = 0.07, hz = W / 2 - e / 2, x1 = L / 2;
  adentro(m, v, op);
  for (const s of [-1, 1]) pared(m, s * (x1 - e / 2), y0, e, y3 - y0, 0, 0, W);
  for (const l of [-1, 1]) {
    const huecos = [...vanos].sort((a, b) => a - b), z = hz * l;
    for (const [a, b] of puerta ? [[-x1, -HP], [HP, x1]] : [[-x1, x1]]) {
      pared(m, (a + b) / 2, y0, b - a, y1 - y0, z, l);
      pared(m, (a + b) / 2, y2, b - a, y3 - y2, z, l);
      let x = a;
      for (const c of [...huecos.filter((q) => q > a && q < b), Infinity]) { const h = Math.min(b, c - av / 2); if (h - x > 0.02) pared(m, (x + h) / 2, y1, h - x, y2 - y1, z, l); x = c + av / 2; if (x > b) break; }
    }
    for (const c of huecos) marco?.(m, v, c, l, z);
    if (puerta && !(abierto && l > 0)) pared(m, 0, y0, PUERTA, y3 - y0, z - 0.03 * l, l);
  }
}
/** Quien va adentro, quieto y con pocos puntos: de aquí solo se ve de los hombros para arriba. `tono`: el de su bufanda. */
export const pasajero = (tono, cuanto = 0.34) => estatuaLigera('chiquitin', cuanto, ['bufanda', ...tono]);
/** Un toldo o un techo curvo de `L` por `W`, combado `h`, por franjas (`tono(i)`), que empieza en `y`. */
export function boveda(m, { L, W, y, h, n, tono, cortes = 7, x = 0, grueso = 0.05, de }) {
  const r = (h * h + (W / 2) ** 2) / (2 * h), a = Math.asin(W / 2 / r), f = new T.Shape();
  for (let i = 0; i <= cortes; i++) { const q = -a + (2 * a * i) / cortes; f[i ? 'lineTo' : 'moveTo'](sin(q) * r, cos(q) * r - r + h); }
  for (let i = cortes; i >= 0; i--) { const q = -a + (2 * a * i) / cortes; f.lineTo(sin(q) * (r - grueso), cos(q) * (r - grueso) - r + h); }
  for (let i = 0; i < n; i++) m.placa(f, L / n + 0.002, tono(i), { x: x - L / 2 + (i * L) / n, y, ry: PI / 2, de });
}
/** Un techo con los cantos redondos, por anillos: `perfil`, [lo que se mete, alto] de la orilla a lo más alto. `tono(i, k)`: por gajo y por anillo; si no da ninguno, ahí queda abierto. */
export function cubierta(m, { L, W, perfil, n = 28, canto = 0.4, tono, y = 0, x = 0, de }) {
  const P = [], C = [], c = new T.Color(), pt = (a, [q, h]) => { const u = cos(a), w = sin(a), f = (s) => Math.sign(s) * Math.abs(s) ** canto; return [x + f(u) * (L / 2 - q), y + h, f(w) * (W / 2 - q)]; };
  for (let k = 0; k < perfil.length - 1; k++) for (let i = 0; i < n; i++) {
    const q = tono(i, k); if (!q) continue;
    const a = (i / n) * PI * 2, b = ((i + 1) / n) * PI * 2, A = pt(a, perfil[k]), B = pt(b, perfil[k]), D = pt(a, perfil[k + 1]), E = pt(b, perfil[k + 1]);
    P.push(...A, ...D, ...B, ...B, ...D, ...E); c.set(q); for (let j = 0; j < 6; j++) C.push(c.r, c.g, c.b);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
  // Las normales de los que comparten sitio, juntas: que no se vean los gajos.
  const N = g.attributes.normal, M = new Map(), k3 = (i) => [0, 1, 2].map((j) => Math.round(P[i * 3 + j] * 500)).join();
  for (let i = 0; i < N.count; i++) { const q = M.get(k3(i)) ?? M.set(k3(i), [0, 0, 0]).get(k3(i)); q[0] += N.getX(i); q[1] += N.getY(i); q[2] += N.getZ(i); }
  for (let i = 0; i < N.count; i++) { const q = M.get(k3(i)), l = Math.hypot(...q) || 1; N.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); }
  return m.pon(g, new Float32Array(C), { de });
}
