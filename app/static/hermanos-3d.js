// (673) Qué hacen hoy los tres hermanos de la cumbre: de su día de siempre, los ratos que caben. Ellos son vida diaria, lo último de la lista: si el pueblo está de fiesta, si llueve o si hay visita, ese rato no
// salen. Aquí solo se decide cuándo; por dónde van y qué hacen, en valle3d/fuente/tres-plan.js y tres-lugares.js. Todo sale de la fecha y de la hora, así que todos los aparatos ven lo mismo.
import { momentoEn } from './fechas-3d.js';

/** Un día cualquiera en la plaza (lo que dice `momentoEn`): ninguna fiesta, ninguna visita. */
const CORRIENTE = ['', 'alba', 'amanece', 'manana', 'mananaLibre', 'mercado', 'voceador', 'cafe', 'tortillas', 'salida', 'siesta', 'tarde', 'vuelta'];
/** Los ratos, en orden: [cuál, de qué hora, a qué hora, con qué momentos de la plaza caben]. */
const RATOS = [
  ['saludan', 7.5, 8.25, [...CORRIENTE, 'misa', 'ss-silencio']],
  ['pesca', 8.5, 9.75, CORRIENTE],
  ['escuela', 10, 11.25, CORRIENTE],
  ['cartero', 11.5, 11.75, ['manana', 'mananaLibre', 'voceador', 'tortillas']],
  ['libreria', 11.8, 12.2, ['manana', 'mananaLibre', 'voceador', 'tortillas']],
  ['comen', 12.25, 13.25, ['tortillas', 'salida', 'siesta', 'ss-silencio']],
];
const MOJA = /^(llovizna|lluvia|aguacero)$/;
/** Los ratos de ese día, como los pide el valle: `[[cuál, desde, hasta]…]`. @param {any} C `window.libroCielo` @param {string} f @param {{ cumple?: boolean, carta?: number }} [hoy]
 * @returns {[string, number, number][]} */
export function ratosDe(C, f, hoy = {}) {
  const cabe = (a, b, momentos) => {
    for (let h = a - 0.05; h < b + 0.1; h += 0.25) if (!momentos.includes(momentoEn(C, f, h, hoy)) || MOJA.test(C.tiempo(f, h).estado)) return false;
    return true;
  };
  return RATOS.filter(([, a, b, momentos]) => cabe(a, b, momentos)).map(([r, a, b]) => [r, a, b]);
}
/** Minutos antes de que lleguen en que el pueblo ya se acomoda, para que nadie se cruce con ellos. */
const ANTES = 2 / 60;
/** Lo que se ve en la plaza ese rato: lo de siempre o, si ellos andan entre las casas, lo que el pueblo hace con ellos. @param {string} momento @param {[string, number, number][]} ratos @param {number} h */
export function conEllos(momento, ratos, h) {
  const en = (r, hasta) => ratos.some(([q, a]) => q === r && h >= a - ANTES && h < hasta);
  return en('comen', 13.5) ? 'comen' : en('cartero', 12.25 - ANTES) ? 'reparten' : momento;
}
