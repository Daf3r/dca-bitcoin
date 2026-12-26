// (661) El hilo de luz, para los sombreadores: el verde de siempre o, en una fiesta, dos colores que se turnan y otro por encima de cierta altura. Toma el lugar de ../lumbres.js.
import { Vector4 } from 'three';

/** Las luces fijas de este mundo, además de los faroles: aquí, ninguna. */
export const LUMBRES = '';
/** Lo que se suma a los valores que comparten los sombreadores (materiales.js: `U`). `uHiloA` y `uHiloB`: los dos colores; en `w`, cuánto mandan y en qué paso van. `uHiloC`: el de arriba, y desde qué altura. */
export const PROPIOS = { uHiloA: { value: new Vector4(0, 0, 0, 0) }, uHiloB: { value: new Vector4(0, 0, 0, 0) }, uHiloC: { value: new Vector4(0.3, 1, 0.6, 999) } };
/** `hilado(v, s, y)`: el verde `v` como va hoy; `s`, a lo largo del hilo; `y`, la altura. */
export const HILADO = /* glsl */ `
uniform vec4 uHiloA, uHiloB, uHiloC;
vec3 hilado(vec3 v, float s, float y){ vec3 h = mix(uHiloA.rgb, uHiloB.rgb, smoothstep(.44, .56, abs(fract(s + uHiloB.w) - .5)*2.)); h = mix(h, uHiloC.rgb, smoothstep(-1.2, 1.2, y - uHiloC.w)); float l = max(max(v.r, v.g), v.b); return mix(v, h*l, uHiloA.w); }
`;
