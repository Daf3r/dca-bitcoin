// La calle de las metas se sirve aparte. Sin entregas no hay que descargar sus casas ni el carrusel.
import { hay, trae } from './aparte.js';

const CALLE = 'obras-islas',
  VACIA = {};
export const delMapa = () => hay(CALLE) ?? VACIA;
export const pideCalle = (p) => (hay(CALLE) || !p || !(p.n || p.parte != null || p.obras || p.lleva) ? null : trae(CALLE));
