// (650) La ficha del valle de siempre: lo que cambia de un mundo a otro y cabe en un renglón. Cada mundo trae la suya (`<mundo>/mundo.js`; cómo se elige, en
// mundos.mjs). Lo grande va en sus propios archivos: `monte.js` (la montaña y su camino), `ladera.js` (lo que se levanta en ella) y los demás.

import { mezcla } from './util.js';

/** (773) El pino y el árbol redondo que en el valle quedaban dentro de la librería. Los otros mapas ya despejan ese rincón. */
export const ARBOLES_LIBRERIA = [[-23.4, 83.3], [-20.1, 83.2]];
/** Sitios del sembrado que al tocar tierra rozarían al vecino. X, Z y separación en centímetros. */
export const SEPARA_RAICES = [[25.378, 84.925, 3, 0]];
/** (868) Los pinos y los árboles redondos: ¿abetos delgados y robles de tronco torcido? (arboleda.js) */
export const DE_CUENTO = false;
/** Hay que traer algo antes de armar el valle (unas mallas): aquí, nada. */
export const prepara = async () => {};
/** El teleférico: dónde queda su estación de arriba. */
export const CABLE_ARRIBA = [39.2, 31.6];
/** Sus torres: cuánto del recorrido (0 abajo, 1 arriba) y cuánto levantan el cable. */
export const POSTES = [[0.41, 7.7], [0.73, 9.2]];
/** Y cuánto queda su andén de arriba sobre el suelo. */
export const ALTO_ANDEN = 0.35;
/** (661) Y el de abajo, sobre el suelo: más bajo, la cabina roja se metía en la ladera al llegar (561). */
export const ALTO_ABAJO = 2.6;
/** Los rótulos de la escena: metros a la derecha de la pantalla y hacia arriba, desde su campamento. */
export const ROTULOS = { c100k: [-3.3, 2.6], c1M: [-2.9, 4.3], b1M: [0, 3], cima: [-4.4, 5.4] };
/** Dónde queda un rótulo, si en este mundo hay que correrlo: [x, y] en la pantalla de `an` de ancho. `en(dx, dy)`: ese punto, a unos metros de su campamento. */
export const acomodaRotulo = (_k, q, _an, _en) => q;
/** (661) Donde el camino va de lado por la pared, la cifra de la próxima etapa busca el sitio que no lo pise; estos son los puntos, además del camino, que tampoco debe tapar. `null`: siempre al lado. @type {number[][] | null} */
export const NO_TAPA = null;
/** (661) Las vistas que aquí se miran desde otro sitio (montar.js: `VISTAS`); la que depende de la pantalla es una función. @type {Record<string, any>} */
export const VISTAS = {};
/** (866) Desde dónde se mira sentado en la cumbre (otra-orilla.js: `asiento`): el sitio, en metros desde los tres (`x` de pie, `x` acostado, `y`, `z`);
 * hacia dónde (de pie, acostado, y lo que gira en una pantalla muy ancha), cuánto se inclina y qué tan abierto (de pie y acostado). */
