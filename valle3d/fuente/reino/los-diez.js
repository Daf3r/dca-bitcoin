// La entrada del archivo aparte del reino. El valle la llama cuando ya bajó, con `llegan` (osos.js): desde ahí `oso('reina')` existe.
export { BICHOS } from './bichos.js';
import { visten as visten1 } from './gente-reino.js';
import { visten2 } from './gente-reino-2.js';
export { LLEVA } from './gente-reino.js';
export const visten = (c) => { visten1(c); visten2(c); };
export { anchos, guiones, invitan, prenden } from './guiones-reino.js';
export { fino, TURNOS } from './pasos-reino.js';
export { MOMENTO_MUNDO, ratoMundo } from './horas-reino.js';
export const terraza = 'mirador';
