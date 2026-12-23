// Las fechas que solo tienen escena en el valle en 3D (valle3d/fuente/guiones.js): el dibujo de siempre no las cuenta y `cielo.js` no las
// conoce. Una línea cada una: de qué día a qué día (MM-DD), de qué hora a qué hora, y el momento. Lo cuenta docs/valle-3d-guiones.md.
/** @type {[string, string, number, number, string][]} */
const FECHAS = [
  ['01-03', '01-03', 8, 22, 'genesis'], // el primer bloque de Bitcoin (2009)
  ['01-17', '01-17', 8, 13, 'abuelos'],
  ['02-14', '02-14', 8, 20, 'amistad'],
  ['04-23', '04-23', 8, 13, 'lectura'], // el Día del Libro
  ['05-03', '05-03', 7, 18, 'cruz'], // el Día de la Cruz
  ['05-22', '05-22', 11, 20, 'pizza'], // las dos pizzas (2010)
  ['06-21', '06-21', 7, 13, 'arbol'],
  ['06-22', '06-22', 7, 13, 'maestro'],
  ['09-07', '09-07', 9, 20, 'moneda'], // bitcoin, moneda de curso legal en El Salvador (2021)
  ['10-09', '10-09', 8, 13, 'cartas'], // el Día del Correo
  ['11-01', '11-01', 17.75, 21, 'calabiuza'], // la noche de la calabiuza
  ['11-22', '11-22', 16, 20, 'musicos'], // Santa Cecilia
  ['12-23', '12-23', 7, 18.5, 'aniversario'], // un aniversario de la familia: después, la posada…
  ['12-23', '12-23', 20, 22, 'aniversario'], // …y al volver, otro baile
];
/** El café del cerro se seca en la plaza: cada tercer día, de mediados de enero a fines de febrero, por la mañana. */
const cafe = (md, h) => md >= '01-15' && md <= '02-28' && Number(md.slice(3)) % 3 === 0 && h >= 7 && h < 11.5;

/** El momento de una fecha (AAAA-MM-DD) y una hora (decimal), o ''. */
export function fechaEspecial(f, h) {
  const md = f.slice(5), x = FECHAS.find(([a, b, h0, h1]) => md >= a && md <= b && h >= h0 && h < h1);
  return x ? x[4] : cafe(md, h) ? 'cafe' : '';
}
/** Los turnos que mandan sobre estas fechas: la lluvia y todo lo que el calendario de la app ya cuenta ese día (fiestas y visitas). */
const MANDA = /^(tp-lluvia|tp-charcos|vi-|sr-|ss-|sg-|m10-|p1[457]-|ag-|n1-|d-|i12-|nb-|f31-|n25-|e[16]-|desfile$)/;
/** Lo que se cuenta en la plaza: el turno de la app o, si no es de fiesta, el pastel de quien cumple hoy (de 15:00 a 21:00) o el momento de la fecha.
 * @param {string | undefined} turno @param {string} f @param {number} h @param {boolean} [cumple] */
export const momentoDelDia = (turno, f, h, cumple = false) => (MANDA.test(turno ?? '') ? turno : cumple && h >= 15 && h < 21 ? 'cumple' : fechaEspecial(f, h) || turno);

const LLUEVE = { llovizna: 0.4, lluvia: 0.7, aguacero: 1 };
/** El tiempo que hace, de 0 a 1 cada cosa, a partir de lo que `cielo.js` deja en `<html>`. */
export function tiempoDelValle({ tiempo = '', viento = '', arcos = '0', suelo = '' }, mar = 0) {
  const lluvia = suelo === 'saltos' ? LLUEVE[tiempo] ?? 0.7 : 0;
  return {
    lluvia, gris: lluvia ? 0.75 + 0.25 * lluvia : tiempo === 'frente' ? 0.7 : tiempo === 'escampa' ? 0.12 : 0,
    viento: { fuerte: 1, brisa: 0.35 }[viento] ?? 0.08, charcos: suelo === 'charcos' ? 1 : lluvia ? 0.55 : 0, arco: arcos === '0' || !arcos ? 0 : 1, doble: arcos === '2' ? 1 : 0, mar,
  };
}
