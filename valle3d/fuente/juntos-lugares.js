// (766) Dónde se ponen Puppy y el más chico en cada rato de los tres hermanos: junto a ellos, sin taparle la cara a nadie ni estorbar a los vecinos. Otro mapa trae los suyos (`<mundo>/juntos-lugares.js`). En un rato sin sitio se quedan los dos en el tablado de la cumbre.
import { FILA } from './juegos-base.js';
import { ACTOS } from './plaza-lugares.js';
import { caminoEntre, RATOS } from './tres-lugares.js';

/** Al prado se entra y se sale por atrás; viniendo de la plaza o del muelle, por enfrente. */
const PRADO = { llega: 'norte', desde: { siesta: { llega: 'cancha' }, plaza: { llega: 'ronda' }, pesca: { llega: 'prado' } }, en: FILA };
/** (767) Todos los juegos empiezan en la misma ronda. */
export const JUEGOS = Object.fromEntries(Object.keys(RATOS).filter((r) => RATOS[r].prado).map((r) => [r, PRADO]));
/** `en`: el sitio de cada uno, [x, z, hacia dónde mira]; `llega`: en qué cruce dejan el camino (tres-lugares.js: `PLANO`); `via`: sus últimos pasos hasta ahí; `como`: a cuál de los tres copia el más chico; `tarda`: cuánto se atrasan, si a esa hora un vecino cruza por donde pasan; `mira`, cuánto voltea Puppy para ver al gato; `antes`, cuántos segundos antes que ellos sale Puppy corriendo al prado, si está donde ellos van a pasar; `adelanta`, cuántos segundos antes que ellos se van a la cocina, que la mesa los espera. */
export const SITIO = {
  ...JUEGOS,
  ...Object.fromEntries(Object.entries(ACTOS).map(([r, { en, desde, antes }]) => [r, { desde, seVa: antes, en: { peluche: en.peluche, peque: en.peque } }])),
  pesca: { llega: 'milpa', como: 'camisita', en: { peluche: [35.6, 101.3, 2.3], peque: [33.1, 101.2, 2.2] }, via: { peluche: [[32, 104]], peque: [] } },
  escuela: { llega: 'escuela', como: 'camisita', en: { peluche: [17.3, 83.5, -0.3], peque: [21.4, 81, -0.5] }, via: { peluche: [], peque: [[18.4, 81.9]] } },
  cartero: { antes: 9, llega: 'comen', cruce: 'siesta', como: 'chiquitin', en: { peluche: [-28.1, 109.9, -0.5], peque: [-26.1, 110.8, -0.4] } },
  libreria: { adelanta: 80, llega: 'arranque', como: 'chiquitin', en: { peluche: [-11.6, 102.9, -1.25], peque: [-13.4, 104.1, -1.35] }, via: { peluche: [[-15.4, 105.4], [-12, 105.2]], peque: [[-15.6, 104.7]] } },
  siesta: { tarda: 40, llega: 'comen', cruce: 'siesta', como: 'camisita', en: { peluche: [-38.4, 105.3, 0.3], peque: [-38.6, 108.6, 0.9] }, via: { peluche: [[-35.2, 100.6], [-35.4, 104.8]], peque: [[-35.2, 100.6], [-35.6, 104.2], [-37.2, 106.4]] } },
  gato: { mira: 2.44, antes: 9, llega: 'cuesta', como: 'camisita', en: { peluche: [21.4, 77.6, 0.3], peque: [25.7, 76.9, -0.3] }, via: { peluche: [], peque: [[23.6, 78]] } },
};
/** Los ratos con sus sitios, para preguntarle el camino a tres-lugares.js. */
export function conEllos(SITIO, RATOS) {
  return Object.fromEntries(Object.entries(SITIO).map(([r, { llega, en, desde, cruce = llega, via = {} }]) => [r, { ...RATOS[r], llega, cruce, desde, estan: en, entra: Object.fromEntries(Object.keys(en).map((q) => [q, via[q] ?? []])), sale: Object.fromEntries(Object.keys(en).map((q) => [q, [...(via[q] ?? [])].reverse()])) }]));
}
export const R = conEllos(SITIO, RATOS);
/** Por dónde va `q` de un sitio a otro: un rato o un cruce (`detras`, `bodega`). */
export const caminoSuyo = (de, a, q) => caminoEntre({ ...R, [a]: R[a] ?? { entra: [] } }, de, a, q);
