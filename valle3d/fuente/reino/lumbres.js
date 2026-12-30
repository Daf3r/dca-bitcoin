// (659) Los fuegos y faroles fijos del reino: los dos braseros de la puerta grande, que prenden cuando «Tú» llega a ella, y los faroles del prado. Alumbran de verdad lo que
// tienen cerca (el suelo, los muros y a quien esté ahí), sin gastar una lámpara de las veintinueve. Toma el lugar de ../lumbres.js.
import { Vector4 } from 'three';
import { FAROLES } from './campo-plano.js';

/** Los braseros: [x, y, z, alcance]. Donde los pone puertas.js. */
export const BRASEROS = [[-1.93, 15.7, 31.25, 12.5], [6.86, 15.7, 30.85, 13.5]];
/** El fondo de la calle que se ve por la puerta grande (casas.js: cuadraUno). */
const CALLE = [[4.05, 17.6, 14.9, 7.5]];
/** (861) La casa de guardia: la ventana, el farol de su puerta y el vidrio del hastial. */
const GUARDIA = [[-8.4, 14.9, 38.6, 4.6], [-9.7, 15.6, 38.6, 6.4], [-9.7, 18.6, 38.3, 3]];
/** (874) La tarima que flota: dónde está y cuánto va girada (mirador.js: ubica). Sus dos faroles, un poco atrás, y lo que devuelve la tarima por delante: sin eso, quien actúa de noche se veía apagado. */
const TARIMA = [[-5.41, 3.12, -2.89, 9.5, 1.3], [5.41, 3.12, -2.89, 9.5, 1.3], [0, 2.4, 5.2, 7.5, 1]];
export const PROPIOS = { uAsiento: { value: null }, uTarima: { value: new Vector4(0, -99, 0, 0) } }; // la sombra de contacto del rincón (asiento.js)
const L = [...BRASEROS, ...CALLE, ...GUARDIA, ...FAROLES], n = (v) => v.toFixed(2);
/** Lo que necesita declarado. */
export const DECLARA = 'uniform vec4 uTarima;';
export const LUMBRES = /* glsl */ `
  if (vMundo.z > 9. && vMundo.z < 90. && vMundo.x > -17. && vMundo.x < 32.) {
    const vec4 F[${L.length}] = vec4[${L.length}](${L.map((q) => `vec4(${q.map(n).join(',')})`).join(', ')});
    for (int k = 0; k < ${L.length}; k++) {
      vec3 l = F[k].xyz - vMundo; float d = length(l);
      if (d < F[k].w) { float a = 1. - d/F[k].w; suma += vec3(1., .56, .22)*a*a*(.35 + .65*max(dot(nl, l/d), 0.))*(k < ${BRASEROS.length} ? min(uLamp[8].w/9., 1.)*(2.3 + .10*sin(uTiempo*5.3 + float(k)*2.) + .06*sin(uTiempo*11.7)) : 1.5); }
    }
  }
  vec3 qT = vMundo - uTarima.xyz;
  if (dot(qT, qT) < 90.) {
    const vec4 Q[3] = vec4[3](${TARIMA.map((q) => `vec4(${q.slice(0, 4).map(n).join(',')})`).join(', ')}); const vec3 FQ = vec3(${TARIMA.map((q) => n(q[4])).join(',')});
    float cT = cos(uTarima.w), sT = sin(uTarima.w); mat3 mT = mat3(cT, 0., sT, 0., 1., 0., -sT, 0., cT); qT = mT*qT; vec3 nT = mT*nl;
    for (int k = 0; k < 3; k++) { vec3 l = Q[k].xyz - qT; float d = length(l), a = max(1. - d/Q[k].w, 0.); suma += vec3(1., .56, .22)*a*(.35 + .65*max(dot(nT, l/max(d, .01)), 0.))*FQ[k]*smoothstep(-.4, .4, qT.y); }
  }`;
