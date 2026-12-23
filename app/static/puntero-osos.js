// Los osos se fijan en el ratón cuando pasa cerca (campamento 437). Un solo oyente para la escena y, por figura, cuánta atención presta:
// sube y baja con calma, así que nadie gira la cabeza de golpe. Con el dedo no hay puntero que seguir y no pasa nada.
const raton = { x: 0, y: 0, t: -99 };
let casa = null;
const mover = (e) => {
  if (e.pointerType !== 'mouse' || !casa?.isConnected) return;
  const r = casa.getBoundingClientRect();
  raton.x = e.clientX - r.left; raton.y = e.clientY - r.top; raton.t = performance.now() / 1000;
};
/** Escucha al ratón sobre esta escena (`#montana`). Llamarlo otra vez con la misma no hace nada. */
export function escuchar(host) {
  if (!casa) addEventListener('pointermove', mover, { passive: true });
  casa = host;
}
/** Cuánto se nota el ratón a esta distancia y tanto tiempo después de moverse: de 0 a 1. */
export function interes(lejos, hace, alcance = 230) {
  return Math.max(0, Math.min(1, (alcance - lejos) / (alcance * 0.45))) * Math.max(0, Math.min(1, (3.2 - hace) / 0.8));
}
/**
 * Mezcla la mirada de siempre (`faz`) con la del ratón. `s` guarda la atención de esa figura; (x, y): su cabeza en la escena;
 * `lado`: −1 si el dibujo va en espejo.
 */
export function atender(s, faz, x, y, lado, t) {
  const dx = raton.x - x, dy = raton.y - y, lejos = Math.hypot(dx, dy), dt = Math.min(0.1, Math.max(0, t - (s.visto ?? t)));
  s.visto = t;
  const quiere = interes(lejos, t - raton.t);
  s.caso = (s.caso ?? 0) + (quiere - (s.caso ?? 0)) * (1 - Math.exp(-dt * 6));
  if (s.caso < 0.004) return faz;
  const k = 1 / Math.max(46, lejos), va = [dx * k * 1.15 * lado, Math.max(-1, Math.min(1, dy * k))];
  return faz.map((v, i) => v + (va[i] - v) * s.caso);
}
