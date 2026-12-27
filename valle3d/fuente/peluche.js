// (730) La entrada del archivo aparte del cachorrito, el peluche de la familia: el valle la llama cuando ya bajó, con `llegan` (osos.js), y desde ahí `oso('peluche')` existe. Todos los mapas lo tienen; su uniforme, su cocina y su comida
// son los de cada uno (`<mundo>/chef.js`), y sus sitios, `<mundo>/peluche-lugares.js`.
import { prendasPeluche, vistenPeluche } from './peluche-ropa.js';
import { vistenPeque } from './peque-ropa.js';

export { compania } from './compania.js';
export { cena } from './peluche-cena.js';
export { guiones, juegan, revisa } from './peluche-cocina.js';
export { MIRA } from './peluche-lugares.js';

const CUERPO = 1, COLA = [CUERPO, [0, 15, -17]];
/** Lo cose con lo de los osos: su cuerpo, de pie y sentado, y su uniforme. */
export function visten(cose) {
  Object.assign(cose.VESTIR, vistenPeluche(cose), vistenPeque(cose));
  Object.assign(cose.PRENDAS, prendasPeluche(cose));
  cose.SENTADOS.add('pelucheSentado').add('peque');
  cose.SUELTOS.peluche = cose.SUELTOS.pelucheSentado = COLA;
}
