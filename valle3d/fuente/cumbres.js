// Las dos cumbres del mapa de metas (campamento 494): el observatorio de la personal y la cabaña de la familiar, por etapas, con su mástil
// y las cuatro banderas. Solo para fotos (`cumbres.mjs` y `postales.mjs`); no entra en la app.
import * as T from 'three';
import { cabana, halos, ventana } from './camino.js';
import { arma } from './enseres.js';
import { banderines, fuego } from './enseres-ano.js';
import { mate } from './materiales.js';
import { estrella } from './navidad.js';
import { carpa } from './parada.js';
import { mata } from './pueblo.js';
import { mezcla, Modelo, semilla } from './util.js';

const PI = Math.PI, MAD = '#a8683a', MADO = '#7a4526', MADC = '#d39a5b', TABLA = '#f2dcae', HIERRO = '#27475a', ORO = '#ffce5a', CREMA = '#fff4de', AZUL = '#2b668c';
const RX = 8.1, RZ = 4.7, BOMBILLA = ['#ff6b5e', '#ffd45e', '#6fd0ff', '#8be08a', '#ff9a3a'];
/** Un punto del borde del claro, a `k` del radio. */
const orilla = (a, k = 1) => [Math.cos(a) * RX * k, Math.sin(a) * RZ * k];

