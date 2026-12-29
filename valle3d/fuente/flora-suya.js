// (830) Lo que un mapa puede cambiar de todo lo sembrado (vegetacion.js, espalda.js): qué planta crece en el sitio de cada una, de qué color y dónde. Aquí, lo del valle de siempre: nada.
// Lo que solo cambia de un mapa a otro en la playa y en las matas grandes de delante está en flora.js, y lo de los surcos, en cultivo.js.
/**
 * @typedef {object} Suya
 * @property {Record<string, (k?: any) => import('three').BufferGeometry>} plantas la forma que toma el lugar de cada una: pino, redondo, florido, mata, surco, maguey, junco, flor, hierba y piedra
 * @property {Record<string, object>} siembra cómo se para cada una (`siembra` de vegetacion.js)
 * @property {(p: any, colores: string[]) => any[] | null} prende las luces de un pino en Navidad (navidad.js): [x, y, z, tamaño, color, parpadeo], o nulo si ese no lleva
 */
/** @type {any} */
export const SUYA = null;
