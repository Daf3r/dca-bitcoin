// (844) La arena de cerca: el grano, el rizo que deja la escoba de palma, las pisadas y las conchitas quebradas. Todo bajito, para que los osos se lean encima, y se apaga donde un punto de la pantalla ya no lo alcanza.
// Es GLSL: lo usan el piso de la plaza (suelo-arena.js) y el camino (ladera.js). Pide `RUIDO` (materiales.js).
import * as T from 'three';
import { MAR } from './piezas-mar.js';

const f = (n) => n.toFixed(3), col = (c) => { const q = new T.Color(c); return `vec3(${f(q.r)}, ${f(q.g)}, ${f(q.b)})`; };
/** `arena(color, dónde en metros, cuánto mide un punto de la pantalla, qué tan mojada)`. */
export const ARENA_FINA = `
float da(float n){ return fract(sin(n*12.9898)*43758.5453); }
float grano2(vec2 p){ return ruido(mat2(.8, -.6, .6, .8)*p*8.7)*.5 + ruido(mat2(.34, .94, -.94, .34)*p*19.3 + 4.)*.5; }
vec3 arena(vec3 c, vec2 p, float fino, float moja){
  float lejos = smoothstep(.16, .035, fino), mz = ruido(p*.27 + 11.), g = grano2(p), g2 = grano2(p + vec2(.035, .05));
  c *= 1. + (.13*(g - .5) + .72*(g - g2))*lejos*(.65 + .5*mz);
  float peina = smoothstep(.46, .72, ruido(p*.21 + 50.)), o = p.x*.42 + p.y + .9*ruido(p*.5), s = sin(o*15. + 1.6*ruido(p*1.7));
  c *= 1. + .075*s*(.6 + .4*g)*peina*smoothstep(.12, .03, fino);
  // Las pisadas: la palma y tres deditos, de dos en dos, cada trozo de plaza con su rumbo.
  vec2 zona = floor(p/6.1); float rumbo = 6.2832*da(zona.x*4.1 + zona.y*9.7), cs = cos(rumbo), sn = sin(rumbo); vec2 q = mat2(cs, -sn, sn, cs)*(p - zona*6.1)*vec2(1., 1.45), cq = floor(q), lq = fract(q) - .5; float az = da(cq.x*3.7 + cq.y*19.3 + zona.x);
  vec2 corre = vec2(mod(cq.y, 2.) < 1. ? -.2 : .2, .08*(az - .5)), pc = ((cq + .5 + corre)/vec2(1., 1.45))*mat2(cs, -sn, sn, cs), bz = min(pc, 6.1 - pc);
  if (da(cq.x*7.7 + zona.x*3.1 + zona.y*1.9) > .5 && az > .22 && min(bz.x, bz.y) > .27 && fino < .12) { vec2 e = (lq - corre)*vec2(1., .69); float h = length(e*vec2(1.2, 1.)) - .135; for (int k = -1; k <= 1; k++) h = min(h, length(e - vec2(float(k)*.095, -.185 + .03*abs(float(k)))) - .046);
    float hondo = smoothstep(.028 + fino*.5, -.02, h); c *= 1. - .27*hondo*(1. - moja*.5); c *= 1. + .16*smoothstep(.045, .012, abs(h - .03))*(1. - moja*.5); }
  // Conchitas quebradas: medias lunas y astillas.
  vec2 k2 = p*2.9, c2 = floor(k2), l2 = (fract(k2) - .5)/2.9; float z = da(c2.x*5.1 + c2.y*23.9);
  if (z > .80) { float a = z*311., r = .022 + .024*da(z*71.); vec2 e = l2 - (vec2(da(z*13.), da(z*29.)) - .5)*.22, w = vec2(cos(a), sin(a)); float m = smoothstep(fino*.6, -fino*.6, max(max(length(e) - r, dot(e, w) - r*.25), dot(e, vec2(-w.y, w.x)*.8 + w*.3) - r*.5)); c = mix(c, c*.72, .5*smoothstep(r*1.6, r*.8, length(e - vec2(.008, .014)))); c = mix(c, z > .93 ? ${col(MAR.rosa2)} : z > .87 ? ${col('#fff1dc')} : ${col('#a9927f')}, m*.9); }
  return c;
}`;
