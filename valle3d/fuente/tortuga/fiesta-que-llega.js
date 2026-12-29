// (837) Las piezas de una fiesta van en su archivo (fiestas-plaza.js) y se piden cuando hacen falta. Aquí se aparta su sitio: el grupo sale vacío y se llena al llegar.
// Quién lo trae lo dice engalana.js al arrancar (`porAqui`): si se importara aquí, el arranque se haría en otro orden.
import * as T from 'three';

const DE = 'fiestas-plaza', esperan = [];
let via = null;
/** @param {{ hay: (n: string) => any, trae: (n: string) => Promise<any> }} como */
export function porAqui(como) { via = como; for (const f of esperan.splice(0)) conPiezas(f); }
/** Llama a `f(m)` con las piezas, ya o cuando lleguen. Si no llegan, se intenta otra vez al rato. */
export function conPiezas(f, veces = 4) {
  if (!via) { esperan.push(f); return; }
  const m = via.hay(DE);
  if (m) f(m); else via.trae(DE).then(f).catch(() => { if (veces) setTimeout(() => conPiezas(f, veces - 1), 12000); });
}
/** La pieza `cual`, hecha con `con`. */
export function luego(cual, ...con) {
  const G = new T.Group();
  conPiezas((m) => { const o = m[cual](...con); if (o.isObject3D) G.add(o); });
  return G;
}
