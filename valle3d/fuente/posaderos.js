// (830) Lo que depende de los techos y las copas del pueblo: dónde se posan los pájaros y por dónde sale el humo. Va aparte porque otro mapa tiene otras casas: pone las suyas en
// `fuente/<mapa>/posaderos.js` y las rutas, el aguacero y las chimeneas no se tocan.
import { EN_LA_COPA } from './mundo.js';
import { PISO } from './pueblo.js';
import { altura } from './terreno.js';

/** La copa del árbol de la plaza y el lomo de la panadería, para los animales sueltos (rutas.js). Medidos con un rayo desde arriba. [x, y, z] */
export const CEIBA = [[-38.6, 92.9], [-40.3, 92.7], [-37.1, 92.6]].map(([x, z], i) => [x, EN_LA_COPA.pericos[i], z]), CUMBRERA = [[-30.4, 5.3, 91.95], [-32, 5.28, 91.95], [-28.9, 4.88, 91.95]];
/** Dónde se secan dos zanates al escampar (escampa.js): también en el lomo de la panadería. */
export const AL_SECARSE = [[-32.6, 5.04, 91.95], [-29.3, 4.98, 91.9]];
/** Las chimeneas (luces.js): la primera es la de la panadera; las otras, las cocinas de atrás. [x, y, z, tamaño] */
export const CHIMENEAS = [[-31.4, PISO + 6.25, 90.9, 1], [-51.2, altura(-52.6, 64.6) + 5.95, 63.9, 1.1], [-28.1, altura(-29.4, 66.2) + 5.95, 65.4, 1.1], [-72.7, altura(-74, 88) + 5.95, 87, 1.1]];
