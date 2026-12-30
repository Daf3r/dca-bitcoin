// (832) Lo que sacan los diez del arrecife a la plaza en cada rato, y lo que se lleva en la mano. Las piezas de la plaza van en metros, con el piso en y = 0 y el frente hacia +z; lo de la mano, en medidas de oso
// (100 = su altura), como en enseres.js. Ninguna mesa pasa de 1.3 m: la cara de un vecino empieza a los 1.9 y la de un niño, a los 1.3.
import * as T from 'three';
import { halos } from './camino.js';
import { arma, enCapa } from './enseres.js';
import { lancha, pescado } from './lanchas.js';
import { U } from './materiales.js';
import { cuernos, manta, MAR, red, soga, tronco, tubos, valva, vidriecito } from './piezas-mar.js';
import { tortuguita } from './tortuguita.js';
import { conchita } from './plaza-mar.js';
import { mezcla, mezclaColor, Modelo, semilla, tope } from './util.js';

const { PI, sin, cos, abs, floor, max, min } = Math, ARO = PI * 2, HOJA = ['#3f8f4a', '#5aa85a', '#2f7440'];
/** Una pieza de la plaza: `f(m, v)`; `m` es lo quieto y `v`, lo que alumbra de noche. `h`: halos. */
const pieza = (f, h, tono = '#ff9a45', fuerza = 0.6) => { const m = new Modelo(), v = new Modelo(); f(m, v); const G = arma(m, v); if (h) G.add(halos(h, tono, fuerza)); return enCapa(G); };
/** Una hoja de huerta acostada: el plato de la costa. */
const hoja = (m, L, W, c = HOJA[1], o = {}) => m.en(o, () => { m.pon(...manta(2, 8, (i, j) => { const u = j / 8, l = i - 1, w = W * sin(PI * (0.06 + 0.9 * u)) ** 0.6; return [(u - 0.5) * L, 0.012 + 0.05 * abs(l) + 0.02 * sin(u * 9 + l), l * w * 0.5, i === 1 ? '#8cc777' : j % 2 ? c : HOJA[0]]; })); });
/** Un tablón gastado, con su veta. */
const tablon = (m, w, d, y, o = {}, C = [MAR.tronco3, MAR.tronco, '#b99b78']) => { const n = o.n ?? 3; for (let i = 0; i < n; i++) m.bloque(w - (i % 2) * 0.12, 0.1, d / n - 0.03, C[i % C.length], { x: (o.x ?? 0) + ((i * 7) % 3 - 1) * 0.04, y, z: (o.z ?? 0) + (i - (n - 1) / 2) * (d / n), r: 0.03 }); };
/** El coco verde: entero, o abierto por arriba con su pajilla. */
const coco = (m, r, o = {}, abierto = false, paja = MAR.coral) => m.en(o, () => { m.esfera(r, ['#4f8f3e', '#8fc452'], { sy: 1.1, n: 11 }); if (abierto) { m.cil(r * 0.62, r * 0.7, r * 0.16, '#fff8ea', { y: r * 0.98, n: 11 }).cil(r * 0.44, r * 0.44, r * 0.05, '#d9ecd8', { y: r * 1.06, n: 10 }).tubo([[r * 0.1, r, 0], [r * 0.3, r * 1.9, 0], [r * 0.75, r * 2.2, 0]], r * 0.085, paja, { n: 5, tramos: 5 }); } else m.cil(r * 0.12, r * 0.2, r * 0.16, '#a98a55', { y: r * 1.12, n: 6 }); });
const jicara = (m, r, o, lleno, C = ['#7a4a2b', '#a2683d']) => m.en(o, () => m.torno([[0, 0], [r * 0.5, 0], [r * 0.95, r * 0.45], [r, r * 0.62], [r * 0.88, r * 0.6], [r * 0.5, r * 0.3], [0, r * 0.26]], C, { n: 14 }).cil(r * 0.86, r * 0.84, 0.03, lleno, { y: r * 0.5, n: 12 }));
const canasto = (m, r, o, f) => m.en(o, () => { m.torno([[0, 0.02], [r * 0.7, 0.02], [r * 0.98, r * 0.42], [r * 1.04, r * 0.74], [r * 1.12, r * 0.8], [r * 1.04, r * 0.88], [r * 0.92, r * 0.8], [0, r * 0.66]], (_x, y) => (floor((y / r) * 9) % 2 ? MAR.palma3 : MAR.palma), { n: 18 }); f?.(r * 0.78); });
/** El pescado frito: gordo, con su panza clara y sus rayas de la plancha. Mira a +x. */
const pez = (m, k, o = {}, C = ['#f6d7a0', '#c9763a']) => m.en({ ...o, s: k }, () => { m.esfera(1, C, { y: 0.16, sx: 0.5, sy: 0.17, sz: 0.24, n: 12 }).pon(new T.ConeGeometry(0.24, 0.32, 4), C[1], { x: -0.6, y: 0.17, rz: -PI / 2, sz: 0.34 }).pon(new T.ConeGeometry(0.13, 0.26, 4), C[1], { x: 0.02, y: 0.34, z: -0.02, sz: 0.3 }); for (let i = 0; i < 3; i++) m.bloque(0.035, 0.05, 0.26, '#8a4a24', { x: -0.2 + i * 0.17, y: 0.31, rx: 0, r: 0.01 }); m.esfera(0.045, '#fff', { x: 0.36, y: 0.25, z: 0.13, n: 7 }).esfera(0.026, MAR.tinta, { x: 0.375, y: 0.26, z: 0.165, n: 6 }); });
const pupusa = (m, r, o) => m.en(o, () => m.torno([[0, 0], [r, 0], [r + 0.02, 0.05], [r - 0.05, 0.09], [0, 0.1]], (x, y, z) => (y > 0.07 && sin(x * 29) * cos(z * 26) > 0.3 ? '#b9763a' : '#f3d79c'), { n: 14 }));
const brasas = (v, n, w, d, y, x = 0, z = 0) => { for (let i = 0; i < n; i++) v.pon(new T.DodecahedronGeometry(0.075 + (i % 3) * 0.02, 0), i % 2 ? '#ff6a2c' : '#ffb347', { x: x + (((i * 0.618) % 1) - 0.5) * w, y, z: z + (((i * 0.377) % 1) - 0.5) * d }); };
/** Tres piedras de coral que cargan algo. */
const piedras = (m, r, a = 0.42, n = 3) => { for (let i = 0; i < n; i++) m.pon(new T.IcosahedronGeometry(a, 1), ['#e2b9a0', '#cfa992', '#ecd6bc'][i % 3], { x: sin(i * (ARO / n) + 0.5) * r, y: a * 0.62, z: cos(i * (ARO / n) + 0.5) * r, sy: 0.85, ry: i }); };
const lenos = (m, r, y, n = 5) => { for (let i = 0; i < n; i++) m.cil(0.08, 0.1, r * 1.5, i % 2 ? MAR.tronco2 : MAR.tronco, { x: sin(i * 1.26) * r * 0.5, y, z: cos(i * 1.26) * r * 0.5, rz: PI / 2, ry: i * 1.26 + 1.57, n: 6 }); };
/** Una lancha volteada que sirve de mostrador: la quilla para arriba, y encima un tablón. */
const volteada = (m, L, C, H = 0.86, A = 0.76) => m.en({ y: 0.06, rx: PI }, () => lancha(m, { L, A, H, C, bancas: false, lados: 20 }));

