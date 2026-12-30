// (853) Las tortugas de la montaña tortuga: cómo se llaman, quién es cada una y cuándo sube a dejar sus huevos. Lo leen el valle en 3D
// (`valle3d/fuente/tortuga/`) y el cuaderno de campo. No importa nada, y no sabe nada del libro. Las fechas son las de El Salvador (docs/campamentos/845-…).

/** (841) Cómo se llama cada una, por su papel. Los escogió el dueño y están escritos solo aquí.
 * @type {Record<string, string>} */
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

// ── Para el cuaderno de campo ──
/** Quién es cada una y cuándo viene. @type {Record<string, [string, string]>} */
export const QUIENES = {
  mama: ['La montaña', 'Está siempre: la montaña es ella.'],
  cria: ['La cría', 'Todos los días, nadando alrededor de su mamá. Al caer la tarde llega a la playa de la plaza.'],
  lejana: ['La del horizonte', 'Todos los días, muy lejos. Parece una isla hasta que saluda.'],
  golfina: ['Golfina', 'Todo el año.'],
  prieta: ['Prieta', 'De noviembre a marzo.'],
  carey: ['Carey', 'De mediados de abril a mediados de octubre.'],
  baule: ['Baule', 'Muy pocas noches, de noviembre a febrero.'],
};
export const PAPELES = Object.keys(QUIENES);

const enHora = (/** @type {number} */ s) => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return `${h % 12 || 12}:${String(m).padStart(2, '0')}`; };
/** Lo que conviene saber hoy para verlas, en una frase, y si es ahora mismo. @param {string} hoy @param {number} s segundos del día @returns {{ dice: string, ahora?: boolean }} */
export function avisoDePlaya(hoy, s) {
  const DURA = 480, noche = nocheDe(hoy, s), sube = delante(hoy).find((v) => s >= v.de && s < v.de + DURA), [[a1, b1], [a2, b2]] = ARRIBAN, POCAS = 'Pasa muy pocas noches al año.';
  const alas = (/** @type {number} */ t) => `a las ${enHora(t)} de la ${t < HORA(12) ? 'madrugada' : 'noche'}`, quien = (/** @type {string} */ k) => (k === 'baule' ? `${TORTUGAS[k]}, la baule,` : TORTUGAS[k]); // que no se confunda con la luna
  if (sube) return { dice: `Ahora mismo ${quien(sube.k)} está en la playa.`, ahora: true };
  if (hayArribada(noche)) {
    if ((s >= a1 && s < b1) || (s >= a2 && s < b2)) return { dice: `Ahora mismo suben muchas golfinas a la vez. ${POCAS}`, ahora: true };
    if (s >= b1 || s < a2) return { dice: `Esta noche suben muchas golfinas a la vez: vuelven ${alas(a2)}. ${POCAS}` };
  }
  if (hayArribada(hoy) && s >= b2 && s < a1) return { dice: `Esta noche, desde las ocho, suben muchas golfinas a la vez. ${POCAS}` };
  const nacen = s < SALEN[0] ? nacenHoy(noche) && SALEN[0] : nacenHoy(hoy) && (SALEN.find((q) => q > s) ?? SALEN[0]);
  if (nacen) return { dice: `Esta noche hay luna llena y nacen tortuguitas: bajan al mar ${alas(nacen)}.` };
  const luego = delante(hoy).find((q) => q.de > s), v = luego ?? (deCirco(hoy) && s < HORA(12) ? undefined : delante(corre(hoy, 1))[0]);
  if (!v) return { dice: 'La carpa del circo está en su playa. Estos días suben por la de atrás.' };
  return { dice: `${luego ? '' : 'Mañana '}${quien(v.k)} sube a la playa ${alas(v.de)}.` };
}
