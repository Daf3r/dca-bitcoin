// (465) Qué se oye en el valle: la regla, sin una sola nota. Con el día, la hora, el lugar que se mira y lo que ocurre en la plaza dice cuánto
// suena cada cosa. La toca orquesta.js; la lee sonidos-valle.js. Todo sale del calendario: nada del libro ni del precio.

/** Lo que se oye desde cada lugar, de 0 a 1. Lo que no se nombra queda demasiado lejos. @type {Record<string, Record<string, number>>} */
const DESDE = {
  portada: { brisa: 0.75, fuente: 0.42, lago: 0.4, hojas: 0.12, aves: 1, grillos: 1, ranas: 0.4, lluvia: 1, tejas: 0.45, brasas: 0.12, guitarra: 0.5, tambor: 0.5, campana: 0.75, cohetes: 1, tren: 0.62 },
  plaza: { brisa: 0.35, fuente: 1, lago: 0.1, aves: 0.8, grillos: 0.7, ranas: 0.12, lluvia: 0.85, tejas: 1, brasas: 1, guitarra: 1, tambor: 0.9, campana: 1, cohetes: 0.9, tren: 0.42 },
  escuela: { brisa: 0.5, fuente: 0.4, lago: 0.12, hojas: 0.2, aves: 1, grillos: 0.9, ranas: 0.15, lluvia: 1, tejas: 0.8, brasas: 0.1, guitarra: 0.45, tambor: 0.5, campana: 0.85, cohetes: 0.95, tren: 0.45 },
  tu: { brisa: 0.9, fuente: 0.12, lago: 0.25, hojas: 0.2, aves: 0.9, grillos: 0.8, ranas: 0.2, lluvia: 1, tejas: 0.12, guitarra: 0.3, tambor: 0.35, campana: 0.6, cohetes: 1, tren: 0.5 },
  cumbre: { brisa: 1.35, lago: 0.12, aves: 0.4, grillos: 0.35, lluvia: 0.9, guitarra: 0.14, tambor: 0.2, campana: 0.42, cohetes: 1.1, tren: 0.38 },
  arriba: { brisa: 1.15, lago: 0.2, aves: 0.5, grillos: 0.42, lluvia: 0.9, guitarra: 0.18, tambor: 0.24, campana: 0.5, cohetes: 1.1, tren: 0.5 }, // (553) sentado allá arriba
  // (552) Dentro de la cueva solo llega el agua, y de lejos la campana.
  cueva: { brisa: 0.05, fuente: 1.2, lago: 0.35, lluvia: 0.15, campana: 0.14, cohetes: 0.18 },
  laguna: { brisa: 0.55, fuente: 0.08, lago: 1, hojas: 0.2, aves: 0.8, grillos: 0.9, ranas: 1, lluvia: 1, tejas: 0.12, brasas: 0.06, guitarra: 0.3, tambor: 0.3, campana: 0.55, cohetes: 0.9, tren: 0.5 },
  // (554) En la playa mandan las olas; el pueblo queda del otro lado del puente.
  playa: { brisa: 0.8, lago: 1.6, hojas: 0.14, aves: 0.45, grillos: 0.35, lluvia: 1, guitarra: 0.06, tambor: 0.12, campana: 0.3, cohetes: 0.8, tren: 0.8 },
  milpa: { brisa: 0.65, fuente: 0.12, lago: 0.4, hojas: 1, aves: 1, grillos: 1, ranas: 0.45, lluvia: 1, tejas: 0.15, brasas: 0.06, guitarra: 0.34, tambor: 0.35, campana: 0.6, cohetes: 0.9, tren: 0.42 },
  tren: { brisa: 0.8, fuente: 0.14, lago: 0.6, aves: 0.55, grillos: 0.8, ranas: 0.5, lluvia: 1, tejas: 0.15, guitarra: 0.28, tambor: 0.35, campana: 0.65, cohetes: 1, tren: 1 },
};
/** De qué lado llega, de −1 (izquierda) a 1: el pueblo queda a la izquierda de la montaña y la laguna, a la derecha. */
const LADO = {
  portada: { fuente: -0.4, lago: 0.3, hojas: 0.1, guitarra: -0.45, tambor: -0.4, campana: -0.5, brasas: -0.35, tejas: -0.35, ranas: 0.35, tren: -0.6 },
  plaza: { fuente: -0.25, guitarra: -0.3, campana: -0.4, tejas: 0.2, tren: -0.5 },
  laguna: { guitarra: -0.55, fuente: -0.6, campana: -0.6, tambor: -0.6, hojas: -0.45, tren: -0.6 },
  milpa: { guitarra: -0.6, fuente: -0.6, campana: -0.65, tambor: -0.6, lago: 0.4, ranas: 0.4, tren: -0.55 },
  arriba: { lago: -0.4, tren: 0.6 },
  playa: { campana: 0.3, tambor: 0.3, guitarra: 0.3, tren: 0.4 },
  tren: { guitarra: 0.35, fuente: 0.4, campana: 0.35, tambor: 0.35, tren: -0.2 },
};
/** El momento de la plaza de los turnos del calendario que se oyen. Es el mismo reparto de `valle3d/fuente` (`valle_3d.mjs` los compara);
 * hace falta aquí porque el valle dibujado no carga el 3D. */
