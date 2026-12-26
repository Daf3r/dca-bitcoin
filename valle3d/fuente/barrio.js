// (631) La parte nueva del pueblo: las casas y los negocios que llegan con cada etapa, su calle y sus faroles. `barrio()` recibe cómo está el pueblo ese día
// (app/static/pueblo-crece.js) y lo arma en una sola malla: por muchas casas que lleve, son tres llamadas de dibujo. Dónde va cada una está en barrio-plano.js;
// las obras de cada seis paradas, en barrio-obras.js; el árbol, en arbol-anios.js; lo que un mapa hace a su modo, en barrio-mundo.js (669). Solo se vuelve a armar cuando algo cambia, que es de un día para otro.
import * as T from 'three';
import { chimeneaDe, cocheDeBomberos, cuerpo, EMPINA, ojo, portal, puntaDeVigia, tejado, torreDeVigia } from './aldea.js';
import { antena } from './antena.js';
import { arbolDeLosAnios } from './arbol-anios.js';
import { OBRAS, PASOS } from '../../app/static/pueblo-crece.js';
import { calleDeNavidad } from './barrio-navidad.js';
import { delMapa } from './barrio-mundo.js';
import { ARBOL, CALLE, CALLE_ARRIBA, CALLE_ULTIMA, CASAS, despeja, enCasa, FAROLES, FAROLES_ULTIMA, pisoDe, SITIOS } from './barrio-plano.js';
import { brillo, halos, prisma, ventana } from './camino.js';
import { LUZ, mate, U } from './materiales.js';
import { farol, follaje, hojasMate, maceta, mata, PISO, puerta } from './pueblo.js';
import { altura } from './terreno.js';
import { tela, viste } from './tinta.js';
import { mezcla, mezclaColor, Modelo, ruido, semilla, tope } from './util.js';

const { PI, sin, cos, min, max, floor, round, abs } = Math;
const MAD = '#a9683a', MADO = '#6e4026', MADC = '#d39a5b', CREMA = '#fff4de', TEAL = '#1f8f8c', ORO = '#ffc94d', ROJO = '#d93a32', HIERRO = '#26364a', TIERRA = '#9a7048', ADOBE = ['#c9774f', '#bf6b45', '#d1845c', '#c4704a'];
/** El marco de las ventanas; y cuánto más abajo que el de teja queda un alero empinado: toldos y marquesinas bajan eso. */
const MARCO = tela('marco', CREMA), BAJA = (EMPINA - 1) * 0.4;
/** Las tejas, con su orilla. Las de más atrás son claras o de otro color: todas de barro, desde la portada se juntaban en una franja roja. */
const TEJAS = {
  barro: [undefined, '#a83c2a'], cafe: [['#8a4a3c', '#7a3d33', '#9a594a', '#6d352c', '#a4685a'], '#5a2b24'], pino: [['#1c8074', '#14695f', '#2b9385', '#0f5a53', '#3ba394'], '#0d4d47'], lila: [['#7a5aa0', '#6c4e92', '#8a6ab0', '#614585', '#9a7ac0'], '#4e3770'],
  azul: [['#3f6fa0', '#376291', '#4a7db0', '#2f5682', '#5a8cbd'], '#27486d'], miel: [['#e2a559', '#d6964a', '#ebb46c', '#c98a40', '#f0c282'], '#a9713a'], musgo: [['#8a9a5c', '#7b8b4f', '#9aaa6c', '#6e7d45', '#a8b67c'], '#56633a'],
};
const los2 = (m, v, q, f) => m.en(q, () => v.en(q, f));

// ── Los letreros ── el dibujo de cada oficio, el mismo en el rótulo del negocio y en el tablero de «quién sigue».
const SIMBOLO = {
  costura: ['#f58aa2', (m) => { for (const a of [-1, 1]) for (const b of [-1, 1]) m.esfera(0.09, '#7a3b4b', { x: a * 0.16, y: b * 0.16, sz: 0.5, n: 10 }); }],
  heladeria: ['#bfeadf', (m) => { m.torno([[0, -0.42], [0.2, 0.02], [0.2, 0.06], [0, 0.06]], '#d99a50', { sz: 0.6, n: 14 }).esfera(0.22, '#ff9db5', { y: 0.16, sz: 0.6, n: 14 }).esfera(0.16, CREMA, { y: 0.36, sz: 0.6, n: 12 }); }],
  floristeria: ['#ffd1dc', (m) => { for (let i = 0; i < 5; i++) m.esfera(0.17, '#ef5a7a', { x: sin(i * 1.257) * 0.23, y: cos(i * 1.257) * 0.23, sz: 0.5, n: 12 }); m.esfera(0.13, ORO, { z: 0.06, n: 12 }); }],
  familia: ['#ffe9a8', (m) => { for (const [x, y, r] of [[0, -0.12, 0.24], [-0.26, 0.12, 0.1], [-0.09, 0.27, 0.1], [0.09, 0.27, 0.1], [0.26, 0.12, 0.1]]) m.esfera(r, '#8a5a34', { x, y, sz: 0.45, n: 14 }); }],
  relojeria: ['#fff6df', (m) => { m.bloque(0.08, 0.36, 0.06, '#3a2430', { y: 0.16, r: 0.02 }).bloque(0.26, 0.08, 0.06, '#3a2430', { x: 0.12, r: 0.02 }).esfera(0.08, ROJO, { z: 0.04, n: 10 }); for (let i = 0; i < 12; i += 3) m.esfera(0.05, '#3a2430', { x: sin(i * 0.5236) * 0.42, y: cos(i * 0.5236) * 0.42, sz: 0.5, n: 8 }); }],
  clinica: ['#ffffff', (m) => m.bloque(0.72, 0.24, 0.1, '#2fa36b', { r: 0.03 }).bloque(0.24, 0.72, 0.1, '#2fa36b', { r: 0.03 })],
  carpinteria: ['#3f6d8f', (m) => m.cil(0.06, 0.06, 0.76, '#f0cf96', { y: -0.07, rz: 0.6, n: 10 }).bloque(0.52, 0.24, 0.12, '#dfe6ea', { x: -0.18, y: 0.21, rz: 0.6, r: 0.04 })],
  radio: ['#ff8f5a', (m) => { m.esfera(0.13, CREMA, { y: 0.12, sz: 0.6, n: 14 }).bloque(0.09, 0.34, 0.08, CREMA, { y: -0.16, r: 0.03 }); for (const r of [0.26, 0.4]) m.pon(new T.TorusGeometry(r, 0.035, 6, 20, 2), CREMA, { y: 0.12, rz: 0.57 }); }],
  bomberos: ['#ffd98a', (m) => m.torno([[0, 0.42], [0.1, 0.2], [0.27, -0.06], [0.24, -0.28], [0, -0.38]], '#e8452f', { sz: 0.5, n: 16 }).torno([[0, 0.1], [0.12, -0.12], [0.1, -0.26], [0, -0.32]], '#ffb03a', { z: 0.08, sz: 0.5, n: 14 })],
  gemelos: ['#bfe3f4', (m) => { for (const s of [-1, 1]) m.esfera(0.2, '#ffffff', { x: s * 0.23, y: -0.03, sz: 0.5, n: 14 }).esfera(0.075, '#ffffff', { x: s * 0.23 - 0.14, y: 0.16, sz: 0.6, n: 8 }).esfera(0.075, '#ffffff', { x: s * 0.23 + 0.14, y: 0.16, sz: 0.6, n: 8 }).esfera(0.04, '#3a2430', { x: s * 0.23, y: -0.04, z: 0.1, n: 8 }); }],
  casa: ['#cfe8c4', (m) => m.bloque(0.5, 0.36, 0.1, '#e98f6f', { y: -0.16, r: 0.02 }).pon(prisma(0.72, 0.36, 0.12), '#a83c2a', { y: 0.02 }).bloque(0.14, 0.22, 0.05, MADO, { y: -0.22, z: 0.06, r: 0.01 })],
  farol: ['#33485b', (m) => m.cil(0.035, 0.05, 0.56, CREMA, { y: -0.14, n: 8 }).cil(0.13, 0.19, 0.24, '#ffd98a', { y: 0.24, n: 6 }).cil(0.04, 0.22, 0.12, CREMA, { y: 0.41, n: 6 })],
};
/** El rótulo redondo, colgado de su brazo delante de la fachada. */
function redondel(m, x, y, z, r, k) {
  const [fondo, dibujo] = SIMBOLO[k];
  m.cil(0.035, 0.035, 0.66, HIERRO, { x, y: y + r * 0.6, z: z - 0.33, rx: PI / 2, n: 6 }).cil(r, r, 0.14, MADC, { x, y, z, rx: PI / 2, n: 34 }).cil(r * 0.86, r * 0.86, 0.18, fondo, { x, y, z, rx: PI / 2, n: 34 });
  m.en({ x, y, z: z + 0.11, s: r / 0.62 }, () => dibujo(m));
}
/** El tablero del lote: dos patas, un techito y el dibujo de quien sigue. */
function tablero(m, x, z, y, k, ry = 0) {
  const [fondo, dibujo] = SIMBOLO[k];
  m.en({ x, y, z, ry }, () => {
    for (const s of [-1, 1]) m.bloque(0.13, 2.5, 0.13, MADO, { x: s * 0.66, y: 0.95, r: 0.03 });
    m.bloque(1.7, 1.24, 0.12, MADC, { y: 1.72, r: 0.06 }).bloque(1.5, 1.05, 0.14, fondo, { y: 1.72, r: 0.05 });
    for (const s of [-1, 1]) m.bloque(1.95, 0.08, 0.36, '#a83c2a', { y: 2.46, z: s * 0.13, rx: s * 0.6, r: 0.02 });
    m.en({ y: 1.72, z: 0.1 }, () => dibujo(m));
  });
}

