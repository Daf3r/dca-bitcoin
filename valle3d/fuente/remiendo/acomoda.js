// (662) Los pedazos de la izquierda, debajo del panel del saldo: que no les tape la copa. El panel va en la columna de la app, que mide 1200. Toma el lugar de ../acomoda.js.
import { bajaPedazos } from './otro-mundo.js';

export const alMedir = ({ an, al, abajo, en }) => bajaPedazos({ an, al, abajo, derecha: Math.max(0, (an - 1200) / 2) + 480, en });
