// La hoguera, los troncos y la leña de la fogata del viernes. Un mapa con lo suyo pone su `fogata-piezas.js`; el cuento y quién lo oye, en fogata.js.
import * as T from 'three';
import { suelo } from './camina.js';
import { halos } from './camino.js';
import { arma, enCapa } from './enseres.js';
import { fuego } from './enseres-ano.js';
import { U } from './materiales.js';
import { Modelo, semilla } from './util.js';

const { sin, cos, PI } = Math, FINAL = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
/** Las chispitas que suben del fuego y se apagan. */
export function pavesas(n = 26) {
  const g = new T.BufferGeometry(), az = semilla(31), k = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) k[i] = az();
  g.setAttribute('position', new T.BufferAttribute(k, 3));
  const m = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U },
    vertexShader: 'uniform float uTiempo; varying float vA; void main(){ float u = fract(uTiempo*(.16 + .12*position.y) + position.x), s = position.z*6.283; vA = smoothstep(0., .08, u)*pow(1. - u, 1.3)*(.7 + .3*sin(uTiempo*11. + s*9.)); vec4 e = modelViewMatrix*vec4((.12 + .75*u)*sin(s + uTiempo*.9 + u*4.), .7 + 3.6*u, (.12 + .5*u)*cos(s*2.3 + uTiempo*.7), 1.); gl_Position = projectionMatrix*e; gl_PointSize = projectionMatrix[1][1]*(28. + 26.*position.y)/-e.z; }',
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord - .5)*2.; gl_FragColor = vec4(mix(vec3(1.,.42,.1), vec3(1.,.86,.45), max(0., 1. - r*1.6)), max(0., 1. - r)*vA); ${FINAL} }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 21;
  return m;
}
/** La hoguera: tierra quemada, su rueda de piedras, la leña en pirámide y las brasas. */
export function hoguera() {
  const m = new Modelo('fogata'), v = new Modelo(), az = semilla(12);
  m.torno([[0, 0.05], [1.05, 0.05], [1.5, 0.01]], '#4a3a30', { n: 30 });
  for (let i = 0; i < 13; i++) { const a = (i / 13) * 2 * PI, r = 0.2 + az() * 0.07; m.pon(new T.DodecahedronGeometry(1, 1), ['#8b8f98', '#a3a6ad', '#777c87'][i % 3], { x: sin(a) * 1.16, y: r * 0.62, z: cos(a) * 1.16, sx: r * 1.15, sy: r * 0.85, sz: r, ry: a + az() }); }
  for (let i = 0; i < 7; i++) {
    const a = i * 0.898 + 0.3, r = 0.66, alto = 1.02 + az() * 0.22;
    m.tubo([[sin(a) * r, 0.06, cos(a) * r], [sin(a) * 0.05 - sin(a) * 0.1, alto, cos(a) * 0.05 - cos(a) * 0.1]], 0.105, i % 2 ? '#6b4022' : '#7f5130', { n: 9, tramos: 2 });
    m.tubo([[sin(a) * 0.3, 0.62, cos(a) * 0.3], [sin(a) * -0.05, alto + 0.012, cos(a) * -0.05]], 0.11, '#2b1d16', { n: 9, tramos: 2 });
  }
  for (let i = 0; i < 15; i++) v.pon(new T.DodecahedronGeometry(0.1 + (i % 3) * 0.035, 0), i % 2 ? '#ff7a2c' : '#ffc04a', { x: sin(i * 2.4) * 0.13 * i ** 0.6, y: 0.14, z: cos(i * 2.4) * 0.13 * i ** 0.6 });
  const G = arma(m, v);
  G.add(fuego(0, 0.2, 0, 1.45), halos([[0, 1.75, 0.4, 3.3]], '#ff8a3a', 0.6), pavesas());
  return enCapa(G);
}
/** Los troncos para sentarse: uno a cada lado y el de la abuela, atrás. */
export function troncos(donde) {
  const m = new Modelo();
  for (const [x, z, ry, largo, r] of donde) m.en({ x, z, y: suelo(x, z) + r * 0.82, ry }, () => {
    m.cil(r, r * 0.94, largo, '#7a4e2c', { rz: PI / 2, n: 18 });
    for (const k of [-1, 1]) m.cil(r * 0.9, r * 0.9, 0.03, '#e0b57a', { x: k * largo * 0.5, rz: PI / 2, n: 18 }).cil(r * 0.55, r * 0.55, 0.034, '#c9985c', { x: k * largo * 0.5, rz: PI / 2, n: 16 }).cil(r * 0.28, r * 0.28, 0.038, '#e0b57a', { x: k * largo * 0.5, rz: PI / 2, n: 12 });
    for (const [a, b] of [[-0.28, 0.9], [0.1, 0.4], [0.33, 1.2]]) m.tubo([[a * largo - 0.2, sin(b) * r * 0.99, cos(b) * r * 0.99], [a * largo + 0.2, sin(b + 0.07) * r * 0.99, cos(b + 0.07) * r * 0.99]], 0.018, '#5b3719', { n: 5, tramos: 2 });
  });
  return arma(m);
}
/** La leña que falta por echar, bien apilada. */
export function lena() {
  const m = new Modelo();
  [[-0.44, 0.2], [0, 0.2], [0.44, 0.2], [-0.22, 0.57], [0.22, 0.57], [0, 0.94]].forEach(([x, y], i) => {
    const r = 0.2 + (i % 3) * 0.012, l = 1.25 + (i % 2) * 0.16;
    m.cil(r, r, l, ['#7a4e2c', '#8a5a34', '#6b4022'][i % 3], { x, y, z: (i % 2) * 0.05, rx: PI / 2, n: 14 });
    for (const [k, c] of [[0.9, '#e6bd84'], [0.56, '#cf9d62'], [0.26, '#e6bd84']]) m.cil(r * k, r * k, 0.02 + (1 - k) * 0.02, c, { x, y, z: (i % 2) * 0.05 + l / 2, rx: PI / 2, n: 14 });
  });
  return arma(m);
}