// ── La casa terminada ──
const techo = (m, { w, d, h, alto, tejas = 'barro', semi }) => m.en({ y: h - 0.02 }, () => tejado(m, w, d, alto, { semi, tonos: TEJAS[tejas][0], orilla: TEJAS[tejas][1] }));
const cimiento = (m, { w, d }) => m.caja(w + 0.12, 3, d + 0.12, '#a89f8d', { y: -1.5 });
/** Por los costados, una ventana y un ojo de buey en el hastial; atrás, la puerta del patio y su ventanita. Se le da la vuelta y es una casa por los cuatro lados. */
function costados(m, v, { w, d, h, alto, madera }, pc = MAD) {
  for (const s of [-1, 1]) {
    ventana(m, v, s * (w / 2 + 0.01), min(1.6, h * 0.55), -0.1, 0.85, 0.9, MARCO, { ry: (s * PI) / 2 });
    if (h > 4.5) ventana(m, v, s * (w / 2 + 0.01), 4.1, -0.1, 0.8, 0.85, MARCO, { ry: (s * PI) / 2 });
    ojo(m, v, s, { w, h, alto, madera });
  }
  m.en({ ry: PI }, () => v.en({ ry: PI }, () => { puerta(m, w * 0.2, d / 2, 0.95, 1.85, pc, { lisa: true }); ventana(m, v, -w * 0.22, 1.6, d / 2 + 0.01, 0.9, 0.85, MARCO); }));
}
function balcon(m, v, x, y, z, w, h, az, flores) {
  ventana(m, v, x, y, z, w, h, MARCO);
  m.bloque(w + 0.45, 0.32, 0.42, '#a8512f', { x, y: y - h / 2 - 0.26, z: z + 0.27, r: 0.06 });
  mata(m, x, y - h / 2 - 0.16, z + 0.29, 0.68, az, flores, 7);
}
/** Toldo de franjas con ondas; cuelga desde (y, z) hacia delante, con sus dos varillas. */
function toldo(m, x, y, z, w, sal, colores) {
  const n = round(w / 0.36) | 1, pw = w / n, a = 0.42;
  for (let i = 0; i < n; i++) {
    const cx = x - w / 2 + (i + 0.5) * pw, c = colores[(i + 1) % 2];
    m.caja(pw, 0.07, sal, c, { x: cx, y: y - (sal / 2) * sin(a), z: z + (sal / 2) * cos(a), rx: a }).cil(pw / 2, pw / 2, 0.07, c, { x: cx, y: y - sal * sin(a) - 0.02, z: z + sal * cos(a), rx: PI / 2, n: 14 });
  }
  for (const s of [-1, 1]) m.tubo([[x + s * (w / 2 - 0.1), y - 1.15, z + 0.05], [x + s * (w / 2 - 0.1), y - sal * sin(a) + 0.02, z + sal * cos(a) - 0.12]], 0.035, HIERRO, { n: 5, tramos: 1 });
}
/** Los postigos cerrados: el negocio está listo, pero falta quien lo abra. */
function postigos(m, x, y, z, w, h, color) {
  for (const s of [-1, 1]) { m.bloque(w / 2 - 0.02, h + 0.1, 0.07, color, { x: x + (s * w) / 4, y, z: z + 0.12, r: 0.025 }); for (let i = 0; i < 4; i++) m.caja(w / 2 - 0.22, 0.05, 0.03, mezclaColor(color, '#3a2a30', 0.22), { x: x + (s * w) / 4, y: y - h * 0.36 + i * h * 0.24, z: z + 0.17 }); }
}

