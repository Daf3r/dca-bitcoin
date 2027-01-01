// (941) Lo que llevan y lo que hay en las actividades de la plaza (../en-la-plaza.js), en las islas del cielo: lanchitas de tabla con su vela de lona, la rayuela de banderas de señales cosida en una lona, un bote salvavidas de bañera con su farol al lado, y los instrumentos que salen de un barco.
// Con los mismos nombres y medidas que los del valle; lo que no se nombra aquí es el de siempre.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { AZUL, BRONCE, CORAL, CREMA, LATON, LILA, MIEL, NOGAL, PINO, ROBLE, ROSA, SOGA, SOL, TRIGO, TURQ } from './paleta.js';
import { BARCO as EN_EL_VALLE, bufanda as tejida, correa, enElSuelo, monton, nudo as nudoTejido, tela, toalla as deTela } from '../plaza-cosas.js';
import { RAYUELA } from './plaza-lugares.js';
import { PISO } from './pueblo.js';
import { Modelo, semilla } from './util.js';

export * from '../plaza-cosas.js';

const { PI, abs, cos, floor, max, min, sin } = Math, LADOS = [-1, 1], MADERA = { de: 'madera' }, CABO = { de: 'paja' }, GAJOS = [CORAL, CREMA, TURQ, CREMA, SOL, CREMA], aro = (m, r, g, c, o) => m.pon(new T.TorusGeometry(r, g, 7, 26).rotateX(PI / 2), c, o);
/** Un casco de tablas encimadas, de dos puntas: `l`, medio largo; `w`, medio ancho; `y0` y `y1`, el fondo y la borda en medio; `sube`, lo que alza en las puntas. Da la borda y la pared. */
function bote(l, w, y0, y1, sube) {
  const manga = (d) => w * max(0, 1 - d ** 2.5) ** 0.6, borda = (d) => y1 + sube * d ** 2.4, quilla = (d) => y0 + (y1 - y0) * 0.5 * d ** 4;
  return {
    filo: (k, lado, mas = 0) => { const x = k * 2 - 1, d = abs(x); return [x * (l + mas), borda(d), lado * (manga(d) + mas)]; },
    // Cada tabla monta sobre la de abajo: el labio le hace sombra.
    pared: (dentro) => (u, v) => { const x = u * 2 - 1, d = abs(x), a = (v - 0.5) * PI, t = (abs(a) / (PI / 2)) * 4, labio = (t - floor(t - 1e-6)) * 0.055 * w, c = cos(a), q = max(0, manga(d) + labio * (1 - d ** 6) - dentro); return [x * (l - dentro), borda(d) - (borda(d) - quilla(d) - dentro) * c ** 0.75, sin(a) * q]; },
  };
}

// ── La fuente ──
export const BARCO = { ...EN_EL_VALLE, gorro: 45 }, TONOS = [TURQ, SOL, LILA, CREMA, ROSA];
const LANCHA = bote(0.5, 0.165, 0.01, 0.17, 0.11);
/** La lanchita: el casco se pinta de un color cada una. */
export const casco = (m) => tela(m, 22, 32, LANCHA.pared(0), '#ffffff', 'tabla', 0);
/** Lo que no cambia de color: la borda de cabo, las bancas, el palo y su vela de lona a rayas, con el gallardete. */
export function vela(m) {
  tela(m, 18, 12, LANCHA.pared(0.014), TRIGO, 'tabla', 0);
  for (const l of LADOS) m.tubo(Array.from({ length: 15 }, (_, i) => LANCHA.filo(i / 14, l)), 0.017, SOGA, { n: 6, tramos: 26, de: 'soga' });
  for (const x of [-0.2, 0.17]) m.bloque(0.07, 0.022, 0.27, MIEL, { x, y: 0.15, de: 'madera' });
  m.cil(0.014, 0.019, 0.76, NOGAL, { x: 0.02, y: 0.44, n: 8, de: 'madera' }).tubo([[-0.27, 0.66, 0.02], [0.3, 0.77, 0.02]], 0.014, NOGAL, { n: 6, tramos: 2, de: 'madera' });
  for (let i = 0; i < 5; i++) tela(m, 3, 8, (u, v) => { const k = (i + u) / 5; return [-0.25 + 0.53 * k - 0.05 * v * (1 - k), 0.67 + 0.105 * k - (0.38 + 0.09 * k) * v, 0.03 + 0.085 * sin(PI * min(1, 0.06 + v * 0.94)) * (0.6 + 0.4 * sin(PI * k))]; }, i % 2 ? CREMA : CORAL, 'lona', 0);
  tela(m, 4, 1, (u, v) => [0.02 + 0.16 * u, 0.81 + (v - 0.5) * 0.07 * (1 - u), 0.018 * sin(u * 6)], SOL, 'tela', 0);
}

