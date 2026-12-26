// (659) Las paredes, el piso y los pedestales de la cueva (cueva.js), aparte para que cada mapa los labre a su modo: aquí, roca viva.
import * as T from 'three';
import { roca } from './camino.js';
import { fbm, mezcla, paso, ruido } from './util.js';

const { sin, cos, PI, hypot, abs, max, floor } = Math;
const TONOS = ['#5a668c', '#626f96', '#525c82', '#6b7197', '#4c5679'], VETA = '#7d7fa8';
/** Triángulos sueltos, cada cara de un color. */
const plana = (g) => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); return n; };
const cono = (r, h) => plana(new T.ConeGeometry(r, h, 6, 3).translate(0, h / 2, 0));
/** Cuánto sube del piso cada pedestal. */
export const ALZA = 0;
/** Cuánto se mete o se sale la pared en ese punto de la vuelta (de 0 a 24). */
export const bulto = (i, z) => 1 - paso(0, 1.6, z) * (fbm(i * 0.42 + 3, z * 0.33 + 8, 3) - 0.5) * 0.52;
/** Lo irregular de la orilla de la poza. */
export const honda = (x, z) => (ruido(x * 0.8 + 3, z * 0.8) - 0.5) * 0.3;
export function pisoDe(x, z, { ANCHA, alCamino, enPoza }) {
  const r = abs(x) / ANCHA(z), y = (fbm(x * 0.5 + 9, z * 0.5) - 0.42) * 0.7 * paso(0.9, 2.6, alCamino(x, z)) + paso(0.6, 1.05, r) * 1.5;
  return mezcla(-0.95, y, paso(0.7, 1.1, enPoza(x, z)));
}
/**
 * La bóveda, el piso, y las estalactitas y piedras. `tonos`: los de la roca. `pared(columna, fila, az)`: el color de cada pedazo de pared, si no lleva las vetas de siempre.
 * Devuelve dónde quedó cada punto de la bóveda.
 */
