// (844) El agua de la fuente de la plaza: honda al centro y clara en la orilla, con la red de luz en el fondo, olitas que se cruzan y un anillo donde cae cada chorro. En los demás mapas basta con las ondas de
// ../pueblo.js; aquí la poza es más ancha y se mira desde arriba: se leía como un plato azul.
import * as T from 'three';
import { UA } from './agua.js';
import { NIEBLA, RUIDO, U } from './materiales.js';

/** Dónde caen los chorros, desde el centro: los tres de las tortuguitas y el borbotón. */
const CAEN = [[Math.sin(-1.15) * 2.08, Math.cos(-1.15) * 2.08], [0, 2.08], [Math.sin(1.15) * 2.08, Math.cos(1.15) * 2.08]];
export function aguaDeFuente(X = -45.6, Z = 104.2) {
  return new T.ShaderMaterial({
    uniforms: { ...U, ...UA }, side: T.DoubleSide,
    vertexShader: 'varying vec2 vS; varying vec3 vMundo; void main(){ vS = uv; vMundo = (modelMatrix*vec4(position,1.)).xyz; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo,1.); }',
    fragmentShader: `varying vec2 vS; varying vec3 vMundo; uniform vec3 uRio, uRioBajo, uEspuma; ${NIEBLA} ${RUIDO}
      void main(){ vec3 c = mix(uRioBajo, uRio, .3); float t = uTiempo;
      if (vS.x < 2.) {
        vec2 p = vMundo.xz - vec2(${X.toFixed(1)}, ${Z.toFixed(1)}), o = vec2(ruido(p*2.3 + vec2(t*.5, -t*.3)), ruido(p*2.3 + vec2(7. - t*.4, t*.35))) - .5; float r = vS.x, fino = length(fwidth(p));
        // El fondo: conchitas y piedras que se adivinan, más claro en la orilla.
        c = mix(uRio*vec3(.72,.86,.94), mix(uRioBajo, uEspuma, .18), smoothstep(.35, 1.02, r + .16*(ruido(p*1.3) - .5)));
        vec2 b = p + o*.16; float pie = ruido(b*5.1); c *= .90 + .22*smoothstep(.36, .70, pie); c = mix(c, c*vec3(1.16,1.04,.90) + .02, smoothstep(.66, .74, ruido(b*7.7 + 3.))*.55);
        // La red de luz.
        float k1 = abs(ruido(b*2.6 + vec2(t*.16, t*.11)) - .5), k2 = abs(ruido(b*3.7 - vec2(t*.13, -t*.17) + 5.) - .5); c += uEspuma*(smoothstep(.10, .0, k1)*.6 + smoothstep(.08, .0, k2)*.4)*.24*(1. - .5*uNoche);
        // Las olitas: la cara que mira al cielo, clara; la otra, honda.
        vec2 q = p*vec2(4.2, 6.6) + o*1.4; float h0 = ruido(q + vec2(t*.7, -t*.5)) + .5*ruido(q*1.9 - vec2(t*.6, t*.8)), h1 = ruido(q + vec2(t*.7, .42 - t*.5)) + .5*ruido(q*1.9 - vec2(t*.6, t*.8 - .5)), s = h1 - h0; c *= 1. + clamp(s*.9, -.24, .30)*smoothstep(.12, .03, fino); c += uEspuma*smoothstep(.22, .42, s)*.28*smoothstep(.12, .03, fino);
        // Los anillos de cada chorro, y su espuma.
        ${CAEN.map(([x, z]) => `{ float d = length(p - vec2(${x.toFixed(2)}, ${z.toFixed(2)})) + .05*o.x, w = sin(d*17. - t*5.2); c = mix(c, uEspuma, (smoothstep(.55, .98, w)*.42*smoothstep(1.05, .12, d) + smoothstep(.26, .08, d)*.75)); }`).join('\n        ')}
        c = mix(c, uEspuma, smoothstep(.965, .995, r + .02*ruido(p*9. + t*.4))*.5); // la orilla
      } else { float f = ruido(vec2(vS.x*6., vS.y*7. - t*6.)); c = mix(uRioBajo, uEspuma, smoothstep(.30, .62, f)); }
      gl_FragColor = vec4(conNiebla(c, vMundo), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
}
