// (663) La playa del mundo remendado: arena dorada que se acaba en el cielo. Por detrás, el dobladillo de la tela, con sus puntadas y sus hilachas; las tres argollas que sujetan los
// mundos que faltan; botones donde otros mares dejan conchas; y dos sombrillas de retazos con su farol en la mesa, que de noche los alumbra. Toma el lugar de ../orilla-playa.js.
import * as T from 'three';
import { BOTONES, boton } from './costurero.js';
import { AGUA } from './terreno.js';
import { mezcla, semilla } from './util.js';

const { sin, cos, PI, max, floor } = Math;
export const ARENAS = ['#f0d9a2', '#dfbf82', '#b08d5c', '#4fa9a4'];
/** Dónde va cada argolla: el hilo que llega a ella sale de su isla (otro-mundo.js: AMARRES). */
const ARGOLLAS = [[-88, -57.6], [-70, -63.4], [-49.5, -60.6]];
/** Las sombrillas: [x, z, cuánto se ladean]. La mesa queda a su derecha. La segunda va en la cuesta, lejos de quienes juegan a la pelota: más cerca, le cortaba la gorra al cartero. (876) */
const SOMBRILLAS = [[-78.5, -47.4, 0.12], [-44.2, -44, -0.1]];
/** Los faroles: los dos de las mesas y tres velas en la arena, entre los botones. [x, y, z] de la llama; el alcance está en lumbres.js. */
const LLAMAS = [[-76.6, 1.4, -46.9], [-42.3, 2.43, -43.5], [-70.2, 0.54, -45.6], [-62.6, 0.5, -44.6], [-85.4, 0.37, -48.2]];
export const RESPLANDORES = LLAMAS.map(([x, y, z], i) => [x, y, z, i < 2 ? 3.4 : 2.4]);
/** Un paño de sombrilla: gajo de `a0` a `a1`, con su panza. Se ve por los dos lados. */
function gajo(m, a0, a1, c) {
  const p = [], q = (r, a) => [cos(a) * r, 4.4 - 0.144 * r * r, sin(a) * r];
  for (let j = 0; j < 3; j++) for (const e of [0, 1]) {
    const r0 = (j / 3) * 2.3, r1 = ((j + 1) / 3) * 2.3, b0 = mezcla(a0, a1, e / 2), b1 = mezcla(a0, a1, (e + 1) / 2), [A, B, C, D] = [q(r0, b0), q(r1, b0), q(r1, b1), q(r0, b1)];
    p.push(...A, ...C, ...B, ...A, ...D, ...C, ...A, ...B, ...C, ...A, ...C, ...D);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.computeVertexNormals();
  m.pon(g, c, { de: 'tela' });
}
export function orilla(m, v, { ATRAS, arena, aVia, orillaEn }) {
  const az = semilla(515);
  // El dobladillo: la orilla de atrás es la orilla de la tela, enrollada.
  const H = Array.from({ length: 44 }, (_, i) => { const x = mezcla(-93, -21, i / 43), z = ATRAS(x) + 2.6 + 0.5 * sin(x * 0.5); return [x, max(arena(x, z), AGUA + 0.1) + 0.12, z]; });
  m.tubo(H, (t) => 0.3 + 0.07 * sin(t * 60), '#f6e7c4', { n: 6, tramos: 84 });
  for (let i = 1; i < 43; i += 2) { const [x, y, z] = H[i]; m.tubo([[x - 0.5, y - 0.25, z + 1.3], [x - 0.15, y + 0.42, z + 0.5], [x + 0.15, y + 0.42, z - 0.4], [x + 0.5, y - 0.5, z - 1.3]], 0.17, i % 4 === 1 ? '#c79a5e' : '#b58650', { n: 5, tramos: 6 }); }
  for (let i = 0; i < 42; i++) { const [x, y, z] = H[floor(az() * 43)], l = 1.2 + az() * 2.6, d = (az() - 0.5) * 1.4; m.tubo([[x + d, y, z - 0.2], [x + d * 1.3, y - 0.3, z - l * 0.5], [x + d * 1.7, y - 0.55, z - l]], (t) => 0.09 * (1 - t * 0.7), ['#f6e7c4', '#e6cf9c', '#7ee8b8'][i % 3], { n: 4, tramos: 5 }); }
  // Las argollas: poste de hierro, aro y tres vueltas de cuerda, calzado con piedras.
  for (const [x, z] of ARGOLLAS) {
    const y = arena(x, z);
    m.cil(0.34, 0.5, 2.6, ['#33443f', '#5d6f69'], { x, y: y + 1.1, z, n: 9 }).cil(0.55, 0.55, 0.2, '#e9b95a', { x, y: y + 2.4, z, n: 10 }).pon(new T.TorusGeometry(0.62, 0.13, 7, 18), '#e9b95a', { x, y: y + 3.1, z, rx: 0.2 });
    for (const k of [0, 1, 2]) m.pon(new T.TorusGeometry(0.48, 0.1, 5, 14), '#3fe39a', { x, y: y + 1.2 + k * 0.2, z, rx: PI / 2 });
    for (let k = 0; k < 5; k++) { const a = k * 1.3 + x; m.pon(new T.IcosahedronGeometry(0.42, 0), '#8f8a86', { x: x + cos(a) * 0.8, y: y + 0.1, z: z + sin(a) * 0.8, ry: a }); }
  }
  for (let i = 0; i < 26; i++) {
    const x = mezcla(-90, -44, az()), s = 3 + az() * 9, z = orillaEn(x) - s;
    if (aVia(x, z) >= 2.6) boton(m, 0.22 + az() * 0.22, BOTONES[i % 6], { x, y: arena(x, z) - 0.02, z, rx: (az() - 0.5) * 0.5, rz: (az() - 0.5) * 0.5, ry: az() * 6 });
  }
  for (const [x, z, rz] of SOMBRILLAS) {
    const y = arena(x, z);
    m.en({ x, y, z, rz }, () => { m.cil(0.09, 0.09, 4.4, '#8a5f3a', { y: 2.1, n: 7 }).esfera(0.16, '#e9b95a', { y: 4.55, n: 8 }); for (let k = 0; k < 8; k++) gajo(m, (k / 8) * 2 * PI, ((k + 1) / 8) * 2 * PI, BOTONES[k % 6]); });
    const ym = max(y, arena(x + 1.9, z + 0.5));
    m.cil(0.1, 0.16, 0.7, '#8a5f3a', { x: x + 1.9, y: ym + 0.3, z: z + 0.5, n: 7 });
    boton(m, 0.78, BOTONES[x < -60 ? 1 : 0], { x: x + 1.9, y: ym + 0.66, z: z + 0.5 });
  }
  // Los faroles, chatos y de cuatro patitas: dos en las mesas y tres en la arena.
  for (const [i, [x, y, z]] of LLAMAS.entries()) {
    const h = i < 2 ? 1 : 1.25, b = i < 2 ? y - 0.22 : arena(x, z) + 0.05;
    m.cil(0.17 * h, 0.2 * h, 0.07, '#33443f', { x, y: b, z, n: 8 }).cil(0.05, 0.2 * h, 0.13 * h, '#33443f', { x, y: b + 0.46 * h, z, n: 8 }).pon(new T.TorusGeometry(0.09, 0.02, 4, 10), '#e9b95a', { x, y: b + 0.6 * h, z });
    for (let k = 0; k < 4; k++) m.cil(0.018, 0.018, 0.36 * h, '#33443f', { x: x + cos(k * 1.571 + 0.785) * 0.16 * h, y: b + 0.21 * h, z: z + sin(k * 1.571 + 0.785) * 0.16 * h, n: 4 });
    v.cil(0.115 * h, 0.125 * h, 0.34 * h, '#fff0cc', { x, y: b + 0.21 * h, z, n: 8 });
  }
}