// ── La rayuela ──
/** Una lona tendida en las tablas: en cada casilla, una bandera de señales cosida; en el cielo, media rosa de los vientos. La sujetan un cabo por cada lado y sus ojales de latón. */
export function rayuela() {
  const X0 = RAYUELA.casillas[0] - 0.95, X1 = RAYUELA.casillas.at(-1) + 1.35, A = 3.3, L = X1 - X0, E = 120, c = document.createElement('canvas'), x = c.getContext('2d'), az = semilla(47), S = 0.7, W = 2 * S * E;
  c.width = Math.round(L * E); c.height = A * E; x.lineCap = x.lineJoin = 'round';
  const px = (v) => (v - X0) * E, pz = (v) => (v + A / 2) * E, pano = (col, ...q) => { x.fillStyle = col; x.fillRect(...q); }, traza = (P) => { x.beginPath(); P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); }, punta = (col, ...P) => { x.fillStyle = col; traza(P); x.fill(); };
  const puntada = (P, col = '#fffaf0', w = 5) => { x.strokeStyle = col; x.lineWidth = w; x.setLineDash([15, 11]); traza(P); x.stroke(); x.setLineDash([]); };
  // La lona: sus paños, cosidos, y el dobladillo.
  pano('#f1e0c2', 0, 0, c.width, c.height);
  for (let i = 1; i < 8; i++) { const a = (i * c.width) / 8; pano('rgba(120,84,48,.16)', a - 9, 0, 18, c.height); puntada([[a - 5, 0], [a - 5, c.height]], 'rgba(122,74,50,.45)', 3); }
  for (const y of [0, c.height - 20]) pano(TURQ, 0, y, c.width, 20);
  // Las banderas: cada una con su dibujo.
  const D = [
    (q, w) => { pano(CREMA, q, q, w, w); x.fillStyle = CORAL; x.beginPath(); x.arc(0, 0, w * 0.4, 0, 7); x.fill(); },
    (q, w) => { pano(SOL, q, q, w / 2, w); pano(TURQ, 0, q, w / 2, w); },
    (q, w) => { for (let i = 0; i < 5; i++) pano(i % 2 ? CREMA : AZUL, q, q + (i * w) / 5, w, w / 5 + 1); },
    (q, w) => { pano(CORAL, q, q, w, w); punta(SOL, [q, q], [-q, q], [q, -q]); },
    (q, w) => { pano(TURQ, q, q, w, w); pano(CREMA, q, -w * 0.15, w, w * 0.3); pano(CREMA, -w * 0.15, q, w * 0.3, w); },
    (q, w) => { for (let i = 0; i < 9; i++) pano(i % 2 ? CREMA : CORAL, q + ((i % 3) * w) / 3, q + (floor(i / 3) * w) / 3, w / 3 + 1, w / 3 + 1); },
    (q, w) => { pano(SOL, q, q, w, w); punta(AZUL, [0, q * 0.86], [-q * 0.86, 0], [0, -q * 0.86], [q * 0.86, 0]); },
    (q, w) => { pano(LILA, q, q, w, w); pano(CREMA, q * 0.62, q * 0.62, w * 0.62, w * 0.62); },
  ];
  const caja = (a, b, n) => {
    x.save(); x.translate(px(a), pz(b)); pano('rgba(70,40,20,.32)', 5 - W / 2, 7 - W / 2, W, W); D[n - 1](-W / 2, W);
    const o = W / 2 - 9; puntada([[-o, -o], [o, -o], [o, o], [-o, o], [-o, -o]], n === 1 || n === 8 ? CORAL : '#fffaf0');
    x.font = '700 122px "Trebuchet MS", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 24; x.strokeStyle = '#fffaf0'; x.strokeText(n, 0, 8); x.fillStyle = AZUL; x.fillText(n, 0, 8); x.restore();
  };
  const [a, b, d, e, f, g] = RAYUELA.casillas;
  caja(a, 0, 1); caja(b, 0, 2); caja(d, 0, 3); caja(e, -0.76, 4); caja(e, 0.76, 5); caja(f, 0, 6); caja(g, -0.76, 7); caja(g, 0.76, 8);
  const X = px(g + 0.72) + 8, Y = pz(0), R = 1.36 * E, en = (t, r) => [X + cos(t) * r, Y + sin(t) * r];
  for (const [k, n, C2] of [[0.72, 4, [SOL, '#dd9f3a']], [1, 5, [CORAL, '#fffaf0']]]) for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) * 0.66; for (const l of [1, 0]) punta(C2[l], [X, Y], en(t, R * k), en(t + (l - 0.5) * 0.66, R * 0.3)); }
  x.strokeStyle = AZUL; x.lineWidth = 9; x.beginPath(); x.arc(X, Y, R * 0.5, -PI / 2, PI / 2); x.stroke();
  // Las arrugas de la lona y el polvo de las pisadas.
  for (let i = 0; i < 46; i++) { const p = az() * c.width, q = az() * c.height, l = 60 + 150 * az(), t = az() * 3; for (const o of [0, 5]) { x.strokeStyle = o ? 'rgba(255,255,255,.2)' : 'rgba(90,56,30,.12)'; x.lineWidth = 7; x.beginPath(); x.moveTo(p, q + o); x.quadraticCurveTo(p + cos(t) * l * 0.5 + 14, q + sin(t) * l * 0.5 + o, p + cos(t) * l, q + sin(t) * l + o); x.stroke(); } }
  for (let i = 0; i < 14000; i++) pano(i % 2 ? 'rgba(255,250,236,.16)' : 'rgba(110,74,44,.14)', az() * c.width, az() * c.height, 1.8, 1.8);
  const suelo = enElSuelo(c, L, A, (X0 + X1) / 2, RAYUELA.z), G = new T.Group(), m = new Modelo(), pinta = suelo.userData.pinta;
  m.chica = 0;
  for (const l of LADOS) {
    const z = RAYUELA.z + l * (A / 2 + 0.07), n = 9;
    m.tubo(Array.from({ length: 2 * n + 1 }, (_, i) => [X0 + (L * i) / (2 * n), PISO + 0.07, z - (i % 2 ? 0 : l * 0.13)]), 0.035, SOGA, { n: 6, tramos: 72, de: 'soga' });
    for (let i = 0; i <= n; i++) aro(m, 0.07, 0.022, LATON, { x: X0 + 0.1 + ((L - 0.2) * i) / n, y: PISO + 0.05, z: z - l * 0.16, de: 'metal' });
  }
  const cabos = enCapa(arma(m));
  G.add(suelo, cabos); G.layers.set(1);
  G.userData.pinta = (k) => { pinta(k); cabos.visible = k > 0.5; };
  return G;
}

