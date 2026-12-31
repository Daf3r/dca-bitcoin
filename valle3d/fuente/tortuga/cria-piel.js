// (841) Cómo se pinta la cría: escamas suaves y claras, y un carey de recién nacida. Lo que se mueve y lo que se ve bajo el agua, en piel-de-tortuga.js.
import { ALETAS, BOCA, OJOS } from './cria-forma.js';
import { pielBajoElAgua, pielDe, pose } from './piel-de-tortuga.js';

export { pose };
const E = {
  ALETAS, BOCA, OJOS,
  pinta: {
    escama: '.52',
    piel: `base *= mix(1., .90 + .20*ce.z, hay); base *= 1. + (.12*smoothstep(.45, .05, ce.x) - .10*smoothstep(.3, .03, ce.y))*hay; base = mix(base, mix(base, vec3(.80,.92,1.), .55), junta*hay*.75); base *= .95 + .10*ruido(vSuyo.xy*1.1 + vSuyo.z*.7) + .06*poro;`,
    carey: `float mide = length(vec2(fwidth(di.x), fwidth(di.y))), a1 = ruido(di*2.5 + id*3.7 + k*.16), a2 = mix(ruido(di*5.6 + id*1.9 - k*.4), .5, smoothstep(.08, .22, mide)), a3 = ruido(e*3.4 + id*5.3), he = a1*.72 + a2*.20 + a3*.08, suyo = azar1(vec2(id, 7.)), ray = smoothstep(.49, .62, he)*smoothstep(.12, .40, k + (a3 - .5)*.3), hondo = smoothstep(.60, .74, he)*smoothstep(.42, .92, k + (a3 - .5)*.3);
      vec3 miel = mix(vec3(1.,.80,.46), vec3(.99,.74,.38), suyo); base = miel*(.93 + .14*a3); base = mix(base, vec3(.96,.60,.25), ray*.85); base = mix(base, vec3(.80,.40,.16), hondo*.7);
      base = mix(base, vec3(1.,.90,.66), .6*smoothstep(.40, .06, k)*(ala ? 0. : 1.)); base = mix(base, vec3(.78,.42,.17), .5*smoothstep(.80, .97, k + (a2 - .5)*.06));
      if (ala) { float o1 = pow(pow(abs(e.x)/.9, 4.) + pow(abs(e.y)/.9, 4.), .25); base = mix(mix(vec3(.97,.66,.30), vec3(.90,.50,.19), smoothstep(-.6, .8, e.y) + (a2 - .5)*.5), vec3(1.,.86,.60), smoothstep(.80, 1.02, o1)*.6); k = o1*.5; }
      // Todavía ha crecido poco: dos o tres anillos, y suaves.
      float on = k*3.1 + (ruido(di*2.1 + id*3.1) - .5)*.5, an = fract(on), pa = fwidth(on), su = smoothstep(0., .30, an)*smoothstep(1., .72, an); base *= mix(1., .93 + .09*su, smoothstep(.4, .1, pa)*smoothstep(.14, .4, k));`,
  },
};
export const pielDeCria = (P) => pielDe(E, P);
/** Lo que se ve de ella a través del agua. */
export const bajoElAgua = (P) => pielBajoElAgua(E, P);
