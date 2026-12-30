// (661, 663) Las luces fijas y el hilo de luz, para los sombreadores: el verde de siempre o, en una fiesta, dos colores que se turnan y otro por encima de cierta altura. Toma el lugar de ../lumbres.js.
import { Vector3, Vector4 } from 'three';

/** Las luces fijas de este mundo, además de los faroles: [x, y, z, alcance]. Los faroles de la playa (orilla-playa.js) y el del espantapájaros (espantajo.js). Alumbran la arena, los botones y el maíz sin gastar una lámpara. El último, solo mientras hay milpa (`uMilpa`). */
const FIJAS = [[-76.6, 2.2, -46.9, 8.5], [-42.3, 3.25, -43.5, 8.5], [-70.2, 1.3, -45.6, 6.5], [-62.6, 1.3, -44.6, 6.5], [-85.4, 1.2, -48.2, 6.5], [19.14, 4.57, 88.82, 8.5]], n = (v) => v.toFixed(2);
/** Lo que necesita declarado. */
export const DECLARA = 'uniform float uMilpa;';
export const LUMBRES = /* glsl */ `
  if ((vMundo.x < -40. && vMundo.z < -34.) || (vMundo.x > 10. && vMundo.x < 28. && vMundo.z > 80. && vMundo.z < 98.)) {
    const vec4 F[${FIJAS.length}] = vec4[${FIJAS.length}](${FIJAS.map((q) => `vec4(${q.map(n).join(',')})`).join(', ')});
    for (int k = 0; k < ${FIJAS.length}; k++) {
      vec3 l = F[k].xyz - vMundo; float d = length(l), al = k == ${FIJAS.length - 1} ? F[k].w*uMilpa : F[k].w;
      if (d < al) { float a = 1. - d/al; suma += vec3(1., .56, .22)*a*a*(.35 + .65*max(dot(nl, l/d), 0.))*1.5; }
    }
  }`;
/** Lo que se suma a los valores que comparten los sombreadores (materiales.js: `U`). `uHiloA` y `uHiloB`: los dos colores; en `w`, cuánto mandan y en qué paso van. `uHiloC`: el de arriba, y desde qué altura.
 * (667) `uLlega`: cuánto va encendido cada campamento, el taller, la palma y la cumbre (llegadas.js); `uMano`: dónde tiene «Tú» la mano con que jala el hilo, y cuánto se ve. */
export const PROPIOS = { uMilpa: { value: 0 }, uAsiento: { value: null }, uFlor: { value: new Vector4() }, uSombra: { value: 0 }, uLlega: { value: new Vector3() }, uMano: { value: new Vector4() }, uHiloA: { value: new Vector4(0, 0, 0, 0) }, uHiloB: { value: new Vector4(0, 0, 0, 0) }, uHiloC: { value: new Vector4(0.3, 1, 0.6, 999) } };
/** `hilado(v, s, y)`: el verde `v` como va hoy; `s`, a lo largo del hilo; `y`, la altura. */
export const HILADO = /* glsl */ `
uniform vec4 uHiloA, uHiloB, uHiloC;
vec3 hilado(vec3 v, float s, float y){ vec3 h = mix(uHiloA.rgb, uHiloB.rgb, smoothstep(.44, .56, abs(fract(s + uHiloB.w) - .5)*2.)); h = mix(h, uHiloC.rgb, smoothstep(-1.2, 1.2, y - uHiloC.w)); float l = max(max(v.r, v.g), v.b); return mix(v, h*l, uHiloA.w); }
`;
