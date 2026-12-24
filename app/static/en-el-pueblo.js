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

/** (541) Lo que da el huerto de la abuela cada mes, de enero a diciembre. En abril descansa la tierra y en mayo, con las primeras lluvias, se
 * siembra; el izote florece de mayo a julio. */
export const HUERTO = ['chile', 'tomate', 'rabano', '', 'siembra', 'izote', 'ejote', 'pipian', 'chile', 'guisquil', 'tomate', 'rabano'];
/** @type {Map<string, string>} */
const cosechas = new Map();
/** El día de la cosecha de ese mes: el primero, desde el 8 (el 3 en mayo), con la tarde libre. `libre(f, h)` dice si a esa hora no pasa nada
 * más en el pueblo (dia-3d.js). Si ninguno lo está, el 15, y ese mes nadie la ve. @param {string} f @param {(f: string, h: number) => boolean} libre */
export function diaDelHuerto(f, libre) {
  const mes = f.slice(0, 7);
  if (!cosechas.has(mes)) {
    const dias = Array.from({ length: 20 }, (_, i) => `${mes}-${String(i + (mes.endsWith('-05') ? 3 : 8)).padStart(2, '0')}`);
    cosechas.set(mes, dias.find((d) => libre(d, 16.1) && libre(d, 17.5)) ?? dias.find((d) => libre(d, 16.6) && libre(d, 17.5)) ?? `${mes}-15`);
  }
  return cosechas.get(mes) ?? '';
}
/** Cómo está el huerto: `que` da este mes y en qué va, 0 creciendo, 1 a punto y 2 ya cortado. @param {string} f @param {number} h @param {(f: string, h: number) => boolean} libre */
export function huertoDelDia(f, h, libre) {
  const que = HUERTO[Number(f.slice(5, 7)) - 1], dia = diaDelHuerto(f, libre), hecho = f > dia || (f === dia && h >= 17);
  return { mes: Number(f.slice(5, 7)), que, fase: hecho && que ? 2 : que && que !== 'siembra' && f.slice(8) >= '08' ? 1 : 0 };
}
/** La tarde de la cosecha: de cuatro a cinco cortan; hasta un cuarto para las seis, la abuela reparte. @param {string} f @param {number} h
 * @param {(f: string, h: number) => boolean} libre @returns {'' | 'siembra' | 'cosecha' | 'reparte'} */
export function turnoDelHuerto(f, h, libre) {
  const que = HUERTO[Number(f.slice(5, 7)) - 1];
  if (!que || h < 16 || h >= 17.75 || f !== diaDelHuerto(f, libre)) return '';
  return que === 'siembra' ? 'siembra' : h < 17 ? 'cosecha' : 'reparte';
}
