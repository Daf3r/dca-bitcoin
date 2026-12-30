// (876) El tren del valle: un vapor de montaña, de los que suben despacio. La máquina quema leña y la lleva en su carbonera; detrás van el coche de tablas, el de equipaje y, al final, uno
// abierto, con toldo y bancas, desde donde saludan. Va en su propio archivo (aparte.js: «tren-vestido»): cada mapa tiene el suyo y ninguno pesa en la portada.
import * as T from 'three';
import { ACERO, biela, boveda, caja, cala, embolo, engancha, fila, HOLLIN, HP, LATON, LATON_V, lustre, pieza, PUERTA, remaches, vidrio, visillo } from './tren-piezas.js';
import { paso, semilla } from './util.js';

const { PI, cos, sin } = Math;
const VERDE = '#1f5f5c', VERDE_O = '#17433f', ROJO = '#b8402c', ROJO_O = '#7c2a20', CREMA = '#ecd9ae', TABLA = '#a4683a', TABLA_O = '#6d4226', VIDRIO = '#4c7f8a';
/** Lo que tren.js necesita saber de la máquina. `motriz`: las ruedas que llevan biela. */
export const MAQUINA = {
  chimenea: [1.62, 2.86], farol: [2.2, 2.06],
  ejes: [[1.93, 0.25, { n: 8, rayo: ROJO }], [-1.72, 0.27, { n: 7, rayo: ROJO }], [-2.26, 0.27, { n: 7, rayo: ROJO }]],
  motriz: { r: 0.45, xs: [-0.35, 0.68], brazo: 0.17, cruceta: 1.02, z: 0.68, op: { n: 11, rayo: ROJO, cortes: 24 } },
  va: ['maquinista', -0.9, 0.88, 0.3, 0.5, 1.26],
};
export const bielas = () => ({ junta: (l) => biela(1.03, 0.68 * l), larga: (l) => biela(1.22, 0.755 * l, '#a7afb8', 0.045), embolo: (l) => embolo(0.5, 0.755 * l) });

