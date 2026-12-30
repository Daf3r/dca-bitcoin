// (868) Los árboles sembrados al azar, aquí de playa: palmeras donde van los pinos, uvas de playa donde van los redondos y el almendro peinado por el viento (flora-suya.js los apunta en arboles-suyos.js).
import { ARBOLES } from './arboles-suyos.js';
import { hojasMate } from './pueblo.js';

export { bolaDeHojas, copa, follaje, Hojas, pinito } from '../arboleda.js';

export const pino = (n) => ARBOLES.pino(n), redondo = (semi) => ARBOLES.redondo(semi), florido = () => ARBOLES.florido();
/** De noche la luna no da para verdes: las hojas se apagan y tiran al azul de la arena. */
const DE_NOCHE = 'diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(dot(diffuseColor.rgb, vec3(.3, .6, .1))), diffuseColor.rgb, .50)*vec3(.62, .80, 1.0), .85*uNoche);';
/** La penca de la palma: el nervio claro y, a cada lado, sus hojillas, con la sombra que se hacen unas a otras. `fibra` (flora-suya.js) dice por dónde queda cada punto. De lejos se borran solas. */
const PENCA = `if (vFibra.y > .5) {
      float an = vFibra.y - 1., pa = (vFibra.x - an*.30)*15., lejos = fwidth(pa), si = 1. - smoothstep(.22, .75, lejos), hoja = fract(pa), cual = fract(sin(floor(pa)*37.7 + floor(vMundo.x*.7)*5.1)*917.3);
      float lomo = smoothstep(0., .30, hoja)*(1. - smoothstep(.62, 1., hoja)), nervio = 1. - smoothstep(.05, .11 + fwidth(an), an);
      diffuseColor.rgb *= mix(vec3(.60, .72, .74), vec3(1.), smoothstep(.0, .55, an)); diffuseColor.rgb *= mix(1., (.34 + .84*lomo)*(.82 + .36*cual), si*smoothstep(.03, .14, an));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .74, .30), nervio*.6*(1. - smoothstep(.02, .09, fwidth(an))));
      diffuseColor.rgb *= mix(vec3(1.), vec3(1.22, 1.04, .56), smoothstep(.70, 1., an + .3*cual)*.6);
    }
    ${DE_NOCHE}`;
/** En la época seca la palma sigue verde y solo se le tuestan las puntas. A medias, a una se le doraba media copa y a su vecina no (854). */
export function deHojas(seco) {
  const m = hojasMate({ seco: seco || 0.14 });
  if (seco) return m;
  const antes = m.onBeforeCompile, clave = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    antes(s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 fibra; varying vec2 vFibra;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvFibra = fibra;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFibra;').replace('#include <lights_lambert_fragment>', `${PENCA}\n#include <lights_lambert_fragment>`);
  };
  m.customProgramCacheKey = () => `${clave}penca`;
  return m;
}
