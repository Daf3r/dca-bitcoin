// (661) Lo que se esculpe una vez y viaja ya hecho en reino.bin (cuece.mjs): la peña y, después, sus vecinos de lejos.
import { vecindad } from './gente.js';
import { esculpe } from './pena.js';

/** De la peña se quitan los pedazos sueltos, que quedaban en el aire. A un vecino de cuarenta puntos de alto, un dedo de más no se le nota. */
export const moldes = () => [
  { ...esculpe(), aparta: 0.16, fino: 128, gira: 127, deUna: true },
  ...vecindad().map(([g, c]) => ({ P: g.attributes.position.array, N: g.attributes.normal.array, C: g.attributes.color.array, I: g.index.array, filo: new Set(c.index.array), aparta: 1.3, fino: 8, gira: 127 })),
];
