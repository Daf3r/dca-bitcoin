// (659) El muelle de la laguna, su escalera de bañistas, el puentecito del arroyo y el farol. Aparte de laguna.js para que cada mapa los haga de lo suyo: aquí, de tablas.
// (860) Tablas con su veta, sus clavos y el canto gastado; pilotes con lama donde llega el agua, y mecate amarrado de verdad.
import * as T from 'three';
import { GUIJAS } from './guijas.js';
import { ESCALERA, MUELLE, PUENTE } from './laguna-plano.js';
import { RUIDO } from './materiales.js';
import { AGUA } from './terreno.js';
import { mezcla } from './util.js';

/** Lo que lleva de más la barca: aquí, nada. */
export const gala = (_m) => {};
/** La veta corre a lo largo de cada pieza: `hueso` dice hacia dónde (0, sin veta; 1, a lo hondo; 2, a lo ancho; 3, de pie). Cerca del agua la madera se oscurece y cría lama. */
export const PIEL = {
  cabezaV: 'attribute float hueso; varying float vVeta; varying vec3 vPieza;', vertice: 'vVeta = hueso; vPieza = position;',
  cabeza: `varying float vVeta; varying vec3 vPieza;\n${RUIDO}\n${GUIJAS}`,
  color: /* glsl */ `
      if (vVeta > .5) {
        vec3 q = vPieza; bool tapa = abs(nm.y) > .6;
        vec2 u = vVeta < 1.5 ? vec2(tapa ? q.x : q.y, q.z) : vVeta < 2.5 ? vec2(tapa ? q.z : q.y, q.x) : vec2(q.x + q.z, q.y);
        float tabla = vVeta < 1.5 ? floor((q.x - 37.4 + .25)*2.) : floor(q.y*3.), nudo = ruido(vec2(u.x*5. + tabla*3.7, u.y*1.3 + tabla*9.));
        float ve = ruido(vec2(u.x*30. + nudo*4., u.y*1.1 + tabla*5.)), hil = ruido(vec2(u.x*75. + nudo*7., u.y*2.3));
        diffuseColor.rgb *= (.72 + .46*ve)*(.88 + .22*hil)*(1. - .34*smoothstep(.79, .90, nudo));
        float moja = smoothstep(${(AGUA + 0.5).toFixed(2)}, ${(AGUA + 0.12).toFixed(2)}, q.y + (ruido(q.xz*6. + q.y*3.) - .5)*.18);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.055,.085,.035), moja*.82);
      }`,
};
const TABLA = ['#c0915f', '#ad7c4c', '#cba171', '#b78a5c', '#a37a55'], VIGA = '#7a5032', PILOTE = ['#6b4529', '#9a6c43'], MECATE = '#dcc79a', HIERRO = '#27333c';
/** Un mecate con varias vueltas alrededor de un pilote. */
const vueltas = (m, x, y, z, r, n = 3) => { m.hueso = 0; m.raso = true; for (let i = 0; i < n; i++) m.tubo(Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * 6.283; return [x + Math.cos(a) * r, y + i * 0.075 + 0.02 * Math.sin(a), z + Math.sin(a) * r]; }), 0.04, i % 2 ? MECATE : '#cbb283', { cerrado: true, tramos: 18, n: 5 }); m.raso = false; };
/** (876) La cabeza de un clavo: una moneda pegada a la tabla. Son ciento y pico; con cuerpo y sombra pesaban como el muelle entero. */
const CLAVO = new T.CircleGeometry(0.017, 6).rotateX(-Math.PI / 2), clavo = (m, x, y, z, rz = 0) => m.pon(CLAVO, '#3a3230', { x, y: y + 0.006, z, rz, sinSombra: true });
/** Un pilote: cabeza achaflanada, un par de aros y el pie en el agua. */
function pilote(m, x, y, z, alto, r = 0.17, fondo = 3) {
  m.hueso = 3;
  m.torno([[0, 0], [r * 0.7, 0], [r, -0.09], [r * 1.02, -0.4], [r * 0.95, -alto], [r * 1.05, -alto - fondo]], PILOTE, { x, y: y + alto, z, n: 11 });
  m.hueso = 0;
}
/** `m`: lo quieto. `v`: el vidrio del farol. */
export function obraDelMuelle(m, v, az) {
  const { y } = MUELLE, zc = 95.4, x0 = 37.4, x1 = 47.6;
  // Tablas sueltas sobre dos largueros, con sus pilotes hincados en el fondo.
  for (let i = 0; i * 0.5 < x1 - x0; i++) {
    const largo = 2.3 + az() * 0.2, z = zc + (az() - 0.5) * 0.12, ry = (az() - 0.5) * 0.03, x = x0 + i * 0.5, alza = (az() - 0.5) * 0.012;
    m.hueso = 1; m.fino = true;
    m.bloque(0.445, 0.12, largo, TABLA[Math.floor(az() * 5)], { x, y: y - 0.06 + alza, z, ry, rz: (az() - 0.5) * 0.02, r: 0.028 });
    m.fino = false; m.hueso = 0;
    for (const l of [-1, 1]) for (const k of [-0.11, 0.11]) clavo(m, x + k, y + alza + 0.004, zc + 0.85 * l);
  }
  for (const l of [-1, 1]) {
    m.hueso = 2;
    m.bloque(x1 - x0, 0.22, 0.17, VIGA, { x: (x0 + x1) / 2 - 0.2, y: y - 0.23, z: zc + 0.85 * l, r: 0.03 });
    for (let i = 0; i < 4; i++) {
      const alto = i === 0 ? 1.05 : 0.42, x = x0 + 0.2 + i * 2.9, z = zc + 1.16 * l;
      pilote(m, x, y, z, alto, 0.17, 2.6);
      if (i === 0 || (i + l) % 2) vueltas(m, x, y + alto - (i ? 0.34 : 0.42), z, 0.185, i ? 2 : 3);
      // El travesaño que une cada par, por debajo.
      m.hueso = 1;
      if (l > 0) m.bloque(0.13, 0.16, 2.3, VIGA, { x: x + 0.14, y: y - 0.42, z: zc, r: 0.02 });
    }
  }
  m.hueso = 0;
  m.tubo([[x0 + 0.2, y + 0.75, zc - 1.16], [x0 + 1.0, y + 0.38, zc - 1.19], [x0 + 1.9, y + 0.24, zc - 1.2], [x0 + 3.1, y + 0.34, zc - 1.16]], 0.045, MECATE, { n: 6, tramos: 18 });
  // La escalera de los bañistas: baja al agua por el lado del prado.
  for (const l of [-1, 1]) m.tubo([[ESCALERA + 0.34 * l, y - 1.7, zc + 1.3], [ESCALERA + 0.34 * l, y + 0.5, zc + 1.3], [ESCALERA + 0.34 * l, y + 0.74, zc + 1.16], [ESCALERA + 0.34 * l, y + 0.72, zc + 0.96], [ESCALERA + 0.34 * l, y, zc + 0.9]], 0.055, '#e8e2d2', { n: 8, tramos: 20 });
  m.hueso = 2;
  for (let i = 0; i < 4; i++) m.cil(0.05, 0.05, 0.68, '#c98f56', { x: ESCALERA, y: y - 0.2 - i * 0.4, z: zc + 1.3, rz: Math.PI / 2, n: 8 });
  // El puentecito del arroyo: dos vigas en arco, sus tablas y un pasamanos a cada lado.
  const { x0: p0, x1: p1, z: pz, ancho: pa2, y: py } = PUENTE, arco = (alza, n = 9) => Array.from({ length: n }, (_, i) => { const q = mezcla(p0, p1, i / (n - 1)); return [q, py(q) + alza]; });
  for (let i = 0, n = 13; i < n; i++) {
    const q = mezcla(p0 + 0.2, p1 - 0.2, i / (n - 1)), giro = Math.atan2(py(q + 0.1) - py(q - 0.1), 0.2);
    m.hueso = 1; m.fino = true;
    m.bloque(0.445, 0.11, pa2 + az() * 0.14, TABLA[(i * 3) % 5], { x: q, y: py(q) - 0.055, z: pz + (az() - 0.5) * 0.06, rz: giro, r: 0.028 });
    m.fino = false; m.hueso = 0;
    for (const l of [-1, 1]) clavo(m, q, py(q) + 0.004, pz + l * 0.72, giro);
  }
  for (const l of [-1, 1]) {
    const zl = pz + l * (pa2 / 2 - 0.12);
    m.hueso = 2;
    m.tubo(arco(-0.24).map(([a, b]) => [a, b, zl]), 0.13, VIGA, { n: 7, tramos: 14 }).tubo(arco(0.86).map(([a, b]) => [a, b, zl]), 0.07, '#a5764a', { n: 7, tramos: 14 }).tubo(arco(0.46).map(([a, b]) => [a, b, zl]), 0.04, '#96683f', { n: 5, tramos: 14 });
    for (let i = 0; i < 5; i++) {
      const q = mezcla(p0 + 0.25, p1 - 0.25, i / 4), fin = i === 0 || i === 4;
      if (fin) { pilote(m, q, py(q), zl, 1.05, 0.135, 0.3); vueltas(m, q, py(q) + 0.72, zl, 0.15, 2); }
      else { m.hueso = 3; m.cil(0.06, 0.07, 0.95, '#a5764a', { x: q, y: py(q) + 0.4, z: zl, n: 8 }); }
    }
  }
  m.hueso = 0;
  // El farol del muelle: poste de hierro con su voluta, y la linterna de cuatro vidrios con sombrerete.
  const fx = x0 + 2.5, fz = zc - 1.16, px = x0 + 3.1;
  m.torno([[0, 0], [0.16, 0], [0.16, 0.1], [0.09, 0.2], [0.075, 0.4], [0.055, 2.5], [0.09, 2.54], [0.09, 2.62], [0, 2.68]], HIERRO, { x: px, y: y + 0.02, z: fz, n: 9 });
  m.tubo([[px, y + 2.5, fz], [px - 0.02, y + 2.98, fz], [px - 0.34, y + 3.1, fz], [fx, y + 2.98, fz]], 0.04, HIERRO, { n: 6, tramos: 14 }).tubo([[px, y + 2.2, fz], [px - 0.26, y + 2.42, fz], [px - 0.34, y + 2.74, fz], [px - 0.16, y + 2.72, fz]], 0.026, HIERRO, { n: 5, tramos: 12 });
  m.cil(0.3, 0.07, 0.2, HIERRO, { x: fx, y: y + 2.82, z: fz, n: 8 }).cil(0.31, 0.3, 0.035, '#3b4a55', { x: fx, y: y + 2.71, z: fz, n: 8 }).cil(0.17, 0.11, 0.07, HIERRO, { x: fx, y: y + 2.26, z: fz, n: 8 }).esfera(0.05, HIERRO, { x: fx, y: y + 2.96, z: fz, n: 7 });
  for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785; m.tubo([[fx + Math.cos(a) * 0.155, y + 2.28, fz + Math.sin(a) * 0.155], [fx + Math.cos(a) * 0.225, y + 2.7, fz + Math.sin(a) * 0.225]], 0.016, HIERRO, { n: 4, tramos: 1, tapas: false }); }
  v.cil(0.14, 0.2, 0.38, '#fff3d0', { x: fx, y: y + 2.49, z: fz, n: 8 });
}
