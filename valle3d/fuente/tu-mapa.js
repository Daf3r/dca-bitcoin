// (691) Quién es «Tú» en este mapa. El traje, su luz de noche y dónde se le posa el búho van en `tu-traje.js`, uno por mundo; lo demás es de todos.
// El traje ocupa el lugar de las siete ropas de las paradas. Lo que cambia con el camino son los recuerdos de la mochila, que van en el nombre: `tu-lago.oro:descanso_casa_bosque` (tu-recuerdos.js).
import { capote, visteTu } from './tu-comun.js';
import { leeRecuerdos } from './tu-recuerdos.js';
import { traje } from './tu-traje.js';

export { conCapote } from './tu-comun.js';
export { alLlegar } from './tu-motor.js';
export { luzTu, posaTu } from './tu-traje.js';
let cose = null;
/** «tu», en la montaña, con su peana; «caminante», en la orilla. Después, los recuerdos de la mochila y, en la orilla del mundo remendado, cómo lleva la vara: `suelta`, para poder guardarla; `echado`, además, el sombrero se le resbala al recostarse. */
const haz = (q) => {
  const [, quien, resto, como] = /^(tu|caminante)(?:-(.*?))?(-suelta|-echado)?$/.exec(q);
  return (m) => visteTu(m, cose, traje(cose), quien === 'tu', { suelta: Boolean(como), echado: como === '-echado', recuerdos: leeRecuerdos(resto) });
};
export const vistenTu = (c) => { cose = c; return { tu: haz('tu'), caminante: haz('caminante') }; };
/** Con qué ropa se arma, si es «Tú» y lo de su mochila cambió. */
export const deCamino = (q) => (/^(tu|caminante)-/.test(q) ? haz(q) : null);
/** Lo que se pone encima según el día: el capote cuando llueve. */
export const encimaTu = { capote: (m, _baja, [cayo] = [1]) => capote(m, cose, traje(cose).capote, cayo) };
