// (830) La poza de la montaña tortuga: el muelle de tablas lavadas por la sal, el puentecito, el farol de red y, alrededor del agua, piedras de coral con su vida. La barca de siempre es una lancha de pescador.
// Toma el lugar de ../muelle-laguna.js; los trazos y las medidas son los suyos.
import { ESCALERA, MUELLE, PUENTE } from './laguna-plano.js';
import { barca, poza, varadero } from './lanchas.js';
import { malla } from './plaza-mar.js';
import { altura, lejosDelRio, playa } from './terreno.js';
import { mezcla } from './util.js';

const TABLAS = ['#c9b08d', '#a58868', '#d9c3a2'], VIGA = '#7c6249', PALO = '#8f755a', TOPE = '#e8d2a8';
/** Otra barca, no un adorno encima de la del valle. */
export const gala = (m) => { m.partes.length = 0; barca(m); };
/** Dónde puede haber una piedra: fuera del muelle, del puentecito, de la arena por donde se sale del agua y del arroyo. */
const cabe = (x, z) => x > 22 && x < 52 && !(x > 36.2 && z < 98.4) && !(x > 42.6 && z > 99.4 && z < 104) && Math.hypot(x - 25.8, z - 100.2) > 2.4 && Math.hypot(x - 19, z - 100.6) > 5.6 && lejosDelRio(x, z) > 1.8;
/** `m`: lo quieto. `v`: el vidrio del farol. */
export function obraDelMuelle(m, v, az) {
  const { y } = MUELLE, zc = 95.4, x0 = 37.4, x1 = 47.6;
  for (let i = 0; i * 0.5 < x1 - x0; i++) m.bloque(0.44, 0.13, 2.3 + az() * 0.16, TABLAS[Math.floor(az() * 3)], { x: x0 + i * 0.5, y: y - 0.065, z: zc + (az() - 0.5) * 0.1, ry: (az() - 0.5) * 0.03, r: 0.03 });
  for (const l of [-1, 1]) {
    m.bloque(x1 - x0, 0.2, 0.18, VIGA, { x: (x0 + x1) / 2 - 0.2, y: y - 0.22, z: zc + 0.85 * l, r: 0.03 });
    for (let i = 0; i < 4; i++) {
      const alto = i === 0 ? 1.05 : 0.42;
      m.cil(0.17, 0.15, 3 + alto, PALO, { x: x0 + 0.2 + i * 2.9, y: y - 1.5 + alto / 2, z: zc + 1.16 * l, n: 10 }).esfera(0.17, TOPE, { x: x0 + 0.2 + i * 2.9, y: y + alto, z: zc + 1.16 * l, sy: 0.45, n: 10 });
    }
  }
  m.tubo([[x0 + 0.2, y + 0.75, zc - 1.16], [x0 + 1.6, y + 0.24, zc - 1.2], [x0 + 3.1, y + 0.36, zc - 1.16]], 0.05, TOPE, { n: 6 });
  // La escalera de los bañistas: baja al agua por el lado de la arena.
  for (const l of [-1, 1]) m.tubo([[ESCALERA + 0.34 * l, y - 1.7, zc + 1.3], [ESCALERA + 0.34 * l, y + 0.5, zc + 1.3], [ESCALERA + 0.34 * l, y + 0.74, zc + 1.16], [ESCALERA + 0.34 * l, y + 0.72, zc + 0.96], [ESCALERA + 0.34 * l, y, zc + 0.9]], 0.055, '#e8e2d2', { n: 8, tramos: 20 });
  for (let i = 0; i < 4; i++) m.cil(0.05, 0.05, 0.68, TABLAS[0], { x: ESCALERA, y: y - 0.2 - i * 0.4, z: zc + 1.3, rz: Math.PI / 2, n: 8 });
  // El puentecito.
  const { x0: p0, x1: p1, z: pz, ancho: pa, y: py } = PUENTE, arco = (alza, n = 9) => Array.from({ length: n }, (_, i) => { const q = mezcla(p0, p1, i / (n - 1)); return [q, py(q) + alza]; });
  for (let i = 0, n = 13; i < n; i++) {
    const q = mezcla(p0 + 0.2, p1 - 0.2, i / (n - 1)), giro = Math.atan2(py(q + 0.1) - py(q - 0.1), 0.2);
    m.bloque(0.44, 0.12, pa + az() * 0.12, TABLAS[i % 3], { x: q, y: py(q) - 0.06, z: pz + (az() - 0.5) * 0.06, rz: giro, r: 0.03 });
  }
  for (const l of [-1, 1]) {
    const zl = pz + l * (pa / 2 - 0.12);
    m.tubo(arco(-0.24).map(([a, b]) => [a, b, zl]), 0.13, VIGA, { n: 7 }).tubo(arco(0.86).map(([a, b]) => [a, b, zl]), 0.075, TABLAS[1], { n: 7 });
    for (let i = 0; i < 5; i++) { const q = mezcla(p0 + 0.25, p1 - 0.25, i / 4), fin = i === 0 || i === 4; m.cil(fin ? 0.13 : 0.075, fin ? 0.14 : 0.08, fin ? 1.3 : 0.95, fin ? PALO : TABLAS[1], { x: q, y: py(q) + 0.4, z: zl, n: 9 }); if (fin) m.esfera(0.15, TOPE, { x: q, y: py(q) + 1.05, z: zl, sy: 0.6, n: 10 }); }
  }
  // El farol: una bola de vidrio en su red.
  const fx = x0 + 2.5, fz = zc - 1.16;
  m.cil(0.07, 0.06, 2.6, VIGA, { x: x0 + 3.1, y: y + 1.5, z: fz, n: 7 }).tubo([[x0 + 3.1, y + 2.7, fz], [x0 + 2.85, y + 2.98, fz], [fx, y + 2.85, fz]], 0.05, VIGA, { n: 6 }).cil(0.26, 0.06, 0.2, VIGA, { x: fx, y: y + 2.75, z: fz, n: 6 });
  v.esfera(0.24, '#fff3d0', { x: fx, y: y + 2.46, z: fz, n: 12 });
  malla(m, fx, y + 2.46, fz, 0.25);
  // Las piedras de la orilla, cada dos metros y medio largos, y la lancha varada al otro lado del muelle.
  const orilla = [];
  playa.reduce((d, p, i) => { const q = playa[(i + 1) % playa.length], van = d + Math.hypot(q[0] - p[0], q[1] - p[1]); if (van > 2.7) orilla.push(p); return van > 2.7 ? 0 : van; }, 0);
  poza(m, orilla.slice(0, 40), altura, cabe);
  m.en({ x: 52.6, y: altura(52.6, 107.2), z: 107.2, ry: -0.3 }, () => varadero(m));
}
/** (860) Las tablas y los pilotes del malecón ya traen su propio desgaste. */
export const PIEL = {};
