// (831) Los gestos que solo existen en la tortuga. Toma el lugar de ../gestos-mundo.js. Va en la portada, así que no lleva ninguno: los de los diez llegan con ellos, en su archivo
// (los-diez.js), y se apuntan en `LLEGAN` antes de que se arme el primero.
export { enCampamento, sueltosMundo } from '../gestos-mundo.js';
export const LLEGAN = { oficios: null };
export const oficiosMundo = (con) => LLEGAN.oficios?.(con) ?? {};
