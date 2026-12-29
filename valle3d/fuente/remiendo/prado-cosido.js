// (862) El prado de junto a la calle, acolchado: retazos de fieltro, de pana, de cuadros y de punto, unidos con dos pespuntes. Lo pinta suelo.js (mundo.js: `SUELO`).
import { leeAsiento } from './asiento.js';

/** Lo que cubre la sombra de contacto: [x, z, ancho, fondo]. */
export const PISADO = [-26, 56, 60, 50];
export const PRADO = {
  cabeza: 'uniform sampler2D uAsiento;\n',
  encima: /* glsl */ `
      if (P.x > -26. && P.x < 48. && P.z > 52. && P.z < 108.) {
        float ent = smoothstep(-26., -19., P.x)*smoothstep(34., 27., P.x)*smoothstep(56., 60., P.z)*smoothstep(106., 99., P.z)*(1. - en), ri = max(are, moj), hayRio = smoothstep(14., 19., P.x)*smoothstep(48., 43., P.x)*smoothstep(52., 56., P.z)*smoothstep(108., 101., P.z)*(1. - en); vec3 ribera = c; ent *= 1. - smoothstep(.15, .5, sen);
        if (ent > .01) {
          vec2 q = mat2(.88, .47, -.47, .88)*P.xz/4.3; q += (vec2(ruido(P.xz*.13), ruido(P.xz*.13 + 7.)) - .5)*.9; q.x += .5*mod(floor(q.y), 2.); vec2 i = floor(q), f = fract(q), w = min(f, 1. - f)*4.3; float e = min(w.x, w.y), a = azar1(i), b = azar1(i + 9.), fw = fwidth(P.x) + fwidth(P.z), cer = smoothstep(.16, .05, fw), lar = (w.x < w.y ? q.y : q.x)*4.3; vec2 l = f*4.3; vec3 t = prado*mix(vec3(.80,.92,.82), vec3(1.16,1.10,.98), b);
          if (a < .24) t *= 1. + (.17*sin(l.x*24.) - .03)*cer; // pana
          else if (a < .44) { vec2 k = step(.5, fract(l*1.45)); t *= .86 + .13*(k.x + k.y); } // cuadros
          else if (a < .66) { float u = l.x*3.2, v = l.y*4.4 + abs(fract(u) - .5)*1.7; t *= 1. + (.26*smoothstep(.0, .4, fract(v))*smoothstep(1., .6, fract(v)) - .17 - .14*smoothstep(.36, .5, abs(fract(u) - .5)))*cer; } // punto
          else if (a < .78) t = mix(t, t*vec3(1.5,1.32,1.1), smoothstep(.17, .13, length(fract(l*1.2) - .5))); // lunares
          t *= .90 + .18*ruido(P.xz*7.) + .10*(ruido(P.xz*26.) - .5)*cer;
          float lj = smoothstep(.06, .24, fw), an = max(.036, fw*.42), pes = smoothstep(an, an*.45, abs(e - .24))*step(.36, fract(lar*1.75))*min(1., .072/an);
          t *= 1. - mix(.30, .07, lj)*smoothstep(mix(.10, .05, lj), .0, e) + .08*smoothstep(.5, .1, abs(e - .46)); /* de lejos, apenas un pliegue: parecían zanjas */ t = mix(t, vec3(.93,.86,.66), pes*.88);
          c = mix(c, t, ent); vec2 em = w.x < w.y ? vec2(f.x < .5 ? -1. : 1., 0.) : vec2(0., f.y < .5 ? -1. : 1.); em = em*mat2(.88, .47, -.47, .88); nm = normalize(nm + vec3(em.x, 0., em.y)*smoothstep(.42, .0, e)*mix(.32, .10, lj)*ent);
        }
        // La ribera, un paño de yute con su dobladillo: antes la arena se esfumaba en el prado.
        if (hayRio > .01 && ri > .12) { float tj = smoothstep(.16, .05, fwidth(P.x) + fwidth(P.z)), bo = .30 + (ruido(P.xz*.5) - .5)*.10, fr = fwidth(ri) + .004, yu = .5 + .5*sin(P.x*19.)*sin(P.z*19.); vec3 ya = mix(mix(vec3(.62,.50,.31), vec3(.78,.66,.43), ruido(P.xz*.9)), ribera, smoothstep(.62, .95, moj)*.6)*(1. + (yu - .5)*.22*tj), or = vec3(.90,.83,.64)*(.94 + .10*yu*tj);
          float pu = smoothstep(fr + .012, .0, abs(ri - bo - .055))*step(.4, fract((P.z + P.x*.4)*1.3)); or = mix(or, vec3(.50,.36,.18), pu*.75); vec3 rb = mix(or, ya, smoothstep(bo + .11 - fr, bo + .11 + fr, ri)); rb *= 1. - .28*smoothstep(.06, .0, abs(ri - bo - .12)); float den = smoothstep(bo - fr, bo + fr, ri); c = mix(c*(1. - .24*smoothstep(bo - .10, bo, ri)*hayRio), rb, den*hayRio); claro = max(claro, den*hayRio*.8); }
      }
      ${leeAsiento(PISADO, 'vec3(.50,.58,.54)')}`,
};
