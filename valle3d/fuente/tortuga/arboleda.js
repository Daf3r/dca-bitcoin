// (868) Los árboles sembrados al azar, aquí de playa: palmeras donde van los pinos, uvas de playa donde van los redondos y el almendro peinado por el viento (flora-suya.js).
import { SUYA } from './flora-suya.js';
import { hojasMate } from './pueblo.js';

export { bolaDeHojas, copa, follaje, Hojas, pinito } from '../arboleda.js';

export const pino = (n) => SUYA.plantas.pino(n), redondo = (semi) => SUYA.plantas.redondo(semi), florido = () => SUYA.plantas.florido();
/** En la época seca la palma también se dora, a medias. */
export const deHojas = (seco) => hojasMate({ seco: seco || 0.62 });
