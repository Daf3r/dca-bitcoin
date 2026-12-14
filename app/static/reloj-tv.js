import { horaSV } from './lib.js';

/**
 * La hora que dice el reloj de la tele: la de `libro.hora` si se fijó (para probar otra hora, como el cielo), si no, la real de El
 * Salvador. Nunca la del atardecer acelerado de las 18:00 (ese solo mueve el cielo: `libroCielo.hora()` la devolvería).
 */
export function horaReloj(ms = Date.now()) {
  let f = Number.NaN;
  try { f = Number.parseFloat(localStorage.getItem('libro.hora')); } catch { /* sin almacenamiento: la real */ }
  if (f >= 0 && f < 24) { const min = Math.round(f * 60); return { h: Math.floor(min / 60) % 24, m: min % 60 }; }
  const { h, m } = horaSV(ms);
  return { h, m };
}

export const CLAVE_DUERME = 'libro.tv.duerme';
/** ¿Duerme la tele de noche en este dispositivo? Sí, salvo que se apagara (`libro.tv.duerme` = `0`). */
export const teleDuermeActiva = () => { try { return localStorage.getItem(CLAVE_DUERME) !== '0'; } catch { return true; } };

/**
 * Un ocaso cada cuatro minutos. La visita solo conoce la vigencia del
 * enlace. El tramo de ida ocupa 3 minutos y medio, el de vuelta 30 s.
 * La curva tiene velocidad cero en ambos extremos para enlazar los ciclos.
 */
export function luzCompartida(restanMs) {
  const t=(240000-restanMs%240000)%240000;
  const f=t<210000?t/210000:(240000-t)/30000;
  return 17+2.5*f*f*(3-2*f);
}
