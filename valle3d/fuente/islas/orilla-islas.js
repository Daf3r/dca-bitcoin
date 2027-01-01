// La misma orilla desde los dos bancos de pruebas y la aplicación.
import { LAGO } from './orilla-lago.js';
import { redmar, veleria } from './red-y-velas.js';
import { botadura, cofagaviotas } from './rampa-y-correo.js';
import { barriles, pozonubes } from './barriles-y-nubes.js';
import { granproa } from './gran-proa.js';
import { campanaislas } from './campana-islas.js';
export { gente, detenido } from './costa/visitas.js';
export const LUGARES = { ...LAGO, redmar, veleria, botadura, cofagaviotas, barriles, pozonubes, granproa, campanaislas };
