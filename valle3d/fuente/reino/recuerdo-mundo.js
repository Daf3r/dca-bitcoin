// (809) En el reino, lo que sube por el camino en un recuerdo es la estrella del bastón de «Tú», que deja sus huellas. Toma el lugar de ../recuerdo-mundo.js.
import * as T from 'three';
import { brasa, deLejos } from './brasa.js';
import { enLargo, largos } from './terreno.js';

const { floor, max, min } = Math, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';

/** Lo que sube por el camino: huellas de osito hechas de luz, que se encienden de una en una, con la estrella que las va dejando adelante. */
export function sube(/** @type {any} */ v) {
  const G = new T.Group(), L = largos.at(-1), CADA = 1.75, N = floor(L / CADA), estrella = brasa(v), u = { uHasta: { value: 0 }, uQueda: { value: 0 }, uT: { value: 0 }, uGordo: { value: 1 } }, g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), M = new Float32Array(N * 16), dato = new Float32Array(N * 2), m4 = new T.Matrix4(), f = new T.Vector3(), r = new T.Vector3(), n = new T.Vector3(), arriba = new T.Vector3(0, 1, 0);
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  for (let i = 0; i < N; i++) {
    const s = (i + 0.7) * CADA, a = enLargo(max(0, s - 0.7)).p, b = enLargo(min(L, s + 0.7)).p, lado = i % 2 ? 1 : -1, p = a.clone().lerp(b, 0.5);
    f.subVectors(b, a).normalize();
    r.crossVectors(f, arriba).normalize();
    n.crossVectors(r, f);
    m4.makeBasis(r.clone().multiplyScalar(2.1), f.clone().multiplyScalar(2.1), n).setPosition(p.addScaledVector(r, lado * 0.56).addScaledVector(n, 0.22));
    m4.toArray(M, i * 16);
    dato.set([s, i * 2.4], i * 2);
  }
  g.setAttribute('dato', new T.InstancedBufferAttribute(dato, 2));
  g.instanceCount = N;
  // Un `mat4` por copia, en cuatro columnas.
  const ib = new T.InstancedInterleavedBuffer(M, 16);
  for (let i = 0; i < 4; i++) g.setAttribute(`m${i}`, new T.InterleavedBufferAttribute(ib, 4, i * 4));
  const huellas = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: u,
    vertexShader: `attribute vec4 m0, m1, m2, m3; attribute vec2 dato; uniform float uHasta, uQueda, uT, uGordo; varying vec2 vP; varying float vA, vN;
      void main(){ float d = uHasta - dato.x, nace = smoothstep(0., 1.6, d), nueva = exp(-max(d, 0.)*.22); vP = position.xy*2.; vN = nueva;
        vA = nace*uQueda*(.86 + .14*sin(uT*2.1 + dato.y)); float k = uGordo*nace*(1. + .55*nueva*(1. - nace) + .22*nueva);
        gl_Position = projectionMatrix*viewMatrix*mat4(m0, m1, m2, m3)*vec4(position.xy*k, 0., 1.); }`,
    fragmentShader: `varying vec2 vP; varying float vA, vN; float o(vec2 p, vec2 c, vec2 r){ return length((p - c)/r); }
      void main(){ vec2 p = vec2(abs(vP.x), vP.y); float d = min(o(p, vec2(0., -.22), vec2(.42, .34)), min(o(p, vec2(.50, .10), vec2(.17, .22)), o(p, vec2(.20, .42), vec2(.17, .23)))), pinta = 1. - smoothstep(.86, 1.04, d), halo = exp(-max(d - .8, 0.)*2.6)*.38*(1. - smoothstep(.72, 1., length(vP)));
        // Nacen blancas de tan encendidas y se quedan moradas, con su orilla de luz, sobre el oro del camino.
        vec3 c = mix(vec3(.36, .16, .80), vec3(.66, .42, 1.12), smoothstep(.95, .30, d)); c = mix(c, vec3(1.6, 1.4, 1.1), min(vN*1.25, 1.)*.85);
        gl_FragColor = vec4(mix(vec3(.95, .80, 1.25), c, pinta), max(pinta*.94, halo*1.25)*vA); ${FIN} }`,
  }));
  huellas.frustumCulled = huellas.visible = false;
  huellas.renderOrder = 20;
  huellas.layers.set(1);
  const mide = deLejos(huellas, 1.9);
  G.add(huellas, estrella);
  return Object.assign(G, {
    /** `queda`: cuánto alumbran las que ya se dieron, aunque la estrella se haya ido. */
    pon(/** @type {number} */ s, /** @type {number} */ brilla, /** @type {number} */ t, queda = 0, /** @type {((m: number) => number) | undefined} */ sobre = undefined) {
      estrella.pon(s, brilla, t, queda, sobre);
      huellas.visible = queda > 0.002;
      u.uHasta.value = s;
      u.uGordo.value = mide(enLargo(max(0, s)).p);
      u.uQueda.value = queda;
      u.uT.value = t;
    },
    destruye() { estrella.destruye(); G.removeFromParent(); g.dispose(); huellas.material.dispose(); },
  });
}
