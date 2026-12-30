// (853) Las tortugas de la montaña tortuga: cómo se llaman, cuándo sube cada una a dejar sus huevos y a cuáles ya conoce este aparato. Lo leen el valle en 3D
// (`valle3d/fuente/tortuga/`) y el cuaderno de campo. No importa nada, y no sabe nada del libro. Las fechas son las de El Salvador (docs/campamentos/845-…).

/** (841) Cómo se llama cada una, por su papel. Los escogió el dueño y están escritos solo aquí.
 * @type {Record<'mama' | 'cria' | 'lejana' | 'golfina' | 'prieta' | 'carey' | 'baule', string>} */
export const TORTUGAS = { mama: 'Marea', cria: 'Fluffy', lejana: 'Bruma', golfina: 'Lola', prieta: 'Canela', carey: 'Ámbar', baule: 'Luna' };

// ── Cuándo ──
const { abs } = Math, HORA = (/** @type {number} */ h, m = 0) => h * 3600 + m * 60, MES = (/** @type {number} */ m, /** @type {number} */ d) => m * 100 + d;
/** La luna de la noche que empieza ese día, a las nueve (la misma cuenta que cielo.js: faseLunar). @param {string} hoy */
export const lunaDe = (hoy) => { const f = ((Date.parse(`${hoy}T00:00:00Z`) + 27 * 3600e3 - Date.UTC(2000, 0, 6, 18, 14)) / (29.530588853 * 864e5)) % 1; return (f + 1) % 1; };
const corre = (/** @type {string} */ hoy, /** @type {number} */ n) => new Date(Date.parse(`${hoy}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
/** Sin fecha, ninguna noche es especial. @param {string} hoy */
export const ayer = (hoy) => (!hoy ? '' : corre(hoy, -1));
/** De qué noche es ese momento: hasta el mediodía, de la que empezó ayer. @param {string} hoy @param {number} doce */
export const nocheDe = (hoy, doce) => (doce < 43200 ? ayer(hoy) : hoy ?? '');
/** (846) La arribada: el cuarto menguante de los meses en que más golfinas vienen. En las fiestas de agosto y en la antorcha de septiembre, con todo el pueblo en la plaza, no. @param {string} noche */
export const hayArribada = (noche) => { const d = noche.slice(5); return d >= '08-07' && d <= '10-31' && d !== '09-14' && d !== '09-15' && abs(lunaDe(noche) - 0.75) < 0.0345; };
/** De qué segundo a cuál llegan: después de cenar, y otra vez antes de que amanezca. */
export const ARRIBAN = [[HORA(20), HORA(23)], [HORA(2, 30), HORA(4, 30)]];
/** Los días que la carpa está en el prado (en-el-pueblo.js: CIRCO). @param {string} hoy */
export const deCirco = (hoy) => { const d = `${hoy ?? ''}`.slice(5); return d >= '01-08' && d <= '01-14'; };
/** Las noches en que nacen: la luna llena y la de al lado. La semana del circo, no: la carpa queda ahí mismo. @param {string} noche */
export const nacenHoy = (noche) => !deCirco(noche) && abs(lunaDe(noche) - 0.5) < 0.0345;
/** A qué segundos se abren los nidos. Ninguna otra tortuga anda entonces por ahí. */
export const SALEN = [HORA(3, 45), HORA(19, 45), HORA(21, 45), HORA(23, 45)];

/** (845) Las especies de esa fecha: primero, la que más viene. `rara`: la baule, que anida muy de vez en cuando. @param {string} [hoy] */
export function temporada(hoy) {
  const [a = 2026, m = 6, d = 1] = `${hoy || '2026-06-01'}`.split('-').map(Number), q = MES(m, d), l = [];
  if (q >= MES(5, 1) && q <= MES(10, 31)) l.push('golfina');
  if (q >= MES(4, 15) && q <= MES(10, 15)) l.push('carey');
  if (q >= MES(11, 1) || q <= MES(3, 31)) l.push('prieta');
  if (!l.includes('golfina')) l.push('golfina');
  return { son: l, rara: (q >= MES(11, 1) || q < MES(3, 1)) && [2, 7].includes((a * 372 + m * 31 + d) % 11) ? 'baule' : null, suerte: (a * 372 + m * 31 + d) % 2 };
}
/** Las que suben a la playa de adelante: a las 4:32, a las 7:12 y a las 9:12 de la noche; la baule, su noche, a las 8:12. La semana del circo, con la carpa, su luz y el
 * público ahí mismo, van todas a la de atrás. Las noches de arribada, de las ocho en adelante la playa es de las golfinas. `de`: el segundo en que empieza a salir del agua. @param {string} [hoy] */
export function delante(hoy) {
  if (deCirco(hoy ?? '')) return [];
  const { son, rara, suerte } = temporada(hoy), n = son.length, l = [];
  if (!hayArribada(ayer(hoy ?? ''))) l.push({ k: son[suerte % n], de: HORA(4, 32) });
  l.push({ k: son[0], de: HORA(19, 12) });
  if (rara) l.push({ k: rara, de: HORA(20, 12) });
  if (!hayArribada(hoy ?? '')) l.push({ k: son[1 % n], de: HORA(21, 12) });
  return l;
}

// ── Las que ya conoces: la primera fecha de cada una, y solo en este aparato ──
/** Cómo se dice quién es antes de conocerla, y lo que hace falta para dar con ella. @type {Record<string, [string, string]>} */
export const SENAS = {
  mama: ['La montaña', 'Es la más grande de todas. Para encontrarla basta con mirar la montaña.'],
  cria: ['La cría', 'Nada alrededor de su mamá, a veces por el otro lado. Al caer la tarde llega hasta la playa de la plaza.'],
  lejana: ['La del horizonte', 'De lejos parece una isla. Las islas no saludan con la aleta.'],
  golfina: ['La golfina', 'Viene todo el año. Es verde oliva y casi redonda.'],
  prieta: ['La prieta', 'Viene de noviembre a marzo. Es casi negra, y su caparazón parece una gota.'],
  carey: ['La carey', 'Viene de mediados de abril a mediados de octubre. Su caparazón tiene rayos color de miel.'],
  baule: ['La baule', 'Viene muy pocas noches, de noviembre a febrero. Es enorme y tiene lunares en vez de placas.'],
};
export const PAPELES = Object.keys(SENAS);
const CLAVE = 'libro.tortugas';
/** @type {Record<string, string> | null} */
let vistas = null;
/** A cuáles conoces y desde qué día. @returns {Record<string, string>} */
export function conocidas() {
  if (vistas) return vistas;
  vistas = {};
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
    for (const k of PAPELES) if (typeof d?.[k] === 'string' && /^\d{4}-\d\d-\d\d$/.test(d[k])) vistas[k] = d[k];
  } catch { /* sin almacenamiento vale para esta visita */ }
  return vistas;
}
/** Tocaron a la que se llama así. Si es la primera vez, queda en el cuaderno y se devuelve cuántas van; si no, 0. @param {string} nombre @param {string} f AAAA-MM-DD */
export function conoce(nombre, f) {
  const v = conocidas(), k = PAPELES.find((p) => TORTUGAS[/** @type {keyof typeof TORTUGAS} */ (p)] === nombre);
  if (!k || v[k]) return 0;
  v[k] = f;
  try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch { /* queda mientras la app esté abierta */ }
  return Object.keys(v).length;
}

const enHora = (/** @type {number} */ s) => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return `${h % 12 || 12}:${String(m).padStart(2, '0')}`; };
/** Lo que conviene saber hoy para verlas, en una frase. `quien` dice cómo se llama a cada una: por su nombre, si ya la conoces. @param {string} hoy @param {number} s segundos del día @param {(k: string) => string} quien */
export function avisoDePlaya(hoy, s, quien) {
  const DURA = 480, noche = nocheDe(hoy, s), sube = delante(hoy).find((v) => s >= v.de && s < v.de + DURA), [[a1, b1], [a2, b2]] = ARRIBAN, POCAS = 'Pasa muy pocas noches al año.';
  const alas = (/** @type {number} */ t) => `a las ${enHora(t)} de la ${t < HORA(12) ? 'madrugada' : 'noche'}`;
  if (sube) return `Ahora mismo hay una en la playa de adelante: ${quien(sube.k)}.`;
  if (hayArribada(noche)) {
    if ((s >= a1 && s < b1) || (s >= a2 && s < b2)) return `Ahora mismo suben muchas golfinas a la vez. ${POCAS}`;
    if (s >= b1 || s < a2) return `Esta noche suben muchas golfinas a la vez: vuelven ${alas(a2)}. ${POCAS}`;
  }
  if (hayArribada(hoy) && s >= b2 && s < a1) return `Esta noche, desde las ocho, suben muchas golfinas a la vez. ${POCAS}`;
  const nacen = s < SALEN[0] ? nacenHoy(noche) && SALEN[0] : nacenHoy(hoy) && (SALEN.find((q) => q > s) ?? SALEN[0]);
  if (nacen) return `Esta noche hay luna llena y nacen tortuguitas: bajan al mar ${alas(nacen)}.`;
  const v = delante(hoy).find((q) => q.de > s) ?? (deCirco(hoy) && s < HORA(12) ? undefined : delante(corre(hoy, 1))[0]);
  if (!v) return 'La carpa del circo está en su playa. Estos días suben por la de atrás.';
  return `La próxima en subir a la playa de adelante es ${quien(v.k)}, ${alas(v.de)}.`;
}
