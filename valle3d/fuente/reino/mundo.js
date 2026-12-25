// (651) La ficha del reino. Qué es cada cosa, en ../mundo.js.
export { prepara } from './cocido.js';
export const CABLE_ARRIBA = [50, 32];
export const ROTULOS = { c1M: [3.9, -2.5], cima: [-5.8, 5] };
/** En un teléfono, los de los campamentos no caben a la izquierda: se corren adentro. */
export const acomodaRotulo = (k, q, an) => {
  if (an >= 600 || !/^c/.test(k)) return q;
  const x = k === 'cima' ? Math.min(141, Math.max(112, an * 0.362)) : 99;
  return [Math.max(q[0], x), k === 'cima' && q[0] < x - 6 ? q[1] - 21 : q[1]];
};
export const LETREROS = { cerca: 6, lejos: 6, lados: [1.5, 1.9, 2.4], junto: [1.5, 2, 2.5, 3.1], aire: 1.42, cae: (d) => Math.max(0, d - 0.35) * 6 };
export const FAROLITO = 1.12, PATAS_CUELGAN = true;
/** La sierra nevada de detrás asomaría por los huecos de esta silueta. */
export const OTRA_DETRAS = false;
/** Al pie de la peña la hierba se vuelve tierra pisada, y la roca del suelo no se ve: la de verdad es la peña. */
export const SUELO = {
  roca: '0.',
  senda: 'float pis = smoothstep(.30, 1.25, sen + (hf - .5)*.55 + (fbm(P.xz*.55 + 4.) - .5)*.9); c = mix(c, mix(c, mix(vec3(.44,.36,.20), prado, .30), mix(.72, .04, roca)), pis);',
  claro: '.7*pis',
};
