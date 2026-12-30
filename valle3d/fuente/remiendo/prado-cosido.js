// (862, 875) El prado, de la loma de la escuela al primer plano: una colcha de parches desiguales, de fieltro, de pana, de cuadros, de punto y de florecitas. Lo pinta suelo.js (mundo.js: `SUELO`).
import { leeAsiento } from './asiento.js';

/** Lo que cubre la sombra de contacto: [x, z, ancho, fondo]. */
export const PISADO = [-26, 56, 60, 50];
export const PRADO = {
  cabeza: 'uniform sampler2D uAsiento;\n',
  encima: /* glsl */ `
      float loma = smoothstep(14., 6., P.z)*smoothstep(1.2, 2.6, P.y)*(1. - en); // (876) la cuesta de atrás, que desde el tren era terciopelo liso
      if (loma > .01 || (P.x > -96. && P.x < 62. && P.z > 52. && P.z < 174.)) {
        float ent = max(smoothstep(-26., -19., P.x)*smoothstep(62., 50., P.x)*smoothstep(56., 60., P.z)*smoothstep(116., 110., P.z), smoothstep(106., 112., P.z)*smoothstep(174., 160., P.z)*smoothstep(-96., -84., P.x)*smoothstep(60., 50., P.x))*(1. - en), ri = max(are, moj), hayRio = smoothstep(14., 19., P.x)*smoothstep(48., 43., P.x)*smoothstep(52., 56., P.z)*smoothstep(108., 101., P.z)*(1. - en); vec3 ribera = c; ent = max(ent, loma); ent *= 1. - smoothstep(.12, .42, max(sen, ri));
        if (ent > .01) {
          vec2 b = P.xz/5.4 + (vec2(ruido(P.xz*.16), ruido(P.xz*.16 + 7.)) - .5)*.5, ib = floor(b), c1 = vec2(0.), c2 = c1; float d1 = 9., d2 = 9.;
          for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = ib + vec2(x, y), r = azar2(g + 40.), k = g + .5 + (r - .5)*.82; float d = dot(k - b, k - b) - .42*fract(r.x*37.); if (d < d1) { d2 = d1; c2 = c1; d1 = d; c1 = k; } else if (d < d2) { d2 = d; c2 = k; } }
          vec2 em = normalize(c2 - c1), l = (b - c1)*5.4; float e = (d2 - d1)/(2.*distance(c1, c2))*5.4, a = azar1(floor(c1*9.)), az = azar1(floor(c1*9.) + 5.), fw = fwidth(P.x) + fwidth(P.z), cer = smoothstep(.30, .09, fw), lar = dot(b, vec2(-em.y, em.x))*5.4; float gi = az*6.28; l = vec2(l.x*cos(gi) + l.y*sin(gi), l.y*cos(gi) - l.x*sin(gi));
          // Cada parche, de lo que se siembra en un mundo: casi todos verdes, y unos pocos de trigo, de espliego, de musgo frío o de tierra colorada.
          float lu = dot(prado, vec3(.35, .55, .1)); vec3 t = prado*mix(vec3(.66,.84,.80), vec3(1.34,1.22,.92), az);
          vec2 pa = mod(floor(c1), 2.); bool esp = pa.x + pa.y < .5 && a > .30 && a < .52; // el espliego, bordado y nunca dos juntos: liso y gris parecía losa
          if (a > .74 && (a < .81 || a > .87)) t = mix(t, lu*(a < .81 ? vec3(2.05,1.52,.46) : a < .94 ? vec3(.44,1.12,1.10) : vec3(1.85,.92,.62)), .62);
          if (esp) t = mix(t, lu*mix(vec3(1.42,.90,2.35), vec3(1.15,.95,1.38), smoothstep(.12, .7, uNoche)), .86); // de noche se apaga con el resto: el azul de esa luz lo ponía violeta vivo
          float te = esp ? .7 : fract(a*7.31);
          if (te < .24) t *= 1. + (.24*sin(l.x*12.) - .02)*cer; // pana
          else if (te < .42) { vec2 k = step(.5, fract(l*.95)); t *= .80 + .19*(k.x + k.y); } // cuadros
          else if (te < .66) { float u = l.x*2.1, v = l.y*2.7 + abs(fract(u) - .5)*1.7; t *= 1. + (.32*smoothstep(.0, .4, fract(v))*smoothstep(1., .6, fract(v)) - .17 - .16*smoothstep(.34, .5, abs(fract(u) - .5)))*cer; } // punto
          else if (te < .82) { vec2 k = l*.82, g = fract(k + vec2(.5*mod(floor(k.y), 2.), 0.)) - .5; float r = length(g), h = atan(g.y, g.x); t = mix(t, t*vec3(.35) + vec3(.62,.56,.40), smoothstep(.02, -.02, r - .17 - .055*cos(h*5.))); t = mix(t, vec3(.80,.42,.10), smoothstep(.075, .05, r)); } // florecitas bordadas
          t *= mix(vec3(1.), vec3(1.30,1.62,1.12), smoothstep(.62, .95, 4.*uNoche*(1. - uNoche))); // al atardecer guarda su verde, como el prado (mundo.js: SUELO)
          t *= .86 + .20*ruido(P.xz*5.) + .14*(ruido(P.xz*21.) - .5)*cer;
          float an = max(.045, fw*.40), pes = smoothstep(an, an*.45, abs(e - .30))*step(.40, fract(lar*1.45))*min(1., .11/an);
          t *= (1. - mix(.17, .42, cer)*smoothstep(max(.13, fw*.7), .0, e))*(1. + .12*smoothstep(.2, 1.1, e)); t = mix(t, vec3(.90,.84,.62), pes*mix(.34, .80, cer));
          c = mix(c, t, ent); nm = normalize(nm + vec3(em.x, 0., em.y)*(mix(.22, .42, cer)*smoothstep(.62, .04, e) + .10*smoothstep(1.8, .5, e))*ent); // va acolchado
        }
        // La ribera, un paño de yute con su dobladillo: antes la arena se esfumaba en el prado.
        if (hayRio > .01 && ri > .12) { float tj = smoothstep(.16, .05, fwidth(P.x) + fwidth(P.z)), bo = .30 + (ruido(P.xz*.5) - .5)*.10, fr = fwidth(ri) + .004, yu = .5 + .5*sin(P.x*19.)*sin(P.z*19.); vec3 ya = mix(mix(vec3(.62,.50,.31), vec3(.78,.66,.43), ruido(P.xz*.9)), ribera, smoothstep(.62, .95, moj)*.6)*(1. + (yu - .5)*.22*tj), or = vec3(.90,.83,.64)*(.94 + .10*yu*tj);
          float pu = smoothstep(fr + .012, .0, abs(ri - bo - .055))*step(.4, fract((P.z + P.x*.4)*1.3)); or = mix(or, vec3(.50,.36,.18), pu*.75); vec3 rb = mix(or, ya, smoothstep(bo + .11 - fr, bo + .11 + fr, ri)); rb *= 1. - .28*smoothstep(.06, .0, abs(ri - bo - .12)); float den = smoothstep(bo - fr, bo + fr, ri); c = mix(c*(1. - .24*smoothstep(bo - .10, bo, ri)*hayRio), rb, den*hayRio); claro = max(claro, den*hayRio*.8); }
      }
      ${leeAsiento(PISADO, 'vec3(.50,.58,.54)')}`,
};
