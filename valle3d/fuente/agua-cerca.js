// (878) El agua de cerca. A menos de cien metros el lago era un azul parejo entre sus rayitas claras. Aquí van el rizo menudo, con su lomo que toma cielo y su seno
// que deja ver lo hondo; el fondo de arena con la luz que se le mueve encima, donde hay poca agua; y los destellos. Es un trozo para agua.js y lo llevan los tres mapas.
// Más allá no se calcula nada: el horizonte queda como estaba.
export const DE_CERCA = /* glsl */ `
          float cerca = smoothstep(120., 34., d);
          if (cerca > 0.) {
            vec2 p = P.xz + o*.5; float fi = smoothstep(60., 18., d);
            float f1 = ruido(p*vec2(.78, 2.3) + vec2(t*.34, -t*.46)), f2 = ruido(mat2(.96,-.28,.28,.96)*p*vec2(2.1, 5.2) + vec2(-t*.52, t*.40) + 5.), f3 = fi > 0. ? ruido(mat2(.94,.34,-.34,.94)*p*vec2(5.6, 12.) + vec2(t*.9, -t*.7)) : .5;
            float on = f1*.44 + f2*.34 + mix(.5, f3, fi)*.22, lomo = smoothstep(.53, .68, on), seno = smoothstep(.47, .30, on), sol = 1. - .7*uNoche;
            // El lomo toma el cielo y el seno deja ver lo hondo.
            c = mix(c, mix(c*1.22, ref, .42)*vec3(1.02,1.05,1.04), lomo*.62*cerca); c *= 1. - .30*seno*cerca;
            // Con poca agua, la arena del fondo: sus ondas y la red de luz que le baja del sol.
            float poca = smoothstep(2.3, .25, hondo)*step(0., hondo)*smoothstep(.05, .30, -v.y);
            if (poca*fi > 0.) { vec2 s = P.xz + v.xz*hondo*.7 + o*.12; float re = 1. - abs(ruido(s*1.5 + vec2(t*.22, t*.16)) - ruido(s*1.7 + vec2(-t*.19, t*.13) + 9.))*3.2; vec3 are = mix(uAguaBaja*1.12, vec3(.70,.60,.40), .34)*(.80 + .30*ruido(vec2(s.x*.8 + s.y*.5, s.y*3.6))); are += vec3(1.,.96,.78)*pow(max(re, 0.), 5.)*.30*sol; c = mix(c, are*mix(1., .30, uNoche), poca*fi*.55*(1. - lomo*.5)); }
            // Los destellos: donde el rizo queda de cara a la luz, y nunca dos seguidos.
            c += uBrillo*smoothstep(.66, .74, on)*smoothstep(.58, .82, ruido(p*vec2(1.3, 3.1) - vec2(t*.8, 0.) + 21.))*mix(.34, .16, uNoche)*cerca;
          }`;
