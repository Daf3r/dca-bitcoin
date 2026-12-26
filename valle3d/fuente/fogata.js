// La fogata del viernes (471): en el prado, junto al arranque del camino. La abuela cuenta algo, los oseznos asan bombones y el músico
// toca bajito. Todos oyen el mismo cuento (`CUENTO`): lo que ella hace en cada segundo lo contestan los demás.
import * as T from 'three';
import { suelo } from './camina.js';
import { arma, enCapa } from './enseres.js';
import { fuego } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { halos } from './camino.js';
import { U } from './materiales.js';
import { Modelo, paso, semilla } from './util.js';

const { sin, cos, PI, floor, max } = Math, FINAL = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
/** El centro de la fogata, en el prado. La cámara que la mira (montar.js: `VISTAS`). */
export const FOGATA = [-9, 105.2], MIRADOR = { p: [-10.5, 8.6, 129], o: [-10, 2.7, 101.5], fov: 33 };
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));

/** Las chispitas que suben del fuego y se apagan. */
function pavesas(n = 26) {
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
function hoguera() {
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
function troncos(donde) {
  const m = new Modelo();
  for (const [x, z, ry, largo, r] of donde) m.en({ x, z, y: suelo(x, z) + r * 0.82, ry }, () => {
    m.cil(r, r * 0.94, largo, '#7a4e2c', { rz: PI / 2, n: 18 });
    for (const k of [-1, 1]) m.cil(r * 0.9, r * 0.9, 0.03, '#e0b57a', { x: k * largo * 0.5, rz: PI / 2, n: 18 }).cil(r * 0.55, r * 0.55, 0.034, '#c9985c', { x: k * largo * 0.5, rz: PI / 2, n: 16 }).cil(r * 0.28, r * 0.28, 0.038, '#e0b57a', { x: k * largo * 0.5, rz: PI / 2, n: 12 });
    for (const [a, b] of [[-0.28, 0.9], [0.1, 0.4], [0.33, 1.2]]) m.tubo([[a * largo - 0.2, sin(b) * r * 0.99, cos(b) * r * 0.99], [a * largo + 0.2, sin(b + 0.07) * r * 0.99, cos(b + 0.07) * r * 0.99]], 0.018, '#5b3719', { n: 5, tramos: 2 });
  });
  return arma(m);
}
/** La leña que falta por echar, bien apilada. */
function lena() {
  const m = new Modelo();
  [[-0.44, 0.2], [0, 0.2], [0.44, 0.2], [-0.22, 0.57], [0.22, 0.57], [0, 0.94]].forEach(([x, y], i) => {
    const r = 0.2 + (i % 3) * 0.012, l = 1.25 + (i % 2) * 0.16;
    m.cil(r, r, l, ['#7a4e2c', '#8a5a34', '#6b4022'][i % 3], { x, y, z: (i % 2) * 0.05, rx: PI / 2, n: 14 });
    for (const [k, c] of [[0.9, '#e6bd84'], [0.56, '#cf9d62'], [0.26, '#e6bd84']]) m.cil(r * k, r * k, 0.02 + (1 - k) * 0.02, c, { x, y, z: (i % 2) * 0.05 + l / 2, rx: PI / 2, n: 14 });
  });
  return arma(m);
}
/** La varita con su bombón, en la patita: apunta al fuego. `punta`, la llamita de cuando se prende. */
const varita = (tono) => (lado) => {
  const m = new Modelo(), G = new T.Group();
  m.tubo([[0, -2, -12], [0, 1, 20], [-1.5 * lado, 6, 62]], 1.05, '#7d4d2a', { n: 7, tramos: 6 });
  m.en({ x: -1.5 * lado, y: 6.2, z: 66, rx: PI / 2 - 0.08 }, () => m.torno([[0, -5.6], [4.4, -5.4], [5.4, -4], [5.5, 4], [4.4, 5.4], [0, 5.6]], tono, { n: 18 }).torno([[5.45, -1.6], [5.62, 0], [5.45, 1.8]], '#c98a4a', { n: 18 }));
  const f = fuego(-1.5 * lado, 8, 66, 0.3);
  G.add(arma(m), f);
  enCapa(G).userData.llama = f;
  return G;
};

/** El cuento dura esto y tiene cuatro partes: empieza en voz baja, crece, da el susto y todos se ríen. */
const CUENTO = 26;
export function fogata({ pieza, lleva }) {
  const [X, Z] = FOGATA, a = (dx, dz) => [X + dx, Z + dz], en = ([x, z], ry, hace) => [x, z, ry, hace, { y: suelo(x, z) }];
  const intriga = (t) => entre(ciclo(t, CUENTO), 7.5, 9, 12.4, 12.9), susto = (t) => entre(ciclo(t, CUENTO), 12.6, 13, 14.2, 15.2), risa = (t) => entre(ciclo(t, CUENTO), 14.8, 15.8, 19.4, 20.6);
  /** Quien oye: se arrima en lo misterioso, se echa atrás con el susto y se ríe. */
  const oye = (f, manos = [V.junta, V.junta], mas = 0) => (t) => {
    const i = intriga(t), s = susto(t), r = risa(t), u = ciclo(t, CUENTO);
    return {
      propio: true, cielo: 0.5 * s, baja: 0.35 * i, gira: mas * (1 - s) + 0.12 * sin(t * 0.4 + f), mece: 0.28 * sin(t * 0.9 + f) * (1 - i) + r * 0.9 * sin(t * 6.4 + f),
      manos: manos.map((m) => ({ capas: [[m, 1], [V.boca, m === V.junta ? s : 0]] })), brinca: u > 12.7 + f * 0.05 && u < 13.3 + f * 0.05 ? (u - 12.7 - f * 0.05) / 0.6 : 0,
    };
  };
  const cuenta = (t) => {
    const u = ciclo(t, CUENTO), i = intriga(t), s = susto(t), r = risa(t), habla = entre(u, 0.4, 1.2, 6.8, 7.6) + entre(u, 20.8, 21.6, 24.8, 25.8), v = 0.5 + 0.5 * sin(t * 1.9);
    const mano = (k) => ({ capas: [[V.junta, 1], [V.abre, habla * (k ? v : 1 - v) * 0.8], [k ? V.boca : V.junta, i], [V.redoble, s]] });
    return { propio: true, manos: [mano(0), mano(1)], baja: 0.4 * i - 0.1 * habla, cielo: 0.45 * s, gira: habla * 0.42 * sin(t * 0.75) + i * 0.3 * sin(t * 0.5), mece: 0.3 * sin(t * 1.1) + r * 0.9 * sin(t * 6.2), brinca: u > 12.6 && u < 13.2 ? (u - 12.6) / 0.6 : 0 };
  };
  // Asar bombones: se acerca al fuego y lo mira. Al del osezno se le prende la punta, lo saca y lo sopla.
  const ARDE = 34, llama = (t) => entre(ciclo(t, ARDE), 21, 21.5, 24.6, 24.8);
  const asa = (f, lado, arde) => (t, s) => {
    const u = ciclo(t + f, 13), mira = entre(u, 8.4, 9.4, 11.4, 12.4) * (arde ? 1 - paso(0, 0.1, entre(ciclo(t, ARDE), 19.4, 20, 27, 28)) : 1), l = arde ? entre(ciclo(t, ARDE), 21.6, 22.3, 26, 27) : 0, sopla = arde ? entre(ciclo(t, ARDE), 22.8, 23.3, 24.7, 25.2) : 0, h = oye(f, [V.junta, V.junta], 0)(t, s), m = [h.manos[0], h.manos[1]];
    m[lado] = { capas: [[V.vaso, 1], [V.brindis, 0.55 * mira], [V.caja, l], [V.bocado, sopla * 0.35]] };
    return { ...h, manos: m, cielo: h.cielo + 0.25 * mira, baja: h.baja + 0.5 * sopla + 0.12 * (1 - mira), mece: h.mece + (arde ? 0.25 * sopla * sin(t * 14) : 0) };
  };
  const palos = () => [lleva('osezna', 'varita', 0, varita('#fdeed6'), V.vaso), lleva('osezno', 'varita', 1, varita('#f0cf9c'), V.vaso)];
  return () => ({
    luz: [X, suelo(X, Z) + 1.9, Z + 0.5, 11],
    aparta: { globero: [-28.8, 101.2] }, // en diciembre se pone por aquí (momentos.js): esa noche, a la plaza
    estan: {
      abuela: en(a(0.1, -3.5), 0.0, cuenta), cartero: en(a(-2.9, -2.9), 0.42, oye(1, [V.calienta, V.calienta], 0.45)), panadera: en(a(3.0, -2.9), -0.42, oye(2, [V.junta, V.junta], -0.45)),
      musico: en(a(-5.4, -1.3), 0.7, (t) => ({ toca: 1, propio: true, mece: 0.6 * sin(t * 1.5), gira: 0.2 * risa(t) })), maestra: en(a(5.4, -1.2), -0.75, oye(3, [V.junta, V.junta], -0.2)),
      osezna: en(a(-2.75, 0.75), 1.12, asa(0, 0, false)), osezno: en(a(2.75, 0.75), -1.12, asa(5, 1, true)),
    },
    saca: () => [pieza('fogata', hoguera, X, suelo(X, Z), Z), pieza('leña', lena, X + 4.9, suelo(X + 4.9, Z + 2.3), Z + 2.3, -0.5), pieza('troncos de la fogata', () => troncos([[X - 4.3, Z - 3.2, 0.55, 2.6, 0.36], [X + 4.4, Z - 3.1, -0.55, 2.6, 0.36]]), 0, 0, 0)],
    lleva: palos,
    mueve(t) { const k = llama(t); palos().forEach((o, i) => { const f = o.children[0].userData.llama; f.visible = i === 1 && k > 0.02; f.scale.setScalar(max(k, 0.01)); }); },
  });
}
