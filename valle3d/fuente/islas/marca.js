// (905) La señal de una etapa grande: dos pilotes a los lados del camino, con su franja, su soga y su tapa de latón. De piedra clara se confundían con las losas.
// Van hondos y pegados al borde: en una rampa llegan al suelo, y en una pasarela quedan amarrados a ella, a la altura de sus tablas.
import * as T from 'three';
import { PISA } from './monte.js';
import { BRONCE, CORAL, CREMA, LATON, NOGAL, ROBLE, SOGA } from './paleta.js';

export function MARCA(m, s) {
  m.en({ y: PISA(s) }, () => {
    for (const x of [-1.2, 1.2]) {
      m.cil(0.21, 0.18, 2.3, [ROBLE, NOGAL], { x, y: -0.05, n: 12 });
      for (const [y, c] of [[0.8, CREMA], [0.93, CORAL]]) m.cil(0.202, 0.2, 0.13, c, { x, y, n: 12 });
      for (const y of [0.42, 0.51]) m.pon(new T.TorusGeometry(0.205, 0.045, 5, 12).rotateX(Math.PI / 2), SOGA, { x, y });
      m.cil(0.225, 0.225, 0.08, BRONCE, { x, y: 1.1, n: 12 }).esfera(0.2, LATON, { x, y: 1.13, sy: 0.55, n: 12 });
    }
  });
}
