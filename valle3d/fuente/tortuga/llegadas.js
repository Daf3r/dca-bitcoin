// (830) Lo que se abre y se enciende al llegar «Tú» a cada campamento de la tortuga: la casa caracola, la almeja con su perla y el abanico de la cumbre. Sale solo de por dónde va él:
// no se guarda nada, y si el saldo baja se cierra como se abrió. Toma el lugar de ../llegadas.js.
import { U } from './materiales.js';
import { PARADAS } from './terreno.js';
import { tope } from './util.js';

const { abs, min, sign } = Math;
/** Lo que tarda en abrirse cada uno, en segundos. */
const TARDA = [2.4, 3.2, 4.4];
/** La primera vez se pone todo como toca, sin verlo moverse: al abrir la app, la cumbre no se cierra delante de nadie. */
let primera = true;
/** Acerca `uLlega` a lo que toca con «Tú» a los `s` metros. `hace`, en una foto, hace cuántos segundos llegó; `deUna`, ya abierto; `ventanas`, cuántas quedan encendidas en el pueblo, de 0 a 1. */
export function avanzaLlegadas(s, dt, { foto = false, hace, deUna = false, ventanas = U.uPueblo.value.x } = {}) {
  const v = U.uLlega.value;
  deUna ||= primera; primera = false;
  ['x', 'y', 'z'].forEach((k, i) => {
    const va = Number(s >= PARADAS[i + 1] - 1), falta = va - v[k], ultimo = !(s >= PARADAS[i + 2] - 1);
    v[k] = foto && ultimo ? va * tope((hace ?? TARDA[i]) / TARDA[i]) : foto || deUna ? va : v[k] + sign(falta) * min(dt / TARDA[i], abs(falta));
  });
  // Ella se duerme cuando el pueblo apaga la última ventana, y abre los ojos al amanecer.
  const va = Number(U.uNoche.value > 0.85 && ventanas < 0.12), q = U.uDuerme;
  q.value = foto || deUna ? va : q.value + sign(va - q.value) * min(dt / 2.6, abs(va - q.value));
}
