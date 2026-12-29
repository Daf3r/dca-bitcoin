// (659) Los fuegos y faroles fijos del reino: los dos braseros de la puerta grande, que prenden cuando «Tú» llega a ella, y los faroles del prado. Alumbran de verdad lo que
// tienen cerca (el suelo, los muros y a quien esté ahí), sin gastar una lámpara de las veintinueve. Toma el lugar de ../lumbres.js.
import { FAROLES } from './campo-plano.js';

/** Los braseros: [x, y, z, alcance]. Donde los pone puertas.js. */
export const BRASEROS = [[-1.93, 15.7, 31.25, 12.5], [6.86, 15.7, 30.85, 13.5]];
/** El fondo de la calle que se ve por la puerta grande (casas.js: cuadraUno). */
const CALLE = [[4.05, 17.6, 14.9, 7.5]];
/** (861) La casa de guardia: la ventana, el farol de su puerta y el vidrio del hastial. */
const GUARDIA = [[-8.4, 14.9, 38.6, 4.6], [-9.7, 15.6, 38.6, 6.4], [-9.7, 18.6, 38.3, 3]];
export const PROPIOS = { uAsiento: { value: null } }; // la sombra de contacto del rincón (asiento.js)
const L = [...BRASEROS, ...CALLE, ...GUARDIA, ...FAROLES], n = (v) => v.toFixed(2);
export const LUMBRES = /* glsl */ `
  if (vMundo.z > 9. && vMundo.z < 90. && vMundo.x > -17. && vMundo.x < 32.) {
    const vec4 F[${L.length}] = vec4[${L.length}](${L.map((q) => `vec4(${q.map(n).join(',')})`).join(', ')});
    for (int k = 0; k < ${L.length}; k++) {
      vec3 l = F[k].xyz - vMundo; float d = length(l);
      if (d < F[k].w) { float a = 1. - d/F[k].w; suma += vec3(1., .56, .22)*a*a*(.35 + .65*max(dot(nl, l/d), 0.))*(k < ${BRASEROS.length} ? min(uLamp[8].w/9., 1.)*(2.3 + .10*sin(uTiempo*5.3 + float(k)*2.) + .06*sin(uTiempo*11.7)) : 1.5); }
    }
  }`;