export const ASIENTO = [13.9, 13.9, 11.9, -6, 1, 0.63, -0.23, 0.18, 0.305, 70, 60];
/** (661) Los colores del cielo y el sitio del sol y de la luna que cambian, por hora: `{ dia: { cielo, astro: [x, y] } }` (horas.js). @type {Record<string, any>} */
export const AIRE = {}; // (873) y, por hora, los colores propios de cada mapa (horas.js y luz-del-dia.js)
/** (873) Por dónde van el sol y la luna: [hora, x, y] en puntos del lienzo de la portada. La luna, de las 19:03 a las 4:42 (28.7). */
export const CAMINO = {
  sol: [[4.7, 700, 440], [5.4, 731, 346], [6, 754, 312], [7, 808, 259], [8, 871, 199], [9, 942, 135], [10, 1011, 76], [11, 1080, 20], [12.2, 1168, -16], [13.4, 1282, -5], [14.4, 1396, 38], [15.4, 1496, 109], [16.4, 1587, 211], [17, 1626, 272], [17.8, 1642, 326], [18.35, 1648, 390], [19.05, 1650, 460]],
  luna: [[19.05, 700, 450], [19.6, 742, 334], [20.1, 776, 290], [21, 850, 219], [22.4, 968, 112], [24, 1150, -8], [25.6, 1340, 14], [27, 1500, 112], [28, 1600, 224], [28.45, 1640, 350], [28.7, 1650, 440]],
};
/** (661) Nubes de más, encima del horizonte (cielo.js: `B`). @type {number[][]} */
export const CUMULOS = [];
/** (661) Lo que se le suma al sombreador del agua (agua.js): lo que va antes de `main`, dónde se acaba, lo que tiñe el fondo y su espuma. Y lo que cambia en el color del suelo (suelo.js: `PIEL`). Aquí, el rincón de la laguna (860). */
export { MAR_LAGO as MAR } from './lago-vivo.js';
export { SUELO_LADERA as SUELO } from './ladera-viva.js';
/** (489) Dónde se busca sitio a un letrero: `entre`, metros de camino de uno a otro; `cerca`, hasta cuántos metros más arriba; `lejos`, los que puede bajar; `lados`, a cuánto del camino, y `junto`, con «Tú» parado ahí;
 * `aire`, lo menos que deja al camino, y `cae`, lo que cuesta cada metro de desnivel. `sobre`: donde el camino va sobre un muro,
 * los sitios que sí tienen piso, [metros, a qué lado y a cuánto, cuánto más alto que el camino]. */
export const LETREROS = { entre: 4.2, cerca: 2, lejos: 2, lados: [2, 2.5, 3.1], junto: [2, 2.5, 3.1, 3.8], aire: 1.6, cae: (d) => d * 0.7, sobre: [] };
/** La cumbre: a cuánto de los tres va su farolito, y si a los de los lados les cuelgan las patas de la repisa. */
export const FAROLITO = 1.75, PATAS_CUELGAN = false;
/** (666) Cuánto más tardan los tres en bajar y subir en las Gemínidas: aquí el camino mide 178 m. */
export const BAJADA = 1;
/** La vista de la cumbre, { p, o, fov }, si no basta con mirarla de frente: donde los tres quedan lejos de la bandera, caben ellos y ella. */
export const CUMBRE = null;
/** (661) ¿Se quita del espejo del agua lo que apenas se nota en él? (montar.js) */
export const AHORRA = false;
/** ¿El farolero les cede el paso a los hermanos? Donde bajan a la playa al anochecer, se cruza con ellos. */
export const CEDE_EL_PASO = false;
/** (661) La vuelta larga del globo, si la de siempre (globo.js: `LARGA`) roza algo. */
export const RUTA_GLOBO = null;
/** (661) Lo menos que abarca de alto la portada en una pantalla ancha, en las medidas del dibujo de la app: que la bandera de la cumbre quepa entera. */
export const ENCUADRE = 890;
/** (710) La tele, que mira más abajo para enseñar su letrero (tele.js). `alto`: lo menos que abarca su portada, en esas mismas medidas: lo más alto de la montaña queda con cielo encima en cualquier pantalla
 * ancha. `paseo`: las vistas que aquí se abren de otro modo que en los demás mapas (tele.js: `PASEO`). @type {{ alto: number, paseo: Record<string, number[]> }} */
export const TELE = { alto: 1048, paseo: { cumbre: [1.18, 0, -1.2] } };
/** (711) La vuelta del velero en la maqueta, por el agua del naciente: un óvalo, [x, z, radio en x, radio en z]. En cada mapa la montaña llega a otro lado de la orilla. */
export const VUELTA_VELERO = [90, -34, 6.5, 38];
/** La película: por qué lado de «Tú» va la cámara a cada metro (radianes; a la izquierda, menos), en un camino de `L` metros. Al llegar a la cabaña y a la torre se
 * pone a la derecha y, al pasar, a la izquierda: así él las tapa lo menos posible. Y cuánto aprieta el paso: con un camino más largo, más. */
