// (465) Adónde mira la cámara del Modo ambiental: la regla, sin una sola línea de dibujo. Con lo que pasa en el valle y lo que ya se vio dice el
// plano siguiente, o que siga donde está. La mueve ambiente-3d.js; la prueba, tests/director_camara.mjs. Con los mismos datos, el mismo plano.

/** Lo que se queda en cada lugar un día cualquiera, en segundos (con el vuelo incluido). @type {Record<string, number>} */
const RATO = { portada: 45, plaza: 45, tu: 26, cumbre: 30, arriba: 52, laguna: 32, playa: 38, milpa: 26, escuela: 28, tren: 23, orilla: 40, tres: 42 };
/** De un lugar se va de lejos, o a su vecino (del viaducto a la playa se sigue al tren, que entra en un túnel y sale por el otro, 554): en línea recta, los demás vuelos atravesarían la iglesia, la ceiba o la ladera. @type {Record<string, string[]>} */
const VECINO = { tu: ['cumbre'], cumbre: ['tu'], laguna: ['milpa'], milpa: ['laguna'], tren: ['playa'] };
/** Los momentos en que la plaza es lo que hay que ver. */
export const FIESTA = new Set(['posada', 'cena', 'misa', 'finde', 'retrato', 'aniversario', 'doce', 'recalentado', 'ramos', 'mananitas', 'almuerzo', 'elotes', 'baile', 'plaza', 'antorcha', 'farolitos', 'desfile', 'pinata', 'dulces', 'velitas', 'boda', 'cine', 'telescopio', 'musicos',
  'cumple', 'calabiuza', 'pizza', 'moneda', 'ahuachapan', 'genesis', 'amistad', 'fogata', 'inaugura', 'funcion', 'anden', 'sombreros', 'pupusas', 'cocina', 'mejenga', 'meta', 'luna', 'apagon', 'heroe', 'concurso', 'palmas', 'comal', 'villancico', 'cenareal', 'misareal', 'docereal', // los cinco últimos, del reino [720]
  'plancha', 'cantomar', 'cenamar', 'misamar', 'docemar']); // y los de la montaña tortuga [831]
/** (534, 554) Los momentos en que la gente no está en la plaza: adónde se fue y cuánto merece verse. @type {Record<string, [string, number]>} */
const SE_FUERON = { gloria: ['laguna', 4], canicula: ['laguna', 2.4], playa: ['playa', 4] };
/** Los momentos que pasan en el patio de la escuela. */
const PATIO = new Set(['mide', 'pinta']);
/** Los segundos de vuelo desde la portada al viaducto: hay que salir antes de que el tren asome. */
const SALE = [7, 9];

/**
 * @typedef {{ h: number, momento?: string, tren?: number | null, falta?: number, milpa?: string, faena?: string, lluvia?: number, arco?: number, cohetes?: number, azacuanes?: string, orilla?: boolean, estrellas?: boolean, cima?: boolean, tres?: boolean, cena?: boolean }} Pasa
 *   la hora, el momento de la plaza, por dónde va el tren y cuánto le falta para asomar, la milpa del mes y quien la trabaja, lo que hay en el cielo y si
 *   se puede cruzar a la orilla (519, solo en la tele); `cima`: si se puede uno sentar en la cumbre a mirar el valle (553, solo en el Modo ambiental); `tres`: si los tres hermanos andan
 *   fuera de su nieve y ya llegaron a lo que iban (681); `cena`: si Puppy está arriba con la cena de los tres (731)
 * @typedef {{ lugar: string, segundos: number, calma: number }} Plano `calma`: cuántas veces más despacio que un vuelo a mano
 */

