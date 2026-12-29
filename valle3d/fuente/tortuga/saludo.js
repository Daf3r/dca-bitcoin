// (837) Cuánto gira la punta de la aleta en alto en el segundo `s` de la hora: la misma cuenta de respira.js, que mueve su piel. Lo que se cuelga de ella (la estrella, la cuerda de agosto) va con ella cuando saluda.
import { paso, tope } from './util.js';

/** La punta. */
export const PUNTA = [53.4, 38.2, 13];
export function saludo(s, duerme) {
  const lejos = Math.hypot(PUNTA[0] - 42, PUNTA[1] - 19) / 40, f = ((s + 60) % 120) - lejos * 0.32, va = paso(0.2, 1.2, f) * (1 - paso(9.4, 11.4, f)) * (1 - duerme), baja = 1 - Math.cos(tope(f - 0.6, 0, 10.2) * 1.848);
  return -(0.014 * Math.sin(s * 0.5236) - 0.05 * paso(0, 0.5, f) * (1 - paso(0.7, 1.5, f)) * (1 - duerme) + va * 0.42 * (baja * 0.5) ** 1.5 * (0.7 + 0.45 * lejos));
}
