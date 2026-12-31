// (651) La ficha del reino. Qué es cada cosa, en ../mundo.js.
import { DE_PASO } from '../../../app/static/gato.js';
import { trae } from './cocido.js';
import { LUNA_APAGADA } from './luna-apagada.js';
import { PATIO } from './suelo-puerta.js';
import { mezcla, paso } from './util.js';

export { enCampo } from './campo-plano.js';
/** (868) Aquí los pinos son abetos y los árboles redondos, robles (arboleda.js). */
export const DE_CUENTO = true;
export const ARBOLES_LIBRERIA = null;
export const SEPARA_RAICES = [[25.378, 84.925, 9, 0], [34.22, 83.827, 1, 0]];
export const prepara = () => trae('reino');
export const CABLE_ARRIBA = [50, 32];
/** Una sola torre: la línea es corta, y la segunda quedaba pegada a la estación de arriba y la tapaba. Así el cable sube siempre y libra la ladera como en el valle de siempre. */
export const POSTES = [[0.42, 8]];
/** (860) El agua del reino: la laguna de guijas es del valle. */
export const MAR = { luna: LUNA_APAGADA, cabeza: '', borde: '', fondo: '', espuma: '' };
export { AIRE, CAMINO } from './aire.js';
export { AHORRA, ALTO_ABAJO, ALTO_ANDEN, ASIENTO, CEDE_EL_PASO, CUMULOS, ENCUADRE, NO_TAPA, RUTA_GLOBO, VECINDAD, VISTAS } from '../mundo.js';
export const ROTULOS = { c100k: [-3.3, 2.6], c1M: [3.9, -2.5], b1M: [-7.7, 9.6], cima: [-5.8, 5] };
/** Desde el balcón, la bandera quedaba detrás del saldo: se mira más a la izquierda. */
export const TELE = { alto: 1048, paseo: { cumbre: [1.18, 0, -6.5] } };
/** (711) La del velero de la maqueta: al naciente el cerro llega casi al borde, así que navega por detrás, donde el agua es ancha. */
export const VUELTA_VELERO = [83, -62, 13, 18];
/** En un teléfono, los de los campamentos no caben a la izquierda: se corren adentro. */
export const acomodaRotulo = (k, q, an) => {
  if (an >= 600 || !/^c/.test(k)) return q;
  const x = k === 'cima' ? Math.min(141, Math.max(112, an * 0.362)) : 99;
  // La del segundo, un poco más: con «10M», en los más bajitos llegaba a la gárgola de la torre (657).
  return [Math.max(q[0] + (k === 'c1M' ? 5 : 0), x), k === 'cima' && q[0] < x - 6 ? q[1] - 21 : q[1]];
};
export const LETREROS = { entre: 9, cerca: 6, lejos: 6, lados: [1.5, 1.9, 2.4], junto: [1.5, 2, 2.5, 3.1], aire: 1.42, cae: (d) => Math.max(0, d - 0.35) * 6,
  // (652) Casi siempre por el lado de adentro. Que cada uno pise firme, no toque nada y se vea entero lo comprueba tests/la_subida.mjs.
  sobre: [[111.4, -2.1, 0.06], [118.4, -2.1, 0.03], [128.9, 2.1, 0.05], [138, -1.7, 0.37], [149.1, -1.7, 0.37], [159.8, 1.9, 0.03], [166.2, 1.7, 0.37], [172.5, -1.7, 0.37], [179.6, 1.7, 0.38],
    [186.6, 1.9, 0.43], [192.9, 2.1, 0.14], [199.2, 2.1, 0.02], [205.5, 1.9, 0.43], [211.8, 2.1, 0.05], [218.1, 1.9, 0.44], [225.8, 2.1, -0.01], [232.1, 2.1, 0.22], [239.1, -1.7, 0.34],
    [251, -2.1, 0.03], [257.3, -2.1, 0.04], [269.9, -1.7, 0.39], [276.9, -1.9, 0.43], [283.8, -2.1, 0.09], [293.8, -2.1, 0.12], [300.1, -2.1, 0.28], [310.4, 1.7, 0.39], [315.5, 2.1, 0.14],
    [322.5, 1.7, 0.37], [330.9, 2.1, 0.23], [337.2, 2.1, 0.28], [343.5, 2.1, 0.18], [349.9, 2.1, 0.18], [356.1, -2.1, 0.1], [362.4, -2.1, 0.27], [370.1, 2.1, 0.44]],
};
export const FAROLITO = 1.12, PATAS_CUELGAN = true;
/** (669) Cuánto más tardan los tres en bajar y subir en las Gemínidas: aquí el camino mide 372 m, contra 178 del valle. */
export const BAJADA = 2.1;
/** Los tres están en su balcón, abajo de la capital: se miran desde su lado, con la bandera detrás. */
export const CUMBRE = { p: [82, 45, 44], o: [44.2, 44.4, -2.6], fov: 31 };
/** Por la izquierda no lo tapan los torreones ni las torres; solo desaparece, un paso, al cruzar cada puerta. */
export const GIRO = (L) => [[0, -0.12], [60, -0.16], [112, -0.24], [160, -0.4], [235, -0.4], [290, -0.24], [L, -0.2]], PRISA = 1.5;
/** El gato: el andén del teleférico está más abajo, y su primera puerta es la de la casa de guardia. */
export const GATO = {
  estacion: { en: [47.65, 12.75, 32, 0.35], baja: [[50.2, 12.75, 30.4], [52.8, 11.7, 27.3]], via: [] },
  pozo: { en: DE_PASO.pozo.en, baja: [[5.7, 32.35, 4.7], [8.6, 31.55, 3.4], [11.1, 27.95, 3], [9.6, 27.62, 2.5]], via: [] }, // (680) del techito al toldo de la fruta, y detrás del mostrador
  cabana: { en: [-8.3, 12.46, 39.6, 0.1], via: [[-10.4, 39.8], [-14.2, 39], [-15.2, 36.4], [-15.2, 33]], llano: 12.42 },
};
/** El huerto, delante del camino: donde estaba, ahora van las losas. Se llega por el prado. */
export const HUERTO = { x: -2.2, z: 97.2, ry: 0.04, an: 6, al: 4.8, claro: 4 }, MIRADOR_HUERTO = { p: [3, 9, 120], o: [-2.4, 2, 98], fov: 27 };
export const A_HUERTO = { es: (x, z) => x > -6.6 && x < 3 && z > 93 && z < 102, x: -16, z: 105.9, sigue: [[-10, 106], [-4.4, 104.8], [-0.1, 103.2]] };
/** Ahí está la casa de guardia, que es de la obra (murallas.js). */
export const CABANA = false;
/** La sierra nevada de detrás asomaría por los huecos de esta silueta. */
export const OTRA_DETRAS = false;
/** El árbol redondo, al otro lado de la curva: donde está el del valle de siempre taparía el de Navidad. Ahí, y delante del de Navidad, no crece nada. */
export const EN_LA_COPA = { pericos: [10.69, 10.21, 9.92], frente: 94.5 }, ALMENDRO = { en: [2.8, 97.6], pericos: [[2.95, 7.84, 98.58], [1.82, 7.59, 98.35], [4, 7.68, 98.35]], libre: [[2.8, 97.6, 3.8], [-15.4, 95.6, 3.4], [-13.7, 92.6, 4.2]] };
/** A esa distancia serían puntos sueltos junto a la bandera. La nieve del suelo y el muñeco siguen. */
export const COPOS = false;
/** Los farolitos de una meta suben por el cielo libre de la izquierda: ni sobre una bandera ni por encima de lo que dice la tarjeta del saldo. */
export const SUBEN = (i, w, t) => [mezcla(-37 + i * 2.2, -39 + i * 3.1, w ** 1.25) + 0.9 * Math.sin(t * 0.8 + i * 2), mezcla(4.5, 30 + (i % 3) * 2.6, w), mezcla(101, 30, w)];
/** (656) Las losas de la calle son más gruesas que las del prado: se sube por las gradas de la puerta grande (ladera.js), y en la plazoleta de la segunda puerta vuelven a ser delgadas. */
export const PISA = (s) => 0.28 * paso(91.6, 93, s) - 0.14 * paso(226.6, 229, s) * (1 - paso(232.8, 234.2, s));
/** (691) La rampa que llega a la terraza es la más empinada: a ras del suelo, media base quedaba dentro de ella. */
export const ALZA = (s) => 0.34 * paso(355, 360, s) * (1 - 0.5 * paso(370, 372, s));
/** Al pie de la peña la hierba se vuelve tierra pisada, y la roca del suelo no se ve: la de verdad es la peña. La ermita (campo-plano.js: `RUINA`) lleva alrededor tierra y su sombra. */
export const SUELO = {
  ...PATIO,
  roca: '0.', lascas: 'P.y > 20. || vZona.y < -.15', // (879) aquí no hay roca en el suelo: las lascas solo cuentan para la nieve y la orilla del río
  senda: 'float pis = smoothstep(.30, 1.25, sen + (hf - .5)*.55 + (fbm(P.xz*.55 + 4.) - .5)*.9); c = mix(c, mix(c, mix(vec3(.44,.36,.20), prado, .30), mix(.72, .04, roca)), pis); { vec2 e = P.xz - vec2(4.4, 60.8); e = vec2(e.x*.987 + e.y*.159, e.y*.987 - e.x*.159); float d = length(max(abs(e) - vec2(3.35, 2.95), 0.)), l = length(max(abs(e + vec2(1.6, -1.5)) - vec2(3., 2.7), 0.)); c = mix(c, vec3(.17,.27,.09), .5*smoothstep(.8, .1, d + (hf - .5)*.7)); c *= mix(.66, 1., smoothstep(0., .55, d))*mix(.70, 1., smoothstep(0., .7, l)); }',
  claro: '.7*pis',
};
/** Quién de los de falda se sienta en el suelo en este mundo: lleva un hueso más, el del regazo (huesos-de-mas.js). */
export const SE_SIENTAN = [], SOMBRAS = 49;

/** (777) Lugar que ocupa el instrumento junto al agua, medido desde el centro de la parada. */
export const TALLER_ORILLA = { orilla: 'faro', x: -3.16, z: 2.55, radio: 1.4 };
/** El vuelo de la repisa o la base del teatrillo, también para quien lleva capa. */
export const PUESTOS_PLAZA = [[-27.87, 95.64, .56], [-27.01, 94.97, .62]];
/** El farol del arranque del sendero: dónde va y, si no está en la plaza, a qué altura. */
export const FAROL_SENDA = [-19.2, 105.4];
/** (844) A dónde mira la portada del teléfono, en [x, z]. Aquí, a donde siempre. */
export const MIRA_DE_PIE = null;
/** Y dónde se paran ahí las visitas del prado, en [x, z]. Aquí, donde siempre. */
export const CLARO_DE_PIE = [-28.6, 116];
/** (851) Lo que cambia en ese prado, si no es el de siempre: lo que no se puede pisar, el palo seco y la mata de la derecha (prado.js, paseo.js). */
export const PRADO_DE_PIE = null;
