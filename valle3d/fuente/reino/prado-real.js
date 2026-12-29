// (874) La pradera del reino, de mil flores: corros de zacate alto, claros tiernos, veredas de oveja que cruzan la cuesta y flores en manchas de un solo color, como las de un tapiz.
// La pinta suelo.js (mundo.js: `SUELO`): solo color, ni un triángulo.
export const MILFLORES = /* glsl */ `
      if (roca < .5 && nieve < .5 && P.z > 4. && P.y < 26.) {
        float en = smoothstep(4., 14., P.z)*(1. - roca)*(1. - smoothstep(.10, .5, max(max(sen, vZona.z), max(are, moj))));
        float a = fbm(P.xz*vec2(.105, .135) + 21.), b = fbm(P.xz*.44 + 4.), bri = briznas(P, hf), al = smoothstep(.485, .555, a + (b - .47)*.55), tierno = smoothstep(.42, .30, a + (b - .47)*.4), cuesta = smoothstep(.030, .12, inc);
        c *= mix(vec3(1.), mix(vec3(.56,.76,.74), vec3(1.02,1.12,.86), smoothstep(.40, .74, bri + (b - .47)*.4)), al*en*.92);
        c *= mix(vec3(1.), vec3(1.24,1.14,.90), tierno*en);
        c *= 1. - .16*en*smoothstep(.035, .0, abs(a + (b - .47)*.55 - .478)); // la orilla de cada mancha hace sombra
        // Las veredas de oveja: escaloncitos a nivel, cortados, con la luz en el filo.
        float ve = P.y*1.05 + (b - .47)*1.5 + (hn - .5)*2., fv = fract(ve), corta = smoothstep(.44, .58, ruido(vec2(P.x*.16 + floor(ve)*3.7, P.z*.05)));
        c *= 1. + en*cuesta*corta*(.15*smoothstep(.62, .80, fv)*smoothstep(1., .92, fv) - .20*smoothstep(.30, .12, fv)*smoothstep(.0, .06, fv));
        // Las flores: cada mancha, de un color; de lejos se apagan para que no titilen y queda su tono.
        float cu = smoothstep(.45, .55, fbm(P.xz*.17 + 60.) + (b - .47)*.35)*en*(1. - al*.75)*smoothstep(26., 18., P.y)*(1. - .7*uSeca); if (cu > .01) {
          vec2 f = P.xz*1.9, id = floor(f), r = azar2(id), q = fract(f) - .5 - (r - .5)*.55; float fw = max(fwidth(f.x), fwidth(f.y)), lejos1 = smoothstep(.05, .20, fw), cl = ruido(P.xz*.055 + 90.) + (r.y - .5)*.12;
          vec3 fl = cl < .40 ? vec3(.96,.93,.84) : cl < .53 ? vec3(.98,.76,.20) : cl < .64 ? vec3(.93,.42,.52) : vec3(.60,.46,.90);
          // De cerca, cinco pétalos y su corazón; de lejos, un punto un poco más grande.
          float d = length(q), rad = mix((.13 + .05*r.x)*(.80 + .28*cos(atan(q.y, q.x)*5. + r.x*30.)), .22, lejos1), w1 = max(fw, .02);
          fl = mix(fl*mix(.72, 1.06, smoothstep(.02, .13, d)), cl < .40 ? vec3(.95,.68,.12) : vec3(1.,.90,.50), (1. - lejos1)*smoothstep(.055, .035, d));
          c = mix(c, vec3(.52,.60,.30), cu*.13); c = mix(c, fl, cu*(1. - smoothstep(.22, .60, fw))*step(.42, r.x)*smoothstep(rad + w1*.5, rad - w1*.5, d));
        } }`;
