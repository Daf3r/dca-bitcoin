// (834) Los lugares de la orilla en la tortuga: los ocho del lago (orilla-lago.js), con su nombre y su sitio, y los suyos, donde «Tú» hace algo. Toma el lugar de ../lago.js.
import { LUGARES as DEL_LAGO } from '../lago.js';
import { golfina } from './golfina.js';
import { hamaca } from './hamaca.js';
import { aleta } from './laguna-tortuga.js';
import { alMar } from './orilla-lago.js';
import { poza } from './poza-que-brilla.js';
import { rayas } from './rayas.js';
import { tortuguitas } from './tortuguitas.js';
import { perla } from './ultima-perla.js';
import { vela } from './vela.js';

export { CAMPO } from '../lago.js';
export const LUGARES = { ...alMar(DEL_LAGO), hamaca, golfina, vela, tortuguitas, rayas, poza, aleta, perla };