const DE_TURNO = {
  'tp-posada': 'posada', 'nb-cena': 'cena', 'f31-cena': 'cena', 'nb-misa': 'misa', 'f31-foto': 'retrato', 'f31-espera': 'finde', 'nb-doce': 'doce', 'f31-doce': 'finde', 'nb-tamales': 'tamales', 'n25-recalentado': 'recalentado',
  misa: 'domingo', 'ag-misa': 'domingo', 'i12-iglesia': 'domingo', 'sr-ramos': 'ramos', 'sr-vuelta': 'ramos', 'ss-silencio': 'silencio', 'm10-mananitas': 'mananitas', 'm10-flores': 'mananitas', 'm10-visita': 'mananitas', 'm10-mesa': 'almuerzo',
  'ag-almuerzo': 'almuerzo', 'ag-elotes': 'elotes', 'n1-plaza': 'elotes', 'ag-plaza': 'baile', 'p14-farolitos': 'farolitos', 'vi-boda': 'boda', 'd-velitas': 'velitas', 'tp-atolada': 'atolada', 'tp-cuentos': 'cuentos', duerme: 'noche', 'sg-lago': 'gloria', 'sg-solo': 'gloria',
};
/** Con qué aire toca la guitarra; lo demás, suave. */
const ALEGRE = new Set(['posada', 'cena', 'doce', 'finde', 'retrato', 'recalentado', 'mananitas', 'almuerzo', 'elotes', 'baile', 'farolitos', 'boda', 'aniversario', 'plaza', 'meta', 'musicos', 'cumple', 'amistad', 'pizza', 'moneda', 'ahuachapan', 'cruz', 'mercado', 'gloria', 'inaugura', 'carpa', 'ensayo', 'funcion', 'bienvenida', 'sombreros', 'concurso', 'palmas', 'feria', 'domingoreal', 'villancico', 'cenareal', 'docereal', 'lanchas', 'cantomar', 'cenamar', 'docemar']);
/** Los ratos en que hay música aunque nadie diga si el músico está (en el valle dibujado no siempre se le ve). */
const CON_MUSICA = new Set([...ALEGRE, 'misa', 'domingo', 'ramos', 'velitas', 'fresca', 'cuentos', 'fogata', 'luna', 'apagon', 'heroe', 'martillo', 'comal', 'velada', 'misareal', 'hamaca', 'tendedero', 'plancha', 'frascos', 'misadeplaya', 'misamar']);
const CON_FUEGO = { pupusas: 1, comal: 1, plancha: 1, cocofrio: 0.6, cocina: 1, martillo: 1, tamales: 0.8, elotes: 1, abrigo: 1, calabiuza: 1, atolada: 0.8, fresco: 0.4, fogata: 1 };
const CON_TAMBOR = new Set(['desfile', 'meta', 'musicos', 'funcion']);
/** Cómo repica: llamando a misa o de fiesta. */
const CON_CAMPANA = { misa: 'misa', domingo: 'misa', ramos: 'misa', boda: 'fiesta', doce: 'fiesta', meta: 'fiesta', inaugura: 'fiesta', palmas: 'fiesta', domingoreal: 'misa', misareal: 'misa', docereal: 'fiesta', misadeplaya: 'misa', misamar: 'misa', docemar: 'fiesta' };

