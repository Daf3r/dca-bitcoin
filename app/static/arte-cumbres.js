// Las dos cumbres del mapa, en fotos del valle en 3D (campamento 494): cada lugar, cada meta y cada etapa de la obra tiene la suya, con sus
// osos dentro (`valle3d/cumbres.mjs`). La bandera va aparte, siempre en el mismo sitio del mástil, para poder cambiarla.
// Nombres, fechas e importes se escriben como texto fuera de la ilustración.
import { foto } from './foto.js';

export const BANDERAS = { sol: 'Sol', luna: 'Luna', pino: 'Pino', flor: 'Flor' };
export const LUGARES = { mirador: 'Mirador', lago: 'Lago', pinar: 'Pinar', estacion: 'Estación' };
/** Cómo se llama cada etapa: la frase de la ficha y la palabra corta de la escala. @param {string} tipo */
export const etapasDeObra = (tipo) => {
  const casa = tipo === 'personal' ? 'Observatorio' : 'Cabaña';
  return { largas: ['Tienda base', 'Cerca de madera', casa, 'Faroles', 'Monumento'], cortas: ['Tienda', 'Cerca', casa, 'Faroles', 'Cumbre'] };
};

/** El dibujo pequeño de una bandera: la misma tela que ondea en la foto. @param {string} id */
export const bandera = (id) => `<i class="cm-pano cm-pano-${Object.hasOwn(BANDERAS, id) ? id : 'sol'}" aria-hidden="true"></i>`;
/** El paisaje de un lugar, sin la obra, para elegirlo. @param {string} lugar */
export const postalLugar = (lugar) => `<i class="cm-postal cm-postal-${lugar}" aria-hidden="true"></i>`;

/**
 * La lámina de una cumbre. `fase`: 0, la tienda; 1, la cerca; 2, la casa; 3, los faroles; 4, el monumento. Sin fase es la portada de quien aún
 * no tiene meta: la casa ya con sus luces. La foto de la fiesta (la 5) la pone la celebración.
 * @param {string} tipo @param {string} emblema @param {number | null | undefined} fase @param {string} [lugar]
 */
export function cumbreIlustrada(tipo, emblema, fase, lugar = 'mirador') {
  const portada = fase == null, obra = portada ? 3 : fase, casa = obra < 2 ? 'cm-tienda' : tipo === 'familia' ? 'cm-cabana' : 'cm-observatorio';
  return `<div class="cm-lamina${portada ? ' cm-portada' : ''}" data-paraje="${lugar}" data-fase="${obra}" aria-hidden="true">
    ${foto(`cumbre-${tipo}-${lugar}-${obra}`, [960, 505], casa)}${obra === 4 ? '<i class="cm-hito"></i>' : ''}${bandera(emblema)}</div>`;
}
