// (830) Lo que crece en el arrecife y lo que hay en cada parada: corales, casas caracola, el mirador de la almeja y la cumbre. Todo va posado en el terreno.
import * as T from 'three';
import { almejaConPerla } from './almeja.js';
import { casaCaracola, casita, NACAR } from './casa-caracola.js';
import { algas, anemona, astas, cerebro, costra, dedos, esponjas, funda, gorgonia, mez, repisa } from './corales.js';
import { NARANJA } from './camino.js';
import { ESCALERA, NIDO, TABLADO } from './tres-lugares.js';
import { bancaDeConcha, descanso, granAbanico, lamparaDeConcha, repisaDeCinco } from './cumbre-de-coral.js';
import { FORMA } from './forma.js';
import { Movible } from './movible.js';
import { altura, camino, rellanos } from './terreno.js';
import { hecho, mezcla, semilla } from './util.js';

const { en: enCarey, PICOS } = FORMA.suyo, enMundo = (m, x, y, z) => new T.Vector3(x, y, z).applyMatrix4(m.m).toArray(), ambos = (m, v, o, f) => m.en(o, () => v.en(o, f));
const CORAL = { rosa: ['#ff7f9c', '#ffb0bd'], naranja: ['#ff8a4c', '#ffbe86'], amarillo: ['#ffc53d', '#ffe08a'], lila: ['#a77be0', '#d3b6f5'], rojo: ['#e2504e', '#ff8f7a'], menta: ['#57c9b0', '#a8ecd6'] };
/** Una mesa de coral: un tallo que se abre en un plato ancho, con el filo claro. Encima caben una casa o un mirador. */
const mesa = hecho('estrella', function mesa(m, x, y, z, r, [c, c2], h = r * 0.9) {
  // Del tallo al filo, los tabiques del coral: lomos que nacen juntos y se abren con el plato.
  const pr = [[0.2, -1], [0.215, -0.74], [0.27, -0.56], [0.4, -0.42], [0.6, -0.31], [0.8, -0.2], [0.94, -0.1], [1, -0.01], [0.995, 0.03], [0.93, 0.045], [0.6, 0.03], [0.003, 0.02]], N = m.redondo(64), f = x * 1.3, hondo = mez(c, '#3a1540', 0.42);
  m.en({ x, y, z }, () => m.pon(...funda(pr.length - 1, N, (i, a) => {
    const [q, e] = pr[i], t = i / 7, on = i > 3 && i < 10 ? 1 + 0.04 * Math.sin(a * 5 + f) + 0.025 * Math.sin(a * 11 + f) : 1, lomo = i < 8 ? Math.cos(a * 16) : 0, R = r * q * on * (1 + 0.045 * lomo * Math.sin(Math.PI * Math.min(1, t))), yy = i > 6 ? Math.max(0, e) * 5.4 + (i === 7 ? -0.05 : 0) : e * h;
    return [Math.cos(a) * R, yy, Math.sin(a) * R, i < 7 ? mez(mez(hondo, c, t * 1.3), c2, 0.16 * (1 + lomo) + (i === 6 ? 0.3 : 0)) : i < 10 ? mez(c2, '#fff6e8', i === 8 ? 0.85 : 0.5) : c2];
  })));
});
/** Cuánto se inclina la ladera en ese punto, y hacia dónde: para que lo que nace ahí salga de la roca y no del aire. */
const pende = (x, z) => { const gx = altura(x + 0.8, z) - altura(x - 0.8, z), gz = altura(x, z + 0.8) - altura(x, z - 0.8); return { ry: Math.atan2(-gx, -gz), rx: Math.min(1.15, Math.atan(Math.hypot(gx, gz) / 1.6)) }; }, base = (m, x, y, z, r, k) => m.en({ x, y, z, ...pende(x, z) }, () => costra(m, r, k, x));
/** Un punto de la pared del arrecife: a tantos grados de la vuelta (270, justo atrás) y a esa altura. Con `ry`, lo que mira a +z mira hacia afuera. */
export const enPared = (a, y, mete = 0.25) => { const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180); let r = 40; while (r > 0 && altura(7 + c * r, -9 + s * r) < y) r -= 0.08; r -= mete; const x = 7 + c * r, z = -9 + s * r, gx = altura(x + 0.9, z) - altura(x - 0.9, z), gz = altura(x, z + 0.9) - altura(x, z - 0.9); return { x, y, z, ry: Math.atan2(-gx, -gz) }; };
/** Lo que crece por detrás: de abajo arriba, y nunca dos iguales juntos. [qué, grados, alto, tamaño, color, semilla] */
const DE_ATRAS = [
  ['repisas', 204, 35.4, 2.2, 'rosa', 1], ['dedos', 212, 34, 1.7, 'amarillo', 26], ['gorgonia', 220, 34.6, 1.5, 'naranja', 27], ['astas', 229, 33.4, 1.6, 'rosa', 2], ['repisas', 237, 34.4, 2.7, 'naranja', 3], ['gorgonia', 246, 34, 1.75, 'lila', 4], ['anemona', 254.5, 35.4, 1.7, 'menta', 5], ['repisas', 262, 33.8, 2.8, 'rosa', 6], ['esponjas', 269, 35.2, 1.45, 'amarillo', 7], ['cerebro', 277, 34.4, 2.1, 'menta', 8], ['gorgonia', 285.5, 35.2, 1.8, 'rojo', 9], ['dedos', 294, 34, 1.8, 'lila', 10], ['repisas', 302, 34.6, 2.6, 'lila', 11], ['astas', 311, 33.8, 1.6, 'naranja', 12], ['anemona', 319, 35.4, 1.5, 'rosa', 13], ['esponjas', 328, 34.2, 1.25, 'menta', 14],
  ['cerebro', 214, 39.2, 1.5, 'lila', 15], ['repisas', 226, 40, 2.1, 'menta', 16], ['dedos', 236, 39.6, 1.5, 'rojo', 17], ['astas', 252, 40, 1.4, 'lila', 18], ['repisas', 263, 40.4, 2.2, 'amarillo', 20], ['anemona', 275, 39.6, 1.4, 'naranja', 19], ['dedos', 288, 39.8, 1.6, 'menta', 21], ['repisas', 300, 40.4, 2, 'rosa', 28], ['gorgonia', 313, 39.6, 1.35, 'amarillo', 22],
  ['repisas', 232, 44.4, 1.6, 'lila', 29], ['cerebro', 249, 44, 1.5, 'rosa', 23], ['repisas', 270, 44.6, 1.9, 'naranja', 24], ['dedos', 288, 44.2, 1.4, 'amarillo', 25], ['astas', 303, 43.8, 1.15, 'rosa', 30],
];
/** De dónde cuelgan las algas: [grados, alto, ancho, largo]. */
const CUELGAN = [[208, 39, 3.4, 4], [221, 39, 3, 3.6], [232, 39, 3, 3.4], [241, 43.4, 3.6, 4.6], [247, 38.8, 3, 3], [257, 43.6, 3.2, 3.4], [268, 38.8, 3, 2.6], [279, 43.4, 3.6, 4.6], [284, 48, 3, 4], [292, 39, 3, 2.8], [307, 39, 3.6, 3.8], [308, 43.4, 3, 4.2], [322, 39, 3.2, 3.6]];
export function porDetras(m, v) {
  const K = CORAL, F = { gorgonia: (s, k, n) => gorgonia(m, s, k, n), esponjas: (s, k, n) => esponjas(m, v, s, k, 5, n), astas: (s, k, n) => astas(m, s, k, n, 2, 4), cerebro: (s, k, n) => cerebro(m, s, k, n), dedos: (s, k, n) => dedos(m, s, k, n), anemona: (s, k, n) => anemona(m, s, [k[0], k[1], n % 2 ? '#fff0d8' : '#ffd1e4'], n) };
  // Cuánto se inclina hacia afuera cada uno: el cerebro y los dedos se pegan a la pared; los demás buscan la luz.
  const INC = { cerebro: 1.05, dedos: 0.6, anemona: 0.85, astas: 0.5, gorgonia: 0.34, esponjas: 0.42 };
  for (const [q, a, y, s, k, n] of DE_ATRAS) {
    // Las repisas van de tres en tres, cada una metida en su pedazo de pared.
    if (q === 'repisas') { for (let i = 0; i < 3; i++) { const r = s * [1, 0.82, 0.6][(i + n) % 3], g = a + [-2.6, 2.2, -0.6][i] * (n % 2 ? 1 : -1) * (s / 2.2), h = y + i * s * 0.62 - 0.4; m.en(enPared(g, h, r * 0.2), () => repisa(m, r, K[k], n + i)); } continue; }
    const o = { ...enPared(a, y, 0.3), rx: INC[q] }; if (q === 'gorgonia' || q === 'astas') m.en({ ...o, rx: 1 }, () => costra(m, s * 0.75, K[k], n)); ambos(m, v, o, () => F[q](s, K[k], n));
  }
  // Al pie del gran abanico, por detrás: dedos que le tapan la piedra.
  m.en({ ...enPared(287, 48.4, 0.9), rx: 0.8 }, () => dedos(m, 2.6, K.lila, 40, 22)); m.en({ ...enPared(262, 47.6, 0.5), rx: 0.7 }, () => dedos(m, 1.5, K.rosa, 41));
  CUELGAN.forEach(([a, y, w, l], i) => algas(m, (d, h) => enPared(a - (d * 180) / (Math.PI * 24), h, 0), y, w, l, i % 3 === 1 ? ['#1d7a5c', '#7fcf8a'] : i % 3 ? ['#6f8f2c', '#cfe07a'] : ['#187a72', '#74d8b4'], i + 1));
}
/** La casa caracola: el cuerpo redondo con su puerta y, encima, las vueltas de la concha hasta la punta. */
const HIJAS = { // cada una con su color y lo que se corre y se gira en su repisa para que la puerta quede a la vista: la lila huye del coral amarillo, y la turquesa, del sendero
  '#f7a58e': [{ ...NACAR, veta: '#ff9d8c', honda: '#e2584f', junta: '#ffd9cf', puerta: '#1f9fa0' }, 0, 0, 0], '#b48ae0': [{ ...NACAR, veta: '#b48ae0', honda: '#6f4bb8', junta: '#dccdf5', puerta: '#ff9ec2' }, -1.8, 0.4, -0.22], '#4fb3b0': [{ ...NACAR, veta: '#5cc4b4', honda: '#167a78', junta: '#c4ebe2', puerta: '#f0604f' }, -0.5, -0.2, 0.22] };