// ── El baño ──
const SALVAVIDAS = bote(1.42, 1.06, 0.1, 0.84, 0.24);
/** Un bote salvavidas calzado en la plaza, con su guirnalda de cabo y lleno de espuma. Al lado, un cajón con el jabón, la esponja y el farol de a bordo. */
export function tina(m) {
  const az = semilla(9), { pared, filo } = SALVAVIDAS, p = pared(0), por = (v0, v1) => (u, v) => p(u, v0 + (v1 - v0) * v);
  // De la borda al fondo: la tabla de arriba, crema; las demás, turquesa.
  tela(m, 40, 24, por(0.125, 0.875), TURQ, 'tabla', 0); for (const [v0, v1] of [[0, 0.125], [0.875, 1]]) tela(m, 40, 5, por(v0, v1), CREMA, 'tabla', 0);
  tela(m, 32, 20, pared(0.07), MIEL, 'tabla', 0);
  for (const l of LADOS) {
    m.tubo(Array.from({ length: 21 }, (_, i) => filo(i / 20, l, 0.02)), 0.052, NOGAL, { n: 7, tramos: 44, de: 'madera' });
    // La guirnalda: se agarra de ella quien cae al agua.
    const cuelga = (k) => { const [x, y, z] = filo(0.5 + (k - 0.5) * 0.86, l, 0.075); return [x, y - 0.1 - 0.17 * abs(sin(k * 5 * PI)), z]; };
    m.tubo(Array.from({ length: 41 }, (_, i) => cuelga(i / 40)), 0.026, SOGA, { n: 6, tramos: 80, de: 'soga' }); for (let i = 0; i <= 5; i++) { const [x, y, z] = cuelga(i / 5); m.esfera(0.05, LATON, { x, y, z, n: 8, de: 'metal' }); }
    m.cil(0.05, 0.05, 0.2, NOGAL, { x: 1.43 * l, y: 1.12, n: 8, de: 'madera' }).esfera(0.075, LATON, { x: 1.43 * l, y: 1.24, n: 10, de: 'metal' });
    m.bloque(0.26, 0.2, 1.5, ROBLE, { x: 0.66 * l, y: 0.1, de: 'madera' }); for (const z of LADOS) m.bloque(0.24, 0.3, 0.5, NOGAL, { x: 0.66 * l, y: 0.24, z: 0.5 * z, rx: -0.55 * z, r: 0.03, de: 'madera' });
  }
  m.en({ y: 0.7, sx: 1.2, sz: 0.86 }, () => { m.pon(new T.CircleGeometry(1.03, 32).rotateX(-PI / 2), '#b4e9f0'); m.en({ y: 0.02 }, () => monton(m, 46, 1, 0.05, 0.2, az)); });
  for (let i = 0; i < 9; i++) { const [x, y, z] = filo(0.56 + i * 0.03, 1, 0.02); m.esfera(0.15 * (0.7 + 0.6 * az()), '#ffffff', { x, y: y + 0.03 - 0.07 * (i % 3), z: z + 0.03, n: 9, de: 'algodon' }); }
  for (let i = 0; i < 7; i++) m.esfera(0.13 * (0.6 + 0.6 * az()), '#ffffff', { x: 0.6 + az() * 0.6, y: 0.04, z: 1.3 + az() * 0.3, sy: 0.5, n: 8, de: 'algodon' });
  m.en({ x: 2.25, z: 0.62, ry: -0.5 }, () => {
    m.bloque(0.78, 0.42, 0.54, TRIGO, { y: 0.24, de: 'tabla' }); for (const l of LADOS) { m.bloque(0.84, 0.09, 0.6, MIEL, { y: 0.245 + l * 0.18, de: 'madera' }); for (const z of LADOS) m.bloque(0.1, 0.44, 0.07, NOGAL, { x: 0.36 * l, y: 0.24, z: 0.27 * z, de: 'madera' }); }
    // El farol, de latón, con su asa.
    m.en({ x: 0.17, y: 0.46, z: -0.04 }, () => {
      m.torno([[0, 0], [0.15, 0], [0.15, 0.05], [0.1, 0.08], [0, 0.08]], BRONCE, { n: 16, de: 'metal' }).torno([[0.09, 0.08], [0.115, 0.16], [0.115, 0.24], [0.085, 0.33]], '#ffe9a8', { n: 16 }).torno([[0, 0.48], [0.03, 0.47], [0.05, 0.4], [0.13, 0.35], [0.13, 0.32], [0, 0.32]], LATON, { n: 16, de: 'metal' });
      for (let i = 0; i < 4; i++) { const t = i * 1.571 + 0.5; m.tubo([[cos(t) * 0.125, 0.06, sin(t) * 0.125], [cos(t) * 0.135, 0.2, sin(t) * 0.135], [cos(t) * 0.12, 0.34, sin(t) * 0.12]], 0.011, LATON, { n: 5, tramos: 6 }); }
      m.pon(new T.TorusGeometry(0.085, 0.013, 6, 18), BRONCE, { y: 0.53 });
    });
    m.bloque(0.2, 0.1, 0.14, ROSA, { x: -0.22, y: 0.51, z: 0.1, ry: 0.4, r: 0.045 }).esfera(0.045, '#ffffff', { x: -0.2, y: 0.57, z: 0.12, n: 8 }).esfera(0.11, SOL, { x: -0.16, y: 0.53, z: -0.13, sy: 0.75, n: 12, de: 'corteza' });
  });
}
/** La toalla, con los colores del barco. El origen, en los hombros. */
export const toalla = (m) => deTela(m, [CREMA, TURQ, SOL]);
/** El balde de lona: con su cabo en la boca y en el fondo, y el asa. */
export function cubeta(m) {
  m.chica = 0;
  m.torno([[0, -17], [12, -17], [12.9, -15.5], [14.4, -6], [15.2, 0], [16.4, 9], [17, 12], [15.6, 12.4], [14.6, 9], [11.6, -14], [0, -14.6]], (_x, y) => (y > -7 && y < 1 ? CORAL : '#f7e8cc'), { n: 28, de: 'algodon' });
  for (const [r, y] of [[16.7, 12], [12.9, -15.6]]) aro(m, r, 1.25, SOGA, { y, ...CABO });
  m.tubo([[-16.6, 9, 0], [-17.4, 6, 9], [-9.4, 2.6, 18.2], [0, 1.6, 19.8], [9.4, 2.6, 18.2], [17.4, 6, 9], [16.6, 9, 0]], 1.2, SOGA, { n: 7, tramos: 18, ...CABO });
  for (const l of LADOS) m.esfera(2.1, LATON, { x: 16.6 * l, y: 9, n: 9, de: 'metal' });
}
/** El cepillo de cubierta: mango pintado, con su vuelta de cabo. */
export function cepillo(m) {
  m.chica = 0;
  m.tubo([[0, 0, -10], [0, 0.6, 2], [0, -0.4, 14]], (t) => 2.1 - 0.5 * sin(t * PI), TURQ, { n: 9, tramos: 12, ...MADERA }).bloque(9.6, 4, 15.4, TRIGO, { y: -1, z: 19, r: 1.6, ...MADERA }); for (const z of [9, 10.4]) aro(m, 2.3, 0.75, SOGA, { z, rx: PI / 2 });
  for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) m.cil(1.05, 1.25, 4.6, j % 2 ? '#fff1cf' : '#e8cf9c', { x: (i - 1) * 2.7, y: -4.6, z: 13.6 + j * 2.7, n: 6, de: 'mimbre' });
}
/** El aro de las pompas: de latón, con el mango forrado de cabo. */
export function pompero(m) { m.chica = 0; m.cil(1.1, 1.2, 17, CORAL, { y: 2, n: 9 }).pon(new T.TorusGeometry(5.6, 1, 8, 22), LATON, { y: 15.4, de: 'metal' }); for (let i = 0; i < 4; i++) aro(m, 1.35, 0.5, SOGA, { y: -5.4 + i * 1.1 }); }

