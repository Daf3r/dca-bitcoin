// (454) El valle en 3D como lámina: las cinco luces que se descargan como fondo de pantalla (cartas-luz.js), las que pasa la tele (sala.js) y
// la de cualquier día de la Línea (historia.js). Las fotos salen de valle3d/fondos.json. Ninguna sabe nada del libro.
import { foto } from './foto.js';
import { luna } from './montana.js';

/** Qué se ve en cada luz: el título y una frase. @type {Record<string, [string, string]>} */
export const LAMINAS = {
  alba: ['El tren del alba', 'El primer tren cruza el viaducto mientras la niebla se levanta del lago.'],
  dia: ['Toda la montaña', 'De la plaza a la cumbre se ve el camino completo.'],
  ocaso: ['Los tres en la cumbre', 'El guía, el de la camisita y el chiquitín miran cómo se esconde el sol.'],
  azul: ['La hora azul', 'Se prenden los faroles y la plaza se queda platicando un rato más.'],
  noche: ['El farol del pescador', 'Queda una luz en el muelle y otra en cada vuelta del sendero.'],
};
export const LUZ = { amanecer: 'alba', dia: 'dia', atardecer: 'ocaso', noche: 'noche' };

/** El nombre de la foto, sin `foto-`. En Navidad, la misma vista con sus luces; la de «Doomsday» (`portal`, 501) es siempre la misma. */
export const fondo = (luz, navidad = false) => `fondo-${luz}${navidad && luz !== 'portal' ? '-navidad' : ''}`;

/** @param {string} luz @param {boolean} [navidad] @param {string} [clase] @param {string} [encima] */
export const lamina = (luz, navidad = false, clase = '', encima = '') => foto(fondo(luz, navidad), [960, 540], clase, '', encima);

/** El valle de un día cualquiera a una hora: su época, su Navidad y la luna que había. Nunca el precio ni el saldo de entonces. */
export function valleDeFecha(dia, h, cielo = window.libroCielo, clase = '') {
  const epoca = cielo.epoca(dia), luz = LUZ[cielo.franja(h)], navidad = cielo.navidad(dia);
  if (luz === 'dia' && epoca === 'lluviosa' && !navidad) return { epoca, html: foto('estacion-lluvia', [960, 540], clase) };
  const fase = luz === 'noche' ? cielo.faseLunar(new Date(Date.parse(`${dia}T06:00:00Z`) + h * 36e5)) : null;
  // La luna alumbra según lo llena que esté: en la nueva casi no hay halo.
  const llena = fase === null ? 0 : (1 - Math.cos(2 * Math.PI * fase)) / 2;
  const cielos = fase === null ? '' : `<defs><radialGradient id="fd-halo"><stop offset=".2" stop-color="#cfdcff" stop-opacity=".5"/><stop offset=".5" stop-color="#a9bdfb" stop-opacity=".16"/><stop
    offset="1" stop-color="#8ea6f2" stop-opacity="0"/></radialGradient></defs><circle cx="176" cy="104" r="96" fill="url(#fd-halo)" opacity="${(.12 + llena * .88).toFixed(2)}"/>${luna(176, 104, 25, fase)}`;
  return { epoca, html: lamina(luz, navidad, clase, cielos) };
}
