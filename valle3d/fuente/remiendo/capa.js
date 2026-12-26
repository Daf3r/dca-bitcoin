// (661) La capa del rey: la colcha de mundos por la que se sube. La malla viene esculpida (moldes.js); aquí se pinta.
import { cocida, mallaCon } from './cuaja.js';
import { piel, solido } from './forma.js';
import { mate, RUIDO } from './materiales.js';
import { LUNA } from './piel.js';
import { TELA } from './tela.js';
import { altura } from './terreno.js';
import { tope } from './util.js';

/** Cuánta luz le llega a cada punto: lo que tiene cerca la tapa. */
export const sombraEn = (x, y, z, a, b, c) => { let s = 0; for (const h of [0.9, 2.4, 5]) s += Math.max(0, h - solido(x + a * h, y + b * h, z + c * h)) / h / 3; return Math.max(0.12, 1 - 1.15 * Math.min(1, s)); };
/** Cuánto dobla hacia afuera: el canto de una placa se gasta y brilla. */
export const canto = (f, x, y, z, a, b, c, h = 0.42) => tope((f(x - a * h, y - b * h, z - c * h) + h * 0.86) / (h * 0.62));
export const junta3 = (l) => { const r = { P: [], N: [], I: [] }; for (const q of l) { const b = r.P.length / 3; for (const v of q.P) r.P.push(v); for (const v of q.N) r.N.push(v); for (const v of q.I) r.I.push(v + b); } return r; };
/** La capa. `dato`: ¿tela verde?, nieve de la capucha, -, luz. */
/** La malla de la tela, para buscar por dónde pasa cada costura (retazos.js: puntadas). */
export let MALLA = null;
export function capaDeMundos() {
  const q = junta3([cocida(0), cocida(1)]); MALLA = { P: q.P.slice(), N: q.N.slice(), I: q.I.slice() };
  return mallaCon(q, (x, y, z, a, b, c) => [0, 0, 0, sombraEn(x, y, z, a, b, c)], mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform float uReloj, uTu, uNevada; ${RUIDO}\n${TELA}`,
    color: `vec3 P = vMundo; Tela te = remiendo(P, nm); float hf = ruido(P.xz*1.3 + P.y*.9), hn = ruido(P.xz*.31 + P.y*.17); vec3 b = te.c; float hi = te.hilo;
      // La nieve de la capucha y de los hombros. (663) La cara misma tiene que mirar algo hacia arriba: en un triángulo largo, la normal de su punta de arriba nevaba la pared.
      float ni = smoothstep(.34, .46, nm.y + (hn - .5)*.5 + (hf - .5)*.12)*smoothstep(50., 53.5, P.y + (hn - .5)*4.)*smoothstep(.06, .3, abs(normalize(cross(dFdx(P), dFdy(P))).y)); b = mix(b, mix(vec3(.72,.83,.94), vec3(.98,.99,1.), hf*.5 + .5*nm.y), ni);
      b *= mix(.30, 1., vDato.w); b = mix(b, mix(vec3(.46,.82,.60), HILO, uNoche), hi*mix(.75, .95, uNoche));
      diffuseColor.rgb = b;`,
    normal: 'nm = normalize(nm + te.borde*.6);',
    brillo: `${LUNA} outgoingLight += HILO*(hi*(.05 + 1.05*uNoche) + te.luz*(.03 + .42*uNoche)) + te.brasa*mix(.4, 1., vDato.w); outgoingLight += diffuseColor.rgb*vec3(.55,.95,.80)*uNoche*(.30*smoothstep(-.4, .7, nm.y) + .42*smoothstep(40., 14., P.y)*smoothstep(-.6, .5, nm.z) + 1.3*exp(-pow(length(P - vec3(25.4,48.6,8.))/5.5, 2.)));`,
  }));
}
/** Lo alto de la capa en ese punto: se baja hasta tocarla. */
export const sobre = (x, z, y = 34) => { for (let i = 0; i < 400 && y > 2; i++) { const d = piel(x, y, z); if (d < 0.05) break; y -= Math.max(0.06, d * 0.6); } return y < 9 ? Math.max(y, altura(x, z)) : y; };
