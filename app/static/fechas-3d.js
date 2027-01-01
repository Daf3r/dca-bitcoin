// Las fechas que solo tienen escena en el valle en 3D (valle3d/fuente/guiones.js): el dibujo de siempre no las cuenta y `cielo.js` no las
// conoce. Una línea cada una: de qué día a qué día (MM-DD), de qué hora a qué hora, y el momento. Lo cuenta docs/valle-3d-guiones.md.
import { turnoDelCirco, turnoDelHuerto, turnoDeObra, turnoDeVisita } from './en-el-pueblo.js';
import { seMide, sePinta } from './escuela-3d.js';
import { hayCuento } from './noches-de-cuento.js';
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
  ['09-07', '09-07', 9, 17.75, 'moneda'], // bitcoin, moneda de curso legal en El Salvador (2021)
  ['09-07', '09-07', 17.75, 22, 'ahuachapan'], // la noche de los farolitos, como en Ahuachapán (valle3d/fuente/farolitos.js)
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
  return x ? x[4] : turnoDeVisita(f, h) || (cafe(md, h) ? 'cafe' : '');
}
/** (570, 571) Lo del patio de la escuela: el día que se miden los oseznos y, una vez al mes, el del mural. */
const patio = (f, h) => (seMide(f, h) ? 'mide' : sePinta(f, h) ? 'pinta' : '');
const LLUEVE = { llovizna: 0.4, lluvia: 0.7, aguacero: 1 };
/** Los turnos que mandan sobre estas fechas: la lluvia y todo lo que el calendario de la app ya cuenta ese día (fiestas y visitas). */
const MANDA = /^(tp-lluvia|tp-charcos|vi-|sr-|ss-|sg-|m10-|p1[457]-|ag-|n1-|d-|i12-|nb-|f31-|n25-|e[16]-|desfile$)/;
/** La foto de fin de año (valle3d/fuente/foto-ano.js): el 31, ya vestidos de estreno y con la última luz de la tarde. */
export const FOTO = 15.5;
/** (545) Al escampar, primero los charcos; desde las seis y cinco, los barquitos de papel en la quebrada (valle3d/fuente/barquitos.js). */
const BARQUITOS = 18 + 5 / 60;
/** Los viernes por la noche, si no hay otra cosa, el pueblo enciende una fogata en el prado (valle3d/fuente/fogata.js). */
const fogata = (turno, f) => turno === 'fresca' && new Date(`${f}T12:00:00Z`).getUTCDay() === 5;
/** Los domingos, de la salida de misa al almuerzo, el osezno vende el periódico (valle3d/fuente/voceador.js). */
const voceador = (turno, f, h) => turno === 'mananaLibre' && h >= 10 && new Date(`${f}T12:00:00Z`).getUTCDay() === 0;
/** (572) Los domingos, de vuelta del partido y antes de las pupusas, la maestra saca la pizarra (valle3d/fuente/pizarra.js). */
const pizarra = (turno, f, h) => turno === 'vuelta' && h >= 16.5 && new Date(`${f}T12:00:00Z`).getUTCDay() === 0;
/** (482) Antes de la lluvia: la tormenta se ve al otro lado del lago desde las 13:15 y a las dos ya está encima. De 0 a 1. */
export const frente = (tiempo, h) => (tiempo === 'frente' && h >= 13.25 && h < 14 ? Math.max(0.02, (h - 13.25) / 0.75) : 0);
/** Desde y media, el viento ya se nota en la plaza (valle3d/fuente/tormenta.js). */
const chubasco = (turno, h, tiempo) => turno === 'siesta' && h >= 13.5 && tiempo === 'frente';
/** (531) La noche más llena del mes el músico no se va a dormir: toca hasta las once y media (cielo.js: `plenilunio`). */
const serenata = (turno, h, plena) => plena && turno === 'duerme' && h >= 22 && h < 23.5;
/** (534) En la canícula, del 15 de julio al 15 de agosto, las tardes no traen lluvia: de dos a cinco los oseznos se van a la laguna (valle3d/fuente/verano.js). */
const canicula = (turno, f, h, tiempo) => (turno === 'tarde' || turno === 'vuelta') && h < 17 && f.slice(5) >= '07-15' && f.slice(5) <= '08-15' && !(tiempo in LLUEVE);
/** (554) Un día en la playa: de lunes a miércoles Santo y del 1 al 4 de agosto, de ocho a cinco (el domingo, después de misa; si toca pintar el mural, después de pintarlo), medio pueblo se va en el tren
 * (valle3d/fuente/playa-gente.js). El jueves y el viernes hay silencio, el Sábado de Gloria van a la laguna y el 5 y el 6 la fiesta es en la plaza.
 * @param {string} f @param {number} h @param {string} pascua el Domingo de Pascua de ese año (AAAA-MM-DD) */
