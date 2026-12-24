// Un paisaje idéntico para quien prepara el enlace y para quien lo recibe: el valle en 3D (la foto de la entrada, según la hora) con el osito
// de cada momento parado en el prado (500).
import { osito } from './ositos.js';

export const postalDelValle = (figura = 'sobre') => `<div class="pv-paisaje" data-oso="${figura}">${osito(figura, { tam: 200 })}</div>`;