/** El claro: tierra apisonada sobre un zócalo de piedra que baja hasta la ladera. */
function claro(m) {
  const az = semilla(31), n = 34;
  m.pon(new T.CylinderGeometry(1, 0.97, 7, 56), ['#77858c', '#8d999b'], { y: -3.5, sx: RX, sz: RZ });
  m.pon(new T.CylinderGeometry(1, 1, 0.12, 56), ['#b79a68', '#d3b983'], { y: 0.03, sx: RX - 0.35, sz: RZ - 0.35 });
  for (let f = 0; f < 4; f++) for (let i = 0; i < n; i++) {
    const [x, z] = orilla(((i + (f % 2) / 2) / n) * 2 * PI, 1 - f * 0.004), w = (2 * PI * ((RX + RZ) / 2)) / n;
    m.bloque(w * (0.86 + az() * 0.16), 0.5, 0.62, f ? ['#8a979c', '#7c8a91', '#95a1a3'][(az() * 3) | 0] : az() < 0.5 ? '#aab5b4' : '#97a4a7', { x, y: -0.08 - f * 0.5 + az() * 0.04, z, ry: -Math.atan2(z / RZ ** 2, x / RX ** 2) + PI / 2, r: 0.13 });
  }
  // El pasto y las matas que se arriman al muro: el claro sale de la pradera.
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 2 * PI + az() * 0.2, [x, z] = orilla(a, 1.07 + az() * 0.05), n = 5 + ((az() * 4) | 0), alto = 0.42 + az() * 0.4;
    if (i % 5 === 2) mata(m, x, -0.32, z, 0.5 + az() * 0.25, az, ['#ffd05e', '#fff4de', '#ff9f8a'], 5);
    for (let j = 0; j < n; j++) { const b = az() * 2 * PI, t = 0.16 + az() * 0.2; m.tubo([[x + Math.cos(b) * 0.1, -0.5, z + Math.sin(b) * 0.1], [x + Math.cos(b) * t * 0.6, -0.5 + alto * 0.7, z + Math.sin(b) * t * 0.6], [x + Math.cos(b) * t * 1.6, -0.5 + alto * 1.25, z + Math.sin(b) * t * 1.6]], (u) => 0.055 * (1 - u) + 0.006, ['#6fa64c', '#8bbd57', '#5f9a48'][j % 3], { n: 4, tramos: 5, tapas: false }); }
  }
}
/** La cerca de tablas con punta: deja libre la entrada, delante. */
function cerca(m) {
  const punta = (w, h) => { const s = new T.Shape(); s.moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(w / 2, h - w * 0.55).lineTo(0, h).lineTo(-w / 2, h - w * 0.55).closePath(); return s; };
  const tabla = punta(0.27, 1.28), k = 0.93;
  for (const [de, a] of [[2.07, 3.95], [-0.8, 0.98]]) {
    const L = 60, P = Array.from({ length: L + 1 }, (_, i) => orilla(mezcla(de, a, i / L), k));
    for (const y of [0.4, 0.88]) m.tubo(P.map(([x, z]) => [x, y, z]), 0.055, MADC, { n: 6, tramos: 60 });
    let s = 0, sig = 0.2;
    for (let i = 1; i <= L; i++) {
      const [ax, az] = P[i - 1], [bx, bz] = P[i], d = Math.hypot(bx - ax, bz - az);
      while (sig <= s + d) { const t = (sig - s) / d; m.placa(tabla, 0.07, TABLA, { x: mezcla(ax, bx, t), y: 0.08, z: mezcla(az, bz, t), ry: -Math.atan2(bz - az, bx - ax), bisel: 0.015 }); sig += 0.43; }
      s += d;
    }
  }
  // Los dos postes de la entrada, con su bola.
  for (const a of [2.07, 0.98]) { const [x, z] = orilla(a, k); m.bloque(0.32, 1.7, 0.32, MADC, { x, y: 0.85, z, r: 0.05 }).bloque(0.44, 0.12, 0.44, MAD, { x, y: 1.72, z, r: 0.04 }).esfera(0.19, ORO, { x, y: 1.93, z, n: 14 }); }
}
/** La fogata: piedras, leños y las llamas dibujadas. */
function fogata(G, m, h, x, z) {
  for (let i = 0; i < 10; i++) m.bloque(0.36, 0.28, 0.3, i % 2 ? '#8e9aa0' : '#a3adb0', { x: x + Math.cos(i * 0.628) * 0.68, y: 0.18, z: z + Math.sin(i * 0.628) * 0.6, ry: i, r: 0.09 });
  for (const g of [0.5, -0.5, 1.5]) m.cil(0.1, 0.1, 1.05, MADO, { x, y: 0.3, z, rz: 1.35, ry: g, n: 8 });
  G.add(fuego(x, 0.24, z, 0.66));
  h.push([x, 1, z + 0.3, 1.5]);
}
/** El observatorio: la torre redonda con su cúpula, el telescopio que asoma y el cuarto de al lado. */
function observatorio(m, v, encendido) {
  const CRE = '#f6e7c4', CRE2 = '#e3cd9d', G = '#e2a63c', vidrio = encendido ? '#ffdc93' : '#3f7480', V = encendido ? v : m;
  const ven = (x, y, z, w, h, ry = 0) => ventana(m, V, x, y, z, w, h, G, { vidrio, ry });
  // El cuarto, con su terraza, su puerta y dos ventanas.
  m.bloque(4.1, 2.3, 3.0, CRE, { x: -2.9, y: 1.15, z: 0.1, r: 0.09 }).bloque(4.35, 0.26, 3.25, CRE2, { x: -2.9, y: 0.13, z: 0.1, r: 0.05 }).bloque(4.4, 0.22, 3.3, G, { x: -2.9, y: 2.38, z: 0.1, r: 0.06 });
  for (let i = 0; i <= 8; i++) m.cil(0.05, 0.05, 0.62, HIERRO, { x: -4.95 + i * 0.5, y: 2.78, z: 1.6, n: 6 });
  for (let i = 0; i <= 5; i++) m.cil(0.05, 0.05, 0.62, HIERRO, { x: -4.95, y: 2.78, z: 1.6 - i * 0.58, n: 6 });
  m.tubo([[-0.95, 3.1, 1.6], [-4.95, 3.1, 1.6]], 0.06, G, { n: 7, tramos: 1 }).tubo([[-4.95, 3.1, 1.6], [-4.95, 3.1, -1.3]], 0.06, G, { n: 7, tramos: 1 });
  m.bloque(0.98, 1.72, 0.14, '#6a3a1e', { x: -2.75, y: 0.92, z: 1.62, r: 0.05 }).torno([[0, 0], [0.49, 0], [0.49, 0.13], [0, 0.13]], '#6a3a1e', { x: -2.75, y: 1.78, z: 1.56, rx: PI / 2, n: 24 });
  m.tubo([[-3.31, 0.1, 1.64], [-3.31, 1.78, 1.64], [-3.14, 2.17, 1.64], [-2.75, 2.33, 1.64], [-2.36, 2.17, 1.64], [-2.19, 1.78, 1.64], [-2.19, 0.1, 1.64]], 0.085, G, { n: 8, tramos: 40 });
  m.esfera(0.075, ORO, { x: -2.42, y: 0.95, z: 1.74, n: 10 }).bloque(1.7, 0.17, 0.75, '#cdbb95', { x: -2.75, y: 0.08, z: 1.98, r: 0.05 });
  ven(-4.15, 1.22, 1.6, 0.68, 0.86);
  // La torre.
  m.torno([[0, 0], [2.55, 0], [2.55, 0.26], [2.36, 0.32], [2.3, 2.9], [2.36, 2.95], [0, 2.95]], (_x, y) => (y < 0.29 ? CRE2 : CRE), { x: 0.9, n: 48 });
  m.torno([[2.3, 2.82], [2.56, 2.86], [2.62, 3.0], [2.56, 3.14], [2.3, 3.18]], G, { x: 0.9, n: 48 });
  const D = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * (PI / 2); return [2.42 * Math.cos(a), 3.12 + 2.42 * Math.sin(a)]; });
  m.torno(D, AZUL, { x: 0.9, n: 48 });
  for (let i = 0; i < 12; i++) m.en({ x: 0.9, ry: (i / 12) * 2 * PI + 0.2 }, () => m.tubo(D.slice(0, 12).map(([r, y]) => [r + 0.015, y, 0]), 0.032, '#5590b4', { n: 5, tramos: 16, tapas: false }));
  // La rendija abierta y el telescopio, que apunta arriba y a la derecha.
  m.en({ x: 0.9, ry: -0.72 }, () => {
    for (const s of [-1, 1]) m.tubo(D.slice(1).map(([r, y]) => [(r + 0.05) * 0.985, y, s * 0.52]), 0.075, G, { n: 7, tramos: 22 });
    for (let i = 1; i < 12; i++) { const [r0, y0] = D[i], [r1, y1] = D[i + 1] ?? D[i]; m.bloque(0.09, Math.hypot(r1 - r0, y1 - y0) + 0.06, 0.98, '#17354c', { x: (r0 + r1) / 2 + 0.02, y: (y0 + y1) / 2, rz: Math.atan2(r0 - r1, y1 - y0), r: 0.02 }); }
    m.en({ x: 0.75, y: 3.95, rz: -0.98 }, () => {
      m.torno([[0, 0], [0.4, 0], [0.4, 1.9], [0, 1.9]], '#f0b440', { n: 26 }).torno([[0.42, 0.95], [0.49, 1], [0.49, 1.2], [0.42, 1.25]], '#b97f22', { n: 26 }).torno([[0.38, 1.8], [0.55, 1.86], [0.58, 2.7], [0.55, 2.76], [0.46, 2.76], [0.46, 2.6], [0, 2.6]], '#ffd27a', { n: 28 });
      m.torno([[0.54, 2.66], [0.63, 2.7], [0.63, 2.8], [0.54, 2.84]], AZUL, { n: 28 }).esfera(0.46, ['#7fd0e8', '#d9f7ff'], { y: 2.62, sy: 0.28, n: 22 });
    });
  });
  for (const a of [0.42, -0.5]) m.en({ x: 0.9, ry: a }, () => { const antes = V.m; V.m = m.m.clone(); ven(0, 1.55, 2.33, 0.78, 1.0); V.m = antes; });
}
/** Un farol de pie, con su vidrio encendido. */
function farola(m, v, h, x, z, alto = 3.1) {
  m.cil(0.2, 0.14, 0.3, HIERRO, { x, y: 0.18, z, n: 12 }).cil(0.085, 0.07, alto, HIERRO, { x, y: alto / 2, z, n: 10 }).cil(0.2, 0.26, 0.1, HIERRO, { x, y: alto + 0.03, z, n: 12 });
  v.cil(0.21, 0.27, 0.54, '#ffe19a', { x, y: alto + 0.34, z, n: 14 });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.78; m.tubo([[x + Math.cos(a) * 0.22, alto + 0.06, z + Math.sin(a) * 0.22], [x + Math.cos(a) * 0.28, alto + 0.62, z + Math.sin(a) * 0.28]], 0.026, HIERRO, { n: 5, tramos: 1 }); }
  m.cil(0.38, 0.05, 0.32, HIERRO, { x, y: alto + 0.76, z, n: 14 }).esfera(0.07, ORO, { x, y: alto + 0.96, z, n: 10 });
  h.push([x, alto + 0.34, z + 0.2, 1.9]);
}
/** El cable con sus bombillas de colores. */
function guirnalda(m, v, a, b, cae, n, color = 0) {
  const en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)];
  m.tubo(Array.from({ length: 11 }, (_, i) => en(i / 10)), 0.024, '#2b3a44', { n: 5, tramos: 22, tapas: false });
  for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.5) / n); m.cil(0.055, 0.055, 0.09, '#2b3a44', { x, y: y - 0.05, z, n: 7 }); v.esfera(0.125, BOMBILLA[(i + color) % 5], { x, y: y - 0.2, z, sy: 1.2, n: 12 }); }
}
/** El humo de la chimenea: bocanadas redondas que se abren al subir. */
let bocanada;
function humo(G, x, y, z) {
  if (!bocanada) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const k = c.getContext('2d'), g = k.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(255,253,246,.9)'); g.addColorStop(0.55, 'rgba(255,250,240,.55)'); g.addColorStop(1, 'rgba(255,250,240,0)');
    k.fillStyle = g;
    k.fillRect(0, 0, 128, 128);
    bocanada = new T.CanvasTexture(c);
    bocanada.colorSpace = T.SRGBColorSpace;
  }
  for (let i = 0; i < 8; i++) {
    const u = i / 7, s = new T.Sprite(new T.SpriteMaterial({ map: bocanada, transparent: true, depthWrite: false, opacity: 0.8 * (1 - u) ** 0.8 + 0.08, fog: false }));
    s.position.set(x - 0.15 * i - 0.09 * i * u, y + 0.34 * i, z + 0.04 * Math.sin(i * 2));
    s.scale.setScalar(0.75 + 1.25 * u);
    s.renderOrder = 18;
    G.add(s);
  }
}
/** El hito de la llegada: tres gradas, el mojón de piedras que se va apilando en las cumbres y la estrella de oro encima. */
function hito(m, o, x, z) {
  const az = semilla(6);
  for (const [r, y, c] of [[1.45, 0.16, '#cfc9b6'], [1.14, 0.44, '#e0dbc8'], [0.86, 0.72, '#efeada']]) m.torno([[0, -0.15], [r, -0.15], [r + 0.03, 0.08], [r - 0.05, 0.14], [0, 0.14]], c, { x, y, z, n: 40 });
  let y = 0.86;
  for (const [r, a] of [[0.78, 0.5], [0.68, 0.44], [0.57, 0.4], [0.45, 0.35], [0.33, 0.29]]) {
    m.pon(new T.SphereGeometry(1, 22, 14), ['#7f8d95', '#c3cccd'], { x: x + (az() - 0.5) * 0.1, y: y + a / 2, z: z + (az() - 0.5) * 0.08, sx: r, sy: a * 0.6, sz: r * 0.86, ry: az() * 3, rz: (az() - 0.5) * 0.1 });
    y += a * 0.96;
  }
  // La placa con la montaña, al frente, y el ramo de laurel a los pies.
  m.torno([[0, 0], [0.4, 0], [0.43, 0.03], [0.43, 0.09], [0.36, 0.11], [0.34, 0.07], [0, 0.07]], '#f0b440', { x, y: 1.36, z: z + 0.69, rx: PI / 2 - 0.08, n: 34 });
  const s = new T.Shape([[-0.25, -0.15], [0.25, -0.15], [0.11, 0.08], [0.05, 0.02], [-0.05, 0.19]].map(([a, b]) => new T.Vector2(a, b)));
  m.placa(s, 0.05, '#fff1c2', { x, y: 1.36, z: z + 0.76, rx: -0.08, bisel: 0.01 });
  o.en({ x, y: y + 0.72, z }, () => estrella(o, 0.86, 0.38, 0.24, {}));
  for (let i = 0; i < 9; i++) { const a = 0.15 + i * 0.36; mata(m, x + Math.cos(a) * 1.75, 0.08, z + Math.sin(a) * 1.35, 0.3, az, ['#ffd05e', '#fff4de', '#ff8f7a'], 5); }
}
/** Dónde va el mástil; la bandera se pone aparte. */
export const MASTIL = { x: 5.35, z: -1.35, alto: 7.1 };
/** `tipo`: personal o familia. `fase`: 0, la tienda; 1, la cerca; 2, la casa; 3, las luces; 4, el hito. Mira al frente y mide unos 16 m de ancho. */
export function obra(tipo, fase) {
  const G = new T.Group(), m = new Modelo(), v = new Modelo(), o = new Modelo(), h = [], personal = tipo === 'personal', az = semilla(9);
  claro(m);
  m.cil(0.12, 0.075, MASTIL.alto, CREMA, { x: MASTIL.x, y: MASTIL.alto / 2, z: MASTIL.z, n: 12 }).esfera(0.2, ORO, { x: MASTIL.x, y: MASTIL.alto + 0.12, z: MASTIL.z, n: 16 }).bloque(0.7, 0.36, 0.7, '#a9b4b4', { x: MASTIL.x, y: 0.2, z: MASTIL.z, r: 0.1 });
  if (fase < 2) {
    // La carpa trae un resplandor que baja hasta el suelo y ahí se corta: aquí lleva el suyo, más chico.
    const c = carpa({ x: -2.6, y: 0.08, z: -0.9, firme: 1 }, 1.3);
    c.children.filter((o) => o.material?.blending === T.AdditiveBlending).forEach((o) => o.removeFromParent());
    G.add(c);
    h.push([-0.65, 2.55, 1.6, 1.5], [-2.6, 1.7, 1.6, 1.5]);
    fogata(G, m, h, 1.75, 0.55);
    // El tronco para sentarse y la leña.
    m.cil(0.3, 0.3, 2.1, MAD, { x: 1.9, y: 0.34, z: -1.25, rz: PI / 2, ry: 0.12, n: 14 });
    for (const s of [-1, 1]) m.cil(0.24, 0.24, 0.02, '#e2b67c', { x: 1.9 + 1.05 * s, y: 0.34 - 0.0 * s, z: -1.25 - 0.125 * s, rz: PI / 2, ry: 0.12, n: 14 });
  } else if (personal) m.en({ x: -1.75, y: 0.06, z: -1.3, s: 1.0 }, () => { v.m = m.m.clone(); observatorio(m, v, true); v.m = new T.Matrix4(); });
  else m.en({ x: -2.5, y: 0.08, z: -1.3, s: 1.24, ry: 0.2 }, () => { cabana(m, v); });
  if (fase >= 1) cerca(m);
  if (fase === 1) {
    // La obra: tablas apiladas y el caballete.
    for (let i = 0; i < 9; i++) m.bloque(2.7, 0.14, 0.3, i % 2 ? '#e0b070' : '#d09a58', { x: 3.75 + (az() - 0.5) * 0.14, y: 0.16 + Math.floor(i / 3) * 0.16, z: -2.1 + (i % 3) * 0.34, ry: 0.05, r: 0.03 });
    for (const s of [-1, 1]) for (const z of [-1, 1]) m.tubo([[-6 + s * 0.65, 0.05, -0.3 + z * 0.36], [-6 + s * 0.6, 0.98, -0.3 + z * 0.06]], 0.06, MADO, { n: 6, tramos: 1 });
    m.bloque(1.7, 0.14, 0.16, MADC, { x: -6, y: 1.03, z: -0.3, r: 0.03 }).bloque(2.3, 0.07, 0.34, '#f0cf9a', { x: -5.9, y: 1.14, z: -0.3, r: 0.02 });
  }
  if (fase >= 2) {
    // El caminito de losas hasta la puerta.
    const px = personal ? -4.5 : -2.2;
    for (let i = 0; i < 6; i++) m.torno([[0, 0], [0.5, 0], [0.54, 0.05], [0.46, 0.09], [0, 0.09]], i % 2 ? '#e4dcc4' : '#d3cbb4', { x: mezcla(px, -1.1, (i / 5) ** 1.3) + (i % 2 ? 0.12 : -0.1), y: 0.06, z: 1.1 + i * 0.6, sx: 1.15, sz: 0.62, ry: i, n: 18 });
  }
  if (fase >= 3) {
    const P = [[2.23, 0.93], [0.82, 0.93], [3.5, 0.9], [-0.42, 0.9]].map(([a, k]) => orilla(a, k)), T0 = 3.75;
    P.forEach(([x, z], i) => farola(m, v, h, x, z, i < 2 ? T0 : 3));
    // La guirnalda cruza la entrada, por encima de todos.
    guirnalda(m, v, [P[0][0], T0 - 0.05, P[0][1]], [P[1][0], T0 - 0.05, P[1][1]], 0.5, 17);
    for (const [x, z] of personal ? [[-6.2, 0.75], [-3.1, 0.75], [1.8, 0.9]] : [[-4.6, 1.25], [0.2, 1.25], [1.3, -0.2]]) { m.torno([[0, 0], [0.26, 0], [0.36, 0.42], [0.4, 0.46], [0.34, 0.5], [0, 0.44]], '#c9603a', { x, y: 0.08, z, n: 20 }); mata(m, x, 0.62, z, 0.42, az, ['#f2584e', '#ffd05e', '#fff4de'], 9); }
    if (!personal) humo(G, -2.5 - 1.2 * 1.24 - 0.2, 0.08 + 4.95 * 1.24, -1.3 - 0.7 * 1.24 + 0.3);
  }
  if (fase >= 4) {
    m.en({ x: 3.5, z: 0.35, s: 1.17 }, () => o.en({ x: 3.5, z: 0.35, s: 1.17 }, () => hito(m, o, 0, 0)));
    h.push([3.5, 5, 0.9, 2.2]);
    // Los banderines van del tejado al mástil.
    G.add(banderines(['#e8573c', '#ffc94d', '#fff4de', '#2fb8a6', '#ff9a3a'], [[personal ? [-0.2, 5.62, -1.3] : [0.66, 4.95, -1.95], [MASTIL.x, 5.0, MASTIL.z], 0.55]]));
  }
  G.add(arma(m, v.partes.length ? v : null, o.partes.length ? o : null), halos(h, '#ffa640', 0.9));
  return G;
}

