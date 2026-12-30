// (876) El tren del reino: uno de gala, armado como una fila de carrozas. La máquina lleva una sola rueda grande de cada lado, la caldera añil con zunchos de oro y la chimenea alta de corona;
// los coches, la panza curva, las ventanas de arco con su cortina, el techo de pabellón con remates y los banderines de una punta a otra; y al final, el balcón, bajo su dosel. Sin escudos de nadie.
// Toma el lugar de ../tren-vestido.js y da lo mismo.
import * as T from 'three';
import { ACERO, biela, caja, cala, cubierta, embolo, engancha, HP, lustre, pieza, PUERTA, remaches, vidrio, visillo } from '../tren-piezas.js';
import { paso, semilla } from '../util.js';

const { PI, abs, cos, min, sin } = Math;
const ANIL = '#2b468f', NOCHE = '#1b2a56', VINO = '#8a2f45', VINO_O = '#5f1d31', MARFIL = '#efe3c9', ORO = '#d8b26a', ORO_V = '#9c7a45', VIDRIO = '#54799a', TABLA = '#6a4530';
export const MAQUINA = {
  chimenea: [1.62, 3.02], farol: [2.26, 2.24],
  ejes: [[1.98, 0.27, { n: 10, rayo: ORO, llanta: NOCHE, cubo: MARFIL }], [1.34, 0.27, { n: 10, rayo: ORO, llanta: NOCHE, cubo: MARFIL }], [-1.72, 0.29, { n: 10, rayo: ORO, llanta: NOCHE, cubo: MARFIL }], [-2.28, 0.29, { n: 10, rayo: ORO, llanta: NOCHE, cubo: MARFIL }]],
  motriz: { r: 0.72, xs: [0.18], brazo: 0.22, larga: 0.92, op: { n: 18, rayo: ORO, llanta: NOCHE, cubo: MARFIL, an: 0.12, cortes: 34 } },
  va: ['maquinista', -0.9, 0.9, 0.3, 0.5, 1.26],
};
export const bielas = () => ({ larga: (l) => biela(0.92, 0.74 * l, '#b9c0c8', 0.05), embolo: (l) => embolo(0.44, 0.74 * l) });

/** Un filo que sigue unos puntos: el cordón de oro de todo el tren. */
const cordon = (m, p, r = 0.018, c = ORO, o = {}) => m.tubo(p, r, c, { n: 5, tramos: Math.max(4, p.length * 3), tapas: false, de: 'metal', ...o });
/** Un remate torneado: bola, cuello y punta. */
const remate = (m, x, y, z, s = 1, c = ORO) => m.torno([[0.05, 0], [0.06, 0.02], [0.028, 0.05], [0.06, 0.1], [0.066, 0.13], [0.045, 0.17], [0.016, 0.2], [0.022, 0.23], [0, 0.31]].map(([a, b]) => [a * s, b * s]), c, { x, y, z, n: 8, de: 'metal' });
/** Una cenefa de ondas de tela con su filo y una borlita en cada punta: de `a` a `b`, colgada de `y`. */
function cenefa(m, a, b, y, z, l, n, c1, c2, h = 0.1) {
  const w = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const f = new T.Shape(), x = a + (i + 0.5) * w; f.moveTo(-w / 2, 0).lineTo(-w / 2, -h * 0.4).quadraticCurveTo(-w * 0.18, -h * 0.55, 0, -h).quadraticCurveTo(w * 0.18, -h * 0.55, w / 2, -h * 0.4).lineTo(w / 2, 0);
    m.placa(f, 0.018, i % 2 ? c2 : c1, { x, y, z: z - (l > 0 ? 0 : 0.018), curva: 3, de: 'tela' }).pon(new T.OctahedronGeometry(0.02, 0), ORO, { x, y: y - h - 0.012, z, de: 'metal' });
  }
}
/** Los banderines de una cuerda que cuelga entre dos puntas, cada uno un poco vuelto por el viento. */
function banderines(m, [x0, y0, z0], [x1, y1, z1], n, cuelga, az) {
  const p = (k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - cuelga * 4 * k * (1 - k), z0 + (z1 - z0) * k];
  m.tubo([0, 0.25, 0.5, 0.75, 1].map(p), 0.007, ORO_V, { n: 3, tramos: 8, tapas: false, de: 'tela' });
  const f = new T.Shape(); f.moveTo(-0.055, 0).lineTo(0.055, 0).lineTo(0, -0.15).lineTo(-0.055, 0);
  for (let i = 0; i < n; i++) { const [x, y, z] = p((i + 0.5) / n); m.placa(f, 0.008, [VINO, MARFIL, '#3d62b4', ORO][i % 4], { x, y, z, rx: (az() - 0.5) * 0.7, ry: (az() - 0.5) * 0.7, de: 'tela' }); }
}
/** Una farola de carroza: de seis caras, con su corona y su remate. */
function farolito(m, v, x, y, z, s = 1) {
  m.torno([[0.03, 0], [0.075, 0.03], [0.075, 0.045]], ORO, { x, y, z, sx: s, sy: s, sz: s, n: 6, de: 'metal' }).torno([[0.1, 0.22], [0.095, 0.24], [0.045, 0.3], [0.02, 0.33], [0.028, 0.36], [0, 0.4]], ORO, { x, y, z, sx: s, sy: s, sz: s, n: 6, de: 'metal' });
  for (let k = 0; k < 6; k++) { const a = (k / 6) * PI * 2; m.caja(0.012 * s, 0.19 * s, 0.012 * s, ORO_V, { x: x + cos(a) * 0.082 * s, y: y + 0.133 * s, z: z + sin(a) * 0.082 * s, ry: -a, de: 'metal' }); }
  v.cil(0.074 * s, 0.062 * s, 0.17 * s, '#fff0cc', { x, y: y + 0.133 * s, z, n: 6 });
}
/** Un banderín de dos puntas en su asta inclinada. */
function gallardete(m, x, y, z, l, c) {
  m.cil(0.012, 0.014, 0.62, ORO, { x, y: y + 0.3, z, rz: 0.12, n: 5, de: 'metal' }); remate(m, x - 0.036, y + 0.6, z, 0.4);
  const f = new T.Shape(); f.moveTo(0, 0).bezierCurveTo(-0.14, 0.05, -0.26, -0.04, -0.42, 0.02).lineTo(-0.33, -0.08).lineTo(-0.44, -0.19).bezierCurveTo(-0.26, -0.24, -0.14, -0.15, 0, -0.2);
  m.placa(f, 0.012, c, { x: x - 0.03, y: y + 0.56, z, ry: 0.22 * l, curva: 5, de: 'tela' });
}

