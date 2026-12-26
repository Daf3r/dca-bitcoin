// (659) El torreón de señales de la radio del reino, donde el valle tiene su antena: una torrecita de piedra con almenas, y encima el mástil con sus dos brazos y una luz.
// Mide lo mismo, porque el globo pasa por encima. Toma el lugar de ../antena.js.
import * as T from 'three';
import { piedra, tallada } from './canteria.js';
import { mezcla, semilla } from './util.js';

const { PI, cos, sin, tan, round, floor } = Math, TONO = ['#d9ceb4', '#c6b999', '#e6dcc4', '#b3a88e'], ORO = '#e2ad45';
/** `k`, de 0 a 1: hasta dónde va la obra. */
export function antena(m, v, k) {
  const H = 5.2, N = 8, filas = 11, al = (H + 0.8) / filas, az = semilla(63), hasta = round(filas * Math.min(1, k * 1.25));
  m.en({ x: 2.95, z: -0.6 }, () => v.en({ x: 2.95, z: -0.6 }, () => {
    m.pon(new T.CylinderGeometry(0.6, 0.72, hasta * al, 16, 1, true), '#a0967c', { y: -0.8 + (hasta * al) / 2 });
    for (let f = 0; f < hasta; f++) { const q = -0.8 + (f + 0.5) * al, r = mezcla(0.78, 0.64, f / filas), w = 2 * r * tan(PI / N); for (let i = 0; i < N; i++) { const a = ((i + (f % 2) / 2) / N) * 2 * PI; m.pon(piedra(w * 0.96, al * 0.94, 0.14, 0.035, false, true), TONO[floor(az() * 3.4)], { x: sin(a) * r * 0.92, y: q, z: cos(a) * r * 0.92, ry: a }); } }
    if (k < 1) return;
    m.pon(tallada(new T.CylinderGeometry(0.98, 0.68, 0.5, N, 1)), TONO[2], { y: H + 0.2 });
    for (let i = 0; i < N; i++) { const a = ((i + 0.5) / N) * 2 * PI; m.pon(piedra(0.36, 0.42, 0.2, 0.04), TONO[i % 2 ? 0 : 2], { x: sin(a) * 0.86, y: H + 0.64, z: cos(a) * 0.86, ry: a }); }
    m.caja(0.26, 0.7, 0.06, '#8a5a34', { y: 3.3, z: 0.75 }); v.caja(0.18, 0.56, 0.05, '#ffe7ae', { y: 3.3, z: 0.79 });
    // El mástil y sus brazos: uno arriba, a la derecha; el otro, abajo. De rayas, para leerse de lejos.
    m.cil(0.06, 0.08, 2.5, '#7a5236', { y: H + 1.75, n: 7 });
    for (const [y, rz] of [[H + 2.35, 0.62], [H + 1.75, PI - 0.5]]) m.en({ y, rz }, () => { for (let i = 0; i < 4; i++) m.bloque(0.27, 0.3, 0.06, i % 2 ? '#fff4dc' : '#8a2f45', { x: 0.3 + i * 0.27, z: 0.1, r: 0.01 }); m.cil(0.09, 0.09, 0.12, ORO, { z: 0.1, rx: PI / 2, n: 9 }); });
    m.cil(0.16, 0.05, 0.12, ORO, { y: H + 2.86, n: 9 }); v.esfera(0.17, '#ffcf7a', { y: 8.13, n: 12 });
  }));
}
