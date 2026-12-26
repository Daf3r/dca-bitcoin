// (659) Lejísimos, en la bruma del otro lado del lago, otros castillos: uno entero sobre su loma, dos torres sueltas y un puente roto. Cada uno mide pocos puntos y va del color de su loma,
// un paso más claro, para que se adivine y no compita con el de aquí. De noche, tres ventanas. Van en una sola malla. Toma el lugar de ../confines.js.
import * as T from 'three';
import { rayo } from './encuadre.js';
import { mate } from './materiales.js';
import { Modelo } from './util.js';

const { PI } = Math, MURO = ['#6f978c', '#8fb0a6'], TECHO = ['#5d8296', '#7198a8'], LUZ = '#fff2c0';
/** Una torre de `w` de ancho y `h` de alto, con techo de punta o con almenas. */
function torre(m, x, w, h, techo, z = 0) {
  m.pon(new T.CylinderGeometry(w * 0.5, w * 0.58, h + 14, 7, 1), MURO, { x, y: h / 2 - 7, z }).pon(new T.CylinderGeometry(w * 0.64, w * 0.52, w * 0.36, 7, 1), MURO[1], { x, y: h, z });
  if (techo) m.pon(new T.ConeGeometry(w * 0.72, techo, 7, 1), TECHO, { x, y: h + w * 0.18 + techo / 2, z }); else for (const s of [-1, 0, 1]) m.caja(w * 0.26, w * 0.3, w * 0.3, MURO[1], { x: x + s * w * 0.44, y: h + w * 0.3, z: z + w * 0.4 });
}
const lienzo = (m, a, b, h, z = 0) => { m.caja(b - a, h + 14, 4, MURO, { x: (a + b) / 2, y: h / 2 - 7, z }); for (let x = a + 3; x < b - 2; x += 6) m.caja(3, 3, 4.4, MURO[1], { x, y: h + 1.4, z }); };
/** [en qué columna y a qué altura del cuadro se apoya, a qué distancia, cuánto mide, qué es]. */
const VISTAS = [
  [338, 379, 985, 0.84, (m) => {
    lienzo(m, -46, 44, 14, 6); torre(m, -46, 11, 25, 15, 6); torre(m, 44, 10, 20, 13, 6); torre(m, -8, 15, 50, 24); torre(m, 14, 11, 38, 18); torre(m, -28, 9, 34, 16); torre(m, 29, 8, 28, 0);
    m.caja(24, 32, 12, MURO, { x: 3, y: 16, z: 2 }).pon(new T.ConeGeometry(17, 14, 4, 1).rotateY(PI / 4), TECHO, { x: 3, y: 39, z: 2, sz: 0.5 });
    for (const [x, y, z] of [[-8, 36, 8.6], [-8, 25, 8.8], [14, 28, 7], [3, 20, 8.2], [-3, 21, 8.2], [8.6, 21, 8.2], [-46, 17, 12.4], [44, 13, 11.8], [-28, 25, 5.4], [29, 20, 4.8]]) m.caja(1.7, 2.8, 0.4, LUZ, { x, y, z });
  }],
  [96, 388, 985, 0.8, (m) => { torre(m, 0, 12, 40, 19); torre(m, 13, 8, 22, 0); lienzo(m, 0, 30, 10); m.caja(1.8, 3.2, 0.4, LUZ, { x: 0, y: 28, z: 6.6 }); }],
  [1726, 380, 985, 0.9, (m) => { torre(m, 0, 12, 46, 20); torre(m, -16, 9, 27, 13); lienzo(m, -44, 0, 12); torre(m, -44, 9, 20, 0); m.caja(1.8, 3.2, 0.4, LUZ, { x: 0, y: 32, z: 6.6 }); }],
  // El puente roto: cinco pilares altos y dos arcos que quedan.
  [560, 402, 820, 0.62, (m) => { for (let i = 0; i < 6; i++) m.caja(6, i === 4 ? 26 : 44, 6, MURO, { x: i * 21, y: i === 4 ? 0 : 6 }); for (const i of [0, 1, 2]) m.pon(new T.TorusGeometry(9.6, 2, 4, 10, PI), MURO[1], { x: i * 21 + 10.5, y: 17 }).caja(21, 5, 6, MURO[1], { x: i * 21 + 10.5, y: 29.4 }); }],
];
export function confines() {
  const m = new Modelo('confines');
  for (const [px, py, d, s, hace] of VISTAS) { const q = rayo(px, py, d); m.en({ x: q.x, y: q.y, z: q.z, s }, () => hace(m)); }
  // Las ventanas son lo único tan claro de la malla: por eso saben encenderse.
  const o = new T.Mesh(m.geometria(), mate({}, { seco: true, color: 'float ven = step(.97, diffuseColor.r); diffuseColor.rgb *= mix(vec3(1.), uTinte*vec3(1.05, .85, 1.1), step(.01, uNoche)*(1. - ven));', brillo: 'outgoingLight = mix(outgoingLight, mix(outgoingLight*.8, vec3(2.1, 1.25, .42), uNoche), ven);' }));
  o.frustumCulled = false;
  return [o];
}
