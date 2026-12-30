// (876) La cuesta de atrás, la que se ve desde la cola del tren: era una loma lisa de un solo verde. Ahora tiene zacate alto y claros, veredas de vaca a nivel,
// matas con su sombra y su lado de sol, y piedras que asoman. Lo pinta suelo.js, solo de ese lado (z < 12): color y nada más, ni un triángulo.
// Va después de lo que define `GUIJAS` (guijas.js).
export const OESTE = /* glsl */ `
      if (roca < .5 && nieve < .5 && P.z < 12. && P.y > 1. && P.y < 30.) {
        float en = smoothstep(12., 2., P.z)*smoothstep(1., 2.6, P.y)*(1. - roca)*(1. - smoothstep(.10, .5, max(max(sen, vZona.z), max(are, moj))));
        if (en > .01) {
          // De frente a la cuesta: con el fondo y la altura juntos, nada sale estirado.
          vec2 q = vec2(P.x*.8 + P.z*.6, P.z*.8 - P.x*.6 - P.y*1.1); float a = fbm(q*vec2(.115, .150) + 21.), b = fbm(q*.47 + 4.), bri = ruido(vec2(q.x*7.1, q.y*3.1 + b*3.))*.6 + ruido(vec2(q.x*4.3 + 7., q.y*2.2))*.4;
          float al = smoothstep(.485, .555, a + (b - .47)*.55), tierno = smoothstep(.42, .30, a + (b - .47)*.4), cuesta = smoothstep(.030, .12, inc);
          c *= mix(vec3(1.), mix(vec3(.52,.70,.62), vec3(1.10,1.14,.84), smoothstep(.36, .72, bri + (b - .47)*.4)), (.45 + .5*al)*en);
          c *= mix(vec3(1.), vec3(1.20,1.10,.86), tierno*en); c *= 1. - .20*en*smoothstep(.040, .0, abs(a + (b - .47)*.55 - .478));
          // Las veredas: escalones a nivel, cortados, con la tierra a la vista y la luz en el filo.
          float ve = P.y*.92 + (b - .47)*1.7 + (hn - .5)*2.2, fv = fract(ve), corta = smoothstep(.46, .58, ruido(q*vec2(.13, .05) + floor(ve)*3.7))*cuesta*en;
          c = mix(c, vec3(.36,.29,.165)*(.8 + .4*bri), corta*.55*smoothstep(.10, .16, fv)*smoothstep(.34, .26, fv)); c *= 1. + corta*(.16*smoothstep(.62, .80, fv)*smoothstep(1., .92, fv) - .22*smoothstep(.12, .05, fv));
          // Las matas en corros, y alguna piedra suelta.
          vec2 pm = q*.62 + 3.; vec4 ma = guijas(pm); float corro = smoothstep(.47, .60, fbm(q*.13 + 8.)), hay = step(1. - .62*corro, ma.x)*en, mata = hay*smoothstep(-.02, .06, ma.z + (ruido(pm*4.3) - .5)*.30 + (ruido(pm*10.) - .5)*.14);
          vec3 ver = mix(vec3(.040,.135,.070), vec3(.185,.365,.115), clamp(.5 + .45*ma.w + (ruido(pm*7.) - .5)*.8, 0., 1.))*(.82 + .36*ma.y); if (uSeca > .004) ver = secado(ver, .5, .4);
          c = mix(c*(1. - .34*hay*smoothstep(-.20, .0, ma.z)*(1. - mata)), ver, mata*.95);
          vec4 pi = guijas(vec2(P.x*.72 + P.z*.45 + P.y*.2, P.z*.75 - P.x*.45 - P.y*1.9)*.62 + 40.); float hp = step(.955, pi.x)*(1. - mata)*en; c = mix(c*(1. - .3*hp*smoothstep(-.12, .0, pi.z)), mix(vec3(.20,.24,.25), vec3(.52,.54,.50), clamp(.5 + .5*pi.w, 0., 1.))*(.85 + .3*hf), hp*smoothstep(.0, .05, pi.z));
        }
      }`;