/** Cuánto merece verse cada lugar ahora, sin contar lo que ya se vio. @param {Pasa} d @returns {Record<string, number>} */
export function interes({ h, momento = '', milpa = '', faena = '', lluvia = 0, cohetes = 0, orilla = false, estrellas = false, cima = false, tres = false, cena = false }) {
  const noche = h >= 19 || h < 5, tarde = h >= 22 || h < 4.5, fiesta = FIESTA.has(momento);
  const w = { plaza: 1, tu: 0.7, cumbre: 0.8, arriba: 0, laguna: 0.8, playa: 0.6, escuela: 0.6, orilla: 0, milpa: { siembra: 1, jilote: 1.1, doblada: 1.1, tapisca: 1.1, rastrojo: 0.4 }[milpa] ?? 0 };
  // Al salir y al ponerse el sol, arriba: el caminante se pone en marcha y la cumbre se enciende.
  if ((h >= 5 && h < 7) || (h >= 17 && h < 18.6)) { w.tu *= 1.5; w.cumbre *= 1.6; w.playa = 0.4; }
  // De noche se mira el lago, y las luces del pueblo desde lejos.
  if (noche) Object.assign(w, { plaza: 0.6, tu: 0.2, cumbre: 0.35, laguna: 1.6, playa: 0.5, milpa: 0.1, escuela: 0.15 });
  if (tarde) Object.assign(w, { plaza: 0.3, tu: 0, cumbre: 0.2, playa: 0.1, milpa: 0, escuela: 0 });
  // Con lluvia, donde hay techo y paraguas.
  if (lluvia > 0.2) Object.assign(w, { plaza: 1.5, tu: 0.3, cumbre: 0.2, laguna: 0.4, playa: 0.1, escuela: 0.3, milpa: w.milpa * 0.4 });
  if (faena) w.milpa = 2.6;
  // (519) La orilla cuenta lo mismo que «Tú»: por dónde va el libro. A toda hora, que tiene sus faroles; de madrugada duerme.
  if (orilla) w.orilla = tarde ? 0 : lluvia > 0.2 ? 0.4 : 1;
  // (553) Desde la cumbre: de día, una escena más; al irse el sol y de noche es cuando mejor se ve el pueblo.
  if (cima) w.arriba = lluvia > 0.2 ? 0.1 : tarde ? 0.5 : noche || (h >= 17 && h < 19) ? 1.8 : 0.9;
  // (681) Con los tres, donde anden: es lo que cambia de una hora a otra. La cumbre sola interesa menos.
  if (tres) { w.tres = 1.9; w.cumbre *= 0.5; }
  // Cuando se miden o pintan el mural, a la escuela (570, 571).
  if (PATIO.has(momento)) w.escuela = 3.2;
  // (532) La noche de las Gemínidas, con los que las cuentan.
  if (estrellas) w.cumbre = 3;
  // (731) La cena de los tres dura media hora: se va a verla, aunque en la plaza haya pupusas.
  if (cena) w.cumbre = 3.2;
  if (SE_FUERON[momento]) { const [k, v] = SE_FUERON[momento]; w[k] = v; if (v === 4) w.plaza = 0.5; }
  if (fiesta || cohetes) { w.plaza = 4; for (const k of ['tu', 'cumbre', 'arriba', 'laguna', 'playa', 'milpa', 'escuela', 'orilla']) w[k] *= (k === 'milpa' && faena) || (k === 'cumbre' && (estrellas || cena)) ? 1 : 0.6; }
  return w;
}

/** Lo que se queda en un lugar, y con cuánta calma llega. @param {string} lugar @param {Pasa} d @returns {Plano} */
function queda(lugar, { h, momento = '', faena = '', arco = 0, cohetes = 0, azacuanes = '', estrellas = false, cena = false }) {
  const noche = h >= 19 || h < 5, tarde = h >= 22 || h < 4.5, fiesta = FIESTA.has(momento);
  let s = RATO[lugar], calma = 4.2;
  if (noche) { calma = tarde ? 6 : 5.2; if (lugar === 'portada') s = tarde ? 110 : 80; if (lugar === 'laguna') s = tarde ? 70 : 50; }
  if (fiesta && lugar === 'plaza') s = 85;
  if (fiesta && lugar === 'portada') s = 32;
  if (faena && lugar === 'milpa') s = 46;
  if (lugar === 'escuela' && PATIO.has(momento)) s = 60;
  if ((estrellas || cena) && lugar === 'cumbre') s = 75;
  if (SE_FUERON[momento]?.[0] === lugar) s = lugar === 'playa' ? 85 : 70;
  // Lo que se ve en el cielo se mira de lejos: los cohetes, el arcoíris, los azacuanes.
  if (lugar === 'portada' && (cohetes || arco > 0.3 || azacuanes || estrellas)) s = Math.max(s, 75);
  if (momento === 'silencio') calma = 6;
  if (lugar === 'tren') calma = 4.2; // el vuelo está medido para llegar con él
  return { lugar, segundos: s, calma };
}

/**
 * El plano siguiente, o `null` si toca seguir donde está.
 * @param {Pasa} d lo que pasa ahora @param {{ antes: string[], lleva: number, toca: number }} e los lugares ya vistos, el último al final (el de
 *   ahora), y los segundos que lleva en él y los que le tocan @returns {Plano | null}
 */
export function planoSiguiente(d, { antes, lleva, toca }) {
  const aqui = antes.at(-1) ?? 'portada';
  // Si el tren está por asomar y se mira de lejos, se sale a su encuentro: es lo único que no espera. Uno sí y otros no, para no cansar.
  if (aqui === 'portada' && lleva > 12 && d.tren === null && d.falta >= SALE[0] && d.falta <= SALE[1] && !antes.slice(-7).includes('tren') && !d.cohetes) return queda('tren', d);
  if (lleva < toca) return null;
  const peso = interes(d);
  /** Lo recién visto interesa poco, y vuelve a apetecer con los planos; con un lugar más, la vuelta es más larga. */
  const fresco = (k) => { const i = antes.lastIndexOf(k); return i < 0 ? 1 : Math.min(1, (antes.length - 1 - i) / (d.orilla ? 10 : 7)); };
  const mejor = (l) => l.map((k) => [k, (peso[k] ?? 0) * fresco(k)]).sort((a, b) => Number(b[1]) - Number(a[1]))[0];
  if (aqui !== 'portada') {
    const [k, v] = mejor(VECINO[aqui] ?? []) ?? ['', 0];
    return queda(Number(v) >= 0.55 ? String(k) : 'portada', d);
  }
  return queda(String(mejor(['plaza', 'tres', 'cumbre', 'tu', 'laguna', 'milpa', 'escuela', 'orilla', 'arriba', 'playa'])[0]), d);
}
