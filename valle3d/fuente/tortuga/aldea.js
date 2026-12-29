// (830) Lo que comparten las casas de la montaña tortuga que no son de la plaza (el barrio, la estación, las casitas del lago, el portón): el techo de palma a dos aguas en vez del de teja. Las de la plaza
// y la fila de atrás están en casas.js. Toma el lugar de ../aldea.js, y de ella saca lo que aquí es igual.
import * as teja from '../aldea.js';
import { dosAguas } from './casas.js';

export * from '../aldea.js';
/** El techo de palma. Los colores de teja que le pidan no cuentan: aquí toda la palma es de la misma. */
export const tejado = (m, w, d, alto, { a = 0.42, semi = 1 } = {}) => dosAguas(m, w, d, alto, { a, semi });
export const KIOSCO = { ...teja.KIOSCO, borde: '#f3dcc0' };
export const adornaPlaza = () => {}, adornaEscuela = () => {};
