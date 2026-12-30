// (876) El humo del tren y la luz de su farol. Cada bocanada es un cuadro que mira a quien mira: el bulto, los bordes que se rompen y la panza en sombra los calcula el sombreador, con la luz
// y las nubes de esa hora. Nace chica y densa, se abre, se deshilacha y se va. Todo sale de dónde y cuándo nació: no guarda nada.
import * as T from 'three';
import { UN } from './cielo.js';
import { NIEBLA, RUIDO, U } from './materiales.js';

/** Cuánto dura el humo: de día, tres cuartos; más largo se confundía con las nubes. De noche, entero. */
export const DURA = () => 0.75 + 0.25 * U.uNoche.value;
/** `n` bocanadas en un solo dibujo. `pon(i, x, y, z, r, vida, az, denso, gris)`: `vida`, de 0 a 1; `az`, su azar; `denso`, cuánto tapa; `gris`, 1 si es blanca. */
export function humareda(n) {
  const h = new T.InstancedMesh(new T.PlaneGeometry(2.7, 2.7), new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, ...UN },
    vertexShader: `varying vec2 vL; varying vec4 vQ; varying float vG; varying vec3 vMundo, vLuz, vAlto; uniform vec3 uLuzDe; void main(){
      vL = position.xy; vec4 c = instanceMatrix*vec4(0., 0., 0., 1.); float r = instanceMatrix[0][0];
      vQ = vec4(instanceMatrix[0][1], instanceMatrix[0][2], instanceMatrix[1][0], r); vG = instanceMatrix[1][2];
      vMundo = (modelMatrix*c).xyz; vec4 m = viewMatrix*vec4(vMundo, 1.); m.xy += position.xy*r; m.z += r*.35;
      vLuz = normalize((viewMatrix*vec4(normalize(uLuzDe + vec3(0., .35, .25)), 0.)).xyz); vAlto = (viewMatrix*vec4(0., 1., 0., 0.)).xyz; gl_Position = projectionMatrix*m; }`,
    fragmentShader: `varying vec2 vL; varying vec4 vQ; varying float vG; varying vec3 vMundo, vLuz, vAlto; uniform vec3 uNube, uNubeS; ${NIEBLA} ${RUIDO} void main(){
      if (vQ.w < .001) discard;
      float vi = vQ.x, s = vQ.y*31.; vec2 p = vL, e = p*1.5 + s + vec2(0., -vi*1.1), o = p*3.6 + s*1.7 + vec2(vi*.8, -vi*1.9);
      float a = ruido(e), b = ruido(o), dx = ruido(e + vec2(.22, 0.)) - a + .5*(ruido(o + vec2(.3, 0.)) - b), dy = ruido(e + vec2(0., .22)) - a + .5*(ruido(o + vec2(0., .3)) - b), n = a*.62 + b*.38;
      float d = length(p) + (.5 - n)*mix(.62, 1.05, vi), borde = mix(.16, .55, vi);
      float al = smoothstep(1., 1. - borde, d)*smoothstep(vi*vi*.95 - .22, vi*vi*.95 + .16, n)*vQ.z*(1. - .5*smoothstep(.1, .6, vi))*(1. - smoothstep(.36, 1., vi));
      if (al < .004) discard;
      vec3 N = normalize(vec3(p*.92 - vec2(dx, dy)*2.1, sqrt(max(.06, 1. - min(d*d, 1.)))));
      float alto = dot(N, vAlto), k = smoothstep(.30, .86, dot(N, vLuz)*.5 + .5 + alto*.12)*mix(.72, 1., n);
      vec3 c = mix(mix(mix(uNubeS, uNube, .55)*vec3(.92,.95,1.), uNubeS*vec3(.80,.86,1.), uNoche)*mix(.88, 1., smoothstep(-.9, .5, alto)), uNube*mix(1.06, 1., uNoche), k);
      c *= mix(mix(.84, .9, uNoche), 1., smoothstep(0., .14, vi))*vG; // recién salido trae hollín
      c += vec3(1., .42, .13)*uNoche*.6*exp(-vi*vi*420.)*smoothstep(1.1, -1., alto); // y de noche lo alumbra el fogón
      gl_FragColor = vec4(conNiebla(c, vMundo), al);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }), n), A = h.instanceMatrix.array;
  h.frustumCulled = false;
  h.userData.pon = (i, x, y, z, r, vida = 0, az = 0, denso = 1, gris = 1) => { const j = i * 16; A.fill(0, j, j + 16); A[j] = A[j + 5] = A[j + 10] = r; A[j + 1] = vida; A[j + 2] = az; A[j + 4] = denso; A[j + 6] = gris; A[j + 12] = x; A[j + 13] = y; A[j + 14] = z; A[j + 15] = 1; };
  for (let i = 0; i < n; i++) h.userData.pon(i, 0, 0, 0, 0);
  return h;
}
/** La luz del farol de adelante: el resplandor y, sobre la vía, hasta donde llega. Cuelga de la máquina. `en`: [x, y] del vidrio. */
export function luzDeVia([x, y]) {
  const g = new T.BufferGeometry(), P = [], Q = [], I = [];
  for (const q of [0, 1]) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(...(q ? [a, b, 0] : [x + 4.6 + a * 4.4, 0.05, b * 0.84])); Q.push(q, a, b); }
  for (const q of [0, 4]) I.push(q, q + 2, q + 1, q, q + 3, q + 2);
  for (const q of [4]) I.push(q, q + 1, q + 2, q, q + 2, q + 3);
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('q', new T.Float32BufferAttribute(Q, 3)); g.setIndex(I);
  const o = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uDe: { value: new T.Vector3(x, y, 0) } },
    vertexShader: 'attribute vec3 q; varying vec3 vQ; uniform vec3 uDe; void main(){ vQ = q; vec4 m = modelViewMatrix*vec4(q.x > .5 ? uDe : position, 1.); if (q.x > .5) { m.xyz *= 1. - .3/length(m.xyz); m.xy += position.xy*.62; } gl_Position = projectionMatrix*m; }',
    fragmentShader: `varying vec3 vQ; uniform float uFaroles, uTiempo; void main(){ float f, l = length(vQ.yz);
      if (vQ.x > .5) f = .26*exp(-l*l*6.)*smoothstep(1., .5, l) + .42*exp(-l*l*34.); else { float u = vQ.y*.5 + .5; f = .85*smoothstep(0., .05, u)*exp(-u*2.9)*smoothstep(1., .35, abs(vQ.z)/(.35 + .65*u)); }
      gl_FragColor = vec4(vec3(1., .80, .50)*f*uFaroles*(.97 + .03*sin(uTiempo*9.)), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  o.renderOrder = 3; o.frustumCulled = false;
  o.onBeforeRender = () => {};
  return o;
}
