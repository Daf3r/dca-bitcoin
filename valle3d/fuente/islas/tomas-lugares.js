// (904) Los sitios de las tomas de la tele en las islas (tomas-guion.js). Cada mapa tiene el suyo. Aquí las ventanas son ojos de buey, y las casas están donde en el valle.
/** Lo más alto del pueblo, que asoma de la neblina antes que nada: la torre del reloj, con su cúpula de globo. */
export const TORRE = [-57.4, 11.4, 91.5];
/** «Casa por casa»: las dos ventanas, en su orden, lo que hace quien vive ahí y si esa casa echa humo; y hacia dónde se ve llegar a la gente. */
export const CASAS = [{ de: [-77.1, 2.5, 77.9], hace: 'sale' }, { de: [-72, 2.05, 89.9], hace: 'despierta', humo: true }];
export const LLEGAN = [-39, 3.4, 101];
/** Y dónde acaba: la plaza entera, con los techos de atrás y el humo de sus cocinas. */
export const TECHOS = [-36, 5.4, 97];
/** «El valle sale de la neblina»: las casas de atrás, con ella metida entre una y otra. */
export const HILERA = [-64, 5.4, 75];
/** Cómo se entra a la canción de la plaza: 'plaza', bajando hasta el músico; 'gente', por quien la oye; 'cuerdas', por las patitas. */
export const CANCION = 'plaza';
/** «La luna en el lago»: se mira desde donde el mar queda abierto. En cada momento: el segundo, dónde está la cámara, cuánto mira a un lado de la luna, cuánto por debajo del horizonte y su lente. */
export const LUNA = [[0, 97, 16, 17, 0, 0.125, 20], [4, 97, 9, 13, 0, 0.118, 20.5], [12, 90, 10, 13, -0.04, 0.005, 34], [28, 79, 12.5, 17, -0.08, 0.035, 42], [36, 79, 12.5, 17, -0.08, 0.025, 42]];
/** Cuánto ha de haber subido, en radianes, para que no la tape la otra orilla. */
export const SUBIO = 0.03;
/** ¿Pasa el tren por delante? Si es así, se le espera. */
export const PASA_EL_TREN = false;
/** «Detrás de las ventanas»: la de quien lee, las dos por donde pasa quien viene del horno y la de quien apaga. Se empieza por la derecha: por la izquierda la cámara cruza la copa del amate, y a la otra ventana de esa casa se llega por en medio de un árbol. */
export const NOCHE = [[-31.2, 3.15, 68.3], [-46.4, 3.4, 68.9], [-42.9, 3.4, 68.7], [-35.5, 3.36, 66.5]];
/** «Buenas noches»: el escaparate de la librería, que se apaga el último. */
export const LIBRERIA = [-18.4, 3.9, 93.2];
/** «Un viaje en la cabina»: aquí es la canasta de un globo amarrado. A los cuántos segundos de salir de arriba, cuánto abarca la cámara, a qué lado de la cara de quien viaja se pone, cuánto sube, su lente y cuánto lo corre del centro. */
export const CABINA = [[6.5, 5.8, -0.1, 0.05, 28, 0.2], [12, 5.6, 0.1, 0.05, 27, 0.2], [18, 7, 0.05, 0.08, 28, 0.1], [24, 6.2, 0.1, 0.08, 28, 0.2], [28, 6.8, 0.2, 0.12, 29, 0.18], [31, 8.6, 0.5, 0.25, 32, 0.14], [33.6, 10, 0.78, 0.29, 33, 0.1]];
/** Dónde va parado quien viaja, en la canasta, y hacia dónde se asoma. */
export const ASOMA = [0.5, -0.5, 1.47, -1];
// (819) El globo da la misma vuelta en todos los mapas.
export { GLOBO } from '../tomas-lugares.js';