export const GIRO = (L) => [[0, -0.12], [24, 0.06], [48, 0.32], [59, 0.33], [81, -0.1], [92, 0], [110, 0.24], [133, -0.1], [152, -0.06], [L, -0.12]], PRISA = 1;
/** (600) Los escondites del gato que aquí quedan en otra parte: `en`, dónde se pone, y cómo se va (escondite.js: `SALE`). */
export const GATO = {};
/** (541) El huerto de la abuela: el centro, hacia dónde mira, cuánto mide y los metros que quedan libres delante; y desde dónde se mira el día que se siembra o se corta. */
export const HUERTO = { x: -2.1, z: 80.5, ry: 0.04, an: 6, al: 4.8, claro: 2.6 }, MIRADOR_HUERTO = { p: [3.6, 9.4, 103.5], o: [-2.3, 2.5, 81], fov: 27 };
/** Por dónde se llega a él, si no es por donde se va a la biblioteca (camina.js: `RAMALES`). */
export const A_HUERTO = null;
/** Si en el primer descanso hay una cabaña de madera (fondos.js le hace la ventana de atrás). */
export const CABANA = true;
/** La montaña nevada de detrás, a la derecha. */
export const OTRA_DETRAS = true;
/** (868) En la copa del árbol grande de cada mapa (arbol-plaza.js): a qué alto se posan los tres pericos y hasta dónde sale por el frente, donde se enreda la piscucha. Medido con un rayo. */
export const EN_LA_COPA = { pericos: [10.11, 9.96, 9.5], frente: 94.45 };
/** (654) El árbol redondo de la plaza: dónde está, dónde se posan los pericos en él y lo que le deja libre lo sembrado, [x, z, radio]. */
export const ALMENDRO = { en: [-15.4, 95.6], pericos: [[-15.25, 7.8, 96.58], [-16.38, 7.56, 96.35], [-14.2, 7.65, 96.35]], libre: [[-15.4, 95.6, 3.4]] };
/** (654) Si en diciembre se ven caer copos en la cumbre. */
export const COPOS = true;
/** (654) Por dónde suben los farolitos de una meta: el `i`, en el segundo `t`, cuando va por `w` (de 0 a 1). */
export const SUBEN = (i, w, t) => [mezcla(-37 + i * 2.2, 2 + i * 3.4, w ** 1.25) + 1.3 * Math.sin(t * 0.8 + i * 2), mezcla(4.5, 47 + (i % 3) * 4, w), mezcla(101, 30, w)];
/** (659) Si ahí hay algo levantado en el prado, y no se siembra encima: `(x, z, r) → ¿estorba?`. */
export const enCampo = (_x, _z, _r) => false;
/** (656) Cuánto más alto que el sendero se pisa a `s` metros de camino, donde va sobre losas más gruesas. */
export const PISA = (_s) => 0;
/** (691) Lo que se alza «Tú» con su base donde la cuesta se la taparía. Solo él: los demás no llevan base. */
export const ALZA = (_s) => 0;
/** (668) Dónde se paran unos vecinos de los que llegan, si las casas de este mundo los taparían: los gemelos, a lo ancho del valle; la florista, desde el medio de su puesto (vecindad.js). */
export const VECINDAD = { gemelo: -39.6, gemela: -36.2, florista: 0.05 };
/** Quién de los de falda se sienta en el suelo en este mundo: lleva un hueso más, el del regazo (huesos-de-mas.js). */
export const SE_SIENTAN = [];
/** Cuántas sombras de contacto hacen falta: los de siempre y los invitados. Donde viven los diez, además, las suyas (720). */
export const SOMBRAS = 23;

/** (777) Lugar que ocupa el instrumento junto al agua, medido desde el centro de la parada. */
export const TALLER_ORILLA = { orilla: 'molino', x: 5.08, z: 2.64, radio: 1.98 };
/** El vuelo de la repisa o la base del teatrillo, también para quien lleva capa. */
export const PUESTOS_PLAZA = [[-34.85, 94.76, .75]];
/** El farol del arranque del sendero: dónde va y, si no está en la plaza, a qué altura. */
export const FAROL_SENDA = [-19.2, 105.4];
/** (844) A dónde mira la portada del teléfono, en [x, z]. Aquí, a donde siempre. */
export const MIRA_DE_PIE = null;
/** Y dónde se paran ahí las visitas del prado, en [x, z]. Aquí, donde siempre. */
export const CLARO_DE_PIE = [-28.6, 116];
/** (851) Lo que cambia en ese prado, si no es el de siempre: lo que no se puede pisar, el palo seco y la mata de la derecha (prado.js, paseo.js). */
export const PRADO_DE_PIE = null;