// ── De la plaza ──
/** La plancha de las pupusas: un casco cortado a lo largo con la plancha de hierro encima y las brasas abajo. A la derecha, la masa, el curtido y las hojas donde se sirven. */
export const plancha = () => pieza((m, v) => {
  m.en({ y: 0.84 }, () => lancha(m, { L: 2.02, A: 0.72, H: 0.7, C: [MAR.poza, MAR.cal, MAR.coral], bancas: false, llena: -0.12, lados: 24 }));
  for (const x of [-0.95, 0.95]) tronco(m, [[x, 0.1, -0.56], [x, 0.16, 0], [x, 0.1, 0.56]], 0.17, { n: 7, nudos: 0 }); // los dos rollos que la sostienen
  for (const [x, c] of [[-1.25, MAR.coral], [-0.62, MAR.cal], [0, MAR.miel], [0.62, MAR.cal], [1.25, MAR.coral]]) m.pon(...conchita(c), { x, y: 0.5, z: 0.6 - abs(x) * 0.09, rx: 0.42, s: 0.3 });
  brasas(v, 15, 1.7, 0.7, 0.93, -0.62); m.bloque(1.84, 0.09, 1.06, '#4a4640', { x: -0.62, y: 1.08, r: 0.03 }).bloque(1.72, 0.02, 0.94, '#5f5a52', { x: -0.62, y: 1.13, r: 0.01 });
  for (const [x, z, r] of [[-1.25, -0.24, 0.24], [-0.72, -0.27, 0.25], [-0.2, -0.22, 0.24], [-1.18, 0.26, 0.25], [-0.62, 0.25, 0.24], [-0.1, 0.28, 0.23]]) pupusa(m, r, { x, y: 1.14, z });
  m.bloque(1.3, 0.1, 1.06, MAR.tronco3, { x: 1.02, y: 1.08, r: 0.03 }); jicara(m, 0.36, { x: 0.72, y: 1.12, z: -0.14 }, '#fff0cf'); m.esfera(0.24, '#fff3d8', { x: 0.72, y: 1.36, z: -0.14, sy: 0.7, n: 10 });
  m.cil(0.21, 0.21, 0.46, '#cfeee2', { x: 1.28, y: 1.36, z: -0.24, n: 12 }).cil(0.18, 0.18, 0.3, '#f0b7a4', { x: 1.28, y: 1.32, z: -0.22, n: 10 }).cil(0.23, 0.23, 0.08, MAR.coral, { x: 1.28, y: 1.62, z: -0.24, n: 12 });
  for (let i = 0; i < 3; i++) hoja(m, 0.72, 0.4, HOJA[i], { x: 1.1, y: 1.13 + i * 0.03, z: 0.3, ry: 0.25 * i - 0.1 }); pupusa(m, 0.2, { x: 1.1, y: 1.24, z: 0.3 });
}, [[-0.62, 1.05, 0.7, 2.4]], '#ff8a3a', 0.6);
/** El comal de barro sobre tres piedras de coral, con sus tortillas, y al lado la batea de masa y el canasto que las guarda calientes. */
export const comalDePlaya = () => pieza((m, v) => {
  piedras(m, 0.66); lenos(m, 0.5, 0.14); brasas(v, 9, 0.8, 0.8, 0.24);
  m.torno([[0, 0.62], [0.72, 0.64], [0.98, 0.78], [0.94, 0.84], [0.7, 0.74], [0, 0.71]], '#a5613f', { n: 24 });
  for (const [x, z, r] of [[-0.36, -0.2, 0.27], [0.3, -0.3, 0.26], [0.02, 0.3, 0.28], [0.52, 0.18, 0.22]]) m.torno([[0, 0], [r, 0], [r, 0.035], [0, 0.045]], (x_, y, z_) => (y > 0.03 && sin(x_ * 23) * cos(z_ * 21) > 0.42 ? '#d39a55' : '#fbe9bd'), { x, y: 0.77, z, n: 14 });
  m.en({ x: 1.72, z: 0.1 }, () => { m.cil(0.4, 0.44, 0.5, MAR.tronco2, { y: 0.25, n: 10 }); m.torno([[0, 0.5], [0.5, 0.52], [0.66, 0.74], [0.6, 0.76], [0.4, 0.62], [0, 0.6]], [MAR.tronco, MAR.tronco3], { n: 16, sx: 1.12 }).esfera(0.42, '#fff3d6', { y: 0.72, sy: 0.55, n: 12 }); });
  canasto(m, 0.52, { x: -1.68, z: 0.3 }, () => { for (let i = 0; i < 4; i++) m.cil(0.34, 0.34, 0.05, i % 2 ? '#fbe9bd' : '#f1d79c', { y: 0.38 + i * 0.055, x: (i % 2) * 0.05, n: 14 }); m.pon(...manta(3, 14, (i, j) => { const a = (j / 14) * ARO, r = [0.36, 0.52, 0.6, 0.62][i]; return [sin(a) * r, [0.6, 0.55, 0.42, 0.28][i] + 0.05 * sin(a * 4), cos(a) * r, i > 1 ? MAR.poza : MAR.cal]; })); });
}, [[0, 0.4, 0.6, 2.4]], '#ff8a3a', 0.7);
/** La mesa del almuerzo: tablones sobre dos troncos, con dos pescados fritos en hoja, cocos con pajilla, limón y tortillas. 6.4 × 1.1 × 1.6 m. */
export const mesaDeAlmuerzo = () => pieza((m) => {
  for (const x of [-2.3, 2.3]) { m.cil(0.34, 0.4, 0.86, MAR.tronco2, { x, y: 0.43, n: 11 }).pon(new T.TorusGeometry(0.37, 0.05, 5, 16), MAR.soga, { x, y: 0.62, rx: PI / 2 }); }
  tablon(m, 6.4, 1.5, 0.93, { n: 4 }); m.en({ y: 0.99 }, () => {
    for (const [x, ry, k] of [[-1.55, 0.12, 1.0], [0.75, -0.1, 1.08]]) { hoja(m, 1.9, 1.0, HOJA[1], { x, ry, z: 0.06 }); pez(m, k, { x: x + 0.04, y: 0.02, z: 0.06, ry }); for (let i = 0; i < 3; i++) m.cil(0.1, 0.1, 0.05, i % 2 ? '#d7e36a' : '#b8d24a', { x: x - 0.44 + i * 0.4, y: 0.06, z: 0.38, n: 9 }); }
    canasto(m, 0.36, { x: -0.38, z: -0.18 }, () => { for (let i = 0; i < 4; i++) m.cil(0.25, 0.25, 0.05, i % 2 ? '#fbe9bd' : '#f1d79c', { y: 0.27 + i * 0.05, x: (i % 2) * 0.04, n: 12 }); });
    for (const [x, z, c] of [[-2.75, 0.3, MAR.coral], [2.05, 0.34, MAR.miel], [2.75, -0.2, MAR.poza]]) coco(m, 0.27, { x, y: 0.29, z }, true, c); jicara(m, 0.24, { x: -2.5, z: -0.35 }, '#e8573c');
  });
});
/** Un puesto del sábado: la lancha volteada, su tablón y lo que se vende. `que`: 'pescado' o 'fruta'. 3.7 × 1.6 × 1.5 m. */
export const puestoVolteado = (que = 'pescado') => pieza((m) => {
  const mar = que === 'pescado'; volteada(m, 1.86, mar ? [MAR.carey, MAR.cal, MAR.miel] : [MAR.coral, MAR.cal, MAR.poza]);
  m.bloque(0.12, 0.1, 3.2, mar ? MAR.miel : MAR.poza, { y: 0.93, ry: PI / 2, r: 0.03 }); tablon(m, 3.3, 1.16, 1.02, { n: 3 }, [MAR.tronco2, '#8a6e52', MAR.tronco]);
  // El faldón del puesto: ondas de vela, para que lo que se vende no se vea volando sobre la arena.
  for (let i = 0; i < 9; i++) m.pon(...manta(3, 4, (k, j) => { const u = j / 4, x = -1.62 + (i + u) * 0.36; return [x, 1.06 - (k / 3) * (0.26 + 0.12 * sin(PI * u)), 0.6 + 0.03 * k, i % 2 ? MAR.cal : mar ? MAR.miel : MAR.poza]; }));
  // El nombre pintado no hace falta: en el casco van tres conchas, como un rótulo.
  for (let i = -1; i <= 1; i++) m.pon(...conchita([MAR.coral, MAR.cal, MAR.miel][i + 1]), { x: i * 0.52, y: 0.34, z: 0.72, rx: -0.42, s: 0.32 });
  m.en({ y: 1.08 }, () => {
    if (mar) {
      for (const [x, z] of [[-0.95, 0], [0.42, 0]]) hoja(m, 1.5, 1.05, HOJA[1], { x, z });
      [[-1.28, -0.22, 0.95], [-0.78, 0.2, 1], [-0.35, -0.24, 0.86]].forEach(([x, z, k], i) => pez(m, k, { x, z, ry: 0.35, y: 0.02 }, [['#e6f1ef', '#4f97a8'], ['#ffe1cf', '#e0604c'], ['#e6f1ef', '#5a86b8']][i]));
      canasto(m, 0.42, { x: 0.5, z: -0.1 }, () => { for (let i = 0; i < 9; i++) m.tubo([[-0.13, 0, 0], [0, 0.1, 0], [0.13, 0.02, 0]].map(([a, b]) => [a * cos(i) + cos(i * 2.4) * 0.05 * i ** 0.6 * 1.6, b + 0.36 + (i < 4 ? 0.07 : 0), a * sin(i) + sin(i * 2.4) * 0.05 * i ** 0.6 * 1.6]), 0.05, i % 2 ? '#f58a6a' : '#ffb59c', { n: 5, tramos: 4 }); });
      m.cil(0.03, 0.04, 0.72, MAR.tronco2, { x: 1.28, y: 0.36, z: 0.1, n: 6 }).bloque(0.72, 0.05, 0.05, MAR.miel, { x: 1.28, y: 0.72, z: 0.1, r: 0.02 }); for (const s of [-1, 1]) m.pon(...manta(2, 10, (i, j) => { const a = (j / 10) * ARO, r = [0.02, 0.13, 0.2][i]; return [1.28 + s * 0.31 + sin(a) * r, [0.22, 0.24, 0.32][i], 0.1 + cos(a) * r, i === 2 ? MAR.cal : MAR.rosa2]; })).cil(0.012, 0.012, 0.52, MAR.soga, { x: 1.28 + s * 0.31, y: 0.46, z: 0.1, n: 4 });
    } else {
      for (const [x, z, k] of [[-1.35, -0.2, 1], [-1.0, 0.22, 0.92]]) m.en({ x, z, s: k }, () => { m.esfera(0.24, (_x, y, _z, i) => ((i + floor(y * 20)) % 2 ? '#f0b23a' : '#d98a2c'), { y: 0.28, sy: 1.3, n: 11 }); for (let i = 0; i < 7; i++) m.pon(new T.ConeGeometry(0.05, 0.42, 4), i % 2 ? HOJA[0] : HOJA[1], { x: sin(i * 0.9) * 0.08, y: 0.72, z: cos(i * 0.9) * 0.08, rx: cos(i * 0.9) * 0.45, rz: -sin(i * 0.9) * 0.45 }); });
      canasto(m, 0.42, { x: -0.22, z: 0 }, (r) => { for (let i = 0; i < 12; i++) m.esfera(0.13, i % 3 ? '#ff9a3a' : '#ffc53d', { x: cos(i * 2.4) * r * 0.3 * i ** 0.42, y: 0.36 + (i < 4 ? 0.13 : 0), z: sin(i * 2.4) * r * 0.3 * i ** 0.42, n: 8 }); });
      for (let i = 0; i < 9; i++) m.en({ x: 0.68 + cos(i * 0.36 + 0.2) * 0.12, y: 0.12 + (i % 3) * 0.05, z: -0.1 + (i - 4) * 0.055, ry: 0.4 }, () => m.tubo([[-0.24, 0.1, 0], [-0.1, 0.0, 0], [0.12, 0, 0], [0.26, 0.12, 0]], (t) => 0.03 + 0.05 * sin(PI * t), i % 4 ? '#ffd23f' : '#c9d24a', { n: 6, tramos: 6 }));
      for (const [x, y, z] of [[1.3, 0.24, -0.2], [1.12, 0.24, 0.24], [1.52, 0.24, 0.2], [1.32, 0.62, 0.06]]) coco(m, 0.23, { x, y, z });
    }
  });
});
/** La lancha que acaba de volver, sobre dos rodillos, con su red y el canasto de la madrugada. Mira a -x. 4.3 × 1.4 × 1.7 m. */
export const lanchaDeVuelta = () => pieza((m, v) => {
  for (const x of [-1.05, 0.95]) tronco(m, [[x, 0.15, -1.05], [x + 0.05, 0.17, 0], [x, 0.15, 1.05]], 0.16, { n: 8, nudos: 0, sem: 3 + x });
  m.en({ y: 1.0, rz: -0.015 }, () => { lancha(m, { L: 2.15, A: 0.86, H: 0.74, C: [MAR.poza, MAR.cal, MAR.coral] }); m.pon(...conchita(MAR.cal), { x: -1.35, y: -0.2, z: 0.62, ry: -0.3, rx: 0.3, s: 0.34 });
    m.pon(...manta(4, 14, (i, j) => { const a = (j / 14) * ARO, r = [0.02, 0.3, 0.5, 0.6, 0.62][i]; return [0.98 + sin(a) * r, [0.42, 0.36, 0.2, 0.0, -0.2][i] + 0.05 * sin(a * 5 + i), cos(a) * r * 0.86, (i + j) % 2 ? '#2f9f7c' : '#54b894']; })); for (let i = 0; i < 7; i++) m.esfera(0.09, i % 2 ? '#ff8a3c' : MAR.miel, { x: 0.98 + sin(i * 0.9) * 0.56, y: 0.14 + 0.05 * sin(i * 3), z: cos(i * 0.9) * 0.48, n: 7 });
    canasto(m, 0.42, { x: -0.5, y: -0.06 }, () => { for (let i = 0; i < 5; i++) m.en({ x: 0.05 * sin(i * 2.4), y: 0.36 + i * 0.055, z: 0.07 * cos(i * 2.4), rz: i % 2 ? 0.1 : -0.12, ry: i * 1.9, s: 1.1 }, () => pescado(m)); }); });
  m.tubo([[-1.6, 0.98, 0.2], [-1.62, 1.62, 0.2]], 0.045, MAR.tronco2, { n: 6, tramos: 2 }).torno([[0, 0], [0.13, 0.02], [0.15, 0.06], [0, 0.1]], MAR.coral, { x: -1.62, y: 1.9, z: 0.2, n: 10 }).cil(0.1, 0.12, 0.05, MAR.coral, { x: -1.62, y: 1.62, z: 0.2, n: 10 }); v.cil(0.1, 0.1, 0.26, '#fff0c0', { x: -1.62, y: 1.77, z: 0.2, n: 10 });
}, [[-1.62, 1.77, 0.3, 1.7]], '#ffc36a', 0.6);
/** El corral de los nidos: arena clara, tres montoncitos con su estaca numerada por puntos y un cerco de palitos con soga. Dos tortuguitas acaban de salir. 4.6 × 1.4 × 3.2 m. */
export const corralDeNidos = () => pieza((m) => m.en({ s: 1.3 }, () => {
  m.pon(...manta(3, 26, (i, j) => { const a = (j / 26) * ARO, r = [0.02, 0.6, 0.96, 1.08][i]; return [sin(a) * r * 1.62, [0.12, 0.13, 0.08, -0.02][i] + 0.015 * sin(a * 7), cos(a) * r * 1.12, i > 2 ? '#d9b98a' : '#f3dcae']; }));
  const N = 13, p = (i) => { const a = -2.5 + (i / (N - 1)) * 5; return [sin(a + PI) * 1.72, 0, cos(a + PI) * 1.2]; }; // abierto al frente: por ahí salen
  for (let i = 0; i < N; i++) { const [x, , z] = p(i); m.cil(0.05, 0.06, 0.74 + (i % 3) * 0.08, i % 2 ? MAR.tronco3 : MAR.tronco, { x, y: 0.36, z, rz: ((i * 5) % 3 - 1) * 0.06, n: 6 }); if (i) for (const h of [0.34, 0.6]) soga(m, [p(i - 1)[0], h, p(i - 1)[2]], [x, h, z], 0.03, 0, 0.022, MAR.soga); }
  [[-0.82, -0.3, 1], [0.05, -0.42, 2], [0.86, -0.22, 3]].forEach(([x, z, n]) => { m.esfera(0.42, ['#e6c894', '#f7e4bb'], { x, y: 0.06, z, sy: 0.46, n: 12 }); m.cil(0.028, 0.034, 0.7, MAR.tronco3, { x: x + 0.24, y: 0.46, z: z - 0.1, n: 5 }).bloque(0.36, 0.26, 0.05, MAR.cal, { x: x + 0.24, y: 0.8, z: z - 0.07, r: 0.03 }); for (let i = 0; i < n; i++) m.esfera(0.035, MAR.coral, { x: x + 0.24 + (i - (n - 1) / 2) * 0.095, y: 0.8, z: z - 0.035, n: 6 }); });
  for (const [x, z, ry] of [[0.2, 0.42, 0.25], [-0.5, 0.7, -0.2]]) m.en({ x, y: 0.11, z, ry, s: 0.56 }, () => tortuguita(m));
}));
/** La pizarra de la escuela de la playa: la marea que sube y baja, y una tortuga de tiza. La misma medida que la de siempre. */
export const pizarraDeMar = () => pieza((m) => {
  const W = 4.1, H = 2.2, TIZA = '#fdf8ea';
  for (const s of [-1, 1]) { tronco(m, [[s * 1.86, 0, 0.18], [s * 1.7, 1.8, -0.01], [s * 1.52, 3.62, -0.19]], 0.1, { n: 7, nudos: 0 }); tronco(m, [[s * 1.35, 0, -0.98], [s * 1.2, 3.2, -0.28]], 0.075, { n: 6, nudos: 0 }); }
  m.en({ y: 2.16, z: 0.16, rx: -0.1 }, () => {
    m.bloque(W + 0.26, H + 0.26, 0.14, MAR.tronco3, { r: 0.05 }).bloque(W, H, 0.1, '#1d5a62', { z: 0.05, r: 0.02 }).bloque(W * 0.8, 0.08, 0.2, MAR.tronco, { y: -H / 2 - 0.12, z: 0.12, r: 0.03 });
    const raya = (p, r = 0.036, c = TIZA) => m.tubo(p.map(([x, y]) => [x, y, 0.115]), r, c, { n: 5, tramos: p.length * 2 }), ola = (y, c, f = 0) => raya(Array.from({ length: 11 }, (_, i) => [-1.85 + i * 0.2, y + 0.1 * sin(i * 1.26 + f)]), 0.034, c);
    // La marea: alta y baja, con su flecha.
    ola(0.42, '#8fe6d8'); ola(-0.42, '#8fe6d8', 2); raya([[-0.86, -0.22], [-0.86, 0.2]], 0.036, '#ffd76a'); raya([[-1.02, 0.04], [-0.86, 0.22], [-0.7, 0.04]], 0.036, '#ffd76a'); raya(Array.from({ length: 11 }, (_, i) => [-1.5 + cos((i * PI) / 5) * 0.16, 0.8 + sin((i * PI) / 5) * 0.16]), 0.034, '#ffd76a');
    // La tortuga.
    m.en({ x: 1.05, y: 0.02 }, () => { raya(Array.from({ length: 17 }, (_, i) => [cos((i * PI) / 8) * 0.52, sin((i * PI) / 8) * 0.42]), 0.04); raya([[-0.2, 0.38], [-0.12, 0.02], [-0.22, -0.36]], 0.028); raya([[0.2, 0.38], [0.12, 0.02], [0.22, -0.36]], 0.028); raya([[-0.12, 0.02], [0.12, 0.02]], 0.028); raya(Array.from({ length: 11 }, (_, i) => [0.7 + cos((i * PI) / 5) * 0.17, 0.08 + sin((i * PI) / 5) * 0.15]), 0.036); for (const [a, b, c, d] of [[0.26, 0.38, 0.52, 0.72], [0.26, -0.38, 0.52, -0.7], [-0.36, 0.32, -0.62, 0.52], [-0.36, -0.32, -0.62, -0.5]]) raya([[a, b], [(a + c) / 2 + 0.08, (b + d) / 2], [c, d]], 0.036); });
  });
  for (const [x, z, c, d] of [[2.75, 0.55, MAR.coral, MAR.coral2], [3.5, 0.75, MAR.poza, MAR.poza2]]) m.en({ x, z, ry: x > 3 ? -0.3 : 0.2, rx: -0.12 }, () => m.bloque(0.72, 0.86, 0.42, c, { y: 0.45, r: 0.17 }).bloque(0.52, 0.36, 0.16, d, { y: 0.3, z: 0.24, r: 0.07 }).pon(...conchita(MAR.cal), { y: 0.56, z: 0.23, s: 0.2 }));
});
/** Las bandejas donde crece el coral antes de volver al agua: dos piletas bajas con agua turquesa y brotes de colores. 4.2 × 1.3 × 1.5 m. */
export const viveroDeCoral = () => pieza((m, v) => {
  for (const x of [-1.6, 0, 1.6]) m.cil(0.2, 0.26, 0.52, MAR.tronco2, { x, y: 0.26, n: 9 }); tablon(m, 4.2, 1.4, 0.56, { n: 3 });
  for (const [x, w] of [[-1.05, 1.9], [1.05, 1.9]]) m.en({ x, y: 0.62 }, () => {
    m.bloque(w, 0.34, 1.2, MAR.cal, { y: 0.17, r: 0.08 }).bloque(w - 0.16, 0.05, 1.04, '#4fd0c4', { y: 0.335, r: 0.02 }).bloque(w + 0.06, 0.07, 1.26, MAR.coral, { y: 0.06, r: 0.03 }); void v;
    const C = x < 0 ? [[MAR.coral, MAR.rosa], ['#a77be0', '#d3b6f5'], ['#ffb13d', '#ffe0a0']] : [['#f2487f', '#ffc2d6'], [MAR.poza, '#8fe0d0'], ['#ff8a3c', '#ffd0a6']];
    C.forEach((c, i) => m.en({ x: (i - 1) * 0.58, y: 0.34, z: (i % 2) * 0.24 - 0.14 }, () => { m.esfera(0.2, '#e2b9a0', { y: 0, sy: 0.4, n: 9 }); if (i === 1) tubos(m, 0.34, c, 4, 3 + i); else cuernos(m, 0.42, c, 2 + i + (x > 0 ? 3 : 0), 2); }));
  });
});
/** Una tabla en la arena, para practicar: el alma, la franja y la quilla abajo. 1.2 × 0.6 × 3.9 m. */
export const tablaDePractica = (a = MAR.poza, b = MAR.coral) => pieza((m) => {
  const L = 3.9, w = (u) => 0.6 * sin(PI * (0.03 + 0.94 * u)) ** 0.62, sube = (u) => 0.12 + 0.3 * max(0, (u - 0.72) / 0.28) ** 2, col = (u) => (u > 0.8 ? b : u > 0.2 && u < 0.32 ? '#fff3dc' : a);
  m.pon(...manta(20, 8, (i, j) => { const u = i / 20, s = j / 4 - 1; return [s * w(u), 0.19 + sube(u) - 0.05 * s * s, (u - 0.5) * L, abs(s) < 0.1 ? '#fff3dc' : col(u)]; })).pon(...manta(20, 4, (i, j) => { const u = i / 20, s = j / 2 - 1; return [s * w(u), 0.02 + sube(u) + 0.03 * s * s, (u - 0.5) * L, '#e6cfa6']; }, true));
  for (const s of [-1, 1]) m.pon(...manta(20, 1, (i, j) => { const u = i / 20; return [s * w(u), (j ? 0.14 : 0.05) + sube(u), (u - 0.5) * L, '#fff3dc']; }, s > 0));
  m.esfera(0.5, '#e9cb94', { y: 0, z: -1.0, sx: 1.7, sy: 0.32, n: 20 }).esfera(0.5, '#f0d6a4', { y: 0, z: 0.5, sx: 1.8, sy: 0.32, n: 20 }); // la arena que la sostiene
});
/** La concha techo: una valva gigante que el mar dejó, recostada en dos troncos. Los de abajo no se mojan, y por delante caen los hilos de agua. 11 × 6 × 5 m; el borde de adelante queda a 5.2. */
export const conchaTecho = () => { const G = pieza((m) => {
  m.en({ y: 0.1, z: -2.6, rx: 0.8 }, () => m.en({ ry: PI }, () => valva(m, { alto: 7.2, ancho: 1.02, rayos: 13, onda: 0.026, hondo: 0.2, C: [MAR.coral, '#ffd2bd', MAR.cal, '#ffb9a4'], n: 3, filas: 10, grueso: 0.03, orejas: true })));
  for (const s of [-1, 1]) { tronco(m, [[s * 5.5, 0, 0.7], [s * 5.25, 2.1, 0.55], [s * 4.95, 4.0, 0.5]], 0.17, { n: 8, nudos: 1, sem: s + 4 }); m.pon(new T.TorusGeometry(0.24, 0.06, 5, 12), MAR.soga, { x: s * 4.97, y: 3.8, z: 0.5, rx: PI / 2 }); }
  m.en({ z: -2.6 }, () => piedras(m, 0.9, 0.5, 4));
}); return G; };
/** El tendedero del vidrio de mar: dos troncos, su soga y siete hilos que se mecen (`userData.mece(t)`). 4.6 × 4 × 0.8 m. */
export const tendedero = () => {
  const COL = ['#3fd0a4', '#7fd8e6', '#f7836b', '#ffd36a', '#b9a1ec', '#e9fbf6', '#4f97dc'], G = pieza((m) => {
    for (const s of [-1, 1]) { tronco(m, [[s * 2.2, 0, 0.1], [s * 2.05, 1.9, 0], [s * 2.16, 3.9, -0.05]], 0.13, { n: 7, nudos: 1, sem: s + 6 }); m.pon(new T.IcosahedronGeometry(0.34, 1), '#e2b9a0', { x: s * 2.2, y: 0.14, z: 0.1, sy: 0.7 }); }
    tronco(m, [[-2.5, 3.74, 0], [0, 3.86, 0.03], [2.5, 3.72, 0]], 0.1, { n: 7, nudos: 0, sem: 9 }); for (const s of [-1, 1]) m.pon(new T.TorusGeometry(0.15, 0.05, 5, 10), MAR.soga, { x: s * 2.13, y: 3.74, ry: PI / 2 });
  }), hilos = [];
  for (let i = 0; i < 7; i++) { const m = new Modelo(), v = new Modelo(), n = 4 + (i * 3) % 3, L = 0.36; m.cil(0.014, 0.014, n * L + 0.42, MAR.soga, { y: -(n * L) / 2 - 0.16, n: 4 }); for (let k = 0; k < n; k++) vidriecito(k % 2 ? m : v, 0.15 - (k % 3) * 0.015, COL[(i * 2 + k) % 7], { y: -0.3 - k * L, sy: 1.0, sx: 0.85, sz: 0.55, ry: i + k }); m.pon(...conchita(i % 2 ? MAR.coral : MAR.cal), { y: -0.34 - n * L, rz: PI, s: 0.2, z: 0 }); const o = enCapa(arma(m, v)); o.position.set((i - 3) * 0.58, 3.74 + 0.1 * cos((i - 3) * 0.3), 0.04); G.add(o); hilos.push(o); }
  G.userData.mece = (t) => hilos.forEach((o, i) => o.rotation.set(0.05 * sin(t * 1.3 + i), 0, 0.11 * sin(t * 1.7 - i * 0.8) + 0.03 * sin(t * 4.1 + i * 2)));
  G.userData.mece(0.6); return G;
};
/** La tortuga de lancha: una lancha volteada sobre dos rodillos, con las placas de seis lados clavadas en el lomo, el cuello en la proa y las aletas de tabla. En ella se aprende a cepillar antes de subir a cepillarla de verdad. 6.4 × 2.3 × 5 m con las aletas. Mira a +x. */
export const tortugaDeLancha = () => { const G = pieza((m) => m.en({ s: 1.12 }, () => {
  const L = 2.15, A = 1.36, H = 1.16, Y = 0.3, C = ['#ffe9bd', '#1f5a68', '#2b8a86', '#66bda0'], PIEL = '#4f8fc0', PIEL2 = '#8cc0e2', N = 26;
  // El casco: `u`, de la popa (-1) a la proa (1); `b`, de una borda (0) a la otra (π).
  const ancho = (u) => A * (u > 0 ? (1 - u ** 2.5) ** 0.72 : 1 - 0.42 * u * u), quilla = (u) => H * (1 - 0.2 * u * u), casco = (u, b, sale = 0) => { const w = ancho(u) + sale, s = max(0, sin(b)); return [u * L, Y + quilla(u) * s ** 0.82 + sale * s, w * cos(b)]; };
  const T0 = [0, 0.2, 0.4, 0.62], F = [[0, -0.06, MAR.tronco2], [0, 0.07, MAR.coral]]; T0.slice(0, 3).forEach((b, k) => { const c = [MAR.tronco3, '#d8c3a0', '#bfa27e'][k]; F.push([b + 0.01, 0.055, c], [T0[k + 1], 0.012, c], [T0[k + 1], 0.012, MAR.tronco2]); }); F.push([0.64, 0.02, C[0]], [1.0, 0, C[0]], [PI / 2, 0, C[0]]);
  for (const l of [1, -1]) m.pon(...manta(F.length - 1, N, (i, j) => { const u = -1 + 2 * (j / N) ** 0.92, [b, sale, c] = F[i], [x, y, z] = casco(u, b, sale * (u > 0.96 ? 0.4 : 1)); return [x, y, z * l, c]; }, l > 0));
  // La popa: cinco tablas acostadas, con su junta, y el canto de la curva.
  const alto = quilla(-1) - 0.015, media = (h) => ancho(-1) * Math.sqrt(max(0, 1 - min(1, h / alto) ** (2 / 0.82)));
  for (let k = 0; k < 5; k++) { const h0 = (k / 5) * alto + 0.008, h1 = ((k + 1) / 5) * alto - 0.008, c = ['#cdb08a', '#d9c19c', '#c2a37b', '#d3b993', '#c9ab84'][k]; m.pon(...manta(5, 12, (i, j) => { const h = mezcla(h0, h1, tope((i - 1) / 3)), w = max(0.02, media(h) - 0.01), hondo = i === 0 || i === 5 ? 0.03 : 0; return [-L - 0.035 + hondo, Y + h, mezcla(-w, w, j / 12), hondo ? MAR.tronco2 : c]; }, true)); }
  m.tubo(Array.from({ length: 19 }, (_, i) => { const [x, y, z] = casco(-1, (i / 18) * PI, 0.005); return [x - 0.02, y, z]; }), 0.045, MAR.tronco2, { n: 6, tramos: 30 });
  // Las placas, como las del quiosco: tres por el lomo y tres a cada lado, cada una siguiendo la curva del casco.
  const lomo = (x, z, sale) => { const u = min(0.97, max(-0.98, x / L)), k = min(1, abs(z) / ancho(u)), b = Math.acos(k), p = casco(u, b); return [x, p[1] + sale * (0.35 + 0.65 * sin(b)), p[2] * (z < 0 ? -1 : 1) + (z < 0 ? -1 : 1) * sale * cos(b)]; }, R = 0.56, a2 = R * 0.866 * 2.03;
  for (const [cx, cz] of [[-a2, 0], [0, 0], [a2, 0], ...[-1.5, -0.5, 0.5].flatMap((k) => [[k * a2 + 0.06, 1], [k * a2 + 0.06, -1]])]) m.pon(...manta(5, 12, (i, j) => {
    const [k, sale, c] = [[1, -0.01, C[0]], [0.94, 0.05, C[1]], [0.8, 0.09, C[1]], [0.48, 0.12, C[2]], [0.16, 0.13, C[3]], [0.01, 0.135, C[3]]][i], a = (j / 12) * ARO, q = R * 0.97 * k * (j % 2 ? 0.866 : 1), x = cx + sin(a) * q, z0 = cz * R * 1.52 + cos(a) * q, tope = ancho(min(0.97, abs(x / L)) * (x < 0 ? -1 : 1)) * 0.93, z = max(-tope, min(tope, z0)); return [...lomo(x, z, sale), j % 2 === 0 && i > 1 && i < 4 ? mezclaColor(c, '#f0b860', i === 3 ? 0.4 : 0.2) : c]; }, true));
  // La roda y el cuello, que nace de la proa; la cabeza, de tronco lijado y pintado.
  m.tubo([[L * 0.8, Y + 0.12, 0], [L * 0.99, Y + 0.28, 0], [L * 1.0, Y + 0.7, 0]], 0.1, MAR.tronco2, { n: 7, tramos: 5 });
  m.tubo([[L * 0.72, 0.8, 0], [L * 0.9, 0.86, 0], [L * 1.06, 0.95, 0], [L * 1.17, 1.06, 0], [L * 1.21, 1.16, 0]], (t) => 0.3 + 0.13 * sin(PI * min(1, t * 1.25)) - 0.03 * t, PIEL, { n: 14, tramos: 10 });
  m.es('soga', () => { for (const [x, y] of [[L * 0.955, 0.88], [L * 0.995, 0.905]]) m.pon(new T.TorusGeometry(0.42, 0.05, 6, 20), MAR.soga, { x, y, ry: PI / 2 }); }); // el amarre de soga donde sale de la proa
  m.en({ x: L * 1.25, y: 1.27, s: 0.92 }, () => {
    m.esfera(0.56, PIEL, { sx: 1.14, sy: 0.94, n: 18 }).esfera(0.4, '#f4d58a', { x: 0.27, y: -0.12, sx: 1.02, sy: 0.74, n: 14 }); for (const [x, y, z, r] of [[-0.2, 0.42, 0.16, 0.13], [-0.1, 0.44, -0.2, 0.11], [-0.44, 0.2, 0.3, 0.12], [-0.36, 0.3, -0.26, 0.1]]) m.esfera(r, PIEL2, { x, y, z, sy: 0.5, rz: 0.5, n: 7 });
    for (const s of [-1, 1]) m.esfera(0.135, '#fff', { x: 0.27, y: 0.2, z: s * 0.37, n: 10 }).esfera(0.095, '#3a2a22', { x: 0.32, y: 0.2, z: s * 0.415, n: 9 }).esfera(0.032, '#ffffff', { x: 0.38, y: 0.26, z: s * 0.47, n: 6 }).esfera(0.02, '#5a3a2a', { x: 0.66, y: -0.02, z: s * 0.07, n: 5 });
    m.tubo([[0.3, -0.1, 0.42], [0.46, -0.2, 0.32], [0.64, -0.2, 0.12], [0.67, -0.18, 0], [0.64, -0.2, -0.12], [0.46, -0.2, -0.32], [0.3, -0.1, -0.42]], 0.022, MAR.tinta, { n: 4, tramos: 14 });
  });
  // Las aletas: una tabla cada una, que nace en el costado con su hombro redondo; la punta descansa en el suelo. Y la colita.
  const pala = new T.Shape([[-0.3, -0.26], [0.4, -0.36], [1.0, -0.28], [1.42, -0.02], [1.34, 0.1], [0.86, 0.16], [0.3, 0.28], [-0.3, 0.26]].map((p) => new T.Vector2(...p)));
  for (const s of [1, -1]) for (const [x, k, g] of [[1.08, 1, -0.95], [-0.9, 0.66, -2.2]]) m.en({ x, y: k > 0.9 ? 0.74 : 0.62, z: s * (ancho(x / L) - (k > 0.9 ? 0.05 : 0.02)), ry: s * g, s: k }, () => m.en({ rz: k > 0.9 ? -0.48 : -0.6 }, () => { m.esfera(1, PIEL, { x: 0.02, y: 0.02, sx: 0.36, sy: 0.17, sz: 0.36, n: 12 }); m.placa(pala, 0.09, PIEL, { rx: -PI / 2, sy: s, y: -0.04, bisel: 0.025, curva: 5 }); for (const [a, b, r] of [[0.35, -0.1, 0.13], [0.72, 0.0, 0.1], [0.98, -0.12, 0.08]]) m.cil(r, r, 0.03, PIEL2, { x: a, y: 0.09, z: -b * s, n: 7 }); }));
  m.tubo([[-L + 0.02, 0.62, 0], [-L - 0.16, 0.6, 0], [-L - 0.32, 0.5, 0], [-L - 0.4, 0.38, 0]], (t) => 0.15 * (1 - t) ** 0.7 + 0.02, PIEL, { n: 9, tramos: 8 });
  for (const x of [-1.15, 0.85]) m.cil(0.17, 0.17, 2.3, [MAR.tronco2, MAR.tronco], { x, y: 0.17, rx: PI / 2, n: 9 });
  // La espuma del jabón de coco: tres montoncitos desparejos, solo donde están cepillando, y unas gotas que escurren.
  const az = semilla(11), copo = (x, z, r, n) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + az() * 0.7, d = r * Math.sqrt(i / n), q = r * (0.62 - 0.4 * (i / n)) * (0.8 + az() * 0.4), p = lomo(x + sin(a) * d * 1.45, z + cos(a) * d * 0.75, 0.1); m.esfera(q, i % 5 === 4 ? '#e2f3f8' : '#ffffff', { x: p[0], y: p[1], z: p[2], sy: 0.8, n: 9 }); } };
  copo(-1.0, 0.88, 0.36, 14); copo(-0.4, 1.02, 0.16, 6); copo(-1.62, -0.5, 0.24, 8); copo(1.12, 0.6, 0.24, 9); copo(0.1, -0.66, 0.24, 8);
  }));
  // La espuma viva: crece por donde acaba de pasar el cepillo de la cuidadora y se deshace despacio.
  const N = 16, o = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#7d95a0', emissiveIntensity: 0.35 }), N), q = new T.Object3D(), az = semilla(23), P = Array.from({ length: N }, () => [0.5 + az() * 1.5, 0.5 + az() * 0.62, 0.045 + az() * 0.065, az()]);
  o.castShadow = false; G.add(o);
  G.userData.tarda = 2; // es lo más grande que sale en la plaza: crece despacio, mientras se acercan
  G.userData.espuma = (t) => {
    P.forEach(([x, d, r, f], i) => {
      let k = 0; for (let e = 0; e < 1.5; e += 0.14) { const c = CEPILLADA(t - e); k = max(k, c.toca * max(0, 1 - abs(c.d - d) * 5) * (1 - e / 1.5)); }
      q.position.set(x, LOMO_DE_LANCHA(d) + r * 0.4, -d + 0.03 * sin(t * 2 + f * 9)); q.scale.setScalar(max(0.0001, r * (0.35 + 0.95 * k))); q.updateMatrix(); o.setMatrixAt(i, q.matrix);
    });
    o.instanceMatrix.needsUpdate = true;
  };
  G.userData.espuma(3); return G;
};
/** El lomo de la tortuga de lancha por donde la cepillan, en metros: a `d` del centro, lo alto que queda. */
export const LOMO_DE_LANCHA = (d) => 0.336 + 1.28 * max(0.02, 1 - (d / 1.42) ** 2) ** 0.41 + 0.1;
/** La pasada del cepillo grande en el segundo `t`: `d`, a cuánto va del centro del lomo; `x`, cuánto se corre de lado; `toca`, si está puesto o lo tiene en alto. */
export const CEPILLADA = (t) => { const w = ((t % 10) + 10) % 10, s = (a, b) => { const k = min(1, max(0, (w - a) / (b - a))); return k * k * (3 - 2 * k); }; return { toca: s(0.3, 1) * (1 - s(7.2, 8)), d: 0.8 + 0.25 * sin(t * 4.4), x: 4.5 * sin(t * 0.63) }; };
/** Los frascos con candela alrededor de una piedra: la luz del cuento. 3.2 × 0.8 × 2.2 m. */
export const ruedaDeFrascos = () => { const C = ['#7fe0cf', '#ffd07a', '#a9d8f0', '#ffb08f', '#c9b6f2'], P = Array.from({ length: 8 }, (_, i) => [sin((i / 8) * ARO + 0.2) * 1.36, cos((i / 8) * ARO + 0.2) * 0.86]); return pieza((m, v) => {
  m.pon(new T.IcosahedronGeometry(0.62, 1), '#e2b9a0', { y: 0.2, sy: 0.6 }).pon(new T.IcosahedronGeometry(0.4, 1), '#ecd6bc', { x: 0.3, y: 0.42, z: 0.1, sy: 0.6 }); m.en({ y: 0.56, s: 0.72, ry: 0.4 }, () => tortuguita(m));
  P.forEach(([x, z], i) => { v.cil(0.15, 0.16, 0.36, C[i % 5], { x, y: 0.2, z, n: 10 }); m.cil(0.17, 0.17, 0.05, MAR.soga, { x, y: 0.38, z, n: 10 }).cil(0.18, 0.2, 0.05, MAR.tronco2, { x, y: 0.03, z, n: 10 }); v.esfera(0.06, '#fff3c4', { x, y: 0.46, z, sy: 1.5, n: 6 }); });
}, P.map(([x, z]) => [x, 0.35, z + 0.1, 1.15]), '#ffcf7a', 0.55); };
/** La hamaca de red, entre dos troncos. Se mece en `userData.cama`, como la de siempre: mismas medidas, para que el que duerme quede en su sitio. */
export const hamacaDeRed = (L = 8, H = 3.3) => {
  const G = pieza((m) => { for (const s of [-1, 1]) { tronco(m, [[(s * L) / 2 + s * 0.35, 0, 0], [(s * L) / 2 + s * 0.1, 1.8, 0], [(s * L) / 2, H + 0.4, 0]], 0.18, { n: 8, nudos: 2, sem: s + 11 }); m.pon(new T.TorusGeometry(0.2, 0.05, 6, 14), MAR.soga, { x: (s * L) / 2, y: H, rx: PI / 2 }).pon(new T.IcosahedronGeometry(0.42, 1), '#cfa992', { x: (s * L) / 2 + s * 0.35, y: 0.16, sy: 0.62 }); } });
  const t = new Modelo(), W = L * 0.7, honda = (u) => -0.75 - 1.2 * sin(PI * mezcla(0.1, 0.9, u)), ancho = (u) => 0.18 + 1.08 * sin(PI * mezcla(0.03, 0.97, u)) ** 0.7, punto = (u, v, k = 0) => { const a = mezcla(-1.32, 1.2, v), r = ancho(u); return [(u - 0.5) * W, honda(u) + r * 0.62 * (1 - cos(a)) + k, sin(a) * r]; };
  // Una tela de fondo, turquesa clara, y encima la red de soga: de lejos se lee hamaca y de cerca, red.
  const tono = (j) => (floor(j / 2) % 2 ? '#f6e6c4' : '#3fae9f'); t.pon(...manta(26, 12, (i, j) => [...punto(i / 26, j / 12), tono(j)])).pon(...manta(26, 12, (i, j) => { const p = punto(i / 26, j / 12); return [p[0], p[1] - 0.05, p[2], tono(j)]; }, true));
  red(t, (u, v) => punto(u, v, 0.03), 22, 7, { r: 0.02, c: MAR.soga, gFilo: 0.05 });
  for (const s of [0, 1]) for (let i = 0; i < 7; i++) t.tubo([punto(s, i / 6), [(s - 0.5) * (L - 0.34), 0, 0]], 0.024, MAR.soga, { n: 4, tramos: 1, tapas: false }); for (let i = 1; i < 12; i++) { const [x, y, z] = punto(i / 12, 1); t.esfera(0.075, i % 2 ? MAR.coral : MAR.miel, { x, y: y - 0.02, z: z + 0.05, n: 7 }); }
  const cama = enCapa(arma(t)); cama.position.y = H; G.add(cama); G.userData.cama = cama; return G;
};
/** Un petate con cojines, para quien se sienta en la arena. 2.6 × 0.3 × 1.7 m. */
export const petate = (a = MAR.palma3, b = MAR.coral) => pieza((m) => { m.bloque(2.6, 0.06, 1.7, a, { y: 0.03, r: 0.02 }); for (let i = 0; i < 6; i++) m.bloque(0.09, 0.065, 1.72, i % 2 ? b : MAR.cal, { x: -1.15 + i * 0.46, y: 0.032, r: 0.01 }); });

