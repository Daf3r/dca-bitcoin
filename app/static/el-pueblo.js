// (636) El pueblo que crece, visto desde el libro: qué pueblo toca un día y qué cuenta su cartel. Las cuentas están en pueblo-crece.js; lo que se ve, en valle3d/fuente/barrio.js y vecindad.js.
// Lo usan la portada, la película, «El mismo lugar» y la foto del día. Las visitas, el Modo ambiental, la entrada y la ventanita no pasan por aquí: enseñan siempre el pueblo de siempre.
import { $, R, rutaCercana } from './estado.js';
import { cuentaDelPueblo, puebloDeHoy, puebloDelDia } from './pueblo-crece.js';

const libro = () => ({ items: R.items ?? [], pasadas: rutaCercana()?.pasadas ?? [] }), hoy = () => window.libroCielo.dia();
/** El pueblo de hoy y, si algo cambió desde ayer, el de ayer, para verlo pasar de uno a otro. */
export const elPueblo = () => puebloDeHoy(libro(), hoy());
/** El de otro día, como estaba. @param {string} f */
export const puebloDe = (f) => puebloDelDia(libro(), f);
/** El de la película, que pasa los años en un minuto: cada quien llega con su etapa, y las obras cambian enteras, no estaca por estaca. @param {string} f */
export function puebloDePelicula(f) {
  const p = puebloDelDia(libro(), f, { hoy: hoy() });
  return p && { ...p, parte: p.parte === null ? null : 2, lleva: 0, arbol: Math.floor(p.arbol) };
}
/** Quién llegó y quién sigue, sin una sola cifra: lo dicen el cartel de la calle y el Diario. @param {ReturnType<typeof elPueblo>} [p] */
const cuento = (p = elPueblo()) => { const { ultimo, sigue } = cuentaDelPueblo(p); return [ultimo, sigue].filter(Boolean).join(' '); };
/** La noticia corta del Diario («Pueblo. Llegó…»). La escribe el valle al ponerse el día: con el dibujo no sale, porque ahí el pueblo es el de siempre. */
export function noticiaDelPueblo() {
  const p = $('dia-pueblo'), t = cuento();
  p.hidden = !t;
  if (p.lastElementChild.textContent !== t) p.lastElementChild.textContent = t;
}
/** El paseo a la calle nueva, que sale del cartel de la plaza (paseos.js). */
export const PASEO_CALLE = {
  id: 'calle', en: 'plaza', vista: 'calle', boton: 'Ir a la calle nueva', vuelve: 'Volver a la plaza', hay: (/** @type {any} */ v) => v.hayCalle,
  /** @returns {[string, string]} */
  cartel: () => {
    const p = elPueblo();
    return ['La calle nueva', p?.nuevo === 'todos' ? 'El pueblo está entero, y hoy hay desfile alrededor de los caballitos.' : cuento(p) || 'Hay sitio para los que vengan.'];
  },
};
