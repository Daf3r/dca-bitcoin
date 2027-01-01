// La tarima de las islas necesita aire entre el borde de la lona y las orejas
// del guía. El palo sigue anclado al suelo y conserva el gesto de abrirse.
import { paraguas as deCasa } from '../tres-cosas.js';

export * from '../tres-cosas.js';

export function paraguas(r = 5.6, h = 8.24) {
  const toldo = deCasa(r, h);
  toldo.grupo.name = 'Sombrilla del islote';
  return toldo;
}
