// (686) Medidas de los tres hermanos que también usan el rey (retazos.js) y el patio de la escuela (aldea.js). Va suelto y no importa nada, para que esos dos no tengan que esperar a tres-lugares.js.

/** Dónde va la hombrera, [x, z], y por dónde bajan las cobijas dobladas hasta el camino. */
export const HOMBRERA = [11.9, -1.1], GRADAS = [[8.4, 0.1], [6.4, 0.5], [4.6, 1.1], [3.2, 2.4], [2.5, 4.2], [2.4, 6.2], [2.7, 8.1]];
/** El bolsillo por donde salen, [x, y, z, hacia dónde mira]; y un punto contado desde él: `a`, lo que se ha salido; `l`, a un lado. */
export const BOLSILLO = [-4.2, 1.95, 68.5, 0.15];
const [BX, , BZ, BR] = BOLSILLO, C = Math.cos(BR), S = Math.sin(BR), paso = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const porBolsillo = (x, z) => [(x - BX) * S + (z - BZ) * C, (x - BX) * C - (z - BZ) * S];
/** El suelo de delante de la puerta, parejo: la loma subía 1.3 m de una hoja a la otra. A la derecha queda un talud, y la calle no se toca. */
export function llano(x, z, h) {
  if (Math.abs(x - BX) > 9 || Math.abs(z - BZ) > 9) return h;
  const [a, l] = porBolsillo(x, z), k = paso(-2.8, -1, a) * paso(6.6, 3.6, a) * paso(-2.7, -2.2, l) * paso(4.6, 2.5, l);
  return k ? h + (Math.min(h, 1.74 - 0.09 * a) - h) * k : h;
}
/** El lazo de las capitas, en el patio de la escuela: de poste a poste, y a qué altura. */
export const LAZO = { a: [20.2, 84.4], b: [26.4, 81.2], alto: 3.3 };
/** Los tres guardianes en el monitor, [x, z, altura]: los mismos puestos de guardianes.js, que se baja después. Lo comprueba `los_guardianes`. */
export const GUARDIAS = [[61.8, 8.4, 29.4], [75.8, 2, 25.6], [43.6, -8, 59.6]];
