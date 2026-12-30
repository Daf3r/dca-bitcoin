// (861) El suelo de la puerta grande y de la primera subida: el patio de guijarros, la tierra pisada junto a las gradas y el prado con su trébol. Lo pinta suelo.js (mundo.js: `SUELO`).
import { leeAsiento } from './asiento.js';
import { GUIJAS } from './guijas.js';
import { OESTE } from './ladera-oeste.js';
import { MILFLORES } from './prado-real.js';

/** Lo que cubre la sombra de contacto: [x, z, ancho, fondo]. */
export const PISADO = [-26, 24, 44, 40];
export const PATIO = {
  cabeza: `uniform sampler2D uAsiento;\n${GUIJAS}`,
  encima: /* glsl */ `${MILFLORES}${OESTE}
      if (P.x > -26. && P.x < 18. && P.z > 24. && P.z < 64.) {
        float ent = smoothstep(-26., -22., P.x)*smoothstep(18., 14., P.x)*smoothstep(24., 27., P.z)*smoothstep(64., 58., P.z), br = briznas(P, hf);
        // El prado: briznas, manchas de trébol y algo de tierra.
        vec3 pa = prado*mix(.86, 1.12, smoothstep(.30, .70, br)); float tr = smoothstep(.50, .62, fbm(P.xz*.42 + 9.)); // cada cosa se calcula solo donde se ve
        if (tr > .01) { vec4 t = guijas(P.xz*4.2 + 1.); pa = mix(pa, mix(vec3(.10,.24,.07), vec3(.24,.44,.13), t.y)*(.8 + .4*t.w), tr*.62*smoothstep(.0, .07, t.z)); }
        vec3 sue = pa;
        // El patio, delante de la puerta y de la casa: guijarros gastados con tierra y musgo entre medio.
        vec2 e = P.xz - vec2(2., 32.4); float d = length(e*vec2(.62, 1.)), pt = smoothstep(5.8, 3.2, d + (hn - .5)*3.2 + (hf - .5)*1.2); pt = max(pt, smoothstep(5.4, 3.6, length((P.xz - vec2(-9.6, 38.2))*vec2(.72, 1.5)) + (hn - .5)*2.2)*.8);
        pt = max(pt, .75*smoothstep(.25, .9, sen + (hf - .5)*.5));
        if (pt > .005) {
        vec4 g = guijas(P.xz*1.75), h = guijas(P.xz*4.6 + 5.); vec3 ti = mix(vec3(.36,.29,.18), vec3(.55,.45,.29), fbm(P.xz*1.3))*(.9 + .2*br); ti = mix(ti, pa*.8, smoothstep(.52, .66, fbm(P.xz*1.1 + 3.)));
        ti = mix(ti, mix(vec3(.46,.42,.33), vec3(.74,.67,.52), h.y)*(.88 + .3*h.w), smoothstep(.0, .06, h.z)*step(.35, h.x));
        vec3 gu = mix(vec3(.44,.41,.35), vec3(.80,.73,.58), g.y)*(.78 + .44*g.w); gu = mix(gu, vec3(.22,.33,.12), smoothstep(.50, .66, fbm(P.xz*.8 + 6.))*.5*smoothstep(.2, -.6, g.w));
        float cub = smoothstep(.30, .62, pt + (g.x - .5)*.5);
        ti = mix(ti*mix(1., .60, cub*smoothstep(-.12, .0, g.z)), gu, cub*smoothstep(.0, .045, g.z));
        sue = mix(pa, ti, smoothstep(.12, .34, pt + (br - .5)*.22)); }
        c = mix(c, sue, ent*(1. - roca));
      }
      ${leeAsiento(PISADO, 'vec3(.60,.56,.50)')}`,
};
