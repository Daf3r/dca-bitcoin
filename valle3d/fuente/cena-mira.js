// (735) Desde dónde se mira la cena, { p, o, fov }, si la vista de la cumbre queda lejos. Va con el valle y no en el archivo de Puppy, que está en su tope de peso (817).
import { NIDO, PUESTOS } from './tres-lugares.js';

const [MX, , MZ] = PUESTOS.manta;
export const MIRA_CENA = { p: [MX - 4, NIDO + 4.6, MZ + 33], o: [MX + 0.3, NIDO + 1.9, MZ], fov: 25 };
