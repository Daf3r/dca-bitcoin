// El foso del reino ya se adapta al agua. Las piedras y las hierbas de su ladera sí se apoyan sobre las caras del terreno.
import { posa as apoya } from '../posa.js';

export const posa = (suelo, sembrado) => apoya(suelo, sembrado, null, false);
