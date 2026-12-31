// (813) Los sitios de las tomas de la tele en la tortuga (tomas-guion.js). Cada mapa tiene el suyo. Aquí las ventanas son redondas, y las casas están donde en el valle.
/** Lo más alto del pueblo, que asoma de la neblina antes que nada: la caseta de los salvavidas, con su reloj. */
export const TORRE = [-57.4, 11.4, 91.5];
/** «Casa por casa»: las dos ventanas, en su orden, lo que hace quien vive ahí y si esa casa tiene chimenea; y hacia dónde se ve llegar a la gente. */
export const CASAS = [{ de: [-77.1, 2.4, 77.8], hace: 'sale' }, { de: [-68.7, 2, 88.4], hace: 'despierta', humo: true }];
export const LLEGAN = [-39, 3.4, 101];
/** Y dónde acaba: la plaza entera, con los techos de atrás y el humo de sus cocinas. */
export const TECHOS = [-36, 5.4, 97];
/** «El valle sale de la neblina»: las casas de atrás, con ella metida entre una y otra. */
export const HILERA = [-64, 5.4, 75];
/** Cómo se entra a la canción de la plaza: 'plaza', bajando hasta el músico; 'gente', por quien la oye; 'cuerdas', por las patitas. */
export const CANCION = 'plaza';
/** «La luna en el lago»: aquí se mira desde el otro lado, donde es mar abierto y las tortugas duermen flotando. Por dónde entra, por encima de las palmas; dónde empieza, con su camino en el agua; desde dónde se la ve arriba, y dónde acaba, con el caparazón encendido y su cascada. */
export const LUNA = [[97, 17, 24], [97, 8, 20], [90, 9.5, 20], [79, 12, 24]];
/** Cuánto ha de haber subido, en radianes, para que no la tape la otra orilla. */
export const SUBIO = 0.03;
/** ¿Pasa el tren por delante? Si es así, se le espera. */
export const PASA_EL_TREN = false;
/** «Detrás de las ventanas»: la de quien lee, las dos por donde pasa quien viene del horno y la de quien apaga. */
export const NOCHE = [[-50.9, 3, 66.8], [-46.5, 3.4, 68.8], [-42.9, 3.4, 68.6], [-35.5, 3.3, 66.4]];
/** «Buenas noches»: el escaparate de la librería, que se apaga el último. */
export const LIBRERIA = [-18.4, 3.9, 93.2];
/** «Un viaje en la cabina»: por delante, cuesta abajo. A los cuántos segundos de salir de arriba, cuánto abarca la cámara, a qué lado de la cara de quien viaja se pone, cuánto sube, su lente y cuánto lo corre del centro. */
export const CABINA = [[4, 6.6, 0.1, 0.07, 28, 0.2], [9, 5.8, 0.1, 0.06, 27, 0.2], [14, 6.2, 0.04, 0.06, 27, 0.2], [19, 6.8, 0.12, 0.07, 28, 0.1], [25, 6.2, 0.3, 0.08, 28, 0.2], [30, 7.6, 0.4, 0.12, 31, 0.15], [36, 13, 0.42, 0.2, 38, 0.1]];
/** Dónde va parado quien viaja, en la cabina, y hacia dónde se asoma: hacia adelante, cuesta abajo, que es desde donde lo mira la cámara, con el mar detrás. */
export const ASOMA = [0.4, 0.4, 0.35];
