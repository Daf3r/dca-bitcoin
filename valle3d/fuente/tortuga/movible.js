// Lo que comparten los campamentos de la tortuga: una sola malla para todo lo que se abre, sube o se enciende, y una sola de halos. Cada pieza lleva su articulación:
// de dónde gira, cuánto le falta estando plegada y en qué parte de la llegada se mueve. Lo gobierna `uLlega` (materiales.js): x, los 100 mil; y, el millón; z, los 10 millones y la cumbre. 0, plegado y a oscuras; 1, abierto.
import * as T from 'three';
import { mate, U } from './materiales.js';
import { Modelo } from './util.js';

/**
 * Las piezas que se mueven. `con(f, haz)` pone la articulación `f` a todo lo que `haz` dibuje: `c`, cuál campamento (0, 1 o 2); `en`, el pivote; `eje` y `ang`, el giro que le falta cuando está plegada;
 * `t`, [de, a] de la llegada en que se abre; `s`, su tamaño plegada; `d`, lo corrida que está plegada; `luz`, cuánto alumbra encendida; `l`, [de, a] en que se enciende. En medidas del modelo donde esté `m`.
 */
export class Movible extends Modelo {
  constructor() { super(); this.arts = [{}]; }
  con(f, haz) {
    const antes = this.hueso, e = this.m, n = new T.Matrix3().setFromMatrix4(e), v = (a, k) => (k ? new T.Vector3(...a).applyMatrix4(e) : new T.Vector3(...a).applyMatrix3(n)).toArray();
    this.arts.push({ ...f, en: v(f.en ?? [0, 0, 0], true), eje: new T.Vector3(...v(f.eje ?? [0, 0, 1])).normalize().toArray(), d: v(f.d ?? [0, 0, 0]) });
    const de = this.partes.length; this.hueso = this.arts.length - 1; haz(this); this.hueso = antes; if (f.sinSombra) for (let i = de; i < this.partes.length; i++) this.partes[i].sinSombra = true; return this;
  }
  malla() {
    const g = this.geometria(), h = g.attributes.hueso, N = h.count, P = new Float32Array(N * 4), E = new Float32Array(N * 4), D = new Float32Array(N * 4), K = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) {
      const { c = 0, en = [0, 0, 0], eje = [0, 0, 1], ang = 0, t = [0, 1], s = 1, d = [0, 0, 0], luz = 0, l = t } = this.arts[Math.round(h.getX(i))] ?? {};
      P.set([...en, c], i * 4); E.set([...eje, ang], i * 4); D.set([...d, s], i * 4); K.set([t[0] + Math.round(luz * 10) * 10, t[1], l[0], l[1]], i * 4);
    }
    g.setAttribute('aP', new T.BufferAttribute(P, 4)).setAttribute('aE', new T.BufferAttribute(E, 4)).setAttribute('aD', new T.BufferAttribute(D, 4)).setAttribute('aK', new T.BufferAttribute(K, 4)); g.deleteAttribute('hueso');
    const o = new T.Mesh(g, mate({}, { cabezaV: `${CABEZA}\nvarying vec3 vLuz;`, vertice: `${MUEVE}\nvLuz = vec3(luzC, prC, length(position - aP.xyz));`, cabeza: 'varying vec3 vLuz;', color: 'if (vLuz.x > .01) diffuseColor.rgb = mix(diffuseColor.rgb*vec3(.50,.56,.66), diffuseColor.rgb, vLuz.y);', brillo: BRILLO }));
    // La sombra gira con la pieza.
    const Hondo = T['MeshDepthMaterial'] ?? T.MeshBasicMaterial; o.customDepthMaterial = new Hondo(); // el paquete del laboratorio no trae el de profundidad; el de la app sí
    o.customDepthMaterial.onBeforeCompile = (q) => { q.uniforms.uLlega = U.uLlega; q.vertexShader = q.vertexShader.replace('#include <common>', `#include <common>\n${CABEZA}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${MUEVE}`); };
    o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.userData.entera = true; o.userData.campamentos = true; o.layers.set(1); // el lago no lo refleja
    return o;
  }
}
const CABEZA = `attribute vec4 aP, aE, aD, aK; uniform vec3 uLlega; float luzC, prC; vec3 giraC(vec3 v, vec3 e, float a){ float c = cos(a), s = sin(a); return v*c + cross(e, v)*s + e*dot(e, v)*(1. - c); }`;
const MUEVE = `{ float z = aP.w < .5 ? uLlega.x : aP.w < 1.5 ? uLlega.y : uLlega.z, l10 = floor(aK.x/10. + .001), t0 = aK.x - l10*10., k = clamp((z - t0)/max(aK.y - t0, .001), 0., 1.); k = k*k*(3. - 2.*k); k += .07*sin(k*3.14159)*k*step(.05, abs(aE.w)); luzC = l10*.1; prC = clamp((z - aK.z)/max(aK.w - aK.z, .001), 0., 1.);
  if (aE.w > 50.) { // un abanico: se cierra a la mitad alrededor de su pie, como un abanico chico, y al llegar se abre
    vec3 q = transformed - aP.xyz; float r = length(q.xy)*mix(aD.w, 1., k), th = atan(q.x, q.y), ab = th*mix(.44, 1., k); transformed = aP.xyz + vec3(sin(ab)*r, cos(ab)*r, q.z + (1. - k)*th*.2);
  } else transformed = aP.xyz + giraC((transformed - aP.xyz)*mix(aD.w, 1., k), aE.xyz, aE.w*(1. - k)) + aD.xyz*(1. - k);
#ifdef USE_COLOR
  if (aE.w < 50.) vNormal = normalize(normalMatrix*giraC(normal, aE.xyz, aE.w*(1. - k)));
#endif
  }`;
