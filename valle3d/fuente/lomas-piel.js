// (873) Cómo son los cerros del otro lado del lago en este mapa: sus crestas, sus árboles y el color de la tierra. Cómo se arman, en lomas.js.
import { LEJOS } from './geometria.js';
import { lado } from './lomas.js';
import { cuchilla } from './lomas-forma.js';
import { fbm, mezcla, paso, tabla } from './util.js';

/** Cuántos se intentan sembrar, qué tan altos, qué parte es de copa redonda (en la orilla y adentro) y sus verdes. */
export const ARBOLES = { cuantos: 2600, alto: 1, copa: [0.42, 0.1], pinos: ['#2f7257', '#2a6a55', '#3a8058', '#245c4e'], copas: ['#4f8f4e', '#3f8250', '#6a9f4d', '#38784c'] };
/** Lo hondo y lo asoleado de una copa. */
export const MONTE = 'vec3(.010,.062,.056), vec3(.190,.370,.110)';
/** El potrero: zacate peinado cuesta abajo, veredas de ganado que lo cruzan, y cada pedazo con su verde. */
export const TIERRA = /* glsl */ `
      vec2 wt = w + (vec2(ruido(w*.11 + 2.), ruido(w*.11 + 31.)) - .5)*9.; wt = vec2(wt.x*.88 + wt.y*.47, wt.y*.88 - wt.x*.47); // torcido: derecho, el ruido se veía como tela a cuadros
      float g1 = ruido(wt*vec2(.42, .27)), g2 = ruido(wt*.20 + 9.), ter = sin((w.y + g2*9.)*1.6)*.5 + .5, pz = ruido(wt*vec2(.030, .055) + 17.);
      potrero = mix(vec3(.225,.375,.120), vec3(.445,.500,.180), clamp(-.15 + 1.3*pz + (g2 - .5)*.55, 0., 1.));
      if (uSeca > .004) potrero = secado(potrero, clamp(g2, 0., 1.), .72);
      potrero *= (.90 + .16*g1*claro + .07*smoothstep(.55, .95, ter)*claro)*(1. - .52*som);`;
/** Lo último: las quebradas, más hondas, y lo de atrás, más azul. */
export const REMATE = /* glsl */ `c *= mix(.62, 1.10, smoothstep(.10, .62, e))*(1. - .26*hondo);
    diffuseColor.rgb = mix(c, mix(vec3(.075,.200,.250), vec3(.245,.385,.350), cara*.6 + e*.4), .20*(1. - cerca)*(1. - .35*uSeca));`;
/** De adelante hacia atrás, y en cuáles asoman árboles por la cresta: [cresta, a qué distancia, cuántos]. */
export function sierras() {
  const volcan = tabla(LEJOS.filter((_, i) => i % 2 === 0)), quiebra = (px, s, a) => (cuchilla(px * 0.021 + s, s) * 0.6 + cuchilla(px * 0.055 + s, 3) * 0.4 - 0.5) * a; // la cresta tiene dientes, no es una curva
  const alta = (px) => (px < -20 ? mezcla(294, 330, paso(-20, -260, px)) + (fbm(px * 0.012, 2) - 0.5) * 40 * paso(-20, -200, px) : px > 1950 ? 334 - 46 * paso(1950, 2250, px) * paso(2600, 2350, px) + (fbm(px * 0.012, 5) - 0.5) * 24 : volcan(px)) - quiebra(px, 2, 7);
  const media = (px) => 366 - (fbm(px * 0.0052 + 3, 3, 3) - 0.5) * 92 - quiebra(px, 5, 9), baja = (px) => 402 - (fbm(px * 0.0068 + 11, 11, 3) - 0.5) * 66 - quiebra(px, 8, 5);
  return { asoman: [[baja, 830, 260]], hileras: [
    { cresta: lado, d: 690, fondo: 62, salto: 14, filas: 6, abre: 0.02, alza: 0.16, s: 9.2, plano: 1 },
    { cresta: baja, d: 830, fondo: 116, salto: 10, filas: 10, abre: 0.018, alza: 0.44, s: 7.7, plano: 1 },
    { cresta: media, d: 1000, fondo: 140, salto: 10, filas: 11, abre: 0.0155, alza: 0.52, s: 4.1, plano: 0.5 },
    { cresta: alta, d: 1250, fondo: 270, salto: 9, filas: 16, abre: 0.0135, alza: 0.46, s: 1.3, plano: 0 },
  ] };
}