export function maquina(suelta = false) {
  const m = pieza(), v = pieza(), c = suelta ? pieza() : m, az = semilla(876), Y = 1.42;
  // El bastidor, con su viga roja delante y el quitapiedras de listones.
  for (const l of [-1, 1]) m.caja(4.5, 0.24, 0.07, HOLLIN, { x: -0.12, y: 0.62, z: 0.4 * l, de: 'metal' });
  m.bloque(0.12, 0.3, 1.36, ROJO, { x: 2.12, y: 0.66, r: 0.03 }); remaches(m, [...fila([2.19, 0.74, -0.58], [2.19, 0.74, 0.58], 7)], 0.022, CREMA);
  m.en({ x: 2.2, y: 0.5 }, () => {
    for (let i = -4; i <= 4; i++) { const z = i * 0.145, p = 0.5 * (1 - (Math.abs(i) / 4) ** 1.4 * 0.72); m.pon(new T.CylinderGeometry(0.02, 0.026, Math.hypot(p, 0.4), 5), ROJO_O, { x: p / 2, y: -0.2, z: z * 0.92, rz: Math.atan2(p, 0.4), de: 'metal' }); }
    m.tubo([[0.14, -0.4, -0.55], [0.4, -0.4, -0.28], [0.5, -0.4, 0], [0.4, -0.4, 0.28], [0.14, -0.4, 0.55]], 0.03, ROJO, { n: 5, tramos: 8, tapas: false });
  });
  for (const z of [-0.44, 0.44]) m.cil(0.05, 0.05, 0.16, HOLLIN, { x: 2.24, y: 0.7, z, rz: PI / 2, n: 7, de: 'metal' }).cil(0.11, 0.11, 0.04, LATON, { x: 2.33, y: 0.7, z, rz: PI / 2, n: 11, de: 'metal' });
  // La caldera, un poco cónica, con sus flejes de latón gastado; delante, la caja de humos y su puerta.
  m.cil(0.5, 0.55, 1.85, VERDE, { x: 0.55, y: Y, rz: PI / 2, n: 30, de: 'metal' }).cil(0.56, 0.56, 0.56, HOLLIN, { x: 1.7, y: Y, rz: PI / 2, n: 30, de: 'metal' });
  for (const [x, r] of [[-0.22, 0.558], [0.3, 0.54], [0.82, 0.525], [1.36, 0.575], [1.98, 0.575]]) m.cil(r, r, 0.055, x > 1.3 ? HOLLIN : LATON, { x, y: Y, rz: PI / 2, n: 30, de: 'metal' });
  m.torno([[0.5, 0], [0.49, 0.05], [0.3, 0.12], [0, 0.15]], '#30353f', { x: 1.98, y: Y, rz: -PI / 2, n: 28, de: 'metal' }).cil(0.07, 0.07, 0.07, LATON, { x: 2.14, y: Y, rz: PI / 2, n: 9, de: 'metal' });
  m.caja(0.03, 0.05, 0.62, ACERO, { x: 2.09, y: Y + 0.12, z: -0.06, de: 'metal' }).caja(0.03, 0.05, 0.62, ACERO, { x: 2.09, y: Y - 0.12, z: -0.06, de: 'metal' });
  remaches(m, Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * PI * 2; return [2.02, Y + cos(a) * 0.52, sin(a) * 0.52]; }), 0.022, ACERO);
  for (const x of [1.45, 1.92]) remaches(m, Array.from({ length: 13 }, (_, k) => { const a = -1.9 + (k / 12) * 3.8; return [x, Y + cos(a) * 0.572, sin(a) * 0.572]; }), 0.018, ACERO);
  // Lo de arriba: el arenero, el domo del vapor, la válvula, la campana y el silbato.
  m.torno([[0.29, 0], [0.27, 0.05], [0.24, 0.1], [0.24, 0.26], [0.19, 0.38], [0.08, 0.44], [0, 0.45]], [LATON_V, LATON], { x: 0.05, y: Y + 0.46, n: 18, de: 'metal' });
  m.torno([[0.25, 0], [0.21, 0.07], [0.21, 0.2], [0.14, 0.31], [0, 0.35]], VERDE_O, { x: 1.06, y: Y + 0.45, n: 16, de: 'metal' }).cil(0.225, 0.225, 0.035, LATON, { x: 1.06, y: Y + 0.66, n: 16, de: 'metal' });
  m.en({ x: 0.57, y: Y + 0.5 }, () => { for (const z of [-0.13, 0.13]) m.caja(0.04, 0.3, 0.03, LATON_V, { y: 0.15, z, de: 'metal' }); m.torno([[0.12, 0.02], [0.105, 0.06], [0.07, 0.18], [0.03, 0.23], [0, 0.24]], LATON, { y: 0.02, n: 12, de: 'metal' }).cil(0.015, 0.015, 0.3, LATON_V, { y: 0.27, rx: PI / 2, n: 5, de: 'metal' }); });
  m.cil(0.03, 0.03, 0.26, LATON, { x: -0.3, y: Y + 0.68, z: 0.14, n: 6, de: 'metal' }).cil(0.05, 0.05, 0.07, LATON, { x: -0.3, y: Y + 0.84, z: 0.14, n: 8, de: 'metal' });
  // La chimenea de bala, la de las máquinas de leña: abre arriba para atajar las chispas.
  c.en(suelta ? { y: -0.06 } : { x: 1.62, y: Y + 0.46 }, () => {
    c.torno([[0.25, 0], [0.2, 0.08], [0.15, 0.13], [0.15, 0.36], [0.2, 0.44], [0.36, 0.74], [0.365, 0.8], [0.27, 0.93], [0.25, 0.98], [0.2, 0.98], [0.19, 0.86], [0, 0.84]], [HOLLIN, '#3a3f49'], { n: 20, de: 'metal' });
    c.cil(0.378, 0.378, 0.045, LATON, { y: 0.77, n: 20, de: 'metal' }).cil(0.265, 0.265, 0.035, ACERO, { y: 0.965, n: 18, de: 'metal' }).cil(0.17, 0.17, 0.05, LATON_V, { y: 0.15, n: 14, de: 'metal' });
  });
  // El farol grande, en su repisa.
  m.bloque(0.26, 0.05, 0.36, HOLLIN, { x: 2.0, y: Y + 0.52, r: 0.01, de: 'metal' }).bloque(0.26, 0.3, 0.32, ROJO, { x: 2.0, y: Y + 0.7, r: 0.04 }).torno([[0.17, 0], [0.19, 0.03], [0.19, 0.09], [0.16, 0.1]], LATON, { x: 2.1, y: Y + 0.7, rz: -PI / 2, n: 14, de: 'metal' }).cil(0.05, 0.08, 0.1, HOLLIN, { x: 2.0, y: Y + 0.9, n: 8, de: 'metal' });
  v.torno([[0.15, 0], [0.115, 0.014], [0.11, 0.008], [0.066, 0.024], [0.06, 0.018], [0, 0.034]], ['#ffcf7e', '#fffdf2'], { x: 2.18, y: Y + 0.7, rz: -PI / 2, n: 20 }); // el lente, a gradas

  // A los lados: la pasarela con su filo, los estribos, el cilindro, el pasamanos y los tubos.
  for (const l of [-1, 1]) {
    m.caja(2.35, 0.05, 0.26, HOLLIN, { x: 0.86, y: 1.0, z: 0.6 * l, de: 'metal' }).caja(2.37, 0.05, 0.02, LATON, { x: 0.86, y: 1.0, z: 0.735 * l, de: 'metal' });
    // Las bocas de las ruedas, sobre la pasarela.
    for (const x of [-0.35, 0.68]) { const f = new T.Shape(); f.absarc(0, 0, 0.53, 0.35, PI - 0.35, false); f.absarc(0, 0, 0.48, PI - 0.35, 0.35, true); m.placa(f, 0.2, VERDE_O, { x, y: 0.6, z: l > 0 ? 0.5 : -0.7, curva: 9, de: 'metal' }); }
    m.cil(0.165, 0.165, 0.44, VERDE_O, { x: 1.42, y: 0.47, z: 0.685 * l, rz: PI / 2, n: 14, de: 'metal' });
    m.bloque(0.42, 0.34, 0.2, HOLLIN, { x: 1.42, y: 0.74, z: 0.56 * l, r: 0.04, de: 'metal' });
    for (const x of [1.19, 1.65]) m.cil(0.178, 0.178, 0.04, LATON, { x, y: 0.47, z: 0.685 * l, rz: PI / 2, n: 14, de: 'metal' });
    for (const y of [0.36, 0.555]) m.caja(0.5, 0.03, 0.04, ACERO, { x: 0.96, y, z: 0.755 * l, de: 'metal' });
    m.tubo([[-0.3, Y + 0.22, 0.58 * l], [0.6, Y + 0.24, 0.575 * l], [1.9, Y + 0.22, 0.6 * l]], 0.018, LATON, { n: 5, tramos: 4, tapas: false });
    for (const x of [-0.2, 0.55, 1.3]) m.cil(0.014, 0.014, 0.1, LATON_V, { x, y: Y + 0.22, z: 0.54 * l, rx: PI / 2, n: 4, de: 'metal' });
    m.tubo([[1.06, Y + 0.5, 0.18 * l], [1.2, Y + 0.32, 0.5 * l], [1.4, Y - 0.1, 0.62 * l], [1.42, 0.86, 0.62 * l]], 0.035, LATON_V, { n: 5, tramos: 7, tapas: false });
    for (const y of [0.34, 0.56]) m.caja(0.34, 0.035, 0.16, HOLLIN, { x: -0.9, y, z: 0.68 * l, de: 'metal' });
    for (const x of [-1.05, -0.75]) m.caja(0.03, 0.5, 0.03, HOLLIN, { x, y: 0.52, z: 0.72 * l, de: 'metal' });
  }
  // La cabina: antepecho de tablas, el vano grande, la pared de adelante con sus dos ojos y el techo curvo con canal.
  const X = -0.92, L = 1.02, W = 1.34;
  m.bloque(1.9, 0.09, 1.3, HOLLIN, { x: -1.4, y: 0.8, r: 0.02, de: 'metal' }).caja(L, 0.05, W, TABLA_O, { x: X, y: 0.87 });
  for (const l of [-1, 1]) {
    for (let i = 0; i < 6; i++) m.caja(L / 6 - 0.012, 0.7, 0.05, i % 2 ? ROJO : '#a83a28', { x: X - L / 2 + ((i + 0.5) * L) / 6, y: 1.22, z: (W / 2) * l, de: 'madera' });
    m.bloque(L + 0.06, 0.06, 0.12, LATON, { x: X, y: 1.59, z: (W / 2) * l, r: 0.02, de: 'metal' });
    for (const s of [-1, 1]) m.caja(0.09, 0.62, 0.07, ROJO, { x: X + s * (L / 2 - 0.045), y: 1.9, z: (W / 2 - 0.01) * l, de: 'madera' });
    m.caja(L, 0.12, 0.07, ROJO, { x: X, y: 2.2, z: (W / 2 - 0.01) * l, de: 'madera' }); remaches(m, fila([X - 0.42, 2.2, (W / 2 + 0.03) * l], [X + 0.42, 2.2, (W / 2 + 0.03) * l], 6), 0.018, CREMA);
    m.caja(0.03, 0.6, 0.03, LATON, { x: X + L / 2 + 0.05, y: 1.5, z: (W / 2 + 0.03) * l, de: 'metal' });
  }
  m.caja(0.06, 1.5, W - 0.06, ROJO_O, { x: X + L / 2 - 0.03, y: 1.55, de: 'madera' });
  for (const z of [-0.36, 0.36]) { m.torno([[0.15, -0.045], [0.18, -0.045], [0.18, 0.045], [0.15, 0.045]], LATON, { x: X + L / 2 - 0.03, y: 1.98, z, rz: PI / 2, n: 18, de: 'metal' }); vidrio(m, { r: 0.155, x: X + L / 2 + 0.005, y: 1.98, z, ry: PI / 2, c: VIDRIO }); } // los ojos
  m.focos = [[X, 2.1, 0, 1.3, 1.1], [X + 0.3, 1.15, 0, 0.9, 1.1], ...[-1, 1].map((l) => [X, 1.9, (W / 2) * l, 0.6, 0.2, 0.42, 0.3, l])];
  v.caja(0.02, 0.26, 0.34, '#ff9a3c', { x: X + L / 2 - 0.075, y: 1.14 }); // la boca del fogón
  boveda(m, { L: L + 0.44, W: W + 0.34, y: 2.24, h: 0.24, n: 3, tono: (i) => (i % 2 ? '#2d323c' : HOLLIN), x: X, cortes: 8, de: 'metal', junta: ACERO });
  for (const l of [-1, 1]) m.caja(L + 0.46, 0.06, 0.05, LATON_V, { x: X, y: 2.24, z: (W / 2 + 0.17) * l, de: 'metal' });
  m.bloque(0.3, 0.09, 0.4, HOLLIN, { x: X, y: 2.5, r: 0.02, de: 'metal' });
  // La carbonera, con la leña cruzada: se le ven las puntas cortadas.
  m.bloque(0.98, 0.52, W - 0.02, VERDE, { x: -1.98, y: 1.1, r: 0.05, de: 'metal' }).bloque(1.02, 0.06, W + 0.04, LATON, { x: -1.98, y: 1.37, r: 0.02, de: 'metal' });
  for (const l of [-1, 1]) remaches(m, [...fila([-2.4, 1.3, (W / 2) * l], [-1.56, 1.3, (W / 2) * l], 7), ...fila([-2.4, 0.9, (W / 2) * l], [-1.56, 0.9, (W / 2) * l], 7)], 0.02, LATON);
  for (const [n, y] of [[5, 1.49], [4, 1.66], [3, 1.82], [2, 1.96]]) for (let i = 0; i < n; i++) {
    const x = -1.98 + (i - (n - 1) / 2) * 0.185 + (az() - 0.5) * 0.02, r = 0.088 + az() * 0.012, z = (az() - 0.5) * 0.09;
    m.cil(r, r, 1.12, i % 2 ? '#6b4a33' : '#7d573b', { x, y, z, rx: PI / 2, n: 8, de: 'madera' }).cil(r * 0.82, r * 0.82, 1.15, az() < 0.5 ? '#d8ab6c' : '#c99a5c', { x, y, z, rx: PI / 2, n: 8, de: 'madera' });
  }
  engancha(m, -2.42, -1);
  return [m, v, c];
}

