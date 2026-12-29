// (834) La orilla de la tortuga es una playa: arena seca arriba, apisonada junto al sendero y mojada donde llega la ola; mangle en el agua, uva de playa, riñonina, piedra de coral y conchas. Toma el lugar
// de ../orilla-suelo.js.
import * as T from 'three';
import { GRUESO } from '../plantas.js';
import { paso, ruido } from './util.js';
import { PLAYA } from './orilla-lugares.js';

const { abs, sin } = Math, tonos = (...l) => l.map((c) => new T.Color(c));
Object.assign(GRUESO, { mangle: 1.0, uvaDePlaya: 0.7, coral: 0.36, rinonina: 0.62 });
export const REG = {
  lago: {
    alto: 0, V: tonos('#dfb47c', '#e9c38e', '#f3d9ad', '#d1a26a'), tierra: tonos('#d3a268', '#b8854f'), roca: tonos('#dcc4a4', '#b89c80'),
    siembra: [['mangle', 3, -9.4, -5.8, 0.82, 1.12, 'esquina'], ['mangle', 1, -10.2, -8.6, 0.7, 0.95, 'agua'], ['pino', 1, -4.6, -1.5, 1.0, 1.35, 'borde'], ['uvaDePlaya', 3, -4.4, 4.5, 0.95, 1.35, 'borde'], ['uvaDePlaya', 3, 11, 26, 0.8, 1.15],
      ['raicillas', 9, -7.4, -5.2, 0.8, 1.25, 'esquina'], ['rinonina', 3, -3.5, 5, 0.85, 1.1, 'borde'], ['rinonina', 7, 10, 25, 0.9, 1.3], ['coral', 5, -6.8, 24, 0.28, 0.6],
      ['concha', 16, -5.4, 5, 0.8, 1.3], ['concha', 24, 10, 26, 0.9, 1.6], ['palito', 5, -5, 5, 0.7, 1.3], ['palito', 6, 10, 26, 0.8, 1.5]],
  },
};
/** Baja más despacio hasta el agua que en el valle: así se ve la orilla mojada desde el sendero. */
export const LOMO = [[-14, -2.6], [-10, -1.5], [-7.4, -0.44], [-6.2, -0.1], [-4.6, 0.12], [-2.5, 0.33], [0, 0.52], [4, 0.46], [7, 0.12], [8.6, 0.02], [10.5, 0.1], [16, 0.5], [34, 0.9]];
const MOJADA = new T.Color('#c39a69'), RAYA = new T.Color('#8a6a42');
export const FONDO = new T.Color('#3aa79c');
/** A rachas: los rizos del viento, el brillo de lo mojado y la raya que dejó la última marea. */
export function playa(c, x, z, y, { n, g }) {
  const r = sin(z * 5.2 + n * 9 + sin(x * 0.55) * 1.6) * 0.5 + 0.5, d = z + 3.5 + (ruido(x * 0.5 + 3, 8) - 0.5) * 1.3;
  c.multiplyScalar(1 - 0.075 * r * r * paso(0.35, 0.65, ruido(x * 0.21 + 7, z * 0.3 + 2)) * paso(-4.4, -3, z));
  c.lerp(MOJADA, paso(0.26, 0.02, y + (g - 0.5) * 0.1) * paso(-2.6, -4.2, z)).lerp(RAYA, 0.5 * paso(0.3, 0.04, abs(d)) * paso(0.36, 0.6, g));
}
/** La ola que va y viene: la espuma sube y baja por la arena. Antes de ella, y en el mismo renglón del sombreador de ../orilla.js, el fondo: en lo bajito se ve la arena con sus rizos y la red de luz que tiembla encima. */
export const ESPUMA = `0.); {
          vec2 fq = vP.xz, fc = fq*mix(1., 2.3, smoothstep(.2, .5, vT.a)); float tt = uTiempo, ba = smoothstep(2.1, .25, vH)*smoothstep(-.02, .16, vH), le = smoothstep(.16, .03, length(fwidth(fc)));
          float ri = sin(fq.y*5.2 + fq.x*.9 + 3.6*ruido(fq*.55)), k1 = abs(ruido(fc*1.05 + vec2(tt*.13, tt*.08)) - .5), k2 = abs(ruido(fc*1.6 - vec2(tt*.10, -tt*.14) + 5.) - .5);
          c = mix(c, vec3(.86,.72,.50)*mix(luz, vec3(1.), .35)*mix(1., .30, uNoche), .34*smoothstep(.62, .06, vH)*(1. - vT.a));
          c = mix(c, a*1.2 + vec3(.012,.026,.036), .66*smoothstep(.05, .7, uNoche)*smoothstep(-.02, .2, vH)); // lo bajito también se oscurece con el cielo
          c *= 1. + ba*le*(.085*ri + .20*(ruido(fq*.4 + 9.) - .5));
          c += luz*ba*le*(smoothstep(.10, .0, k1)*.6 + smoothstep(.085, .0, k2)*.45)*mix(.26, .07, uNoche)*mix(1., .7, smoothstep(.2, .5, vT.a)); // en una poza chica, la red va más menuda y más suave
        }
        c = mix(c, mix(luz, vec3(1.), .5), (smoothstep(.40, .06, vH + (q - .5)*.30 + .09*sin(uTiempo*.7 + vP.x*.33))*mix(.5, .13, smoothstep(.05, .7, uNoche)) + smoothstep(.13, .04, vH + (r - .5)*.14)*.3)`;
/** De qué arena es un punto del suelo, por lo alto que queda. Las tres van seguidas en la lista de capas (texturas-mundo.js): entre dos puntos distintos el cambio cae a la mitad y no pasa por ninguna otra. */
export const arenaDe = (y) => (y < 0.1 ? 'mojada' : y < 0.2 ? 'pisada' : 'seca');
/** (836) La luz de la tarde sobre la arena: el sol, dorado, y la sombra, morada. Sin esto salía del color del ladrillo. La misma cuenta del suelo del valle (mundo.js: SUELO.brillo). */
const TARDE = `{ float ocre = smoothstep(1.2, 2.3, uLuz.r/max(uLuz.g, .001)); outgoingLight = mix(outgoingLight, reflectedLight.directDiffuse*vec3(1.16, 1.86, 1.62) + reflectedLight.indirectDiffuse*vec3(.62, .66, .96), ocre*.9); }`;
const yaTardea = new WeakSet();
export function tardea(m) {
  if (yaTardea.has(m)) return;
  yaTardea.add(m);
  const antes = m.onBeforeCompile, clave = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => { antes(s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `${TARDE}\n#include <opaque_fragment>`); if (!/uniform vec3[^;]*uLuz\b/.test(s.fragmentShader)) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uLuz;'); };
  m.customProgramCacheKey = () => `${clave}tarde`;
  m.needsUpdate = true;
}
export const honda = (cual) => (cual === 'mangle' ? -1.9 : -0.5), FLOTA = -0.55;
export const deObra = (cual) => /^(piedra|coral|concha|palito|raicillas)$/.test(cual);
export const alBorde = (m, x, y, z, az) => (az() < 0.45 ? PLAYA.concha?.(m, x, y, z, 1.1 + az() * 0.5, az) : PLAYA.coral?.(m, x, y - 0.02, z, 0.13 + az() * 0.09, az));
