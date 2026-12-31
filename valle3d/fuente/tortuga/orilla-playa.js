// (834) La arena clara de la playa de atrás, como la del resto del mundo, y lo que la familia dejó en ella: tres tablas clavadas junto al apeadero y tres nidos de tortuga marcados, lejos de donde
// se juega. Toma el lugar de ../orilla-playa.js.
import { deAtras } from './atras-tarde.js';
import { arma } from './enseres.js';
import { nido, tablas } from './marea.js';

/** Seca, con sombra, mojada y la del fondo. */
export const ARENAS = ['#f0dcae', '#dec28e', '#b3966a', '#6fb0a4'];
export const RESPLANDORES = [];
export function orilla(m, _v, { arena, piezas }) {
  // La lancha varada quedó encajada: la arena le hizo su camita por los dos lados.
  for (const [x, z, sx, sz, ry] of [[-88.3, -49.35, 1.7, 0.62, 0.08], [-88.0, -51.0, 1.9, 0.6, -0.1], [-86.6, -50.2, 0.8, 0.9, 0], [-90.4, -49.2, 1.3, 0.5, 0.1]]) m.esfera(1, ['#d9bf8c', '#ecd8a8'], { x, y: arena(x, z) - 0.04, z, sx, sy: 0.24, sz, ry, n: 16 });
  m.en({ x: -54.4, z: -47.0 }, () => tablas(m, (d) => arena(-54.4 + d, -47)));
  for (const [x, z, c] of [[-44.9, -43.2, '#f0705a'], [-43.8, -39.4, '#25a79c'], [-40.6, -40.6, '#ffce6a']]) m.en({ x, y: arena(x, z), z }, () => nido(m, c));
  return deAtras((v) => v.vidaDeAtras(arena, arma), piezas);
}
