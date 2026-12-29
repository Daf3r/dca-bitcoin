// (830) La playa de enfrente: donde en el valle hay ladera de hierba, aquí hay arena, y la pinta el suelo de la ficha (mundo.js). Toma el lugar de ../borde-del-prado.js.
import { llenaLaPlaya } from './vida-playa.js';

export const PRADERA = '';

/** Con el suelo ya hecho, lo de la playa se apoya en él: `piso(x, z)`, lo alto de su malla. */
export function siembra({ piso }) { llenaLaPlaya(piso); return 'La playa'; }