/** Las ventanas del primer vagón con la cortina corrida: la de junto a la puerta tapa a quien se levanta para bajar (forasteros.js). */
const CORRIDAS = [[1.02, 1], [1.59, -1]];
/** Tablas de pie, cada una de su tono, con la rendija oscura entre una y otra. */
const tablas = (a, b, az) => (m, x, y, w, h, z, l, W) => {
  if (!l) { m.caja(w, h, W, a, { x, y: y + h / 2, de: 'madera' }); return; }
  if (m.lejos) { m.caja(w, h, 0.05, a, { x, y: y + h / 2, z, de: 'madera' }); return; }
  const n = Math.max(1, Math.round(w / 0.17));
  m.caja(w, h, 0.03, b, { x, y: y + h / 2, z: z - 0.02 * l, de: 'madera' });
  if (h < 0.3) { m.caja(w, h, 0.05, a, { x, y: y + h / 2, z, de: 'madera' }); return; }
  const c = new T.Color(a);
  for (let i = 0; i < n; i++) m.caja(w / n - 0.012, h, 0.055, `#${c.clone().multiplyScalar(0.9 + az() * 0.2).getHexString()}`, { x: x - w / 2 + ((i + 0.5) * w) / n, y: y + h / 2, z, de: 'madera' });
};
/** Una cortina recogida: ancha arriba, ceñida por el lazo. */
const CORTINA = (() => { const f = new T.Shape(); f.moveTo(0.07, 0.27).lineTo(-0.07, 0.27).quadraticCurveTo(0.02, 0.1, 0.035, -0.04).quadraticCurveTo(0.01, -0.14, 0.02, -0.27).lineTo(0.07, -0.27).lineTo(0.07, 0.27); return new T.ExtrudeGeometry(f, { depth: 0.012, bevelEnabled: false, curveSegments: 3 }); })();
const VANOS = [-1.59, -1.02, 1.02, 1.59], AV = 0.46, Y4 = [0.74, 1.5, 2.06, 2.2];
/** El marco de cada ventana, con su cortinita corrida. */
const marcoDe = (c) => (m, v, x, l, z) => {
  m.pegado(() => {
    for (const s of [-1, 1]) m.caja(0.035, 0.58, 0.03, c, { x: x + s * (AV / 2), y: 1.78, z: z + 0.035 * l, de: 'madera' });
    m.caja(AV + 0.08, 0.05, 0.08, c, { x, y: 1.5, z: z + 0.045 * l, de: 'madera' }).caja(AV + 0.04, 0.035, 0.03, c, { x, y: 2.05, z: z + 0.035 * l, de: 'madera' }).caja(AV, 0.02, 0.02, c, { x, y: 1.9, z, de: 'madera' });
    cala(m, 0.7, () => { for (const s of [-1, 1]) m.pon(CORTINA, '#e6cf9f', { x: x + s * 0.16, y: 1.78, z: z - 0.05 * l, sx: s, de: 'tela' }); });
  });
};
function coche(color, oscuro, { abierto = false, equipaje = false, corridas = [] } = {}) {
  const m = pieza(), v = pieza(), az = semilla(equipaje ? 21 : 12), L = 3.72, W = 1.36;
  for (const l of [-1, 1]) m.caja(4.2, 0.16, 0.08, HOLLIN, { y: 0.62, z: 0.42 * l, de: 'metal' }).caja(L + 0.1, 0.1, 0.06, oscuro, { y: 0.72, z: 0.66 * l, de: 'madera' });
  m.caja(4.2, 0.05, 1.26, TABLA_O, { y: 0.71 });
  caja(m, v, { L, W, y: Y4, vanos: VANOS, av: AV, pared: tablas(color, oscuro, az), marco: marcoDe(CREMA), abierto });
  for (const [x, l] of corridas) visillo(m, x, 2.05, 0.61 * l, 0.47, 0.56, l, '#e6cf9f', { orla: '#b8402c' });
  // Molduras de latón, el rótulo sin letras y los tirantes de abajo.
  for (const l of [-1, 1]) {
    for (const [a, b] of abierto && l > 0 ? [[-L / 2, -HP], [HP, L / 2]] : [[-L / 2, L / 2]]) m.pegado(() => m.caja(b - a, 0.04, 0.025, LATON, { x: (a + b) / 2, y: 1.42, z: 0.695 * l, de: 'metal' }).caja(b - a, 0.03, 0.025, LATON, { x: (a + b) / 2, y: 0.84, z: 0.695 * l, de: 'metal' }));
    m.tubo([[-1.3, 0.56, 0.4 * l], [-0.45, 0.4, 0.4 * l], [0.45, 0.4, 0.4 * l], [1.3, 0.56, 0.4 * l]], 0.022, ACERO, { n: 4, tramos: 6, tapas: false });
    m.caja(PUERTA, 0.05, 0.24, TABLA_O, { y: 0.6, z: 0.76 * l }).caja(PUERTA - 0.2, 0.04, 0.18, HOLLIN, { y: 0.36, z: 0.78 * l, de: 'metal' });
    for (const s of [-1, 1]) m.caja(0.03, 0.3, 0.03, HOLLIN, { x: s * 0.5, y: 0.48, z: 0.76 * l, de: 'metal' });
    // La puerta: marco, tablero hundido, ventanita y manija.
    for (const s of [-1, 1]) m.caja(0.07, 1.46, 0.05, oscuro, { x: s * (HP + 0.03), y: 1.47, z: 0.68 * l, de: 'madera' });
    m.caja(PUERTA + 0.13, 0.07, 0.05, oscuro, { y: 2.18, z: 0.68 * l, de: 'madera' });
    if (!(abierto && l > 0)) hojaDe(m, v, color, oscuro, l);
    for (const s of [-1, 1]) m.caja(0.025, 0.6, 0.025, LATON, { x: s * (HP + 0.09), y: 1.3, z: 0.73 * l, de: 'metal' });
  }
  // Los balconcitos de las puntas, con su baranda y su farolito.
  for (const s of [-1, 1]) {
    for (const z of [-0.56, -0.2, 0.2, 0.56]) m.caja(0.03, 0.5, 0.03, HOLLIN, { x: s * 2.06, y: 0.98, z, de: 'metal' });
    m.caja(0.045, 0.045, 1.2, LATON, { x: s * 2.06, y: 1.24, de: 'metal' });
    engancha(m, s * 2.1, s);
  }
  // El techo: curvo, de láminas, con canal; encima, la linterna de vidrios o la baranda del equipaje.
  boveda(m, { L: 4.24, W: 1.62, y: 2.2, h: 0.2, n: 7, tono: (i) => (i % 2 ? oscuro : `#${new T.Color(oscuro).multiplyScalar(0.86).getHexString()}`), cortes: 7, de: 'metal', junta: oscuro });
  for (const l of [-1, 1]) m.caja(4.26, 0.055, 0.05, LATON_V, { y: 2.2, z: 0.81 * l, de: 'metal' }).cil(0.022, 0.022, 0.6, LATON_V, { x: 1.92, y: 1.9, z: 0.76 * l, n: 5, de: 'metal' });
  if (equipaje) {
    for (const l of [-1, 1]) { m.caja(3.3, 0.03, 0.03, LATON, { y: 2.6, z: 0.56 * l, de: 'metal' }); for (let i = 0; i < 6; i++) m.caja(0.025, 0.26, 0.025, LATON, { x: -1.65 + i * 0.66, y: 2.48, z: 0.56 * l, de: 'metal' }); }
    for (let i = 0; i < 5; i++) m.caja(3.3, 0.03, 0.12, TABLA, { y: 2.42, z: -0.4 + i * 0.2 });
  } else {
    m.bloque(3.0, 0.2, 0.66, CREMA, { y: 2.46, r: 0.03, de: 'madera' }); boveda(m, { L: 3.16, W: 0.84, y: 2.55, h: 0.09, n: 1, tono: () => oscuro, cortes: 5, de: 'metal' });
    for (const l of [-1, 1]) for (let i = 0; i < 8; i++) { vidrio(m, { w: 0.25, h: 0.12, x: -1.22 + i * 0.35, y: 2.47, z: 0.337 * l, ry: l > 0 ? 0 : PI, c: VIDRIO, cala: 0.95, n: 2 }); m.caja(0.03, 0.15, 0.03, CREMA, { x: -1.22 + (i + 0.5) * 0.35, y: 2.47, z: 0.335 * l, de: 'madera' }); }
    m.focos.push(...[-1.1, 0, 1.1].map((x) => [x, 2.43, 0, 0.62, 0.95]));
  }
  return { m, v };
}
/** La puerta que se corre. */
function hojaDe(m, v, color, oscuro, l = 1, z = 0.685) {
  m.caja(PUERTA, 1.42, 0.04, oscuro, { y: 1.46, z: z * l, de: 'madera' });
  for (const s of [-1, 1]) m.caja(0.52, 0.62, 0.04, color, { x: s * 0.31, y: 1.1, z: (z + 0.018) * l, de: 'madera' });
  m.caja(PUERTA - 0.06, 0.06, 0.05, color, { y: 1.52, z: (z + 0.018) * l, de: 'madera' }).caja(PUERTA - 0.06, 0.07, 0.05, color, { y: 2.11, z: (z + 0.018) * l, de: 'madera' }).caja(0.07, 0.6, 0.05, color, { y: 1.82, z: (z + 0.018) * l, de: 'madera' });
  for (const s of [-1, 1]) { m.caja(0.07, 0.6, 0.05, color, { x: s * 0.57, y: 1.82, z: (z + 0.018) * l, de: 'madera' }); visillo(m, s * 0.29, 2.07, (z + 0.03) * l, 0.47, 0.54, l, CREMA, { ondas: 6, hondo: 0.01, orla: '#c9a565' }); }
  m.cil(0.02, 0.02, 0.16, LATON, { x: 0.5, y: 1.4, z: (z + 0.06) * l, n: 5, de: 'metal' });
}
export function hoja() { const m = pieza(), v = pieza(); hojaDe(m, v, '#c24a34', '#8f2f2a', 1, 0.735); return [m, v]; }
export const abierto = () => { const { m, v } = coche('#c24a34', '#8f2f2a', { abierto: true, corridas: CORRIDAS }); return [m, v]; };

