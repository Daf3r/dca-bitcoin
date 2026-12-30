// (876) El tren del mundo remendado: cada pieza vino de otro lado y de otro tiempo, y se nota dónde la cosieron. La máquina es mitad hierro remachado y mitad colcha, con una casita tejida por
// cabina y un canasto de ovillos por carbonera; la siguen un tranvía viejo de madera, una cápsula de algún día que todavía no llega y una barca que ya no quiso ser barca. Todo va cosido con
// la misma lana gruesa. Toma el lugar de ../tren-vestido.js y da lo mismo.
import * as T from 'three';
import { ACERO, biela, caja, cala, cubierta, eje as rueda, embolo, engancha, fila, HOLLIN, HP, LATON, LATON_V, lustre, pieza, PUERTA, remaches, TROCHA, vidrio, visillo } from '../tren-piezas.js';
import { mezcla, paso, semilla } from '../util.js';
import { cuerda } from './ovillo.js';

const { PI, abs, cos, sin } = Math;
const HIERRO = '#40605a', HIERRO_O = '#33504a', LILA = '#6d5abb', MORADA = '#43368a', ORO = '#e9b95a', MAR = '#2f7fa8', VERDE = '#2a8a60', CREMA = '#efe2c2', ROSA = '#d3705e', LANA = ['#c98f2e', '#f6d07a'], TABLA = '#9a6a44', TABLA_O = '#6b4632', VIDRIO = '#4c7f8a', PLATA = '#a9b6c4';
const RETAZOS = [[LILA, 'pano'], [ORO, 'tela'], [VERDE, 'tejido'], [ROSA, 'tela'], [MAR, 'pano'], [CREMA, 'tela'], ['#8b6fd0', 'tejido'], ['#3fa9b5', 'pano']];
export const MAQUINA = {
  chimenea: [1.35, 2.86], farol: [2.26, 1.46],
  ejes: [[1.93, 0.27, { boton: ROSA, hilo: CREMA }], [-1.7, 0.29, { boton: MAR, hilo: ORO }], [-2.28, 0.29, { boton: ORO, hilo: MORADA }]],
  motriz: { r: 0.46, xs: [-0.35, 0.68], brazo: 0.17, op: { n: 9, rayo: LILA, cubo: ORO, cortes: 24 } },
  va: ['maquinista', -0.9, 0.9, 0.3, 0.5, 1.26],
};
export const bielas = () => ({ junta: (l) => biela(1.03, 0.68 * l, TABLA), larga: (l) => biela(1.22, 0.755 * l, '#a7afb8', 0.045), embolo: (l) => embolo(0.5, 0.755 * l) });
/** Las ruedas: de radios, o un botón grande de cuatro ojos cosido a su eje. */
export function eje(r, op = {}) {
  if (!op.boton) return rueda(r, op);
  const m = pieza(), c = op.boton, o = `#${new T.Color(c).multiplyScalar(0.72).getHexString()}`;
  m.cil(0.05, 0.05, TROCHA * 2, HOLLIN, { rx: PI / 2, n: 6, de: 'metal' });
  for (const l of [-1, 1]) m.en({ z: TROCHA * l }, () => {
    m.torno([[r * 0.6, -0.045], [r * 0.94, -0.05], [r, -0.02], [r, 0.02], [r * 0.94, 0.05], [r * 0.8, 0.055], [r * 0.7, 0.028], [0, 0.026]], c, { rx: PI / 2 * l, n: 22, de: 'pintura' });
    m.pegado(() => {
      for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) m.cil(r * 0.13, r * 0.13, 0.012, o, { x: a * r * 0.27, y: b * r * 0.27, z: 0.028 * l, rx: PI / 2, n: 9 });
      for (const s of [-1, 1]) m.tubo([[-r * 0.27, -r * 0.27 * s, 0.03 * l], [0, 0, (0.075 + s * 0.012) * l], [r * 0.27, r * 0.27 * s, 0.03 * l]], 0.026, op.hilo, { n: 5, tramos: 6, de: 'tela' });
    });
  });
  return m;
}

/** Puntadas de lana gruesa por encima de una costura: `p(k)` da [el punto, hacia afuera, hacia dónde cruza] a lo largo de ella, con `k` de 0 a 1. */
function cose(m, p, n, { c = LANA[1], largo = 0.13, r = 0.016, equis = false } = {}) {
  if (m.lejos) return;
  m.pegado(() => {
    for (let i = 0; i < n; i++) {
      const [o, f, d] = p((i + 0.5) / n), u = (s, e) => [0, 1, 2].map((j) => o[j] + d[j] * s * largo * 0.5 + f[j] * e);
      for (const g of equis ? [-1, 1] : [0]) { const t = p((i + 0.5 + g * 0.28) / n)[0].map((q, j) => q - o[j]), a = u(-1, 0), b = u(1, 0); m.tubo([a.map((q, j) => q - t[j]), u(0, r * 1.7), b.map((q, j) => q + t[j])], r, c, { n: 5, tramos: 4, de: 'tela' }); }
    }
  });
}
/** Una costura recta entre dos puntos. */
const recta = (a, b, f, d) => (k) => [a.map((q, j) => q + (b[j] - q) * k), f, d];
/** Un parche cosido a una pared que mira a `z`: la tela, un poco inflada, y sus puntadas alrededor. */
function parche(m, x, y, z, l, w, h, [c, de], rz = 0, hilo = LANA[1]) {
  m.en({ x, y, z, rz }, () => {
    m.pegado(() => m.bloque(w, h, 0.035, c, { r: 0.017, de }));
    const f = [0, 0, l], q = 0.014 * l, n = (t) => Math.max(2, Math.round(t / 0.1));
    for (const s of [-1, 1]) { cose(m, recta([-w / 2 + 0.04, s * h / 2, q], [w / 2 - 0.04, s * h / 2, q], f, [0, 1, 0]), n(w), { c: hilo, largo: 0.085, r: 0.011 }); cose(m, recta([s * w / 2, -h / 2 + 0.04, q], [s * w / 2, h / 2 - 0.04, q], f, [1, 0, 0]), n(h), { c: hilo, largo: 0.085, r: 0.011 }); }
  });
}
/** El lazo con que va amarrada cada pieza a la de adelante. */
function lazada(m, x, l) {
  if (m.lejos) return;
  for (const z of [-0.2, 0.2]) cuerda(m, [[x, 0.84, z], [x + 0.2 * l, 0.66 + z * 0.2, -z * 0.5], [x + 0.42 * l, 0.8, z * 0.6]], 0.03, LANA, { tramos: 7, n: 7, vuelta: 0.5 });
  for (const z of [-1, 1]) cuerda(m, [[x + 0.24 * l, 0.7, 0], [x + 0.2 * l, 0.86, z * 0.12], [x + 0.26 * l, 0.8, z * 0.25], [x + 0.25 * l, 0.69, z * 0.1], [x + 0.24 * l, 0.7, 0]], 0.022, LANA, { tramos: 9, n: 6, vuelta: 0.4 });
}
/** Un ovillo: la bola y sus vueltas de lana, que se cruzan. */
function ovillo(m, x, y, z, r, c, az) {
  const cl = `#${new T.Color(c).lerp(new T.Color('#ffffff'), 0.22).getHexString()}`; m.esfera(r, c, { x, y, z, n: 12, m: 8, de: 'tejido' });
  m.pegado(() => { for (let k = 0; k < (m.lejos ? 2 : 4); k++) m.pon(new T.TorusGeometry(r * 0.985, r * 0.07, m.lejos ? 3 : 4, m.lejos ? 8 : 16), k % 2 ? cl : c, { x, y, z, rx: az() * 3, ry: az() * 3, de: 'tela' }); });
}

