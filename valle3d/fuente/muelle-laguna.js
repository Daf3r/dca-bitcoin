// (659) El muelle de la laguna, su escalera de bañistas, el puentecito del arroyo y el farol. Aparte de laguna.js para que cada mapa los haga de lo suyo: aquí, de tablas.
import { ESCALERA, MUELLE, PUENTE } from './laguna-plano.js';
import { mezcla } from './util.js';

/** Lo que lleva de más la barca: aquí, nada. */
export const gala = (_m) => {};
/** `m`: lo quieto. `v`: el vidrio del farol. */
export function obraDelMuelle(m, v, az) {
  const { y } = MUELLE, zc = 95.4, x0 = 37.4, x1 = 47.6;
  // Tablas sueltas sobre dos largueros, con sus pilotes hincados en el fondo.
  for (let i = 0; i * 0.5 < x1 - x0; i++) m.bloque(0.44, 0.13, 2.3 + az() * 0.16, ['#c98f56', '#b97c45', '#d5a068'][Math.floor(az() * 3)], { x: x0 + i * 0.5, y: y - 0.065, z: zc + (az() - 0.5) * 0.1, ry: (az() - 0.5) * 0.03, r: 0.03 });
  for (const l of [-1, 1]) {
    m.bloque(x1 - x0, 0.2, 0.18, '#7d4c2a', { x: (x0 + x1) / 2 - 0.2, y: y - 0.22, z: zc + 0.85 * l, r: 0.03 });
    for (let i = 0; i < 4; i++) {
      const alto = i === 0 ? 1.05 : 0.42;
      m.cil(0.17, 0.15, 3 + alto, '#8a5632', { x: x0 + 0.2 + i * 2.9, y: y - 1.5 + alto / 2, z: zc + 1.16 * l, n: 10 }).esfera(0.17, '#e8d2a8', { x: x0 + 0.2 + i * 2.9, y: y + alto, z: zc + 1.16 * l, sy: 0.45, n: 10 });
    }
  }
  m.tubo([[x0 + 0.2, y + 0.75, zc - 1.16], [x0 + 1.6, y + 0.24, zc - 1.2], [x0 + 3.1, y + 0.36, zc - 1.16]], 0.05, '#e8d2a8', { n: 6 });
  // La escalera de los bañistas: baja al agua por el lado del prado.
  for (const l of [-1, 1]) m.tubo([[ESCALERA + 0.34 * l, y - 1.7, zc + 1.3], [ESCALERA + 0.34 * l, y + 0.5, zc + 1.3], [ESCALERA + 0.34 * l, y + 0.74, zc + 1.16], [ESCALERA + 0.34 * l, y + 0.72, zc + 0.96], [ESCALERA + 0.34 * l, y, zc + 0.9]], 0.055, '#e8e2d2', { n: 8, tramos: 20 });
  for (let i = 0; i < 4; i++) m.cil(0.05, 0.05, 0.68, '#c98f56', { x: ESCALERA, y: y - 0.2 - i * 0.4, z: zc + 1.3, rz: Math.PI / 2, n: 8 });
  // El puentecito del arroyo: dos vigas en arco, sus tablas y un pasamanos a cada lado.
  const { x0: p0, x1: p1, z: pz, ancho: pa2, y: py } = PUENTE, arco = (alza, n = 9) => Array.from({ length: n }, (_, i) => { const q = mezcla(p0, p1, i / (n - 1)); return [q, py(q) + alza]; });
  for (let i = 0, n = 13; i < n; i++) {
    const q = mezcla(p0 + 0.2, p1 - 0.2, i / (n - 1)), giro = Math.atan2(py(q + 0.1) - py(q - 0.1), 0.2);
    m.bloque(0.44, 0.12, pa2 + az() * 0.12, ['#c98f56', '#b97c45', '#d5a068'][i % 3], { x: q, y: py(q) - 0.06, z: pz + (az() - 0.5) * 0.06, rz: giro, r: 0.03 });
  }
  for (const l of [-1, 1]) {
    const zl = pz + l * (pa2 / 2 - 0.12);
    m.tubo(arco(-0.24).map(([a, b]) => [a, b, zl]), 0.13, '#7d4c2a', { n: 7 }).tubo(arco(0.86).map(([a, b]) => [a, b, zl]), 0.075, '#a86c3c', { n: 7 });
    for (let i = 0; i < 5; i++) { const q = mezcla(p0 + 0.25, p1 - 0.25, i / 4), fin = i === 0 || i === 4; m.cil(fin ? 0.13 : 0.075, fin ? 0.14 : 0.08, fin ? 1.3 : 0.95, fin ? '#8a5632' : '#a86c3c', { x: q, y: py(q) + (fin ? 0.4 : 0.4), z: zl, n: 9 }); if (fin) m.esfera(0.15, '#e8d2a8', { x: q, y: py(q) + 1.05, z: zl, sy: 0.6, n: 10 }); }
  }
  // El farol del muelle.
  m.cil(0.07, 0.06, 2.6, '#22323f', { x: x0 + 3.1, y: y + 1.5, z: zc - 1.16, n: 7 }).tubo([[x0 + 3.1, y + 2.7, zc - 1.16], [x0 + 2.85, y + 2.98, zc - 1.16], [x0 + 2.5, y + 2.85, zc - 1.16]], 0.05, '#22323f', { n: 6 }).cil(0.26, 0.06, 0.2, '#22323f', { x: x0 + 2.5, y: y + 2.75, z: zc - 1.16, n: 6 });
  v.cil(0.13, 0.19, 0.36, '#fff3d0', { x: x0 + 2.5, y: y + 2.48, z: zc - 1.16, n: 6 });
}