export function maquina(suelta = false) {
  const m = pieza(), v = pieza(), c = suelta ? pieza() : m, Y = 1.5, B = 0.47, giro = { rz: PI / 2, n: 30, de: 'metal' };
  // El bastidor, con el filo de oro; delante, la viga y un quitapiedras de barrotes, como una reja de jardín.
  for (const l of [-1, 1]) m.caja(4.7, 0.22, 0.07, NOCHE, { x: -0.1, y: 0.66, z: 0.4 * l, de: 'metal' }).caja(4.7, 0.025, 0.08, ORO, { x: -0.1, y: 0.76, z: 0.4 * l, de: 'metal' });
  m.bloque(0.12, 0.3, 1.36, VINO, { x: 2.24, y: 0.68, r: 0.04 }).caja(0.03, 0.025, 1.3, ORO, { x: 2.31, y: 0.8, de: 'metal' }).caja(0.03, 0.025, 1.3, ORO, { x: 2.31, y: 0.57, de: 'metal' });
  m.en({ x: 2.28, y: 0.52 }, () => {
    for (let i = -4; i <= 4; i++) { const p = 0.42 * (1 - (abs(i) / 4) ** 1.6 * 0.75), z = i * 0.14; m.tubo([[0, 0, z], [p * 0.35, -0.06, z * 0.97], [p, -0.38, z * 0.94]], 0.02, ORO, { n: 5, tramos: 5, de: 'metal' }); }
    m.tubo([[0.1, -0.38, -0.54], [0.32, -0.38, -0.3], [0.43, -0.38, 0], [0.32, -0.38, 0.3], [0.1, -0.38, 0.54]], 0.03, NOCHE, { n: 6, tramos: 9, de: 'metal' });
  });
  for (const z of [-0.44, 0.44]) m.cil(0.05, 0.05, 0.14, NOCHE, { x: 2.36, y: 0.69, z, rz: PI / 2, n: 7, de: 'metal' }).torno([[0.115, 0], [0.12, 0.02], [0.06, 0.05], [0, 0.055]], ORO, { x: 2.42, y: 0.69, z, rz: -PI / 2, n: 12, de: 'metal' });
  // La caldera, con sus zunchos; delante, la puerta de marfil con pétalos de oro.
  m.cil(B, B, 1.9, ANIL, { x: 0.52, y: Y, ...giro }).cil(B + 0.02, B + 0.02, 0.56, NOCHE, { x: 1.74, y: Y, ...giro });
  for (const x of [-0.3, 0.16, 0.62, 1.08]) m.cil(B + 0.013, B + 0.013, 0.045, ORO, { x, y: Y, ...giro }).cil(B + 0.007, B + 0.007, 0.09, NOCHE, { x, y: Y, ...giro });
  m.torno([[B + 0.02, -0.03], [B + 0.05, 0], [B + 0.05, 0.05], [B + 0.01, 0.07]], ORO, { x: 1.99, y: Y, rz: -PI / 2, n: 30, de: 'metal' }).cil(B + 0.04, B + 0.04, 0.06, ORO, { x: 1.45, y: Y, ...giro });
  m.torno([[B + 0.01, 0.03], [B - 0.03, 0.07], [0.27, 0.15], [0, 0.19]], MARFIL, { x: 1.99, y: Y, rz: -PI / 2, n: 30, de: 'pintura' });
  for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2 + PI / 8, f = new T.Shape(); f.moveTo(0, 0.06).quadraticCurveTo(0.075, 0.18, 0, 0.33).quadraticCurveTo(-0.075, 0.18, 0, 0.06); m.en({ x: 2.155, y: Y, rx: a }, () => m.placa(f, 0.012, ORO, { ry: PI / 2, rz: 0.0, curva: 5, de: 'metal' })); }
  m.torno([[0.085, 0], [0.09, 0.02], [0.05, 0.05], [0, 0.06]], ORO, { x: 2.16, y: Y, rz: -PI / 2, n: 12, de: 'metal' });
  remaches(m, Array.from({ length: 18 }, (_, k) => { const a = (k / 18) * PI * 2; return [2.045, Y + cos(a) * (B - 0.005), sin(a) * (B - 0.005)]; }), 0.018, ORO);
  // El domo, de gajos, y la campana en su arco.
  m.torno([[0.25, 0], [0.24, 0.05], [0.19, 0.09], [0.215, 0.16], [0.225, 0.28], [0.18, 0.4], [0.09, 0.48], [0.03, 0.52]], [ORO_V, ORO], { x: 0.4, y: Y + 0.4, n: 20, de: 'metal' }); remate(m, 0.4, Y + 0.9, 0, 0.7);
  for (let k = 0; k < 10; k++) { const a = (k / 10) * PI * 2, q = (r, y) => [0.4 + cos(a) * r, Y + 0.4 + y, sin(a) * r]; m.tubo([q(0.222, 0.16), q(0.232, 0.28), q(0.187, 0.4), q(0.09, 0.49)], 0.011, MARFIL, { n: 4, tramos: 6, tapas: false, de: 'metal' }); }
  m.en({ x: 1.06, y: Y + 0.45 }, () => { m.tubo([[0, 0, -0.17], [0, 0.26, -0.15], [0, 0.36, 0], [0, 0.26, 0.15], [0, 0, 0.17]], 0.02, ORO, { n: 6, tramos: 12, de: 'metal' }).torno([[0.115, 0.05], [0.1, 0.09], [0.07, 0.2], [0.035, 0.26], [0, 0.28]], [ORO_V, ORO], { n: 14, de: 'metal' }); remate(m, 0, 0.35, 0, 0.5); });
  // La chimenea: alta, delgada y con corona.
  c.en(suelta ? { y: -0.06 } : { x: 1.62, y: Y + 0.42 }, () => {
    c.torno([[0.25, 0], [0.2, 0.05], [0.135, 0.14], [0.12, 0.24], [0.115, 0.74], [0.125, 0.8]], NOCHE, { n: 18, de: 'metal' });
    c.torno([[0.12, 0.8], [0.155, 0.82], [0.13, 0.86], [0.15, 0.94], [0.25, 1.06], [0.255, 1.09], [0.2, 1.09], [0.12, 0.98], [0, 0.97]], [ORO_V, ORO], { n: 18, de: 'metal' });
    for (let k = 0; k < 9; k++) { const a = (k / 9) * PI * 2; c.pon(new T.ConeGeometry(0.036, 0.11, 5), ORO, { x: cos(a) * 0.228, y: 1.135, z: sin(a) * 0.228, de: 'metal' }); }
    for (const y of [0.26, 0.5]) c.cil(0.135, 0.135, 0.035, ORO, { y, n: 16, de: 'metal' });
  });
  // El farol de adelante: grande, de seis caras, en su repisa.
  m.bloque(0.34, 0.05, 0.4, ORO, { x: 2.08, y: Y + 0.48, r: 0.02, de: 'metal' }); farolito(m, v, 2.1, Y + 0.51, 0, 1.75);
  for (const l of [-1, 1]) {
    // La pasarela sube por encima de la rueda grande: un guardabarros de añil con filo de oro.
    const f = new T.Shape(), g = new T.Shape(), R = 0.8; f.absarc(0, 0, R + 0.02, 0.1, PI - 0.1, false); f.absarc(0, 0, R - 0.03, PI - 0.1, 0.1, true); g.absarc(0, 0, R + 0.05, 0.1, PI - 0.1, false); g.absarc(0, 0, R + 0.005, PI - 0.1, 0.1, true);
    m.placa(f, 0.24, ANIL, { x: 0.18, y: 0.72, z: l > 0 ? 0.47 : -0.71, curva: 16, de: 'metal' }).placa(g, 0.025, ORO, { x: 0.18, y: 0.72, z: l > 0 ? 0.7 : -0.725, curva: 16, de: 'metal' });
    m.caja(1.2, 0.05, 0.28, NOCHE, { x: 1.57, y: 1.0, z: 0.58 * l, de: 'metal' }).caja(1.2, 0.05, 0.02, ORO, { x: 1.57, y: 1.0, z: 0.725 * l, de: 'metal' });
    m.cil(0.16, 0.16, 0.42, ANIL, { x: 1.5, y: 0.72, z: 0.7 * l, rz: PI / 2, n: 14, de: 'metal' });
    for (const x of [1.28, 1.72]) m.cil(0.175, 0.175, 0.04, ORO, { x, y: 0.72, z: 0.7 * l, rz: PI / 2, n: 14, de: 'metal' });
    for (const y of [0.62, 0.82]) m.caja(0.46, 0.028, 0.04, ACERO, { x: 1.06, y, z: 0.74 * l, de: 'metal' });
    cordon(m, [[-0.4, Y + 0.2, 0.5 * l], [0.6, Y + 0.22, 0.49 * l], [1.96, Y + 0.2, 0.52 * l]]); for (const x of [0, 0.7, 1.4]) m.esfera(0.028, ORO, { x, y: Y + 0.21, z: 0.48 * l, n: 6, m: 4, de: 'metal' });
    m.tubo([[0.4, Y + 0.42, 0.17 * l], [0.95, Y + 0.34, 0.4 * l], [1.45, Y + 0.05, 0.56 * l], [1.5, 0.9, 0.6 * l]], 0.032, ORO_V, { n: 5, tramos: 7, tapas: false, de: 'metal' });
    gallardete(m, 2.2, 0.82, 0.58 * l, l, l > 0 ? VINO : '#3d62b4');
    for (const y of [0.36, 0.58]) m.bloque(0.36, 0.035, 0.17, ORO_V, { x: -0.92, y, z: 0.7 * l, r: 0.01, de: 'metal' });
    for (const x of [-1.08, -0.76]) m.caja(0.025, 0.5, 0.025, NOCHE, { x, y: 0.54, z: 0.72 * l, de: 'metal' });
  }
  // La cabina: de carroza, con la panza curva, cortinas de vino recogidas y el techo de pabellón.
  const X = -0.92, L = 1.06, W = 1.34;
  m.bloque(2.0, 0.09, 1.3, NOCHE, { x: -1.42, y: 0.83, r: 0.02, de: 'metal' }).caja(L, 0.05, W, TABLA, { x: X, y: 0.89, de: 'madera' });
  for (const l of [-1, 1]) {
    panza(m, X - L / 2, X + L / 2, 0.86, 1.56, W / 2, l, ANIL); tablero(m, X, 1.22, L - 0.2, 0.42, W / 2 + 0.03, l, MARFIL); talla(m, X, 1.22, (W / 2 + 0.043) * l, l);
    m.bloque(L + 0.06, 0.05, 0.12, ORO, { x: X, y: 1.58, z: (W / 2) * l, r: 0.02, de: 'metal' });
    for (const s of [-1, 1]) m.torno([[0.045, 0], [0.045, 0.04], [0.028, 0.07], [0.034, 0.3], [0.028, 0.56], [0.045, 0.6], [0.045, 0.66]], MARFIL, { x: X + s * (L / 2 - 0.05), y: 1.6, z: (W / 2 - 0.02) * l, n: 7, de: 'madera' });
    m.caja(L, 0.1, 0.07, MARFIL, { x: X, y: 2.27, z: (W / 2 - 0.02) * l, de: 'madera' }); cenefa(m, X - L / 2, X + L / 2, 2.25, (W / 2 + 0.03) * l, l, 5, VINO, VINO);
    cala(m, 0.5, () => m.pon(CORTINA, VINO, { x: X - L / 2 + 0.15, y: 1.9, z: (W / 2 - 0.05) * l, sx: -1.5, sy: 1.1, de: 'tela' }));
  }
  m.caja(0.06, 1.45, W - 0.06, NOCHE, { x: X + L / 2 - 0.03, y: 1.6, de: 'madera' });
  for (const z of [-0.36, 0.36]) { m.torno([[0.15, -0.045], [0.185, -0.045], [0.185, 0.045], [0.15, 0.045]], ORO, { x: X + L / 2 - 0.03, y: 2.02, z, rz: PI / 2, n: 18, de: 'metal' }); vidrio(m, { r: 0.155, x: X + L / 2 + 0.005, y: 2.02, z, ry: PI / 2, c: VIDRIO }); }
  m.focos = [[X, 2.12, 0, 1.3, 1.1], [X + 0.3, 1.15, 0, 0.9, 1.1], ...[-1, 1].map((l) => [X, 1.92, (W / 2) * l, 0.6, 0.2, 0.44, 0.3, l])];
  v.caja(0.02, 0.26, 0.34, '#ff9a3c', { x: X + L / 2 - 0.075, y: 1.16 });
  pabellon(m, { L: L + 0.4, W: W + 0.34, x: X, y: 2.31, c: ANIL, o: NOCHE, alto: 0.4, puntas: false }); remate(m, X, 2.7, 0, 1.15);
  // El ténder: un cofre de vino con carbón, colgaduras y esquinas de oro.
  const Q = -2.02;
  for (const l of [-1, 1]) {
    panza(m, Q - 0.5, Q + 0.5, 0.86, 1.4, W / 2 - 0.01, l, VINO); tablero(m, Q, 1.14, 0.78, 0.32, W / 2 + 0.02, l, VINO_O);
    m.bloque(1.06, 0.06, 0.12, ORO, { x: Q, y: 1.42, z: (W / 2 - 0.02) * l, r: 0.02, de: 'metal' });
    for (const s of [-1, 1]) { m.cil(0.032, 0.032, 0.6, ORO, { x: Q + s * 0.5, y: 1.14, z: (W / 2) * l, n: 6, de: 'metal' }); remate(m, Q + s * 0.5, 1.44, (W / 2) * l, 0.6); }
  }
  m.caja(0.05, 0.56, W - 0.04, VINO, { x: Q - 0.5, y: 1.14, de: 'madera' }).caja(0.96, 0.3, W - 0.1, NOCHE, { x: Q, y: 1.2, de: 'metal' });
  const az = semilla(877), carbon = new T.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 46; i++) { const a = az() * PI * 2, r = az() ** 0.6; m.pon(carbon, az() < 0.5 ? '#2a2d38' : '#3a3e4c', { x: Q + cos(a) * r * 0.42, y: 1.36 + 0.24 * (1 - r * r) + az() * 0.04, z: sin(a) * r * 0.54, s: 0.075 + az() * 0.05, rx: az() * 3, ry: az() * 3, de: 'piedra' }); }
  engancha(m, -2.5, -1, { tope: ORO, fierro: NOCHE });
  return [m, v, c];
}

