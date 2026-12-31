// (876) El tren de la montaña tortuga: el vapor del valle, con lo que le cuelga la costa: la concha del frente, los salvavidas y la soga con boyas (malecon.js). Toma el lugar de ../tren-vestido.js.
import { COCHES as OTROS, maquina as vapor } from '../tren-vestido.js';
import { maquinaDeMar, vagonDeMar } from './malecon.js';

export * from '../tren-vestido.js';
export function maquina(suelta = false) { const p = vapor(suelta); maquinaDeMar(p[0]); return p; }
export const COCHES = OTROS.map((c, i) => (i === 2 ? c : { ...c, arma: () => { const p = c.arma(); vagonDeMar(p.m); return p; } }));
