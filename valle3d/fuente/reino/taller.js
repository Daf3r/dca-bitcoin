// (651) Donde se va juntando la obra del reino: las murallas, las casas y las torres dejan aquí sus piezas y pena.js las hace una sola malla.
import * as T from 'three';
import { ARO, caraPlana, piedra, tallada } from './canteria.js';
import { monte } from './forma.js';
import { camino } from './terreno.js';
import { mezcla, Modelo } from './util.js';
export const PIEDRAS = ['#efe2c6', '#e6d6b4', '#f4ead3'], ANIL = [['#22356f', '#4d6bb8'], ['#2b3f88', '#6081cc'], ['#1d3a6a', '#43699f']], BLANCA = '#fffaf0', REAL = ['#263f9e', '#6d92e4'];
/** Cada anillo, con lo suyo: abajo, las paredes de color y las tejas del pueblo; en medio, crema y pizarra lila; arriba, blanco y añil. */
export const PAREDES_DE = [['#f7cd86', '#a6d6bd', '#f1ae9b', '#b2d0e2', '#f6e0b4'], ['#fbf1dc', '#f6e6c6', '#fff7e8', '#f3dcc0'], ['#fffaf0', '#f6f0e6']], TECHOS_DE = [[['#a03c28', '#e2805a'], ['#b1462e', '#ec9670'], ['#7c3f34', '#b87866']], [['#4b447c', '#8c80bf'], ['#2b3f88', '#6081cc'], ['#5a4a72', '#9c86b4']], [ANIL[0], ANIL[1]]];
/** La versión ligera, la del teléfono y la de la calidad automática: está todo, con menos vecinos, pinos y libros, y losas más largas. */
export const LIGERA = () => new Modelo().detalle < 1;
/** El rastrillo, la copa que florece y el vitral, cada cosa con su dato; y dónde arden los braseros. */
export const REJA = new Modelo(), FLOR = new Modelo(), VITRAL = new Modelo(), VIDRIERA = new T.Vector3(), FUEGOS = [];
/** Lo que se va juntando: `S`, de sillares; `P`, pintado; `TE`, los techos. Las ventanas, las lámparas y los libros llevan lo suyo. */
export const S = new Modelo(), MUROS = [0, 1, 2].map(() => new Modelo()), P = new Modelo(), TE = new Modelo(), VENTANAS = [], LAMPARAS = [], LIBROS = [];
/** De dónde se cuelga lo de una fiesta (fiestas-reino.js) y por dónde escupe la muralla cuando llueve: el filo de cada muro y de las dos subidas, las puntas y los techos de las torres,
 * unos pinos, las caras que nada puede tapar y las gárgolas. Lo apunta cada cosa al levantarse. */