/** Las ventanas del primer vagón con la cortina corrida: la de junto a la puerta tapa a quien se levanta para bajar (forasteros.js). */
const CORRIDAS = [[1.0, 1], [-1.58, -1]];
/** La panza de una carroza: el costado de `a` a `b`, que abajo se mete y al medio sale. */
function panza(m, a, b, y0, y1, z, l, c, de = 'pintura') {
  const f = new T.Shape(), h = y1 - y0, P = [[0.09, 0], [0.03, h * 0.18], [-0.03, h * 0.46], [-0.025, h * 0.74], [0.01, h]];
  P.forEach(([q, y], i) => f[i ? 'lineTo' : 'moveTo'](-(z - q) * l, y0 + y)); [...P].reverse().forEach(([q, y]) => f.lineTo(-(z - q - 0.05) * l, y0 + y));
  m.placa(f, b - a, c, { x: a, ry: PI / 2, de });
}
/** Un tablero hundido con su moldura de oro y las esquinas metidas. */
function tablero(m, x, y, w, h, z, l, c) {
  const forma = (w1, h1, r) => { const f = new T.Shape(), a = w1 / 2, b = h1 / 2; f.moveTo(-a + r, -b).lineTo(a - r, -b).absarc(a, -b, r, PI, PI / 2, true).lineTo(a, b - r).absarc(a, b, r, -PI / 2, -PI, true).lineTo(-a + r, b).absarc(-a, b, r, 0, -PI / 2, true).lineTo(-a, -b + r).absarc(-a, -b, r, PI / 2, 0, true); return f; };
  m.pegado(() => m.placa(forma(w, h, 0.07), 0.012, ORO, { x, y, z: z * l - 0.006, curva: 3, de: 'metal' }).placa(forma(w - 0.05, h - 0.05, 0.07), 0.018, c, { x, y, z: z * l - 0.009, curva: 3, de: 'pintura' }));
}
/** Lo tallado en el tablero de la cabina: un lucero de ocho puntas entre dos ramas de laurel, de oro. */
function talla(m, x, y, z, l) {
  if (m.lejos) return;
  const e = new T.Shape(); for (let k = 0; k < 16; k++) { const a = (k / 16) * PI * 2 + PI / 2, r = k % 2 ? 0.032 : k % 4 ? 0.075 : 0.115; e[k ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); }
  const h = new T.Shape(); h.moveTo(0, 0).bezierCurveTo(0.022, 0.012, 0.024, 0.045, 0, 0.074).bezierCurveTo(-0.024, 0.045, -0.022, 0.012, 0, 0);
  m.en({ x, y, z, ry: l > 0 ? 0 : PI }, () => m.pegado(() => lustre(m, 2, () => {
    m.placa(e, 0.014, ORO, { bisel: 0.005, curva: 1, de: 'metal' }).esfera(0.022, MARFIL, { z: 0.02, n: 8, m: 5 });
    for (const s of [-1, 1]) {
      m.tubo([[s * 0.13, -0.12, 0.006], [s * 0.26, -0.08, 0.01], [s * 0.35, 0.03, 0.01], [s * 0.345, 0.14, 0.006]], 0.007, ORO_V, { n: 4, tramos: 9, de: 'metal' });
      for (let i = 0; i < 6; i++) for (const q of [-1, 1]) { const k = i / 5, a = -0.35 + k * 1.75; m.placa(h, 0.008, i % 2 ? ORO : ORO_V, { x: s * (0.17 + 0.185 * sin(min(1, k * 1.1) * PI / 2)), y: -0.115 + 0.25 * k ** 1.5, rz: s * (a - PI / 2 + q * 0.75) + (s > 0 ? 0 : 0), z: 0.004, bisel: 0.003, curva: 4, de: 'metal' }); }
    }
  })));
}
/** El techo de pabellón: el alero volado, la curva que sube, la cumbrera y un remate en cada esquina. */
function pabellon(m, { L, W, x = 0, y, c, o, alto = 0.42, puntas = true }) {
  const H = alto, o2 = `#${new T.Color(c).multiplyScalar(0.84).getHexString()}`, cl = `#${new T.Color(c).multiplyScalar(1.14).getHexString()}`, w = W / 2;
  cubierta(m, { L, W, x, y, n: 32, canto: 0.34, perfil: [[0.03, -0.05], [0, 0], [0.05, 0.035], [w * 0.22, H * 0.17], [w * 0.38, H * 0.4], [w * 0.52, H * 0.7], [w * 0.7, H * 0.92], [w * 0.99, H]], tono: (i, k) => (k < 2 ? ORO : k === 5 || i % 4 ? c : cl), de: 'metal' });
  m.caja(L - 0.16, 0.03, W - 0.16, o, { x, y: y - 0.03, de: 'madera' });
  // Las hiladas de lámina en escama y, entre paño y paño, un nervio de oro que sube hasta la cumbrera.
  const P = [[0.05, 0.035], [w * 0.22, H * 0.17], [w * 0.38, H * 0.4], [w * 0.52, H * 0.7], [w * 0.7, H * 0.92]], n = Math.max(1, Math.round((L - 0.5) / 0.86)), en = (k) => { const i = Math.min(P.length - 2, Math.floor(k)), f = k - i; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; };
  if (!m.lejos) m.pegado(() => {
    for (const l of [-1, 1]) {
      for (let i = 0; i <= n; i++) cordon(m, P.map(([q, h]) => [x + (i / n - 0.5) * (L - 2 * q) * 0.8, y + h + 0.03, l * (w - q + 0.025)]), 0.021);
      for (let f = 0; f < 6; f++) { // las escamas
        const [q0, h0] = en(0.35 + f * 0.6), [q1, h1] = en(0.35 + (f + 1) * 0.6), N = Math.round((L * 0.8 - 0.3) / 0.165), LA = (L - q0 - q1) * 0.8 - 0.15, a = Math.atan2(h1 - h0, q1 - q0), e = new T.Shape(), lar = Math.hypot(h1 - h0, q1 - q0) + 0.03;
        e.moveTo(-0.08, lar).lineTo(-0.08, 0.05).quadraticCurveTo(0, -0.045, 0.08, 0.05).lineTo(0.08, lar);
        for (let i = 0; i < N; i++) { const u = Math.min(0.5, Math.max(-0.5, (i + (f % 2) / 2) / (N - 0.5) - 0.5)), tono = (i * 7 + f * 5) % 11; m.placa(e, 0.012, tono === 0 ? cl : tono % 3 ? c : o2, { x: x + u * LA, y: y + h0 + 0.012, z: l * (w - q0 + 0.004), rx: a - PI / 2, ry: l > 0 ? 0 : PI, curva: 3, de: 'pintura' }); }
      }
    }
  });
  if (puntas) for (const s of [-1, 1]) for (const l of [-1, 1]) remate(m, x + s * (L / 2 - 0.13), y + 0.03, l * (w - 0.12), 0.75);
}
/** La cortina de terciopelo, recogida con su cordón. */
const CORTINA = (() => { const f = new T.Shape(); f.moveTo(0.08, 0.28).lineTo(-0.09, 0.28).quadraticCurveTo(0, 0.12, 0.03, -0.06).quadraticCurveTo(0, -0.16, 0.012, -0.28).lineTo(0.08, -0.28).lineTo(0.08, 0.28); return new T.ExtrudeGeometry(f, { depth: 0.022, bevelEnabled: false, curveSegments: 4 }); })();
const VANOS = [-1.58, -1.0, 1.0, 1.58], AV = 0.46, Y4 = [0.76, 1.5, 2.12, 2.26];
/** Ventana de arco: lo de arriba se cierra en redondo, con su marco de oro, la clave y la cortina. */
const ENJUTA = (() => { const f = new T.Shape(), a = AV / 2 + 0.01; f.moveTo(-a, 0.01).lineTo(a, 0.01).lineTo(a, -a).absarc(0, -a, a - 0.012, 0, PI, false).lineTo(-a, 0.01); return f; })();
const ARO = (() => { const f = new T.Shape(), a = AV / 2; f.moveTo(a + 0.035, -0.62).lineTo(a + 0.035, -a).absarc(0, -a, a + 0.035, 0, PI, false).lineTo(-a - 0.035, -0.62).lineTo(-a, -0.62).lineTo(-a, -a).absarc(0, -a, a, PI, 0, true).lineTo(a, -0.62); return f; })();
const marcoDe = (velo) => (m, v, x, l, z) => m.pegado(() => {
  m.placa(ENJUTA, 0.05, MARFIL, { x, y: Y4[2], z: z - 0.025, curva: 7, de: 'pintura' }).placa(ARO, 0.03, ORO, { x, y: Y4[2], z: z + 0.028 * l - (l > 0 ? 0 : 0.03), curva: 7, de: 'metal' });
  m.bloque(AV + 0.14, 0.05, 0.1, ORO, { x, y: Y4[1], z: z + 0.045 * l, r: 0.015, de: 'metal' }).caja(0.05, 0.08, 0.05, ORO, { x, y: Y4[2] + 0.02, z: z + 0.045 * l, de: 'metal' });
  for (const s of [-1, 1]) { cala(m, 0.6, () => m.pon(CORTINA, velo, { x: x + s * 0.155, y: 1.8, z: z - 0.055 * l, sx: s, de: 'tela' })); m.esfera(0.016, ORO, { x: x + s * 0.18, y: 1.74, z: z - 0.02 * l, n: 5, m: 3, de: 'metal' }); }
});
/** Lo que cubre cada tramo ciego: arriba, marfil; abajo, la panza de color con su tablero. */
const paredDe = (c, o) => (m, x, y, w, h, z, l, W) => {
  if (!l) { // las puntas: puerta de paso, con su óvalo de vidrio y dos tableros
    const s = Math.sign(x); m.caja(w, h, W, c, { x, y: y + h / 2, de: 'pintura' });
    for (const q of [-1, 1]) m.torno([[0.05, 0], [0.05, 0.05], [0.032, 0.09], [0.032, h - 0.1], [0.05, h - 0.05], [0.05, h]], ORO, { x: x + s * 0.03, y, z: q * (W / 2 - 0.05), n: 7, de: 'metal' });
    m.en({ x: x + s * 0.035, ry: PI / 2 }, () => { for (const q of [-1, 1]) tablero(m, q * 0.5, y + 0.72, 0.26, 1.16, 0, 1, o); tablero(m, 0, y + 0.4, 0.5, 0.52, 0, 1, o); m.pegado(() => m.torno([[0.17, -0.02], [0.2, -0.02], [0.2, 0.02], [0.17, 0.02], [0.17, -0.02]], ORO, { y: y + 1.02, rx: PI / 2, sz: 1.3, n: 18, de: 'metal' }).cil(0.18, 0.18, 0.02, VIDRIO, { y: y + 1.02, rx: PI / 2, sz: 1.3, n: 18 })); });
    return;
  }
  if (h > 1.2) return; // el hueco de la puerta: lo tapa su hoja
  if (h > 0.7) { panza(m, x - w / 2, x + w / 2, y - 0.02, y + h, 0.695, l, c); tablero(m, x, y + h * 0.5, w - 0.16, h - 0.24, 0.735, l, o); return; }
  m.caja(w, h, 0.05, MARFIL, { x, y: y + h / 2, z, de: 'pintura' });
};
/** El faldón de abajo, que se abre en arco sobre cada rueda. */
function faldon(m, L, c, xs, r) {
  for (const l of [-1, 1]) {
    const f = new T.Shape(), a = L / 2; f.moveTo(-a, 0.8).lineTo(-a, 0.66);
    for (const x of xs) f.lineTo(x - r, 0.56).absarc(x, 0.36, r, PI - 0.5, 0.5, true);
    f.lineTo(a, 0.66).lineTo(a, 0.8).lineTo(-a, 0.8);
    m.placa(f, 0.035, c, { z: 0.635 * l - 0.0175, curva: 9, de: 'pintura' });
    for (const x of xs) cordon(m, Array.from({ length: 7 }, (_, k) => { const q = 0.45 + (k / 6) * (PI - 0.9); return [x + cos(q) * (r + 0.005), 0.36 + sin(q) * (r + 0.005), 0.66 * l]; }), 0.016);
    m.caja(L, 0.03, 0.03, ORO, { y: 0.79, z: 0.665 * l, de: 'metal' });
  }
}
function coche(c, o, velo, { abierto = false, equipaje = false, corridas = [] } = {}) {
  const m = pieza(), v = pieza(), az = semilla(equipaje ? 31 : 32), L = 3.7, W = 1.42;
  for (const l of [-1, 1]) m.caja(4.2, 0.14, 0.08, NOCHE, { y: 0.64, z: 0.4 * l, de: 'metal' });
  m.caja(4.2, 0.05, 1.24, TABLA, { y: 0.73, de: 'madera' });
  faldon(m, L, c, [-1.35, 1.35], 0.42);
  caja(m, v, { L, W, y: Y4, vanos: VANOS, av: AV, pared: paredDe(c, o), marco: marcoDe(velo), abierto, dentro: '#8a5a48', asiento: velo, cielo: '#c9ad78', bultos: ['#7a5236', velo] });
  for (const [x, l] of corridas) visillo(m, x, 2.1, 0.63 * l, 0.46, 0.6, l, velo, { orla: ORO, cala: 0.65 });
  for (const l of [-1, 1]) {
    for (const [a, b] of [[-L / 2, -HP - 0.05], [HP + 0.05, L / 2]]) m.caja(b - a, 0.045, 0.05, ORO, { x: (a + b) / 2, y: 1.48, z: 0.715 * l, de: 'metal' });
    cenefa(m, -L / 2, L / 2, 2.27, 0.735 * l, l, 14, velo, velo, 0.09);
    // La puerta: las jambas torneadas, el dintel en arco y el estribo de dos peldaños.
    for (const s of [-1, 1]) m.caja(0.08, 1.5, 0.07, MARFIL, { x: s * (HP + 0.035), y: 1.5, z: 0.7 * l, de: 'pintura' }).caja(0.022, 1.46, 0.02, ORO, { x: s * (HP + 0.035), y: 1.48, z: 0.742 * l, de: 'metal' });
    m.caja(PUERTA + 0.15, 0.07, 0.07, MARFIL, { y: 2.22, z: 0.7 * l, de: 'pintura' });
    if (!(abierto && l > 0)) hojaDe(m, v, c, o, l, 0.7);
    m.bloque(PUERTA, 0.05, 0.24, ORO_V, { y: 0.6, z: 0.76 * l, r: 0.02, de: 'metal' }).bloque(PUERTA - 0.16, 0.05, 0.2, ORO_V, { y: 0.38, z: 0.8 * l, r: 0.02, de: 'metal' });
    for (const s of [-1, 1]) cordon(m, [[s * 0.56, 0.72, 0.68 * l], [s * 0.6, 0.5, 0.8 * l], [s * 0.5, 0.38, 0.82 * l]], 0.018, NOCHE);
    for (const s of [-1, 1]) farolito(m, v, s * (HP + 0.035), 1.66, 0.8 * l, 0.6);
  }
  for (const s of [-1, 1]) {
    for (const z of [-0.56, -0.28, 0, 0.28, 0.56]) m.torno([[0.028, 0], [0.028, 0.04], [0.014, 0.08], [0.026, 0.22], [0.014, 0.38], [0.024, 0.46]], MARFIL, { x: s * 2.04, y: 0.75, z, n: 6, de: 'madera' });
    m.bloque(0.06, 0.05, 1.24, ORO, { x: s * 2.04, y: 1.24, r: 0.015, de: 'metal' }); engancha(m, s * 2.1, s, { tope: ORO, fierro: NOCHE });
  }
  pabellon(m, { L: 4.2, W: 1.66, y: 2.31, c: equipaje ? ANIL : VINO === c ? VINO : c, o });
  if (equipaje) { // la baranda de los bultos, baja y torneada
    for (const l of [-1, 1]) { m.caja(3.1, 0.03, 0.035, ORO, { y: 2.93, z: 0.5 * l, de: 'metal' }); for (let i = 0; i < 9; i++) m.cil(0.013, 0.02, 0.3, ORO, { x: -1.5 + i * 0.375, y: 2.79, z: 0.5 * l, n: 5, de: 'metal' }); }
    for (let i = 0; i < 5; i++) m.caja(3.1, 0.03, 0.12, TABLA, { y: 2.74, z: -0.4 + i * 0.2, de: 'madera' });
  } else {
    for (const x of [-1.2, 0, 1.2]) remate(m, x, 2.72, 0, x ? 0.9 : 1.3);
    m.tubo([[-1.5, 2.75, 0], [1.5, 2.75, 0]], 0.02, ORO, { n: 5, tramos: 2, de: 'metal' });
    for (const l of [-1, 1]) for (const s of [-1, 1]) banderines(m, [s * 1.97, 2.52, 0.71 * l], [0, 3.05, 0], 8, 0.14, az);
  }
  return { m, v };
}
/** La hoja que se corre: tablero de marfil y vidrio de arco, con su cortina de seda. */
function hojaDe(m, v, c, o, l = 1, z = 0.7) {
  m.caja(PUERTA, 1.46, 0.04, c, { y: 1.48, z: z * l, de: 'pintura' });
  for (const s of [-1, 1]) {
    tablero(m, s * 0.31, 1.12, 0.52, 0.56, z + 0.028, l, o);
    m.pegado(() => m.placa(ARO, 0.02, ORO, { x: s * 0.31, y: 2.12, z: (z + 0.03) * l - 0.01, curva: 7, de: 'metal' }));
    visillo(m, s * 0.31, 2.1, (z + 0.02) * l, AV, 0.6, l, '#f1dfc0', { ondas: 6, hondo: 0.012, orla: ORO }); m.pegado(() => m.placa(ENJUTA, 0.03, c, { x: s * 0.31, y: 2.12, z: (z + (m.lejos ? 0.075 : 0.036)) * l - 0.015, curva: 7, de: 'pintura' }));
  }
  m.caja(0.05, 1.4, 0.03, ORO, { y: 1.47, z: (z + 0.03) * l, de: 'metal' }).cil(0.022, 0.022, 0.18, ORO, { x: 0.5, y: 1.44, z: (z + 0.07) * l, n: 6, de: 'metal' });
}
export function hoja() { const m = pieza(), v = pieza(); hojaDe(m, v, ANIL, NOCHE, 1, 0.74); return [m, v]; }
export const abierto = () => { const { m, v } = coche(ANIL, NOCHE, VINO, { abierto: true, corridas: CORRIDAS }); return [m, v]; };

