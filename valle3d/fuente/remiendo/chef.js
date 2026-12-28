// (732) El cachorrito, chef de retazos: gorro torcido, cada tabla de una tela, con su cinta de medir y un botón; mandil de retazos; la caja de costura hecha estufa, y fideos de estambre en dedales. Los mismos nombres que `../chef.js`.
import { halos } from './camino.js';
import { boca, CREMA, cuchara as deMetal, MAD, puntada, VERDE } from './chef-comun.js';
import { arma } from './enseres.js';
import { mezcla, Modelo } from './util.js';

export { cucharon } from './chef-comun.js';

const { PI, cos, sin } = Math, RETAZOS = ['#e8604c', '#ffd166', '#3fa7a0', '#fff4de', '#7a5aa6', '#f28a3c', '#4f8fd0', '#f3a6bd'];
export const TRAJE = { tela: (u, v) => RETAZOS[(Math.floor(u * 5) * 3 + Math.floor(v * 2) * 5 + 1) % 8], reves: CREMA, filo: '#fbf1d8', cinta: '#7a5aa6', limpion: ['#ffd166', '#e0b040', '#e8604c'], puntadas: true };
export function gorro(m, copa) {
  const perfil = [[17.2, 9.4], [19.8, 13], [22.4, 19], [23.8, 26], [23.4, 32], [20.6, 37], [15, 40.4], [7.6, 42], [0, 42.4]], cae = (k) => [7 * k * k, 0, 0];
  copa(m, perfil, { N: 9, hondo: 0.06, cortes: 72, cae, color: (u, v) => { const t = Math.floor(u * 9), f = v > 0.5 ? 1 : 0, c = RETAZOS[(t * 3 + f * 4) % 8]; return c; } });
  m.sin(() => {
    // Las costuras entre tela y tela, a puntadas.
    for (let t = 0; t < 9; t++) for (let j = 1; j < 7; j++) { const a = (t / 9) * 2 * PI, k = j / 7.4, [r, y] = [0, 1].map((e) => { const u = k * 8, i = Math.floor(u); return mezcla(perfil[i][e], perfil[i + 1][e], u - i); }), [dx] = cae((y - 9.4) / 33), en = (da) => [sin(a + da) * r * 0.975 + dx, y, cos(a + da) * r * 0.975 * 0.96]; puntada(m, en(-0.075), en(0).map((c, i) => (i === 1 ? c + 0.2 : i === 0 ? (c - dx) * 1.02 + dx : c * 1.02)), en(0.075), 0.42, '#fbf1d8'); }
  });
  m.torno([[17.6, -1.5], [19.5, -0.4], [19.4, 9.4], [17.8, 10.6]], '#ffd166', { sz: 0.96, n: 34 });
  m.sin(() => { for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * PI, h = i % 5 ? 2 : 4; m.bloque(0.55, h, 0.4, '#5b3a22', { x: sin(a) * 19.6, y: 8.9 - h / 2, z: cos(a) * 19.6 * 0.96, ry: a, r: 0 }); } });
  m.en({ x: -7, y: 4.4, z: 18.6, ry: -0.38 }, () => { m.torno([[0, -0.9], [5, -0.9], [5.6, 0], [5, 0.9], [4, 0.6], [0, 0.5]], '#e8604c', { rx: PI / 2, n: 20 }); m.sin(() => { for (const [x, y] of [[-1.3, 1.3], [1.3, 1.3], [-1.3, -1.3], [1.3, -1.3]]) m.cil(0.7, 0.7, 0.4, '#5b2a22', { x, y, z: 0.7, rx: PI / 2, n: 8 }); m.tubo([[-1.3, 1.3, 1], [0, 0, 1.4], [1.3, -1.3, 1]], 0.32, '#fbf1d8', { n: 4, tramos: 3 }).tubo([[1.3, 1.3, 1], [0, 0, 1.4], [-1.3, -1.3, 1]], 0.32, '#fbf1d8', { n: 4, tramos: 3 }); }); });
}
/** El dedal, vacío, con sus hoyitos; y los fideos. */
export const FONDO_TAZON = [[0, 0], [0.7, 0], [0.78, 0.1], [0.94, 0.86], [1.05, 0.92], [1.05, 1.08], [0.93, 1.1], [0.88, 0.9], [0.66, 0.14], [0, 0.12]];
export const tazon = (m, r) => {
  m.torno(FONDO_TAZON.map(([x, y]) => [x * r, y * r]), '#c9d0dc', { n: 22 });
  m.sin(() => { for (let f = 0; f < 3; f++) for (let i = 0; i < 10; i++) { const a = ((i + (f % 2) / 2) / 10) * 2 * PI, y = 0.24 + f * 0.2; m.esfera(r * 0.055, '#8b94a6', { x: sin(a) * r * mezcla(0.8, 0.93, (y - 0.1) / 0.76), y: y * r, z: cos(a) * r * mezcla(0.8, 0.93, (y - 0.1) / 0.76), n: 5, m: 3 }); } });
};
export const HONDO = { alto: [0.88, 0.3], ancho: [1, 0.76] };
export const sopa = (m, r) => {
  m.sin(() => m.cil(r * 0.84, r * 0.84, r * 0.03, '#e9b062', { y: -r * 0.03, n: 18 }));
  for (let i = 0; i < 6; i++) { const a = i * 1.05; m.tubo([[r * 0.76 * cos(a), 0, r * 0.76 * sin(a)], [r * 0.2 * cos(a + 1), r * 0.3, r * 0.2 * sin(a + 1)], [-r * 0.76 * cos(a), 0, -r * 0.76 * sin(a)]], r * 0.09, i % 3 ? '#ffd98a' : '#f7c35a', { n: 5, tramos: 8 }); }
};
export const cuchara = deMetal('#c9d0dc');
/** La charola, un botón grande, con sus galletas. */
export const SITIOS = { camisita: [-16, 2, -2.4, 5.5], guia: [-5.8, 2, -8.2, 6.3], chiquitin: [6.2, 2, -8, 5.5], peluche: [15.6, 2, 0.6, 5.1], peque: [-12.6, 2, 7, 4.5] };
export function charola(m) {
  const r = 24;
  // Un botón grande por charola.
  m.torno([[0, 0], [r * 0.94, 0], [r, 1.4], [r * 0.95, 3.2], [r * 0.86, 2.2], [0, 2]], '#3fa7a0', { sz: 0.66, n: 40 });
  for (const [x, y, z, c] of [[-3.6, 2, 6.4, '#e9b062'], [3.6, 2, 6.8, '#d99650'], [0, 3.6, 6.2, '#f0bf78']]) m.en({ x, y, z }, () => { m.torno([[0, 0], [4.2, 0], [4.5, 0.6], [4.2, 1.3], [3.4, 0.9], [0, 0.85]], c, { n: 20 }); m.sin(() => { for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) m.cil(0.55, 0.55, 0.15, '#6b3a20', { x: a * 1.05, y: 0.95, z: b * 1.05, n: 7 }); }); });
}
/** Dónde se sube a cocinar, desde el centro de su cocina. En metros. */
export const SUBIDO = [-0.28, 0.68, -1.13];
/** Su olla, que él trae y se lleva: dónde va en la cocina, a qué altura está la sopa, lo ancha que es por dentro y de asa a asa, y lo alta. En metros. */
export const OLLA = { en: [-0.62, 1.07, -0.12], sopa: 0.5, r: 0.33, boca: 0.42, asas: 0.43, alto: 0.57 };
export function olla(m) {
  m.torno([[0, 0], [0.3, 0], [0.33, 0.04], [0.38, 0.46], [0.42, 0.48], [0.42, 0.56], [0.37, 0.57], [0.35, 0.48], [0, 0.46]], '#c9d0dc', { n: 30 });
  m.sin(() => { for (let f = 0; f < 4; f++) for (let i = 0; i < 14; i++) { const a = ((i + (f % 2) / 2) / 14) * 2 * PI, y = 0.1 + f * 0.09, r = mezcla(0.335, 0.375, (y - 0.04) / 0.42); m.esfera(0.022, '#8b94a6', { x: sin(a) * r, y, z: cos(a) * r, n: 5, m: 3 }); } });
  for (let i = 0; i < 9; i++) { const a = i * 0.7; m.tubo([[0.3 * cos(a), 0.47, 0.3 * sin(a)], [0.12 * cos(a + 1), 0.6 + (i % 3) * 0.03, 0.12 * sin(a + 1)], [-0.18 * cos(a + 0.4), 0.56, -0.18 * sin(a + 0.4)], [-0.3 * cos(a), 0.47, -0.3 * sin(a)]], 0.032, i % 3 ? '#ffd98a' : '#f7c35a', { n: 6, tramos: 12 }); }
}
/** La caja de costura hecha estufa, con un dedal por olla y botones por hornillas. Detrás, su alfiletero. */
export function cocina() {
  const m = new Modelo(), v = new Modelo();
  // Las patas, cuatro carretes de hilo.
  for (const [x, z, c] of [[-0.95, 0.34, '#e8604c'], [0.95, 0.34, '#3fa7a0'], [-0.95, -0.34, '#ffd166'], [0.95, -0.34, '#7a5aa6']]) { m.cil(0.2, 0.2, 0.06, MAD, { x, y: 0.03, z, n: 18 }).cil(0.2, 0.2, 0.06, MAD, { x, y: 0.39, z, n: 18 }); m.torno([[0.13, 0], [0.16, 0.03], [0.14, 0.06], [0.165, 0.1], [0.145, 0.14], [0.165, 0.18], [0.145, 0.22], [0.16, 0.27], [0.13, 0.3]], c, { x, y: 0.06, z, n: 18 }); }
  // La lata, ovalada, con su orilla de cinta y su dibujo de flores.
  const s = { sx: 1.32, sz: 0.62 };
  m.torno([[0, 0], [1, 0], [1.02, 0.04], [1.02, 0.5], [1, 0.54], [0, 0.54]], '#4f8fd0', { y: 0.42, ...s, n: 44 });
  m.torno([[1, 0], [1.05, 0.02], [1.05, 0.12], [1, 0.14]], '#fbf1d8', { y: 0.44, ...s, n: 44 }).torno([[0, 0.02], [1.06, 0], [1.08, 0.03], [1.08, 0.1], [1.04, 0.13], [0, 0.13]], '#e8604c', { y: 0.94, ...s, n: 44 });
  m.sin(() => { for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI; m.bloque(0.075, 0.02, 0.02, '#e8604c', { x: sin(a) * 1.05 * 1.32, y: 0.51, z: cos(a) * 1.05 * 0.62, ry: Math.atan2(sin(a) / 1.32, cos(a) / 0.62), r: 0.004 }); } });
  // La boca del fuego, un parche de arco; adentro, la brasa.
  m.placa(boca(0.23, 0.06), 0.05, '#5b2a22', { y: 0.66, z: 0.62 });
  v.placa(boca(0.17, 0.04), 0.02, '#ff9a3c', { y: 0.65, z: 0.665 }).placa(boca(0.09, 0.02), 0.02, '#ffd24a', { y: 0.63, z: 0.675 });
  for (const [x, c] of [[-0.75, '#ffd166'], [0.75, '#f3a6bd']]) m.en({ x, y: 0.72, z: 0.55, ry: x * 0.42 }, () => { for (let i = 0; i < 5; i++) m.esfera(0.085, c, { x: 0.1 * sin(i * 1.257), y: 0.1 * cos(i * 1.257), sz: 0.4, n: 10 }); m.esfera(0.06, '#fbf1d8', { z: 0.03, sz: 0.6, n: 10 }); });
  // La hornilla de botón con sus galletas, también de botón.
  const boton = (r, c, o) => m.en(o, () => { m.torno([[0, 0], [r * 0.94, 0], [r, r * 0.12], [r * 0.95, r * 0.26], [r * 0.76, r * 0.18], [0, r * 0.17]], c, { n: 24 }); m.sin(() => { for (const [x, z] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) m.cil(r * 0.12, r * 0.12, r * 0.03, '#6b3a20', { x: x * r * 0.24, y: r * 0.185, z: z * r * 0.24, n: 8 }); }); });
  boton(0.5, '#7a5aa6', { x: 0.55, y: 1.07 });
  for (let i = 0; i < 4; i++) boton(0.17, ['#e9b062', '#d99650', '#f0bf78', '#c98544'][i], { x: 0.55 + 0.26 * sin(i * 1.571 + 0.5), y: 1.17, z: 0.26 * cos(i * 1.571 + 0.5), ry: i });
  // Su banquito: un alfiletero de tomate.
  m.en({ x: -0.2, z: -1.14 }, () => { m.cil(0.5, 0.52, 0.14, MAD, { y: 0.07, n: 26 }); m.torno([[0, 0], [0.42, 0], [0.6, 0.16], [0.62, 0.34], [0.5, 0.52], [0, 0.56]], '#e8604c', { y: 0.13, n: 32 }); m.sin(() => { for (let i = 0; i < 6; i++) { const a = i * PI / 3; m.tubo([[0.43 * sin(a), 0.14, 0.43 * cos(a)], [0.625 * sin(a), 0.38, 0.625 * cos(a)], [0.5 * sin(a), 0.655, 0.5 * cos(a)]], 0.018, VERDE, { n: 5, tramos: 10 }); } }); });
  const G = arma(m, v);
  G.add(halos([[0, 0.7, 0.75, 1.5]], '#ff9a45', 0.5));
  return G;
}
