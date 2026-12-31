// (836) En la tortuga, lo que sube por el camino en un recuerdo es una tortuguita de luz: rema, y va dejando el rastro de sus aletas encendido, como brilla el mar cuando algo pasa de noche. Toma el lugar de
// ../recuerdo-mundo.js.
import * as T from 'three';
import { brasa, deLejos } from './brasa.js';
import { enLargo, largos } from './terreno.js';

const { floor, max, min } = Math, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>', O = 'float o(vec2 p, vec2 c, vec2 r, float a){ p -= c; float s = sin(a), k = cos(a); p = vec2(p.x*k + p.y*s, p.y*k - p.x*s); return length(p/r); }';
/** Acostado sobre el camino en el metro `s`, mirando hacia arriba. */
const f = new T.Vector3(), r = new T.Vector3(), n = new T.Vector3(), arriba = new T.Vector3(0, 1, 0), m4 = new T.Matrix4();
function tendido(/** @type {number} */ s, /** @type {number} */ talla, /** @type {number} */ L, sobre = 0.2) {
  const a = enLargo(max(0, s - 0.8)).p, b = enLargo(min(L, s + 0.8)).p, p = a.clone().lerp(b, 0.5);
  f.subVectors(b, a).normalize(); r.crossVectors(f, arriba).normalize(); n.crossVectors(r, f);
  return m4.makeBasis(r.clone().multiplyScalar(talla), f.clone().multiplyScalar(talla), n).setPosition(p.addScaledVector(n, sobre));
}
export function sube(/** @type {any} */ v) {
  const G = new T.Group(), L = largos.at(-1), CADA = 1.15, N = floor(L / CADA), estela = brasa(v), u = { uHasta: { value: 0 }, uQueda: { value: 0 }, uT: { value: 0 }, uGordo: { value: 1 } }, g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), M = new Float32Array(N * 16), dato = new Float32Array(N);
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  for (let i = 0; i < N; i++) { const s = (i + 0.7) * CADA; tendido(s, 2.9, L).toArray(M, i * 16); dato[i] = s; }
  g.setAttribute('dato', new T.InstancedBufferAttribute(dato, 1));
  g.instanceCount = N;
  const ib = new T.InstancedInterleavedBuffer(M, 16);
  for (let i = 0; i < 4; i++) g.setAttribute(`m${i}`, new T.InterleavedBufferAttribute(ib, 4, i * 4)); // un `mat4` por copia, en cuatro columnas
  const luz = (/** @type {any} */ mas) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: u, ...mas });
  // El rastro de una tortuga en la arena: dos comas por remada, una de cada lado, y la raya de la colita en medio.
  const rastro = new T.Mesh(g, luz({
    vertexShader: `attribute vec4 m0, m1, m2, m3; attribute float dato; uniform float uHasta, uQueda, uT, uGordo; varying vec2 vP; varying float vA, vN;
      void main(){ float d = uHasta - dato, nace = smoothstep(.6, 2.4, d); vN = exp(-max(d, 0.)*.16); vP = position.xy*2.; vA = nace*uQueda*(.80 + .20*sin(uT*1.7 - dato*.55)); float k = mix(1., uGordo, .75)*(1. + .25*vN);
        gl_Position = projectionMatrix*viewMatrix*mat4(m0, m1, m2, m3)*vec4(position.x*k, position.y, 0., 1.); }`,
    fragmentShader: `varying vec2 vP; varying float vA, vN; ${O}
      void main(){ vec2 p = vec2(abs(vP.x), vP.y); float d = min(o(p, vec2(.52, .02), vec2(.36, .15), -.62), o(p, vec2(.0, .0), vec2(.05, .30), 0.)), pinta = 1. - smoothstep(.78, 1.04, d), halo = exp(-max(d - .7, 0.)*1.9)*.42;
        vec3 c = mix(vec3(.10, .62, .66), vec3(.42, 1.10, .92), smoothstep(1., .2, d)); c = mix(c, vec3(1.25, 1.5, 1.35), min(vN*1.2, 1.)*.8);
        gl_FragColor = vec4(mix(vec3(.30, 1.05, .95), c, pinta), max(pinta*.92, halo)*vA); ${FIN} }`,
  }));
  // Ella: el caparazón con sus placas, la cabeza y las cuatro aletas, que reman.
  const ella = new T.Mesh(new T.PlaneGeometry(1, 1), luz({
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy*2.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vP; uniform float uT, uQueda; uniform float uBrilla; ${O}
      void main(){ vec2 p = vec2(abs(vP.x), vP.y); float re = sin(uT*5.2), cas = o(p, vec2(0., -.05), vec2(.34, .42), 0.), cab = o(p, vec2(0., .50), vec2(.13, .16), 0.), al = o(p, vec2(.50, .20 - .10*re), vec2(.34, .11), -.55 - .42*re), at = o(p, vec2(.30, -.48), vec2(.18, .085), -.95 + .3*re);
        float d = min(min(cas, cab), min(al, at)), pinta = 1. - smoothstep(.90, 1.06, d), halo = exp(-max(d - .8, 0.)*2.1)*.55;
        float raya = smoothstep(.10, .03, abs(length(vec2(p.x*1.25, p.y + .05)) - .20)) + smoothstep(.05, .015, abs(p.y + .05 - .42*p.x))*step(.17, p.x) + smoothstep(.05, .015, abs(p.y + .05 + .52*p.x))*step(.17, p.x);
        vec3 c = mix(vec3(.95, 1.35, 1.2), vec3(.20, .78, .78), smoothstep(.98, .55, cas)*.75); c = mix(c, vec3(1.3, 1.5, 1.35), min(raya, 1.)*step(cas, .94)*.8);
        gl_FragColor = vec4(mix(vec3(.35, 1.1, 1.), c, pinta), max(pinta, halo)*uBrilla); ${FIN} }`,
    uniforms: { ...u, uBrilla: { value: 0 } },
  }));
  for (const [o, orden] of /** @type {const} */ ([[rastro, 20], [ella, 22]])) { o.frustumCulled = o.visible = false; o.renderOrder = orden; o.layers.set(1); }
  ella.matrixAutoUpdate = false;
  const mide = deLejos(ella, 2.4);
  G.add(rastro, estela, ella);
  return Object.assign(G, {
    /** `queda`: cuánto alumbra el rastro ya dejado, aunque ella se haya ido. `sobre`: cuánto se alza para pasar por encima de quien esté en el camino. */
    pon(/** @type {number} */ s, /** @type {number} */ brilla, /** @type {number} */ t, queda = 0, sobre = (/** @type {number} */ _m) => 0) {
      estela.pon(s - 1.2, brilla * 0.8, t, queda, sobre);
      const k = mide(enLargo(max(0, s)).p);
      ella.visible = brilla > 0.002;
      if (ella.visible) { ella.matrix.copy(tendido(s, 3.1 * k, L, 0.55 + sobre(s))); ella.matrixWorldNeedsUpdate = true; }
      ella.material.uniforms.uBrilla.value = min(1, brilla);
      rastro.visible = queda > 0.002;
      u.uHasta.value = s; u.uGordo.value = k; u.uQueda.value = queda; u.uT.value = t;
    },
    destruye() { estela.destruye(); G.removeFromParent(); g.dispose(); rastro.material.dispose(); ella.geometry.dispose(); ella.material.dispose(); },
  });
}
