// El campamento del millón: la almeja gigante con su perla, sobre un plato de coral que sale de la ladera. Cerrada, deja ver una rendija; al llegar, la valva de arriba se levanta, el manto se desdobla y la perla sube y alumbra.
import * as T from 'three';
import { cerebro, manta, tubos, valva } from './piezas-mar.js';
import { hecho, mezcla, paso, tope } from './util.js';

const { PI, sin, cos, abs, min } = Math, ARO = PI * 2, C0 = new T.Color(), C1 = new T.Color(), mez = (a, b, t) => `#${C0.set(a).lerp(C1.set(b), tope(t)).getHexString()}`;
export const ALMEJA = { fuera: '#a07fe0', raya: '#d9c6f7', filo: '#fff6ea', nacar: '#ffd3e2', manto: '#1fb8b0', manto2: '#2f6fd6', lunar: '#bff7e6', perla: '#fff4dc', plato: '#f0705a', plato2: '#ffb7a3' };
/** `m`, lo quieto; `a`, lo que se abre; `h`, halos. En el origen, el centro del plato, al ras de su cara de arriba. Mira a +z. `pie`, cuánto baja el tallo hasta la ladera. */
export const almejaConPerla = hecho('concha', function almejaConPerla(m, a, h, { c = 1, pie = 7, s = 1, K = ALMEJA } = {}) {
  const en = (q, f) => m.en(q, () => a.en(q, f));
  en({ s }, () => {
    // El plato: tallo, vuelo y filo ondulado, como las mesas del arrecife.
    const R = 5.3, pr = [[0.26, -pie - 1], [0.3, -pie * 0.62], [0.44, -pie * 0.36], [0.82, -1.05], [1, -0.26], [0.985, -0.02], [0.9, 0.05], [0.01, 0]], cs = [K.plato, K.plato, K.plato, K.plato, K.plato2, '#fff1dc', K.plato2, '#ffcdbb'];
    m.pon(...manta(7, 44, (i, j) => { const f = (j / 44) * ARO, k = i > 2 && i < 6 ? 1 + 0.05 * sin(f * 7 + 1) + 0.03 * sin(f * 11) : 1; return [sin(f) * pr[i][0] * R * k, pr[i][1], cos(f) * pr[i][0] * R * k * 0.86, mez(cs[i], '#7c2f48', i < 4 && j % 2 ? 0.2 : 0)]; }, true), { de: 'coral' });
    // El asiento de la almeja: piedra de coral, un cerebro y unos tubos que la calzan por atrás.
    m.pon(new T.IcosahedronGeometry(1, 1), '#f1ddca', { de: 'estrella', y: 0.35, z: -1.9, sx: 2.5, sy: 1.2, sz: 1.3 }); m.en({ x: -3.3, y: -0.05, z: -1.7 }, () => cerebro(m, 0.95, ['#ffc53d', '#ffe9a8'])); m.en({ x: 3.5, y: -0.1, z: -1.6 }, () => tubos(m, 1.15, ['#57c9b0', '#c9f6e6'], 5, 3));
    const V = { alto: 4.7, ancho: 1.4, rayos: 5, onda: 0.07, hondo: 0.3, orejas: false, n: 8, filas: 10, grueso: 0.05, bandas: 4, C: [K.fuera, K.raya, K.filo, K.nacar] }, baja = PI / 2 + 0.24, sube = -0.3, O = { y: 1.62, z: -1.75 };
    m.en({ ...O, rx: baja }, () => valva(m, V));
    a.con({ c, en: [0, O.y, O.z], eje: [1, 0, 0], ang: baja - sube - 0.09, t: [0.05, 0.72] }, () => a.en({ ...O, rx: sube }, () => a.en({ ry: PI }, () => valva(a, V))));
    m.cil(0.3, 0.3, 2.3, '#6e4fb0', { ...O, rz: PI / 2, n: 10 }).esfera(0.36, '#6e4fb0', { ...O, x: 1.15, n: 9 }).esfera(0.36, '#6e4fb0', { ...O, x: -1.15, n: 9 });
    // El manto: dos olas de labio turquesa y azul, con lunares que brillan. Crece al abrirse.
    const P = (r, u, sale) => { const f = u * V.ancho, R1 = V.alto * (1 - 0.16 * abs(u) ** 2.6) * r, fondo = V.hondo * V.alto * sin(PI * min(1, 0.06 + r * 0.8)) ** 0.85 * cos(u * 1.32) ** 0.6 * 0.86; return [sin(f) * R1, cos(f) * R1, fondo - sale]; };
    a.con({ c, sinSombra: true, en: [0, O.y, O.z], s: 0.86, t: [0.3, 0.8], luz: 0.55, l: [0.45, 0.9] }, () => a.en({ ...O, rx: baja }, () => { for (const [q, fase, kk] of [[0, 0, 1], [1, 1.6, 0.8]]) {
      a.pon(...manta(5, 48, (i, j) => { const u = ((j / 48) * 2 - 1) * 0.97, v = i / 5, on = sin(u * PI * 5 + fase) * 0.5 + 0.5 * sin(u * PI * 10 + fase), r = mezcla(0.6, 0.93, v) - q * 0.16, sale = (0.16 + 0.55 * sin(v * PI * 0.72) + 0.3 * on * v) * kk; return [...P(r, u, sale), i > 4 ? K.lunar : mez(q ? K.manto2 : K.manto, q ? '#6b4fd8' : K.manto2, v * 0.8 + 0.2 * on)]; }));
      a.pon(...manta(5, 48, (i, j) => { const u = ((j / 48) * 2 - 1) * 0.97, v = i / 5, on = sin(u * PI * 5 + fase) * 0.5 + 0.5 * sin(u * PI * 10 + fase), r = mezcla(0.6, 0.93, v) - q * 0.16, sale = (0.16 + 0.55 * sin(v * PI * 0.72) + 0.3 * on * v) * kk - 0.05; return [...P(r, u, sale), K.manto2]; }, true));
    } for (let i = 0; i < 17; i++) { const u = -0.86 + i * 0.1075, r = 0.8 + 0.06 * (i % 2), v = (r - 0.6) / 0.33, on = sin(u * PI * 5) * 0.5 + 0.5 * sin(u * PI * 10); a.esfera(0.1, K.lunar, { ...(([x, y, z]) => ({ x, y, z }))(P(r, u, 0.2 + 0.55 * sin(v * PI * 0.72) + 0.3 * on * v)), n: 6, m: 5 }); /* cada lunar, sentado en la ola del manto */ } }));
    // El cojín y la perla.
    const ce = [0, 1.62, 0.55]; m.esfera(1, '#ffb9cf', { x: 0, y: 0.98, z: 0.35, sx: 1.55, sy: 0.72, sz: 1.35, n: 18 });
    a.con({ c, en: ce, s: 0.8, d: [0, -0.35, -0.2], t: [0.35, 0.95], luz: 0.6, l: [0.4, 1] }, () => a.pon(new T.SphereGeometry(1.12, 28, 20), (x, y, z) => mez(mez(K.perla, '#ffd9ea', paso(0.1, -0.9, y)), '#ffffff', paso(0.55, 1, (y + z - x * 0.6) / 1.5)), { x: ce[0], y: ce[1] + 0.42, z: ce[2] }));
    const w = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(a.m).toArray(); h.push([...w(0, 2.2, 1.6), 7.6, c, 0.4, '#4d6f96', 0.06], [...w(0, 2.1, 1.7), 3, c, 0.35, '#8a6a3c', 0.1]);
  });
});
