// Se conservan las mallas del pueblo, sus bisagras y los intervalos de las puertas.
// Lo que sopla arriba se monta después, cuando ya sabemos dónde están todos los palos.
import { pueblo as monta } from '../pueblo.js';
import { aire, PORTALES } from './puerto.js';
import { matePuerto } from './veta-puerto.js';
export * from '../pueblo.js';

export function pueblo() {
  PORTALES.length = 0;
  const grupo = monta();
  grupo.userData.casas.malla.material = matePuerto();
  // La campana se mueve dentro de la sombra de su torre.
  grupo.userData.campana.material = matePuerto();
  grupo.userData.campana.castShadow = false;
  grupo.add(aire());
  return grupo;
}
