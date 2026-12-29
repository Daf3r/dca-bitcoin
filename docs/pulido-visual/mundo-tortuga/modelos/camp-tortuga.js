// Qué hace la tortuga, en números: respira, saluda con la aleta en alto, mueve el timón y duerme de noche. Hoy está quieta: esto es la propuesta de cuánto y qué parte, y la prueba de que nada de lo que se pisa va encima.
// Lo que lleva sendero (la aleta de la izquierda, el caparazón y el arrecife) pesa 0 siempre. TORTUGA_VIVE=saluda|respira|duerme la congela en su punto más lejano; TORTUGA_VIVE=mapa pinta de coral lo que se mueve.
import { mezcla, paso } from './util.js';
const { cos, sin, max } = Math;
/** Cuánto obedece el punto a cada movimiento. La cabeza empieza a moverse delante de la nuca; la aleta, a siete metros de donde nace, y la punta es la que más va. */
export function pesoDeTortuga(x, y, z) {
  const cabeza = x > -2 && x < 17 && y > 4 ? paso(28.8, 35, z) : 0, aleta = z > 4 && z < 32 && y > 10 && x > 40 ? paso(43.5, 53, x + max(0, y - 20) * 0.5) : 0, timon = z < -44 && y < 12 ? paso(-46, -58, z) : 0;
  return { cabeza, aleta, timon };
}
/** Los números de cada cosa: metros, radianes, segundos y horas. */
export const VIDA = {
  respira: { sube: 0.22, cada: 7.5, de: '5:30', a: '20:30' }, duerme: { baja: 0.35, sube: 0.1, cada: 12, tarda: 90, de: '20:30', a: '5:30' },
  saluda: { giro: 0.1, veces: 3, dura: 9, horas: ['7:00', '12:00', '17:30'] }, timon: { mueve: 0.35, cada: 11 },
};
/** Dónde queda un punto: `r`, la respiración (-1 a 1); `s`, el saludo (-1 a 1); `d`, dormida (0 a 1); `t`, el timón (-1 a 1). La aleta gira en su plano, alrededor de donde nace. */
export function mueveTortuga([x, y, z], { r = 0, s = 0, d = 0, t = 0 } = {}) {
  const w = pesoDeTortuga(x, y, z), a = -VIDA.saluda.giro * s * w.aleta, px = 42, py = 19, dx = x - px, dy = y - py;
  const X = px + dx * cos(a) - dy * sin(a), Y = py + dx * sin(a) + dy * cos(a);
  return [mezcla(x, X, w.aleta > 0 ? 1 : 0) + VIDA.timon.mueve * t * w.timon, (w.aleta > 0 ? Y : y) + w.cabeza * (VIDA.respira.sube * r * mezcla(1, 0.45, d) - VIDA.duerme.baja * d), z];
}
