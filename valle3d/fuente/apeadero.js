// (659) Lo hecho a mano en la playa y lo que le da sombra, aparte de playa.js para que cada mapa ponga lo suyo: aquí, el andén de tablas con su ramada de palma, el letrero y las palmeras.
import * as T from 'three';
import { palmera } from './flora.js';

const { sin, cos, PI } = Math;
/** Los colores de la lancha varada, de arriba abajo, y los cocos caídos. */
export const LANCHA = ['#e0563a', '#fff1d8', '#1f8f8c', '#1f8f8c'], COCOS = [[-76.6, -50.6], [-66.8, -58.8]];
/** El color de la arena donde deja de ser arena: aquí, en ningún lado. */
export const tierra = (_c, _x, _z, _y, _aVia) => {};
const PALMERAS = (HAMACA) => [
  [HAMACA.x - HAMACA.l, HAMACA.z, 8.6, 1.5, PI], [HAMACA.x + HAMACA.l, HAMACA.z, 9.4, 1.1, -0.3], [-70.5, -61.6, 9.8, 2.2, 2.7], [-62.6, -62.8, 8.4, 1.6, 0.3], [-54, -60.8, 10.2, 2.4, -0.2], [-45.4, -57.6, 8.8, 1.9, 0.5],
  [-91.2, -53.2, 7.4, 2.2, 2.9], [-44.6, -34.9, 7.6, 2.4, 2.5], [-76.8, -63, 7.6, 1.2, 1.8],
];
/** Las palmeras; de las dos primeras cuelga la hamaca. */
export function arboleda(h, HAMACA, az, arena) { for (const p of PALMERAS(HAMACA)) palmera(h, ...p, az, arena); }
export function obraDelApeadero(m, v, az, { ANDEN }) {
  m.en({ x: ANDEN.x, z: ANDEN.z, ry: ANDEN.ry }, () => {
    const y = ANDEN.y;
    for (let i = 0; i < 26; i++) m.bloque(0.5, 0.1, 2.0 + az() * 0.08, ['#c98f56', '#b97c45', '#d5a068'][i % 3], { x: (i - 12.5) * 0.53, y: y - 0.05, z: 0, r: 0.02 });
    for (let i = 0; i < 5; i++) for (const l of [-0.8, 0.8]) m.cil(0.1, 0.12, 1.9, '#7a4f2c', { x: (i - 2) * 3.2, y: y - 1, z: l, n: 8 });
    // La ramada: cuatro horcones, el techo de palma y una banca.
    const X = -4.1, W = 4.8, D = 2.6;
    for (const a of [-1, 1]) for (const l of [-1, 1]) m.cil(0.11, 0.13, 3.1 + (l < 0 ? 0 : 0.0), '#8a5a34', { x: X + a * (W / 2 - 0.35), y: y + 1.5, z: l * 0.86, n: 9 });
    for (const l of [-1, 1]) for (let f = 0; f < 4; f++) {
      const n = 26, w = W + 0.7 - f * 0.12;
      for (let i = 0; i < n; i++) m.pon(new T.ConeGeometry(0.17, 0.95, 5), ['#c9a55c', '#b8924a', '#d8b974', '#a98341'][(i + f * 2 + (l > 0 ? 1 : 0)) % 4], { x: X + ((i + 0.5) / n - 0.5) * w, y: y + 3.02 + f * 0.36, z: l * (D / 2 + 0.12 - f * 0.4), rx: PI + l * 0.86, rz: (az() - 0.5) * 0.16, sz: 0.55 });
    }
    m.cil(0.16, 0.16, W + 0.5, '#a07a3c', { x: X, y: y + 4.36, rz: PI / 2, n: 9 });
    m.bloque(3.2, 0.14, 0.62, '#b97c45', { x: X, y: y + 0.72, z: -0.4, r: 0.04 }).bloque(3.2, 0.5, 0.1, '#c98f56', { x: X, y: y + 1.24, z: -0.7, rx: -0.1, r: 0.04 });
    for (const a of [-1.3, 1.3]) m.bloque(0.16, 0.66, 0.5, '#7a4f2c', { x: X + a, y: y + 0.33, z: -0.4, r: 0.03 });
    // El farol de la ramada.
    m.cil(0.02, 0.02, 0.5, '#22323f', { x: X, y: y + 3.6, z: 0.2, n: 5 }).cil(0.24, 0.06, 0.16, '#22323f', { x: X, y: y + 3.36, z: 0.2, n: 6 });
    v.en({ x: ANDEN.x, z: ANDEN.z, ry: ANDEN.ry }, () => v.cil(0.12, 0.17, 0.34, '#fff3d0', { x: X, y: y + 3.1, z: 0.2, n: 6 }));
    // El letrero: el sol sobre la ola, pintado en una tabla.
    m.en({ x: 5.4, y, z: 0.62, ry: 0.2 }, () => {
      for (const a of [-0.85, 0.85]) m.cil(0.08, 0.1, 2.5, '#7a4526', { x: a, y: 1.1, z: -0.08, n: 8 });
      m.bloque(2.5, 1.25, 0.14, '#a8683a', { y: 2.05, r: 0.05 }).bloque(2.24, 1.0, 0.1, '#ffe9bf', { y: 2.05, z: 0.05, r: 0.04 });
      m.cil(0.27, 0.27, 0.06, '#ff9d2e', { y: 2.2, z: 0.1, rx: PI / 2, n: 20 });
      for (let i = 0; i < 7; i++) { const q = (i / 6) * PI; m.bloque(0.05, 0.14, 0.05, '#ff9d2e', { x: cos(q) * 0.4, y: 2.2 + sin(q) * 0.4, z: 0.1, rz: q - PI / 2, r: 0.01 }); }
      for (const [k, c] of [[0, '#1f8f9c'], [1, '#12707e']]) m.tubo(Array.from({ length: 13 }, (_, i) => [(i / 12 - 0.5) * 2.05, 1.95 - k * 0.17 + 0.07 * sin(i * 1.05 + k), 0.115]), 0.065, c, { n: 6, tramos: 40 });
    });
  });
}
