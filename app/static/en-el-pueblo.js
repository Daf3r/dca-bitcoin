// Lo que pasa en el pueblo y dura varios días (lote 13): la obra de la biblioteca. Solo se ve en el valle en 3D, y todo sale de la fecha y la
// hora: el mismo día, todos los aparatos ven lo mismo y no se guarda nada. Cómo se ve cada cosa está en `valle3d/fuente/`.

/** Los días de una fecha a otra. @param {string} a @param {string} b */
const dias = (a, b) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);

/** (540) La biblioteca se levanta en febrero de 2027: se trabaja de lunes a sábado, de 14:00 a 17:45, y el domingo 28 se inaugura. */
export const OBRA = { empieza: '2027-02-01', inaugura: '2027-02-28', de: 14, a: 17.75, jornadas: 24 };
/** Cuántas tardes de trabajo lleva encima: 0, nada todavía; 24, terminada, y así se queda. Lo de hoy se ve cuando los vecinos sueltan las
 * herramientas. @param {string} f AAAA-MM-DD @param {number} h la hora, con decimales */
export function obraDelDia(f, h) {
  if (f < OBRA.empieza) return 0;
  const n = dias(OBRA.empieza, f), semana = Math.floor(n / 7), hoy = n % 7; // 0, lunes; 6, domingo
  return Math.min(OBRA.jornadas, semana * 6 + Math.min(6, hoy + (h >= OBRA.a + 0.05 ? 1 : 0))); // tres minutos después: que ya se hayan bajado del andamio
}
/** Si a esta hora se trabaja en la obra, o se inaugura. @param {string} f @param {number} h @returns {'' | 'obra' | 'inaugura'} */
export function turnoDeObra(f, h) {
  if (f === OBRA.inaugura) return h >= 10 && h < 12.5 ? 'inaugura' : '';
  if (f < OBRA.empieza || f > OBRA.inaugura || h < OBRA.de || h >= OBRA.a) return '';
  return new Date(`${f}T12:00:00Z`).getUTCDay() ? 'obra' : '';
}
