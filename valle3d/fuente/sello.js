// (808) Lo que cierra el recuerdo de una meta, ya que se leyó: en el valle, una medalla de madera que cuelga del rótulo; en el reino, un sello de lacre en la página; en el remendado, un parche cosido en la punta del paño.
// Aquí está lo que comparten: el dibujo de adentro (una bandera si fue un campamento, un cerro si fue una etapa) y el golpe con que se pone.
import * as T from 'three';
import { paso, tope } from './util.js';

const figura = (/** @type {number[][]} */ p) => { const f = new T.Shape(); p.forEach(([x, y], i) => { if (i) f.lineTo(x, y); else f.moveTo(x, y); }); return f; };
/** El dibujo, de medio ancho 1, sobre el punto `o`. @param {any} m el modelo @param {string} clase @param {{ x?: number, y?: number, z?: number, s: number, tono: string, claro: string, fondo?: number }} o */
export function emblema(m, clase, { s, tono, claro, fondo = 0.12, ...o }) {
  m.en({ ...o, s }, (/** @type {any} */ q) => {
    if (clase === 'campamento') q.placa(figura([[-0.30, 0.66], [0.66, 0.30], [-0.30, -0.02]]), fondo, tono).caja(0.12, 1.36, fondo * 1.2, claro, { x: -0.38, y: 0, z: fondo / 2 });
    else q.placa(figura([[-0.78, -0.46], [-0.12, 0.60], [0.16, 0.16], [0.34, 0.34], [0.80, -0.46]]), fondo, tono).placa(figura([[-0.40, 0.15], [-0.12, 0.60], [0.10, 0.25], [-0.04, 0.16], [-0.14, 0.27], [-0.26, 0.10]]), fondo * 1.35, claro);
  });
  return m;
}
/** De 0 a 1 en medio segundo desde que se acabó de leer, y se va antes que lo demás: `golpe()(va, fuera, t)`. */
export function golpe(dura = 0.5) {
  /** @type {number | null} */
  let de = null;
  return (/** @type {number} */ va, /** @type {number} */ fuera, /** @type {number} */ t) => {
    if (va < 0.985) { de = null; return 0; }
    de ??= t;
    return tope((t - de) / dura) * (1 - paso(0, 0.3, fuera));
  };
}
