// (813) Los sitios de las tomas de la tele en el remendado (tomas-guion.js). Cada mapa tiene el suyo.
/** Lo más alto del pueblo, que asoma de la neblina antes que nada: la torre del reloj. */
export const TORRE = [-57.4, 11.4, 91.5];
/** «Casa por casa»: las dos ventanas, en su orden, lo que hace quien vive ahí y si esa casa tiene chimenea; y hacia dónde se ve llegar a la gente. */
export const CASAS = [{ de: [-77.2, 2.2, 77.7], hace: 'sale' }, { de: [-72, 2.1, 89.8], hace: 'despierta', humo: true }];
export const LLEGAN = [-39, 3.4, 101];
/** Y dónde acaba: la plaza entera, con los techos de atrás y el humo de sus cocinas. */
export const TECHOS = [-36, 5.4, 97];
/** «El valle sale de la neblina»: las casas de atrás, con ella metida entre una y otra. */
export const HILERA = [-64, 5.4, 75];
/** Cómo se entra a la canción de la plaza: 'plaza', bajando hasta el músico; 'gente', por quien la oye; 'cuerdas', por las patitas. */
export const CANCION = 'cuerdas';
/** «La luna en el lago»: desde la orilla de atrás del pueblo. Por dónde entra; dónde empieza, con su camino en el agua; desde dónde se la ve arriba, y dónde acaba, con el tren pasando por abajo. */
export const LUNA = [[-92, 11, 47], [-92, 11, 47], [-86, 11.5, 47], [-50, 12.5, 43]];
/** Cuánto ha de haber subido, en radianes, para que no la tape la otra orilla. */
export const SUBIO = 0.055;
/** ¿Pasa el tren por delante? Si es así, se le espera. */
export const PASA_EL_TREN = true;
/** «Detrás de las ventanas»: la de quien lee, las dos por donde pasa quien viene del horno y la de quien apaga. */
export const NOCHE = [[-51.1, 2.8, 66.6], [-24.9, 2.8, 70.3], [-21.5, 2.8, 71.2], [-23.2, 4.9, 70.7]];
/** «Buenas noches»: el escaparate de la librería, que se apaga el último. */
export const LIBRERIA = [-18.4, 3.9, 93.2];
/** «Un viaje en la cabina»: por el lado de afuera del cable. A los cuántos segundos de salir de arriba, cuánto abarca la cámara, a qué lado de la cara de quien viaja se pone, cuánto sube, su lente y cuánto lo corre del centro. */
export const CABINA = [[1.5, 6.2, 0.3, 0.05, 28, 0.2], [6, 5.2, 0.3, 0.04, 27, 0.2], [12, 5.8, 0.2, 0.05, 27, 0.2], [18, 7.2, 0.2, 0.08, 28, 0.1], [24, 6.4, 0, 0.1, 28, 0.2], [31.5, 14, -0.3, 0.32, 38, 0.1]];
/** Dónde va parado quien viaja, en la cabina, y hacia dónde se asoma: a la ventana de afuera. */
export const ASOMA = [0.5, -0.5, 1.47];
// (819) El globo da la misma vuelta en todos los mapas.
export { GLOBO } from '../tomas-lugares.js';