/** Lo propio de cada fachada. `F`, por dónde va; `abierto`, si ya llegó quien la atiende. Sin nadie, no hay nada en la acera. */
const FACHADA = {
  costura(m, v, { F, hal }) {
    portal(m, -1.5, F, 1.05, 2, '#8a5230', { enArco: true });
    ventana(m, v, 1.1, 1.75, F + 0.01, 2.1, 1.5, MARCO);
    toldo(m, 1.1, 2.76 - BAJA, F, 2.7, 0.95, ['#ef7f9c', CREMA]);
    // El maniquí con su vestido, afuera, y dos rollos de tela contra la pared.
    m.en({ x: 3.1, z: F + 0.5 }, () => m.cil(0.06, 0.06, 0.8, MADO, { y: 0.4, n: 8 }).cil(0.34, 0.4, 0.08, MADO, { y: 0.04, n: 16 }).torno([[0, 0.7], [0.62, 0.72], [0.4, 1.3], [0.27, 1.55], [0.38, 1.95], [0.3, 2.2], [0.1, 2.3], [0, 2.3]], '#f58aa2', { n: 24 }).torno([[0.62, 0.72], [0.66, 0.78], [0.6, 0.86]], CREMA, { n: 24 }).torno([[0.3, 1.48], [0.31, 1.56], [0.28, 1.62]], ORO, { n: 20 }).esfera(0.1, MADO, { y: 2.38, n: 10 }));
    for (const [x, c, r] of [[-2.32, '#ffcf4d', 0.05], [-2.36, '#5fa8dc', -0.05]]) m.cil(0.17, 0.17, 1.7, c, { x, y: 0.86, z: F + (r > 0 ? 0.2 : 0.55), rz: r, n: 16 }).cil(0.06, 0.06, 1.86, MADC, { x, y: 0.88, z: F + (r > 0 ? 0.2 : 0.55), rz: r, n: 8 });
    redondel(m, -1.5, 3.25, F + 0.72, 0.6, 'costura');
    hal.push([1.1, 1.8, F + 1, 2.6]);
  },
  relojeria(m, v, { F, hal, az, G }) {
    portal(m, 0, F, 1.1, 2.05, '#5b2a22', { enArco: true });
    for (const s of [-1, 1]) ventana(m, v, s * 1.35, 1.6, F + 0.01, 0.75, 1.05, MARCO);
    m.bloque(4.2, 0.22, 0.5, '#6b4a34', { y: 2.75, z: F + 0.1, r: 0.05 }).cil(1.16, 1.16, 0.2, '#6b4a34', { y: 4.1, z: F + 0.06, rx: PI / 2, n: 40 }).cil(1.02, 1.02, 0.1, ORO, { y: 4.1, z: F + 0.15, rx: PI / 2, n: 40 });
    v.cil(0.93, 0.93, 0.06, '#fff6df', { y: 4.1, z: F + 0.2, rx: PI / 2, n: 40 });
    for (let i = 0; i < 12; i++) m.bloque(0.06, i % 3 ? 0.12 : 0.22, 0.05, '#3a2430', { x: sin(i * 0.5236) * 0.76, y: 4.1 + cos(i * 0.5236) * 0.76, z: F + 0.25, rz: -i * 0.5236, r: 0.01 });
    for (const s of [-1, 1]) maceta(m, s * 1.75, 0, F + 0.55, 0.7, az);
    if (G) G.add(manecillas(m.m.clone().multiply(new T.Matrix4().makeTranslation(0, 4.1, F + 0.29))));
    hal.push([0, 4.1, F + 0.8, 3], [0, 1.7, F + 0.9, 2]);
  },
  carpinteria(m, v, { F, w: W, hal }) {
    // Es un taller abierto por delante: adentro, el banco, tablas en pie y una silla a medio hacer. Afuera, la pila de tablas.
    m.bloque(3, 0.18, 1.1, '#d39a5b', { x: -0.9, y: 1.15, z: -0.9, r: 0.04 });
    for (const a of [-2.2, 0.4]) for (const b of [-1.3, -0.5]) m.bloque(0.18, 1.1, 0.18, '#8a5a34', { x: a, y: 0.6, z: b, r: 0.03 });
    m.bloque(0.7, 0.3, 0.3, '#5f7f95', { x: -1.7, y: 1.4, z: -0.8, r: 0.05 }).bloque(1.7, 0.08, 0.32, '#f0cf96', { x: -0.4, y: 1.29, z: -0.9, ry: 0.2, r: 0.02 });
    for (let i = 0; i < 4; i++) m.bloque(0.34, 2.5 - (i % 2) * 0.4, 0.09, i % 2 ? '#e0b070' : '#d39a5b', { x: 1.5 + i * 0.36, y: 1.3 - (i % 2) * 0.2, z: -1.8, rx: -0.1, r: 0.02 });
    m.en({ x: 2.1, y: 0.14, z: 0.7 }, () => { m.bloque(0.8, 0.1, 0.8, '#e0b070', { y: 0.72, r: 0.03 }).bloque(0.8, 0.5, 0.09, '#e0b070', { y: 1.3, z: -0.36, r: 0.03 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.1, b < 0 ? 1.5 : 0.7, 0.1, '#c98a4a', { x: a * 0.34, y: b < 0 ? 0.76 : 0.35, z: b * 0.34, r: 0.02 }); });
    for (let f = 0; f < 4; f++) for (let i = 0; i < 3 - (f > 2); i++) m.bloque(0.3, 0.14, 2.4, ['#d9a561', '#c98a4a', '#e6bb7c'][(i + f) % 3], { x: -W / 2 - 1.1 + i * 0.33 + (f % 2) * 0.05, y: 0.02 + f * 0.15, z: 0.6 + (f % 2) * 0.1, r: 0.02 });
    m.bloque(0.12, 0.5, 0.12, MADO, { y: 3.4, z: F + 0.3, r: 0.02 });
    redondel(m, 0, 3.9, F + 0.72, 0.72, 'carpinteria');
    v.bloque(0.24, 0.3, 0.24, '#fff0cc', { y: 2.62, z: 0.3, r: 0.06 });
    m.cil(0.02, 0.02, 0.36, HIERRO, { y: 2.92, z: 0.3, n: 5 });
    hal.push([0, 2.5, 0.8, 3.4]);
  },
  heladeria(m, v, { abierto, hal }) {
    const F = 1.6;
    m.bloque(4.1, 1.35, 3.2, tela('mostrador', '#8fd9c8'), { y: 0.68, r: 0.12 }).bloque(4.3, 0.18, 3.5, CREMA, { y: 1.42, r: 0.06 });
    for (const s of [-1, 1]) for (let i = 1; i < 9; i += 2) m.bloque(0.42, 1.2, 0.06, CREMA, { x: -1.76 + i * 0.44, y: 0.68, z: s * (F + 0.02), r: 0.02 });
    for (const x of [-1.85, 1.85]) for (const z of [-1.4, 1.4]) m.cil(0.09, 0.09, 2.1, CREMA, { x, y: 2.4, z, n: 12 });
    // Atrás, la pared con su puertecita; a los lados, media pared, para que se vea quién sirve.
    m.bloque(3.8, 2, 0.14, '#ffd1dc', { y: 2.4, z: -1.45, r: 0.04 }).bloque(0.9, 1.25, 0.07, '#e9738c', { x: 1, y: 0.7, z: -F - 0.03, r: 0.03 }).esfera(0.05, ORO, { x: 0.7, y: 0.75, z: -F - 0.09, n: 8 });
    v.bloque(3.2, 0.12, 0.12, '#fff0cc', { y: 3.2, z: 1.2, r: 0.04 });
    if (abierto) ['#ffb3c7', '#fff3d6', '#8a5a3c', '#bfe6a0', '#ffd23d'].forEach((c, i) => m.cil(0.3, 0.26, 0.24, '#dfe6ea', { x: -1.4 + i * 0.7, y: 1.6, z: 0.9, n: 20 }).esfera(0.27, c, { x: -1.4 + i * 0.7, y: 1.72, z: 0.9, sy: 0.5, n: 18 }));
    else for (const z of [-1, 1]) for (let i = 0; i < 9; i++) m.bloque(3.6, 0.19, 0.06, i % 2 ? '#f6b9c6' : '#ffd1dc', { y: 1.62 + i * 0.2, z: z * 1.4, r: 0.02 }); // la cortina, abajo
    m.bloque(4.5, 0.34, 3.7, tela('marquesina', '#e9738c'), { y: 3.5, r: 0.12 });
    delMapa().nieva?.(m);
    for (const ry of [0, PI]) m.en({ ry }, () => toldo(m, 0, 3.46, F + 0.2, 4.3, ry ? 0.6 : 1.05, [tela('marquesina', '#e9738c'), tela('marquesina', CREMA)]));
    m.torno([[0, 3.62], [0.16, 3.66], [0.86, 5.6], [0.92, 5.74], [0, 5.74]], (x, y, z) => ((floor(Math.atan2(z, x) * 3.2 + y * 3.4) + floor(Math.atan2(z, x) * 3.2 - y * 3.4)) % 2 ? '#e0a457' : '#c98538'), { n: 40 });
    m.esfera(1.02, '#ffb3c7', { y: 6.2, sy: 0.92, n: 30 }).esfera(0.88, '#fff3d6', { x: -0.06, y: 7.4, n: 28 }).esfera(0.26, ROJO, { x: 0.05, y: 8.35, n: 16 });
    for (let i = 0; i < 7; i++) m.esfera(0.24, '#ffb3c7', { x: cos(i * 0.9) * 0.86, y: 5.66 - (i % 2) * 0.12, z: sin(i * 0.9) * 0.86, sy: 1.3, n: 12 });
    hal.push([0, 2.6, F + 0.8, 3.2]);
  },
  floristeria(m, v, { F, abierto, hal, az }) {
    portal(m, 1.6, F, 1.05, 2, '#3f8f5a', { enArco: true });
    ventana(m, v, -0.9, 1.75, F + 0.01, 2.6, 1.5, MARCO);
    redondel(m, 1.6, 3.25, F + 0.72, 0.6, 'floristeria');
    if (!abierto) { postigos(m, -0.9, 1.75, F, 2.6, 1.5, '#6fae83'); return; }
    toldo(m, -0.9, 2.76 - BAJA, F, 3.2, 1, ['#f2a03c', CREMA]);
    m.bloque(3.4, 0.16, 0.7, MADC, { x: -0.9, y: 0.72, z: F + 0.75, r: 0.04 }).bloque(3.4, 0.16, 0.7, MADC, { x: -0.9, y: 0.24, z: F + 1.35, r: 0.04 });
    for (const x of [-2.4, 0.6]) m.bloque(0.12, 0.7, 0.5, MADO, { x, y: 0.35, z: F + 0.75, r: 0.02 }).bloque(0.12, 0.26, 0.5, MADO, { x, y: 0.1, z: F + 1.35, r: 0.02 });
    const P = [['#ff93c4', '#ffd86b', '#ffffff'], ['#f0574a', '#ffb35c', '#ffd86b'], ['#b98ae0', '#f7a6c8', '#ffffff'], ['#ffd86b', '#ffffff', '#ff8f7a']];
    for (let f = 0; f < 2; f++) for (let i = 0; i < 5; i++) { const x = -2.2 + i * 0.65, y = f ? 0.32 : 0.8, z = F + (f ? 1.35 : 0.75); m.torno([[0, 0], [0.19, 0], [0.25, 0.34], [0.2, 0.36], [0, 0.32]], '#c9673a', { x, y, z, n: 16 }); mata(m, x, y + 0.34, z, 0.62, az, P[(i + f) % 4], 7); }
    maceta(m, 2.95, 0, F + 0.4, 1.1, az);
    hal.push([-0.9, 1.9, F + 1, 2.8]);
  },
  clinica(m, v, { F, hal, az }) {
    portal(m, 0, F, 1.5, 2.1, TEAL, {});
    for (const s of [-1, 1]) { ventana(m, v, s * 2, 1.7, F + 0.01, 1.1, 1.1, MARCO); maceta(m, s * 2, 0, F + 0.5, 0.75, az); }
    m.bloque(2.4, 0.16, 1.2, '#dfe9e6', { y: 2.5 - BAJA, z: F + 0.55, r: 0.05 });
    for (const s of [-1, 1]) m.cil(0.07, 0.07, 3, '#dfe9e6', { x: s * 1.05, y: 1 - BAJA, z: F + 1.05, n: 10 });
    redondel(m, 0, 3.4, F + 0.72, 0.7, 'clinica');
    hal.push([0, 2, F + 1, 2.8]);
  },
  bomberos(m, v, { F, hal }) {
    // El portón, con el camioncito asomado.
    m.bloque(3.5, 2.7, 0.18, CREMA, { x: 0.5, y: 1.4, z: F, r: 0.05 }).caja(3.1, 2.5, 0.14, '#2a1c1e', { x: 0.5, y: 1.26, z: F + 0.06 });
    los2(m, v, { x: 0.5, z: F + 0.5 }, () => cocheDeBomberos(m, v));
    los2(m, v, { x: -3.4, z: 0.6 }, () => torre(m, v, 5));
    redondel(m, 0.5, 3.15, F + 0.72, 0.6, 'bomberos');
    hal.push([0.5, 1.6, F + 1.6, 3], [-3.4, 9, 1.4, 2.6]);
  },
  radio(m, v, { F, abierto, hal }) {
    portal(m, -1.1, F, 1, 1.95, '#ff8f5a', { enArco: true });
    ventana(m, v, 0.95, 1.65, F + 0.01, 1.5, 1.15, MARCO);
    redondel(m, 0.95, 3.15, F + 0.72, 0.58, 'radio');
    antena(m, v, 1);
    if (abierto) hal.push([2.9, 8.2, -0.4, 3.2]);
    hal.push([0.95, 1.7, F + 0.9, 2.2]);
  },
  familia(m, v, { F, hal, az }) {
    portal(m, 0, F, 1.05, 2, '#e85d75', { enArco: true });
    for (const s of [-1, 1]) balcon(m, v, s * 1.65, 1.75, F + 0.01, 0.95, 0.95, az);
    tendedero(m, 3.2, 6.2, F - 0.2, [['#ffd86b', 3.75], ['#e85d75', 4.5], ['#5fa8dc', 5.2]]);
    for (const s of [-1, 1]) maceta(m, s * 1, 0, F + 0.5, 0.8, az);
    hal.push([0, 1.9, F + 0.9, 2.6]);
  },
  /** Una casa cualquiera, de su color. */
  casa(m, v, { F, semi, h, alto, hal, az }) {
    const medio = semi % 2, xs = medio ? [-1.65, 1.65] : [0.2, 1.7], pc = semi % 3 ? '#8a5230' : TEAL;
    portal(m, medio ? 0 : -1.4, F, 1, 1.9, pc, { enArco: !medio });
    for (const x of xs) if (semi % 3 === 1) ventana(m, v, x, 1.7, F + 0.01, 0.95, 0.95, MARCO); else balcon(m, v, x, 1.75, F + 0.01, 0.9, 0.9, az, semi % 2 ? ['#ffd05e', '#fff4de', '#f58db0'] : undefined);
    if (semi % 4 === 1) maceta(m, medio ? 1 : -2.2, 0, F + 0.45, 0.75, az);
    if (semi % 3 === 2) chimeneaDe(m, 1.4, h + alto * EMPINA, -0.7);
    hal.push([0, 1.8, F + 0.9, 2.4]);
  },
};
/** Dónde está la puerta de cada fachada, a lo ancho, y cuánto se abre a cada lado: ahí no van piedras ni vigas (aldea.js). */
const HUECO = { costura: [-1.5, 0.78], relojeria: [0, 0.8], floristeria: [1.6, 0.78], clinica: [0, 0.92], bomberos: [0.5, 1.82], radio: [-1.1, 0.74], familia: [0, 0.78] };
/** Las agujas de la relojería, que dan la hora: las dos en una malla, que se rehace cada minuto. */
function manecillas(donde) {
  const o = new T.Mesh(new T.BufferGeometry(), mate());
  let puesta = -1;
  o.applyMatrix4(donde);
  o.userData.hora = (h) => {
    const min5 = floor(h * 60);
    if (min5 === puesta) return;
    puesta = min5;
    const g = new Modelo();
    for (const [a, L, w, z] of [[(h % 12) / 12, 0.5, 0.1, 0], [h % 1, 0.76, 0.07, 0.03]]) g.en({ rz: -a * 6.283, z }, () => g.bloque(w, L, 0.04, '#3a2430', { y: L / 2 - 0.08, r: 0.015 }));
    g.esfera(0.09, ROJO, { z: 0.04, n: 10 });
    o.geometry.dispose();
    o.geometry = g.geometria();
  };
  o.userData.hora(10.17);
  return o;
}
/** La torre del cuartel, con su campana, hasta la parte `k` (5, entera). */
function torre(m, v, k) {
  const y = [0, 0, 2.7, 6.3, 8.1, 8.1][k];
  if (k < 4) { m.caja(2.2, 1.5, 2.2, '#a89f8d', { y: -0.75 }); if (k > 1) hiladas(m, { w: 2.1, d: 2.1 }, y); if (k > 2) andamio(m, 0, 1.15, 1.9, 4.2, () => 0); return; }
  torreDeVigia(m, y); for (const ry of [0, PI / 2, PI, -PI / 2]) m.en({ ry }, () => v.en({ ry }, () => { ventana(m, v, 0, 6.9, 1.06, 0.8, 1.05, MARCO); if (!ry) ventana(m, v, 0, 3.9, 1.06, 0.8, 1.05, MARCO); }));
  if (k < 5) return;
  for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.24, 1.6, 0.24, CREMA, { x: a * 0.9, y: 9, z: b * 0.9, r: 0.04 });
  puntaDeVigia(m);
  m.torno([[0, 0.72], [0.14, 0.7], [0.3, 0.4], [0.36, 0.12], [0.5, 0], [0.42, 0], [0, 0.1]], ORO, { y: 8.7, n: 22 }).cil(0.04, 0.04, 0.4, HIERRO, { y: 9.55, n: 6 });
}
/** Dos postes y la ropa al sol. */
function tendedero(m, x0, x1, z, ropa) {
  for (const x of [x0, x1]) m.bloque(0.15, 3.1, 0.15, MADC, { x, y: 1.15, z, r: 0.03 });
  m.tubo([[x0, 2.55, z], [(x0 + x1) / 2, 2.32, z], [x1, 2.55, z]], 0.025, CREMA, { n: 5, tramos: 12 });
  for (const [c, x] of ropa) m.bloque(0.42, 0.5, 0.07, c, { x, y: 2.1, z, r: 0.04 }).bloque(0.2, 0.2, 0.07, c, { x: x - 0.28, y: 2.22, z, rz: 0.4, r: 0.04 }).bloque(0.2, 0.2, 0.07, c, { x: x + 0.28, y: 2.22, z, rz: -0.4, r: 0.04 });
}
/** Lo que hay detrás de cada casa, pegado a su pared y sin pasar de dos metros. `z`, el fondo de la casa (hacia atrás, −z). */
const PATIO = {
  tendedero(m, { w, d }) { m.en({ z: -d / 2 - 1.5 }, () => tendedero(m, -w * 0.42, w * 0.34, 0, [['#5fa8dc', -w * 0.25], [CREMA, 0], ['#ffb35c', w * 0.18]])); },
  lena(m, { w, d }, az) { for (let f = 0; f < 4; f++) for (let i = 0; i < 6 - f; i++) m.cil(0.17, 0.17, 0.9, az() < 0.5 ? '#8a5a34' : '#a06c40', { x: -w * 0.28 + (i + f / 2) * 0.35, y: 0.17 + f * 0.3, z: -d / 2 - 0.62, rx: PI / 2, n: 9 }); m.cil(0.4, 0.44, 0.5, '#9a6b44', { x: w * 0.42, y: 0.2, z: -d / 2 - 1.3, n: 14 }).bloque(0.07, 0.8, 0.07, MADC, { x: w * 0.42, y: 0.8, z: -d / 2 - 1.3, rz: 0.5, r: 0.02 }).bloque(0.3, 0.2, 0.08, '#8f9aa5', { x: w * 0.42 + 0.03, y: 0.5, z: -d / 2 - 1.3, rz: 0.5, r: 0.02 }); },
  pila(m, { w, d }) { m.bloque(1.7, 0.85, 0.9, '#b9b5a6', { x: -w * 0.2, y: 0.42, z: -d / 2 - 0.62, r: 0.06 }).bloque(0.95, 0.12, 0.66, '#7fc4d8', { x: -w * 0.2 - 0.26, y: 0.84, z: -d / 2 - 0.62, r: 0.03 }).cil(0.035, 0.035, 0.7, HIERRO, { x: -w * 0.2 - 0.2, y: 1.2, z: -d / 2 - 0.16, n: 6 }).cil(0.26, 0.2, 0.34, '#d9703f', { x: w * 0.02, y: 0.17, z: -d / 2 - 0.9, n: 14 }); },
  barril(m, { w, d }, az) { m.torno([[0, 0], [0.36, 0], [0.45, 0.5], [0.36, 1], [0.3, 1], [0.3, 0.9], [0, 0.9]], '#9a6b44', { x: -w / 2 + 0.7, z: -d / 2 - 0.62, n: 16 }).torno([[0.41, 0.24], [0.44, 0.28], [0.42, 0.34]], HIERRO, { x: -w / 2 + 0.7, z: -d / 2 - 0.62, n: 16 }).torno([[0.42, 0.66], [0.44, 0.72], [0.41, 0.76]], HIERRO, { x: -w / 2 + 0.7, z: -d / 2 - 0.62, n: 16 }); maceta(m, w * 0.44, 0, -d / 2 - 0.6, 0.7, az); },
  matas(m, { w, d }, az) { for (const [i, c] of [['#f2584e', '#ffd05e'], ['#f58db0', CREMA], ['#ffd05e', '#ff8f7a']].entries()) mata(m, -w * 0.38 + i * 0.95, 0.05, -d / 2 - 1.1, 1.15, az, c, 9); m.bloque(3.1, 0.2, 0.12, MADC, { x: -w * 0.2, y: 0.08, z: -d / 2 - 1.75, r: 0.03 }); },
  semillero(m, { w, d }, az) { for (let f = 0; f < 2; f++) { m.bloque(3.4, 0.3, 0.7, '#a9683a', { x: -w * 0.12, y: 0.1, z: -d / 2 - 0.6 - f * 0.95, r: 0.04 }).bloque(3.2, 0.1, 0.56, '#5f3f2b', { x: -w * 0.12, y: 0.24, z: -d / 2 - 0.6 - f * 0.95, r: 0.02 }); for (let i = 0; i < 6; i++) mata(m, -w * 0.12 - 1.35 + i * 0.54, 0.24, -d / 2 - 0.6 - f * 0.95, 0.42, az, [['#f7a6c8', '#ffffff'], ['#ffd86b', '#ff8f7a']][f], 5); } },
  banca(m, { w, d }, az) { m.bloque(1.9, 0.12, 0.6, '#c07a42', { x: -w * 0.2, y: 0.6, z: -d / 2 - 0.55, r: 0.03 }); for (const s of [-1, 1]) m.bloque(0.12, 0.9, 0.5, HIERRO, { x: -w * 0.2 + s * 0.78, y: 0.15, z: -d / 2 - 0.55, r: 0.03 }); maceta(m, w * 0.44, 0, -d / 2 - 0.6, 0.8, az); },
  manguera(m, { w, d }) { for (const r of [0.5, 0.36, 0.22]) m.pon(new T.TorusGeometry(r, 0.07, 8, 26), ROJO, { x: -w * 0.24, y: 1.5, z: -d / 2 - 0.12 }); m.bloque(0.14, 0.14, 0.3, HIERRO, { x: -w * 0.24, y: 1.5, z: -d / 2 - 0.12, r: 0.02 }).bloque(0.5, 0.1, 0.1, ORO, { x: -w * 0.24 + 0.5, y: 0.95, z: -d / 2 - 0.12, rz: -1.2, r: 0.03 }); for (const s of [-1, 1]) m.cil(0.2, 0.17, 0.36, '#e8452f', { x: w * 0.02 + s * 0.26, y: 0.18, z: -d / 2 - 0.5, n: 14 }); },
  gallinero(m, { w, d }) {
    m.en({ x: -w * 0.24, z: -d / 2 - 1.25 }, () => {
      for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.1, 1.2, 0.1, MADO, { x: a * 0.72, y: 0.2, z: b * 0.42, r: 0.02 });
      m.bloque(1.6, 0.8, 1, '#c98a4a', { y: 0.86, r: 0.04 }).bloque(0.5, 0.5, 0.05, '#3a2430', { x: -0.3, y: 0.82, z: -0.51, r: 0.02 }).bloque(0.34, 0.05, 1.1, MADC, { x: -0.3, y: 0.32, z: -0.92, rx: 0.62, r: 0.01 });
      for (const s of [-1, 1]) m.bloque(1.9, 0.08, 0.76, '#a83c2a', { y: 1.42, z: s * 0.3, rx: s * 0.55, r: 0.02 });
    });
  },
};
/** El cuarto de los gemelos: en alto, sobre la casa turquesa, con su techito cruzado y dos camas que se adivinan por la ventana. `k`, por qué parte va. */
function cuarto(m, v, c, k) {
  const { h, d } = c, z = 0.15, W = 2.7, D = d - 0.5, y = h - 0.4;
  if (k === 0) { escalera(m, 1.5, d / 2 + 1.5, h + 0.9, 1.5); return; }
  if (k < 3) { m.en({ x: 1.15, y, z }, () => hiladas(m, { w: W, d: D }, 1.35)); escalera(m, -0.6, d / 2 + 1.4, h + 0.6, 1.3); return; }
  const alto = 2.5, HT = 0.95 * EMPINA, color = k === 3 ? '#e6d9c1' : '#f7c9a4';
  m.pon(new T.BoxGeometry(W, alto, D), (x) => (abs(x) > W / 2 - 0.02 ? mezclaColor(color, '#6b4a6e', 0.16) : color), { x: 1.15, y: y + alto / 2, z });
  if (k < 4) {
    // El hueco de la ventana, con su marco, y la armazón del techo.
    m.en({ x: 1.15, y, z }, () => {
      for (const s of [1, -1]) { m.bloque(1.5, 1.1, 0.1, MADC, { y: 1.55, z: s * (D / 2 + 0.01), r: 0.02 }).bloque(1.22, 0.82, 0.12, '#5d4a44', { y: 1.55, z: s * (D / 2 + 0.02), r: 0.02 }); }
      const L = Math.hypot(W / 2 + 0.2, HT), a = Math.atan2(HT, W / 2);
      for (let i = 0; i < 5; i++) for (const s of [-1, 1]) m.bloque(L, 0.12, 0.11, MADC, { x: s * (W / 4 + 0.06), y: alto + HT * 0.44, z: -D / 2 + 0.1 + (i * (D - 0.2)) / 4, rz: -s * a, r: 0.02 });
      m.bloque(0.13, 0.15, D + 0.3, MADC, { y: alto + HT, r: 0.03 });
    });
    escalera(m, -0.6, d / 2 + 1.4, h + 0.6, 1.3);
    return;
  }
  if (k < 5) escalera(m, -0.6, d / 2 + 1.4, h + 0.6, 1.3);
  const [tonos, orilla] = delMapa().cuarto ?? TEJAS.miel;
  los2(m, v, { x: 1.15, y, z }, () => {
    for (const s of [1, -1]) m.pon(prisma(W, HT, 0.02), color, { y: alto - 0.001, z: s * (D / 2 - 0.01) });
    m.en({ y: alto - 0.02, ry: PI / 2 }, () => tejado(m, D, W, 0.95, { a: 0.28, semi: 3, tonos, orilla }));
    ventana(m, v, 0, 1.55, D / 2 + 0.01, 1.35, 0.95, MARCO);
    ventana(m, v, 0, 1.55, -D / 2 - 0.01, 0.9, 0.85, MARCO, { ry: PI });
    if (k > 4) for (const [s, q] of [[-1, '#5fa8dc'], [1, '#ffd05e']]) m.pon(prisma(0.34, 0.42, 0.04), q, { x: s * 0.34, y: 2.42, z: D / 2 + 0.1, rz: PI });
  });
}

