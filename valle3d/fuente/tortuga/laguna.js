// (843) La laguna de siempre. En la montaña tortuga el velero del horizonte pasa sesenta metros más lejos, por detrás de donde nada la cría, y se ve del mismo tamaño y en el mismo sitio.
import { vidaDelAgua as laDeSiempre } from '../laguna.js';
import { VELA } from './pasan.js';

export * from '../laguna.js';
/** Cuánto más lejos de quien mira desde la portada. */
const LEJOS = 1.18, OJO_Z = 220;
export function vidaDelAgua() {
  const G = laDeSiempre(), { mueve, velero } = G.userData;
  G.userData.mueve = (...a) => { mueve(...a); velero.position.x *= LEJOS; velero.position.z = OJO_Z - (OJO_Z - velero.position.z) * LEJOS; velero.scale.multiplyScalar(LEJOS); VELA.x = velero.position.x; VELA.z = velero.position.z; VELA.hay = Math.min(1, velero.scale.x); };
  return G;
}
