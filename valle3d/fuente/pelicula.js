// (484) La película del ascenso (app/static/pelicula-3d.js) en el valle: por dónde va la cámara, las banderas que suben al pasar por un
// campamento y las chispas de cada etapa. Aquí no hay reloj ni historia: quien la cuenta dice hasta dónde va «Tú» y qué toma toca.
import * as T from 'three';
import { U } from './materiales.js';
import { enLargo, largos } from './terreno.js';
import { mezcla, paso, semilla, tabla, tope } from './util.js';

const FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>', L = largos.at(-1), ANCHO = 16;
/** El centro del camino alrededor de cada metro: la cámara sube con él y no detrás de cada curva. */
let ejes = null;
function eje(s) {
  ejes ??= Array.from({ length: Math.ceil(L) + 2 }, (_, i) => {
    const c = new T.Vector3();
    let n = 0;
    for (let k = -ANCHO; k <= ANCHO; k += 1.5) { const p = 1 - Math.abs(k) / (ANCHO + 1); c.addScaledVector(enLargo(tope(i + k, 0, L)).p, p); n += p; }
    return c.divideScalar(n);
  });
  const v = tope(s, 0, L), i = Math.floor(v);
  return ejes[i].clone().lerp(ejes[i + 1], v - i);
}
/** Por qué lado va la cámara a cada metro. Al llegar a la cabaña y a la torre se pone a la derecha y, al pasar, a la izquierda: así él las tapa lo menos posible. */
const GIRO = tabla([[0, -0.12], [24, 0.06], [48, 0.32], [59, 0.33], [81, -0.1], [92, 0], [110, 0.24], [133, -0.1], [152, -0.06], [L, -0.12]]);
/** La cámara que acompaña a «Tú» a `s` metros de la salida, siempre por delante de la ladera: por ahí no la tapa ningún pino. `as`: ancho entre alto. */
export function acompana(s, as) {
  const c = eje(s), giro = GIRO(s), sube = 0.21, d = 44, o = c.clone();
  // A lo ancho, «Tú» va un poco a la derecha: a la izquierda está la cifra. De pie se abre más, para que se vea el camino que lleva y el que falta.
  const ancha = paso(0.8, 1.4, as);
  o.x -= 4 * ancha + 0.5;
  o.y += mezcla(5.6, 4.6, ancha);
  return { p: new T.Vector3(o.x + Math.sin(giro) * Math.cos(sube) * d, o.y + Math.sin(sube) * d, o.z + Math.cos(giro) * Math.cos(sube) * d), o, fov: mezcla(tope(24 / as, 30, 50), 30, ancha), aire: 0.3 };
}
/** El primer día espera a estos metros de la salida: justo pasado el farol, que si no quedaría delante de él. */
export const PIE = 3.4;
/** El principio: la plaza, con «Tú» al pie del camino. A lo ancho queda cielo a la izquierda, donde van el día y el saldo. */
export function salida(as, s) {
  const ancha = paso(0.8, 1.4, as), va = (enLargo(tope(s, PIE, 30)).p.x - enLargo(PIE).p.x) * mezcla(1, 0.45, ancha); // al echar a andar, la cámara va con él
  return { p: new T.Vector3(mezcla(-17, -24, ancha) + va, 10.5, 141), o: new T.Vector3(mezcla(-20, -30.6, ancha) + va, mezcla(7, 6.5, ancha), 100), fov: mezcla(tope(24 / as, 34, 50), 34, ancha), aire: 0.3 };
}

/** Las chispas de una etapa y, más grandes, las de un campamento: salen del suelo, suben y se apagan solas. */
export function chispas(alto) {
  const n = 90, az = semilla(84), k = new Float32Array(n * 4), u = { uAlto: alto, uDe: { value: new T.Vector3() }, uEdad: { value: 9 }, uTalla: { value: 1 } }, g = new T.BufferGeometry();
  for (let i = 0; i < n * 4; i++) k[i] = az();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('k', new T.BufferAttribute(k, 4));
  const m = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, ...u },
    vertexShader: `attribute vec4 k; uniform vec3 uDe; uniform float uEdad, uTalla, uAlto; varying float vA, vC;
      void main(){ float t = uEdad - k.z*.9, v = clamp(t/(1.5 + k.w*1.3), 0., 1.), a = k.x*6.2832 + v*1.7*(k.w - .5), r = (.7 + 1.9*k.y)*uTalla*(.45 + .75*sqrt(v));
        vec3 p = uDe + vec3(cos(a)*r, .3 + (1.4 + 5.2*k.w)*uTalla*(1. - (1. - v)*(1. - v)), sin(a)*r*.7 + .6);
        vA = step(0., t)*smoothstep(0., .12, v)*(1. - smoothstep(.55, 1., v)); vC = k.y; vec4 q = viewMatrix*vec4(p, 1.);
        gl_Position = projectionMatrix*q; gl_PointSize = uAlto*projectionMatrix[1][1]*(.15 + .18*k.x)*sqrt(uTalla)*2.2/-q.z; }`,
    fragmentShader: `varying float vA, vC; void main(){ float r = length(gl_PointCoord*2. - 1.), n = smoothstep(.5, .16, r), h = smoothstep(1., .1, r); vec3 c = mix(vec3(1., .62, .16), vec3(1., .84, .42), vC); gl_FragColor = vec4(mix(c, vec3(1., .9, .6), n), max(n, h*h*.5)*vA); ${FIN} }`,
  }));
  m.frustumCulled = m.visible = false;
  m.renderOrder = 23;
  m.layers.set(1);
  return Object.assign(m, {
    /** Saltan en `p`; `talla`: 1, una etapa; más, un campamento. */
    salta(p, talla) { u.uDe.value.copy(p); u.uTalla.value = talla; u.uEdad.value = 0; m.visible = true; },
    va(dt) { if (m.visible && (u.uEdad.value += dt) > 3.8) m.visible = false; },
  });
}