export function diaDePlaya(f, h, pascua) {
  const md = f.slice(5), faltan = (Date.parse(`${pascua}T12:00:00Z`) - Date.parse(`${f}T12:00:00Z`)) / 864e5;
  return ((md >= '08-01' && md <= '08-04') || (faltan >= 4 && faltan <= 6)) && h >= (!new Date(`${f}T12:00:00Z`).getUTCDay() ? 10 : sePinta(f, 10) ? 12 : 8) && h < 17;
}
/** (583) Flores y Palmas, como en Panchimalco: el primer domingo de mayo, con la procesión a las tres (valle3d/fuente/palmas.js). Va antes que la visita o el partido de ese domingo. */
const palmas = (f, h, tiempo) => h >= 15 && h < 17.75 && /-05-0[1-7]$/.test(f) && new Date(`${f}T12:00:00Z`).getUTCDay() === 0 && !(tiempo in LLUEVE);
/** (582) El concurso de piscuchas, cuatro tardes al año mientras sopla: los dos últimos domingos de octubre y, en noviembre, el segundo y el cuarto sábado (valle3d/fuente/concurso.js). */
const concurso = (turno, f, h, tiempo) => {
  const s = new Date(`${f}T12:00:00Z`).getUTCDay(), md = f.slice(5), n = Math.ceil(Number(md.slice(3)) / 7);
  return /^(tarde|tp-mejenga|vuelta)$/.test(turno) && h >= 14.5 && h < 17 && !(tiempo in LLUEVE) && ((s === 0 && md >= '10-18' && md <= '10-31') || (s === 6 && md >= '11-01' && md <= '11-30' && (n === 2 || n === 4)));
};
/** (581) El 15 de septiembre, un rato antes y un rato después del desfile, se van a casa a cambiarse: primero unos y luego otros (valle3d/fuente/patria.js). */
const seVisten = (turno, h) => (turno === 'p15-banderitas' && h > 6.66 ? (h > 6.82 ? 'vistiendose' : 'visten') : turno === 'desfile' && h > 11.84 ? (h < 11.9 ? 'guardan' : 'vistiendose') : turno === 'p15-plaza' && h < 12.16 ? 'visten' : '');
/** (533) La noche que se va la luz (cielo.js: `apagon`): de 20:30 a 21:30 el pueblo está a oscuras y el farolero va de poste en poste; al volver, le aplauden.
 * @param {boolean} es si es esa noche @param {number} h @returns {'' | 'apagon' | 'heroe'} */
export const sinLuz = (es, h) => (!es || h < 20.5 || h >= 22 ? '' : h < 21.5 ? 'apagon' : 'heroe');
/** (580) Qué le pasa a la luz del pueblo: la noche de los farolitos no se prende ningún poste ('papel'); otras noches, lo de `sinLuz`.
 * @param {any} C `window.libroCielo` @param {string} f @param {number} h @param {boolean} [otra] si hay cumpleaños o fiesta de una meta, que se celebran con luz */
export const laLuz = (C, f, h, otra = false) => (otra ? '' : f.slice(5) === '09-07' && h >= 17.5 && h < 22 ? 'papel' : sinLuz(C.apagon(f), h));
/** Lo que se cuenta en la plaza: el turno de la app o, si no es de fiesta, el pastel de quien cumple hoy (de 15:00 a 21:00) o el momento de la fecha.
 * @param {string | undefined} turno @param {string} f @param {number} h @param {boolean} [cumple] @param {string} [tiempo] el de `cielo.js` @param {boolean} [plena] la noche más llena del mes
 * @param {string} [oscuras] lo de `sinLuz` @param {number} [carta] desde qué hora desentierran el cofre, si hoy se abre una carta (`cofre`) @param {string} [pascua] el Domingo de Pascua de ese año, por si toca playa */
