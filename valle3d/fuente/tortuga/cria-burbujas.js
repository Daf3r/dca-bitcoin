// (844) Las burbujas de la cría y las gotas que echa: sueltas, de varios tamaños. Cada burbuja nace donde va su boca, sube culebreando, asoma medio cuerpo, se infla y revienta en gotitas; como se quedan donde nacieron,
// mientras ella avanza dejan un rastro. Todo sale del segundo del día: la burbuja que toca en cada instante es la misma en todos los aparatos. Un solo dibujo.
import * as T from 'three';
import { UA } from './agua.js';
import { NIEBLA, U } from './materiales.js';
import { AGUA } from './terreno.js';

const { sin, cos, floor, PI } = Math, CADA = 0.3, N = 16, GOTAS = 24, VIVE = 4.4, A = AGUA.toFixed(3);
/** Un número entre 0 y 1 para la burbuja `i`; `k`, para qué. */
const azar = (i, k) => { const v = sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - floor(v); };
/** `donde(s)`: qué hace la cría a los `s` segundos del día (cria-dia.js). `boca(q)`: dónde tiene la boca entonces: [x, y, z]. */
export function burbujas(donde, boca, uHunde) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  const n = N + GOTAS, aP = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3), aQ = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), aV = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3), suyos = { uYa: { value: 0 }, uHunde };
  g.setAttribute('aP', aP); g.setAttribute('aQ', aQ); g.setAttribute('aV', aV); g.instanceCount = n;
  const o = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, uBrillo: UA.uBrillo, uAguaBaja: UA.uAguaBaja, ...suyos }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6,
    // aQ: cuándo nació, su radio, su suerte y qué es: 0, nada; 1, burbuja; 2, gota.
    vertexShader: `attribute vec3 aP, aV; attribute vec4 aQ; varying vec2 vP; varying vec3 vMundo; varying vec4 vF; uniform float uYa, uHunde;
      void main(){
        vP = position.xy; float e = uYa - aQ.x, r = aQ.y, az = aQ.z, T1 = 1.15 + .75*az, T2 = T1 + .45 + .7*fract(az*7.3), T3 = T2 + .34; vec3 c = aP; float s = r; vF = vec4(0., 0., az, aQ.w);
        if (aQ.w < .5 || e < 0. || (aQ.w < 1.5 && e > T3)) { gl_Position = vec4(2., 2., 2., 1.); return; }
        if (aQ.w < 1.5) {
          float u = clamp(e/T1, 0., 1.), hondo = ${A} - aP.y; u = u*(.55 + .45*u);
          c.xz += r*(1.3*vec2(sin(e*5.1 + az*20.), cos(e*4.3 + az*31.))*(1. - .6*u)); c.y = ${A} - hondo*(1. - u)*.72 + r*.28*smoothstep(.9, 1., u); s = r*(.42 + .58*u)*(1. + .16*smoothstep(T1, T2, e));
          float re = clamp((e - T2)/.34, 0., 1.); s *= 1. + 1.1*re; vF.x = u; vF.y = re;
        } else { c += aV*e - vec3(0., 4.6*e*e, 0.); if (c.y < ${A} - .05) { gl_Position = vec4(2., 2., 2., 1.); return; } vF.y = smoothstep(.0, .12, e); }
        vec4 v = viewMatrix*vec4(c, 1.); v.xy += position.xy*s; vec3 m = (inverse(viewMatrix)*v).xyz; vF.x = aQ.w < 1.5 ? vF.x : 1.;
        // Lo que queda debajo se corre por su mismo rayo hasta la superficie: el agua del valle no deja ver a través.
        if (m.y < ${A} + .03) { vec3 ra = m - cameraPosition; m = cameraPosition + ra*((${A} + .03 - cameraPosition.y)/min(ra.y, -.001)); }
        vMundo = m; gl_Position = projectionMatrix*viewMatrix*vec4(m, 1.); gl_Position.z -= mix(3e-5, 4.6e-4, uHunde)*gl_Position.w; vF.z = az; vMundo.y = c.y + position.y*s;
      }`,
    fragmentShader: `varying vec2 vP; varying vec3 vMundo; varying vec4 vF; uniform vec3 uBrillo, uAguaBaja; ${NIEBLA}
      void main(){
        float d = length(vP), an = fwidth(d) + .02, a; vec3 c;
        if (vF.w > 1.5) { a = smoothstep(1., .55, d)*vF.y*.95; c = mix(uAguaBaja*.5 + uBrillo*.5, uBrillo, smoothstep(.9, .2, length(vP - vec2(-.25, .3)))); }
        else if (vF.y < .001) {
          // La burbuja: el filo claro, casi nada adentro, un brillo arriba y otro chiquito del lado contrario.
          float filo = smoothstep(.66 - an, .92, d)*smoothstep(1., 1. - an*1.6, d), luz = smoothstep(.27, .10, length((vP - vec2(-.38, .42))*vec2(1., 1.25))), luz2 = smoothstep(.13, .04, length(vP - vec2(.42, -.40))), dentro = smoothstep(1., .9, d);
          float fuera = smoothstep(-.04, .05, vMundo.y - ${A}), va = mix(.42, 1., fuera)*smoothstep(0., .25, vF.x);
          a = max(max(filo*(.62 + .3*vP.y), luz*.95), max(luz2*.6, dentro*.16))*va; c = mix(mix(uAguaBaja, uBrillo, .55), uBrillo, max(luz, filo*.7)*mix(.5, 1., fuera));
          // La mitad que sigue en el agua se ve menos, y donde la corta el agua lleva su rayita.
          a *= mix(.40, 1., max(fuera, 1. - smoothstep(.8, 1., vF.x)));
        } else { // revienta: cinco gotitas, cada una para su lado
          a = 0.; for (int i = 0; i < 5; i++) { float k = float(i), s1 = fract(sin(k*37.7 + vF.z*91.3)*437.5), s2 = fract(sin(k*71.3 + vF.z*53.9)*915.7), an2 = k*1.257 + s1*1.1 + vF.z*6.; vec2 q = vec2(cos(an2), sin(an2)*.8 + .35)*mix(.34, .42 + .5*s2, vF.y); a = max(a, smoothstep(1., .5, length(vP - q)/(.07 + .09*s1))); }
          a *= 1. - vF.y*vF.y; c = uBrillo; }
        if (a < .01) discard; gl_FragColor = vec4(conNiebla(c, vMundo), a*mix(1., .72, uNoche));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  o.renderOrder = 8; o.frustumCulled = false; o.visible = false; o.layers.set(1);
  const pon = (k, p, q, v) => { aP.setXYZ(k, ...p); aQ.setXYZW(k, ...q); aV.setXYZ(k, ...v); };
  let hasta = null, rocio = null, vivas = -99;
  /** `s`, los segundos del día; `q`, lo que hace ahora. */
  o.userData.pon = (s, q) => {
    const i1 = floor(s / CADA), base = floor(s / 3600) * 3600; suyos.uYa.value = s - base;
    if (hasta === null || i1 < hasta || i1 - hasta > N) hasta = i1 - N;
    let cambia = false;
    while (hasta < i1) {
      hasta++; const t = hasta * CADA + azar(hasta, 1) * 0.2, e = donde(t), k = ((hasta % N) + N) % N, si = azar(hasta, 2) < e.burbuja;
      if (si) {
        const [x, y, z] = boca(e), g = azar(hasta, 3), r = g > 0.82 ? 0.7 + 0.35 * azar(hasta, 4) : g > 0.45 ? 0.36 + 0.24 * azar(hasta, 4) : 0.16 + 0.14 * azar(hasta, 4), a = azar(hasta, 5) * PI * 2, d = 0.4 + 1.5 * azar(hasta, 6);
        pon(k, [x + cos(a) * d, y, z + sin(a) * d], [t - base, r, azar(hasta, 7), 1], [0, 0, 0]); vivas = t + VIVE; cambia = true;
      } else if (aQ.getW(k)) { aQ.setW(k, 0); cambia = true; }
    }
    // Las gotas de un estornudo, o las que sacude al salir: `[cuándo, x, y, z, hacia dónde, fuerza, cuánto se abren]`.
    const R = q.rocio;
    if (R && R[0] !== rocio) { rocio = R[0]; const [t, x, y, z, ry, f, ab, sube = 1] = R; for (let i = 0; i < GOTAS; i++) { const b = ry + (azar(i, 1) - 0.5) * ab, v = f * (0.45 + 0.75 * azar(i, 2)), al = (0.12 + 0.75 * azar(i, 3)) * sube; pon(N + i, [x, y, z], [t - base + 0.05 * azar(i, 6), 0.05 + 0.12 * azar(i, 4) ** 1.6, azar(i, 5), 2], [sin(b) * v * cos(al), v * sin(al) + 1.2 * sube, cos(b) * v * cos(al)]); } vivas = Math.max(vivas, t + 3); cambia = true; }
    if (cambia) aP.needsUpdate = aQ.needsUpdate = aV.needsUpdate = true;
    o.visible = s < vivas && s > vivas - 60;
  };
  return o;
}
