// (519) Lo que dice la orilla: del libro a los letreros. Lo leen el valle en 3D (paisaje-3d.js), sus mandos (orilla-viva.js) y la tele: el mismo
// paseo en los tres, y ninguna cuenta aparte.
import { R, S, esAdmin, rutaCercana, vozLibro } from './estado.js';
import { trajeActual } from './equipo.js';
import { distanciaMeta, entero, fechaCorta, hoyISO, usd } from './lib.js';
import { metros, paseo } from './orilla.js';
import { plazoCercano } from './rumbo.js';

/** Los banderines de las últimas compras: con más, el sendero sería una cerca. */
const BANDERINES = 14;
export const faltan = (n) => (n === 1 ? 'Falta 1 sat' : `Faltan ${entero(n)} sats`);
/** Cuánto tardaría al ritmo de hoy, o por qué no se sabe. */
export function plazo(falta, ruta) {
  return plazoCercano(falta, ruta.ritmo).replace(/^≈ 1 semana$/, 'Alrededor de una semana').replace(/^≈ (.+) semanas$/, 'Unas $1 semanas').replace(/^≈ (.+) meses$/, 'Unos $1 meses')
    || { historial: 'Aprendiendo el ritmo', pausa: 'Ritmo en pausa', salidas: 'Sin avance neto' }[ruta.motivo] || 'Sin ritmo todavía';
}
/** Lo que entró el día de una llegada: para el reverso de los lugares que ya se pasaron. */
function eseDia(fecha) {
  let sats = 0, n = 0;
  for (const c of R.items) if (c.fecha === fecha && c.tipo !== 'venta') { sats += c.sats; n++; }
  return { sats, n };
}
/** Las tres líneas de cada cara del letrero de un lugar. */
function letrero(p, ruta) {
  const frente = { nombre: p.nombre, cifra: entero(p.m) };
  if (p.m <= R.sats || p.fecha) {
    const hoy = p.fecha === hoyISO(), { sats, n } = eseDia(p.fecha);
    return { ...frente, hecho: true, abajo: hoy ? (vozLibro() ? 'Llegamos hoy' : 'Llegaste hoy') : p.fecha ? `${fechaCorta(p.fecha)} ${p.fecha.slice(0, 4)}` : 'Ya pasó',
      reverso: p.fecha ? [hoy ? 'Hoy' : `El ${fechaCorta(p.fecha)}`, `+${entero(sats)} sats`, `${n === 1 ? 'En una compra' : `En ${entero(n)} compras`}${hoy ? '' : ' ese día'}`] : null };
  }
  const { falta, btc, dolares } = distanciaMeta(R.sats, p.m, S.precio);
  return { ...frente, hecho: false, abajo: faltan(falta),
    reverso: [dolares == null ? 'Sin precio' : dolares > 0 && dolares < 0.01 ? '< $0.01' : `≈ ${usd(dolares)}`, `${btc} BTC`, plazo(falta, ruta)] };
}
/** (521) La parada a la que se acaba de llegar con una compra, mientras se está allá: su letrero queda junto a «Tú». */
let llegada = /** @type {number | null} */ (null);
export const fijarLlegada = (m = null) => { llegada = m; };
/** El paseo entero, o `null` si aún no hay a dónde ir. `tu` y los banderines, en metros. */
export function datosOrilla() {
  const ruta = rutaCercana();
  if (!S.cargado || !ruta.paradas.length) return null;
  const lista = paseo(ruta), marcas = new Set();
  for (let i = R.items.length - 1; i >= 0 && marcas.size < BANDERINES; i--) {
    const { satsAcum, tipo } = R.items[i], x = metros(lista, satsAcum);
    if (satsAcum <= lista[0].desde) break;
    // Dos a menos de un paso se verían encimados, y el de ahora lo tapa «Tú».
    if (tipo !== 'venta' && satsAcum < R.sats && ![...marcas].some((q) => Math.abs(q - x) < 0.9)) marcas.add(x);
  }
  return { lugares: lista.map((p) => ({ m: p.m, id: p.id, region: p.region, ancho: p.ancho, x: p.x, orden: p.orden, fecha: p.fecha ?? '', permanente: p.permanente, ...letrero(p, ruta) })),
    tu: metros(lista, R.sats), traje: trajeActual(ruta), banderines: [...marcas].sort((a, b) => a - b), buzon: esAdmin(), sigue: ruta.paradas[0].m, llegada: lista.some((p) => p.m === llegada) ? llegada : null };
}
/** Si ya hay una carta esperando en esa meta: el buzón la enseña. */
export const conCarta = (m) => S.capsulas.some((c) => c.abre_sats === m && !c.abierta);
