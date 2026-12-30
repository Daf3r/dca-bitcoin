// (878) Lo que se ve de cerca en una hoja y antes era un color parejo: las agujas del pino, la fibra del agave y los nervios de las copas y las matas. Es solo color y un poco de
// relieve en el sombreador de pueblo.js (`hojasMate`), sin un triángulo más, y de lejos se apaga solo para que no titile.
import { conTrama } from './texturas.js';

/** Rayas que salen del tronco hacia afuera: `f`, cuántas; `m`, lo más oscuro; `k`, cuánto aclaran. Se cuentan por la dirección y no por el ángulo: así no dejan costura. */
const rayas = (f, m, k, mas = '') => ({
  cabezaV: 'varying vec3 vHoja;', cabeza: 'varying vec3 vHoja;', vertice: 'vHoja = position;',
  color: /* glsl */ `{
      float r = length(vHoja.xz), ce = smoothstep(.075, .018, fwidth(r) + fwidth(vHoja.y)); vec2 d = vHoja.xz/max(r, .01);
      if (ce > .01) { float a = ruido(d*(${f.toFixed(1)} + r*2.2) + vHoja.y*1.1), b = ruido(d*(${(f * 2.3).toFixed(1)} + r*3.) + 9. - vHoja.y*1.7), n = smoothstep(.22, .78, a*.6 + b*.4); diffuseColor.rgb *= mix(1., ${m.toFixed(2)} + ${k.toFixed(2)}*n, ce); ${mas} }
    }`,
  normal: '',
});
const HOJA = conTrama('hoja', { k: 0.85, bulto: 0.5, escala: 1.7 });
/** @type {Record<string, { cabezaV: string, cabeza: string, vertice: string, color: string, normal: string }>} */
export const NERVIO = {
  '': { cabezaV: '', cabeza: '', vertice: '', color: '', normal: '' },
  aguja: rayas(23, 0.56, 0.92),
  // La penca lleva además su cera: un velo claro que se corre con los años.
  fibra: rayas(31, 0.70, 0.62, 'diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.25,1.22,1.32) + .025, smoothstep(.45, .75, ruido(vMundo.xz*3.1 + vMundo.y*2.3))*.55*ce);'),
  hoja: { cabezaV: '', cabeza: '', vertice: '', ...HOJA },
  // La copa de los árboles: hoja por hoja, y el tronco con su corteza. El tinte de cada árbol (verde, naranja) pintaba también el tronco: aquí se reconoce por su café y queda aparte.
  copa: {
    cabezaV: 'varying vec4 vHoja;', cabeza: 'varying vec4 vHoja;', vertice: 'vHoja = vec4(position, step(color.g*1.55, color.r));',
    color: /* glsl */ `${HOJA.color} if (vHoja.w > .5) {
      vec2 d = vHoja.xz/max(length(vHoja.xz), .01); float a = ruido(d*7. + vec2(vHoja.y*1.1, -vHoja.y*.6)), b = ruido(d*17. + vHoja.y*3.1), g = abs(ruido(d*5. + vec2(vHoja.y*2.3, vHoja.y*.4) + 7.) - .5);
      diffuseColor.rgb = mix(vec3(.085,.050,.032), vec3(.275,.175,.110), a*.62 + b*.38)*(1. - .55*smoothstep(.09, .02, g)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12,.19,.07), smoothstep(.55, .8, ruido(vMundo.xz*2.7 + vMundo.y*1.9))*.45); // y un poco de musgo
    }`,
    normal: HOJA.normal,
  },
};
