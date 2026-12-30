// La playa de abajo: lo que se ve en el teléfono entre la plaza y el borde de la pantalla. Una lancha varada, huellas de oso, dos cangrejos y conchas. En el monitor queda fuera del cuadro.
import * as T from 'three';
import { MAR, caracol, manta, tronco, valva } from './piezas-mar.js';
import { lancha } from './lanchas.js';
import { ruido } from './util.js';

const { PI } = Math, HUELLA = '#b1875a', LABIO = '#f2dcae';
/** Una marca en la arena, de orilla suave: honda en medio y del color de la arena en el borde. `coma`: se tuerce, como la que deja una aleta. */
export const hoyuelo = (m, sx, sz, { x = 0, z = 0, y = 0, coma = 0, hondo = HUELLA, n = 10 } = {}) => m.pon(...manta(2, n, (i, j) => { const a = (j / n) * PI * 2, r = [0.001, 0.62, 1][i], u = Math.sin(a) * r * sx, v = Math.cos(a) * r * sz; return [x + u, y, z + v + coma * (u * u) / sx, [hondo, '#d9bd8b', '#eedcb0'][i]]; }));
/** Una pata marcada en la arena: la planta y tres dedos, y detrás el bordito que se levanta al pisar, más claro. Mira a +z. */
export const huella = (m, s) => { m.pon(new T.RingGeometry(0.9, 1.2, 12, 1, PI * 0.86, PI * 1.28).rotateX(-PI / 2), LABIO, { y: 0.004, sx: 0.27 * s, sz: 0.34 * s }); hoyuelo(m, 0.25 * s, 0.31 * s, { y: 0.006 }); for (const [x, z] of [[-0.2, 0.42], [0, 0.5], [0.2, 0.42]]) hoyuelo(m, 0.1 * s, 0.12 * s, { x: x * s, z: z * s, y: 0.006, n: 7 }); };
/** Un cangrejo coral, bajo y ancho: el caparazón con sus granos y su orilla de picos, ocho patas dobladas que llegan al suelo, ojos altos y una pinza más grande. Mide 1.9 m con las patas abiertas. */
export function cangrejo(m, { C = '#e2492f', C2 = '#ff8a5e', alza = 0.5 } = {}) {
  const CLARO = '#ffd9b8', cascara = (x, y, z) => (ruido(x * 7 + 3, z * 8 + y * 5) > 0.7 ? '#b8331f' : y > 0.25 && ruido(x * 13 + 1, z * 12) > 0.74 ? '#ffb48c' : y > 0 ? C2 : C);
  m.es('escama', () => {
    m.esfera(1, cascara, { y: 0.27, sx: 0.58, sy: 0.22, sz: 0.4, n: 18 }).esfera(1, CLARO, { y: 0.2, z: 0.03, sx: 0.5, sy: 0.17, sz: 0.36, n: 14 });
    for (const l of [-1, 1]) {
      for (let i = 0; i < 4; i++) { const z = 0.2 - i * 0.15, f = z * 1.75 + 0.02, g = 0.92 - 0.05 * Math.abs(i - 1.2); m.tubo([[0.42 * l, 0.22, z], [0.68 * l, 0.36 - 0.02 * i, f * 0.85], [0.9 * l, 0.24, f * 1.1], [(g + 0.16) * l, 0.0, f * 1.3]], (t) => 0.064 - 0.044 * t, (_x, y) => (y < 0.1 ? '#8f2a1c' : C), { n: 6, tramos: 8 }); }
      for (let i = 0; i < 4; i++) { const a = 0.95 + i * 0.3; m.cil(0.004, 0.036, 0.1, C, { x: 0.55 * Math.sin(a) * l, y: 0.28, z: 0.39 * Math.cos(a), rz: -1.3 * Math.sin(a) * l, rx: 1.3 * Math.cos(a), n: 5 }); }
      const k = l > 0 ? 1.25 : 0.95, y = 0.44 + alza * (l > 0 ? 0.3 : 0.05); m.tubo([[0.4 * l, 0.27, 0.24], [0.68 * l, 0.32, 0.4], [0.66 * l, y, 0.48]], (t) => 0.06 + 0.02 * t, C, { n: 7, tramos: 7 });
      m.en({ x: 0.66 * l, y, z: 0.49, s: k, rz: -0.25 * l }, () => { m.esfera(1, cascara, { y: 0.1, sx: 0.155, sy: 0.18, sz: 0.11, n: 12 }); for (const q of [-1, 1]) m.tubo([[0.08 * q, 0.17, 0], [0.145 * q, 0.31, 0], [0.028 * q, 0.44, 0]], (t) => 0.07 - 0.055 * t, (_x, h) => (h > 0.36 ? CLARO : C2), { n: 7, tramos: 7 }); });
    }
  });
  for (const l of [-1, 1]) m.cil(0.028, 0.036, 0.24, C, { x: 0.15 * l, y: 0.56, z: 0.24, n: 7 }).esfera(0.1, '#ffffff', { x: 0.15 * l, y: 0.72, z: 0.25, n: 12 }).esfera(0.056, MAR.tinta, { x: 0.145 * l, y: 0.725, z: 0.325, n: 10 }).esfera(0.017, '#ffffff', { x: 0.165 * l, y: 0.75, z: 0.375, n: 6 }).esfera(0.055, '#ff8f78', { x: 0.26 * l, y: 0.29, z: 0.352, sz: 0.35, ry: 0.5 * l, n: 12 });
  m.tubo([[-0.08, 0.29, 0.405], [0, 0.25, 0.425], [0.08, 0.29, 0.405]], 0.018, MAR.tinta, { n: 5, tramos: 6 });
}
/** Todo en su sitio. `suelo(x, z)`: la altura de la arena. */
export function playaDeAbajo(m, suelo) {
  const en = (x, z, o, f) => m.en({ x, z, ...o, y: suelo(x, z) + (o.y ?? 0) }, f);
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
