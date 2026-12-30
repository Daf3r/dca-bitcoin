// (554, 834) Las olas de la playa de atrás: la que viene, la que rompe, la lámina que sube por la arena y lo que deja mojado. Aparte de playa.js para que cada mapa ponga las suyas.
import * as T from 'three';
import { UA } from './agua.js';
import { NIEBLA, RUIDO, U } from './materiales.js';
import { arena, BAJA, OLA, orillaEn, ROMPE, SUBE } from './playa.js';
import { AGUA } from './terreno.js';
import { mezcla, paso } from './util.js';

const { max } = Math;
export function olas() {
  const x0 = -95, x1 = -38, n = 114, k = 26, S0 = -13, S1 = 3.2, pos = [], que = [], ix = [];
  for (let j = 0; j <= k; j++) for (let i = 0; i <= n; i++) {
    const x = mezcla(x0, x1, i / n), s = mezcla(S0, S1, j / k), z = orillaEn(x) - s;
    pos.push(x, max(AGUA + 0.04, arena(x, z) + 0.045), z);
    que.push(s, paso(0, 6, x - x0) * paso(4, 9, x1 - x)); // (878) se acaba antes de la montaña: la espuma se le subía al pasto
    if (i < n && j < k) { const a = j * (n + 1) + i, b = a + n + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('que', new T.Float32BufferAttribute(que, 2));
  g.setIndex(ix);
  const TURNO = `float turno(float x){ return fract(uTiempo/${OLA.toFixed(2)} + .05*sin(x*.17) + .035*sin(x*.43 + 2.)); } float cresta(float u, float s){ return s - mix(-12., -.2, u); }`;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { ...U, ...UA },
    vertexShader: `attribute vec2 que; uniform float uTiempo; varying vec2 vQ; varying vec3 vMundo; ${TURNO}
      void main(){ vQ = que; vec3 p = position; float u = turno(p.x), d = cresta(u, que.x);
        p.y += .55*que.y*smoothstep(0., .45, u)*smoothstep(1., .9, u)*(d > 0. ? exp(-d*d*2.2) : exp(-d*d*.5))*smoothstep(1., -.6, que.x);
        vMundo = p; gl_Position = projectionMatrix*viewMatrix*vec4(p, 1.); }`,
    fragmentShader: /* glsl */ `varying vec2 vQ; varying vec3 vMundo; uniform vec3 uAgua, uAguaBaja, uEspuma, uBrillo; ${NIEBLA}
      ${RUIDO}
      ${TURNO}
      void main(){
        float s = vQ.x, x = vMundo.x, u = turno(x), r = ruido(vec2(x*1.3, vMundo.z*1.3)), fino = ruido(vec2(x*4.6 + uTiempo*.12, vMundo.z*4.6));
        // Hasta dónde llega el agua en la arena, con el borde en ondas; y hasta dónde llegó, que se queda mojado un rato.
        float llega = mix(${BAJA.toFixed(2)}, ${SUBE.toFixed(2)}, u < ${ROMPE} ? smoothstep(0., ${ROMPE}, u) : 1. - smoothstep(${ROMPE}, 1., u)) + (r - .5)*.55 + .22*sin(x*1.1);
        float agua = smoothstep(.04, -.04, s - llega), filo = agua*smoothstep(-.42, -.06, s - llega);
        float encaje = smoothstep(.30, .02, abs(fino*.7 + .3*r - .5)*2.2)*smoothstep(-2.6, 0., s - llega)*agua*(u < ${ROMPE} ? 1. : 1. - .75*smoothstep(${ROMPE}, .8, u));
        // La que viene: el lomo, claro adelante y oscuro atrás, y la cresta que se va llenando de espuma.
        float d = cresta(u, s), nace = smoothstep(.02, .5, u), alto = nace*smoothstep(1., .9, u)*(d > 0. ? exp(-d*d*2.2) : exp(-d*d*.5));
        float rota = smoothstep(.3, .85, u + (r - .5)*.3), blanca = nace*smoothstep(1., .95, u)*smoothstep(-.16 - .75*rota, -.05, d)*smoothstep(.34, .1, d)*smoothstep(.62 - .62*rota, .8 - .5*rota, fino*.55 + r*.55);
        vec3 c = mix(uAguaBaja, uAgua, smoothstep(-.2, -9., s))*mix(1., d > 0. ? .82 : 1.12, alto);
        float a = max(agua*mix(.5, .16, smoothstep(-2.5, 1., s))*smoothstep(-7., -2., s), alto*.55);
        float mojado = (1. - agua)*smoothstep(${(SUBE + 0.5).toFixed(2)}, 1.6, s + (r - .5)*.7)*.3*(u < ${ROMPE} ? .65 : 1.);
        c = mix(c, vec3(.05, .05, .07), step(a, mojado)); a = max(a, mojado);
        float e = max(max(filo*.95, encaje*.85), blanca*.95);
        c = mix(c, uEspuma, e); a = max(a, e)*vQ.y;
        if (a < .01) discard;
        gl_FragColor = vec4(conNiebla(c, vMundo), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  m.renderOrder = 6;
  m.layers.set(1);
  return m;
}
