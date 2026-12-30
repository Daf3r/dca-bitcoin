// (874) La franja de más adelante, la que queda delante del letrero de la tele: zacate corto y florecitas al ras, a todo lo ancho. Miden menos de medio metro para no tapar el
// letrero ni la tarjeta de abajo, y por eso son lo único del jardín que no se guarda cuando el letrero sale (bancales.js: `guardado`).
import * as T from 'three';
import { semilla } from './util.js';

/** Lo que se suma a la raíz de una planta que no se guarda. */
export const SE_QUEDA = 100;
const VERDES = [['#2f7a3c', '#a5cf57'], ['#286b3a', '#8fc255'], ['#3a8440', '#c3d768']];

/** Una hoja de zacate, de tres caras, vencida hacia adelante. */
function brizna() {
  const g = new T.BufferGeometry(), P = [];
  for (let i = 0; i < 3; i++) P.push(0.066 * Math.sin(i * 2.094), 0, 0.066 * Math.cos(i * 2.094));
  g.setAttribute('position', new T.Float32BufferAttribute([...P, 0, 1, 0.16], 3)); g.setIndex([0, 1, 3, 1, 2, 3, 2, 0, 3]);
  g.computeVertexNormals();
  return g;
}
/** Una florecita de cinco pétalos, abierta hacia arriba. */
function corola() {
  const P = [], I = [];
  P.push(0, 0, 0);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * Math.PI, r = i % 2 ? 0.42 : 1; P.push(Math.sin(a) * r, i % 2 ? 0.03 : 0.26, Math.cos(a) * r); I.push(0, 1 + i, 1 + ((i + 1) % 10)); }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const q = g.toNonIndexed(); q.computeVertexNormals();
  return q;
}
/**
 * Lo primero es lo que da bancales.js: los pasos del jardín (`libre`) siguen libres, y `marca` pone la sombra del pie. `sirve(x, z)`: si ahí puede nacer (fuera de un sendero o de un arriate); `flores`: los colores de las florecitas.
 */
export function pastoBajo({ m, piso, libre, marca }, { sirve = () => true, flores, n = 1150, desde = 128, hasta = 141, verdes = VERDES }) {
  const az = semilla(875), hoja = brizna(), flor = corola();
  for (let i = 0; i < n; i++) {
    // Por manchas: sembrado parejo parecía una alfombra de plástico.
    const x = -52 + 106 * az(), z = desde + (hasta - desde) * az(), mancha = Math.sin(x * 0.61 + z * 0.4) + Math.sin(x * 0.23 - z * 0.9 + 2), a = az(), k = az(), g = az();
    if (mancha < -0.55 || !libre(x, z) || !sirve(x, z)) continue;
    marca(x, z, 0.5, 0.3);
    const y = piso(x, z), s = 0.34 + 0.2 * a + 0.07 * mancha;
    m.hueso = SE_QUEDA + 10 + y;
    m.en({ x, y: y - 0.03, z, ry: g * 6.28 }, () => {
      for (let j = 0; j < 5; j++) m.pon(hoja, verdes[(i + j) % 3], { ry: j * 1.257 + k, rx: 0.1 + 0.15 * (j % 3), sx: 1.15, sz: 1.15, sy: s * (0.74 + 0.13 * ((j * 2) % 5)) });
      if (k > 0.72) for (const l of k > 0.86 ? [-1, 1] : [1]) {
        const h = s * (0.62 + 0.2 * l * a), c = flores[(i * 7 + (l > 0 ? 0 : 3)) % flores.length];
        m.pon(hoja, verdes[0], { x: 0.13 * l, z: 0.12, sx: 0.5, sz: 0.5, sy: h });
        m.pon(flor, c, { x: 0.13 * l, y: h, z: 0.12 + 0.16 * h, s: 0.15 + 0.045 * a, rx: 0.62 });
      }
    });
    m.hueso = 0;
  }
}