/** La fiesta de la llegada: papelillos en el aire y, donde detrás hay cielo, tres cohetes abiertos. */
export function festejo(noche, cohetes = noche) {
  const G = new T.Group(), n = 190, az = semilla(17), im = new T.InstancedMesh(new T.PlaneGeometry(0.3, 0.17), new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false }), n), M = new T.Matrix4(), C = new T.Color();
  for (let i = 0; i < n; i++) {
    M.compose(new T.Vector3((az() - 0.5) * 17, 1.2 + az() * 7.4, -2.5 + az() * 8), new T.Quaternion().setFromEuler(new T.Euler(az() * 6, az() * 6, az() * 6)), new T.Vector3(1, 1, 1));
    im.setMatrixAt(i, M);
    im.setColorAt(i, C.set(['#ff8a2b', '#ffd35e', '#fff4de', '#35c1ae', '#ff6b5e', '#8fd0ff'][i % 6]).multiplyScalar(noche ? 0.85 : 1));
  }
  im.frustumCulled = false;
  G.add(im);
  if (cohetes) for (const [x, y, z, s, c, k] of [[-7.6, 6.3, -13, 5.4, '#ffd98a', 1], [3.7, 7.0, -17, 5, '#ff9fc0', 2], [-2.4, 8.3, -22, 4.2, '#9fe0ff', 3]]) {
    const l = document.createElement('canvas'), q = l.getContext('2d'), b = semilla(k * 7);
    l.width = l.height = 512;
    q.translate(256, 256);
    q.lineCap = 'round';
    for (let i = 0; i < 74; i++) {
      const a = b() * 2 * PI, R = 90 + 150 * Math.sqrt(b()), cae = 26 * (R / 240) ** 2, g = q.createLinearGradient(0, 0, Math.cos(a) * R, Math.sin(a) * R + cae);
      g.addColorStop(0, `${c}00`); g.addColorStop(0.55, `${c}66`); g.addColorStop(1, '#fffbe8');
      q.strokeStyle = g;
      q.lineWidth = 2.2 + b() * 2;
      q.beginPath(); q.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); q.quadraticCurveTo(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6, Math.cos(a) * R, Math.sin(a) * R + cae); q.stroke();
      q.fillStyle = '#fffbe8'; q.beginPath(); q.arc(Math.cos(a) * R, Math.sin(a) * R + cae, 3.4, 0, 7); q.fill();
    }
    const t = new T.CanvasTexture(l);
    t.colorSpace = T.SRGBColorSpace;
    const u = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
    u.position.set(x, y, z);
    u.scale.setScalar(s);
    G.add(u);
  }
  return G;
}

