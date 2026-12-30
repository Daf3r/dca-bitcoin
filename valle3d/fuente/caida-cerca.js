// (878) La caída de la poza, que es la puerta de la cueva: la cámara se le pega hasta ver metro y medio de agua, y ahí era un manchón. De cerca son hilos finos que se juntan y se
// sueltan, gotas que se adelantan, el agua oscura entre uno y otro, y abajo el hervor de la espuma. Es un trozo para lo que cae en caidas.js y en rio-vivo.js.
import { rellanos } from './terreno.js';

const { poza } = rellanos;
/** Qué tan cerca está la cámara: de 0 (a diecisiete metros o más, y no se calcula nada) a 1. */
const CA = 'smoothstep(17., 8., distance(cameraPosition, vMundo))';
/** @param {string} noche por cuánto se oscurece de noche, si quien lo llama no lo hace después */
export const caeCerca = (noche = 'vec3(1.)') => /* glsl */ `
      if (vT > -.5 && vT < 1.5) {
        float ca = ${CA}, t = uTiempo; vec3 o = vMundo - vec3(${poza.x.toFixed(2)}, ${(poza.y + 0.3).toFixed(2)}, ${poza.z.toFixed(2)});
        if (ca > 0. && vT > .95) {
          float X = vS.x*1.05, Y = vMundo.y, x = X + (ruido(vec2(X*1.6 + 3., Y*.9 + t*.9)) - .5)*.16;
          // De lo grueso a lo fino: los paños, las hebras, los hilos y la gota. Cada uno baja a su paso.
          float pa = ruido(vec2(x*3.1 + 1., Y*.55 + t*1.5)), he = ruido(vec2(x*9.5 + 7., Y*.95 + t*2.6)), hx = x*27. + pa*1.4, hi = ruido(vec2(hx, Y*1.7 + t*3.5)), fi = ruido(vec2(x*71., Y*3.6 + t*4.6));
          float a = pa*.34 + he*.30 + hi*.23 + fi*.13, luz = ruido(vec2(hx + .32, Y*1.7 + t*3.5)) - hi + (ruido(vec2(x*71. + .3, Y*3.6 + t*4.6)) - fi)*.6;
          // Al pie hierve: bolitas de espuma que suben y se deshacen, giradas para que no salgan cuadradas.
          vec2 q = mat2(.80,-.60,.60,.80)*vec2(X*9., Y*8. + t*4.1), q2 = mat2(.6,.8,-.8,.6)*q*2.4 + 4., q3 = mat2(.28,.96,-.96,.28)*q*5.7 + 9.; float b2 = ruido(q2), b3 = ruido(q3), bu = ruido(q)*.40 + b2*.36 + b3*.24, bola = (ruido(q2 + vec2(.42, .30)) - b2)*.8 + (ruido(q3 + vec2(.42, .30)) - b3)*.6;
          float pie = smoothstep(.62, -.05, o.y + (he - .5)*.42)*step(length(o.xz), 4.5), go = smoothstep(.80, .90, ruido(vec2(x*62. + 5., Y*9. + t*13.)))*smoothstep(.45, .75, ruido(vec2(x*8. + 2., Y*2. + t*3.)));
          vec3 h = mix(uRio*vec3(.46,.70,.80), uRio*vec3(.80,.98,1.02), smoothstep(.24, .44, a));
          h = mix(h, uRioBajo, smoothstep(.40, .52, a)*.85);
          float bl = smoothstep(.49, .63, a + smoothstep(.70, 1., s)*.05);
          // Lo blanco también tiene hebras: por un lado les da la luz y por el otro toman el azul.
          h = mix(h, mix(uEspuma, mix(uRioBajo, uEspuma, .45), smoothstep(.62, .30, hi*.55 + fi*.45)), bl*.95)*(1. + luz*mix(.55, .22, bl));
          float um = mix(.86, .30, pie), es = smoothstep(um - .10, um + .07, bu); h = mix(h, mix(uRioBajo*1.02, mix(uEspuma, uRioBajo, clamp(bola*.85 + .10, 0., .42)), smoothstep(um - .03, um + .13, bu)), es*step(.002, pie)); h = mix(h, uEspuma, go*.6*(1. - pie));
          c = mix(c, h*${noche}, ca);
        } else if (ca > 0. && length(o.xz) < 3.4 && abs(o.y) < .25) {
          // La poza, donde le cae: el hervor pegado a la caída y las ondas que se van abriendo.
          float d = length(vec2(max(abs(o.x) - .95, 0.), max(o.z + .78, 0.))); vec2 q = mat2(.8,-.6,.6,.8)*(o.xz*5. - vec2(0., t*1.1)); float n = ruido(q)*.5 + ruido(mat2(.6,.8,-.8,.6)*q*2.2 + t*.7)*.32 + ruido(q*4.9 + 3.)*.18;
          float r = sin(d*13. - t*6.5 + (n - .5)*5.)*smoothstep(2.4, .3, d), hi = ruido(o.xz*vec2(3., 8.) + vec2(t*.5, -t*.8));
          vec3 h = c*(.80 + .34*hi) + uBrillo*smoothstep(.62, .95, r*.5 + hi*.55)*.22; h = mix(h, uRioBajo*${noche}, smoothstep(.1, .9, r)*.30);
          h = mix(h, uEspuma*(.80 + .28*n)*${noche}, smoothstep(.34, .60, n + smoothstep(1.05, .0, d)*.52 - .22));
          c = mix(c, h, ca*smoothstep(3.4, 2.6, length(o.xz)));
        }
      }`;
/** El borde de lo que cae, visto de cerca: se acaba en hilos sueltos y no en un mordisco. `lejos`, cómo se rompe el borde a la distancia. */
export const borde = (lejos, s) => `mix(${lejos}, ${s} + (ruido(vec2(vS.x*24., vMundo.y*1.3 + uTiempo*2.8)) - .5)*.30 + (ruido(vec2(vS.x*5., vMundo.y*.8 + uTiempo*1.9)) - .5)*.16, ${CA})`;