export const momentoDelDia = (turno, f, h, cumple = false, tiempo = '', plena = false, oscuras = '', carta = 0, pascua = '') => seVisten(turno, h) || (palmas(f, h, tiempo) && 'palmas') || (turno === 'f31-estreno' && h >= FOTO ? 'f31-foto' : turno === 'tp-charcos' && h >= BARQUITOS ? 'barquitos' : MANDA.test(turno ?? '') ? turno : carta && h >= carta && h < 21 ? 'capsula' : cumple && h >= 15 && h < 21 ? 'cumple' : patio(f, h) || fechaEspecial(f, h) || (pascua && diaDePlaya(f, h, pascua) && !(tiempo in LLUEVE) && 'playa') || (concurso(turno, f, h, tiempo) && 'concurso') || turnoDeObra(f, h) || turnoDelCirco(f, h) || (turno === 'fresca' && oscuras ? oscuras : fogata(turno, f) ? 'fogata' : hayCuento(turno, f, h, plena) ? 'cuentos' : voceador(turno, f, h) ? 'voceador' : pizarra(turno, f, h) ? 'pizarra' : chubasco(turno, h, tiempo) ? 'chubasco' : serenata(turno, h, plena) ? 'luna' : canicula(turno, f, h, tiempo) ? 'canicula' : turno));

/** El Domingo de Pascua del año de ese día. @param {any} C `window.libroCielo` @param {string} f */
const pascuaDe = (C, f) => C.pascua(Number(f.slice(0, 4)));
/** Si a esa hora los vecinos andan en lo de cualquier tarde: ahí cabe la cosecha del huerto (541). @param {any} C `window.libroCielo` @returns {(f: string, h: number) => boolean} */
export const tardeLibre = (C) => (f, h) => momentoDelDia(C.turno(f, h), f, h, false, '', false, '', 0, pascuaDe(C, f)) === 'vuelta';
/** Lo mismo que `momentoDelDia`, con lo que necesita mirar otros días. Es lo que usan el valle y el viaje por el año. @param {any} C @param {string} f @param {number} h
 * @param {{ turno?: string, cumple?: boolean, tiempo?: string, carta?: number }} [hoy] si ya se saben, los de ahora */
export function momentoEn(C, f, h, { turno = C.turno(f, h), cumple = false, tiempo = C.tiempo(f, h).estado, carta = 0 } = {}) {
  const m = momentoDelDia(turno, f, h, cumple, tiempo, C.plenilunio(f), sinLuz(C.apagon(f) && !cumple && !carta, h), carta, pascuaDe(C, f));
  return (m === 'vuelta' && turnoDelHuerto(f, h, tardeLibre(C))) || m;
}

/** (573) El cofre de la ceiba: una cinta por carta sellada, del color de quien la escribió, y desde qué hora se desentierra la que se abre hoy: a las cinco
 * de la tarde o, si alguien cumple años, a las seis, después del pastel (0: ninguna). La que se abrió pasadas las nueve de la noche espera al día siguiente.
 * De lo que dicen las cartas aquí no llega nada. @param {{ autor: string, abierta: boolean, abre_fecha: string | null, abierta_ts: number | null }[]} cartas
 * @param {string} f @param {number} h @param {(ms: number) => string} diaDe @param {boolean} [cumple] */
export function cofre(cartas, f, h, diaDe, cumple = false) {
  const quienes = [...new Set(cartas.map((c) => c.autor))], hoy = cartas.filter((c) => c.abierta && (c.abre_fecha ?? diaDe(((c.abierta_ts ?? 0) + 10800) * 1000)) === f);
  const abre = hoy.length ? (cumple ? 18 : 17) : 0, fuera = Boolean(abre) && h >= abre;
  return { cintas: cartas.filter((c) => !c.abierta || (!fuera && hoy.includes(c))).map((c) => quienes.indexOf(c.autor)), abre, abierto: fuera };
}

/** El tiempo que hace, de 0 a 1 cada cosa, a partir de lo que `cielo.js` deja en `<html>`. */
export function tiempoDelValle({ tiempo = '', viento = '', arcos = '0', suelo = '' }, mar = 0) {
  const lluvia = suelo === 'saltos' ? LLUEVE[tiempo] ?? 0.7 : 0;
  return {
    lluvia, gris: lluvia ? 0.75 + 0.25 * lluvia : tiempo === 'frente' ? 0.3 : tiempo === 'escampa' ? 0.12 : 0,
    viento: { fuerte: 1, brisa: 0.35 }[viento] ?? 0.08, charcos: suelo === 'charcos' ? 1 : lluvia ? 0.55 : 0, arco: arcos === '0' || !arcos ? 0 : 1, doble: arcos === '2' ? 1 : 0, mar,
  };
}

/** Un número fijo de 0 a 1 para cada fecha: así unos días nieva y otros no, y es lo mismo en todos los aparatos. */
const suerte = (f, n) => { let k = n * 2654435761; for (const c of f) k = Math.imul(k ^ c.charCodeAt(0), 16777619); k = Math.imul(k ^ (k >>> 15), 2246822507); return ((k ^ (k >>> 13)) >>> 0) / 4294967296; };
const sube = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Lo propio del frío, de 0 a 1 cada cosa. La nieve es solo de la cumbre: abajo, en El Salvador, no nieva.
 * `nevada`: la que hay en el suelo de arriba (todo diciembre y enero); `nieva`: la que está cayendo, algunos días por la mañana y al caer la
 * tarde, y siempre en Nochebuena, Navidad y la noche del 31; `frio`: el vaho de abajo, de madrugada; `neblina`: la que amanece entre las casas
 * uno de cada tres días y se levanta antes de las nueve. @param {string} f @param {number} h la hora, con decimales */
