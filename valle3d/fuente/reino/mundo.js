// (651) La ficha del reino. Qué es cada cosa, en ../mundo.js.
export { prepara } from './cocido.js';
export const CABLE_ARRIBA = [50, 32];
/** La estación de arriba queda más baja: con las torres de siempre, el cable la pasaba de largo y bajaba en picada. */
export const TORRES_ALTO = [7.7, 6.3];
export const ROTULOS = { c1M: [3.9, -2.5], cima: [-5.8, 5] };
/** En un teléfono, los de los campamentos no caben a la izquierda: se corren adentro. */
export const acomodaRotulo = (k, q, an) => {
  if (an >= 600 || !/^c/.test(k)) return q;
  const x = k === 'cima' ? Math.min(141, Math.max(112, an * 0.362)) : 99;
  return [Math.max(q[0], x), k === 'cima' && q[0] < x - 6 ? q[1] - 21 : q[1]];
};
export const LETREROS = { entre: 9, cerca: 6, lejos: 6, lados: [1.5, 1.9, 2.4], junto: [1.5, 2, 2.5, 3.1], aire: 1.42, cae: (d) => Math.max(0, d - 0.35) * 6,
  // (652) Casi siempre por el lado de adentro. Que cada uno pise firme, no toque nada y se vea entero lo comprueba tests/la_subida.mjs.
  sobre: [[111.4, -2.1, 0.06], [118.4, -2.1, 0.03], [128.9, -1.7, 0.39], [138, -1.7, 0.37], [149.1, -1.7, 0.37], [159.8, 1.9, 0.03], [166.2, 1.7, 0.37], [172.5, -1.7, 0.37], [179.6, 1.7, 0.38],
    [186.6, 1.9, 0.43], [192.9, 2.1, 0.14], [199.2, 2.1, 0.02], [205.5, 1.9, 0.43], [211.8, 2.1, 0.05], [218.1, 1.9, 0.44], [225.8, 2.1, -0.01], [232.1, 2.1, 0.22], [239.1, -1.7, 0.34],
    [251, -2.1, 0.03], [257.3, -2.1, 0.04], [269.9, -1.7, 0.39], [276.9, -1.9, 0.43], [283.8, -2.1, 0.09], [293.8, -2.1, 0.12], [300.1, -2.1, 0.28], [309.2, 1.7, 0.38], [315.5, 2.1, 0.14],
    [322.5, 1.7, 0.37], [330.9, 2.1, 0.23], [337.2, 2.1, 0.28], [343.5, 2.1, 0.18], [349.9, 2.1, 0.18], [356.1, -2.1, 0.1], [362.4, -2.1, 0.27], [370.1, 2.1, 0.44]],
};
export const FAROLITO = 1.12, PATAS_CUELGAN = true;
/** Los tres están en su balcón, abajo de la capital: se miran desde su lado, con la bandera detrás. */
export const CUMBRE = { p: [82, 45, 44], o: [44.2, 47, -2.6], fov: 30 };
/** Por la izquierda no lo tapan los torreones ni las torres; solo desaparece, un paso, al cruzar cada puerta. */
export const GIRO = (L) => [[0, -0.12], [60, -0.16], [112, -0.24], [160, -0.4], [235, -0.4], [290, -0.24], [L, -0.2]], PRISA = 1.5;
/** El gato: el andén del teleférico está más abajo, y su primera puerta es la de la casa de guardia. */
export const GATO = {
  estacion: { en: [47.65, 12.75, 32, 0.35], baja: [[50.2, 12.75, 30.4], [52.8, 11.7, 27.3]], via: [] },
  cabana: { en: [-8.3, 12.46, 39.6, 0.1], via: [[-10.4, 39.8], [-14.2, 39], [-15.2, 36.4], [-15.2, 33]], llano: 12.42 },
};
/** El castillo con su vitral y la torre de los libros. */
export const LUCE = [[29.5, 47, 42, 56, -10], [48.5, 58.5, 36, 52, -8]];
/** La sierra nevada de detrás asomaría por los huecos de esta silueta. */
export const OTRA_DETRAS = false;
/** Al pie de la peña la hierba se vuelve tierra pisada, y la roca del suelo no se ve: la de verdad es la peña. */
export const SUELO = {
  roca: '0.',
  senda: 'float pis = smoothstep(.30, 1.25, sen + (hf - .5)*.55 + (fbm(P.xz*.55 + 4.) - .5)*.9); c = mix(c, mix(c, mix(vec3(.44,.36,.20), prado, .30), mix(.72, .04, roca)), pis);',
  claro: '.7*pis',
};