export function labra(m, { az, ANCHA, ALTA, techo, suelo, enPoza, alCamino, NACEN, angosta }, { tonos = TONOS, pared = null } = {}) {
  const boveda = new T.PlaneGeometry(1, 1, 24, 30), p = boveda.attributes.position;
  for (let j = 0; j <= 30; j++) for (let i = 0; i <= 24; i++) {
    const z = -1.2 + (j / 30) ** 1.15 * 28, a = -0.12 + (i / 24) * (PI + 0.24), g = bulto(i, z) - paso(0, 1.6, z) * (az() - 0.5) * 0.05, h = ALTA(z) * g;
    p.setXYZ(j * 25 + i, -cos(a) * ANCHA(z) * g, max(-1, sin(a) * h * (0.86 + 0.14 * abs(sin(a)))), z);
  }
  // Se mira por dentro.
  const ix = boveda.index.array;
  for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; }
  const porCara = (f) => { let c = ''; return (x, y, z, i) => { if (i % 3 === 0) c = f(x, y, z, i); return c; }; };
  let vuelta = false;
  const deRoca = pared ? porCara((_x, _y, _z, i) => { const q = vuelta ? 719 - floor(i / 6) : floor(i / 6); return pared(q % 24, floor(q / 24), az); }) : porCara((_x, y, z) => { const q = y * 0.62 + sin(z * 0.35) * 0.8 + az() * 0.5; return q - floor(q / 2.6) * 2.6 < 0.42 ? VETA : TONOS[(az() * 5) | 0]; });
  let vb = plana(boveda);
  // Que miren hacia adentro.
  { const q = vb.attributes.position, n = vb.attributes.normal; const k = 3 * 24 * 12 * 2 + 36; if (n.getX(k) * -q.getX(k) + n.getY(k) * (3 - q.getY(k)) < 0) { boveda.index.array.reverse(); vuelta = true; vb = plana(boveda); } }
  m.pon(vb, deRoca);
  const piso = new T.PlaneGeometry(20, 28, 34, 46).rotateX(-PI / 2).translate(0, 0, 13), f = piso.attributes.position;
  for (let i = 0; i < f.count; i++) f.setY(i, suelo(f.getX(i), f.getZ(i)));
  m.pon(plana(piso), porCara((x, _y, z) => (enPoza(x, z) < 1 ? '#3b4a68' : alCamino(x, z) < 1.1 ? ['#8b8aa6', '#8482a0'][(az() * 2) | 0] : ['#626b8d', '#5b6486', '#697293'][(az() * 3) | 0])));
  // Estalactitas y estalagmitas, más largas hacia los lados.
  for (let i = 0; i < 34; i++) {
    const z = 2 + az() * 15, x = (az() * 2 - 1) * ANCHA(z) * 0.86, h = 0.7 + az() * (0.7 + 1.5 * abs(x / ANCHA(z))), r = 0.16 + h * 0.13;
    if (NACEN.some(([a, y, b, , c]) => (c || y > 2) && hypot(a - x, (b - z) * (c ? 1 : 0.6)) < 1.7)) continue; // que ninguna quede delante de un cristal
    m.pon(cono(r, h), tonos[(az() * tonos.length) | 0], { x, y: techo(x, z) + 0.4, z, rx: PI, ry: az() * 6 });
  }
  for (const [x, z, h] of [[-7.4, 9.0, 1.7], [-7.0, 9.8, 1.1], [7.6, 6.2, 1.6], [7.9, 8.4, 2.1], [-5.6, 5.3, 1.0], [6.0, 2.9, 1.0], [-7.6, 13.4, 1.9], [7.9, 13.2, 1.7], [3.3, 1.6, 0.7]]) m.pon(cono(0.2 + h * 0.17, h), tonos[(az() * tonos.length) | 0], { x: x * angosta, y: suelo(x * angosta, z) - 0.12, z, ry: x });
  for (const [x, z, s] of [[2.75, 0.7, 0.85], [-6.2, 9.4, 0.75], [7.3, 11.9, 0.8], [6.9, 5.3, 0.7], [-3.4, 5.2, 0.4], [-3.1, 9.2, 0.34], [0.2, 5.0, 0.34], [0.35, 11.6, 0.4], [-5.4, 13, 0.6], [5.6, 13.6, 0.62], [1.5, 13.6, 0.36]]) m.pon(roca((s * 100) | 0), tonos[(az() * tonos.length) | 0], { x: x * angosta, y: suelo(x * angosta, z) + s * 0.2, z, sx: s * 1.2, sy: s * 0.85, sz: s, ry: x * 3 });
  return (columna, fila) => [p.getX(fila * 25 + columna), p.getY(fila * 25 + columna), p.getZ(fila * 25 + columna)];
}
/** Las lajas del camino y la redonda del final. */
export function camina(m, { az, ANDA }, va, losas = ['#a9a5bb', '#9b98b2', '#b3adc0']) {
  for (let d = 0.2; d < va.dura; d += 0.52) {
    const [x, z, g] = va.en(d);
    m.pon(plana(new T.CylinderGeometry(0.52 + az() * 0.1, 0.6, 0.12, 7)), losas[(az() * losas.length) | 0], { x: x + (az() - 0.5) * 0.16, y: 0.0, z, ry: g + az() * 6, sx: 1.25, sy: 1, sz: 0.82 });
  }
  m.pon(plana(new T.CylinderGeometry(1.15, 1.3, 0.14, 9)), '#aba6bd', { x: ANDA.at(-1)[0], y: 0.0, z: ANDA.at(-1)[1] + 0.1, ry: 0.3 });
}
/** Donde nace un cristal. */
export function cimiento(m, q, s, tonos = TONOS) {
  const [x, y, z, , cuelga] = q, l = Math.sign(x);
  m.pon(roca(3), tonos[1], { x, y: y + (cuelga ? 0.3 : -0.32) * s, z, sx: (cuelga ? 1.5 : 1.25) * s, sy: 0.75 * s, sz: (cuelga ? 1.4 : 1.15) * s, ry: x });
  // La repisa sale de la pared: una ménsula que se angosta hacia abajo y hacia la roca.
  if (!cuelga && y > 2) m.pon(cono(1.25 * s, 1.9 * s), tonos[0], { x: x + 0.12 * l, y: y - 0.2 * s, z: z - 0.1, rx: PI - 0.12, rz: 0.42 * l }).pon(roca(7), tonos[4], { x: x + 1.05 * l * s, y: y - 0.75 * s, z: z - 0.5, sx: 1.1 * s, sy: 0.95 * s, sz: 1.2 * s });
}