export function maquina(suelta = false) {
  const m = pieza(), v = pieza(), c = suelta ? pieza() : m, az = semilla(878), Y = 1.42, giro = { rz: PI / 2, n: 30, de: 'metal' }, COSE = 0.6;
  // El bastidor; delante, una regla de madera por viga y siete agujas de tejer por quitapiedras.
  for (const l of [-1, 1]) m.caja(4.5, 0.24, 0.07, HIERRO_O, { x: -0.12, y: 0.62, z: 0.4 * l, de: 'metal' });
  m.bloque(0.1, 0.3, 1.36, '#d6a865', { x: 2.13, y: 0.66, r: 0.02, de: 'madera' }); m.pegado(() => { for (let i = 0; i <= 26; i++) m.caja(0.01, i % 5 ? 0.06 : 0.12, 0.012, TABLA_O, { x: 2.183, y: 0.79 - (i % 5 ? 0.03 : 0.06), z: -0.62 + i * 0.0477 }); });
  for (let i = -3; i <= 3; i++) { const z = i * 0.19, p = 0.5 * (1 - (abs(i) / 3) ** 1.5 * 0.7), t = [ORO, ROSA, MAR, VERDE][(i + 4) % 4]; m.tubo([[2.16, 0.64, z * 0.9], [2.2 + p, 0.13, z]], 0.024, PLATA, { n: 6, tramos: 1, de: 'metal' }).esfera(0.052, t, { x: 2.21 + p, y: 0.125, z, n: 8, m: 6, de: 'pintura' }); }
  cuerda(m, [[2.28, 0.4, -0.55], [2.46, 0.38, -0.3], [2.5, 0.38, 0], [2.46, 0.38, 0.3], [2.28, 0.4, 0.55]], 0.03, LANA, { tramos: 14, n: 7, vuelta: 0.5 });
  // De adelante a la costura, hierro viejo con sus remaches; de ahí para atrás, colcha rellena.
  m.cil(0.53, 0.53, 1.5 - COSE, HIERRO, { x: (1.5 + COSE) / 2, y: Y, ...giro }).cil(0.56, 0.56, 0.56, HIERRO_O, { x: 1.72, y: Y, ...giro });
  for (const x of [1.02, 1.42, 1.98]) m.cil(0.575, 0.575, 0.05, x > 1.4 ? HIERRO_O : LATON_V, { x, y: Y, ...giro });
  for (const x of [0.94, 1.1, 1.5, 1.92]) remaches(m, Array.from({ length: 15 }, (_, k) => { const a = -2.1 + (k / 14) * 4.2, r = x < 1.3 ? 0.532 : 0.562; return [x, Y + cos(a) * r, sin(a) * r]; }), 0.022, ACERO);
  m.en({ x: 1.28, y: Y, rx: 0 }, () => { m.pon(new T.CylinderGeometry(0.541, 0.541, 0.24, 8, 1, true, -1.2, 0.9), '#8a5a3c', { rz: PI / 2, de: 'metal' }); }); // una lámina de otro barco
  for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) {
    const h = 0.352, x = -0.46 + i * h, a = (j / 9) * PI * 2 + i * 0.35, [t, de] = RETAZOS[(i * 3 + j * 5) % 8];
    m.pon(new T.LatheGeometry([[0.5, 0], [0.542, 0.03], [0.565, 0.1], [0.572, 0.176], [0.565, 0.25], [0.542, 0.322], [0.5, 0.352]].map((q) => new T.Vector2(...q)), 5, a, (PI * 2) / 9), t, { x, y: Y, rz: -PI / 2, de });
    if (i) cose(m, (k) => { const g = a + (k * PI * 2) / 9, q = new T.Vector3(sin(g), 0, cos(g)).applyAxisAngle(new T.Vector3(0, 0, 1), -PI / 2).toArray(); return [[x, Y + q[1] * 0.535, q[2] * 0.535], q, [1, 0, 0]]; }, 3, { largo: 0.11, r: 0.012 });
  }
  // Donde se juntan: un aro con ojales y la lana que va y viene.
  m.cil(0.555, 0.555, 0.06, LATON, { x: COSE + 0.09, y: Y, ...giro });
  m.pegado(() => { const N = 30, P = Array.from({ length: N * 2 + 1 }, (_, i) => { const a = (i / (N * 2)) * PI * 2, s = i % 2 ? 1 : -1; return [COSE + s * 0.1, Y + cos(a) * 0.578, sin(a) * 0.578]; }); m.tubo(P, 0.02, LANA[1], { n: 5, tramos: N * 6, tapas: false, de: 'tela' }); });
  m.torno([[0.5, 0], [0.49, 0.05], [0.3, 0.11], [0, 0.13]], HIERRO, { x: 1.98, y: Y, rz: -PI / 2, n: 28, de: 'metal' });
  remaches(m, Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * PI * 2; return [2.02, Y + cos(a) * 0.52, sin(a) * 0.52]; }), 0.022, ACERO);
  for (const y of [-0.2, 0.24]) m.caja(0.03, 0.05, 0.6, LATON_V, { x: 2.085, y: Y + y, z: -0.08, de: 'metal' });
  // El ojo de adelante: la lámpara de un faro, en su aro de bronce, con su visera.
  m.torno([[0.2, 0], [0.24, 0.02], [0.25, 0.1], [0.2, 0.13], [0.19, 0.05], [0, 0.04]], [LATON_V, LATON], { x: 2.07, y: Y + 0.04, rz: -PI / 2, n: 20, de: 'metal' }); v.torno([[0.195, 0.05], [0.155, 0.1], [0.148, 0.09], [0.092, 0.13], [0.084, 0.12], [0, 0.15]], ['#ffcf7e', '#fffdf2'], { x: 2.07, y: Y + 0.04, rz: -PI / 2, n: 16 });
  m.pon(new T.CylinderGeometry(0.262, 0.262, 0.2, 12, 1, true, -1.1, 2.2), LATON_V, { x: 2.2, y: Y + 0.04, rz: -PI / 2, rx: 0, de: 'metal' });
  // Arriba: un dedal por domo, un ovillo por arenero y la campanita del costurero.
  m.torno([[0.24, 0], [0.25, 0.03], [0.225, 0.06], [0.215, 0.3], [0.17, 0.4], [0.09, 0.44], [0, 0.45]], [PLATA, '#dfe6ee'], { x: 0.93, y: Y + 0.47, n: 20, de: 'metal' });
  m.pegado(() => { for (let f = 0; f < 4; f++) for (let k = 0; k < 13; k++) { const a = ((k + (f % 2) / 2) / 13) * PI * 2, r = 0.222 - f * 0.003; m.cil(0.015, 0.015, 0.008, '#6f7c8b', { x: 0.93 + cos(a) * r, y: Y + 0.6 + f * 0.055, z: sin(a) * r, rz: PI / 2, ry: -a, n: 5 }); } });
  ovillo(m, 0.02, Y + 0.68, 0, 0.25, ROSA, az); m.pegado(() => m.tubo([[0.2, Y + 0.6, 0.18], [0.32, Y + 0.45, 0.36], [0.2, Y + 0.3, 0.52], [0.34, Y + 0.1, 0.585], [0.22, Y - 0.1, 0.59]], 0.018, ROSA, { n: 5, tramos: 12, de: 'tela' }));
  for (const s of [-1, 1]) m.tubo([[0.02 - s * 0.2, Y + 0.5, 0.12 * s], [0.02 + s * 0.32, Y + 1.12, -0.1 * s]], 0.017, '#d6a865', { n: 6, tramos: 1, de: 'madera' }).esfera(0.04, s > 0 ? MAR : ORO, { x: 0.02 + s * 0.33, y: Y + 1.14, z: -0.105 * s, n: 8, m: 6 });
  // La chimenea: tres pedazos que no son de la misma, con su cuello tejido y un sombrerete.
  c.en(suelta ? { y: -0.06 } : { x: 1.35, y: Y + 0.42 }, () => {
    c.torno([[0.26, 0], [0.2, 0.08], [0.16, 0.14], [0.155, 0.3]], HIERRO_O, { n: 18, de: 'metal' }).torno([[0.15, 0.3], [0.15, 0.52]], '#a8683f', { n: 18, de: 'metal' });
    c.torno([[0.152, 0.5], [0.2, 0.52], [0.21, 0.56], [0.19, 0.6], [0.21, 0.64], [0.2, 0.69], [0.15, 0.7]], LILA, { n: 18, de: 'tejido' });
    c.torno([[0.15, 0.69], [0.17, 0.74], [0.27, 0.9], [0.285, 0.95], [0.21, 0.95], [0.16, 0.82], [0, 0.8]], [HIERRO, '#5d7f78'], { n: 18, de: 'metal' }).cil(0.293, 0.293, 0.035, LATON, { y: 0.93, n: 18, de: 'metal' });
    for (let k = 0; k < 9; k++) { const a = (k / 9) * PI * 2; c.pon(new T.OctahedronGeometry(0.018, 0), ACERO, { x: cos(a) * 0.155, y: 0.33, z: sin(a) * 0.155, de: 'metal' }); }
  });
  for (const l of [-1, 1]) {
    m.caja(2.35, 0.05, 0.26, TABLA_O, { x: 0.86, y: 1.0, z: 0.6 * l, de: 'madera' }).caja(2.37, 0.05, 0.02, LATON, { x: 0.86, y: 1.0, z: 0.735 * l, de: 'metal' });
    for (const [x, t] of [[-0.35, VERDE], [0.68, HIERRO_O]]) { const f = new T.Shape(); f.absarc(0, 0, 0.54, 0.35, PI - 0.35, false); f.absarc(0, 0, 0.49, PI - 0.35, 0.35, true); m.placa(f, 0.2, t, { x, y: 0.6, z: l > 0 ? 0.5 : -0.7, curva: 9, de: 'metal' }); }
    m.cil(0.165, 0.165, 0.44, l > 0 ? '#a8683f' : HIERRO, { x: 1.42, y: 0.47, z: 0.685 * l, rz: PI / 2, n: 14, de: 'metal' }).bloque(0.42, 0.34, 0.2, HIERRO_O, { x: 1.42, y: 0.74, z: 0.56 * l, r: 0.04, de: 'metal' });
    for (const x of [1.19, 1.65]) m.cil(0.178, 0.178, 0.04, LATON, { x, y: 0.47, z: 0.685 * l, rz: PI / 2, n: 14, de: 'metal' });
    for (const y of [0.36, 0.555]) m.caja(0.5, 0.03, 0.04, ACERO, { x: 0.96, y, z: 0.755 * l, de: 'metal' });
    m.tubo([[0.93, Y + 0.5, 0.18 * l], [1.12, Y + 0.32, 0.5 * l], [1.4, Y - 0.1, 0.62 * l], [1.42, 0.86, 0.62 * l]], 0.035, LATON_V, { n: 5, tramos: 7, tapas: false, de: 'metal' });
    for (const y of [0.34, 0.56]) m.caja(0.34, 0.035, 0.16, TABLA, { x: -0.9, y, z: 0.68 * l, de: 'madera' });
    for (const x of [-1.05, -0.75]) cuerda(m, [[x, 0.8, 0.7 * l], [x, 0.55, 0.735 * l], [x, 0.3, 0.72 * l]], 0.02, LANA, { tramos: 5, n: 6, vuelta: 0.5 });
  }
  // La cabina: una casita con el techo tejido, un poco torcida.
  const X = -0.92, L = 1.02, W = 1.34;
  m.bloque(1.9, 0.09, 1.3, HIERRO_O, { x: -1.4, y: 0.8, r: 0.02, de: 'metal' }).caja(L, 0.05, W, TABLA_O, { x: X, y: 0.87, de: 'madera' });
  for (const l of [-1, 1]) {
    for (let i = 0; i < 6; i++) m.caja(L / 6 - 0.012, 0.7 + (az() - 0.5) * 0.03, 0.05, ['#7b67c6', LILA, '#5f4fae'][i % 3], { x: X - L / 2 + ((i + 0.5) * L) / 6, y: 1.22, z: (W / 2) * l, de: 'madera' });
    parche(m, X + (l > 0 ? 0.2 : -0.18), 1.16, (W / 2 + 0.035) * l, l, 0.36, 0.34, RETAZOS[l > 0 ? 1 : 3], 0.12 * l);
    m.bloque(L + 0.08, 0.07, 0.13, '#d6a865', { x: X, y: 1.59, z: (W / 2) * l, r: 0.02, de: 'madera' });
    for (const s of [-1, 1]) m.caja(0.1, 0.66, 0.08, TABLA, { x: X + s * (L / 2 - 0.05), y: 1.9, z: (W / 2 - 0.01) * l, rz: 0.03 * s, de: 'madera' });
    m.caja(L + 0.04, 0.11, 0.08, TABLA, { x: X, y: 2.2, z: (W / 2 - 0.01) * l, rz: 0.02 * l, de: 'madera' });
  }
  m.caja(0.06, 1.5, W - 0.06, MORADA, { x: X + L / 2 - 0.03, y: 1.55, de: 'madera' });
  vidrio(m, { r: 0.155, x: X + L / 2 + 0.005, y: 1.98, z: 0.36, ry: PI / 2, c: VIDRIO }); vidrio(m, { w: 0.28, h: 0.28, x: X + L / 2 + 0.005, y: 1.98, z: -0.36, ry: PI / 2, c: '#5f6f9a' });
  m.focos = [[X, 2.1, 0, 1.3, 1.1], [X + 0.3, 1.15, 0, 0.9, 1.1], ...[-1, 1].map((l) => [X, 1.9, (W / 2) * l, 0.6, 0.2, 0.42, 0.3, l])]; // una redonda y otra cuadrada
  m.pegado(() => m.pon(new T.TorusGeometry(0.16, 0.025, 5, 14), LATON, { x: X + L / 2 + 0.02, y: 1.98, z: 0.36, ry: PI / 2, de: 'metal' }));
  v.caja(0.02, 0.26, 0.34, '#ff9a3c', { x: X + L / 2 - 0.075, y: 1.14 });
  // El techo: un gorro de dos aguas, a franjas, con su vuelta gruesa y una borla.
  for (let i = 0; i < 6; i++) { // cada franja, un poco caída al centro
    const f = new T.Shape(), a = W / 2 + 0.2, h = 0.5 + 0.035 * cos(i * 1.3); f.moveTo(-a, -0.06).quadraticCurveTo(-a * 0.45, h * 0.62, 0, h).quadraticCurveTo(a * 0.45, h * 0.62, a, -0.06).lineTo(a - 0.09, -0.08).quadraticCurveTo(a * 0.42, h * 0.45, 0, h - 0.1).quadraticCurveTo(-a * 0.42, h * 0.45, -a + 0.09, -0.08);
    m.placa(f, (L + 0.44) / 6 + 0.004, [LILA, CREMA, VERDE][i % 3], { x: X - (L + 0.44) / 2 + (i * (L + 0.44)) / 6, y: 2.3, ry: PI / 2, curva: 8, de: 'tejido' });
  }
  for (const l of [-1, 1]) m.bloque(L + 0.52, 0.12, 0.13, ORO, { x: X, y: 2.25, z: (W / 2 + 0.15) * l, r: 0.055, de: 'tejido' });
  for (const s of [-1, 1]) m.tubo([[X + s * (L / 2 + 0.22), 2.25, -W / 2 - 0.15], [X + s * (L / 2 + 0.22), 2.6, -0.32], [X + s * (L / 2 + 0.22), 2.79, 0], [X + s * (L / 2 + 0.22), 2.6, 0.32], [X + s * (L / 2 + 0.22), 2.25, W / 2 + 0.15]], 0.05, ORO, { n: 7, tramos: 12, de: 'tejido' });
  borla(m, X - L / 2 - 0.2, 2.9, 0, 0.14, az);
  // La carbonera: un canasto lleno de ovillos, con las agujas puestas.
  const Q = -1.99;
  m.caja(0.98, 0.5, W - 0.04, '#a9763f', { x: Q, y: 1.09, de: 'cesto' }); for (const [y, r] of [[0.86, 0.035], [1.35, 0.055]]) for (const l of [-1, 1]) m.tubo([[Q - 0.5, y, (W / 2) * l], [Q + 0.5, y, (W / 2) * l]], r, '#c99a5c', { n: 6, tramos: 2, de: 'cesto' });
  for (const s of [-1, 1]) m.tubo([[Q + s * 0.5, 1.35, -W / 2], [Q + s * 0.5, 1.35, W / 2]], 0.055, '#c99a5c', { n: 6, tramos: 2, de: 'cesto' });
  for (const [x, y, z, r, t] of [[-0.27, 1.46, 0.36, 0.2, LILA], [0.2, 1.47, 0.4, 0.21, ORO], [-0.28, 1.45, -0.1, 0.22, VERDE], [0.2, 1.48, -0.08, 0.2, ROSA], [-0.22, 1.46, -0.46, 0.19, MAR], [0.24, 1.46, -0.45, 0.2, CREMA], [-0.04, 1.72, 0.2, 0.2, '#3fa9b5'], [0, 1.7, -0.26, 0.19, LILA]]) ovillo(m, Q + x, y, z, r, t, az);
  for (const [a, b, t] of [[0.3, 0.1, ROSA], [-0.28, 0.32, MAR]]) m.tubo([[Q, 1.6, b], [Q + a, 2.25, b - 0.3]], 0.02, PLATA, { n: 6, tramos: 1, de: 'metal' }).esfera(0.048, t, { x: Q + a * 1.03, y: 2.29, z: b - 0.31, n: 8, m: 6 });
  engancha(m, -2.42, -1, { fierro: HIERRO_O }); lazada(m, -2.44, -1);
  return [m, v, c];
}
/** Una borla de lana. */
function borla(m, x, y, z, r, az, c = [CREMA, ORO]) {
  m.esfera(r * 0.86, c[1], { x, y, z, n: 10, m: 7, de: 'tejido' });
  if (m.lejos) return;
  for (let i = 0; i < 90; i++) { const v = 1 - (2 * (i + 0.5)) / 90, h = Math.sqrt(1 - v * v), a = i * 2.4, k = r * (0.92 + az() * 0.2); m.pon(HEBRA, c[i % 2], { x: x + cos(a) * h * k * 0.6, y: y + v * k * 0.6, z: z + sin(a) * h * k * 0.6, ry: -a, rz: Math.acos(v) * -1, sx: r * 0.42, sz: r * 0.42, sy: k * 0.85, de: 'tela' }); }
}
const HEBRA = new T.ConeGeometry(0.5, 1, 4);

