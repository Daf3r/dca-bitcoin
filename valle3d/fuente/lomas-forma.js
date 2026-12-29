// (874) La forma de las sierras de lejos, la misma para todos los mapas: cada una con su cresta y sus cuchillas, que bajan partiéndose. De qué están hechas lo pone cada quien
// (lomas.js y remiendo/colcha.js).
import * as T from 'three';
import { F, OJO, rayo } from './encuadre.js';
import { U } from './materiales.js';
import { fbm, masLigeroEnElAgua, mezcla, paso, ruido } from './util.js';

/** Una cuchilla: 1 en el filo y 0 en el fondo de la quebrada. */
export const cuchilla = (x, y) => 1 - Math.abs(2 * ruido(x, y) - 1);
const PX0 = -900, PX1 = 2820;

/** Una sierra. `cresta`: su altura en el lienzo; `d` y `fondo`: de dónde a dónde llega; `abre`: cuántas cuchillas; `alza`: qué tanto salen. */
function sierra(junta, { cresta, d, fondo, salto, filas, abre, alza, s, plano }) {
  const { pos, dato, ix, agua } = junta, cols = Math.round((PX1 - PX0) / salto), base = pos.length / 3;
  for (let j = 0; j <= filas; j++) {
    const u = j / filas, baja = 1 - u, dd = d - fondo * baja;
    for (let i = 0; i <= cols; i++) {
      const px = PX0 + i * salto, H = rayo(px, cresta(px), d).y;
      // Las cuchillas bajan ladeadas y se parten en dos, y otra vez en dos, por el camino.
      const q = px * abre + (ruido(px * abre * 0.45 + s, u * 1.7) - 0.5) * 1.3 + baja * (ruido(px * abre * 0.21, s) - 0.5) * 3.2, parte = paso(0.02, 0.5, baja);
      const e = (cuchilla(q, s + u * 0.4) ** 1.25 * mezcla(1.05, 0.56, parte) + cuchilla(q * 2.3 + 4 + baja * 0.5, s + u * 0.9) * (0.12 + 0.36 * parte) + cuchilla(q * 5.1 + 9, s + u * 2.1) * 0.24 * parte) / 1.16;
      const manda = paso(0, 0.2, baja) * (0.45 + 0.55 * paso(1, 0.3, baja)), hombro = (fbm(px * abre * 0.6 + 9, u * 2.2 + s, 2) - 0.5) * 4 * u * baja;
      const y = mezcla(-3, H, u ** 1.28) + ((e - 0.52) * alza * manda + hombro * alza * 0.6) * (H + 3);
      pos.push(((px - 960) / F) * d + (ruido(i * 0.7, j + s) - 0.5) * salto * 0.35, y, OJO.z - dd + (e - 0.5) * fondo * 0.34 * manda);
      dato.push(u, e, plano);
      if (i < cols && j < filas) { const k = base + j * (cols + 1) + i; ix.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1); }
      if (i % 2 + j % 2 === 0 && i < cols && j < filas) { const k = base + j * (cols + 1) + i, a = Math.min(2, cols - i), b = Math.min(2, filas - j) * (cols + 1); agua.push(k, k + a, k + b, k + a, k + a + b, k + b); }
    }
  }
}
export const TINTE = 'diffuseColor.rgb *= mix(vec3(1.), uTinte*vec3(1.05, .85, 1.1), smoothstep(0., .15, uNoche));';
/** Lo de atrás se ve limpio en la cresta y se pierde al pie: menos bruma pareja, y la suya en lo bajo. */
export const aire = (k) => ({ get value() { const capa = Math.min(1, U.uNeblina.value + U.uMar.value); return U.uNieblaD.value * (k + (1 - k) * capa); } });

/** Las sierras de `hileras`, en una sola malla. */
export function cordillera(hileras, material) {
  const junta = { pos: [], dato: [], ix: [], agua: [] };
  // De adelante hacia atrás: lo que tapa la de adelante ya no se calcula.
  for (const h of hileras) sierra(junta, h);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(junta.pos, 3));
  g.setAttribute('loma', new T.Float32BufferAttribute(junta.dato, 3));
  g.setIndex(junta.ix);
  g.computeVertexNormals();
  // En el espejo del lago, uno de cada cuatro triángulos.
  const cuantos = junta.ix.length;
  g.setIndex(junta.ix.concat(junta.agua));
  return masLigeroEnElAgua(new T.Mesh(g, material), [cuantos, junta.agua.length], [0, cuantos]);
}