function caracola(m, v, ha, x, y, z, { s = 1, ry = 0, tono = ['', '#f7a58e'], luz = 3.4 } = {}) { const [C, dx, dz, dr] = HIJAS[tono[1]]; ambos(m, v, { x: x + dx, y, z: z + dz, ry: ry + dr, s }, () => { casita(m, v, { C, s: s < 0.9 ? 0.8 : 1 }); ha.push([...enMundo(m, 2, 1.4, 2), luz]); }); }
/** La llegada: una banca de coral y la bandera, sola contra el cielo. */
export const CAMPO = { a: null, h: [] };
export function llegada(m, v, ha, b, o) {
  const a = (CAMPO.a = new Movible()), h = (CAMPO.h = []), dos = (q, f) => m.en(q, () => a.en(q, f));
  // La cumbre: abanico por detrás, bandera a la izquierda y más alta que el abanico y que las aletas de la mochila.
  dos({ x: 8.9, y: 51.4, z: -13, rx: -0.04 }, () => granAbanico(m, a, h));
  { const x = 1.9, z = -10, y = altura(x, z) - 0.2; b.push([x, y, z, 62 - y, 1.2, NARANJA]); m.torno([[0.62, -0.1], [0.5, 0.16], [0.3, 0.3], [0.16, 0.5]], '#fff1dc', { x, y: y + 0.15, z, n: 12 }); }
  m.en({ x: 13.4, y: altura(13.4, -8) + 0.02, z: -8, ry: -0.35 }, () => bancaDeConcha(m));
  [[5.4, -4.4], [12.4, -2.6], [14.9, -4.6]].forEach(([x, z], i) => { const q = { x, y: altura(x, z), z, ry: (x - 10) * 0.06, s: 1.25 }; dos(q, () => lamparaDeConcha(m, a, h, { l: [0.05 + i * 0.07, 0.2 + i * 0.07] })); });
}
export function arrecife(m, v, ha) {
  const K = CORAL, en = (x, z) => altura(x, z);
  // El plato de cada pico: el arrecife se corona de mesas, y el de los tres hermanos también.
  const [cu, , de, iz, fin] = PICOS; mesa(m, de[0] + 1, de[2] + 1.2, de[1], 7.4, K.rosa, 6); mesa(m, iz[0] - 0.6, iz[2] + 0.6, iz[1] + 0.6, 6.4, K.naranja, 5.4); mesa(m, fin[0] + 2, fin[2] - 1, fin[1] + 1, 5.4, K.lila, 5); mesa(m, cu[0] + 9.6, 50.6, cu[1] - 5, 4.6, K.menta, 6);
  caracola(m, v, ha, de[0] + 1.4, de[2] + 1.3, de[1] + 0.4, { s: 1.06, ry: 0.16 }); caracola(m, v, ha, iz[0] - 0.6, iz[2] + 0.7, iz[1] + 0.8, { s: 0.94, ry: -0.2, tono: ['#fdf3e2', '#b48ae0', '#e4cff8'], puerta: '#d9604c' });
  // La de los 100 mil, en la arena, junto a la aleta. Otra a media ladera.
  const c = rellanos.cabana, A = CAMPO.a, H = CAMPO.h, dos = (q, f) => m.en(q, () => A.en(q, f)), tt = rellanos.torre;
  { const q = { x: c.x + 0.2, y: c.y + 0.3, z: c.z - 0.6, ry: 0.02 }, k = Math.cos(q.ry), s = Math.sin(q.ry); dos(q, () => casaCaracola(m, A, H, { suelo: (a, b) => altura(q.x + a * k + b * s, q.z - a * s + b * k) - q.y })); }
  dos({ x: tt.x, y: tt.y, z: tt.z, ry: -0.12 }, () => almejaConPerla(m, A, H, { pie: 6.2 }));
  // Donde se para «Tú» al llegar: su ficha mide 4 m y la grada, metro y medio.
  descanso(m, { x: -21.29, y: 5.97, z: 55.15, ry: -0.325 }, altura, { a: 2.35, gradas: [9, 0.445, 0.205, 1.9] }); descanso(m, { x: 23.38, y: 27.4, z: 6.95, ry: 0.16 }, altura, { a: 2.25, z1: 3.6 });
  // Del camino al plato: tres gradas de coral.
  for (const [x, y, z, w] of [[28.4, 25.1, 7.9, 1.7], [29.4, 25.7, 7.5, 1.9], [30.3, 26.2, 7.1, 2]]) { m.bloque(w, 0.5, 1.7, x > 29 && x < 30 ? '#ffd9c4' : '#fff1dc', { x, y, z, ry: 0.3, r: 0.16 }); const p = Math.min(altura(x, z), y - 0.6) - 0.4; m.torno([[0.34, p], [0.26, mezcla(p, y, 0.4)], [0.4, y - 0.5], [0.72, y - 0.2]], ['#c9566a', '#ff8f7a'], { x, z, n: 10 }); } // cada una en su pie de coral
  { const [x, , z] = enCarey(141, 0.55); caracola(m, v, ha, x, en(x, z) + 0.2, z, { s: 0.86, ry: -0.5, tono: ['#fff6e6', '#4fb3b0', '#bdeee0'], puerta: '#e2504e' }); }
  // El jardín: grande lo que se ve de lejos, chico lo de la orilla del camino.
  const sobre = (x, z) => { const y = en(x, z), c = FORMA.suyo.alto(x, z); return Math.abs(y - c + 0.4) < 0.06 ? c + 1.05 : y; }; // sobre una placa del carey, que mide metro y medio de grueso
  const libre = (x, z, r) => !camino.some((q) => Math.hypot(q.p.x - x, q.p.z - z) < r), si = (x, z, r, f) => { if (libre(x, z, r)) f(sobre(x, z)); };
  for (const [x, z, s, k, ry] of [[16.8, -6.2, 1.15, 'rojo', -0.2], [31, -3, 0.95, 'amarillo', 0.3], [-27, -5, 0.9, 'lila', 0.4]]) si(x, z, 1.1, (y) => { base(m, x, y, z, 1.3 * s, K[k]); m.en({ x, y: y - 0.2, z, ry }, () => gorgonia(m, s * 1.4, K[k], Math.round(x + 50))); });
  for (const [x, z, s, k, n, sube = 1.6] of [[-1.6, 0.6, 1, 'lila', 6], [14.6, 0.8, 0.94, 'amarillo', 6, 0.8], [-13.6, -1.2, 0.8, 'menta', 5], [28.6, 1.4, 0.95, 'naranja', 6], [6.4, 8.4, 0.8, 'rosa', 5], [-20.6, 9.8, 0.8, 'amarillo', 5]]) si(x, z, 1.4, (y) => { base(m, x, y, z, 2.1 * s, K[k]); const e = s * 1.35, q = { x, y, z }; ambos(m, v, q, () => esponjas(m, v, e, K[k], n, Math.round(x * 3 + 90), (a, b) => (Math.min(sobre(x + a * e, z + b * e), y + sube) - y) / e, y - en(x, z) > 1 ? 2.6 : 0.9)); });
  let n = 0; for (const [x, z, s, k] of [[19, 5.4, 1, 'rosa'], [36.8, -3.4, 0.9, 'menta'], [13.4, 8.6, 0.8, 'lila'], [-9.6, 8.2, 0.85, 'rojo'], [-29, 2, 0.9, 'rosa'], [16, -12, 1.2, 'lila'], [-2, -14, 1.2, 'rosa']]) si(x, z, 1.2, (y) => { base(m, x, y, z, 1.3 * s, K[k]); m.en({ x, y: y - 0.2, z }, () => astas(m, s * 1.35, K[k], ++n)); });
  for (const [x, z, r, k] of [[-0.6, 9.6, 1.7, 'menta'], [24, 6.4, 1.8, 'amarillo'], [-15, 6.8, 1.5, 'lila'], [9.6, 2, 1.2, 'rosa'], [-24, -2, 1.6, 'menta'], [22.4, -6, 1.6, 'naranja'], [17, 9, 1.9, 'rosa'], [-6, 6.4, 1.3, 'amarillo'], [30, 4, 1.7, 'lila']]) si(x, z, r + 0.9, (y) => m.en({ x, y: y - r * 0.25, z }, () => cerebro(m, r * 1.25, K[k], Math.round(x + 40))));
  // En el muro del camino, entre las placas: lo chico, pegado a la pared por debajo de la calzada. [por dónde del camino (0 a 1), cuánto más abajo, qué, tamaño, color]
  { const [i0, i1] = [15.6, 31.5].map((h) => camino.findIndex((q) => q.p.y > h)); let w = 0;
    for (const [t, baja, q, s, k] of [[0.05, 1.3, 'dedos', 0.62, 'amarillo'], [0.1, 1.9, 'cerebro', 0.6, 'menta'], [0.15, 1.1, 'lapas', 0.42, 'rosa'], [0.2, 1.7, 'astas', 0.62, 'naranja'], [0.26, 1.2, 'cerebro', 0.7, 'lila'], [0.31, 2, 'dedos', 0.7, 'rosa'], [0.36, 1.2, 'lapas', 0.46, 'rosa'], [0.42, 1.6, 'anemona', 0.6, 'menta'], [0.6, 1.1, 'lapas', 0.4, 'rosa'], [0.66, 1.4, 'dedos', 0.62, 'menta'], [0.72, 1.2, 'cerebro', 0.62, 'amarillo'], [0.78, 1.5, 'anemona', 0.58, 'rojo'], [0.84, 1.1, 'lapas', 0.42, 'rosa'], [0.9, 1.5, 'dedos', 0.66, 'lila'], [0.95, 1.2, 'cerebro', 0.6, 'naranja']]) {
      const { p } = camino[Math.round(mezcla(i0, i1, t))], L = Math.hypot(p.x - 3, p.z + 8), ox = (p.x - 3) / L, oz = (p.z + 8) / L; let d = 1.2; while (d < 5 && en(p.x + ox * d, p.z + oz * d) > p.y - baja) d += 0.06; if (d > 4.9) continue;
      const x = p.x + ox * d, z = p.z + oz * d, y = en(x, z); w++;
      m.en({ x, y, z, ...pende(x, z) }, () => { if (q === 'dedos') dedos(m, s, K[k], w, 9); else if (q === 'cerebro') cerebro(m, s, K[k], w); else if (q === 'astas') astas(m, s, K[k], w, 2, 3); else if (q === 'anemona') anemona(m, s, [...K[k], '#fff0d8'], w, 16); else for (let i = 0; i < 5; i++) { const a = i * 2.4 + w, r = i ? s * (0.7 + 0.32 * i) : 0; m.torno([[s * 0.62, -0.1], [s * 0.42, s * 0.42], [s * 0.26, s * 0.62], [s * 0.2, s * 0.6], [0, s * 0.3]], ['#d9c4a8', '#fff3e2'], { x: Math.cos(a) * r, z: Math.sin(a) * r, s: 1 - 0.1 * i, n: 9 }); } });
    } }
  // Luces del arrecife: puntitos turquesa que solo se notan de noche; ninguno en un filo, que ahí quedaría en el aire.
  const az = semilla(417); for (let i = 0; i < 110; i++) { const a = az() * 180, r = 0.2 + az() * 0.42, [x, , z] = enCarey(a, r); if (!libre(x, z, 1.2)) continue; const y = en(x, z); if ([[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].some(([a, b]) => Math.abs(en(x + a, z + b) - y) > 0.7)) continue; v.esfera(0.1 + az() * 0.08, ['#8ff5e0', '#b9a2ff', '#ffb3cf'][i % 3], { x, y: y + 0.03, z, n: 6, m: 5 }); }
  repisaDeCinco(m, A, H, { piso: NIDO, T: TABLADO, E: ESCALERA });
}