// ── La obra ── del lote con sus estacas a la casa a punto. Cada parte enseña lo que ya está hecho y con qué se sigue.
/** Una escalera de mano apoyada: el pie en `z`, y la cabeza a `alto`, `echa` metros más adentro. */
function escalera(m, x, z, alto, echa, y0 = -0.1) {
  const L = Math.hypot(alto - y0, echa), a = -Math.atan2(echa, alto - y0);
  m.en({ x, y: y0, z, rx: a }, () => { for (const s of [-1, 1]) m.bloque(0.09, L, 0.09, MADC, { x: s * 0.27, y: L / 2, r: 0.02 }); for (let i = 1; i < L / 0.42; i++) m.bloque(0.5, 0.07, 0.07, MAD, { y: i * 0.42, r: 0.02 }); });
}
/** La tierra del lote, limpia, que sigue el terreno. */
function solar(m, c, y0) {
  const g = new T.PlaneGeometry(c.w + 2, c.d + 2.6, 9, 9).rotateX(-PI / 2).translate(0, 0, 0.6), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = abs(p.getX(i)) / (c.w / 2 + 1), b = abs(p.getZ(i) - 0.6) / (c.d / 2 + 1.3), k = 1 - 0.17 * (a * b) ** 3 - 0.05 * ruido(i * 1.7, 3), x = p.getX(i) * k, z = (p.getZ(i) - 0.6) * k + 0.6;
    p.setXYZ(i, x, altura(...enCasa(c, x, z)) - y0 + (a > 0.98 || b > 0.98 ? -0.05 : 0.07), z);
  }
  g.computeVertexNormals();
  m.pon(g, (x, _y, z) => (ruido(x * 1.3 + 9, z * 1.3) > 0.5 ? TIERRA : '#a67c52'));
}
const estaca = (m, x, y, z) => m.bloque(0.12, 0.9, 0.12, MADC, { x, y: y + 0.2, z, r: 0.02 }).bloque(0.13, 0.14, 0.13, '#e8573c', { x, y: y + 0.6, z, r: 0.02 });
/** Hiladas de ladrillo hasta `y1`, con los huecos de la puerta y las ventanas del frente. */
function hiladas(m, { w, d }, y1) {
  const H = 0.3, G = 0.28, n = round(y1 / H);
  const fila = (a, b, y, fijo, eje, i) => {
    const N = max(1, round((b - a) / 0.62)), l = (b - a) / N;
    for (let k = 0; k < N; k++) { const q = a + (k + 0.5) * l, t = ADOBE[(k * 7 + i * 3) % 4]; m.caja(eje ? G : l - 0.05, H - 0.045, eje ? l - 0.05 : G, t, eje ? { x: fijo, y, z: q } : { x: q, y, z: fijo }); }
    m.caja(eje ? G - 0.06 : b - a - 0.02, H, eje ? b - a - 0.02 : G - 0.06, '#d8cab0', eje ? { x: fijo, y, z: (a + b) / 2 } : { x: (a + b) / 2, y, z: fijo });
  };
  for (let i = 0; i < n; i++) {
    const y = (i + 0.5) * H, W = w / 2, D = d / 2 - G, hueco = y > 1.1 && y < 2.3;
    for (const [a, b] of [[-W, -0.55], [0.55, W]]) if (hueco) { const c = (a + b) / 2; fila(a, c - 0.45, y, d / 2 - G / 2, 0, i); fila(c + 0.45, b, y, d / 2 - G / 2, 0, i); } else fila(a, b, y, d / 2 - G / 2, 0, i);
    if (y > 2.1) fila(-0.55, 0.55, y, d / 2 - G / 2, 0, i);
    fila(-W, W, y, -d / 2 + G / 2, 0, i + 1);
    for (const s of [-1, 1]) if (hueco) { fila(-D, -0.55, y, s * (W - G / 2), 1, i); fila(0.35, D, y, s * (W - G / 2), 1, i); } else fila(-D, D, y, s * (W - G / 2), 1, i);
  }
}
/** El andamio delante de la pared, con su tabla. */
function andamio(m, x, z, w, alto, baja) {
  for (const s of [-1, 1]) for (const b of [0, 0.95]) { const y0 = baja(x + (s * w) / 2, z + b) - 0.1; m.bloque(0.11, alto + 0.7 - y0, 0.11, MADC, { x: x + (s * w) / 2, y: (alto + 0.7 + y0) / 2, z: z + b, r: 0.02 }); }
  for (let i = 0; i < 3; i++) m.bloque(w + 0.5, 0.08, 0.3, ['#d9a561', '#c98a4a', '#e6bb7c'][i], { x, y: alto, z: z + 0.16 + i * 0.32, r: 0.02 });
  m.bloque(0.07, Math.hypot(w, alto) * 0.96, 0.07, MAD, { x, y: alto / 2 + 0.1, z: z + 1.02, rz: Math.atan2(w, alto), r: 0.02 });
}
function pila(m, x, y, z, n = 3) { for (let f = 0; f < n; f++) for (let i = 0; i < 5; i++) for (const b of [0, 1]) m.bloque(0.26, 0.2, 0.52, ADOBE[(i + f * 2 + b) % 4], { x: x + i * 0.29, y: y + 0.1 + f * 0.21, z: z + b * 0.56, r: 0.02 }); }
const arena = (m, x, y, z) => m.torno([[0, 0.62], [0.3, 0.5], [0.8, 0.1], [0.95, -0.1]], '#d9bd86', { x, y, z, n: 14 }).bloque(0.07, 1.3, 0.07, MADC, { x: x + 0.25, y: y + 0.95, z: z + 0.1, rz: -0.3, r: 0.02 }).bloque(0.3, 0.36, 0.06, '#8f9aa5', { x: x + 0.03, y: y + 0.32, z: z + 0.1, rz: -0.3, r: 0.02 });

