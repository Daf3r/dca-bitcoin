// La playa de abajo: lo que se ve en el teléfono entre la plaza y el borde de la pantalla. Una lancha varada, huellas de oso, dos cangrejos y conchas. En el monitor queda fuera del cuadro.
import * as T from 'three';
import { MAR, caracol, tronco, valva } from './piezas-mar.js';
import { lancha } from './lanchas.js';
import { mate } from './materiales.js';
import { Modelo } from './util.js';

const { PI } = Math, HUELLA = '#cfa873';
/** Una pata marcada en la arena: la planta y tres dedos. Mira a +z. */
const huella = (m, s) => { const g = (r, x, z, a, b) => m.pon(new T.CircleGeometry(1, 9).rotateX(-PI / 2), HUELLA, { x: x * s, z: z * s, sx: a * s, sz: b * s }); g(0, 0, 0, 0.24, 0.3); for (const [x, z] of [[-0.2, 0.42], [0, 0.5], [0.2, 0.42]]) g(0, x, z, 0.09, 0.11); };
/** Un cangrejo coral: ancho, de ojos altos y una pinza más grande. Mide 1.5 m con las patas abiertas. */
export function cangrejo(m, { C = '#ee5a3c', C2 = '#ff8f6b', alza = 0.5 } = {}) {
  m.esfera(1, (_x, y) => (y > 0.1 ? C2 : C), { y: 0.34, sx: 0.5, sy: 0.27, sz: 0.36, n: 14 });
  for (const l of [-1, 1]) {
    for (let i = 0; i < 3; i++) m.tubo([[0.36 * l, 0.3, 0.14 - i * 0.18], [0.66 * l, 0.42, 0.2 - i * 0.24], [0.82 * l, 0.01, 0.24 - i * 0.29]], (t) => 0.055 - 0.025 * t, C, { n: 5, tramos: 5 });
    m.cil(0.028, 0.034, 0.24, C, { x: 0.15 * l, y: 0.66, z: 0.2, n: 5 }).esfera(0.095, '#ffffff', { x: 0.15 * l, y: 0.81, z: 0.21, n: 9 }).esfera(0.05, MAR.tinta, { x: 0.15 * l, y: 0.82, z: 0.285, n: 7 });
    const k = l > 0 ? 1.25 : 0.95, y = 0.52 + alza * (l > 0 ? 0.3 : 0.05); m.tubo([[0.38 * l, 0.36, 0.22], [0.62 * l, 0.4, 0.4], [0.62 * l, y, 0.46]], 0.07, C, { n: 6, tramos: 5 });
    m.en({ x: 0.62 * l, y, z: 0.47, s: k, rz: -0.25 * l }, () => { m.esfera(1, C2, { y: 0.09, sx: 0.15, sy: 0.17, sz: 0.1, n: 9 }); for (const q of [-1, 1]) m.tubo([[0.08 * q, 0.16, 0], [0.13 * q, 0.3, 0], [0.03 * q, 0.41, 0]], (t) => 0.062 - 0.045 * t, C, { n: 5, tramos: 4 }); });
  }
  m.tubo([[-0.09, 0.36, 0.345], [0, 0.31, 0.36], [0.09, 0.36, 0.345]], 0.018, MAR.tinta, { n: 4, tramos: 4 });
}
/** Todo en su sitio. `suelo(x, z)`: la altura de la arena. */
export function playaDeAbajo(m, suelo) {
  const en = (x, z, o, f) => m.en({ x, y: suelo(x, z) + (o.y ?? 0), z, ...o, y: suelo(x, z) + (o.y ?? 0) }, f);
  // La lancha, recostada en la arena, con su remo, su boya y la soga del ancla.
  en(-57.4, 132.2, { y: 0.52, ry: 0.5, rx: 0.2, rz: 0.03, s: 1.18 }, () => { lancha(m, { L: 2.5, A: 0.92, C: ['#2f8fd0', MAR.cal, '#f0705a'], lados: 26 }); m.cil(0.05, 0.05, 2.9, MAR.tronco3, { x: 0.1, y: 0.09, z: 0.1, rz: PI / 2 - 0.1, ry: 0.2, n: 6 }).bloque(0.7, 0.06, 0.28, MAR.coral, { x: -1.5, y: 0.06, z: 0.42, rz: -0.1, ry: 0.2, r: 0.02 }); });
  en(-54.7, 130.2, { y: 0.02 }, () => { m.tubo([[-0.2, 0.55, 0.3], [0.7, 0.1, 0.2], [1.5, 0.06, 0.7], [2.3, 0.05, 0.4]], 0.045, MAR.soga, { n: 5, tramos: 12 }); m.torno([[0, 0.02], [0.3, 0], [0.34, 0.14], [0.26, 0.3], [0, 0.36]], '#e2b9a0', { x: 2.5, z: 0.4, n: 9 }); });
  en(-59.6, 135.2, { y: 0.26 }, () => { m.pon(new T.TorusGeometry(0.42, 0.17, 8, 20), (_x, _y, _z, i) => (Math.floor((i % 21) / 5.2) % 2 ? MAR.cal : MAR.coral), { rx: PI / 2 - 0.35 }); });
  // Las huellas: bajan de la plaza, pasan junto a la lancha y se pierden hacia el agua.
  const c = new T.CatmullRomCurve3([[-64.4, 117.8], [-66.4, 121.6], [-65.6, 126], [-62.4, 130], [-61.9, 135], [-64.6, 140]].map(([x, z]) => new T.Vector3(x, 0, z))), N = Math.round(c.getLength() / 1.05);
  for (let i = 1; i < N; i++) { const p = c.getPointAt(i / N), d = c.getTangentAt(i / N), l = i % 2 ? 1 : -1, x = p.x + d.z * 0.36 * l, z = p.z - d.x * 0.36 * l; en(x, z, { y: 0.035, ry: Math.atan2(d.x, d.z) }, () => huella(m, 0.92)); }
  en(-68.2, 129.8, { ry: -0.35, s: 1.15 }, () => cangrejo(m)); en(-52.4, 138.6, { ry: -0.75, s: 0.95 }, () => cangrejo(m, { alza: 0.1 }));
  // Conchas, pocas y con aire: una caracola grande, tres abanicos y dos vidrios de mar.
  en(-66.2, 133.4, { y: 0.24, ry: 0.4, rz: 1.35 }, () => caracol(m, { R: 0.42, H: 1.25, n: 6, porVuelta: 12, C: [MAR.rosa, MAR.cal, MAR.coral], labio: '#ffd9c8' }));
  for (const [x, z, s, g, C] of [[-64.2, 136.4, 0.52, 0.5, [MAR.coral, MAR.cal, MAR.cal, MAR.rosa]], [-53.2, 134.6, 0.6, -0.7, [MAR.rosa, MAR.cal, MAR.cal, MAR.cal]], [-69.4, 121.4, 0.5, 0.2, [MAR.poza, MAR.cal, MAR.cal, MAR.poza]]]) en(x, z, { y: 0.05, ry: g }, () => m.en({ rx: -1.12, s }, () => valva(m, { rayos: 7, n: 2, filas: 4, onda: 0.06, C })));
}
/** Lo que hay en la orilla de este lado del pueblo, la que se ve desde las paradas: troncos que dejó la marea, piedras de coral, conchas y una lancha anclada en la ensenada. `costa(x)`: hasta dónde llega la arena. */
export function otraOrilla(m, suelo, costa) {
  const en = (x, d, o, f) => { const z = costa(x) - d; m.en({ x, z, ...o, y: suelo(x, z) + (o.y ?? 0) }, f); };
  for (const [x, d, ry, L, sem] of [[23.2, 8.5, 0.35, 2.3, 3], [-8.4, 9, -0.5, 1.9, 5], [50.5, 9, 0.2, 2, 8], [35.4, 6.5, -0.9, 1.4, 4]]) en(x, d, { y: 0.12, ry }, () => tronco(m, [[-L, 0.02, 0], [-L * 0.3, 0.1, 0.12], [L * 0.4, 0.06, -0.08], [L, 0.26, 0.1]], 0.26, { n: 7, nudos: 2, sem, c: ['#8f7a63', '#c2ab8c'] }));
  for (const [x, d, r, c] of [[29.2, 5.4, 0.72, '#e2b9a0'], [30.4, 6, 0.42, '#ecd6bc'], [13.4, 5.2, 0.6, '#d9ae97'], [-3.4, 4.6, 0.8, '#e2b9a0'], [-2.3, 5.2, 0.44, '#ecd6bc'], [45.6, 5.4, 0.7, '#d9ae97'], [19.4, 5, 0.4, '#ecd6bc'], [57.6, 6, 0.8, '#e2b9a0']]) en(x, d, { y: r * 0.2, ry: x }, () => m.pon(new T.IcosahedronGeometry(r, 1), c, { sy: 0.62, sx: 1.25 }));
  for (const [x, d, s, C] of [[26.6, 6.6, 0.62, [MAR.coral, MAR.cal, MAR.cal, MAR.rosa]], [16.4, 7.6, 0.5, [MAR.poza, MAR.cal, MAR.cal, MAR.poza]], [3.2, 6.2, 0.5, [MAR.rosa, MAR.cal, MAR.cal, MAR.cal]]]) en(x, d, { y: 0.05, ry: x }, () => m.en({ rx: -1.12, s }, () => valva(m, { rayos: 7, n: 2, filas: 4, onda: 0.06, C })));
  // La lancha, a flote, con su remo adentro, su palo y la soga del ancla.
  m.en({ x: 9.4, y: -0.05, z: 157, ry: 0.42, s: 1.15 }, () => { lancha(m, { L: 2.5, A: 0.92, C: ['#f0705a', MAR.cal, '#25a79c'], lados: 20 }); m.cil(0.05, 0.05, 2.7, MAR.tronco3, { x: -0.2, y: 0.1, z: 0.1, rz: PI / 2 - 0.08, ry: 0.2, n: 5 }).tubo([[2.3, 0.2, 0], [3.1, -0.05, 0.1], [3.7, -0.2, 0.15]], 0.035, MAR.soga, { n: 4, tramos: 5 }).esfera(0.24, '#ffce6a', { x: 3.8, y: -0.06, z: 0.15, n: 8 }); });
}
export const PIEZAS = { cangrejo: () => { const m = new Modelo(); cangrejo(m); const o = new T.Mesh(m.geometria(), mate()); o.castShadow = true; return o; }, playaDeAbajo: () => { const m = new Modelo(); m.en({ x: 57, z: -130 }, () => playaDeAbajo(m, () => 0)); const o = new T.Mesh(m.geometria(), mate()); o.castShadow = o.receiveShadow = true; return o; } };
