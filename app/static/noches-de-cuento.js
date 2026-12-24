// (584) Las noches de cuento: cuáles son y qué se lee en cada una. Los textos están en cuentos-del-valle.js y lo que dibujan las luciérnagas,
// en valle3d/fuente/cuentos.js (`FIGURAS`): los tres van en el mismo orden.
export const TITULOS = [
  'El conejo que saludaba a la luna',
  'El farol que no quería apagarse',
  'La piscucha que fue por una nube',
  'El pez que coleccionaba lluvias',
  'El sombrero donde cabían todos',
  'La tortuga que llegó temprano',
  'El tren que silbaba bajito',
  'El torogoz que daba la hora',
  'La campana que tenía hipo',
  'El gato que vendía siestas',
  'La ceiba que contaba hasta mil',
  'La estrella que cayó en la taza',
  'El barquito que llegó al cielo',
  'La nube que no sabía llover',
  'La luciérnaga que salió de día',
  'La carta sin nombre',
  'El cusuco que hacía cuartos',
  'El cerro que quería ver el mar',
  'La flor que esperó a mayo',
  'Las huellas al revés',
  'El búho que madrugaba',
  'La mariposa que pedía permiso',
  'El paraguas que quería conocer el sol',
  'El botón que se fue de viaje',
  'La sombra que se quedó jugando',
  'El caracol cartero',
];
/** Además de la luna llena (cielo.js: `tp-cuentos`), hay cuento los martes, y la noche más llena del mes se alarga. Hasta las nueve y media.
 * @param {string | undefined} turno @param {string} f @param {number} h @param {boolean} plena */
export const hayCuento = (turno, f, h, plena) => turno === 'fresca' && h < 21.5 && (plena || new Date(`${f}T12:00:00Z`).getUTCDay() === 2);
/** Qué cuento toca una noche (AAAA-MM-DD). Los martes van uno detrás de otro; las demás noches leen otro, lejos de los martes de alrededor,
 * para que ninguno se repita en más de un mes. @param {string} f */
export function cuentoDe(f) {
  const dia = Math.floor(Date.parse(`${f}T12:00:00Z`) / 864e5) - 5, semana = Math.floor(dia / 7), k = dia - semana * 7, n = TITULOS.length; // el día 5 fue martes
  return (((semana + (k ? 8 + 2 * k : 0)) % n) + n) % n;
}