function enObra(m, v, c, k, y0, simbolo) {
  const { w, d, h, alto } = c, baja = (x, z) => altura(...enCasa(c, x, z)) - y0, F = d / 2, lado = c.k === 'bomberos' ? -1 : 1, suya = delMapa().casa;
  solar(m, c, y0);
  tablero(m, lado * (w / 2 - 0.4), F + 1.5, baja(lado * (w / 2 - 0.4), F + 1.5), simbolo, 0.08 * lado);
  if (k === 0) {
    const P = [[-w / 2, F], [w / 2, F], [w / 2, -F], [-w / 2, -F]].map(([x, z]) => [x, baja(x, z), z]);
    P.forEach(([x, y, z], i) => { const [a, b, q] = P[(i + 1) % 4]; estaca(m, x, y, z); m.tubo([[x, y + 0.5, z], [(x + a) / 2, (y + b) / 2 + 0.44, (z + q) / 2], [a, b + 0.5, q]], 0.022, CREMA, { n: 4, tramos: 6 }); });
    pila(m, -lado * w * 0.3 - 0.6, baja(-lado * w * 0.3, -0.4), -0.6, 2);
    return;
  }
  // Los cimientos, de piedra, y el piso.
  cimiento(m, c);
  m.caja(w - 0.1, 0.06, d - 0.1, '#cfa27a', { y: 0.02 });
  if (k === 1) {
    const az = semilla(w * 9 + d), P = ['#a7a69c', '#b9b5a6', '#95968f', '#c4bda9'];
    for (const s of [-1, 1]) { for (let i = 0; i < w / 0.6; i++) m.bloque(0.62, 0.34, 0.4, P[floor(az() * 4)], { x: -w / 2 + 0.3 + i * 0.6, y: 0.1, z: s * F, r: 0.08 }); for (let i = 1; i < d / 0.6 - 1; i++) m.bloque(0.4, 0.34, 0.62, P[floor(az() * 4)], { x: (s * w) / 2, y: 0.1, z: -F + 0.3 + i * 0.6, r: 0.08 }); }
    pila(m, -lado * w * 0.32, baja(-lado * w * 0.32, F + 1) + 0.04, F + 0.7);
    return arena(m, lado * 0.2, baja(lado * 0.2, F + 1.4), F + 1.4);
  }
  if (c.quiosco || c.madera) {
    // De madera o de mostrador: primero los postes y las vigas; después, las tablas.
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.28, h, 0.28, c.madera ? MADO : CREMA, { x: a * (w / 2 - 0.15), y: h / 2, z: b * (F - 0.15), r: 0.04 });
    for (const b of [-1, 1]) m.bloque(w + 0.3, 0.26, 0.26, c.madera ? MADO : MADC, { y: h, z: b * (F - 0.15), r: 0.04 });
    for (const a of [-1, 1]) m.bloque(0.24, 0.24, d, c.madera ? MADO : MADC, { x: a * (w / 2 - 0.15), y: h, r: 0.04 });
    if (c.quiosco) m.bloque(w - 0.1, k === 2 ? 0.8 : 1.35, d - 0.1, k === 2 ? ADOBE[2] : tela('mostrador', '#8fd9c8'), { y: k === 2 ? 0.42 : 0.68, r: 0.06 });
    if (k > 2 && c.madera) paredDeTablas(m, c, k === 3 ? 0.5 : 1);
    if (k > 2 && c.quiosco) m.bloque(4.5, 0.34, 3.7, tela('marquesina', '#e9738c'), { y: 3.5, r: 0.12 });
  } else if (k === 2) hiladas(m, c, h * 0.55);
  else if (k === 4 && suya) suya(m, v, c);
  else cuerpo(m, { ...c, color: k === 3 ? '#e6d9c1' : c.color, zoc: k === 3 ? '#c9b894' : c.zoc, hueco: [0, 0.75] });
  if (k === 2) {
    pila(m, -lado * w * 0.36, baja(-lado * w * 0.36, F + 1) + 0.04, F + 0.7);
    escalera(m, -lado * w * 0.05, F + 1.3, c.quiosco || c.madera ? h : h * 0.55 + 0.4, c.quiosco || c.madera ? 1.4 : 1.1, baja(0, F + 1.3) - 0.05);
  }
  if (k >= 3) andamio(m, -lado * w * 0.16, F + 0.35, w * 0.5, h * 0.62, baja);
  if (k === 3 && !c.quiosco) {
    // La armazón del techo y las primeras tejas, de abajo arriba.
    const HT = alto * EMPINA, L = Math.hypot(F + 0.4, HT), a = Math.atan2(HT, F);
    for (let i = 0; i < 6; i++) { const x = -w / 2 + 0.14 + (i * (w - 0.28)) / 5; for (const s of [-1, 1]) m.bloque(0.12, 0.14, L, MADC, { x, y: h + HT / 2 - 0.04, z: s * (F / 2 + 0.14), rx: s * a, r: 0.02 }); }
    m.bloque(w + 0.4, 0.17, 0.15, MADC, { y: h + HT + 0.06, r: 0.03 });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = (i + 1) / 4.4; m.bloque(w + 0.4, 0.06, 0.12, MAD, { y: h + HT * (1 - u) + 0.12, z: s * F * u, rx: s * a, r: 0.02 }); }
  }
  if (k === 4) {
    if (!c.quiosco) { if (!suya) techo(m, c); else if (c.madera) suya(m, v, c); m.en({}, () => { if (!c.madera) for (const s of [-1, 1]) postigos(m, s * w * 0.27, 1.7, F, 0.9, 1, MADC); }); if (!c.madera) puerta(m, 0, F, 1, 1.95, MADC, {}); }
    // Los botes de pintura.
    for (const [i, q] of [c.color ?? tela('marquesina', '#e9738c'), CREMA].entries()) m.cil(0.2, 0.2, 0.36, '#dfe6ea', { x: lado * (w * 0.22 - i * 0.5), y: baja(lado * w * 0.2, F + 0.9) + 0.18, z: F + 0.95 + i * 0.2, n: 14 }).cil(0.18, 0.18, 0.03, q, { x: lado * (w * 0.22 - i * 0.5), y: baja(lado * w * 0.2, F + 0.9) + 0.36, z: F + 0.95 + i * 0.2, n: 14 });
  }
  if (c.k === 'bomberos') m.en({ x: -3.4, z: 0.6 }, () => v.en({ x: -3.4, z: 0.6 }, () => torre(m, v, k)));
  if (c.k === 'radio' && k > 2) antena(m, v, k === 3 ? 0.45 : 0.75);
}
/** Las tablas del taller, de la izquierda a la derecha. */
function paredDeTablas(m, { w: W, d }, cuanto) {
  const T3 = ['#c98a4a', '#b97b3e', '#d39a5b'], n = round(16 * cuanto), q = round(11 * cuanto);
  for (let i = 0; i < n; i++) m.bloque(W / 16 - 0.03, 3.1, 0.14, T3[i % 3], { x: -W / 2 + ((i + 0.5) * W) / 16, y: 1.55, z: -d / 2 + 0.08, r: 0.02 });
  for (const s of [-1, 1]) for (let i = 0; i < q; i++) m.bloque(0.14, 3.1, 0.39, T3[i % 2], { x: (s * W) / 2, y: 1.55, z: -d / 2 + 0.25 + i * 0.41, r: 0.02 });
}

