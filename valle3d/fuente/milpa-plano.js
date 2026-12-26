// (659) Las medidas de la parcela, aparte de lo que se siembra: las usan quien la siembra (milpa.js), quien la trabaja (temporada.js) y quien la rodea.
/** La parcela: su centro, su giro y su medida, en el prado que queda entre el sendero y la laguna. */
export const MILPA = { x: 13.2, z: 98.6, ry: -0.12, an: 9.6, al: 5 };
const co = Math.cos(MILPA.ry), se = Math.sin(MILPA.ry);
/** Un punto de la parcela (`u` a lo ancho, `v` hacia quien mira) en el valle. */
export const aqui = (u, v) => [MILPA.x + u * co + v * se, MILPA.z - u * se + v * co];
/** Lo que hay sembrado al azar no se mete en la parcela. */
export const enMilpa = (x, z, r = 0) => { const a = x - MILPA.x, b = z - MILPA.z; return Math.abs(a * co - b * se) < MILPA.an / 2 + r && Math.abs(a * se + b * co) < MILPA.al / 2 + r; };