const SIGNOS = {
  sol: ['#c4481a', 'M0-9L2-5 7-6 5-2 9 1 5 3 6 7 2 6 0 10-2 6-7 7-6 2-10 0-6-2-7-7-2-5Z'],
  luna: ['#4a47ad', 'M6-7A9 9 0 1 0 7 6A8 8 0 0 1 6-7Z'],
  pino: ['#0b7a5c', 'M0-10L-7 0H-4L-9 6H-2V10H2V6H9L4 0H7Z'],
  flor: ['#bd2f61', 'M-4.3 -5.6a4.3 4.3 0 1 0 8.6 0a4.3 4.3 0 1 0 -8.6 0ZM1 -1.7a4.3 4.3 0 1 0 8.6 0a4.3 4.3 0 1 0 -8.6 0ZM-1 4.5a4.3 4.3 0 1 0 8.6 0a4.3 4.3 0 1 0 -8.6 0ZM-7.6 4.5a4.3 4.3 0 1 0 8.6 0a4.3 4.3 0 1 0 -8.6 0ZM-9.6 -1.7a4.3 4.3 0 1 0 8.6 0a4.3 4.3 0 1 0 -8.6 0Z'],
};
/** El paño de una bandera, con el borde izquierdo en el origen: el mismo signo que `arte-cumbres.js`. */
export function pano(id, w = 3.1, alto = 2.05) {
  const [fondo, d] = SIGNOS[id], c = document.createElement('canvas'), k = c.getContext('2d');
  c.width = 620;
  c.height = 410;
  k.fillStyle = fondo;
  k.fillRect(0, 0, 620, 410);
  k.strokeStyle = '#ffd98a';
  k.lineWidth = 9;
  k.strokeRect(24, 24, 572, 362);
  k.fillStyle = '#fff5cf';
  k.translate(318, 205);
  k.scale(13.4, 13.4);
  k.fill(new Path2D(d));
  if (id === 'flor') { k.fillStyle = '#ffb63d'; k.beginPath(); k.arc(0, 0, 3.3, 0, 7); k.fill(); }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  const g = new T.PlaneGeometry(w, alto, 40, 14).translate(w / 2, 0, 0), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w; p.setXYZ(i, p.getX(i) - 0.12 * u * u, p.getY(i) - 0.16 * u * u + 0.05 * Math.sin(u * 6) * u, 0.3 * Math.sin(u * 6.6 + 0.5 + p.getY(i) * 0.25) * Math.min(1, u * 2.4)); }
  g.computeVertexNormals();
  g.setAttribute('color', new T.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3));
  const o = new T.Mesh(g, mate({ map: t, side: T.DoubleSide })), m = new Modelo(), G = new T.Group();
  o.castShadow = o.receiveShadow = true;
  for (const y of [-0.44, 0.44]) m.torno([[0.1, -0.05], [0.14, 0], [0.1, 0.05]], ORO, { y: y * alto, n: 14 });
  o.position.x = 0.1;
  G.add(o, arma(m));
  return G;
}