/** Una casa como va ese día: `k` de 0 a 4, en obra; 5, terminada. `n`: por qué paso va el pueblo. */
function casa(m, v, c, k, hal, n, va, G) {
  const y = pisoDe(c), mios = [], az = semilla((c.semi + 3) * 31 + c.k.length * 7), F = c.d / 2, suya = delMapa().casa;
  los2(m, v, { x: c.x, y, z: c.z, ry: c.ry }, () => {
    if (k < 5) { enObra(m, v, c, k, y, SIMBOLO[c.k] ? c.k : 'casa'); return; }
    cimiento(m, c);
    if (c.madera) {
      m.bloque(c.w, 0.16, c.d, '#b98a54', { y: 0.06, r: 0.03 });
      paredDeTablas(m, c, 1);
      for (const s of [-1, 1]) { m.bloque(0.34, 3.1, 0.34, MADO, { x: (s * c.w) / 2, y: 1.55, z: F, r: 0.05 }).pon(prisma(c.d, c.alto * EMPINA, 0.1), '#c98a4a', { x: s * (c.w / 2 - 0.05), y: c.h, ry: PI / 2 }); }
      m.bloque(c.w + 0.5, 0.36, 0.36, MADO, { y: 3.05, z: F, r: 0.05 });
      m.en({ ry: PI }, () => v.en({ ry: PI }, () => { puerta(m, 1.4, F, 0.95, 1.85, MADO, { lisa: true }); ventana(m, v, -1.4, 1.65, F + 0.03, 0.9, 0.85, MADC); }));
      for (const s of [-1, 1]) ventana(m, v, s * (c.w / 2 + 0.08), 1.7, -0.6, 0.9, 0.9, MADC, { ry: (s * PI) / 2 });
      if (suya) suya(m, v, c); else techo(m, c);
    } else if (suya && !c.quiosco) suya(m, v, c);
    else if (!c.quiosco) { cuerpo(m, { ...c, hueco: HUECO[c.k] ?? [c.semi % 2 ? 0 : -1.4, 0.72] }); techo(m, c); costados(m, v, c, c.semi % 2 ? MAD : '#7d3a4c'); }
    PATIO[c.atras]?.(m, c, az);
    const abierto = !c.abre || PASOS.findIndex((p) => p.id === c.abre) < n;
    FACHADA[c.k](m, v, { ...c, F, abierto, hal: mios, az, G });
    if (c.k === 'familia') { const g = va('gemelos'); if (g !== null) { cuarto(m, v, c, g); if (g < 5) tablero(m, -c.w / 2 - 0.6, F + 1.2, altura(...enCasa(c, -c.w / 2 - 0.6, F + 1.2)) - y, 'gemelos'); } }
  });
  for (const [a, b, q, r] of mios) { const [x, z] = enCasa(c, a, q); hal.push([x, y + b, z, r]); }
}

