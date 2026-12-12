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
