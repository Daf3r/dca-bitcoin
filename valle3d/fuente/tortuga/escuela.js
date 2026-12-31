// (830) La escuela de la montaña tortuga: un rancho de palma abierto, con su portada, su ola pintada al pie y la clase a la vista. Está donde siempre y mide lo mismo en lo que importa (la puerta
// donde se miden los oseznos, el mural y las losas): eso y lo que va escrito es de ../escuela.js.
import { BASE, deEscuela, ESCUELA, FRENTE, MARCO, PARED, PISO_E } from '../escuela.js';
import { escuela as deLaOla } from './escuela-ola.js';
import { MURAL } from './mural.js';

export * from '../escuela.js';
/** @param {any} m @param {any} v @param {number[][]} hal */
export const escuela = (m, v, hal) => deLaOla(m, v, hal, { ESCUELA, PISO_E, FRENTE, MARCO, PARED, BASE, MURAL, deEscuela });
