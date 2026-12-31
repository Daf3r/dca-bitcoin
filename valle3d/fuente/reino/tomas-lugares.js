// (813) Los sitios de las tomas de la tele en el reino (tomas-guion.js). Cada mapa tiene el suyo.
/** Lo más alto del pueblo, que asoma de la neblina antes que nada: la torre del reloj. */
export const TORRE = [-57.4, 11.4, 91.5];
/** «Casa por casa»: las dos ventanas, en su orden, lo que hace quien vive ahí y si esa casa tiene chimenea; y hacia dónde se ve llegar a la gente. */
export const CASAS = [{ de: [-78.6, 4.7, 78.1], hace: 'hornea' }, { de: [-73.6, 4.3, 90.1], hace: 'despierta', humo: true }];
export const LLEGAN = [-39, 3.4, 101];
/** Y dónde acaba: la plaza entera, con los techos de atrás y el humo de sus cocinas. */
export const TECHOS = [-36, 5.4, 97];
/** «El valle sale de la neblina»: las casas de atrás, con ella metida entre una y otra. */
export const HILERA = [-64, 5.4, 75];
/** Cómo se entra a la canción de la plaza: 'plaza', bajando hasta el músico; 'gente', por quien la oye; 'cuerdas', por las patitas. */
export const CANCION = 'gente';
/** «La luna en el lago»: desde dónde se ven, sin nada en medio, ella y su reflejo. */
export const LUNA = [93, 8, 13];
/** «Detrás de las ventanas»: la de quien lee, las dos por donde pasa quien viene del horno y la de quien apaga. */
export const NOCHE = [[-51, 3.2, 66.8], [-46.4, 3.5, 68.9], [-42.9, 3.5, 68.7], [-44.7, 5.6, 68.7]];
/** «Buenas noches»: la ventana que se cierra a la vista y el escaparate de la librería, que se apaga el último. */
export const DUERME = { de: [-27.4, 2, 93.7], libreria: [-18.4, 3.9, 93.2] };