/** Las ventanas del primer vagón con la cortina corrida: la de junto a la puerta tapa a quien se levanta para bajar (forasteros.js). */
const CORRIDAS = [[1.03, 1], [1.6, -1]];
// ── El tranvía ──
const TRAM = '#2f8a72', TRAM_O = '#1f5f50';
/** Tablitas de pie. */
const tablas = (a, b, az) => (m, x, y, w, h, z, l, W) => {
  if (!l) { m.caja(w, h, W, a, { x, y: y + h / 2, de: 'madera' }); return; }
  if (h < 0.3) { m.caja(w, h, 0.05, CREMA, { x, y: y + h / 2, z, de: 'madera' }); return; }
  if (m.lejos) { m.caja(w, h, 0.05, a, { x, y: y + h / 2, z, de: 'madera' }); return; }
  const n = Math.max(1, Math.round(w / 0.13)), c = new T.Color(a); m.caja(w, h, 0.03, b, { x, y: y + h / 2, z: z - 0.02 * l, de: 'madera' });
  for (let i = 0; i < n; i++) m.caja(w / n - 0.01, h, 0.055, `#${c.clone().multiplyScalar(0.88 + az() * 0.22).getHexString()}`, { x: x - w / 2 + ((i + 0.5) * w) / n, y: y + h / 2, z, de: 'madera' });
};
const VANOS = [-1.6, -1.03, 1.03, 1.6], AV = 0.47, Y4 = [0.74, 1.42, 2.08, 2.22];
const marco = (m, _v, x, l, z) => m.pegado(() => {
  for (const s of [-1, 1]) m.caja(0.04, 0.68, 0.035, CREMA, { x: x + s * (AV / 2), y: 1.75, z: z + 0.035 * l, de: 'madera' });
  m.caja(AV + 0.08, 0.055, 0.09, '#d6a865', { x, y: 1.42, z: z + 0.045 * l, de: 'madera' }).caja(AV + 0.04, 0.04, 0.035, CREMA, { x, y: 2.07, z: z + 0.035 * l, de: 'madera' }).caja(AV, 0.022, 0.025, CREMA, { x, y: 1.92, z, de: 'madera' });
  for (const s of [-1, 1]) { const f = new T.Shape(); f.moveTo(0, 0).lineTo(0.09, 0).quadraticCurveTo(0.012, -0.012, 0, -0.09).lineTo(0, 0); m.placa(f, 0.03, CREMA, { x: x - s * (AV / 2 - 0.01), y: 2.06, z: z - 0.005, sx: s, curva: 4 }); }
});
function hojaDe(m, v, l = 1, z = 0.685) {
  m.caja(PUERTA, 1.42, 0.04, TRAM_O, { y: 1.46, z: z * l, de: 'madera' });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) m.caja(0.125, 0.56, 0.04, i % 2 ? '#e4d3ac' : CREMA, { x: s * 0.31 + (i - 1.5) * 0.135, y: 1.06, z: (z + 0.018) * l, de: 'madera' });
    for (const x of [0.045, 0.6]) m.caja(0.07, 1.36, 0.05, TRAM, { x: s * x, y: 1.46, z: (z + 0.018) * l, de: 'madera' });
    visillo(m, s * 0.32, 2.06, (z + 0.024) * l, 0.49, 0.62, l, s > 0 ? CREMA : '#e9c98a', { ondas: 6, hondo: 0.01, orla: ROSA }); m.caja(0.5, 0.02, 0.03, CREMA, { x: s * 0.32, y: 1.9, z: (z + 0.045) * l, de: 'madera' });
  }
  for (const y of [0.78, 1.4, 2.1]) m.caja(PUERTA - 0.04, 0.07, 0.05, TRAM, { y, z: (z + 0.018) * l, de: 'madera' });
  m.cil(0.022, 0.022, 0.2, LATON, { x: 0.09, y: 1.3, z: (z + 0.065) * l, n: 6, de: 'metal' });
}
function tranvia({ abierto = false, corridas = [] } = {}) {
  const m = pieza(), v = pieza(), az = semilla(41), L = 3.72, W = 1.36;
  for (const l of [-1, 1]) m.caja(4.2, 0.16, 0.08, HIERRO_O, { y: 0.62, z: 0.42 * l, de: 'metal' }).caja(L + 0.1, 0.1, 0.06, TRAM_O, { y: 0.72, z: 0.66 * l, de: 'madera' });
  m.caja(4.2, 0.05, 1.26, TABLA_O, { y: 0.71, de: 'madera' });
  caja(m, v, { L, W, y: Y4, vanos: VANOS, av: AV, pared: tablas(TRAM, TRAM_O, az), marco, abierto, dentro: '#96623c', asiento: LILA, bultos: ['#8a5a34', VERDE] });
  corridas.forEach(([x, l], i) => visillo(m, x, 2.07, 0.61 * l, 0.48, 0.64, l, i % 2 ? ORO : ROSA, { orla: CREMA }));
  for (const l of [-1, 1]) {
    for (const [a, b] of [[-L / 2, -HP], [HP, L / 2]]) m.pegado(() => m.caja(b - a, 0.05, 0.025, CREMA, { x: (a + b) / 2, y: 1.35, z: 0.695 * l, de: 'madera' }).caja(b - a, 0.04, 0.025, CREMA, { x: (a + b) / 2, y: 0.83, z: 0.695 * l, de: 'madera' }));
    m.tubo([[-1.3, 0.56, 0.4 * l], [-0.45, 0.4, 0.4 * l], [0.45, 0.4, 0.4 * l], [1.3, 0.56, 0.4 * l]], 0.022, ACERO, { n: 4, tramos: 6, tapas: false, de: 'metal' });
    m.caja(PUERTA, 0.05, 0.24, TABLA, { y: 0.6, z: 0.76 * l, de: 'madera' }).caja(PUERTA - 0.2, 0.04, 0.18, HIERRO_O, { y: 0.36, z: 0.78 * l, de: 'metal' });
    for (const s of [-1, 1]) m.caja(0.03, 0.3, 0.03, HIERRO_O, { x: s * 0.5, y: 0.48, z: 0.76 * l, de: 'metal' }).caja(0.07, 1.46, 0.05, CREMA, { x: s * (HP + 0.03), y: 1.47, z: 0.68 * l, de: 'madera' }).caja(0.025, 0.7, 0.025, LATON, { x: s * (HP + 0.09), y: 1.35, z: 0.73 * l, de: 'metal' });
    m.caja(PUERTA + 0.13, 0.07, 0.05, CREMA, { y: 2.18, z: 0.68 * l, de: 'madera' });
    if (!(abierto && l > 0)) hojaDe(m, v, l);
    // Los remiendos: dos en las tablas y uno grande que sube por la esquina.
    parche(m, -1.42 * l, 1.08, 0.715 * l, l, 0.46, 0.36, RETAZOS[4], 0.08); parche(m, 1.52 * l, 1.12, 0.717 * l, l, 0.38, 0.46, RETAZOS[3], -0.1); parche(m, 0.96 * l, 0.98, 0.72 * l, l, 0.26, 0.24, RETAZOS[1], 0.16);
  }
  // Las plataformas de las puntas: el tablero curvo de lámina, su baranda y el farol.
  for (const s of [-1, 1]) {
    m.pon(new T.CylinderGeometry(0.62, 0.62, 0.46, 12, 1, true, 0, PI), ORO, { x: s * 1.88, y: 0.98, sx: s * 0.42, de: 'metal' }).pon(new T.TorusGeometry(0.62, 0.028, 5, 14, PI), CREMA, { x: s * 1.88, y: 1.22, rx: PI / 2, rz: s > 0 ? -PI / 2 : PI / 2, sy: 0.42, de: 'madera' });
    m.torno([[0.1, 0], [0.11, 0.03], [0.09, 0.06]], LATON, { x: s * 2.12, y: 1.06, rz: -s * PI / 2, n: 12, de: 'metal' }); v.cil(0.08, 0.08, 0.02, '#fff0cc', { x: s * 2.17, y: 1.06, rz: PI / 2, n: 12 });
    engancha(m, s * 2.1, s, { fierro: HIERRO_O });
  }
  lazada(m, -2.12, -1);
  // El techo de lona, con un pedazo tejido que se nota; encima, la linterna con sus vidrios de color.
  cubierta(m, { L: 4.34, W: 1.62, y: 2.22, n: 36, canto: 0.36, perfil: [[0.03, -0.04], [0, 0], [0.04, 0.05], [0.2, 0.12], [0.42, 0.17], [0.8, 0.19]], tono: (i, k) => (k < 2 ? '#d6a865' : i > 4 && i < 9 ? LILA : '#c9b48a'), de: 'tela' });
  m.bloque(2.9, 0.22, 0.68, CREMA, { x: -0.1, y: 2.46, r: 0.03, de: 'madera' }); cubierta(m, { L: 3.1, W: 0.88, x: -0.1, y: 2.57, n: 28, canto: 0.36, perfil: [[0.02, -0.03], [0, 0], [0.05, 0.04], [0.2, 0.08], [0.43, 0.1]], tono: (i, k) => (k < 2 ? '#d6a865' : TRAM_O), de: 'tela' });
  for (const l of [-1, 1]) for (let i = 0; i < 7; i++) { vidrio(m, { w: 0.29, h: 0.13, x: -1.32 + i * 0.4, y: 2.47, z: 0.347 * l, ry: l > 0 ? 0 : PI, c: ['#5c95a2', '#c98a4c', '#8468b8'][i % 3], cala: 0.95, n: 2 }); m.caja(0.03, 0.17, 0.03, '#d6a865', { x: -1.32 + (i + 0.5) * 0.4, y: 2.47, z: 0.345 * l, de: 'madera' }); }
  m.focos.push(...[-1.2, -0.1, 1.0].map((x) => [x, 2.43, 0, 0.62, 0.95]));
  // El trole, amarrado, porque aquí no hay cable.
  m.cil(0.1, 0.12, 0.08, HIERRO_O, { x: 0.3, y: 2.71, n: 10, de: 'metal' }).tubo([[0.3, 2.74, 0], [-0.7, 2.98, 0], [-1.75, 3.08, 0]], 0.02, HIERRO_O, { n: 5, tramos: 4, de: 'metal' }).cil(0.055, 0.055, 0.03, LATON, { x: -1.78, y: 3.1, rx: PI / 2, n: 9, de: 'metal' });
  cuerda(m, [[-1.72, 3.05, 0], [-1.86, 2.75, 0.05], [-2.0, 2.3, 0.1], [-2.08, 1.3, 0.12]], 0.018, LANA, { tramos: 12, n: 5, vuelta: 0.5 });
  return { m, v };
}
export function hoja() { const m = pieza(), v = pieza(); hojaDe(m, v, 1, 0.735); return [m, v]; }
export const abierto = () => { const { m, v } = tranvia({ abierto: true, corridas: CORRIDAS }); return [m, v]; };

