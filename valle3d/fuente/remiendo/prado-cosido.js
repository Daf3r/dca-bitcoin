// (862) El prado de junto a la calle, acolchado: retazos de fieltro, de pana, de cuadros y de punto, unidos con dos pespuntes. Lo pinta suelo.js (mundo.js: `SUELO`).
import { leeAsiento } from './asiento.js';

/** Lo que cubre la sombra de contacto: [x, z, ancho, fondo]. */
export const PISADO = [-26, 56, 60, 50];
export const PRADO = {
  cabeza: 'uniform sampler2D uAsiento;\n',
  encima: /* glsl */ `
      if (P.x > -26. && P.x < 34. && P.z > 56. && P.z < 106.) {
        float ent = smoothstep(-26., -19., P.x)*smoothstep(34., 27., P.x)*smoothstep(56., 60., P.z)*smoothstep(106., 99., P.z)*(1. - en)*(1. - smoothstep(.15, .5, max(sen, max(are, moj))));
        if (ent > .01) {
          vec2 q = mat2(.88, .47, -.47, .88)*P.xz/4.3; q += (vec2(ruido(P.xz*.13), ruido(P.xz*.13 + 7.)) - .5)*.9; q.x += .5*mod(floor(q.y), 2.); vec2 i = floor(q), f = fract(q), w = min(f, 1. - f)*4.3; float e = min(w.x, w.y), a = azar1(i), b = azar1(i + 9.), fw = fwidth(P.x) + fwidth(P.z), cer = smoothstep(.16, .05, fw), lar = (w.x < w.y ? q.y : q.x)*4.3; vec2 l = f*4.3; vec3 t = prado*mix(vec3(.80,.92,.82), vec3(1.16,1.10,.98), b);
          if (a < .24) t *= 1. + (.17*sin(l.x*24.) - .03)*cer; // pana
          else if (a < .44) { vec2 k = step(.5, fract(l*1.45)); t *= .86 + .13*(k.x + k.y); } // cuadros
          else if (a < .66) { float u = l.x*3.2, v = l.y*4.4 + abs(fract(u) - .5)*1.7; t *= 1. + (.26*smoothstep(.0, .4, fract(v))*smoothstep(1., .6, fract(v)) - .17 - .14*smoothstep(.36, .5, abs(fract(u) - .5)))*cer; } // punto
          else if (a < .78) t = mix(t, t*vec3(1.5,1.32,1.1), smoothstep(.17, .13, length(fract(l*1.2) - .5))); // lunares
          t *= .90 + .18*ruido(P.xz*7.) + .10*(ruido(P.xz*26.) - .5)*cer;
          float an = max(.036, fw*.42), pes = smoothstep(an, an*.45, abs(e - .24))*step(.36, fract(lar*1.75))*min(1., .072/an);
          t *= 1. - .40*smoothstep(.13, .0, e) + .10*smoothstep(.5, .1, abs(e - .46)); t = mix(t, vec3(.93,.86,.66), pes*.88);
          c = mix(c, t, ent); vec2 em = w.x < w.y ? vec2(f.x < .5 ? -1. : 1., 0.) : vec2(0., f.y < .5 ? -1. : 1.); em = em*mat2(.88, .47, -.47, .88); nm = normalize(nm + vec3(em.x, 0., em.y)*smoothstep(.42, .0, e)*.42*ent);
        }
      }
      ${leeAsiento(PISADO, 'vec3(.50,.58,.54)')}`,
};