const losa = (_x, _z, i) => (i % 2 ? '#e3d3ad' : '#d3c19a');
/** Las piedras de la calle, a lo largo de `puntos`, de `a` a `b` (0 a 1). */
function piedras(m, puntos, hasta, az) {
  const c = new T.CatmullRomCurve3(puntos.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), n = round(c.getLength() / 1.2), tono = delMapa().losa ?? losa;
  for (let i = 0; i < floor(n * hasta); i++) {
    const p = c.getPointAt((i + 0.5) / n), t = c.getTangentAt((i + 0.5) / n), x = p.x + (az() - 0.5) * 0.24, z = p.z + (az() - 0.5) * 0.24, a = altura(x + t.x * 0.4, z + t.z * 0.4) - altura(x - t.x * 0.4, z - t.z * 0.4);
    m.en({ x, y: altura(x, z) + 0.03, z, ry: Math.atan2(t.x, t.z) + (az() - 0.5) * 0.2 }, () => m.bloque(1.45 + az() * 0.25, 0.22, 0.86, tono(x, z, i), { rx: -Math.atan2(a, 0.8), r: 0.07 }));
  }
}
/** Un farol sobre el terreno. `k`: 0, solo el poste; 1, entero. */
function poste(m, v, [x, z], hal, suelo, k = 1) {
  const y = altura(x, z), l = [];
  if (k) { suelo.push([x, z, 6.6]); const q = { y: y - PISO }; los2(m, v, q, () => farol(m, v, x, z, l)); for (const [a, b, c, r] of l) hal.push([a, b + y - PISO, c, r]); m.caja(0.5, 0.8, 0.5, '#a89f8d', { x, y: y - 0.36, z }); }
  else m.cil(0.08, 0.09, 3.6, '#22323f', { x, y: y + 1.8, z, n: 8 }).cil(0.3, 0.34, 0.24, '#a89f8d', { x, y: y + 0.08, z, n: 12 });
}

/** Lo que alumbra cada farol en el suelo. Las lámparas de verdad son contadas y las tiene la plaza (materiales.js: LAMPARAS): aquí es un círculo de luz que sigue el terreno, todos en una llamada. */
function charcos(l) {
  const N = 26, A = 4, p = [], u = [], ix = [];
  for (const [x, z, r] of l) {
    const de = p.length / 3;
    for (let a = 0; a <= A; a++) for (let i = 0; i <= N; i++) { const t = (i / N) * 6.283, q = (a / A) * r, X = x + sin(t) * q, Z = z + cos(t) * q; p.push(X, max(altura(X, Z), PISO * (Z > 94 && X < -60 ? 1 : -9)) + 0.09, Z); u.push(a / A, 0); }
    for (let a = 0; a < A; a++) for (let i = 0; i < N; i++) { const q = de + a * (N + 1) + i; ix.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); }
  }
  const g = new T.InstancedBufferGeometry(); // una copia o ninguna: con los faroles apagados no se dibuja
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
  g.setIndex(ix);
  const o = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'varying float vR; varying vec3 vM; void main(){ vR = uv.x; vM = (modelMatrix*vec4(position, 1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vM, 1.); }',
    fragmentShader: `varying float vR; varying vec3 vM; uniform float uFaroles, uTiempo; ${LUZ} void main(){ float a = pow(1. - vR, 1.7); gl_FragColor = vec4(vec3(1., .56, .22)*a*.5*uFaroles*prendido(vM, 1., .5), 1.); }`,
  }));
  g.instanceCount = 1;
  o.userData.entera = true;
  o.onBeforeRender = () => { g.instanceCount = U.uFaroles.value > 0.004 ? 1 : 0; };
  o.renderOrder = 3;
  o.layers.set(1);
  o.userData.charcos = true;
  return o;
}