export const ANCLAS = { muros: [], filos: { abajo: [], arriba: [] }, puntas: [], ventanas: VENTANAS, pinos: [], techos: [], caras: [], gargolas: [] };
/** Las piedras sueltas del pie. */
export const ROCAS = new Modelo();
/** El centro de la torre de los libros. */
export const LIBRERIA = [53.5, -8];
/** (680) La puerta de esa torre: hacia dónde mira, a cuántos metros del centro queda y a qué altura se pisa; `arco`, medio ancho, alto y a cuánto del marco giran sus hojas. Por ahí salen los tres hermanos a la calle. */
export const PORTAL = { mira: -0.6, lejos: 3.05, piso: 36.05, arco: { w: 1.25, h: 3.95, sale: 0.5 } };
// Los techos llevan cuánto falta para el alero (0) o la cumbrera (1): de ahí sale el borde del manto de nieve.
TE.pon = function (g, c, o) { Modelo.prototype.pon.call(this, g, c, o); const q = this.partes.at(-1).attributes, p = q.position.array, h = q.hueso.array; let a = 1e9, b = -1e9; for (let i = 1; i < p.length; i += 3) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); } for (let i = 0; i < h.length; i++) h[i] = (p[i * 3 + 1] - a) / (b - a || 1); return this; };
// Todo esto se ve de lejos: los bloques llevan bisel solo arriba (20 triángulos en vez de 108) y lo redondo, menos lados.
for (const q of [S, P, TE, ...MUROS]) { q.detalle = 0.8; q.bloque = function (w, h, d, c, o = {}) { return this.pon(piedra(w, h, d, Math.min(o.r ?? 0.05, w * 0.3, h * 0.3, d * 0.3), true, Math.max(w, h, d) < 1.3), c, o); }; }
/** Antes de armar: el valle se monta más de una vez (el Modo ambiental, la calidad automática) y nada puede quedar repetido. */
export function vacia() { for (const l of [FUEGOS, VENTANAS, LAMPARAS, LIBROS, ...['muros', 'puntas', 'pinos', 'techos', 'caras', 'gargolas'].map((k) => ANCLAS[k])]) l.length = 0; for (const q of [REJA, FLOR, VITRAL, S, P, TE, ROCAS, ...MUROS]) q.partes = []; }
/** Lo mismo, a la misma altura, en las tres. */
export const todos = (donde, f) => { S.en(donde, () => P.en(donde, () => TE.en(donde, f))); };
/** Una ventana con su arco: [dónde, ancho, alto]. Se prende cuando «Tú» pasó por esa altura. */
export const ventanita = (x, y, z, w = 0.8, h = 1.2, ry = 0) => VENTANAS.push([P.m.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x, y, z)), w, h]);
export const farolon = (x, y, z, r = 0.24) => LAMPARAS.push([P.m.clone().multiply(new T.Matrix4().makeTranslation(x, y, z)), r]);
export const lejosDe = (x, y, z, r, alto = 5) => !camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < r && Math.abs(c.p.y - y) < alto);
/** La altura de la roca en (x, z), buscándola desde un poco más arriba de `y`. */
export function altoDe(x, z, y) { for (let q = y + 5; q > y - 7; q -= 0.14) if (monte(x, q, z) < 0) return q; return null; }
/** El muro con su arco, de `w` por `h`, y el hueco de `a` por `b`; `pie`, hasta dónde baja. */
export const arco = (w, h, a, b, d, pie = -3) => { const s = new T.Shape([[-w / 2, pie], [w / 2, pie], [w / 2, h], [-w / 2, h]].map((q) => new T.Vector2(...q))), q = new T.Path(); q.moveTo(-a / 2, pie + 0.1); q.lineTo(-a / 2, b - a / 2); q.absarc(0, b - a / 2, a / 2, Math.PI, 0, true); q.lineTo(a / 2, pie + 0.1); q.lineTo(-a / 2, pie + 0.1); s.holes.push(q); return tallada(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 9 }).translate(0, 0, -d / 2)); };
/** Las dovelas del arco. */
export const dovelas = (a, b, z, c = '#fbf4e2', N = 11) => { const r = a / 2, R = r + 0.72, u = 0.004; /* (659) la junta, de un dedo: por la de antes se veía el musgo del muro, y de lejos eran rayas verdes */ for (let i = 0; i < N; i++) { const t0 = (i / N) * Math.PI + u, t1 = ((i + 1) / N) * Math.PI - u, tm = (t0 + t1) / 2, k = i === (N - 1) / 2 ? 0.22 : 0, s = new T.Shape([[r, t0], [R + k, t0], [R + k, tm], [R + k, t1], [r, t1], [r, tm]].map(([q, t]) => new T.Vector2(Math.cos(t) * q, Math.sin(t) * q))); S.pon(new T.ExtrudeGeometry(s, { depth: 0.26, bevelEnabled: false }).translate(0, 0, -0.13), i % 2 ? c : '#dcc79c', { y: b - r, z }); } };
/** Los paños que cuelgan: añil liso, con su filo dorado. El único símbolo es la bandera. */
export const pano = (x, y, z, w, h) => { P.bloque(w, h, 0.07, '#2c4796', { x, y: y - h / 2, z, r: 0.02 }).bloque(w + 0.2, 0.14, 0.16, '#e8b64a', { x, y, z, r: 0.04 }); for (const l of [-1, 1]) P.bloque(0.12, h, 0.09, '#e8b64a', { x: l * (w / 2 - 0.16), y: y - h / 2, z, r: 0.02 }); P.bloque(w, 0.14, 0.09, '#e8b64a', { x, y: y - h + 0.1, z, r: 0.02 }); };
/** Una torre redonda, de diez caras: nace ancha, con su cornisa, sus almenas o su techo, y sus ventanas en caracol. */
export function torre(x, z, y0, y1, r, { techo = 0, n = 10, almenas = !techo, luces = 3, mira = 0, tono = 0, bola = true, de = PIEDRAS[tono % 3], tejas = ANIL[tono % 3], ancha = 1.3 } = {}) {
  const c = de, H = y1 - y0;
  todos({ x, y: y0, z, ry: mira }, () => {
    S.pon(caraPlana(r * 1.02, r * ancha, H * 0.36, n), c, { y: H * 0.18 }).pon(caraPlana(r, r * 1.02, H * 0.64 + 0.02, n), c, { y: H * 0.68 });
    S.pon(caraPlana(r * 1.28, r * 1.02, 0.7, n), '#f6edd8', { y: H - 0.1 }).pon(caraPlana(r * 1.28, r * 1.28, 0.5, n), '#f6edd8', { y: H + 0.5 });
    if (almenas) for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * ARO; S.bloque(r * 0.42, 0.75, 0.42, '#f6edd8', { x: Math.sin(a) * r * 1.14, y: H + 1.05, z: Math.cos(a) * r * 1.14, ry: a, r: 0.06 }); }
    if (techo) { ANCLAS.techos.push([x, y1 + 0.75, z, r * 1.52, techo]); TE.pon(caraPlana(0.02, r * 1.5, techo, n), tejas, { y: H + 0.7 + techo / 2 }).pon(caraPlana(r * 1.5, r * 1.36, 0.22, n), '#1b2c5c', { y: H + 0.62 }); if (bola) P.cil(0.05, 0.05, 1, '#e8b64a', { y: H + techo + 1, n: 5 }).esfera(0.2, '#ffd873', { y: H + techo + 1.5, n: 8 }); }
    for (let i = 0; i < luces; i++) { const a = (i % 3 - 1) * 0.63, y = mezcla(H * 0.45, H - 1.4, luces > 1 ? i / (luces - 1) : 1), q = r * 1.0; P.en({ y, ry: a }, () => { S.bloque(0.98, 1.5, 0.16, '#fbf4e2', { z: q * Math.cos(Math.PI / n), r: 0.05 }); ventanita(0, 0, q * Math.cos(Math.PI / n) + 0.09, 0.56, 1.1); }); }
  });
}
