// (661) El borde del mundo: donde el mar se acaba sube un banco de nubes, blanco arriba y del color del aire abajo.
import * as T from 'three';
import { RUIDO, U } from './materiales.js';
import { mezcla } from './util.js';

// ── El borde del mundo (se cose en camino.js): donde el mar se acaba sube un banco de nubes, blanco arriba y del color del aire abajo. Se mueve despacio y es una sola llamada ──
/** La misma curva con la que se corta el agua (remiendo.mjs, 'agua.js'). */
const BORDE = 215, orilla3 = (a) => { let r = BORDE; const p = () => [Math.sin(a) * r * 1.5, 60 - Math.cos(a) * r]; for (let k = 0; k < 3; k++) { const [x] = p(); r = BORDE + 5 * Math.sin(x * 0.041 + 1) + 2.4 * Math.sin(x * 0.13 + 2) + 1.2 * Math.sin(x * 0.31); } return p(); };
export function bancoDelBorde() {
  const n = 150, P = [], V = [], I = []; let s = 0, de = null;
  for (let i = 0; i <= n; i++) { const [x, z] = orilla3(mezcla(-1.5, 1.5, i / n)); if (de) s += Math.hypot(x - de[0], z - de[1]); de = [x, z]; for (const y of [-26, 15]) { P.push(x, y, z - (y < 0 ? 7 : 2)); V.push(s, y); } if (i < n) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(V, 2)); g.setIndex(I);
  const o = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTiempo: U.uTiempo, uNoche: U.uNoche, uNiebla: U.uNiebla }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vU; uniform float uTiempo, uNoche; uniform vec3 uNiebla; ${RUIDO}
      // Una fila de bolas: lo alto que llega cada una y qué tan cerca del filo queda el punto.
      vec2 fila(vec2 p, float w, float alto, float s){ float h = -99., b = 0.; p.x = p.x/w + s*3.7; for (int k = -1; k <= 1; k++) { float c = floor(p.x) + float(k), a = azar1(vec2(c, s)), r = .52 + .36*a, d = p.x - c - .5 - (azar1(vec2(c, s + 9.)) - .5)*.4; if (abs(d) < r) { float y = alto*(.45 + .75*a) + sqrt(r*r - d*d)*w*.62 - r*w*.62; if (y > h) { h = y; b = d/r; } } } return vec2(h, b); }
      void main(){ vec3 luz = mix(mix(uNiebla, vec3(1.), .80), uNiebla*1.35 + vec3(.05,.07,.12), uNoche), som = mix(uNiebla, vec3(.55,.74,.80), .22*(1. - uNoche)); vec4 c = vec4(0.);
        for (int i = 0; i < 3; i++) { float f = float(i); vec2 q = fila(vec2(vU.x + uTiempo*(.22 + .10*f)*(i == 1 ? -1. : 1.), vU.y), 19. - 4.*f, 7.5 - 4.6*f, f + 1.); float e = q.x - vU.y, a = smoothstep(0., .5, e); vec3 k = mix(luz, som, smoothstep(0., 9., e + q.y*2.2)); k = mix(k, luz, smoothstep(1.3, 0., e)*.5); c = vec4(mix(c.rgb, k, a), max(c.a, a)); }
        c.a *= smoothstep(-26., -10., vU.y); gl_FragColor = c;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); o.renderOrder = -1; o.frustumCulled = false; o.layers.set(1); return o;
}
