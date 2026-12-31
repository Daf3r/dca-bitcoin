// De qué se cuelga la pantalla del cine, la caja del proyector y lo que se ve sin libro. Un mapa con lo suyo pone su `cine-piezas.js`; la película y quién la pasa, en cine.js.
import * as T from 'three';
import { U } from './materiales.js';

const { sin, cos, PI } = Math, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
/** Lo que mide la pantalla, a qué altura va y a cuál queda el lente. */
export const W = 7.6, H = 4.3, ABAJO = 2.5, LENTE = 1.86;
/** Una película de sombras: el sol sube detrás de una montaña y unos pajaritos cruzan. Es la de siempre, para quien no trae libro. */
export function sombras() {
  const dib = new T.Mesh(new T.PlaneGeometry(W, H), new T.ShaderMaterial({
    uniforms: { ...U }, vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; vec3 p = position; p.z += .05*sin(uv.x*9.)*uv.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }',
    fragmentShader: `varying vec2 vQ; uniform float uTiempo; float cerro(float x, float c, float w, float h){ return h*max(0., 1. - abs(x - c)/w); }
      void main(){ vec2 p = vQ*vec2(${(W / H).toFixed(3)}, 1.); float t = fract(uTiempo/16.); vec2 s = vec2(.55 + t*.5, .15 + .72*sin(t*3.1416));
        vec3 c = mix(vec3(1.,.93,.74), vec3(.98,.70,.42), smoothstep(.9, .1, p.y)); c = mix(c, vec3(1.,.99,.90), smoothstep(.13, .12, distance(p, s))); c += vec3(.25,.18,.06)*smoothstep(.5, .1, distance(p, s));
        float m1 = max(cerro(p.x, 1.05, .75, .62), cerro(p.x, .45, .5, .36)), m2 = .14 + .05*sin(p.x*5. + 1.); c = mix(c, vec3(.42,.27,.22), smoothstep(.006, -.006, p.y - m1)); c = mix(c, vec3(1.,.96,.88), smoothstep(.006, -.006, p.y - m1)*step(.50, p.y)*step(abs(p.x - 1.05), .3)); c = mix(c, vec3(.22,.14,.13), smoothstep(.006, -.006, p.y - m2));
        for (int i = 0; i < 3; i++) { float f = float(i); vec2 b = vec2(mod(uTiempo*.11 + f*.13, 2.) - .15, .74 + .05*sin(uTiempo*.8 + f*2.) - f*.05), q = p - b; float ala = abs(q.x)*(.7 + .5*sin(uTiempo*6. + f*2.)); c = mix(c, vec3(.2,.13,.12), smoothstep(.009, .004, abs(q.y - ala))*step(abs(q.x), .05)); }
        c *= .93 + .07*sin(uTiempo*23.)*sin(uTiempo*7.); c *= smoothstep(0., .03, min(min(vQ.x, 1. - vQ.x), min(vQ.y, 1. - vQ.y)))*.2 + .8; gl_FragColor = vec4(c*1.12, 1.); ${FIN} }`,
  }));
  dib.position.y = H / 2;
  return dib;
}
/** La sábana entre sus dos varas, sin lo que se proyecta. */
export function varas(m) {
  const X = W / 2 + 0.24, alto = ABAJO + H + 0.36;
  for (const k of [-1, 1]) {
    m.cil(0.09, 0.11, alto + 0.12, '#8a5230', { x: X * k, y: alto / 2, n: 10 }).esfera(0.14, '#d9a441', { x: X * k, y: alto + 0.12, n: 10 }).cil(0.34, 0.4, 0.16, '#6b3a20', { x: X * k, y: 0.08, n: 14 });
    for (const y of [ABAJO + 0.1, ABAJO + H / 2, ABAJO + H - 0.05]) m.tubo([[X * k, y, 0], [(W / 2 + 0.03) * k, y - 0.03, 0]], 0.028, '#f6e9cc', { n: 4, tramos: 1 });
  }
  m.cil(0.06, 0.06, X * 2, '#8a5230', { y: alto - 0.08, rz: PI / 2, n: 8 }).bloque(W + 0.2, H + 0.2, 0.05, '#fffaf0', { y: ABAJO + H / 2, z: -0.07, r: 0.02 });
}
/** La caja del proyector, sin sus carretes. */
export function caja(m) {
  const ROJO = '#c2453a', ORO = '#e0a83e', NEGRO = '#2e2a33';
  for (const a of [PI / 2, PI * 1.17, PI * 1.83]) m.tubo([[cos(a) * 0.14, 0.98, sin(a) * 0.14], [cos(a) * 0.56, 0, sin(a) * 0.56]], 0.06, '#8a5230', { n: 8, tramos: 2 });
  m.cil(0.26, 0.26, 0.08, '#6b3a20', { y: 1.0, n: 18 }).bloque(0.56, 0.92, 0.94, ROJO, { y: 1.5, r: 0.1 }).bloque(0.6, 0.1, 0.98, ORO, { y: 1.12, r: 0.04 }).bloque(0.6, 0.06, 0.98, ORO, { y: 1.9, r: 0.03 });
  m.cil(0.17, 0.2, 0.34, NEGRO, { y: LENTE - 0.16, z: 0.6, rx: PI / 2, n: 20 }).cil(0.2, 0.2, 0.07, ORO, { y: LENTE - 0.16, z: 0.76, rx: PI / 2, n: 20 }).cil(0.14, 0.14, 0.02, '#fff3c4', { y: LENTE - 0.16, z: 0.8, rx: PI / 2, n: 18 });
  m.bloque(0.08, 0.62, 0.1, NEGRO, { y: 2.16, z: -0.3, r: 0.03 }).bloque(0.08, 0.5, 0.1, NEGRO, { y: 2.1, z: 0.32, r: 0.03 });
  for (let i = 0; i < 4; i++) m.bloque(0.02, 0.05, 0.4, NEGRO, { x: 0.285, y: 1.34 + i * 0.11, z: -0.1, r: 0.01 }).bloque(0.02, 0.05, 0.4, NEGRO, { x: -0.285, y: 1.34 + i * 0.11, z: -0.1, r: 0.01 });
}