const BRILLO = `if (vLuz.x > .01) { float pulso = .93 + .07*sin(uTiempo*1.1 - vLuz.z*.55), q = vLuz.x*vLuz.y; outgoingLight = mix(outgoingLight, diffuseColor.rgb*pulso*mix(1.12, 1.5, uNoche), clamp(q*mix(.55, 1., uNoche), 0., 1.)); }`;

/** Los halos de lo que se enciende: `l`, [x, y, z, radio, campamento, desde, color, fuerza de día]. Una llamada; apagados no se dibujan. */
export function halosDeCampo(l) {
  const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1), q = new T.Color(); g.index = b.index; g.setAttribute('position', b.attributes.position);
  g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(l.flatMap((h) => h.slice(0, 4))), 4)); g.setAttribute('cual', new T.InstancedBufferAttribute(new Float32Array(l.flatMap((h) => [h[4], h[5], h[7] ?? 0])), 3)); g.setAttribute('tinte', new T.InstancedBufferAttribute(new Float32Array(l.flatMap((h) => q.set(h[6]).toArray())), 3)); g.instanceCount = l.length;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U },
    vertexShader: 'attribute vec4 en; attribute vec3 cual, tinte; varying vec2 vP; varying vec3 vC; uniform vec3 uLlega; uniform float uTiempo, uNoche; void main(){ vP = position.xy*2.; float z = cual.x < .5 ? uLlega.x : cual.x < 1.5 ? uLlega.y : uLlega.z; vC = tinte*smoothstep(cual.y, cual.y + .25, z)*mix(cual.z, 1., uNoche)*(.93 + .07*sin(uTiempo*1.3 + en.x)); vec4 p = modelViewMatrix*vec4(en.xyz, 1.); p.xy += position.xy*en.w*2.; p.z += .5; gl_Position = projectionMatrix*p; }',
    fragmentShader: 'varying vec2 vP; varying vec3 vC; void main(){ float a = pow(max(1. - length(vP), 0.), 2.2); gl_FragColor = vec4(vC*a, 1.); }',
  }));
  m.frustumCulled = false; m.renderOrder = 20; m.layers.set(1); return m;
}