export function invierno(f, h) {
  const md = f.slice(5), nieve = md >= '12-01' || md <= '01-31', fresco = md >= '11-15' || md <= '02-10', seguro = ['12-24', '12-25', '12-31'].includes(md), madruga = ['12-25', '01-01'].includes(md);
  const tramo = (a, b) => sube(a, a + 0.5, h) * (1 - sube(b - 0.5, b, h));
  return {
    nevada: nieve ? 1 : 0,
    nieva: !nieve ? 0 : Math.max(madruga ? 1 - sube(1, 1.5, h) : 0, seguro || suerte(f, 1) < 0.45 ? Math.max(tramo(6, 10.5), tramo(16, seguro ? 26 : 21.5)) : 0),
    frio: fresco ? Math.max(1 - sube(7.4, 8.6, h), sube(20.5, 21.5, h)) : 0,
    neblina: fresco && md !== '12-25' && md !== '01-01' && suerte(f, 2) < 0.34 ? sube(4.6, 5.6, h) * (1 - sube(6.9, 8.6, h)) : 0,
  };
}

/** (512) La noche en la parada: el día en que se llega a una meta se acampa ahí. De 18:30 a 22:00, con los de la cumbre de visita; después se duerme, hasta
 * que amanece al otro día. @param {string[]} llegadas los días en que se llegó @param {string} f @param {number} h @returns {'' | 'visita' | 'duerme'} */
export function acampada(llegadas, f, h) {
  if (h >= 18.5) return !llegadas.includes(f) ? '' : h < 22 ? 'visita' : 'duerme';
  return h < 5.25 && llegadas.includes(new Date(Date.parse(`${f}T12:00:00Z`) - 864e5).toISOString().slice(0, 10)) ? 'duerme' : '';
}

/** (815) Las ventanas que siguen encendidas hasta poco antes de las once: se apagan juntas con «Buenas noches», el último programa de la tele. */
const ULTIMAS = 0.375;
/** Las luces del pueblo, de 0 a 1. `sale`: el farolero hace su ronda (si se abre la app en ese rato, también); `faroles`: ya toca que alumbren;
 * `ventanas`: cuántas hay encendidas, que se apagan de una en una; `maestra`: la suya, la última; `horno`: el de la panadera, de cuatro a ocho
 * menos los lunes; `humo`: las cocinas de atrás. En las noches de fiesta no se apaga nadie.
 * `apagon`, solo la noche que se va la luz: por dónde va, de 0 a 1. Sin `sale` (la noche de los farolitos), los postes se quedan sin prender y nadie los arregla.
 * @param {string} f @param {number} h @param {string} [turno] @param {string} [oscuras] lo de `laLuz` */
export function luces(f, h, turno = '', oscuras = '') {
  const fiesta = /^(n1-|nb-|f31-|n25-|i12-|p14-|d-)/.test(turno) && !/duerme|madruga/.test(turno), lunes = new Date(`${f}T12:00:00Z`).getUTCDay() === 1, papel = oscuras === 'papel';
  return {
    sale: (h >= 17.5 && h < 18.25 && !papel) || oscuras === 'apagon', ...((papel || oscuras === 'apagon') && { apagon: papel ? 0.01 : Math.max(0.01, h - 20.5) }), faroles: h >= 17.5 || h < 7 ? 1 : 0,
    ventanas: fiesta ? 1 : h < 5 ? 0 : h < 12 ? sube(5, 5.8, h) : h < 20 || papel ? sube(17.7, 18.6, h) : h < 22.95 ? Math.max(ULTIMAS, 1 - Math.max(0, h - 20.4) / 2.4) : ULTIMAS * (1 - sube(22.95, 23.05, h)),
    maestra: fiesta || (h >= 17.7 && h < 23.3) || (h >= 5.4 && h < 12) ? 1 : 0,
    horno: lunes ? 0 : sube(3.9, 4.2, h) * (1 - sube(7.6, 8.4, h)),
    humo: Math.max(sube(5.2, 5.8, h) * (1 - sube(7, 7.8, h)), sube(17.2, 17.9, h) * (1 - sube(20, 20.8, h))),
  };
}
