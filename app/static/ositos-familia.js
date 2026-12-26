// (574) El osito de cada quien: a quién se puede escoger, de qué color se viste y dónde vive. Lo comparten la ventana de «Tu cuenta» (osito-mio.js), los
// rótulos (paisaje-3d.js) y el valle (valle3d/fuente). El servidor solo conoce los nombres cortos (`server.py`: OSITOS, ROPAS, CASAS).

/** Los vecinos del pueblo que puede escoger alguien de la casa. @type {Record<string, string>} */
export const OSITOS = {
  panadera: 'la panadera', abuela: 'la abuela', maestra: 'la maestra', osezna: 'la osezna', osezno: 'el osezno', cartero: 'el cartero', musico: 'el músico', globero: 'el globero', pescador: 'el pescador',
};
/** El color de su ropa: cómo se llama y su tono (vacío: la de siempre). @type {Record<string, [string, string]>} */
export const ROPAS = {
  suya: ['La de siempre', ''], rojo: ['Roja', '#d9473a'], rosa: ['Rosada', '#ee7ba6'], miel: ['Color miel', '#eda52f'], verde: ['Verde', '#4d9a56'],
  mar: ['Color mar', '#178a8f'], azul: ['Azul', '#3f78c4'], lila: ['Lila', '#8a66c9'], cafe: ['Café', '#8f5f3f'],
};
/** Dónde vive: el nombre de la casa. @type {Record<string, string>} */
export const CASAS = {
  panaderia: 'en la panadería', plaza: 'en la casa de la plaza', libreria: 'en la librería', amarilla: 'en la casa amarilla', blanca: 'en la casa blanca', menta: 'en la casa verde', celeste: 'en la casa celeste', rosada: 'en la casa rosada',
};
/** El tono con que se pinta su puerta: el de su ropa, o el que ya llevaba su osito. En el reino llevan otros (656): son los de valle3d/fuente/reino/tintes.js. */
const SUYO = { panadera: '#178489', abuela: '#b04263', maestra: '#f2a32c', osezna: '#f389ab', osezno: '#178489', cartero: '#3f78c4', musico: '#2a3263', globero: '#e0503a', pescador: '#efb63c' };
const EN_EL_REINO = { panadera: '#35539f', abuela: '#9a86d6', maestra: '#8a2f45', osezna: '#b3a3e4', osezno: '#8a2f45', cartero: '#8a2f45', musico: '#8a2f45', globero: '#35539f', pescador: '#7d5a3a' };
export const tonoDe = ({ quien, ropa }, reino = false) => ROPAS[ropa]?.[1] || (reino ? EN_EL_REINO : SUYO)[quien];
/** @typedef {{ nombre: string, quien: string, ropa: string, casa: string }} Osito */
/** «Ana», «Ana y Beto», «Ana, Beto y Caro». @param {string[]} l */
const juntos = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0]);
/** Lo que se dice al tocar en el valle a un vecino («La maestra») o la puerta de una casa (`casa:rosada`). @param {string} nombre @param {Osito[]} familia */
export function deLaFamilia(nombre, familia) {
  if (nombre.startsWith('casa:')) {
    const l = familia.filter((o) => o.casa === nombre.slice(5)).map((o) => o.nombre);
    return l.length ? `Aquí ${l.length > 1 ? 'viven' : 'vive'} ${juntos(l)}` : '';
  }
  const o = familia.find((x) => OSITOS[x.quien] === nombre.toLowerCase());
  return o ? `${o.nombre}, ${OSITOS[o.quien]}` : nombre;
}
/** Quién es quién, en una línea: «En el pueblo, Ana es la maestra y Beto es el cartero.» @param {Osito[]} familia */
export const quienEsQuien = (familia) => (familia.length ? `En el pueblo, ${juntos(familia.map((o) => `${o.nombre} es ${OSITOS[o.quien]}`))}.` : '');
/** El osito de quien cumple hoy, que es quien sopla las velas. @param {Osito[]} familia @param {{ nombre: string }[]} cumplen */
export const quienSopla = (familia, cumplen) => familia.find((o) => cumplen.some((c) => c.nombre === o.nombre))?.quien;
