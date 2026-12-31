// (845) Lo que las que anidan le avisan a la tele: quién sube a la playa de adelante, a qué hora sale del agua, cuándo está en su nido, cuánto dura y desde dónde se la ve de cerca.
// Va en `valle3d/fuente/tortuga/` y sale de las mismas cuentas que las mueven (anidan-dia.js). La cámara se probó con fotos a esa hora: nada en medio, la cara a la vista y sin luz encima.
import { visita, visitas } from './anidan-dia.js';
import { tallaDe } from './anidan-especies.js';
import { TORTUGAS } from './nombres.js';

/** De cerca, con la cara a la vista. La baule anida más abajo. */
export const TOMA_NIDO = { p: [5.4, 3.6, 118.4], o: [14, 1.5, 115.4], fov: 30 }, TOMA_BAULE = { p: [5.6, 4.4, 120.4], o: [17, 1.5, 127], fov: 36 };
/** Lo que se lee: quién es y qué hace. Sin «marea» ni «luna» a secas, que aquí son nombres. */
const LETRERO = { golfina: 'una tortuga golfina', prieta: 'una tortuga prieta', carey: 'una tortuga carey', baule: 'una tortuga baule, la más grande del mundo' };
/** Los avisos de esa fecha, en segundos del día: `de`, cuando asoma; `nido`, de cuándo a cuándo está en su nido, que es lo que conviene enseñar; `a`, cuando ya se fue. */
export const avisosDeNido = (hoy) => visitas(hoy).filter((q) => q.playa === 'frente').map((q) => { const { T } = visita(q.playa, q.k, tallaDe(q.k)); return { quien: TORTUGAS[q.k], dice: `${TORTUGAS[q.k]}, ${LETRERO[q.k]}, subió a poner sus huevos`, de: q.de, nido: [q.de + T[0], q.de + T[5]], a: q.de + T[6], toma: q.k === 'baule' ? TOMA_BAULE : TOMA_NIDO }; });
