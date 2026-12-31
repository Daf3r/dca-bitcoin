// (832) El cachorrito, chef de la marea: gorro que se abre como una concha, mandil con olitas, una panga varada hecha cocina, mariscada en mitades de coco y una tabla de surf chiquita por charola. Los mismos nombres que `../chef.js`.
import * as T from 'three';
import { halos } from './camino.js';
import { BLANCO, cuchara as deMadera, HIERRO, VERDE } from './chef-comun.js';
import { arma } from './enseres.js';
import { lancha } from './lanchas.js';
import { MAR, estrella, manta, red, valva } from './piezas-mar.js';
import { mezcla, mezclaColor as entre, Modelo } from './util.js';

export { cucharon } from './chef-comun.js';

const { PI, cos, max, sin } = Math, ARO = PI * 2, CALDO = '#ee8450', CASCARA = '#6b4429', CASCARA_O = '#4f301c', PULPA = '#fff8ea', CAMARON = '#ff9a7a';
export const TRAJE = { tela: () => '#fff6e6', reves: '#e9dcc4', filo: MAR.poza, cinta: MAR.poza2, limpion: ['#fff3e0', '#e6d5b8', MAR.coral], ondas: true };
/** El gorro: de lino, y arriba se abre en gajos como una concha de abanico. Con su cinta de mar, su ola bordada y una estrella. */
export function gorro(m, copa) {
  m.torno([[17.6, -1.5], [19.4, -0.4], [19.2, 9.6], [17.8, 11]], '#fffaf0', { sz: 0.96, n: 34 });
  copa(m, [[17.2, 9.4], [19.2, 12.4], [21.6, 17], [24.2, 23.4], [25.2, 29.4], [23.6, 34.4], [18.4, 37.4], [9.6, 39], [0, 39.4]], { N: 11, hondo: 0.15, cortes: 88, color: (u, v) => { const k = 0.5 + 0.5 * cos(u * 11 * ARO); return entre('#fffaf0', '#ff9f8c', 0.95 * (1 - k) ** 0.8 * (0.3 + 0.7 * v)); } });
  m.sin(() => {
    m.torno([[19.42, 0.6], [19.85, 0.9], [19.75, 6.8], [19.35, 7.1]], MAR.poza, { sz: 0.96, n: 34 });
    m.tubo(Array.from({ length: 61 }, (_, i) => { const a = (i / 60) * ARO; return [sin(a) * 19.95, 3.9 + 1.1 * sin(a * 10), cos(a) * 19.95 * 0.96]; }), 0.5, '#fffaf0', { n: 4, tramos: 80 });
  });
  m.en({ x: -7.6, y: 5, z: 18.2, ry: -0.4, rx: PI / 2 }, () => m.en({ s: 6.4 }, () => estrella(m, 1, MAR.coral, MAR.miel)));
}
/** Medio coco: por fuera, la cáscara con sus pelos; por dentro, la pulpa. Se para en un aro de soga. */
export const FONDO_TAZON = [[0, 0], [0.44, 0], [0.52, 0.06], [0.74, 0.17], [0.93, 0.42], [1.01, 0.74], [1.01, 0.8], [0.88, 0.8], [0.8, 0.5], [0.6, 0.24], [0.3, 0.14], [0, 0.13]];
export const tazon = (m, r) => {
  const p = FONDO_TAZON.map(([x, y]) => [x * r, y * r]);
  m.torno(p.slice(0, 7), (x, _y, z) => (sin(Math.atan2(x, z) * 9) > 0.35 ? CASCARA_O : CASCARA), { n: 26 }).torno(p.slice(6), PULPA, { n: 22 });
  m.sin(() => m.pon(new T.TorusGeometry(r * 0.52, r * 0.075, 5, 18), MAR.soga2, { y: r * 0.07, rx: PI / 2 }));
};
/** Un camarón hecho rosca, sobre y = 0; mide `r` de radio. */
const camaron = (m, r, o) => m.en(o, () => m.tubo(Array.from({ length: 7 }, (_, i) => { const a = -0.5 + i * 0.68; return [cos(a) * r * 0.62, r * 0.1, sin(a) * r * 0.62]; }), (t) => r * (0.36 - 0.24 * t), (_x, _y, _z, i) => (Math.floor(i / 7) % 2 ? CAMARON : '#ffd2bd'), { n: 7, tramos: 9 }));
/** La mariscada, contada desde su superficie: caldo, dos camarones, elote y cilantro. */
export const HONDO = { alto: [0.64, 0.2], ancho: [1, 0.62] };
export const sopa = (m, r) => { m.sin(() => {
  m.cil(r * 0.86, r * 0.86, r * 0.03, CALDO, { n: 20 });
  camaron(m, r * 0.36, { x: r * 0.3, y: r * 0.02, z: r * 0.12, ry: 0.6 }); camaron(m, r * 0.34, { x: -r * 0.34, y: r * 0.02, z: -r * 0.2, ry: 3 });
  for (const [x, z, c] of [[-0.2, 0.42, '#ffd75e'], [0.12, -0.5, '#ffd75e'], [0.5, -0.34, VERDE], [-0.58, 0.22, VERDE], [0.02, 0.62, VERDE]]) m.esfera(r * 0.1, c, { x: x * r, y: r * 0.03, z: z * r, sy: 0.55, n: 7 });
}); };
export const cuchara = deMadera('#d6b483');
/** Un pastelito de pescado: la media luna con su repulgo. */
const pastelito = (m, r, o) => m.en(o, () => {
  m.pon(...manta(5, 14, (i, j) => { const a = (j / 14) * PI, k = i / 5, R = r * k; return [cos(a) * R, 0.36 * r * sin(PI * (0.5 + k * 0.5)) + 0.02 * r, sin(a) * R * 0.92 - 0.35 * r, k > 0.86 ? '#d28c3a' : '#f0b860']; }, true));
  m.sin(() => m.tubo(Array.from({ length: 15 }, (_, j) => { const a = (j / 14) * PI; return [cos(a) * r, 0.05 * r + 0.045 * r * (j % 2), sin(a) * r * 0.92 - 0.35 * r]; }), r * 0.09, '#dd9a45', { n: 5, tramos: 22 }));
});
/** La charola: una tabla de surf chiquita, con su franja, y encima una hoja con los pastelitos y su limón. */
export const SITIOS = { camisita: [-16, 1.9, -2.4, 5.5], guia: [-5.8, 1.9, -8.2, 6.3], chiquitin: [6.2, 1.9, -8, 5.5], peluche: [15.6, 1.9, 0.6, 5.1], peque: [-12.6, 1.9, 7, 4.5] };
export function charola(m) {
  // Vista de arriba, un óvalo que se afina hacia la nariz; el canto, redondo.
  const orilla = (a) => { const x = cos(a), z = sin(a); return [30 * x, 15.4 * z * (1 - 0.16 * max(0, x) ** 3)]; }, F = [[0.02, 0, '#e9dcc4'], [0.9, 0, '#e9dcc4'], [0.98, 0.7, MAR.coral], [1, 1.3, MAR.coral], [0.97, 1.8, MAR.coral], [0.9, 1.9, BLANCO], [0.02, 1.9, BLANCO]];
  m.pon(...manta(F.length - 1, 44, (i, j) => { const [k, y, c] = F[i], [x, z] = orilla((j / 44) * ARO); return [x * k, y, z * k, c]; }, true));
  m.sin(() => { m.bloque(52, 0.16, 1.1, MAR.poza, { y: 1.94, z: 0.6, r: 0.02 }); for (const x of [21.5, 24]) m.bloque(1.1, 0.16, 15 - (x - 21) * 1.2, MAR.miel, { x, y: 1.94, r: 0.02 }); });
  // La hoja de uva de playa.
  m.en({ x: 0.4, y: 2, z: 7.2 }, () => { m.pon(...manta(3, 18, (i, j) => { const a = (j / 18) * ARO, k = [0.02, 0.5, 0.9, 1][i]; return [cos(a) * 8.6 * k, 0.25 + 0.5 * k * k, sin(a) * 6.2 * k, i < 3 ? '#6fae4e' : '#8fc865']; }, true)); m.sin(() => m.tubo([[-8, 0.7, 0], [0, 0.5, 0], [8.2, 0.8, 0]], 0.35, '#e79a86', { n: 4, tramos: 5 })); });
  pastelito(m, 3.9, { x: -2.6, y: 2.7, z: 7, ry: 0.3 }); pastelito(m, 3.9, { x: 3, y: 2.7, z: 8, ry: -0.5 }); pastelito(m, 3.7, { x: 0.2, y: 4.1, z: 7, ry: 2.8 });
  m.torno([[0, 0], [1.9, 0.2], [2, 0.8], [0, 0.9]], '#a9d65a', { x: 6.4, y: 2.6, z: 4.6, n: 12 });
}
/** Dónde se sube a cocinar, desde el centro de su cocina. En metros. */
export const SUBIDO = [-0.28, 0.72, -1.13];
/** Su olla, que él trae y se lleva: dónde va en la cocina, a qué altura está la sopa, lo ancha que es por dentro y de asa a asa, y lo alta. En metros. */
export const OLLA = { en: [-0.62, 1.09, -0.12], sopa: 0.35, r: 0.37, boca: 0.465, asas: 0.5, alto: 0.46 };
export function olla(m) {
  m.torno([[0, 0], [0.33, 0], [0.4, 0.06], [0.43, 0.24], [0.42, 0.4], [0.45, 0.44], [0.39, 0.44], [0.37, 0.34], [0, 0.34]], MAR.coral, { n: 30 }).cil(0.37, 0.37, 0.02, CALDO, { y: 0.35, n: 24 });
  m.sin(() => {
    m.torno([[0.395, 0.43], [0.465, 0.445], [0.4, 0.465]], BLANCO, { n: 30 });
    // Una ola blanca a la redonda.
    m.tubo(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * ARO; return [sin(a) * 0.434, 0.2 + 0.03 * sin(a * 8), cos(a) * 0.434]; }), 0.012, BLANCO, { n: 4, tramos: 60 });
    for (let i = 0; i < 4; i++) camaron(m, 0.1, { x: 0.25 * sin(i * 1.57 + 0.4), y: 0.36, z: 0.25 * cos(i * 1.57 + 0.4), ry: i * 1.9 });
    for (let i = 0; i < 7; i++) m.esfera(0.035, i % 2 ? VERDE : '#ffd75e', { x: 0.2 * sin(i * 2.3 + 1), y: 0.365, z: 0.2 * cos(i * 2.3 + 1), sy: 0.5, n: 7 });
  });
  for (const l of [-1, 1]) m.pon(new T.TorusGeometry(0.085, 0.024, 7, 14), HIERRO, { x: 0.46 * l, y: 0.3 });
}
/** La panga varada: el casco sobre dos burros, su ojo de buey con la lumbre y una tabla de borda a borda por mesa. De frente a +z; él cocina por detrás, subido en su cajón de pesca. */
export function cocina() {
  const m = new Modelo(), v = new Modelo();
  // Los burros, hundidos en la arena.
  for (const x of [-0.82, 0.82]) for (const l of [-1, 1]) m.cil(0.055, 0.07, 0.66, MAR.tronco2, { x: x + 0.12 * l, y: 0.3, z: 0.34 * l, rx: 0.42 * l, n: 7 });
  for (const x of [-0.82, 0.82]) m.cil(0.06, 0.06, 0.94, MAR.tronco, { x, y: 0.4, rx: PI / 2, n: 7 });
  m.en({ y: 0.98 }, () => lancha(m, { L: 1.72, A: 0.6, H: 0.6, C: [MAR.poza, MAR.cal, MAR.coral], bancas: false, lados: 30 }));
  // La mesa: tablas lavadas, cortadas a la medida de la borda.
  const borda = (a, k) => { const x = cos(a), z = sin(a); return [x * 1.72 * k, z * 0.6 * k * (1 - 0.35 * x ** 4)]; }, tabla = (z) => ((Math.floor((z + 0.9) / 0.19)) % 2 ? '#e0c79c' : '#d0b282');
  m.pon(...manta(8, 40, (i, j) => { const [x, z] = borda((j / 40) * ARO, 0.94), t = i / 8; return [x * (i ? t : 0.001), 1.088, z * (i ? t : 0.001), tabla(z * t)]; }, true));
  m.sin(() => { for (let i = 0; i < 4; i++) { const z = -0.33 + i * 0.19 + 0.045, l = 1.5 * Math.sqrt(max(0, 1 - (z / 0.56) ** 2)); m.bloque(l * 1.9, 0.008, 0.014, '#a98a5e', { y: 1.09, z, r: 0.001 }); } });
  // El ojo de buey, con el fuego adentro, y su concha a cada lado.
  const ojo = { x: 0.05, y: 0.76, z: 0.565, rx: 0.36 };
  m.en(ojo, () => {
    m.torno([[0.17, -0.02], [0.25, 0], [0.26, 0.045], [0.22, 0.07], [0.17, 0.05]], '#e9b64c', { rx: PI / 2, n: 26 }).cil(0.185, 0.185, 0.03, HIERRO, { rx: PI / 2, n: 22 });
    m.sin(() => { for (let i = 0; i < 6; i++) m.esfera(0.02, '#b98526', { x: sin(i * 1.047) * 0.226, y: cos(i * 1.047) * 0.226, z: 0.065, n: 6 }); });
  });
  v.en(ojo, () => v.cil(0.17, 0.17, 0.02, '#ff8a34', { z: 0.018, rx: PI / 2, n: 22 }).esfera(0.105, '#ffc23a', { y: -0.05, z: 0.02, sy: 1.15, sz: 0.2, n: 12 }).esfera(0.055, '#fff0b0', { y: -0.08, z: 0.034, sy: 1.15, sz: 0.2, n: 10 }));
  for (const l of [-1, 1]) m.en({ x: 0.05 + 0.66 * l, y: 0.6, z: 0.5, rx: 0.42, s: 0.3 }, () => valva(m, { n: 3, filas: 6, rayos: 9, C: ['#ffd1c2', MAR.cal, MAR.cal, MAR.rosa] }));
  // La parrilla con sus pescados; al lado, los cocos partidos, los limones y el bote del chile.
  m.torno([[0, 0], [0.42, 0], [0.46, 0.05], [0.43, 0.07], [0, 0.05]], HIERRO, { x: 0.34, y: 1.09, z: 0.04, sx: 1.12, sz: 0.86, n: 28 });
  for (const [z, ry, c] of [[-0.12, 0.08, '#6fb7c4'], [0.13, -0.06, '#f0a07c']]) m.en({ x: 0.34, y: 1.185, z, ry }, () => {
    m.esfera(1, ['#f3ead8', c], { sx: 0.27, sy: 0.055, sz: 0.095, n: 14 }).pon(new T.ConeGeometry(0.1, 0.16, 4), c, { x: -0.31, rz: -PI / 2, sz: 0.3, sx: 0.95 }).esfera(0.017, MAR.tinta, { x: 0.18, y: 0.045, z: 0.035, n: 6 });
    m.sin(() => { for (const x of [-0.08, 0, 0.08]) m.tubo([[x, 0.045, -0.055], [x + 0.02, 0.058, 0], [x, 0.045, 0.055]], 0.008, '#8a5a34', { n: 4, tramos: 3 }); });
  });
  for (const [x, z, ry] of [[1.04, 0.24, 0.3], [1.02, -0.26, 1.5]]) m.en({ x, y: 1.09, z, ry }, () => tazon(m, 0.17));
  for (const [x, y, z] of [[1.0, 1.15, 0.24], [1.08, 1.15, 0.2], [1.04, 1.18, 0.29]]) m.esfera(0.055, '#a9d65a', { x, y: y + 0.03, z, sx: 1.15, n: 9 });
  m.cil(0.075, 0.09, 0.2, '#dff0ea', { x: 1.28, y: 1.19, z: -0.02, n: 14 }).cil(0.065, 0.08, 0.14, MAR.coral2, { x: 1.28, y: 1.17, z: -0.02, n: 12 }).cil(0.05, 0.05, 0.06, MAR.tronco2, { x: 1.28, y: 1.31, z: -0.02, n: 10 });
  // La red cuelga de la borda, con sus dos flotadores, y amarra la estrella.
  red(m, (a, b) => { const x = mezcla(-1.24, -0.86, a); const c = x / 1.72; return [x, 1.02 + 0.3 * c * c - 0.44 * b - 0.05 * sin(a * PI) * b, 0.6 * Math.sqrt(1 - c * c) * (1 - 0.35 * c ** 4) + 0.05 + 0.02 * b * sin(a * 7)]; }, 4, 4, { r: 0.008, gFilo: 0.014 });
  m.esfera(0.07, MAR.coral, { x: -1.22, y: 0.7, z: 0.45, n: 9 }).esfera(0.06, MAR.miel, { x: -0.9, y: 0.6, z: 0.55, n: 9 });
  // El cajón de pesca donde se sube.
  m.bloque(1.3, 0.07, 0.74, '#d2b586', { y: 0.67, z: -1.12, r: 0.02 });
  for (const y of [0.1, 0.26, 0.42, 0.58]) m.bloque(1.24, 0.13, 0.68, Math.round(y / 0.16) % 2 ? '#b9996c' : '#d2b586', { y, z: -1.12, r: 0.02 });
  for (const l of [-1, 1]) m.tubo([[0.6 * l, 0.5, -1.3], [0.7 * l, 0.42, -1.12], [0.6 * l, 0.5, -0.94]], 0.022, MAR.soga2, { n: 5, tramos: 7 });
  const G = arma(m, v);
  G.add(halos([[0.05, 0.74, 0.78, 1.3]], '#ff9a45', 0.5));
  return G;
}
