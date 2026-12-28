// (659) Las medidas de la parcela, aparte de lo que se siembra: las usan quien la siembra (milpa.js), quien la trabaja (temporada.js) y quien la rodea.
/** La parcela: su centro, su giro y su medida, en el prado que queda entre el sendero y la laguna. */
export const MILPA = { x: 13.2, z: 98.6, ry: -0.12, an: 9.6, al: 5 };
const co = Math.cos(MILPA.ry), se = Math.sin(MILPA.ry);
/** Un punto de la parcela (`u` a lo ancho, `v` hacia quien mira) en el valle. */
export const aqui = (u, v) => [MILPA.x + u * co + v * se, MILPA.z - u * se + v * co];
/** Lo que hay sembrado al azar no se mete en la parcela. */
export const enMilpa = (x, z, r = 0) => { const a = x - MILPA.x, b = z - MILPA.z; return Math.abs(a * co - b * se) < MILPA.an / 2 + r && Math.abs(a * se + b * co) < MILPA.al / 2 + r; };

// (783) Un mundo puede repartir los surcos en dos retazos. Se conserva
// el orden de la siembra para que las plantas de fuera no cambien de sitio.
export const reservaAnterior = enMilpa, alBorde = null;
export const FAENA = { espanta: aqui(.4, -.6), peon: aqui(-MILPA.an / 2 - 1.1, 1.2), canasto: aqui(-MILPA.an / 2 - .1, MILPA.al / 2 + .7) };
export const PICOTEAN = [
  [[13.5, 103.2], [12.1, 102.7], [15.1, 102.7]],
  [[14.3, 103.9], [12.5, 103.9], [16.5, 103.2]],
  [[13.8, 102.9], [12.4, 103], [15.8, 104]],
  [[14.9, 102.6], [13.2, 103.9], [16.9, 103]],
];
