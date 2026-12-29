// (873) El lago del valle: claro y verdoso en la orilla, hondo adentro; con franjas en calma, donde se tienden las montañas, y franjas rizadas por la brisa; una
// línea de espuma al pie de las peñas y las escamas del lado del sol. Son trozos para agua.js (`MAR`), con lo de la laguna (laguna-viva.js) al final.
import { LUNA_APAGADA } from './luna-apagada.js';
import { MAR_VIVO } from './laguna-viva.js';
import { OJO } from './encuadre.js';

/** Hasta dónde llega el lago por el otro lado: ahí empieza la tierra de lomas.js. */
const ENFRENTE = (OJO.z - 634).toFixed(1);
export const MAR_LAGO = {
  ...MAR_VIVO,
  luna: LUNA_APAGADA,
  fondo: /* glsl */ `
          if (P.z < 60.) {
            // Qué tan lejos queda de tierra: de este lado lo dice el fondo; del otro, la distancia.
            float alla = P.z - ${ENFRENTE}, honda = min(smoothstep(.2, 5.2, hondo + (ruido(P.xz*.11) - .5)*1.6), smoothstep(4., 96., alla + (ruido(P.xz*.03) - .5)*26.));
            float calma = smoothstep(.40, .62, fbm(vec2(P.x*.0065 + P.z*.002 + 3., P.z*.022 - t*.004)));
            vec2 u1 = vUv.xy/vUv.w + o*vec2(.006, .013)*mix(1.25, .30, calma); vec3 esp = texture2D(tDiffuse, clamp(u1, .002, .998)).rgb;
            vec3 agua = mix(mix(uAguaBaja, uAgua, .30)*vec3(.86,1.08,.92), uAgua*mix(vec3(.70,.84,.88), vec3(.80,.84,.90), uNoche), honda);
            // Donde la brisa riza, el agua se ve honda; en la calma manda el reflejo.
            float ras = pow(1. - max(-v.y, 0.), 5.);
            c = mix(agua*(.90 + .20*ruido(vec2(P.x*.05, P.z*.35 - t*.1))), esp, clamp(.05 + .60*ras*mix(.58, 1., calma)*mix(.60, 1., honda), 0., .66));
          }`,
  // El camino del sol y de la luna: angosto al fondo, se abre al acercarse, con escamas finas en vez de manchas.
  camino: /* glsl */ `
          float fino = ruido(vec2(P.x*mix(1.5,.24,lejos) + t*.2, P.z*mix(5.,1.15,lejos) - t*1.2))*.5 + ch*.55, abre = mix(.9955, .9983, lejos);
          c += uBrillo*(smoothstep(abre, 1., az)*.80 + smoothstep(.982, 1., az)*.14)*(.35 + .65*uNoche + .3*smoothstep(.16, .2, uNoche)*(1. - uNoche))*smoothstep(mix(.62, .50, smoothstep(abre, 1., az)), .80, fino);`,
  espuma: /* glsl */ `
          if (P.z < 60.) {
            // Al pie de la tierra de enfrente, una línea clara que respira.
            float al = P.z - ${ENFRENTE} - 3. + (ruido(vec2(P.x*.16, t*.10)) - .5)*7.; c = mix(c, uNiebla, .55*smoothstep(3.2, .0, abs(al)));
            // Las escamas: del lado del sol o de la luna, más juntas cuanto más cerca de su camino.
            float lado = smoothstep(.80, .995, az), es = ruido(vec2(P.x*mix(1.1,.16,lejos) + t*.25, P.z*mix(4.6,.85,lejos) - t*1.1));
            c += uBrillo*smoothstep(mix(.95, .80, lado), .99, es)*(.08 + .26*lado*lado)*mix(.62, .80, uNoche);
          }
          ${MAR_VIVO.espuma}`,
};