/** El último: medio salón y, atrás, el balcón con balaustres de marfil bajo un dosel de terciopelo. */
function balcon() {
  const m = pieza(), v = pieza(), az = semilla(34), L = 4.1, W = 1.42, S = 1.56;
  for (const l of [-1, 1]) m.caja(4.2, 0.14, 0.08, NOCHE, { y: 0.64, z: 0.4 * l, de: 'metal' });
  m.caja(L, 0.07, 1.36, TABLA, { y: 0.74, de: 'madera' }).caja(2.3, 0.02, 0.9, VINO, { x: -0.85, y: 0.785, de: 'tela' });
  faldon(m, L, ANIL, [-1.35, 1.35], 0.42);
  // El salón, adelante.
  m.en({ x: 1.23 }, () => v.en({ x: 1.23 }, () => {
    const p = paredDe(ANIL, NOCHE); caja(m, v, { L: S, W, y: Y4, vanos: [-0.38, 0.38], av: AV, pared: p, marco: marcoDe(VINO), puerta: false, dentro: '#8a5a48', asiento: VINO, cielo: '#c9ad78', bultos: ['#7a5236', VINO] });
    for (const l of [-1, 1]) { m.caja(S, 0.045, 0.05, ORO, { y: 1.48, z: 0.715 * l, de: 'metal' }); cenefa(m, -S / 2, S / 2, 2.27, 0.735 * l, l, 6, VINO, VINO, 0.09); }
    pabellon(m, { L: S + 0.34, W: 1.66, y: 2.31, c: ANIL, o: NOCHE });
    remate(m, 0, 2.72, 0, 1.2);
  }));
  // La barandilla de balaustres.
  const balaustre = (x, z) => m.torno([[0.04, 0], [0.04, 0.04], [0.02, 0.08], [0.042, 0.2], [0.02, 0.33], [0.034, 0.38]], MARFIL, { x, y: 0.78, z, n: 7, de: 'madera' });
  for (const l of [-1, 1]) { for (let i = 0; i < 12; i++) balaustre(-1.92 + i * 0.2, 0.63 * l); m.bloque(2.5, 0.07, 0.13, ORO, { x: -0.8, y: 1.19, z: 0.63 * l, r: 0.025, de: 'metal' }); }
  for (let i = 0; i < 6; i++) balaustre(-1.99, -0.5 + i * 0.2);
  m.bloque(0.13, 0.07, 1.38, ORO, { x: -1.99, y: 1.19, r: 0.025, de: 'metal' });
  // Las columnas salomónicas y el dosel.
  for (const x of [-1.95, -0.78, 0.36]) for (const l of [-1, 1]) {
    m.bloque(0.13, 0.12, 0.13, ORO, { x, y: 1.26, z: 0.63 * l, r: 0.02, de: 'metal' }).cil(0.03, 0.03, 0.9, MARFIL, { x, y: 1.76, z: 0.63 * l, n: 8, de: 'madera' }).bloque(0.12, 0.08, 0.12, ORO, { x, y: 2.23, z: 0.63 * l, r: 0.02, de: 'metal' });
    m.tubo(Array.from({ length: 15 }, (_, k) => { const a = k * 0.9, y = 1.33 + (k / 14) * 0.85; return [x + cos(a) * 0.036, y, 0.63 * l + sin(a) * 0.036]; }), 0.012, ORO, { n: 4, tramos: 28, tapas: false, de: 'metal' });
  }
  const A = -2.13, Z = 0.5, LD = Z - A;
  cubierta(m, { L: LD, W: 1.6, x: (A + Z) / 2, y: 2.3, n: 32, canto: 0.3, perfil: [[0.02, -0.05], [0, 0], [0.03, 0.03], [0.14, 0.09], [0.3, 0.2], [0.46, 0.38], [0.62, 0.5], [0.79, 0.54]], tono: (i, k) => (k < 2 ? ORO : i % 2 ? VINO : '#a03a52'), de: 'tela' });
  m.caja(LD - 0.1, 0.03, 1.5, MARFIL, { x: (A + Z) / 2, y: 2.27, de: 'tela' }); remate(m, (A + Z) / 2, 2.83, 0, 1.5);
  for (const l of [-1, 1]) cenefa(m, A + 0.03, Z, 2.27, 0.78 * l, l, 10, VINO, MARFIL, 0.15);
  m.en({ x: A + 0.03, ry: PI / 2 }, () => cenefa(m, -0.76, 0.76, 2.27, 0, -1, 6, VINO, MARFIL, 0.15));
  for (const s of [-1, 1]) for (const x of [A + 0.1, Z - 0.1]) remate(m, x, 2.33, 0.7 * s, 0.7);
  for (const l of [-1, 1]) banderines(m, [A + 0.1, 2.5, 0.68 * l], [(A + Z) / 2, 3.1, 0], 6, 0.1, az);
  // Los sillones, de respaldo alto, y las luces.
  for (const x of [-1.55, -0.35]) for (const z of [-0.3, 0.3]) m.en({ x, z }, () => { m.bloque(0.34, 0.2, 0.46, VINO, { y: 0.93, r: 0.05, de: 'tela' }).bloque(0.09, 0.5, 0.46, VINO, { x: -0.2, y: 1.18, r: 0.04, de: 'tela' }).bloque(0.1, 0.04, 0.5, ORO, { x: -0.2, y: 1.44, r: 0.015, de: 'metal' }); for (const s of [-1, 1]) m.bloque(0.3, 0.05, 0.05, ORO, { y: 1.1, z: 0.23 * s, r: 0.015, de: 'metal' }); });
  for (const x of [-1.36, -0.2]) { m.cil(0.01, 0.01, 0.12, ORO, { x, y: 2.2, n: 4, de: 'metal' }); farolito(m, v, x, 1.86, 0, 0.72); }
  farolito(m, v, -2.08, 1.24, 0, 0.8); v.esfera(0.05, '#ff6a4a', { x: -2.09, y: 1.1, n: 7, m: 5 });
  engancha(m, 2.08, 1, { tope: ORO, fierro: NOCHE });
  return { m, v };
}
const RUEDA = [0.33, { n: 12, rayo: ORO, llanta: NOCHE, cubo: MARFIL }], EJES = [[-1.35, ...RUEDA], [1.35, ...RUEDA]];
/** Quien va en una ventana: detrás del antepecho, de los codos para arriba y de cara a quien mira. `l`, de qué lado. En la última ventana se recuesta hacia adentro: la pared está pegada. */
const enVentana = (como, x, l, ropa, ry = 0) => ({ como, ropa, hacia: Math.abs(x) > 1.4 ? Math.sign(x * l) : 0, x: Math.abs(x) > 1.4 ? x * 0.965 : x, y: 1.18, z: 0.36 * l, ry: (l > 0 ? 0 : PI) + ry, alto: 0.87, corta: 30 });
export const COCHES = [
  { arma: () => coche(ANIL, NOCHE, VINO, { corridas: CORRIDAS }), ejes: EJES, gente: [
    enVentana('mira', -1.0, 1, [['boina', '#8a2f45', '#fff4e0'], ['capita', '#8a2f45', ORO, MARFIL]], 0.06), enVentana('saluda', 1.58, 1, [['capita', '#e2ad45', '#fff1dc', VINO]], -0.06), enVentana('lee', -1.0, -1, [['capita', '#3d62b4', ORO, MARFIL], ['libro', NOCHE]])] },
  { arma: () => coche(VINO, VINO_O, ANIL, { equipaje: true, corridas: [[-1.0, 1], [1.58, -1]] }), ejes: EJES, gente: [
    enVentana('lee', -1.58, 1, [['boina', '#3d62b4', '#f6d9a0'], ['capita', '#3d62b4', ORO, MARFIL], ['libro', '#8a2f45']], 0.1), enVentana('duerme', 1.0, 1, [['bufanda', '#efe3c9', '#8a2f45'], ['punto', '#5b3f86', '#efe3c9']], 0.05), enVentana('saluda', -1.0, -1, [['boina', '#2f6f5b', '#fff4e0']])] },
  { arma: balcon, ejes: EJES, gente: [
    enVentana('platica', 1.61, 1, [['capita', '#e2ad45', '#fff1dc', NOCHE]], 0.1), { como: 'mira', ropa: [['boina', '#8a2f45', '#fff4e0'], ['capita', '#8a2f45', ORO, MARFIL]], x: -1.5, y: 1.0, z: -0.26, ry: 0.5, alto: 1.0, corta: 14 }], saluda: ['chiquitin', -0.3, 1.02, 0.28, 0.5, 1.06, ['bufandaVerde']] },
];
export { alumbra, bultos, eje, nivel, pasajeros, TROZOS } from '../tren-piezas.js';
const cada = (t, de, a, c) => { const u = ((t % de) + de) % de; return paso(a, a + 0.7, u) * (1 - paso(c - 0.7, c, u)); };
export const gestos = [
  (t, corre) => { const h = cada(t + 9, 17, 6, 11); return { saluda: h, brazo: -1, gira: 0.35 * (1 - h) - 0.1 * h, cielo: 0.06, mece: 0.15 * corre * sin(t * 2.1) }; },
  (t, corre) => { const h = cada(t + 4, 11, 1, 7); return { sienta: 1, saluda: h, brazo: -1, gira: -0.35 * (1 - h) + 0.2 * h, mece: 0.25 * corre * sin(t * 1.7) }; },
];
