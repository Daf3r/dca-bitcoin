// (668) La calle de quienes llegan, en el mundo remendado: cada quien se trae la casa de su mundo, y las seis obras son una de cada uno. Pesan, y desde la portada no se ven:
// se bajan con el valle ya pintado (obras-remiendo.js), si hay alguna que enseñar. Mientras llegan, las casas son las de siempre y de las obras no se ve nada.
import { hay, trae } from './aparte.js';

const ESTA = 'obras-remiendo', AUN_NO = {};
export const delMapa = () => hay(ESTA) ?? AUN_NO;
export const pideCalle = (p) => (hay(ESTA) || !p || !(p.n || p.parte !== null || p.obras || p.lleva) ? null : trae(ESTA));
