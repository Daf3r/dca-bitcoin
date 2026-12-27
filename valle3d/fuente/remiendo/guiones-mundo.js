// (665) Los ratos de los diez: a qué hora sale cada uno. Se deciden aquí, con el turno, la hora y la fecha que la app ya manda, y así ningún otro mapa se entera. La app vuelve a mirar
// cada media hora y al cambiar de turno: por eso todos los límites caen en punto o a la media. Una fiesta, una visita o una fecha llegan con otro nombre de turno y ganan solas.
const NUEVOS = ['primercafe', 'ciencias', 'travesura', 'paso', 'torres', 'poda', 'trono', 'rasgadura', 'faroles', 'martillo', 'trueno'];
export const MOMENTO_MUNDO = Object.fromEntries(NUEVOS.map((k) => [k, k]));
const DE_DIARIO = new Set(['alba', 'amanece', 'manana', 'mananaLibre', 'tortillas', 'salida', 'siesta', 'tarde', 'vuelta', 'pupusas', 'fresca', 'tp-lluvia']);
const MANDAN = new Set(['pupusas', 'tp-lluvia']); // también le ganan al ánimo del precio, como siempre
export function ratoMundo({ turno = '', hora: h = 12, hoy = '2026-12-24', animo = '', escuela = true, navidad = false, gala = '' }) {
  if (MOMENTO_MUNDO[turno]) return turno; // lo pide una herramienta por su nombre
  if (gala === 'calla' || gala === 'difuntos') return ''; // Jueves y Viernes Santo, 1 y 2 de noviembre: ese día, lo de siempre
  if (!DE_DIARIO.has(turno) || (animo && !MANDAN.has(turno))) return '';
  const dia = new Date(`${hoy}T12:00:00Z`).getUTCDay();
  switch (turno) {
    case 'alba': case 'amanece': return 'primercafe';
    case 'manana': return h < 9 ? '' : h < 10.5 ? 'ciencias' : 'travesura';
    case 'mananaLibre': return h < 10.5 ? '' : 'travesura';
    case 'tortillas': case 'salida': return escuela ? 'paso' : '';
    case 'tarde': return dia === 0 ? '' : dia === 6 ? 'poda' : 'torres';
    case 'vuelta': return h < 16.5 ? 'trono' : h < 17.5 || navidad ? 'rasgadura' : 'faroles'; // (732) de 17:00 a 17:45, los días de cena, la cocina del cachorrito
    case 'pupusas': return h < 18 && dia !== 0 ? 'faroles' : 'martillo';
    case 'tp-lluvia': return 'trueno';
    default: return turno; // siesta y fresca: el guion de siempre, con uno o dos más
  }
}
/** (732) Los días de cocina, los faroles se prenden cuando ella acaba, a las 17:45: hasta entonces el farolero no sale, que si no se prenderían dos veces. */
export const esperan = (d) => (d.turno === 'cocina' && !d.navidad && ratoMundo({ ...d, turno: 'pupusas', hora: 17.75 }) === 'faroles' ? APAGADOS : null);
const APAGADOS = [0, 0, 0, 0, 0, 0];
/** De noche descansan: de 22:00 a 4:00 no hace falta bajarlos, salvo que haya fiesta. */
export const losEspera = ({ hora: h = 12, meta = '', turno = '' }) => Boolean(meta) || /^f31-/.test(turno) || (h >= 4 && h < 22);
/** Quienes están a toda hora, en su propio archivo: tres guardianes sostienen el otro mundo (los-guardianes.js). */
export const VIGILAN = 'los-guardianes';