// ── La serenata ──
/** El tambor: un barrilito de duelas con aros de latón y su parche amarrado; va en el cuerpo del osito. */
export function tambor(y = 27, z = 37) {
  const m = new Modelo();
  m.en({ y, z, rx: 0.16 }, () => {
    for (let i = 0; i < 14; i++) m.pon(new T.LatheGeometry([[13.4, -9], [15.4, -5], [16.2, 0], [15.4, 5], [13.8, 8.6]].map(([a, b]) => new T.Vector2(a, b)), 2, i * 0.4488, 0.43), i % 2 ? '#cf5d45' : CORAL, MADERA);
    m.cil(13.2, 13, 17, ROBLE, { n: 22 }).cil(15.2, 15.2, 1.6, '#fff4dd', { y: 9.3, n: 26, de: 'cuero' });
    for (const y of [-5.4, 5.2]) aro(m, 15.6, 1, LATON, { y, de: 'metal' });
    aro(m, 15.3, 1.15, SOGA, { y: 9, ...CABO });
    m.tubo(Array.from({ length: 37 }, (_, i) => { const a = (i * PI) / 18, r = i % 2 ? 17 : 15.7; return [cos(a) * r, 7.8 * cos((i * PI) / 2), sin(a) * r]; }), 0.55, CREMA, { n: 5, tramos: 108, tapas: false });
  });
  for (const k of LADOS) m.tubo([[15 * k, y + 6, z - 4], [19 * k, 42, 19], [14 * k, 50, 8]], 1.5, SOGA, { n: 6, tramos: 10, ...CABO });
  return enCapa(arma(m));
}
/** La baqueta: una cabilla de las de amarrar, con la punta forrada. */
export const baqueta = (m) => { m.chica = 0; m.cil(0.85, 1.2, 25, TRIGO, { z: 7, rx: PI / 2, n: 7, ...MADERA }).esfera(1.7, NOGAL, { z: -5.6, sz: 1.3, n: 9 }).esfera(2.8, SOGA, { z: 20, n: 10, ...CABO }); };
/** La maraca: una boya chica, de dos colores, con su mango. */
export const MARACAS = ['#ffffff', '#ffffff'];
export function maraca(m) {
  m.chica = 0;
  m.cil(1.5, 1.7, 26, TRIGO, { y: -2, n: 8, ...MADERA }).esfera(2.5, NOGAL, { y: -15.4, n: 9, ...MADERA });
  for (const [P, c] of [[[[0, 8.6], [2.6, 9], [5.4, 12.4], [6.3, 15.8]], CREMA], [[[6.3, 15.8], [5.6, 18.8], [3.4, 21.8], [1.5, 24]], CORAL]]) m.torno(P, c, { n: 18, ...MADERA });
  aro(m, 6.2, 0.85, SOGA, { y: 15.8, ...CABO }).esfera(1.7, LATON, { y: 24.4, n: 9, de: 'metal' });
}
/** El pandero: un salvavidas con parche y cascabeles. */
export function pandero(m) {
  m.chica = 0;
  m.en({ y: 13 }, () => {
    for (let i = 0; i < 8; i++) m.pon(new T.TorusGeometry(12.9, 2.5, 9, 5, PI / 4).rotateZ(i * PI / 4 + 0.39), i % 2 ? CREMA : CORAL, { sz: 1.15, de: 'algodon' });
    m.pon(new T.CylinderGeometry(11.6, 11.6, 0.8, 28).rotateX(PI / 2), '#fff4dd', { z: 2, de: 'cuero' });
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; aro(m, 2.9, 0.6, SOGA, { x: sin(a) * 12.9, y: cos(a) * 12.9, rz: -a }).esfera(1.5, LATON, { x: sin(a + 0.39) * 15.8, y: cos(a + 0.39) * 15.8, n: 8, de: 'metal' }); }
  });
}
/** La marimba: teclas de duela sobre dos burros, con tubos de latón por debajo y banderines al frente. El origen, en el suelo. */
export function marimba(m) {
  m.chica = 0;
  const N = 9, Y = 34, C = [MIEL, TRIGO, NOGAL];
  for (const l of LADOS) { for (const z of LADOS) m.tubo([[l * 39, 0, z * 13], [l * 35.6, Y - 3, z * 6.6]], 1.8, TURQ, { n: 7, tramos: 2, ...MADERA }); m.bloque(2.6, 3, 20, TURQ, { x: l * 37.2, y: 13, r: 0.8, ...MADERA }); }
  for (const z of [-7.6, 7.6]) m.bloque(78, 3.4, 2.2, ROBLE, { y: Y - 2.6, z, r: 0.8, ...MADERA });
  for (let i = 0; i < N; i++) {
    const x = -32 + i * 8, l = 27 - i * 1.5, h = 17 - i * 1.1;
    m.bloque(6.6, 1.8, l, C[i % 3], { x, y: Y + 1, r: 0.6, ...MADERA }); for (const z of [-7.6, 7.6]) m.esfera(0.8, LATON, { x, y: Y + 2, z, n: 7 });
    m.cil(2.2, 2.2, h, LATON, { x, y: Y - 2 - h / 2, n: 10, de: 'metal' }); aro(m, 2.3, 0.45, BRONCE, { x, y: Y - 2 - h });
  }
  m.tubo([[-38, Y - 3.6, 9.6], [0, Y - 5.4, 10.4], [38, Y - 3.6, 9.6]], 0.6, SOGA, { n: 5, tramos: 10 });
  for (let i = 0; i < 8; i++) { const x = -30.6 + i * 8.7, y = Y - 4.2 - 1.2 * cos(x / 26); tela(m, 2, 3, (u, v) => [x + (u - 0.5) * 7 * (1 - v), y - v * 7.6, 10.3 + 0.6 * sin(v * 3)], GAJOS[i % 6], 'algodon', 0.5); }
}
/** Los platillos: dos tapas de ojo de buey, con su vidrio y sus remaches, y la patita metida en el lazo de cabo. */
export function platillo(m) {
  m.chica = 0;
  m.en({ y: 0.6, z: 4.8, rx: PI / 2 }, () => {
    m.torno([[0, -3.1], [6.4, -2.6], [7.6, -0.6], [11, -0.2], [15.6, 0], [16, 0.7], [15.4, 1.3], [11, 1.1], [8.6, 1.4], [7.9, 0.9]], LATON, { n: 32, de: 'metal' }).torno([[8, 1], [6, 2], [3, 2.7], [0, 2.9]], '#5cc0c6', { n: 20 });
    aro(m, 8.3, 0.7, BRONCE, { y: 1.3 }); for (let i = 0; i < 8; i++) { const a = i * PI / 4; m.esfera(0.95, BRONCE, { x: sin(a) * 12.2, y: 1.2, z: cos(a) * 12.2, n: 7 }); }
  });
  correa(m, SOGA, 'paja');
}