// ── La cápsula ──
/** El costado plano con sus tres huecos redondos, en cuadritos: así la luz de adentro se pierde de a poco, sin un borde. `ojos` va parejo a los dos lados. */
function costado(ojos, R, y1, y2, lejos) {
  if (lejos) { const f = new T.Shape(); f.moveTo(-1.8, y1).lineTo(1.8, y1).lineTo(1.8, y2).lineTo(-1.8, y2).lineTo(-1.8, y1); for (const x of ojos) { const q = new T.Path(); q.absarc(x, 1.62, R, 0, PI * 2, true); f.holes.push(q); } return new T.ShapeGeometry(f, 9); }
  const nx = 58, ny = 15, P = [], I = [], w = 3.24, h = y2 - y1, paso1 = w / nx, de = (x, y) => { let d = 9, o = 0; for (const q of ojos) { const e = Math.hypot(x - q, y - 1.62); if (e < d) { d = e; o = q; } } return [d, o]; };
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { let x = -w / 2 + i * paso1, y = y1 + (h * j) / ny; const [d, o] = de(x, y); if (abs(d - R) < paso1 * 0.75) { const k = (R + 0.008) / d; x = o + (x - o) * k; y = 1.62 + (y - 1.62) * k; } P.push(x, y, 0); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; for (const t of [[a, a + 1, a + nx + 2], [a, a + nx + 2, a + nx + 1]]) { const c = [0, 1].map((k) => (P[t[0] * 3 + k] + P[t[1] * 3 + k] + P[t[2] * 3 + k]) / 3); if (de(c[0], c[1])[0] > R) I.push(...t); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const LAMINAS = ['#b3bfcb', '#a8b5c2', '#bcc7d1', '#aebac6', '#b8c3ce'];
function capsula() {
  const m = pieza(), v = pieza(), L = 4.0, W = 1.44, N = 40, C = 0.24, y1 = 1.2, y2 = 2.02, R = 0.29, OJOS = [-1.06, 0, 1.06], zp = W / 2 - 0.012;
  for (const l of [-1, 1]) m.caja(4.0, 0.12, 0.08, HIERRO_O, { y: 0.66, z: 0.4 * l, de: 'metal' });
  const plano = (i) => (m.lejos ? abs(cos(((i + 1.6) / N) * PI * 2)) < 0.6 : [i, i + 1].every((q) => (abs(cos((q / N) * PI * 2)) ** C * L) / 2 < 1.61));
  // La panza, la franja de las puntas y el lomo; los costados van aparte, con sus ojos de buey.
  const PL = { de: 'lamina' }, tonoDe = (i, k) => LAMINAS[(Math.floor(i / 5) * 3 + k * 2) % LAMINAS.length];
  lustre(m, 3, () => {
    cubierta(m, { L, W, y: 0, n: N, canto: C, perfil: [[0.5, 0.68], [0.24, 0.74], [0.07, 0.9], [0, y1]], tono: (i, k) => (k ? tonoDe(i, 0) : HIERRO_O), ...PL });
    cubierta(m, { L, W, y: 0, n: N, canto: C, perfil: [[0, y1], [0, y2]], tono: (i) => (plano(i) ? null : tonoDe(i, 1)), ...PL });
    cubierta(m, { L, W, y: 0, n: N, canto: C, perfil: [[0, y2], [0.04, 2.17], [0.13, 2.31], [0.29, 2.41], [0.5, 2.46], [0.71, 2.47]], tono: (i, k) => (k === 4 ? '#c6d0da' : i >= 14 && i <= 17 && k < 4 ? ORO : tonoDe(i, 2)), ...PL });
  });
  // Donde se traslapan las láminas: el filo, con su fila de remaches, siguiendo la panza y el lomo.
  if (!m.lejos) lustre(m, 2, () => m.pegado(() => {
    const perfil = [[0.24, 0.74], [0.07, 0.9], [0, y1], [0, y2], [0.04, 2.17], [0.13, 2.31], [0.29, 2.41], [0.5, 2.46]];
    for (const l of [-1, 1]) for (const x of [-1.6, -0.53, 0.53, 1.6]) {
      const p = perfil.map(([q, h]) => [x, h + (h > 2.3 ? 0.006 : 0), (W / 2 - q + 0.004) * l]);
      m.tubo(p, 0.011, '#8c9aa8', { n: 4, tramos: 22, tapas: false, de: 'metal' });
      const c = new T.CatmullRomCurve3(p.map((q) => new T.Vector3(...q))); for (const s of [-0.05, 0.05]) remaches(m, Array.from({ length: 22 }, (_, k) => { const q = c.getPointAt((k + 0.5) / 22); return [x + s, q.y, q.z + 0.002 * l]; }), 0.0125, '#dfe7ee');
    }
    for (const l of [-1, 1]) for (const y of [y1 + 0.045, y2 - 0.055]) remaches(m, fila([-1.55, y, (zp + 0.004) * l], [1.55, y, (zp + 0.004) * l], 34), 0.0115, '#dfe7ee');
  }));
  for (const l of [-1, 1]) {
    lustre(m, 3, () => m.pon(costado(OJOS, R, y1, y2, m.lejos), LAMINAS[0], { z: zp * l, ry: l > 0 ? 0 : PI, de: 'lamina' }));
    OJOS.forEach((x, i) => { // el último lo trajeron de un barco: es de bronce, con sus pernos
      const o = i === (l > 0 ? 2 : 0); m.pon(new T.TorusGeometry(R + 0.015, 0.042, 7, 24), o ? LATON : '#eef3f7', { x, y: 1.62, z: (zp + 0.005) * l, de: 'metal' });
      if (o) remaches(m, Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * PI * 2; return [x + cos(a) * (R + 0.015), 1.62 + sin(a) * (R + 0.015), (zp + 0.045) * l]; }), 0.02, LATON_V); else v.pon(new T.TorusGeometry(R + 0.07, 0.012, 5, 26), '#8ff0e6', { x, y: 1.62, z: (zp + 0.01) * l });
    });
    // Las juntas de la lámina, la línea de luz de abajo y las escotillas.
    m.pegado(() => { m.caja(3.24, 0.014, 0.012, '#71808f', { y: y2 - 0.03, z: (zp + 0.004) * l, de: 'metal' }); for (const x of [-1.5, -0.62, 0.44, 1.5]) m.bloque(0.13, 0.05, 0.02, LILA, { x, y: 1.93, z: (zp + 0.004) * l, r: 0.008 }); });
    v.caja(3.3, 0.028, 0.014, '#8ff0e6', { y: 1.2, z: (zp + 0.012) * l });
    // Los alerones que tapan las ruedas a medias.
    for (const x of [-1.32, 1.32]) { const g = new T.Shape(); g.absarc(0, 0, 0.44, 0.12, PI - 0.12, false); g.absarc(0, 0, 0.35, PI - 0.12, 0.12, true); m.placa(g, 0.1, LILA, { x, y: 0.42, z: l > 0 ? 0.62 : -0.72, curva: 10, de: 'metal' }); }
    // El rasguño que le remendaron con lo que había.
    parche(m, 0.53 * l, 1.36, (zp + 0.02) * l, l, 0.3, 0.26, RETAZOS[2], 0.2); parche(m, -1.42 * l, 1.38, (zp + 0.018) * l, l, 0.22, 0.24, RETAZOS[1], -0.14);
  }
  // Las puntas: el visor oscuro y la luz.
  for (const s of [-1, 1]) {
    // Un parabrisas de dos hojas, con su cielo reflejado, su marco de bronce y la lámina remachada alrededor.
    const X = s * (L / 2 + 0.004), ry = (s * PI) / 2;
    for (const l of [-1, 1]) vidrio(m, { w: 0.4, h: 0.3, x: X, y: 1.72, z: 0.2 * l, ry, c: '#3f7488', cala: 0.8, n: 4 });
    if (!m.lejos) lustre(m, 2, () => m.pegado(() => {
      for (const y of [1.56, 1.88]) m.bloque(0.03, 0.036, 0.86, LATON, { x: X, y, r: 0.012, de: 'metal' });
      for (const z of [-0.415, 0, 0.415]) m.bloque(0.03, 0.34, z ? 0.036 : 0.026, LATON, { x: X, y: 1.72, z, r: 0.01, de: 'metal' });
      remaches(m, [...fila([X, 1.49, -0.5], [X, 1.49, 0.5], 12), ...fila([X, 1.95, -0.5], [X, 1.95, 0.5], 12), ...[-1, 1].flatMap((l) => fila([X, 1.55, 0.5 * l], [X, 1.89, 0.5 * l], 4))], 0.0115, '#dfe7ee');
    }));
    for (const z of [-0.36, 0.36]) { m.bloque(0.04, 0.1, 0.25, LATON, { x: s * (L / 2 - 0.022), y: 1.36, z, r: 0.015, de: 'metal' }); v.bloque(0.03, 0.05, 0.2, '#fff6d8', { x: s * (L / 2 + 0.002), y: 1.36, z, r: 0.01 }); }
    m.caja(0.2, 0.1, 1.0, HIERRO_O, { x: s * (L / 2 + 0.02), y: 0.72, de: 'metal' }); engancha(m, s * 2.1, s, { fierro: HIERRO_O, tope: LILA }); }
  // Adentro: el piso, la pared de luz y las butacas.
  m.caja(3.3, 0.04, 1.2, '#59616c', { y: 0.98 }).caja(3.3, 0.04, 1.2, '#dfe6ee', { y: 2.12 }); m.pon(new T.BoxGeometry(3.3, 1.1, 0.05, 12, 5, 1), '#7f93a8', { y: 1.55, de: 'lamina' });
  m.focos = [[-1.86, 1.72, 0, 0.42, 0.7], [1.86, 1.72, 0, 0.42, 0.7]];
  for (const l of [-1, 1]) {
    m.pegado(() => { for (let i = 0; i < 6; i++) m.bloque(0.4, 0.62, 0.12, i % 2 ? LILA : MAR, { x: -1.4 + i * 0.56, y: 1.38, z: 0.1 * l, r: 0.05, de: 'tela' }).bloque(0.24, 0.12, 0.02, CREMA, { x: -1.4 + i * 0.56, y: 1.6, z: 0.17 * l, r: 0.01, de: 'tela' }).caja(0.03, 1.1, 0.03, '#71808f', { x: -1.68 + i * 0.56, y: 1.55, z: 0.04 * l, de: 'metal' }); });
    for (let i = 0; i < 5; i++) { v.caja(0.3, 0.02, 0.05, '#e8fffb', { x: -1.3 + i * 0.65, y: 2.09, z: 0.3 * l }); m.focos.push([-1.3 + i * 0.65, 2.05, 0.3 * l, 0.95, 0.8]); }
    for (const x of OJOS) m.focos.push([x, 1.62, zp * l, 0.34, 0.24, 0.2, 0.2, l]);
  }
  // Arriba: el riel del equipaje, la antena de resorte y una aleta.
  for (const l of [-1, 1]) { m.tubo([[-1.6, 2.46, 0.52 * l], [-1.5, 2.6, 0.54 * l], [1.5, 2.6, 0.54 * l], [1.6, 2.46, 0.52 * l]], 0.017, '#dfe6ee', { n: 6, tramos: 12, de: 'metal' }); for (const x of [-0.75, 0, 0.75]) m.cil(0.014, 0.014, 0.18, PLATA, { x, y: 2.51, z: 0.53 * l, n: 5, de: 'metal' }); }
  for (let i = 0; i < 5; i++) m.bloque(3.0, 0.03, 0.13, '#59616c', { y: 2.49, z: -0.4 + i * 0.2, r: 0.01, de: 'metal' });
  m.tubo(Array.from({ length: 25 }, (_, k) => [1.72 + cos(k * 0.8) * 0.05, 2.42 + k * 0.014, sin(k * 0.8) * 0.05]), 0.009, LATON, { n: 4, tramos: 48, de: 'metal' }).cil(0.008, 0.008, 0.24, PLATA, { x: 1.72, y: 2.86, n: 4, de: 'metal' }); v.esfera(0.05, '#ff8a6a', { x: 1.72, y: 3.0, n: 8, m: 6 });
  lazada(m, -2.12, -1);
  return { m, v };
}

// ── La barca ──
function barca() {
  const m = pieza(), v = pieza(), az = semilla(43), A = -2.02, B = 2.06, N = 22, F = 6;
  m.caja(3.6, 0.12, 0.84, HIERRO_O, { x: -0.05, y: 0.6, de: 'metal' });
  // El casco: tablones traslapados que se juntan en la proa. `u`, de popa a proa; `w`, de la quilla a la borda.
  const borda = (u) => 1.24 + 0.05 * (1 - u) ** 3 + 0.42 * paso(0.55, 1, u) ** 1.6, ancho = (u) => 0.71 * (1 - Math.max(0, (u - 0.5) / 0.5) ** 2.6) * (0.9 + 0.1 * paso(0, 0.3, u)), quilla = (u) => 0.6 + 0.5 * Math.max(0, (u - 0.8) / 0.2) ** 2;
  const casco = (u, w, sale = 0) => { const b = borda(u), q = quilla(u), a = ancho(u), g = Math.sin((Math.min(1, w) * PI) / 2) ** 0.62; return [A + (B - A) * u + (w - 1) * 0.1 * u * u, q + (b - q) * w, (a * g + sale * (a > 0.03 ? 1 : 0))]; };
  for (const l of [-1, 1]) for (let f = 0; f < F; f++) {
    const P = [], I = [], C = [], t0 = new T.Color(f === F - 1 ? MAR : f === F - 2 ? CREMA : ['#a8683f', '#b87848', '#9a5f3a'][f % 3]), c = new T.Color();
    for (let i = 0; i <= N; i++) { const u = i / N, k = 0.93 + 0.12 * az(); for (const [w, s] of [[f / F, 0.028], [f / F, 0.028], [(f + 1) / F + 0.03, 0.006], [f / F, 0.0]]) { const [x, y, z] = casco(u, w, s); P.push(x, y, z * l); c.copy(t0).multiplyScalar(s === 0 ? 0.5 : k); C.push(c.r, c.g, c.b); } }
    for (let i = 0; i < N; i++) for (const [a, b] of [[1, 2], [3, 0]]) { const p = i * 4 + a, q = i * 4 + b; I.push(...(l > 0 ? [p, p + 4, q, q, p + 4, q + 4] : [p, q, p + 4, q, q + 4, p + 4])); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); m.pon(g, new Float32Array(C), { de: 'madera' });
  }
  // Por dentro: el forro y el piso de tablas; la borda y el espejo de popa.
  for (const l of [-1, 1]) {
    const P = [], I = []; for (let i = 0; i <= N; i++) for (const w of [0.35, 0.7, 1]) { const [x, y, z] = casco(i / N, w, -0.03); P.push(x, y, Math.max(0, z) * l); }
    for (let i = 0; i < N; i++) for (const j of [0, 1]) { const p = i * 3 + j; I.push(...(l < 0 ? [p, p + 3, p + 1, p + 1, p + 3, p + 4] : [p, p + 1, p + 3, p + 1, p + 4, p + 3])); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); m.pon(g, '#8a5a38', { de: 'madera' });
    m.tubo(Array.from({ length: 12 }, (_, i) => { const [x, y, z] = casco(i / 11, 1, -0.01); return [x, y + 0.02, Math.max(0, z) * l]; }), 0.045, '#d6a865', { n: 7, tramos: 22, de: 'madera' });
  }
  for (let i = 0; i < 6; i++) m.caja(3.4, 0.03, 0.2, i % 2 ? TABLA : '#8a5c3a', { x: -0.3, y: 0.8, z: -0.52 + i * 0.208, sz: 1, de: 'madera' });
  const e = new T.Shape(); e.moveTo(-0.64, 1.27); for (let i = 0; i <= 12; i++) { const a = (i / 12) * PI; e.lineTo(-cos(a) * 0.63, 1.24 - Math.sin(a) ** 0.55 * 0.62); } e.quadraticCurveTo(0, 1.46, -0.64, 1.27); m.placa(e, 0.06, '#b87848', { x: A - 0.01, ry: PI / 2, curva: 8, de: 'madera' });
  m.pegado(() => { for (const [y, w] of [[0.8, 0.82], [0.95, 1.12], [1.1, 1.22]]) m.caja(0.012, 0.012, w, TABLA_O, { x: A - 0.014, y }); m.tubo([[A - 0.01, 1.27, -0.64], [A - 0.01, 1.37, 0], [A - 0.01, 1.27, 0.64]], 0.035, '#d6a865', { n: 6, tramos: 8, de: 'madera' }); });
  m.en({ x: A - 0.03, ry: -PI / 2 }, () => parche(m, 0.22, 0.98, 0, 1, 0.34, 0.26, RETAZOS[5], 0.1));
  m.cil(0.045, 0.06, 0.95, '#8a5a38', { x: B - 0.03, y: 1.42, rz: -0.16, n: 8, de: 'madera' }).esfera(0.075, ORO, { x: B + 0.05, y: 1.92, n: 9, m: 7, de: 'pintura' });
  // Lo que le falta: un tablón de lata, remachado, y dos parches de lona.
  for (const l of [-1, 1]) { const [x, , z] = casco(0.28, 0.72, 0.04); m.bloque(0.62, 0.3, 0.03, '#8fa0a8', { x, y: 1.06, z: z * l, rx: -0.12 * l, r: 0.012, de: 'metal' }); remaches(m, [...fila([x - 0.27, 1.17, (z + 0.012) * l], [x + 0.27, 1.17, (z + 0.012) * l], 6), ...fila([x - 0.27, 0.95, (z + 0.03) * l], [x + 0.27, 0.95, (z + 0.03) * l], 6)], 0.018, ACERO); parche(m, x + 1.02, 1.03, (casco(0.53, 0.7)[2] + 0.05) * l, l, 0.4, 0.34, RETAZOS[3], 0.1); }
  // Bancas, remos y el salvavidas.
  for (const x of [-1.5, -0.55, 0.45]) m.caja(0.34, 0.05, 1.24, '#d6a865', { x: x - 0.02, y: 1.0, de: 'madera' }).caja(0.3, 0.2, 0.06, TABLA_O, { x, y: 0.9, de: 'madera' });
  for (const l of [-1, 1]) m.en({ x: -0.1, y: 1.36, z: 0.7 * l, rz: 0.06 }, () => { m.cil(0.022, 0.022, 2.3, '#e4c48a', { rz: PI / 2, n: 6, de: 'madera' }).esfera(1, l > 0 ? ROSA : MAR, { x: -1.3, sx: 0.26, sy: 0.085, sz: 0.02, n: 14, m: 8, de: 'pintura' }).caja(0.5, 0.02, 0.05, '#e4c48a', { x: -1.24, de: 'madera' }).cil(0.032, 0.032, 0.09, LANA[1], { x: -0.86, rz: PI / 2, n: 7, de: 'tela' }); });
  m.en({ x: -1.12, y: 1.02, z: 0.79, ry: 0.05 }, () => { for (let k = 0; k < 8; k++) m.pon(new T.TorusGeometry(0.17, 0.05, 6, 4, PI / 4), k % 2 ? CREMA : ROSA, { rz: (k * PI) / 4, de: 'tela' }); });
  // El mástil y su vela de retazos, tendida de toldo hasta la popa.
  m.cil(0.035, 0.05, 1.95, '#c99a5c', { x: 0.98, y: 1.85, n: 8, de: 'madera' }).esfera(0.055, ORO, { x: 0.98, y: 2.86, n: 8, m: 6 }); for (const z of [-0.6, 0.6]) m.cil(0.026, 0.032, 1.2, '#c99a5c', { x: -1.86, y: 1.82, z, n: 7, de: 'madera' }).esfera(0.045, ORO, { x: -1.86, y: 2.45, z, n: 7, m: 5 });
  const tela = (u, w) => { const x = mezcla(-1.98, 0.98, u), a = mezcla(0.78, 0.5, u), s = w * 2 - 1; return [x, mezcla(2.36, 2.62, u) + 0.12 * (1 - s * s) - 0.11 * sin(u * PI) + 0.02 * sin(u * 9 + w * 7), s * a]; };
  const U = 6, V = 4;
  for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
    const P = [], I = [], n = 4, [t, de] = RETAZOS[(i * 3 + j * 5 + 1) % 8]; for (let a = 0; a <= n; a++) for (let b = 0; b <= n; b++) { const p = tela((i + a / n) / U, (j + b / n) / V), f = 0.016 * sin((a / n) * PI) * sin((b / n) * PI); P.push(p[0], p[1] + f, p[2]); }
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const p = a * (n + 1) + b; I.push(p, p + 1, p + n + 1, p + 1, p + n + 2, p + n + 1); }
    const M = P.length / 3, Q = [...P]; for (let k = 0; k < M; k++) Q.push(P[k * 3], P[k * 3 + 1] - 0.02, P[k * 3 + 2]); const J = [...I]; for (let k = 0; k < I.length; k += 3) J.push(I[k] + M, I[k + 2] + M, I[k + 1] + M); // la de arriba y la de abajo
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(Q, 3)); g.setIndex(J); g.computeVertexNormals(); m.pon(g, t, { de });
    if (i) cose(m, (k) => { const p = tela(i / U, (j + k) / V); return [p, [0, 1, 0], [1, 0.05, 0]]; }, 3, { largo: 0.1, r: 0.01 });
    if (j) cose(m, (k) => { const p = tela((i + k) / U, j / V); return [p, [0, 1, 0], [0, 0, 1]]; }, 4, { largo: 0.1, r: 0.01 });
  }
  for (const w of [0, 1]) m.tubo(Array.from({ length: 9 }, (_, k) => tela(k / 8, w)), 0.022, LANA[1], { n: 5, tramos: 16, de: 'tela' });
  for (const u of [0, 1]) m.tubo(Array.from({ length: 5 }, (_, k) => tela(u, k / 4)), 0.022, LANA[1], { n: 5, tramos: 8, de: 'tela' });
  cuerda(m, [[0.98, 2.8, 0], [1.5, 2.3, 0], [B + 0.04, 1.84, 0]], 0.016, LANA, { tramos: 14, n: 5, vuelta: 0.5 });
  // Los faroles: uno que cuelga del toldo y el de popa.
  m.focos = [[-0.5, 2.05, 0, 1.6, 0.95], [-2.1, 1.6, 0, 0.8, 0.9]];
  for (const [x, y, z, k] of [[-0.5, 2.1, 0, 1], [-2.1, 1.62, 0, 1.15]]) { m.cil(0.008, 0.008, 0.2, HIERRO_O, { x, y: y + 0.24, z, n: 4, de: 'metal' }).torno([[0.02, 0.17 * k], [0.09 * k, 0.1 * k], [0.09 * k, 0.085 * k]], LATON, { x, y, z, n: 8, de: 'metal' }).cil(0.08 * k, 0.09 * k, 0.03, LATON, { x, y: y - 0.1 * k, z, n: 8, de: 'metal' }); v.cil(0.062 * k, 0.07 * k, 0.17 * k, '#fff0cc', { x, y, z, n: 8 }); }
  m.cil(0.02, 0.02, 0.42, HIERRO_O, { x: -2.08, y: 1.38, n: 5, de: 'metal' });
  engancha(m, B - 0.02, 1, { fierro: HIERRO_O });
  return { m, v };
}
const BOTON = (c, h) => [0.31, { boton: c, hilo: h }], RADIO = [0.31, { n: 8, rayo: '#8a5230', cubo: LATON }];
/** Quien va en una ventana: detrás del antepecho, de los codos para arriba y de cara a quien mira. `l`, de qué lado. En la última ventana se recuesta hacia adentro: la pared está pegada. */
const enVentana = (como, x, l, ropa, ry = 0, y = 1.12) => ({ como, ropa, hacia: Math.abs(x) > 1.4 ? Math.sign(x * l) : 0, x: Math.abs(x) > 1.4 ? x * 0.965 : x, y, z: 0.36 * l, ry: (l > 0 ? 0 : PI) + ry, alto: 0.88, corta: 26 });
const LUNA = [0.33, { n: 5, rayo: PLATA, llanta: '#3a4552', cubo: '#8ff0e6' }];
export const COCHES = [
  { arma: () => tranvia({ corridas: CORRIDAS }), ejes: [[-1.35, ...RADIO], [1.35, ...RADIO]], gente: [
    enVentana('duerme', -1.03, 1, [['punto', LILA, CREMA], ['bufanda', LILA, CREMA]], 0.12), enVentana('saluda', 1.6, 1, [['capita', ROSA, ORO, VERDE]], -0.08), enVentana('mira', -1.6, 1, [['punto', VERDE, ORO], ['capita', MAR, CREMA, ORO]], 0.08), enVentana('lee', -1.03, -1, [['capita', ORO, LILA], ['libro', VERDE]])] },
  { arma: capsula, ejes: [[-1.32, ...LUNA], [1.32, ...LUNA]], gente: [
    enVentana('mira', -1.06, 1, [['lentes', '#7a4a2c', '#8ff0e6'], ['bufanda', ORO, '#fff1dc']], 0.1, 1.03), enVentana('lee', 1.06, 1, [['capita', '#8fa9bd', '#8ff0e6', LILA], ['libro', MORADA]], -0.05, 1.03), enVentana('saluda', 0, -1, [['lentes', '#4c5a66', '#ffd98a']], 0, 1.03)] },
  { arma: barca, ejes: [[-1.35, ...BOTON(VERDE, CREMA)], [1.35, ...BOTON(ROSA, ORO)]], gente: [
    { como: 'mira', ropa: [['punto', ROSA, CREMA], ['capita', '#3fa9b5', ORO, CREMA]], x: 0.52, y: 1.0, z: 0.14, ry: 0.7, alto: 1.0, corta: 14 }, { como: 'platica', ropa: [['capita', '#8a5fc4', '#fff1dc', ORO]], x: -1.46, y: 1.0, z: -0.24, ry: 0.6, alto: 1.0, corta: 14 }], saluda: ['chiquitin', -0.5, 1.02, 0.26, 0.5, 1.06, ['bufandaVerde']] },
];
export { alumbra, bultos, nivel, pasajeros, TROZOS } from '../tren-piezas.js';
const cada = (t, de, a, c) => { const u = ((t % de) + de) % de; return paso(a, a + 0.7, u) * (1 - paso(c - 0.7, c, u)); };
export const gestos = [
  (t, corre) => { const h = cada(t + 9, 17, 6, 11); return { saluda: h, brazo: -1, gira: 0.35 * (1 - h) - 0.1 * h, cielo: 0.06, mece: 0.15 * corre * sin(t * 2.1) }; },
  (t, corre) => { const h = cada(t + 4, 11, 1, 7); return { sienta: 1, saluda: h, brazo: -1, gira: -0.35 * (1 - h) + 0.2 * h, mece: 0.25 * corre * sin(t * 1.7) }; },
];
