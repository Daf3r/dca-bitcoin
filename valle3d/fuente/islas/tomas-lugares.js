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
/** «La luna en el lago»: entre dos islas, encima de la escala encendida y del agua que brilla; empieza abierta, con ella ya en medio y su reflejo debajo; se acerca, y después la cámara se aleja hasta que cabe el barco entero. Ella se corre y sube con las horas: la cámara se pone donde se vea siempre por el mismo hueco, `Q`: bajo el puente, o encima de él cuando ya va alta. */
export const LUNA = (/** @type {number} */ rumbo, /** @type {number} */ alta) => {
  const en = (t, z, [x, y], lado, baja, fov) => [t, x - Math.tan(rumbo) * (z - 20), y - Math.tan(alta) * (z - 20), z, lado, baja, fov], alto = alta > 0.11, mira = alto ? -0.065 : -0.02, Q = alto ? [-3.3, 28.9] : [1.75, 21.15], lejos = [alto ? -11 : -6, (alto ? 17 : 20.5) + Math.tan(alta) * 106];
  const cabe = (fov, baja) => Math.min(baja, (0.56 * fov * Math.PI) / 360 - alta); // que no la corte el borde de arriba
  return [en(0, 64, Q, 0.03, cabe(32, 0.1), 32), en(4, 61, Q, 0.03, cabe(30, 0.08), 30), en(12, 53, Q, 0.02, mira, 25), en(19, 55, Q, 0.02, mira, 26), en(31, 126, lejos, 0.13, -0.07, 42), en(36, 127, lejos, 0.13, -0.07, 42)];
};
/** Cuánto ha de haber subido, en radianes, para que no la tape la otra orilla. */
export const SUBIO = 0.03;
/** ¿Pasa el tren por delante? Si es así, se le espera. */
export const PASA_EL_TREN = false;
/** «Detrás de las ventanas»: la de quien lee, las dos por donde pasa quien viene del horno y la de quien apaga. Se empieza por la derecha: por la izquierda la cámara cruza la copa del amate, y a la otra ventana de esa casa se llega por en medio de un árbol. */
export const NOCHE = [[-31.2, 3.15, 68.3], [-46.4, 3.4, 68.9], [-42.9, 3.4, 68.7], [-35.5, 3.36, 66.5]];
/** «Buenas noches»: el escaparate de la librería, que se apaga el último. */
export const LIBRERIA = [-18.4, 3.9, 93.2];
/** «Un viaje en la cabina»: aquí es la canasta de un globo amarrado. A los cuántos segundos de salir de arriba, cuánto abarca la cámara, a qué lado de la cara de quien viaja se pone, cuánto sube, su lente y cuánto lo corre del centro. */
export const CABINA = [[6.5, 5.8, -0.1, 0.05, 28, 0.2], [9.6, 5.8, 0, 0.05, 28, 0.12], [12, 5.8, 0.08, 0.05, 28, 0.14], [18, 7, 0.05, 0.08, 28, 0.1], [24, 6.2, 0.1, 0.08, 28, 0.2], [28, 6.8, 0.2, 0.12, 29, 0.18], [31, 8.6, 0.5, 0.25, 32, 0.14], [33.6, 10, 0.78, 0.29, 33, 0.1]];
const MIMBRE = { dedos: [-0.12, -0.28, 1], palma: [0, -1, -0.25], polo: [38, 28, 2] };
/** (819) Cómo se agarra de la canasta: una patita en el pasamanos de adentro y la otra encima del borde de mimbre, sin atravesarlo. */
const AGARRA = [{ ...MIMBRE, en: [13, 38.4, 23] }, { ...MIMBRE, en: [13, 50, 35] }];
/** Dónde va parado quien viaja, en la canasta, y hacia dónde se asoma. */
export const ASOMA = [0.5, -0.5, 1.47, -1, AGARRA];
// (819) El globo da la misma vuelta en todos los mapas.
export { GLOBO } from '../tomas-lugares.js';
