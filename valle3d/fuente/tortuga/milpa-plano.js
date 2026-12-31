// (854) Las salinas son más chicas que la milpa y quedan un poco más allá: entre ellas y la poza de la marea pasan los hermanos, y ahí se paran Puppy y el más chico a verla.
// Toma el lugar de ../milpa-plano.js. Donde estaba la parcela grande tampoco crece nada: se deja libre lo mismo que en el valle (`enMilpa`).
export { enMilpa, enMilpa as reservaAnterior, PICOTEAN } from '../milpa-plano.js';

export const alBorde = null;
export const MILPA = { x: 10.2, z: 99.7, ry: -0.12, an: 5.6, al: 3.9 };
const co = Math.cos(MILPA.ry), se = Math.sin(MILPA.ry);
export const aqui = (u, v) => [MILPA.x + u * co + v * se, MILPA.z - u * se + v * co];
/** Quien trabaja los estanques, parado a la izquierda, y su canasto delante. */
export const FAENA = { espanta: aqui(0, 0), peon: aqui(-MILPA.an / 2 - 1, 0.3), canasto: aqui(-MILPA.an / 2, MILPA.al / 2 + 0.85) };
