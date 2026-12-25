// Lo que pasa en el pueblo y dura varios días (lote 13): la obra, el huerto, el circo y las visitas. Solo se ve en el valle en 3D, y todo sale de la fecha y la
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

/** (542) El circo pasa por el pueblo del 8 al 14 de enero, como en el dibujo (cielo.js: `HISTORIAS`): el 8 por la tarde levantan la carpa, del
 * 9 al 13 ensayan, del 10 al 13 hay función al anochecer y el 14 la recogen. */
const CIRCO = { sube: '01-08', baja: '01-14', de: 14, a: 17.75 };
/** Cuánto lleva subida la carpa, de 0 a 1, o nada si no hay circo. Sube y baja despacio, a la vista de todos. @param {string} f @param {number} h */
export function circoDelDia(f, h) {
  const md = f.slice(5), v = Math.min(1, Math.max(0.05, (h - CIRCO.de - 0.2) / 2.6));
  if (md < CIRCO.sube || md > CIRCO.baja || (md === CIRCO.sube && h < CIRCO.de) || (md === CIRCO.baja && h >= CIRCO.a + 0.05)) return undefined;
  return { alza: Math.round(1000 * (md === CIRCO.sube ? v : md === CIRCO.baja ? Math.min(1, 1.05 - v) : 1)) / 1000 };
}
/** (612) Si es la semana del circo, desde la primera hora: el claro de los animales se corre de noche, cuando nadie lo ve. @param {string} f */
export const semanaDelCirco = (f) => f.slice(5) >= CIRCO.sube && f.slice(5) <= CIRCO.baja;
/** Qué pasa en el circo a esta hora. @param {string} f @param {number} h @returns {'' | 'carpa' | 'ensayo' | 'funcion'} */
export function turnoDelCirco(f, h) {
  const md = f.slice(5);
  if (md < CIRCO.sube || md > CIRCO.baja) return '';
  if (md === CIRCO.sube || md === CIRCO.baja) return h >= CIRCO.de && h < CIRCO.a ? 'carpa' : '';
  return h >= 15 && h < CIRCO.a ? 'ensayo' : h >= CIRCO.a && h < 20 && md >= '01-10' ? 'funcion' : '';
}

/** (543) El tren trae visitas cuatro veces al año, de jueves a domingo: el tercer jueves de enero, mayo y noviembre, y el segundo de julio. */
const JUEVES = { '01': 3, '05': 3, '07': 2, 11: 3 }, LLEGA = [10, 10.25], SALE = [16, 16.25];
/** Las visitas de ese momento, o nada: en qué `dia` van (0, el jueves), y si hay tren en el andén, para qué y desde qué segundo del día.
 * @param {string} f @param {number} h @returns {{ dia: number, anden: '' | 'llega' | 'sale', ini: number } | undefined} */
export function visitaDelDia(f, h) {
  const n = (new Date(`${f}T12:00:00Z`).getUTCDay() + 3) % 7; // desde el jueves
  if (n > 3) return undefined;
  const jueves = new Date(Date.parse(`${f}T12:00:00Z`) - n * 864e5).toISOString().slice(0, 10), mes = jueves.slice(5, 7);
  if (Math.ceil(Number(jueves.slice(8)) / 7) !== JUEVES[/** @type {keyof typeof JUEVES} */ (mes)] || (n === 0 && h < LLEGA[0]) || (n === 3 && h >= SALE[1])) return undefined;
  const anden = n === 0 && h < LLEGA[1] ? 'llega' : n === 3 && h >= SALE[0] ? 'sale' : '';
  return { dia: n, anden, ini: (anden === 'sale' ? SALE[0] : LLEGA[0]) * 3600 };
}
/** Qué hacen a esta hora, además de andar con los vecinos. @param {string} f @param {number} h @returns {'' | 'anden' | 'bienvenida' | 'sombreros' | 'despedida'} */
export function turnoDeVisita(f, h) {
  const v = visitaDelDia(f, h);
  if (!v) return '';
  if (v.anden) return 'anden';
  return v.dia === 0 && h < 11.5 ? 'bienvenida' : v.dia === 2 && h >= 14 && h < 16 ? 'sombreros' : v.dia === 3 && h >= 15.5 ? 'despedida' : '';
}
