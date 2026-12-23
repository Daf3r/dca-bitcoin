// (484) El reloj de la película del ascenso con el valle en 3D: cuánto dura cada parte, qué día toca y qué luz hay. Solo cuentas; lo que se ve
// está en pelicula-3d.js.

/** Dura 34 segundos: 4 en la plaza con el primer día, 23 de camino y 7 en que la cámara se abre hasta ver la montaña entera. */
export const PELICULA_3D_MS = 34_000;
const PLAZA = 4_000, ABRE = 7_000, FIN = PELICULA_3D_MS - ABRE;
/** La película empieza con el sol recién salido. Lo menos que recorre la luz: día y medio, para que haya tarde, noche y otra mañana. */
const SALE = 6.4, MINIMO = 30;
const entre = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** De 0 a 1 a paso parejo, con un arranque y un freno suaves (la parte `r` de cada extremo). */
const parejo = (u, r) => (u <= 0 ? 0 : u >= 1 ? 1 : u < r ? (u * u) / (2 * r * (1 - r)) : u > 1 - r ? 1 - (1 - u) ** 2 / (2 * r * (1 - r)) : (u - r / 2) / (1 - r));
const alReves = (v, r) => { const e = r / (2 * (1 - r)); return v <= 0 ? 0 : v >= 1 ? 1 : v < e ? Math.sqrt(v * 2 * r * (1 - r)) : v > 1 - e ? 1 - Math.sqrt((1 - v) * 2 * r * (1 - r)) : v * (1 - r) + r / 2; };
/** La noche pasa más deprisa que el día: de noche se ve menos. */
const rapida = (h) => { const x = h % 24; return x > 19.6 || x < 4.6 ? 1.9 : 1; };

/**
 * El reloj de una película de `dias` días que acaba a la hora `ahora`.
 * @param {number} dias @param {number} ahora de 0 a 24
 */
export function pista(dias, ahora) {
  let hasta = ahora;
  while (hasta - SALE < MINIMO) hasta += 24;
  // Cuánto se lleva andado de la luz al llegar a cada cuarto de hora.
  const tabla = [0], n = Math.ceil((hasta - SALE) * 4), paso = (hasta - SALE) / n;
  for (let i = 0; i < n; i++) tabla.push(tabla[i] + 1 / rapida(SALE + (i + 0.5) * paso));
  const largo = tabla[n];
  return {
    ms: PELICULA_3D_MS,
    /** El día (de 0 a `dias`, con decimales) que toca a los `ms`. */
    diaEn: (ms) => dias * parejo((ms - PLAZA) / (FIN - PLAZA), 0.1),
    /** Y al revés, para el deslizador: el primer día está en la plaza y hoy, con la montaña entera. */
    msDe: (d) => (d <= 0 ? 0 : d >= dias ? PELICULA_3D_MS : PLAZA + (FIN - PLAZA) * alReves(d / dias, 0.1)),
    /** Cuánto queda de la plaza en la cámara (de 1 a 0) y cuánto se ha abierto (de 0 a 1). */
    plazaEn: (ms) => 1 - entre(PLAZA * 0.5, PLAZA + 2_400, ms),
    abreEn: (ms) => entre(FIN - 900, PELICULA_3D_MS - 900, ms),
    /** La hora del cielo, seguida (30 son las 6 de la mañana del segundo día). */
    luzEn(ms) {
      const v = parejo(ms / PELICULA_3D_MS, 0.16) * largo;
      let i = 0;
      while (i < n - 1 && tabla[i + 1] < v) i++;
      return Math.min(hasta, SALE + (i + (v - tabla[i]) / (tabla[i + 1] - tabla[i])) * paso);
    },
  };
}