/** Un material que se puede cortar a una altura: con `lado` 1 no se ve lo de más arriba; con −1, lo de más abajo; con 0, se ve todo. */
function corta(mat, corte, lado = 0) {
  if (mat.userData.lado) { mat.userData.lado.value = lado; return mat; }
  const antes = mat.onBeforeCompile, clave = mat.customProgramCacheKey(), uLado = { value: lado };
  mat.userData.lado = uLado;
  mat.onBeforeCompile = (s, r) => {
    antes(s, r);
    Object.assign(s.uniforms, { uCorte: corte, uLado });
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uCorte, uLado;\nvoid main() {\nif ((vMundo.y - uCorte)*uLado > 0.) discard;');
  };
  mat.customProgramCacheKey = () => `${clave} corte`;
  mat.needsUpdate = true;
  return mat;
}
/** El polvito de la obra: sale del pie de lo que cambia, crece, se abre y se va. Todo en una llamada. */
function polvo() {
  const N = 26, o = new T.InstancedMesh(new T.IcosahedronGeometry(1, 2), mate({ vertexColors: false, color: '#f6ecd8', transparent: true, opacity: 0.5, depthWrite: false }, { color: 'diffuseColor.a *= pow(max(dot(normalize(normal), normalize(vViewPosition)), 0.), 2.);' }), N), M = new T.Matrix4(), az = semilla(17), P = [];
  o.frustumCulled = false;
  o.layers.set(1);
  o.visible = false;
  return {
    o,
    /** @param {number[][]} l los lotes: x, z y radio */
    en(l) { P.length = 0; for (let i = 0; i < N; i++) { const [x, z, r] = l[i % l.length], a = az() * 6.283; P.push([x + sin(a) * r, z + cos(a) * r, sin(a), cos(a), az()]); } },
    pon(u) {
      o.visible = u > 0 && u < 1.12;
      if (!o.visible) return;
      P.forEach(([x, z, a, b, f], i) => { const w = (u * 4 + f) % 1, k = 0.7 * sin(3.1416 * w ** 0.7) * tope(u * 6) * tope((1.12 - u) * 5) * (0.6 + 0.5 * f); o.setMatrixAt(i, M.makeScale(k, k * 0.8, k).setPosition(x + a * w * 1.1, altura(x, z) + 0.2 + w * 0.8, z + b * w * 1.1)); });
      o.instanceMatrix.needsUpdate = true;
    },
  };
}

/**
 * El barrio. `pon(pueblo)` lo deja como está ese día y devuelve si cambió; `undefined`, el pueblo de siempre. `estorba`: lo sembrado que hay que quitar.
 * @param {{ alCambiar?: (viejo: T.Object3D | null) => void }} [op]
 */
export function barrio({ alCambiar } = {}) {
  const grupo = new T.Group(), opaco = mate(), hojas = hojasMate(), luces = brillo({ vertexColors: true });
  const V = new T.Vector3(), ESPERA = 1.4;
  let dentro = null, clave = '', estorba = null, era = null, sube = null;
  const corte = { value: 0 }, cortado = [opaco, hojas].map((q) => [q, null, null]), pol = polvo();
  grupo.add(pol.o);
  /** Le pone a un grupo el material que se corta (`lado` 1 o −1) o el suyo de siempre (0). */
  const alCorte = (G, lado) => G.traverse((o) => {
    if (!o.isMesh || !o.material.isMeshLambertMaterial) return;
    const c = cortado.find((q) => q.includes(o.material));
    if (!c) corta(o.material, corte, lado);
    else if (!lado) o.material = c[0];
    else { const i = lado > 0 ? 1 : 2; c[i] ??= corta(c[0] === opaco ? mate() : hojasMate(), corte, lado); o.material = c[i]; }
  });
  /** Lo que da luz y la sombra no se pueden cortar: cambian a media subida, cuando menos se nota. */
  const alumbra = (G, si) => { for (const o of G.children) { if (o.material.isMeshLambertMaterial) o.castShadow = si; else o.visible = si; } };
  const tira = (G) => { grupo.remove(G); alCambiar?.(G); G.traverse((o) => o.geometry?.dispose()); };
  function acaba() { if (!sube) return; alCorte(dentro, 0); alumbra(dentro, true); alCambiar?.(dentro); tira(sube.viejo); pol.o.visible = false; sube = null; adorna(); }
  let fiesta = false, nav = null, navDe = '';
  /** (631) Lo de Navidad va solo en lo que ya se ve terminado: mientras una casa sube, lo del pueblo de antes. */
  function adorna() {
    const p = sube ? sube.de : era, c = fiesta && p ? [p.n, floor(p.arbol)].join() : '';
    if (c === navDe) return;
    if (nav) tira(nav);
    navDe = c;
    const va = c && de(p), k = c && deCasa(p, va);
    nav = c ? calleDeNavidad({ hecha: (q) => k(q) === 5, calle: va('calle') === 5, anios: floor(p.arbol) }) : null;
    if (nav) grupo.add(nav);
  }
  /** Los lotes que cambian de un pueblo a otro: dónde está cada uno, su radio y entre qué alturas crece. Con `todos`, los que ya tienen algo. */
  function cambian(a, b, todos = false) {
    const l = [], va = de(a), vb = de(b), ca = deCasa(a, va), cb = deCasa(b, vb), { crece = 0 } = delMapa(), pon = (x, z, r, alto) => l.push([x, z, r, altura(x, z) - 0.5, altura(x, z) + alto]);
    for (const c of CASAS) if (todos ? cb(c) !== null : ca(c) !== cb(c)) pon(c.x, c.z, (c.w ?? 5.2) * 0.62, crece + ((cb(c) ?? 5) < 3 ? 3.2 : c.k === 'bomberos' ? 11.6 : c.quiosco ? 7 : (c.h ?? 3) + (c.alto ?? 1.6) * EMPINA + 1.6));
    for (const c of CASAS) if (c.k === 'familia' && va('gemelos') !== vb('gemelos')) pon(c.x, c.z, 3.4, 8.6);
    if (va('calle') !== vb('calle')) for (const [x, z] of FAROLES) pon(x, z, 0.8, 4.8);
    OBRAS.forEach((o, i) => { const k = (p) => (i < p.obras ? 6 : i === p.obras ? p.lleva : 0), [x, z] = SITIOS[o.id]; if (todos ? k(b) : k(a) !== k(b)) pon(x, z, 1.8, 6 + crece); });
    if (floor(a.arbol * 4) !== floor(b.arbol * 4)) pon(ARBOL[0], ARBOL[1], 1.5, 9.5);
    return l;
  }
  /** Si un lote se ve: a menos de `lejos` metros y dentro del cuadro, sin la franja que sobra al llevarlo a `borde`. */
  const seVe = ([x, z, , y], cam, lejos = 130, borde = [0.85, 0.9]) => { const q = V.set(x, y + 2, z); return q.distanceTo(cam.position) <= lejos && abs(q.project(cam).x) <= borde[0] && abs(q.y) <= borde[1] && q.z <= 1; };
  /** Lo que hay (`dentro`) empieza a subir y se lleva lo de antes. `en`: el lote que se espera a tener delante; `ya`, sin esperar. */
  function empieza(viejo, antes, l, en, ya = false) {
    grupo.add(viejo);
    alCorte(viejo, -1);
    alCorte(dentro, 1);
    alumbra(dentro, false);
    corte.value = -99;
    pol.en(l);
    sube = { viejo, de: antes, l, en, ya, visto: undefined, y0: min(...l.map((q) => q[3])), y1: max(...l.map((q) => q[4])), dura: l.length > 2 ? 4.6 : 3.6, desde: undefined, medio: false };
  }
  const cuanto = (p) => p.n * 9 + (p.parte ?? -1) + p.obras * 9 + p.lleva + p.arbol;
  /** Por dónde va un paso: 5 si ya llegó, de 0 a 4 si es el que sigue, `null` si aún no se empieza. */
  const de = (p) => (id) => { const i = PASOS.findIndex((q) => q.id === id); return i < p.n ? 5 : i === p.n ? p.parte : null; };
  /** Lo mismo para una casa: las de la fila de arriba suben una por una, y la que sigue ya tiene sus paredes. */
  const deCasa = (p, va) => (c) => { const k = va(c.paso); return k === null || k === 5 || c.fila === undefined ? k : c.fila < k ? 5 : c.fila === k ? 2 : 0; };
  /** La calle de un pueblo, armada por partes: cada `next()` hace una casa o una obra. */
  function* porPartes(p) {
    const m = new Modelo('barrio'), v = new Modelo('barrio'), h = new Modelo(), hal = [], suelo = [], va = de(p), vaCasa = deCasa(p, va), az = semilla(631), calle = va('calle'), G = new T.Group();
    for (const c of CASAS) { const k = vaCasa(c); if (k !== null) { casa(m, v, c, k, hal, p.n, va, G); yield; } }
    const { obra, cuelga } = (con = delMapa());
    cuelga?.(m, v, hal, (c) => vaCasa(c) === 5);
    if (calle !== null) {
      CALLE.forEach((l) => piedras(m, l, [0, 0.5, 1, 1, 1, 1][calle], az));
      FAROLES.forEach((q, i) => { if (calle > 2) poste(m, v, q, hal, suelo, calle > 4 || (calle > 3 && i < 5) ? 1 : 0); });
      if (calle === 0) for (const l of CALLE) for (const [x, z] of l) estaca(m, x + 0.9, altura(x + 0.9, z), z);
      if (calle < 5) tablero(m, -66.6, 98.4, altura(-66.6, 98.4), 'farol', 0.12);
    }
    if (va('arriba') !== null) piedras(m, CALLE_ARRIBA, 1, az);
    const ult = va('ultima');
    if (ult !== null) { piedras(m, CALLE_ULTIMA, ult > 1 ? 1 : 0.5, az); for (const q of FAROLES_ULTIMA) if (ult > 2) poste(m, v, q, hal, suelo, ult > 4 ? 1 : 0); }
    yield;
    // Las obras de cada seis paradas, y el árbol.
    const obras = OBRAS.map((o, i) => [o.id, i < p.obras ? 6 : i === p.obras ? p.lleva : 0]).filter(([, k]) => k);
    if (obra) for (const [id, k] of obras) { const [x, z, ry] = SITIOS[id], q = { x, y: altura(x, z), z, ry }; h.en(q, () => los2(m, v, q, () => viste('obras', [m, v, h], () => obra[id]({ m, v, h, k, G, follaje, charco: (r) => suelo.push([x, z, r]), baja: (a, b) => altura(x + a * cos(ry) + b * sin(ry), z - a * sin(ry) + b * cos(ry)) - q.y, hal: (a, b, c, r) => hal.push([x + a * cos(ry) + c * sin(ry), q.y + b, z - a * sin(ry) + c * cos(ry), r]) })))); yield; }
    if (p.arbol) { const [x, z] = ARBOL, q = { x, y: altura(x, z), z }; h.en(q, () => los2(m, v, q, () => viste('obras', [m, v], () => arbolDeLosAnios({ m, v, h, G, anios: p.arbol, follaje, hal: (a, b, c, r) => hal.push([x + a, q.y + b, z + c, r]) })))); }
    for (const [q, mat] of [[m, opaco], [h, hojas]]) if (q.partes.length) {
      const a = new T.Mesh(q.geometria(), mat);
      a.castShadow = a.receiveShadow = true;
      G.add(a);
      yield;
    }
    if (v.partes.length) G.add(new T.Mesh(v.geometria(), luces));
    if (hal.length) G.add(halos(hal, '#ffb04a', 0.7));
    if (suelo.length) G.add(charcos(suelo));
    estorba = despeja(vaCasa, { calle: calle !== null, arriba: va('arriba') !== null, ultima: ult !== null, obras: obras.map(([id]) => id), arbol: p.arbol });
    return G;
  }
  const arma = (p) => { for (const g = porPartes(p); ;) { const { done, value } = g.next(); if (done) return value; } };
  /** Con qué piezas se armó la calle que se ve, y la que se está armando poco a poco (`llega`). */
  let con = null, cuece = null;
  return {
    grupo,
    get estorba() { return estorba; },
    get hay() { return Boolean(dentro); },
    /** La obra de hoy: si espera a que la miren, si está subiendo o si ya no hay nada que ver subir. @returns {'' | 'espera' | 'sube'} */
    get obra() { return !sube ? '' : sube.desde === undefined ? 'espera' : 'sube'; },
    /** Lo que se mueve: los caballitos, el columpio, las agujas de la relojería y, si hoy cambió algo, la obra que sube. Desde la portada la calle no se ve: la obra espera a que `cam` la tenga delante. */
    mueve(t, h, cam) {
      for (const G of sube ? [dentro, sube.viejo] : dentro ? [dentro] : []) for (const o of G.children) { o.userData.mueve?.(t); if (h !== undefined) o.userData.hora?.(h); }
      if (!sube) return;
      if (sube.desde === undefined) {
        if (cam && !sube.ya && !seVe(sube.en, cam)) { sube.visto = undefined; return; }
        sube.visto ??= t;
        if (!sube.ya && t - sube.visto < ESPERA) return;
        sube.desde = t;
      }
      // Sube hilada por hilada: cada tanto toma aire y sigue.
      const u = (t - sube.desde) / sube.dura, k = tope(u), y = k + (0.8 * sin(k * 31.416)) / -31.416;
      corte.value = sube.y0 + (sube.y1 - sube.y0) * y;
      pol.pon(u);
      if (u > 0.5 && !sube.medio) { sube.medio = true; alumbra(dentro, true); alumbra(sube.viejo, false); alCambiar?.(sube.viejo); alCambiar?.(dentro); }
      if (u > 1.12) acaba();
    },
    /** @param {any} p cómo está el pueblo; con `antes`, cómo estaba ayer: la primera vez que se mira la calle se ve pasar de uno a otro @param {{ deUna?: boolean }} [op] `deUna`: sin verlo subir */
    pon(p, { deUna = true } = {}) {
      const c = p ? [p.n, p.parte, p.obras, p.lleva, floor(p.arbol * 4)].join() : '';
      if (c === clave) return false;
      acaba();
      cuece = null;
      const primera = clave === '', viejo = dentro ?? (!deUna && p?.antes && primera ? arma(p.antes) : null), antes = dentro ? era : p?.antes;
      clave = c;
      era = p;
      dentro = estorba = null;
      if (p && (p.n || p.parte !== null || p.obras || p.lleva || p.arbol)) grupo.add((dentro = arma(p)));
      const l = !deUna && viejo && dentro && antes && cuanto(p) > cuanto(antes) ? cambian(antes, p) : [];
      if (l.length) empieza(viejo, antes, l, l[0]);
      else if (viejo) tira(viejo);
      adorna();
      return true;
    },
    /**
     * (669) Llegó lo que este mapa tenía aparte (barrio-mundo.js): la calle se arma otra vez con ello, una casa por cuadro (con `deUna`, entera), para que nada se trabe. Si algo de eso se está viendo,
     * sube delante de uno; si no, ya está cuando se llega a ella. @returns {boolean | undefined} si cambió, o nada mientras se arma
     */
    llega(cam, deUna = false) {
      if (!dentro || (!cuece && con === delMapa())) return false;
      cuece ??= { de: sube?.de, g: sube && porPartes(sube.de), h: porPartes(era) };
      for (const k of ['g', 'h']) while (cuece[k]) { const { done, value } = cuece[k].next(); if (done) { cuece[k] = null; cuece[k === 'g' ? 'viejo' : 'nuevo'] = value; } if (!deUna) return undefined; }
      const { de: antes, viejo: otro, nuevo } = cuece, a = sube, l = cambian(era, era, true), ve = l.find((q) => seVe(q, cam, 1e4, [1.1, 1.1])), viejo = ve ? (a ? a.viejo : dentro) : a?.de === antes ? otro : null;
      cuece = sube = null;
      if (otro && otro !== viejo) tira(otro);
      if (a && a.viejo !== viejo) tira(a.viejo);
      if (viejo !== dentro) tira(dentro);
      grupo.add((dentro = nuevo));
      if (viejo) empieza(viejo, a ? a.de : era, ve ? l : a.l, ve ?? a.en, Boolean(ve));
      return true;
    },
    /** Si hoy es de Navidad. */
    festeja(si) { fiesta = si; adorna(); },
  };
}
