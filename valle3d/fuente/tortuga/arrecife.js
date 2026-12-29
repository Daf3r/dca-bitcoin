// (830) Lo que crece en el arrecife y lo que hay en cada parada: corales, casas caracola, el mirador de la almeja y la cumbre. Todo va posado en el terreno.
import * as T from 'three';
import { almejaConPerla } from './almeja.js';
import { casaCaracola, casita, NACAR } from './casa-caracola.js';
import { NARANJA } from './camino.js';
import { ESCALERA, NIDO, TABLADO } from './tres-lugares.js';
import { bancaDeConcha, descanso, granAbanico, lamparaDeConcha, repisaDeCinco } from './cumbre-de-coral.js';
import { FORMA } from './forma.js';
import { Movible } from './movible.js';
import { alDerecho, ARO, manta } from './pellejo.js';
import { altura, camino, rellanos } from './terreno.js';
import { hecho, mezcla, semilla } from './util.js';

const { en: enCarey, PICOS } = FORMA.suyo, enMundo = (m, x, y, z) => new T.Vector3(x, y, z).applyMatrix4(m.m).toArray(), ambos = (m, v, o, f) => m.en(o, () => v.en(o, f));
const CORAL = { rosa: ['#ff7f9c', '#ffb0bd'], naranja: ['#ff8a4c', '#ffbe86'], amarillo: ['#ffc53d', '#ffe08a'], lila: ['#a77be0', '#d3b6f5'], rojo: ['#e2504e', '#ff8f7a'], menta: ['#57c9b0', '#a8ecd6'] };
/** Una mesa de coral: un tallo que se abre en un plato ancho, con el filo claro. Encima caben una casa o un mirador. */
const mesa = hecho('estrella', function mesa(m, x, y, z, r, [c, c2], h = r * 0.9) {
  const pr = [[r * 0.2, -h], [r * 0.26, -h * 0.62], [r * 0.55, -h * 0.4], [r * 0.9, -h * 0.2], [r, 0], [r * 0.95, 0.24], [r * 0.6, 0.16], [0.01, 0.12]], cs = [c, c, c, c, c2, '#fff1dc', c2, c2].map((q, i) => new T.Color(q).multiplyScalar(i < 2 ? 0.86 : 1)), M = 42, Q = new T.Color();
  const g = manta(pr.length, M, (j, l) => { const a = (j / M) * ARO, k = l > 2 && l < 6 ? 1 + 0.05 * Math.sin(a * 7 + x) + 0.03 * Math.sin(a * 11) : 1; return [x + Math.cos(a) * pr[l][0] * k, y + pr[l][1], z + Math.sin(a) * pr[l][0] * k, `#${Q.copy(cs[l]).multiplyScalar(l < 4 && j % 2 ? 0.8 : 1).getHexString()}`]; }); alDerecho(g[0], (n) => (n % pr.length > 5 ? { x: 0, y: 1, z: 0 } : null)); m.pon(...g);
});
/** La costra de donde nace un coral: se pega a la roca punto por punto, así que nada cuelga ni queda separado del muro. */
const costra = hecho('estrella', function costra(m, x, z, r, c, c2) { const F = [[0.01, 0.34], [0.4, 0.3], [0.72, 0.2], [0.92, 0.06], [1.05, -0.35]], Q = 24, Y = altura(x, z), g = manta(F.length, Q, (i, l) => { const a = (i / Q) * ARO, k = F[l][0] * r * (1 + (l > 1 ? 0.13 * Math.sin(a * 5 + x) + 0.06 * Math.sin(a * 9 + z) : 0)), k0 = (() => { let q = k; while (q > 0.1 && Y - altura(x + Math.cos(a) * q, z + Math.sin(a) * q) > 1.25 * F[l][0] * r) q *= 0.8; return q; })(), X = x + Math.cos(a) * k0, Z = z + Math.sin(a) * k0; return [X, altura(X, Z) + F[l][1], Z, l > 1 && l < 4 ? c2 : c]; }); alDerecho(g[0], () => ({ x: 0, y: 1, z: 0 })); m.pon(...g); });
/** Un puñado de tubos, cada uno con su boca oscura; de noche, adentro hay luz. */
const tubos = hecho('coral', function tubos(m, v, x, y, z, s, [c, c2], n = 6) { costra(m, x, z, 1.5 * s, c, c2); const az = semilla(Math.round(x * 31 + z * 7) + 900); for (let i = 0; i < n; i++) { const a = i * 2.4 + az(), d = i ? 0.75 + 0.18 * i : 0, h = (3.4 - i * 0.34) * (0.8 + az() * 0.4), r = 0.62 - i * 0.03, X = x + Math.cos(a) * d * s, Z = z + Math.sin(a) * d * s * 0.8, b = Math.min(altura(X, Z), y + 1.6) - 0.5; m.en({ x: X, y: b, z: Z, rz: -Math.cos(a) * 0.16 * (d ? 1 : 0), rx: Math.sin(a) * 0.16 * (d ? 1 : 0), s }, () => { m.cil(r * 0.66, r, h + 0.7, c, { y: (h + 0.7) / 2, n: 10 }).torno([[r * 0.62, h + 0.66], [r * 1.16, h + 0.7], [r * 1.12, h + 0.86], [r * 0.6, h + 0.8]], c2, { n: 12 }); }); v.en({ x: X, y: b, z: Z, rz: -Math.cos(a) * 0.16 * (d ? 1 : 0), rx: Math.sin(a) * 0.16 * (d ? 1 : 0), s }, () => v.pon(new T.CircleGeometry(r * 0.64, 10), '#7ff0da', { y: h + 0.8, rx: -Math.PI / 2 })); } });
/** Un abanico: varillas que se abren y arcos que las cosen. */
const abanico = hecho('coral', function abanico(m, x, y, z, s, [c, c2], ry = 0) { costra(m, x, z, 0.8 * s, c, c2); m.en({ x, y: y - 0.3, z, ry, s }, () => { m.cil(0.3, 0.2, 0.9, c, { y: 0.3, n: 7 }); const P = (a, r) => [Math.sin(a) * r * 1.02, 0.6 + Math.cos(a) * r, 0.18 * Math.sin(r * 2 + a)]; for (let i = -5; i <= 5; i++) { const a = i * 0.215, R = 4.2 - Math.abs(i) * 0.17; m.tubo([P(a * 0.6, 0.2), P(a * 0.9, R * 0.5), P(a, R)], (t) => 0.15 - 0.07 * t, i % 2 ? c : c2, { n: 5, tramos: 6 }); } for (const r of [1.4, 2.2, 3, 3.7]) m.tubo(Array.from({ length: 11 }, (_, i) => P((i - 5) * 0.2, r - Math.abs(i - 5) * 0.05)), 0.075, c2, { n: 4, tramos: 20 }); }); });
/** Cuernos de ciervo: ramas que se parten dos veces, con la punta clara. */
const cuernos = hecho('coral', function cuernos(m, x, y, z, s, [c, c2], sem = 1) { const az = semilla(sem * 53 + 11), rama = (p, d, l, r, k) => { const q = [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l]; m.tubo([p, [mezcla(p[0], q[0], 0.5) + d[0] * 0.1, mezcla(p[1], q[1], 0.5) - 0.06 * l, mezcla(p[2], q[2], 0.5)], q], (t) => r * (1 - 0.3 * t), k ? c : c2, { n: 6, tramos: 3 }); if (!k) m.esfera(r * 0.74, '#fff3e0', { x: q[0], y: q[1], z: q[2], n: 7, m: 6 }); else for (let i = 0; i < 2 + (k > 1 ? 1 : 0); i++) { const a = az() * ARO, b = [d[0] + Math.cos(a) * 0.62, d[1] + 0.25, d[2] + Math.sin(a) * 0.5], L = Math.hypot(...b); rama(q, b.map((e) => e / L), l * 0.74, r * 0.7, k - 1); } }; costra(m, x, z, 0.95 * s, c, c2); m.en({ x, y: y - 0.3, z, s }, () => { for (let i = 0; i < 4; i++) { const a = i * 1.7 + az(); rama([Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [Math.cos(a) * 0.5, 0.84, Math.sin(a) * 0.42], 1.5, 0.3, 2); } }); });
/** Un coral cerebro: media bola con surcos. */
const cerebro = hecho('cerebro', function cerebro(m, x, y, z, r, [c, c2]) { const g = manta(20, 12, (i, j) => { const a = (j / 19) * ARO, b = (i / 12) * Math.PI * 0.56, s = Math.sin(a * 9 + Math.sin(b * 8) * 2.4), R = r * (1 + 0.035 * s); return [x + Math.cos(a) * Math.sin(b) * R, y - r * 0.2 + Math.cos(b) * R * 0.86, z + Math.sin(a) * Math.sin(b) * R, s > 0 ? c2 : c]; }); alDerecho(g[0], () => ({ x: 0, y: 1, z: 0 })); m.pon(...g); });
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
  descanso(m, { x: -21.29, y: 5.97, z: 55.15, ry: -0.325 }, altura, { a: 2.35, gradas: [9, 0.445, 0.205, 1.9] }); descanso(m, { x: 23.38, y: 27.4, z: 6.95, ry: 0.16 }, altura, { a: 2.25, z1: 3.6, gradas: [2, 0.34, 0.4, 1.8] });
  // Del camino al plato: tres gradas de coral.
  for (const [x, y, z, w] of [[28.4, 25.1, 7.9, 1.7], [29.4, 25.7, 7.5, 1.9], [30.3, 26.2, 7.1, 2]]) { m.bloque(w, 0.5, 1.7, x > 29 && x < 30 ? '#ffd9c4' : '#fff1dc', { x, y, z, ry: 0.3, r: 0.16 }); const p = Math.min(altura(x, z), y - 0.6) - 0.4; m.torno([[0.34, p], [0.26, mezcla(p, y, 0.4)], [0.4, y - 0.5], [0.72, y - 0.2]], ['#c9566a', '#ff8f7a'], { x, z, n: 10 }); } // cada una en su pie de coral
  { const [x, , z] = enCarey(141, 0.55); caracola(m, v, ha, x, en(x, z) + 0.2, z, { s: 0.86, ry: -0.5, tono: ['#fff6e6', '#4fb3b0', '#bdeee0'], puerta: '#e2504e' }); }
  // El jardín: grande lo que se ve de lejos, chico lo de la orilla del camino.
  const libre = (x, z, r) => !camino.some((q) => Math.hypot(q.p.x - x, q.p.z - z) < r), si = (x, z, r, f) => { if (libre(x, z, r)) f(en(x, z)); };
  for (const [x, z, s, k, ry] of [[17.6, -4.6, 1.15, 'rojo', -0.2], [31, -3, 0.95, 'amarillo', 0.3], [-27, -5, 0.9, 'lila', 0.4]]) si(x, z, 1.1, (y) => abanico(m, x, y, z, s * 1.4, K[k], ry));
  for (const [x, z, s, k, n] of [[-1.6, 0.6, 1, 'lila', 6], [14.6, 0.8, 0.94, 'amarillo', 6], [-13.6, -1.2, 0.8, 'menta', 5], [28.6, 1.4, 0.95, 'naranja', 6], [6.4, 8.4, 0.8, 'rosa', 5], [-20.6, 9.8, 0.8, 'amarillo', 5]]) si(x, z, 1.4, (y) => tubos(m, v, x, y, z, s * 1.35, K[k], n));
  let n = 0; for (const [x, z, s, k] of [[19, 5.4, 1, 'rosa'], [36.8, -3.4, 0.9, 'menta'], [13.4, 8.6, 0.8, 'lila'], [-9.6, 8.2, 0.85, 'rojo'], [-29, 2, 0.9, 'rosa'], [16, -12, 1.2, 'lila'], [-2, -14, 1.2, 'rosa']]) si(x, z, 1.2, (y) => cuernos(m, x, y, z, s * 1.4, K[k], ++n));
  for (const [x, z, r, k] of [[-0.6, 9.6, 1.7, 'menta'], [24, 6.4, 1.8, 'amarillo'], [-15, 6.8, 1.5, 'lila'], [9.6, 2, 1.2, 'rosa'], [-24, -2, 1.6, 'menta'], [22.4, -6, 1.6, 'naranja'], [17, 9, 1.9, 'rosa'], [-6, 6.4, 1.3, 'amarillo'], [30, 4, 1.7, 'lila']]) si(x, z, r + 0.9, (y) => cerebro(m, x, y, z, r * 1.25, K[k]));
  // Luces del arrecife: puntitos turquesa que solo se notan de noche; ninguno en un filo, que ahí quedaría en el aire.
  const az = semilla(417); for (let i = 0; i < 110; i++) { const a = az() * 180, r = 0.2 + az() * 0.42, [x, , z] = enCarey(a, r); if (!libre(x, z, 1.2)) continue; const y = en(x, z); if ([[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].some(([a, b]) => Math.abs(en(x + a, z + b) - y) > 0.7)) continue; v.esfera(0.1 + az() * 0.08, ['#8ff5e0', '#b9a2ff', '#ffb3cf'][i % 3], { x, y: y + 0.03, z, n: 6, m: 5 }); }
  repisaDeCinco(m, A, H, { piso: NIDO, T: TABLADO, E: ESCALERA });
}
