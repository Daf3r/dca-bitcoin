// (843) La laguna de siempre. En la montaña tortuga el velero del horizonte pasa sesenta metros más lejos, por detrás de donde nada la cría, y se ve del mismo tamaño y en el mismo sitio.
import { vidaDelAgua as laDeSiempre } from '../laguna.js';

export * from '../laguna.js';
/** Cuánto más lejos de quien mira desde la portada. */
const LEJOS = 1.18, OJO_Z = 220;
export function vidaDelAgua() {
  const G = laDeSiempre(), { mueve, velero } = G.userData;
  G.userData.mueve = (...a) => { mueve(...a); velero.position.x *= LEJOS; velero.position.z = OJO_Z - (OJO_Z - velero.position.z) * LEJOS; velero.scale.multiplyScalar(LEJOS); };
  return G;
}
