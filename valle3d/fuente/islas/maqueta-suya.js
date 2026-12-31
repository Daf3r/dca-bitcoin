// (904) La maqueta de las islas es un barco en su frasco: lo que tiene que caber al llegar cuenta también el vidrio y el corcho. Lo demás, como en el valle.
import { SUYA as COMUN } from '../maqueta-suya.js';
import { MARCO } from './maqueta-corte.js';

export const SUYA = { ...COMUN, get cabe() { return MARCO; } }; // al pedirlo: los dos archivos se necesitan uno al otro
