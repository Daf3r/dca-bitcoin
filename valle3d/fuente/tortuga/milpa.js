// (830) Las salinas de la montaña tortuga, en el sitio de la milpa y con su mismo calendario: cuatro estanques donde de diciembre a abril se junta la sal y, con las lluvias, se cría camarón. Toma el lugar de
// ../milpa.js; las piezas están en lanchas.js.
import { cosechado, nadan, salinas, vara } from './lanchas.js';
import { aqui, MILPA } from './milpa-plano.js';
import { altura } from './terreno.js';

/** Caben menos que en la milpa: de lado a lado, seis; de atrás a adelante, cuatro. */
export const MATAS = 6, SURCOS = 4;
/** La carpa del circo no se para sobre los estanques. */
export const CABE_LA_CARPA = false;
/** Lo que va en cada mata: lo que nada en ese sitio. */
export const maiz = nadan;
export const tierra = (etapa) => salinas(etapa, { aqui, altura, ry: MILPA.ry, an: MILPA.an, al: MILPA.al });
export const cosecha = cosechado, apero = vara;
/** A qué altura queda el agua de los estanques: la misma cuenta que en `salinas`. */
const agua = () => Math.max(...[-1, 0, 1].flatMap((a) => [-1, 1].map((b) => altura(...aqui((a * MILPA.an) / 2, (b * MILPA.al) / 2))))) + 0.075;
let nivel = null;
/** No sobre los bordos, y no en todos los sitios: nadan con aire. */
export const deOtraCosa = (u, v, { falta, giro, k, brote, etapa }) => (falta < 0.45 || Math.abs(u) < 0.42 || Math.abs(v) < 0.4 || Math.abs(v) > 1.6 ? null : [nivel ??= agua(), k * (etapa === 'siembra' ? 0.45 + 0.75 * brote : etapa === 'jilote' ? 0.8 : 1.05), giro]);