/** El de paseo: tablas bajas, bancas, seis postes y el toldo a rayas con su fleco; atrás, el farol de cola. */
function dePaseo() {
  const m = pieza(), v = pieza(), az = semilla(33), L = 4.1, AZ = '#1f6f78', AZ_O = '#154a52', tb = tablas(AZ, AZ_O, az);
  for (const l of [-1, 1]) m.caja(4.2, 0.16, 0.08, HOLLIN, { y: 0.62, z: 0.42 * l, de: 'metal' });
  m.caja(L, 0.07, 1.36, TABLA_O, { y: 0.73 });
  for (let i = 0; i < 7; i++) m.caja(L - 0.06, 0.03, 0.17, i % 2 ? TABLA : '#96603a', { y: 0.78, z: -0.57 + i * 0.19 });
  for (const l of [-1, 1]) { tb(m, 0, 0.76, L, 0.42, 0.66 * l, l); m.bloque(L + 0.06, 0.06, 0.12, LATON, { y: 1.2, z: 0.66 * l, r: 0.02, de: 'metal' }).caja(L - 0.5, 0.045, 0.2, TABLA_O, { y: 0.5, z: 0.74 * l }); for (const x of [-1.5, 0, 1.5]) m.caja(0.03, 0.26, 0.03, HOLLIN, { x, y: 0.62, z: 0.72 * l, de: 'metal' }); }
  for (const s of [-1, 1]) { m.caja(0.05, 0.42, 1.3, AZ, { x: s * (L / 2 - 0.03), y: 0.97, de: 'madera' }).bloque(0.1, 0.06, 1.36, LATON, { x: s * (L / 2 - 0.03), y: 1.2, r: 0.02, de: 'metal' }); engancha(m, s * 2.08, s); }
  // Bancas de tablillas, de lado a lado, todas viendo hacia adelante.
  for (const x of [-1.45, -0.45, 0.55, 1.5]) m.en({ x }, () => { for (let k = 0; k < 3; k++) m.caja(0.11, 0.03, 1.2, TABLA, { x: -0.13 + k * 0.13, y: 1.04 }).caja(0.03, 0.1, 1.2, TABLA, { x: -0.24 - k * 0.015, y: 1.14 + k * 0.13 }); for (const z of [-0.5, 0.5]) m.caja(0.3, 0.26, 0.04, HOLLIN, { x: -0.02, y: 0.91, z, de: 'metal' }); });
  // Los postes torneados y el toldo.
  for (const x of [-1.95, 0.02, 1.95]) for (const z of [-0.63, 0.63]) m.cil(0.028, 0.034, 1.1, CREMA, { x, y: 1.76, z, n: 6, de: 'madera' }).cil(0.055, 0.055, 0.05, LATON, { x, y: 1.3, z, n: 7, de: 'metal' }).esfera(0.05, LATON, { x, y: 2.2, z, n: 6, m: 4 });
  for (const l of [-1, 1]) m.caja(L + 0.02, 0.05, 0.05, TABLA_O, { y: 2.28, z: 0.63 * l });
  const F = 14, R = '#c8452f', tono = (i) => (i % 2 ? CREMA : R);
  boveda(m, { L: 4.34, W: 1.6, y: 2.29, h: 0.26, n: F, tono, cortes: 7, grueso: 0.03, de: 'tela' });
  for (const l of [-1, 1]) for (let i = 0; i < F; i++) { const w = 4.34 / F, f = new T.Shape(); f.moveTo(-w / 2, 0.02).lineTo(-w / 2, -0.07).absarc(0, -0.07, w / 2, PI, PI * 2, false).lineTo(w / 2, 0.02); m.placa(f, 0.02, tono(i), { x: -2.17 + (i + 0.5) * w, y: 2.29, z: 0.8 * l - 0.01, curva: 5, de: 'tela' }); }
  // Los farolitos que cuelgan del toldo y el de cola.
  m.focos = [-0.98, 0.98].map((x) => [x, 2.2, 0, 1.55, 0.95]);
  for (const x of [-0.98, 0.98]) { m.cil(0.012, 0.012, 0.1, HOLLIN, { x, y: 2.4, n: 4, de: 'metal' }).cil(0.03, 0.09, 0.06, LATON_V, { x, y: 2.33, n: 8, de: 'metal' }); v.esfera(0.075, '#fff0cc', { x, y: 2.26, n: 8, m: 5 }); }
  m.bloque(0.14, 0.2, 0.16, ROJO, { x: -2.12, y: 1.36, z: 0.46, r: 0.03 }).cil(0.03, 0.07, 0.06, LATON_V, { x: -2.12, y: 1.49, z: 0.46, n: 7, de: 'metal' });
  v.cil(0.06, 0.06, 0.03, '#ff6a4a', { x: -2.2, y: 1.37, z: 0.46, rz: PI / 2, n: 9 });
  return { m, v };
}
const RUEDA = [0.31, { n: 8, rayo: '#9c3a29' }], EJES = [[-1.35, ...RUEDA], [1.35, ...RUEDA]];
/** Quien va en una ventana: detrás del antepecho, de los codos para arriba y de cara a quien mira. `l`, de qué lado. En la última ventana se recuesta hacia adentro: la pared está pegada. */
const enVentana = (como, x, l, ropa, ry = 0) => ({ como, ropa, hacia: Math.abs(x) > 1.4 ? Math.sign(x * l) : 0, x: Math.abs(x) > 1.4 ? x * 0.965 : x, y: 1.18, z: 0.36 * l, ry: (l > 0 ? 0 : PI) + ry, alto: 0.86, corta: 30 });
/** Los tres vagones, del primero al último: en el primero está la puerta y encima del segundo va el equipaje. `gente`, la que va quieta adentro; `saluda`, uno de verdad. */
export const COCHES = [
  { arma: () => coche('#c24a34', '#8f2f2a', { corridas: CORRIDAS }), ejes: EJES, gente: [
    enVentana('saluda', -1.59, 1, [['paja', '#ecd7a4', '#b83a2e'], ['capita', '#e9b93c', '#fff1dc']], 0.08), enVentana('lee', 1.59, 1, [['capita', '#3f78c4', '#dfe9f6'], ['libro', '#8a2f45']], -0.1), enVentana('mira', -1.02, -1, [['bufanda', '#2f8f5b', '#fff1dc']])] },
  { arma: () => coche('#2b8a7e', '#155f58', { equipaje: true, corridas: [[1.59, 1], [-1.59, -1]] }), ejes: EJES, gente: [
    enVentana('duerme', -1.02, 1, [['punto', '#d9382f', '#fff1dc'], ['bufanda', '#d9382f', '#fff1dc']], 0.12), enVentana('mira', 1.02, 1, [['capita', '#c0563f', '#f6d9a0', '#2f8f5b']], 0.1), enVentana('saluda', 1.02, -1, [['paja', '#dcc48c', '#2b6f86']])] },
  { arma: dePaseo, ejes: EJES, gente: [
    { como: 'platica', ropa: [['paja', '#ecd7a4', '#2b6f86'], ['bufanda', '#e9b93c', '#fff1dc']], x: 0.62, y: 0.98, z: 0.3, ry: 0.75, alto: 1.0, corta: 14 }, { como: 'mira', ropa: [['capita', '#8a5fc4', '#fff1dc']], x: -1.42, y: 0.98, z: -0.24, ry: 0.6, alto: 1.0, corta: 14 }], saluda: ['chiquitin', -0.42, 1.0, 0.28, 0.5, 1.06, ['bufandaVerde']] },
];
export { alumbra, bultos, eje, nivel, pasajeros, TROZOS } from './tren-piezas.js';
/** Lo que hace el maquinista y lo que hace quien va atrás: ve la vía, se asoma y, de cuando en cuando, saluda. */
const cada = (t, de, a, c) => { const u = ((t % de) + de) % de; return paso(a, a + 0.7, u) * (1 - paso(c - 0.7, c, u)); };
export const gestos = [
  (t, corre) => { const h = cada(t + 9, 17, 6, 11); return { saluda: h, brazo: -1, gira: 0.35 * (1 - h) - 0.1 * h, cielo: 0.06, mece: 0.15 * corre * sin(t * 2.1) }; },
  (t, corre) => { const h = cada(t + 4, 11, 1, 7); return { sienta: 1, saluda: h, brazo: -1, gira: -0.35 * (1 - h) + 0.2 * h, mece: 0.25 * corre * sin(t * 1.7) }; },
];
