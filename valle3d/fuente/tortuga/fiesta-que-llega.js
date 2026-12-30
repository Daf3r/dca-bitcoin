// (837) Las piezas de una fiesta van en su archivo (fiestas-plaza.js, fiestas-carpa.js) y se piden cuando hacen falta. Aquí se aparta su sitio: el grupo sale vacío y se llena al llegar.
// Quién lo trae lo dice engalana.js al arrancar (`porAqui`): si se importara aquí, el arranque se haría en otro orden.
import * as T from 'three';

const PLAZA = 'fiestas-plaza', esperan = [];
let via = null;
/** @param {{ hay: (n: string) => any, trae: (n: string) => Promise<any> }} como */
export function porAqui(como) { via = como; for (const a of esperan.splice(0)) conPiezas(...a); }
/** Llama a `f(m)` con las piezas de `de`, ya o cuando lleguen. Si no llegan, se intenta otra vez al rato. */
export function conPiezas(f, de = PLAZA, veces = 4) {
  if (!via) { esperan.push([f, de]); return; }
  const m = via.hay(de);
  if (m) f(m); else via.trae(de).then(f).catch(() => { if (veces) setTimeout(() => conPiezas(f, de, veces - 1), 12000); });
}
/** La pieza `cual` del archivo `de`, hecha con `con`. */
export function luegoDe(de, cual, ...con) {
  const G = new T.Group();
  conPiezas((m) => { const o = m[cual](...con); if (o.isObject3D) G.add(o); }, de);
  return G;
}
export const luego = (cual, ...con) => luegoDe(PLAZA, cual, ...con);
