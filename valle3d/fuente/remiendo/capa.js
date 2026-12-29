// (661) La capa del rey: la colcha de mundos por la que se sube. La malla viene esculpida (moldes.js); aquí se pinta.
import { cocida, mallaCon } from './cuaja.js';
import { piel, solido } from './forma.js';
import { mate, RUIDO } from './materiales.js';
import { LUNA } from './piel.js';
import { DE_QUE, TELA } from './tela.js';
import { conTrama } from './texturas.js';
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
/** (guardianes) La sombra del que lleva el sol: cae en la capucha, del lado del otro mundo. Es más grande que él y más oscura de lo que debería; de noche tiene dos ojitos, parpadea y a ratos mira para otro lado. */
const SOMBRA_G = /* glsl */ `uniform float uSombra;
float elG(vec2 p, vec2 c, vec2 r){ return length((p - c)/r) - 1.; }
vec3 sombraG(vec3 c, vec3 P){
  if (P.x < 32. || P.x > 45. || P.y < 40. || P.y > 57. || P.z < -13. || P.z > 7.) return c;
  float s = -P.z/.979; vec2 p = vec2(P.x - 37.7 - .165*s, P.y - 47.3 - .118*s)/vec2(5.4, 6.2); float t = uTiempo; vec2 q = vec2(abs(p.x), p.y); p.x += .014*sin(p.y*5. + t*.9)*(1. - p.y);
  float d = min(elG(p, vec2(0., .38), vec2(.40, .36)), elG(q, vec2(.30, .74), vec2(.14))); d = min(d, max(abs(p.x) - mix(.78, .24, smoothstep(-1., .3, p.y)), max(-.95 - p.y - .05*sin(p.x*13. + t*.7), p.y - .3))*2.2); d = min(d, elG(q, vec2(.42, .10), vec2(.30, .11)));
  c = mix(c, mix(c*.10 + vec3(.020, .012, .055), vec3(.004, .003, .014), uNoche), smoothstep(.07, -.05, d)*mix(.90, .94, uNoche)*uSombra);
  float g = fract(t/7.3), pa = 1. - smoothstep(0., .012, g)*(1. - smoothstep(.022, .034, g)), m = .035*sin(floor(t/4.7)*2.3);
  return c + vec3(1., .74, .26)*1.5*(1. - smoothstep(-.18, .14, elG(vec2(abs(p.x - m), p.y), vec2(.150, .40), vec2(.066, .100*pa + .001))))*smoothstep(.35, .8, uNoche)*uSombra;
}`;
/** (869) Lo grande es de tela, y la tela tiene su cordoncillo. */
const TRAMA = conTrama('(ni > .5 ? CAPA_NIEVE : deQue(te.tipo))', { escala: 0.32, k: 1, bulto: 0.9, donde: '1. - hi' });
export function capaDeMundos() {
  const q = junta3([cocida(0), cocida(1)]); MALLA = { P: q.P.slice(), N: q.N.slice(), I: q.I.slice() };
  return mallaCon(q, (x, y, z, a, b, c) => [0, 0, 0, sombraEn(x, y, z, a, b, c)], mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform vec3 uLuzDe; uniform float uReloj, uTu, uNevada; ${RUIDO}\n${TELA}\n${DE_QUE}\n${SOMBRA_G}`,
    color: `vec3 P = vMundo; Tela te = remiendo(P, nm); float hf = ruido(P.xz*1.3 + P.y*.9), hn = ruido(P.xz*.31 + P.y*.17); vec3 b = te.c; float hi = te.hilo;
      // La nieve de la capucha y de los hombros. (663) La cara misma tiene que mirar algo hacia arriba: en un triángulo largo, la normal de su punta de arriba nevaba la pared.
      float ni = smoothstep(.34, .46, nm.y + (hn - .5)*.5 + (hf - .5)*.12)*smoothstep(50., 53.5, P.y + (hn - .5)*4.)*smoothstep(.06, .3, abs(normalize(cross(dFdx(P), dFdy(P))).y)); b = mix(b, mix(vec3(.72,.83,.94), vec3(.98,.99,1.), hf*.5 + .5*nm.y), ni);
      b *= mix(.30, 1., vDato.w); b = mix(b, mix(vec3(.46,.82,.60), HILO, uNoche), hi*mix(.75, .95, uNoche));
      diffuseColor.rgb = b; ${TRAMA.color}`,
    normal: `nm = normalize(nm + te.borde*.6); ${TRAMA.normal}`,
    brillo: `${LUNA} outgoingLight += HILO*(hi*(.05 + 1.05*uNoche) + te.luz*(.03 + .42*uNoche)) + te.brasa*mix(.4, 1., vDato.w); outgoingLight += diffuseColor.rgb*vec3(.55,.95,.80)*uNoche*(.30*smoothstep(-.4, .7, nm.y) + .42*smoothstep(40., 14., P.y)*smoothstep(-.6, .5, nm.z) + 1.3*exp(-pow(length(P - vec3(25.4,48.6,8.))/5.5, 2.))); outgoingLight = sombraG(outgoingLight, vMundo);`,
  }));
}
/** Lo alto de la capa en ese punto: se baja hasta tocarla. */
export const sobre = (x, z, y = 34) => { for (let i = 0; i < 400 && y > 2; i++) { const d = piel(x, y, z); if (d < 0.05) break; y -= Math.max(0.06, d * 0.6); } return y < 9 ? Math.max(y, altura(x, z)) : y; };
