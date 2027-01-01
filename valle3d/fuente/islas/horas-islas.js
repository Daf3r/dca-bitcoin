// El Libro cambia de turno en punto, a la media y al empezar los paseos.
// Esta decisión sirve tanto para pedir el archivo como para ceder la plaza.
// Los segundos de cada gesto se cuentan desde la llegada real de los cinco.
export function cita(d) {
  const { hora, turno, hoy, hermanos } = d;
  if (!hermanos?.ratos || hermanos.circo || d.gala || d.navidad || d.meta || d.santo || d.animo ||
      d.visita || d.circense || d.plazaViva || d.tiempo?.lluvia || hoy?.endsWith('-01-01')) return '';
  const juntos = lugar => hermanos.ratos.some(([k]) => k === lugar);
  if (turno === 'comen' && hora >= 12 && hora < 13.5 && juntos('comen')) return 'panDeTurno';
  if (turno !== 'manana' && turno !== 'siestaTres') return '';
  const dia = new Date(hoy + 'T12:00:00Z').getUTCDay();
  if (dia === 6 || dia === 0) {
    return turno === 'siestaTres' && hora >= 13.5 && hora < 14.5 && juntos('siesta') ? 'cuentoDeBruma' : '';
  }
  return turno === 'manana' && hora >= 10 && hora < 11 && d.escuela !== false && juntos('escuela') ? 'reglaDelMuelle' : '';
}

export const MOMENTO_MUNDO = Object.fromEntries(['reglaDelMuelle', 'panDeTurno', 'cuentoDeBruma'].map(k => [k, k]));