// ── Con Puppy ──
/** La bufanda de marinero, con la punta de cabo. */
const DE_MAR = [AZUL, CREMA, CORAL, CREMA];
export const bufanda = (m, t = DE_MAR) => tejida(m, t), nudo = (m, t = DE_MAR) => nudoTejido(m, t);
export function fleco(m) { m.chica = 0; m.bloque(9, 1.6, 3, AZUL, { r: 0.7, de: 'algodon' }); for (let k = 0; k < 5; k++) { const x = -3.4 + k * 1.7; m.cil(0.55, 0.55, 4.4, SOGA, { x, y: -2.6, n: 6 }).esfera(0.95, SOGA, { x, y: -4.8, n: 7 }); } }
/** La pelota de lona, de gajos, con su costura de cabo. */
export function pelota(m) {
  m.chica = 0;
  GAJOS.forEach((c, i) => { m.pon(new T.SphereGeometry(10, 6, 18, (i * PI) / 3, PI / 3), c, { de: 'algodon' }); if (i < 3) m.en({ ry: (i * PI) / 3 }, () => aro(m, 10, 0.42, PINO, { rx: PI / 2 })); });
  for (const l of LADOS) m.cil(2.5, 2.5, 0.8, LATON, { y: 9.8 * l, n: 14, de: 'metal' });
}
