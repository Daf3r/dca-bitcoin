// (802) La punta de luz que sube por el camino en un recuerdo, con las chispas que deja. La usan el valle y el reino (recuerdo-mundo.js).
import * as T from 'three';
import { LETRAS } from './aire-viva.js';
import { enLargo } from './terreno.js';
import { semilla, tope } from './util.js';

const { cos, max, PI, sin } = Math, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';

/** De lejos, lo que va por el camino crece, para que se vea también desde la portada: de cerca, 1. `mide(p)`, cuántas veces más grande en el punto `p`. @param {any} m */
export function deLejos(m, hasta = 3.2) {
  const ojo = new T.Vector3();
  let hay = false;
  m.onBeforeRender = (/** @type {any} */ _r, /** @type {any} */ _e, /** @type {any} */ cam) => { ojo.setFromMatrixPosition(cam.matrixWorld); hay = true; };
  return (/** @type {any} */ p) => hay ? tope(ojo.distanceTo(p) / 46, 1, hasta) : 1;
}
/** La brasa que sube por el camino y va encendiendo: una punta de luz y las chispas que deja. Va por los metros del camino del mapa, así que ni lo corta ni lo flota. */
export function brasa(/** @type {any} */ v) {
  const N = 90, az = semilla(20260114), g = new T.BufferGeometry(), pos = new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage), k = new T.BufferAttribute(new Float32Array(N * 2), 2).setUsage(T.DynamicDrawUsage), az4 = Array.from({ length: N }, () => [az(), az(), az(), az()]);
  g.setAttribute('position', pos);
  g.setAttribute('k', k);
  const m = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uAlto: v.altoPunto, uC: { value: new T.Vector3(...LETRAS.chispa) } },
    vertexShader: 'attribute vec2 k; uniform float uAlto; varying float vA; void main(){ vA = k.y; vec4 q = modelViewMatrix*vec4(position, 1.); gl_Position = projectionMatrix*q; gl_PointSize = clamp(uAlto*projectionMatrix[1][1]*k.x/-q.z, 1., 220.); }',
    fragmentShader: `varying float vA; uniform vec3 uC; void main(){ vec2 q = abs(gl_PointCoord*2. - 1.); float r = length(q), cruz = exp(-(q.x + q.y + q.x*q.y*12.)*3.4), h = pow(max(0., 1. - r), 3.); gl_FragColor = vec4(mix(uC*vec3(1., .72, .5), vec3(1., .97, .82), 1. - smoothstep(.04, .6, r))*min(1.2, 1.6*cruz + .75*h)*vA, 1.); ${FIN} }`,
  }));
  m.frustumCulled = m.visible = false;
  m.renderOrder = 21;
  m.layers.set(1);
  const mide = deLejos(m);
  return Object.assign(m, {
    /** La punta va por el metro `s`; `v`, cuánto brilla; `sobre`, a qué altura va en cada metro: por encima de quien esté en el camino. */
    pon(/** @type {number} */ s, /** @type {number} */ v, /** @type {number} */ t, _queda = 0, sobre = (/** @type {number} */ _m) => 0) {
      m.visible = v > 0.002;
      if (!m.visible) return;
      const p = enLargo(max(0, s)).p, g = mide(p);
      pos.setXYZ(0, p.x, p.y + 0.75 + sobre(s), p.z);
      k.setXY(0, (3.6 + 0.4 * sin(t * 9)) * g, v);
      for (let i = 1; i < N; i++) {
        const [a, b, c, e] = az4[i], u = (t / (0.9 + 1.5 * a) + b) % 1, m1 = max(0, s - ((b * 13 * b + 0.4) + 3 * u) * g), q = enLargo(m1).p, w = c * 6.283;
        pos.setXYZ(i, q.x + cos(w + t * 0.5) * (0.3 + 1.1 * u) * g, q.y + 0.5 + (0.5 + 2.8 * e) * u * g + sobre(m1) * (1 - 0.6 * u), q.z + sin(w + t * 0.4) * 0.8);
        k.setXY(i, (0.22 + 0.34 * a) * g, v * sin(PI * u) ** 1.2 * (0.5 + 0.5 * sin(t * 5 + w * 3) ** 2));
      }
      pos.needsUpdate = k.needsUpdate = true;
    },
    destruye() { m.removeFromParent(); g.dispose(); m.material.dispose(); },
  });
}

