// Diez oficios. Se conserva el esqueleto en los relevos, al bajar al
// prado y al regresar. En el barco se sientan doblando sus propias patas.
import { cose, MANO_D, MANO_I } from './costura-de-mar.js';
import { deViaje } from './perfiles-de-oso.js';
import { vistenVisitas } from './vecinos-del-mar.js';
import { Tobi } from './reno.js';
import { Lucho, Marina, Santi, Zeno } from './gente-de-proa.js';
import { Bruno, Runa, Ulises, Ferran, Jiro } from './gente-de-popa.js';

export const OFICIOS = [
  ['lucho', 'Lucho', 'capitán'], ['jiro', 'Jiro', 'timonel'], ['marina', 'Marina', 'navegante'],
  ['santi', 'Santi', 'cocinero'], ['runa', 'Runa', 'arqueóloga'], ['tobi', 'Tobi', 'médico'],
  ['zeno', 'Zeno', 'espadachín'], ['bruno', 'Bruno', 'músico'], ['ulises', 'Ulises', 'vigía'],
  ['ferran', 'Ferran', 'carpintero'],
];
export function visten(c) {
  cose(c);
  const visitas = vistenVisitas(c);
  Object.assign(c.VESTIR, {
    lucho: Lucho, zeno: Zeno, marina: Marina, santi: Santi, tobi: Tobi,
    runa: Runa, ferran: Ferran, ulises: Ulises, jiro: Jiro, bruno: Bruno,
  });
  const puestos = [...OFICIOS.map(([q]) => q), ...Object.keys(visitas), 'calafate', 'vigia', 'velera', 'contramaestra'];
  for (const q of puestos) c.VESTIR[q] = deViaje(c.VESTIR[q]);
  // Al guardar la bandeja y el tomo, el pivote es el punto de contacto
  // con la pata. Si se usa el centro se separan de la mano al encogerse.
  Object.assign(c.SUELTOS, {
    marina: [MANO_I, [-21, 25, 26]], santi: [MANO_D, [33.232, 33.3, 26.406]],
    runa: [MANO_I, [-6.622, 29.281, 21.98]], ulises: [MANO_I, [-26, 27, 26.8]],
    bruno: [c.CUERPO, [-7.85, 27.8, 25.53]],
  });
}