// ── En la mano ──
/** Lo que cuelga: aunque la mano gire, baja siempre a plomo, con el vaivén que diga `mece(t)`: [hacia adelante, hacia los lados]. */
const PM = new T.Vector3(), QM = new T.Quaternion(), SM = new T.Vector3(), EM = new T.Euler();
const aPlomo = (o, mece) => { o.updateMatrixWorld = function () { this.parent?.matrixWorld.decompose(PM, QM, SM); const [a, b] = mece(U.uReloj.value); this.quaternion.setFromEuler(EM.set(a, 0, b)).premultiply(QM.invert()); this.updateMatrix(); T.Group.prototype.updateMatrixWorld.call(this, true); }; return o; };
const enLaMano = (f) => { const m = new Modelo(); f(m); return enCapa(arma(m)); };
export const MANO_DIA = {
  /** El coco con su pajilla: se toma por abajo. */
  coco: (paja) => enLaMano((m) => m.en({ y: 2, z: 4 }, () => coco(m, 8.6, {}, true, paja))),
  /** Una tortilla con pescado, doblada. */
  taco: () => enLaMano((m) => m.en({ y: 3, z: 3, rz: 0.2 }, () => { m.pon(...manta(6, 12, (i, j) => { const a = mezcla(-1.25, 1.25, i / 6), u = (j / 12) * 2 - 1; return [u * 8.6, -cos(a) * 6 * (1 - 0.35 * u * u) + 3, sin(a) * 5, '#fbe3a8']; })).pon(...manta(6, 12, (i, j) => { const a = mezcla(-1.25, 1.25, i / 6), u = (j / 12) * 2 - 1; return [u * 8.6, -cos(a) * 6.8 * (1 - 0.35 * u * u) + 3, sin(a) * 5.8, '#eec67d']; }, true)); m.esfera(1, '#c9763a', { y: 1.6, sx: 7.4, sy: 3, sz: 3.4, n: 10 }).esfera(1.6, '#7fb552', { x: 3, y: 3.6, z: 1.4, n: 7 }).esfera(1.6, '#e8573c', { x: -2.6, y: 3.8, z: 1, n: 7 }); })),
  /** La pupusa en su hoja. */
  pupusaEnHoja: () => enLaMano((m) => m.en({ y: 0.6, z: 6, s: 1 }, () => { m.pon(...manta(2, 8, (i, j) => { const u = j / 8, l = i - 1, w = 15 * sin(PI * (0.06 + 0.9 * u)) ** 0.6; return [(u - 0.5) * 27, 0.4 + 1.6 * abs(l), l * w * 0.5, i === 1 ? '#8cc777' : HOJA[1]]; })).pon(...manta(2, 8, (i, j) => { const u = j / 8, l = i - 1, w = 15 * sin(PI * (0.06 + 0.9 * u)) ** 0.6; return [(u - 0.5) * 27, 0 + 1.6 * abs(l), l * w * 0.5, HOJA[0]]; }, true)); m.torno([[0, 0], [7.6, 0], [8.2, 1.6], [7, 3], [0, 3.2]], (x, y, z) => (y > 2.6 && sin(x * 0.9) * cos(z * 0.8) > 0.3 ? '#b9763a' : '#f3d79c'), { y: 1.2, n: 16 }); })),
  /** El cepillo chico de los niños: tabla y cerdas. */
  cepillito: (c = MAR.coral) => enLaMano((m) => m.en({ z: 5, y: 0 }, () => { m.bloque(8, 4, 17, c, { y: 1, r: 1.6 }); for (let i = 0; i < 12; i++) m.cil(1.5, 1.7, 5, '#fff3dc', { x: ((i % 3) - 1) * 2.5, y: -3, z: (floor(i / 3) - 1.5) * 4, n: 5 }); for (let i = 0; i < 4; i++) m.esfera(2.2, '#ffffff', { x: (i - 1.5) * 2.4, y: -6, z: (i % 2) * 8 - 4, n: 6 }); })),
  /** Una hoja de huerta por paraguas: el tallo en la mano y la hoja encima de la cabeza. `lado`: hacia dónde cae. */
  hojaParaguas: (lado = 1, k = 1) => enLaMano((m) => { m.tubo([[0, -9, 0], [2 * lado, 24, -2], [-4 * lado, 65, -7], [-5 * lado, 75.5, -8.5]], 1.5, '#6f9a45', { n: 6, tramos: 12 }); m.en({ x: -20 * lado, y: 62, z: -10, rz: 0.12 * lado, s: k * 0.94 }, () => { const en = (i, j, b) => { const u = j / 16, l = i / 3 - 1, w = 27 * sin(PI * (0.05 + 0.91 * u)) ** 0.55 * (1 + 0.05 * sin(u * 30)); return [(u - 0.44) * 92 * -lado, 6 + 9 * sin(PI * u) - 16 * (u - 0.4) ** 2 * (u > 0.4 ? 1.6 : 0.7) - 6 * l * l - b, l * w]; }; m.pon(...manta(6, 16, (i, j) => [...en(i, j, 0), i === 3 ? '#a8d98a' : j % 3 ? HOJA[1] : HOJA[0]], lado > 0)).pon(...manta(6, 16, (i, j) => [...en(i, j, 1.4), HOJA[2]], lado < 0)); }); }),
  /** El pescado que ofrece quien vende: por la cola, colgado. */
  pescadoEnMano: () => enLaMano((m) => m.en({ y: -11, z: 3, rz: PI / 2 + 0.12, s: 27 }, () => { m.esfera(1, ['#ffe1cf', '#e0604c'], { x: -0.2, sx: 0.5, sy: 0.2, sz: 0.12, n: 12 }).pon(new T.ConeGeometry(0.22, 0.3, 4), '#c94f45', { x: 0.4, rz: PI / 2, sz: 0.3 }).pon(new T.ConeGeometry(0.12, 0.24, 4), '#c94f45', { x: -0.2, y: 0.22, sz: 0.3 }); for (const s of [-1, 1]) m.esfera(0.05, '#fff', { x: -0.5, y: 0.06, z: s * 0.085, n: 7 }).esfera(0.028, MAR.tinta, { x: -0.51, y: 0.06, z: s * 0.12, n: 6 }); })),
  /** La moneda de la osezna. */
  moneda: () => enLaMano((m) => m.en({ y: 5, z: 4, rx: PI / 2 }, () => m.cil(4.6, 4.6, 1, '#ffc93d', { n: 20 }).cil(3.3, 3.3, 1.4, '#f0a92a', { n: 18 }))),
  /** Una jícara con chocolate o atol. */
  jicara: (lleno = '#8a5230') => enLaMano((m) => m.en({ y: -1, z: 4 }, () => jicara(m, 8.4, {}, lleno).pon(new T.CylinderGeometry(7.1, 7, 0.6, 12), lleno, { y: 4.6 }))),
  /** El hilo de vidrio que se va a colgar. */
  hiloDeVidrio: () => {
    const cuenta = (m, c, y, i) => m.pon(new T.IcosahedronGeometry(4.6 - (i % 2) * 0.6, 1), c, { y, sz: 0.6, ry: i });
    const abajo = aPlomo(enLaMano((m) => { m.cil(0.5, 0.5, 26, MAR.soga, { y: -13, n: 5 }); cuenta(m, '#7fd8e6', -5, 2); cuenta(m, '#ffd36a', -15, 3); m.pon(...conchita(MAR.coral), { y: -21, rz: PI, s: 6 }); }), (t) => [0.05 * sin(t * 1.9 + 0.6), 0.13 * sin(t * 1.6 - 0.9)]);
    const G = aPlomo(enLaMano((m) => { m.cil(0.5, 0.5, 26, MAR.soga, { y: -12, n: 5 }); cuenta(m, '#3fd0a4', -8, 0); cuenta(m, '#f7836b', -18, 1); m.pon(new T.TorusGeometry(3.4, 0.7, 5, 12), MAR.soga, { y: 3 }); }), (t) => [0.04 * sin(t * 1.9), 0.08 * sin(t * 1.6)]);
    abajo.position.y = -24; G.add(abajo); return G;
  },
};
