// (813) Los sitios de las tomas de la tele en el valle (tomas-guion.js). Cada mapa tiene el suyo.
/** Lo más alto del pueblo, que asoma de la neblina antes que nada: la torre del reloj. */
export const TORRE = [-57.4, 11.4, 91.5];
/** «Casa por casa»: las dos ventanas, en su orden, lo que hace quien vive ahí y si esa casa tiene chimenea; y hacia dónde se ve llegar a la gente. */
export const CASAS = [{ de: [-77.1, 2.4, 77.9], hace: 'sale' }, { de: [-72, 2, 89.8], hace: 'despierta', humo: true }];
export const LLEGAN = [-39, 3.4, 101];
/** Y dónde acaba: la plaza entera, con los techos de atrás y el humo de sus cocinas. */
export const TECHOS = [-36, 5.4, 97];
/** «El valle sale de la neblina»: las casas de atrás, con ella metida entre una y otra. */
export const HILERA = [-64, 5.4, 75];
/** Cómo se entra a la canción de la plaza: 'plaza', bajando hasta el músico; 'gente', por quien la oye; 'cuerdas', por las patitas. */
export const CANCION = 'plaza';
/** «La luna en el lago»: a ras del agua, delante de la vía, que es desde donde su camino se ve entero, también con luna llena; después sube por encima de la vía y se corre por la orilla, hasta que cabe el tren. En cada momento: el segundo, dónde está la cámara, cuánto mira a un lado de la luna, cuánto por debajo del horizonte y su lente. */
export const LUNA = [[0, -92, 7.4, 15, 0, 0.08, 32], [7, -91, 4.4, 16, -0.01, 0.04, 32], [14, -87, 4.6, 17, -0.03, 0.015, 34], [19, -80, 14.6, 21, -0.05, 0.035, 38], [24, -64, 15.2, 37, -0.08, 0.04, 42], [29, -50, 12.5, 43, -0.08, 0.035, 42], [36, -50, 12.5, 43, -0.08, 0.025, 42]];
/** Cuánto ha de haber subido, en radianes, para que no la tape la otra orilla. */
export const SUBIO = 0.055;
/** ¿Pasa el tren por delante? Si es así, se le espera. */
export const PASA_EL_TREN = true;
/** «Detrás de las ventanas»: la de quien lee, las dos por donde pasa quien viene del horno y la de quien apaga. */
export const NOCHE = [[-51, 3, 66.8], [-46.4, 3.3, 68.9], [-42.9, 3.3, 68.7], [-35.5, 3.3, 66.5]];
/** «Buenas noches»: el escaparate de la librería, que se apaga el último. */
export const LIBRERIA = [-18.4, 3.9, 93.2];
/** «Un viaje en la cabina»: por el lado de afuera del cable. A los cuántos segundos de salir de arriba, cuánto abarca la cámara, a qué lado de la cara de quien viaja se pone, cuánto sube, su lente y cuánto lo corre del centro. Empieza cuando ya pasó el poste de la salida y acaba dentro de la otra estación, entre el último poste y los suyos: ninguno le cruza la cara. */
export const CABINA = [[6.5, 5.8, -0.1, 0.05, 28, 0.2], [12, 5.6, 0.1, 0.05, 27, 0.2], [18, 7, 0.05, 0.08, 28, 0.1], [24, 6.2, 0.1, 0.08, 28, 0.2], [28, 6.8, 0.2, 0.12, 29, 0.18], [31, 8.6, 0.5, 0.25, 32, 0.14], [32.4, 9.8, 0.72, 0.29, 33, 0.1], [33.6, 10, 0.78, 0.29, 33, 0.1]];
/** Dónde va parado quien viaja, en la cabina, y hacia dónde se asoma: a la ventana de afuera. */
export const ASOMA = [0.5, -0.5, 1.47, -1];
/** «Un paseo en globo»: los tramos de su vuelta, y en cada uno a qué segundo, cuánto abarca la cámara, de qué lado y cuánto desde arriba, su lente, cuánto lo corre del centro y cuánto cielo le deja encima. Al salir y al bajar, del lado del pueblo: del otro, quien vende los globos queda justo detrás. */
export const GLOBO = [
  [[38, 5.8, -0.42, 0.1, 30, 0.16, 0], [47, 5.4, -0.32, 0.05, 28, 0.16, 0], [57, 18, 0, 0.12, 34, 0.1, 0.5], [70, 7.6, 0.25, 0.16, 30, 0.18, 0], [80, 7, 0.5, 0.3, 30, 0.16, 0], [90, 26, 0.36, 0.2, 36, 0.1, 0.4]],
  [[98, 8, 0.3, 0.24, 32, 0.16, 0], [111, 6.2, 0, 0.12, 28, 0.18, 0], [122, 7, -0.3, 0.2, 30, 0.16, 0], [135, 7.6, -0.1, 0.08, 30, 0.16, 0], [146, 27, 0, 0.12, 36, 0.12, 0.4]],
  [[156, 24, 0.25, 0.1, 36, 0.12, 0.4], [168, 7.4, 0.25, 0.1, 30, 0.16, 0], [180, 6, 0.05, 0.06, 28, 0.18, 0], [192, 7.4, -0.2, 0.1, 30, 0.16, 0], [204, 27, -0.25, 0.08, 36, 0.12, 0.4]],
  [[212, 22, 0.52, 0.06, 36, 0.12, 0.4], [223, 6.4, 0.26, 0.06, 28, 0.18, 0], [238, 7.2, -0.2, 0.1, 30, 0.16, 0], [252, 7, -0.3, 0.03, 30, 0.16, 0], [262, 30, -0.2, 0.05, 38, 0.12, 0.4]],
  [[308, 25, 0.2, 0.1, 36, 0.12, 0.4], [321, 7.4, 0.12, 0.16, 30, 0.16, 0], [337, 6.4, -0.2, 0.14, 28, 0.18, 0], [350, 5.6, -0.4, 0.08, 28, 0.16, 0], [357, 10, -0.4, 0.12, 32, 0.12, 0.1]],
];