/** (534) Cuánto se oye un clavado desde cada lugar; lo demás, demasiado lejos. @type {Record<string, number>} */
export const CLAVADO = { laguna: 1, portada: 0.45, tren: 0.3, tu: 0.2, plaza: 0.12 };
/** Cada cuánto da la torre un toque de la hora y, la noche del 31, una uva; y lo que duran las doce. En segundos; los mismos de `valle3d/fuente` (`fin-de-ano.js`, `detalles.js`). */
export const TOQUE = 2.3, UVA = 3;
const UVAS = 12 * UVA;
const tope = (x) => Math.max(0, Math.min(1, x));
const entre = (a, b, x) => { const k = tope((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Cuánta noche hay para los grillos (1) y para los pájaros (0). */
const noche = (h) => (h < 12 ? 1 - entre(4.6, 5.5, h) : entre(17.9, 18.9, h));

/** El momento que se oye: el que dice el valle en 3D o, sin él, el del calendario. */
export const momentoSonoro = ({ momento, turno = '', animo = '', meta = '' }) => momento ?? (meta ? 'meta' : DE_TURNO[turno] ?? (animo || turno));

/**
 * Cuánto suena cada cosa. `musica` y `cohetes`, si se saben, son los del valle en 3D (si el músico toca de verdad, y cuántos cohetes hay);
 * `tren`, por dónde va, de 0 (asoma) a 1 (entra al túnel), o null.
 * @param {{ h: number, lugar?: string, momento?: string, turno?: string, animo?: string, meta?: string, musica?: boolean, cohetes?: number, tren?: number | null,
 *   santo?: boolean, lluviosa?: boolean, milpa?: string, tiempo?: { lluvia?: number, viento?: number, charcos?: number } }} d
 */
export function escenaSonora(d) {
  const { h, santo = false, lluviosa = false, milpa = '', tiempo = {}, tren = null } = d, lugar = DESDE[d.lugar] ? d.lugar : 'portada', cerca = DESDE[lugar];
  const m = momentoSonoro(d), n = noche(h), agua = tiempo.lluvia ?? 0, viento = tiempo.viento ?? 0, seco = 1 - 0.92 * tope(agua * 1.6);
  // El coro del alba y el de la tarde; a mediodía, con el calor, cantan menos.
  const aves = (1 - n) * seco * (0.62 + 0.5 * (1 - entre(6.6, 8.5, h)) + 0.25 * entre(15.5, 17, h));
  const toca = !santo && (d.musica ?? (CON_MUSICA.has(m) && !agua));
  const fuerza = {
    brisa: 0.5 + 0.5 * viento + 0.1 * n, fuente: 1 - 0.35 * n, lago: 1, hojas: (milpa === 'siembra' ? 0.25 : milpa === 'rastrojo' ? 0.45 : 1) * (0.55 + 0.45 * viento),
    aves, grillos: n * seco, ranas: lluviosa ? entre(18.6, 19.6, h < 12 ? h + 24 : h) * (1 - entre(27.5, 29, h < 12 ? h + 24 : h)) * seco : 0,
    lluvia: agua && 0.35 + 0.65 * agua, tejas: agua ? 0.3 + 0.7 * agua : 0.12 * (tiempo.charcos ?? 0), brasas: CON_FUEGO[m] ?? 0,
    guitarra: toca ? (m === 'noche' || m === 'siesta' || m === 'cuentos' || m === 'fogata' || m === 'luna' || m === 'apagon' || m === 'siestareal' || m === 'velada' || m === 'hamaca' || m === 'frascos' ? 0.55 : 1) : 0, tambor: !santo && CON_TAMBOR.has(m) ? 1 : 0, campana: 1, cohetes: santo ? 0 : d.cohetes ?? 0,
    // Se acerca despacio y calla al entrar al túnel.
    tren: tren === null ? 0 : (0.12 + 0.88 * entre(0, 0.72, tren)) * (1 - entre(0.93, 1, tren)),
  };
  /** @type {Record<string, number>} */ const capas = {}, /** @type {Record<string, number>} */ lado = {};
  for (const [k, v] of Object.entries(fuerza)) {
    capas[k] = Math.round((cerca[k] ?? 0) * v * 1000) / 1000;
    lado[k] = LADO[lugar]?.[k] ?? 0;
  }
  if (tren !== null) lado.tren = Math.round((lado.tren + (tren - 0.6) * 0.7) * 100) / 100;
  return { momento: m, capas, lado, aire: ALEGRE.has(m) ? 'alegre' : 'suave', campana: santo ? '' : m === 'finde' ? (h * 3600 > UVAS && h < 0.5 ? 'fiesta' : '') : CON_CAMPANA[m] ?? '', lejos: lugar === 'plaza' ? 0 : lugar === 'cumbre' || lugar === 'arriba' ? 1 : 0.5 };
}

/** Los toques de la campana entre dos lecturas del reloj: los de la hora si se acaba de pasar por ella. De 22:00 a 5:00 el pueblo duerme, y en
 * Jueves y Viernes Santo calla. La noche del 31 (`uvas`) sí da las doce. Un salto (la luz elegida a mano) no toca nada. */
export function toquesDeHora(antes, h, santo = false, uvas = false) {
  const pasa = (h - antes + 24) % 24, en = Math.floor(h);
  if (santo || !(pasa > 0 && pasa < 0.1) || Math.floor(antes) === en || ((en >= 22 || en < 5) && !(uvas && en === 0))) return 0;
  return en % 12 || 12;
}
