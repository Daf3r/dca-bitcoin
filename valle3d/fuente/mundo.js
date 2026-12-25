// (650) La ficha del valle de siempre: lo que cambia de un mundo a otro y cabe en un renglón. Cada mundo trae la suya (`<mundo>/mundo.js`; cómo se elige, en
// mundos.mjs). Lo grande va en sus propios archivos: `monte.js` (la montaña y su camino), `ladera.js` (lo que se levanta en ella) y los demás.

/** Hay que traer algo antes de armar el valle (unas mallas): aquí, nada. */
export const prepara = async () => {};
/** El teleférico: dónde queda su estación de arriba. */
export const CABLE_ARRIBA = [39.2, 31.6];
/** Los rótulos de la escena: metros a la derecha de la pantalla y hacia arriba, desde su campamento. */
export const ROTULOS = { c1M: [-2.9, 4.3], cima: [-4.4, 5.4] };
/** Dónde queda un rótulo, si en este mundo hay que correrlo: [x, y] en la pantalla de `an` de ancho. */
export const acomodaRotulo = (_k, q, _an) => q;
/** (489) Dónde se busca sitio a un letrero: `cerca`, hasta cuántos metros más arriba; `lejos`, los que puede bajar; `lados`, a cuánto del camino, y `junto`, con «Tú» parado ahí;
 * `aire`, lo menos que deja al camino, y `cae`, lo que cuesta cada metro de desnivel. */
export const LETREROS = { cerca: 2, lejos: 2, lados: [2, 2.5, 3.1], junto: [2, 2.5, 3.1, 3.8], aire: 1.6, cae: (d) => d * 0.7 };
/** La cumbre: a cuánto de los tres va su farolito, y si a los de los lados les cuelgan las patas de la repisa. */
export const FAROLITO = 1.75, PATAS_CUELGAN = false;
/** La montaña nevada de detrás, a la derecha. */
export const OTRA_DETRAS = true;
/** Lo que cambia en el color del suelo del valle (suelo.js: `PIEL`): aquí, nada. */
export const SUELO = {};
