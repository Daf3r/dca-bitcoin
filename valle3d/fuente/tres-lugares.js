// (672) Dónde viven y a dónde van los tres hermanos en el valle de siempre: su nieve, el atajo, los caminos y lo que hace cada uno en cada rato. Otro mapa trae el suyo (`<mundo>/tres-lugares.js`), con los
// mismos nombres. Quién va a qué hora y cómo se pasa de un rato a otro lo resuelve `tres-plan.js`; mover los cuerpos y las cosas, `tres.js`.
import { RONDAS_DEL_PRADO } from '../../app/static/hermanos-3d.js';
import { paseo, suelo } from './camina.js';
import { JUNTOS } from './con-ellos.js';
import { TOMA as V } from './gestos.js';
import { ESCUELA } from './escuela.js';
import { MUELLE } from './laguna-plano.js';
import { piso as pisoEscuela } from './patio.js';
import { arena } from './playa.js';
import { enLargo } from './terreno.js';
import { alCamino, ENCIMA, enCamino } from './tres-camino.js';
import { escalera, GRADAS_BODEGA } from './tres-cosas.js';
import { ACTOS } from './plaza-lugares.js';
import { deNoche } from './tres-noche.js';
import { PISO } from './pueblo.js';
import { sitios as faroles } from './postes.js';
import { mezcla, paso, tope } from './util.js';

const { abs, atan2, cos, floor, hypot, max, min, sin, PI } = Math;
/** Si en este mapa andan por el valle. */
export const ANDAN = true;
/** Solo el Remendado tiene el doblez de la acera. */
export const enLaAcera = null;
/** Las dos tallas. De grandes, solo arriba; en todo lo demás, de la talla de los vecinos. Entre una y otra siempre hay una puerta, y nunca se ven las dos a la vez. */
export const TALLA = { arriba: { guia: 6.7, camisita: 5.4, chiquitin: 4.5 }, abajo: { guia: 3.5, camisita: 2.85, chiquitin: 2.4 } };
/** A qué altura pisan en su nieve. */
export const NIDO = 42.62;
/** Dónde va lo suyo, [x, y, z, hacia dónde mira]. */
export const PUESTOS = { alero: [22.9, 42.5, 12.6, 0], trampilla: [25.7, NIDO - 0.02, 11, 0], manta: [22.2, NIDO - 0.01, 14.9, 0], tablita: [17.95, NIDO - 0.1, 10.4, 0.48], bandeja: [18.2, NIDO + 0.001, 12.29, 0.28], libro: [17.71, NIDO + 0.84, 11.11, 0.48], almohada: [26.7, NIDO - 0.03, 13.87, 0], paraguas: [20.9, NIDO, 11.3, 0], osoDeNieve: [21.9, NIDO, 8.9, -0.1], bodega: [-11.42, 6.69, 51.77, -0.42], postigo: [-27.2, 2.62, -44.6, -2.5] };
export const ESCALERA = escalera([[18.2, 14], [16.9, 14.9], [15, 15.3], [13.8, 14.9], [13.2, 14.55]], NIDO, 39.55, 5, [1.6, 0.45]);
/** (762) El tablado, que alarga su sitio hacia el valle: el medio de su orilla de atrás, `x` y `z`; cuánto queda debajo del piso, `baja`, para que quien se sienta ahí no le tape la cara a nadie; lo que mide, a lo `ancho` y al `fondo`; a qué lado del medio van sus gradas; y dónde se apoya cada puntal: a cuánto del medio, qué tan abajo y qué tan atrás. */
export const TABLADO = { x: 22.3, z: 16.95, baja: 2.1, ancho: 7.4, fondo: 2.9, grada: 2.6, pata: [2.95, -3, -0.25], lugar: { peque: -2.6, peluche: 0 }, cama: { peque: -3.3, peluche: 1.7 }, punta: [3, 5] };
/** Los árboles que se quitan para que la bodega se vea y se pueda salir: [x, z, a cuántos metros]. */
export const TALA = [[-14, 55, 6.4], [-16, 50, 3.4], [-14, 61, 5], [-44.2, 72.3, 1.2]];
/** Las matas y la piedra de delante de la pista: solo se quitan mientras hay circo, que es cuando se camina por ahí. */
export const TALA_CIRCO = [[21.2, 115.31], [22.52, 115.99], [23.79, 114.05], [26.16, 115.32], [28.15, 113.25], [29.45, 112.8]].map((p) => [...p, 0.3]);

const [BX, BY, BZ, BR] = PUESTOS.bodega;
/** (679) La otra puerta de la bodega, detrás de la montaña, junto al túnel del tren: por ahí se sale a la playa. */
const [MX, MY, MZ, MR] = PUESTOS.postigo, enPostigo = (a, l = 0) => [MX + sin(MR) * a + cos(MR) * l, MZ + cos(MR) * a - sin(MR) * l], porElMar = (x, z) => { const dx = x - MX, dz = z - MZ; return [dx * sin(MR) + dz * cos(MR), dx * cos(MR) - dz * sin(MR)]; };
/** Un punto de la bodega: `a`, los metros que se ha salido de la puerta; `l`, a un lado. */
const enBodega = (a, l = 0) => [BX + sin(BR) * a + cos(BR) * l, BZ + cos(BR) * a - sin(BR) * l];
/** El arranque del camino de «Tú», entre la plaza y el metro 9: ahí se pisa el camino y no el pasto. Nada si queda fuera de él. */
const enArranque = (x, z) => {
  if (x < -18.8 || x > -11 || z < 95 || z > 104) return null;
  const { x: ax, z: az } = enLargo(1).p, { x: bx, z: bz } = enLargo(8).p, L = hypot(bx - ax, bz - az), a = ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / L, l = ((x - ax) * (bz - az) - (z - az) * (bx - ax)) / L;
  return a < -1.4 || abs(l) > 1.5 ? null : mezcla(PISO + 0.02, enLargo(max(0, a + 1)).p.y + ENCIMA, paso(-1.3, -0.4, a));
};
/** A qué altura se pisa abajo: en la puerta de la bodega, sus gradas; en lo demás, lo de todos. */
export const pisoAbajo = (x, z) => {
  if (z < -20) { const [a, l] = porElMar(x, z); return mezcla(MY + 0.11, arena(x, z) - 0.02, max(paso(1.05, 1.35, a), paso(1.5, 1.7, abs(l)))); }
  const y = enArranque(x, z);
  if (y !== null) return y;
  const ex = x - ESCUELA[0], ez = z - ESCUELA[1];
  if (abs(ex) < 3 && ez > 2 && ez < 6) return pisoEscuela(ex * cos(ESCUELA[2]) - ez * sin(ESCUELA[2]), ex * sin(ESCUELA[2]) + ez * cos(ESCUELA[2]));
  const dx = x - BX, dz = z - BZ, a = dx * sin(BR) + dz * cos(BR), l = dx * cos(BR) - dz * sin(BR);
  if (a > 3.45 || l < -1.9 || l > 1.6 || a < -3) return suelo(x, z) + (z < 97 ? 0.05 : 0.02);
  return BY + GRADAS_BODEGA.find((g) => a <= g[1])[2];
};
/** Si por ahí pasan las hojas de una puerta: 'bodega' o, la del mar, 'postigo'. */
export const enPuerta = (x, z) => { const m = z < -20, dx = x - BX, dz = z - BZ, [a, l] = m ? porElMar(x, z) : [dx * sin(BR) + dz * cos(BR), dx * cos(BR) - dz * sin(BR)]; return a > -2.2 && a < 2.7 && abs(l) < 2.6 ? (m ? 'postigo' : 'bodega') : ''; };
/** Si ese punto ya queda donde no se ve: dentro de la bodega o detrás de las casas. */
export const dentroDe = (x, z) => { const m = z < -20, dx = x - BX, dz = z - BZ, [a, l] = m ? porElMar(x, z) : [dx * sin(BR) + dz * cos(BR), dx * cos(BR) - dz * sin(BR)]; return (a < -0.75 && abs(l) < 1.8) || hypot(x - DETRAS[0], z - DETRAS[1]) < 0.3; };

/**
 * El atajo. `frente`: desde dónde se brinca a la trampilla; `llegan`: por dónde camina cada quien hasta ahí desde donde esté; `dentro`: el fondo de la bodega; `salen`: dónde se para cada uno al salir, a sacudirse la nieve,
 * [x, z, hacia dónde mira]. El orden de cada lista es el orden en que pasan: `hoyo`, al brincar; `bajan`, al salir abajo; `suben`, al entrar en la bodega; `saltan`, al salir arriba. Por dentro se acomodan.
 */
export const ATAJO = {
  trampa: [PUESTOS.trampilla[0], PUESTOS.trampilla[2]], frente: [24.6, 15.2, 0.12], hoyo: ['chiquitin', 'camisita', 'guia'], bajan: ['camisita', 'chiquitin', 'guia'], suben: ['camisita', 'chiquitin', 'guia'], saltan: ['guia', 'camisita', 'chiquitin'],
  dentro: enBodega(-1.9), puerta: [enBodega(0.6, -0.45), enBodega(4.2, -0.62)], salen: { camisita: [-13.5, 60, 0.35], chiquitin: [-15.7, 57.4, 0.35], guia: [...enBodega(5, 1.7), -0.05] }, aUnLado: [-11, 60.2],
};
/** Las otras puertas, para lo que no está en el pueblo: un rato con `por` sale y entra por la suya. A la playa, `dentro` y `puerta`, como en el atajo; `adentro`, los segundos que tardan en cruzar la montaña por debajo; `via`, por la arena, entre la vía del tren y el agua. */
export const POR = { mar: { dentro: enPostigo(-1.3), puerta: [enPostigo(0.6), enPostigo(3)], adentro: 16, via: [[-29.6, -49.6], [-31.6, -52.2], [-36.4, -52.8], [-44.4, -55], [-51, -58], [-58, -59]] } };
/** De arriba, por dónde va cada quien de su sitio a la trampilla y al revés, si no va derecho: el de la camisita, por la orilla, para no rozar al guía. */
export const RODEOS = { camisita: [[19.6, 16], [21.6, 16.15], [23.4, 15.95]], guia: [[22.8, 13.7]] };

/** Los cruces y las puertas de cada sitio, y los caminos entre unos y otros, medidos para rodear lo que hay. Al revés, los mismos. */
/** (679) Detrás de las casas del fondo, donde nadie los ve: si «Tú» está junto a la bodega no usan su puerta, que ahí les saldría encima. */
export const DETRAS = [-33.6, 87];
const CRUCES = { bodega: [-13.4, 60.4], detras: DETRAS, prado: [6, 104.7], norte: [-1.2, 99.6], cancha: [0.4, 106.6], milpa: [20, 105.4], carpa: [31, 110], loma: [7.6, 94], pesca: [50.6, 101.6], escuela: [14.9, 81.8], mural: [22.4, 75], cuesta: [21, 79.8], esquina: [19.2, 73], patio: [-8.5, 77.5], cartero: [-41.4, 73.8], calle: [-35.5, 74.2], callejon: [-39.5, 87.5], comen: [-36.6, 98.4], siesta: [-33.4, 103.2], paquete: [-27.2, 106.3], correo: [-32.4, 104.7], portal: [-30.7, 101.9], arranque: [-18.4, 103.2], salida: [-18.8, 103.6], ronda: [0.4, 106.6], puestoFruta: [-27.1, 99.45] };
// (783) Ambas entradas toman la misma curva entre la ceiba y la
// panadería. Por fuera del farol también cabe la cabeza del guía.
const PANADERIA = [
  [-37.69, 89.72], [-37.5, 90.61], [-37.44, 91.56], [-37.53, 92.82],
  [-38.07, 93.91], [-38.87, 95.72], [-38.34, 97.03],
];
const CAMINOS = [
  ['bodega', 'prado', [-9.6, 64.6], [-4.5, 72.5], [-5.5, 84.5], [-5.16, 87.17], [-3.35, 89.22], [-2.9, 91.5], [-2.5, 97], [2.6, 103.4]],
  ['bodega', 'norte', [-9.6, 64.6], [-4.5, 72.5], [-5.5, 84.5], [-5.16, 87.17], [-3.35, 89.22], [-2.9, 91.5], [-2.4, 96.2]], ['norte', 'loma', [2.8, 97.6]], ['cancha', 'arranque', [-3.6, 107.5], [-9, 106.8], [-13.4, 105.5], [-16.2, 104.5]],
  // (941) Del prado a las actividades de la plaza, y al revés. Va suelto de los demás, para que nadie más tome por ahí.
  ['prado', 'ronda'], ['ronda', 'salida', [-3.6, 107.5], [-9, 106.8], [-13.4, 105.4]],
  ['prado', 'milpa', [10, 104.9]], ['prado', 'loma', [5.4, 99]], ['milpa', 'loma'],
  ['milpa', 'pesca', [32, 104], [41, 103], [43.4, 101.7], [45.5, 101.7], [48.7, 101.7]],
  ['loma', 'escuela', [11.4, 90], [14.2, 86]],
  ['loma', 'cuesta', [11.4, 90], [14.2, 86], [15.4, 87], [20, 84]], ['escuela', 'cuesta', [14.2, 86], [15.4, 87], [20, 84]], ['cuesta', 'mural'], ['mural', 'esquina'], ['esquina', 'patio', [17.6, 71.5], [8, 72.5], [5.5, 76.5], [1, 80]],
  ['escuela', 'patio', [11.4, 80.6], [8.6, 80.95], [6.4, 80.7], [1, 80]], ['patio', 'bodega', [-10, 72.5], [-11.5, 66.5]], ['patio', 'callejon', [-17, 85], [-33.6, 87]],
  ['patio', 'calle', [-18, 78.5], [-18.5, 78], [-20, 78.5], [-20.5, 79], [-21.5, 78], [-23, 75]], ['calle', 'cartero', [-40.6, 72.9]],
  ['cartero', 'callejon'], ['callejon', 'calle', [-38.5, 82]],
  ['callejon', 'comen', [-38.17, 88.24], [-37.78, 89.13], ...PANADERIA],
  // La salida por el borde de la plaza deja el portal a la derecha incluso en diciembre.
  ['correo', 'arranque', [-26.5, 104.7], [-21.8, 104.2]],
  ['comen', 'arranque', [-35.4, 100.8], [-32, 103.6], [-26.5, 104.7], [-21.8, 104.2]], ['comen', 'siesta', [-35.4, 100.8]], ['siesta', 'paquete', [-30.6, 104.9]], ['paquete', 'arranque', [-22.4, 107.05], [-20.2, 106.55]], ['puestoFruta', 'arranque', [-25.1, 99.7], [-23.9, 101.2], [-23.2, 103.2], [-20.6, 103.7]],
  ['callejon', 'bodega', [-33.6, 87], [-17, 85.65], [-10, 72.5], [-11.5, 66.5]], ['detras', 'bodega', [-17, 85.65], [-10, 72.5], [-11.5, 66.5]], ['detras', 'callejon'], ['detras', 'patio', [-17, 85]],
  ['detras', 'comen', [-36.2, 87.12], [-37.44, 87.54], [-37.75, 88.57], ...PANADERIA],
];
/** (783) Si el mapa necesita una vista intermedia durante un paseo. */
export const miraDePaso = () => '';

/** (686) Para que otro mapa ponga los suyos encima. */
export const PLANO = { CRUCES, CAMINOS };
/** (542) Mientras hay circo, la pista queda en medio del prado: a la laguna se va, y se vuelve, por delante. (766) Quien dejaba el camino en la milpa, que ahí está la carpa, lo deja al pasarla. */
const CON_CIRCO = () => [...CAMINOS.filter(([a, b]) => a !== 'milpa' && b !== 'milpa'), ['prado', 'carpa', [4.4, 108], [8, 111], [13, 114.8], [25, 114.8]], ['carpa', 'pesca', [41, 103], [43.4, 101.7], [45.5, 101.7], [48.7, 101.7]]];
/** (684) Del 1 de diciembre al 6 de enero, donde el guía espera al cartero está el portal: en la siesta se corren a la izquierda, y de ahí se van por detrás del cartero, que está de pie delante de él. (878) */
const CON_PORTAL = () => [...CAMINOS.filter(([a, b]) => a !== 'paquete' && b !== 'paquete'), ['siesta', 'portal'], ['portal', 'arranque', [-27.4, 101.7], [-24.2, 101.8], [-21.6, 103.2]]];
let circo = false, portal = false;
/** Si estos días hay circo en el prado. */
export const conCirco = (si = circo) => (circo = Boolean(si));
/** Si en la plaza está el portal. */
export function conPortal(si = portal) {
  if (Boolean(si) !== portal) {
    portal = Boolean(si);
    const S = RATOS.siesta, { junto, antes } = SIESTA.portal;
    Object.assign(S, portal ? { estan: { ...S.estan, guia: junto }, desde: { comen: { directo: true, estan: { ...S.estan, guia: antes } } }, cruce: { ...S.cruce, guia: 'portal' }, sale: { ...S.sale, guia: [] }, va: seCorre }
      : { estan: { ...S.estan, guia: antes }, desde: { comen: { directo: true } }, cruce: { ...S.cruce, guia: 'paquete' }, sale: { ...S.sale, guia: [] }, va: undefined });
  }
  return portal;
}
/** Con el portal puesto, el guía llega a donde siempre, porque a esa hora la panadera sigue junto a la mesa; en cuanto se va, camina hasta su sitio. A quien abre la página en esos segundos (`abrio`) los vecinos ya le salen colocados, y él también. */
function seCorre(q, c, dura, abrio) {
  if (q !== 'guia') return null;
  if (abrio >= 0 && abrio <= c) c = max(c, SIESTA.portal.hasta + 1);
  const { junto: [x1, z1, r1], antes: [x0, z0, r0], desde, hasta } = SIESTA.portal, n = hasta - desde, k = (t) => paso(desde, hasta, t), D = hypot(x1 - x0, z1 - z0), w = k(c), va = ((k(c + 0.05) - k(c - 0.05)) / 0.1) * D, v = entre(desde - 0.5, desde + 0.7, hasta - 0.8, hasta + 0.6, c);
  return { x: mezcla(x0, x1, w), z: mezcla(z0, z1, w), ry: mezcla(mezcla(r0, r1, w), atan2(x1 - x0, z1 - z0), v), anda: min(1, max(va / ((1.5 * D) / n), 0.6 * (entre(desde - 0.5, desde, desde, desde + 0.7, c) + entre(hasta - 0.8, hasta, hasta, hasta + 0.6, c)))), dist: w * D + v * 0.4 };
}
const mide = (P) => P.reduce((l, p, i) => l + (i ? hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0);
/** El camino más corto de un sitio a otro, por los cruces. Si no lo hay, lo dice (peque-dia.js: `planDe`). */
function porCruces(de, a) {
  if (circo) [de, a] = [de, a].map((k) => (k === 'milpa' ? 'carpa' : k));
  const listo = { [de]: [0, [CRUCES[de]]] }, faltan = new Set(Object.keys(CRUCES)), caminos = circo ? CON_CIRCO() : portal ? CON_PORTAL() : CAMINOS;
  for (;;) {
    const k = [...faltan].filter((x) => listo[x]).sort((x, y) => listo[x][0] - listo[y][0])[0];
    if (!k) throw new Error(`No hay camino de ${de} a ${a}`);
    const [n, P] = listo[k];
    if (k === a) return P;
    faltan.delete(k);
    for (const [x, y, ...via] of caminos) for (const [p, q, l] of [[x, y, via], [y, x, [...via].reverse()]]) {
      if (p !== k) continue;
      const Q = [...P, ...l, CRUCES[q]], largo = n + mide([CRUCES[p], ...l, CRUCES[q]]);
      if (!listo[q] || largo < listo[q][0]) listo[q] = [largo, Q];
    }
  }
}
/** Lo que cambia al llegar a `a` viniendo de `de`: lo que diga su `desde` (`prado`, de cualquier juego). */
const viene = (R, de, a) => R[de]?.hacia?.[a] ?? R[a]?.desde?.[de] ?? R[a]?.desde?.[R[de]?.prado ? 'prado' : R[de]?.plaza ? 'plaza' : de];
/** Cómo se llega a un rato viniendo de otro: lo de siempre o, si de ahí se llega por otro lado, eso. */
export const llegada = (de, a, R = RATOS) => ({ ...R[a], ...viene(R, de, a) });
/** Por dónde va `q` de un sitio a otro. `sale`: sus primeros pasos. `llega` y `entra`: en qué cruce deja el camino quien llega y sus últimos pasos, los de todos o los de cada uno. */
export const caminoDe = (de, a, q) => caminoEntre(RATOS, de, a, q);
/** Lo mismo, con los ratos de otro mapa. */
export function caminoEntre(R, de, a, q) {
  const { llega = a, entra = [], directo } = { ...R[a], ...viene(R, de, a) }, cruce = R[de]?.salePor?.[a] ?? R[de]?.cruce;
  const sale = R[de]?.lados, mete = R[a]?.lados, ultimos = Array.isArray(entra) ? entra : entra[q];
  if (directo || !(sale || mete)) return [...((directo !== 'sin salida' && R[de]?.sale?.[q]) || []), ...(directo ? [] : porCruces(cruce?.[q] ?? cruce ?? de, llega[q] ?? llega)), ...ultimos];
  // (941) A una actividad de la plaza se entra, y se sale, por el lado que quede más cerca.
  const [, P, x, y] = Object.keys(sale ?? { [cruce?.[q] ?? cruce ?? de]: 0 }).flatMap((x) => Object.keys(mete ?? { [llega[q] ?? llega]: 0 }).map((y) => { const P = porCruces(x, y); return [mide(P), P, x, y]; })).sort((m, n) => m[0] - n[0])[0];
  return [...(sale ? [...sale[x][q]].reverse() : R[de]?.sale?.[q] ?? []), ...P, ...(mete ? mete[y][q] : ultimos)];
}

/** ¿Está «Tú», en el metro `tu`, a menos de quince de la puerta de la bodega? Entonces entran y salen por detrás de las casas. */
export const porDetras = (tu) => { const [x, z] = enCamino(tu); return hypot(x - BX, z - BZ) < 15; };
/** Lo que ocupan «Tú» y el guía, con aire; y lo que se abren de más si por ahí hay un poste. */
const RODEA = 3.95, ABRE = [0, 0.3, 0.6, 0.9, 1.2, 1.5], POSTE = 1.1;
let postes = null;
const alPoste = (x, z) => (postes ??= faroles()).reduce((m, f) => min(m, hypot(f.x - x, f.z - z)), 9);
/** Ese camino, pero dándole la vuelta a «Tú» si pasa por donde está parado. `P`: [[x, z]…]. */
export function rodea(P, tu) {
  let mejor = null;
  // Primero por el lado por el que ya iban; si por ahí no caben, por el otro.
  for (const [mas, otro] of [false, true].flatMap((o) => ABRE.map((m) => [m, o]))) {
    const Q = daLaVuelta(P, tu, RODEA, RODEA + mas, otro);
    if (Q === P) return P;
    const [x0, z0] = enCamino(tu), aire = paseo(Q, 1.3), cabe = Array.from({ length: Math.ceil(aire.largo / 0.2) }, (_, i) => aire.punto(i * 0.2)).reduce((m, [x, z]) => (hypot(x - x0, z - z0) < RODEA + 2.5 ? min(m, alPoste(x, z)) : m), POSTE);
    if (!mejor || cabe > mejor.cabe + (otro ? 0.25 : 0.02)) mejor = { Q, cabe };
    if (cabe >= POSTE) break;
  }
  return mejor.Q;
}
function daLaVuelta(P, tu, roza, RODEA, otro) {
  const [x0, z0] = enCamino(tu), dista = ([x, z]) => hypot(x - x0, z - z0), l = [];
  for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 0.4)); for (let k = 0; k < n; k++) l.push([mezcla(a[0], b[0], k / n), mezcla(a[1], b[1], k / n), k ? 0 : 1]); }
  l.push([...P.at(-1), 1]);
  if (!l.some((p) => dista(p) < roza)) return P;
  let i = l.findIndex((p) => dista(p) < RODEA);
  if (i < 0 || dista(l[0]) < RODEA || dista(l.at(-1)) < RODEA) return P;
  const Q = [];
  for (let j = 0; i >= 0; ) {
    let k = i;
    while (dista(l[k]) < RODEA) k++;
    // Por el lado por el que ya iba a pasar.
    const a = atan2(l[i][0] - x0, l[i][1] - z0), m = l.slice(i, k).reduce((p, q) => (dista(q) < dista(p) ? q : p)), c = (l[k][0] - l[i][0]) * (m[1] - z0) - (l[k][1] - l[i][1]) * (m[0] - x0);
    let d = atan2(l[k][0] - x0, l[k][1] - z0) - a;
    while (d <= 0) d += 2 * PI;
    if ((abs(c) > 0.4 ? c < 0 : d > PI) !== otro) d -= 2 * PI;
    Q.push(...l.slice(j, i).filter((p) => p[2]));
    const n = max(2, Math.round(abs(d) / 0.45));
    for (let u = 0; u <= n; u++) Q.push([x0 + sin(a + (d * u) / n) * RODEA, z0 + cos(a + (d * u) / n) * RODEA]);
    j = k;
    i = l.findIndex((p, u) => u > k && dista(p) < RODEA);
    if (i < 0) Q.push(...l.slice(j).filter((p) => p[2]));
  }
  return Q.map(([x, z]) => [x, z]);
}

// ── A saludar a «Tú»: por su escalera y por el camino (tres-camino.js) ──
/** En qué metro del camino acaba su escalera. */
export const BAJADA = 160;
/** Quién se le para más cerca a «Tú» y quién más lejos. El de más cerca baja de primero y sube de último: es quien vive junto a la escalera, y así nadie pasa por encima de nadie. (830) */
export const MAS_CERCA = 'camisita', MAS_LEJOS = 'guia';
/** Lo más que tarda «Tú» en subir, en segundos, si tiene que dejarlos llegar a su escalera. */
export const TARDA_TU = 14;
export const { ARRIBA, cuestaArriba, metroDe, separa, saludar, rutaACamino } = alCamino({ BAJADA, ESCALERA, NIDO, saludan: () => RATOS.saludan });
/** Para subirse a los hombros: dónde se para el guía, de espaldas, y dónde el chiquitín, detrás de él. `alto`: a qué parte de lo que mide el guía queda sentado; `atras`: cuántos metros detrás de su cuello. */
export const HOMBROS = { guia: [21.6, 12.2, PI], chiquitin: [21.7, 15.65, PI], alto: 0.55, atras: 1.75 };

export const seno = (a, b, x) => (x <= a || x >= b ? 0 : sin((PI * (x - a)) / (b - a)) ** 2), entre = (a, b, c, d, x) => paso(a, b, x) * (1 - paso(c, d, x));
/** Las manos de una postura a otra, sin saltos: [[postura, cuánto]…]. */
export const capas = (...l) => { const c = l.filter(([, k]) => k > 0.001); return c.length ? { capas: c } : null; };
/** En qué va lo que se repite cada `n` segundos: [cuánto lleva de esta vuelta, qué vuelta es]. No se empieza la que no cabe antes de `fin`. */
export const vuelta = (c, n, fin) => { const k = floor(c / n); return c < 0 || (k + 1) * n > fin ? [-1, -1] : [c - k * n, k]; };

/** Hola: la patita se mece junto a la cabeza, separada de ella. La de `gestos.js` va más adentro y les cruzaba el ojo. Va de una postura a la otra. */
export const HOLA = [{ en: [53, 68, 3], dedos: [0.42, 0.9, 0.05], palma: [-0.1, 0.05, 1], polo: [50, 38, -4] }, { en: [48, 71, 3], dedos: [-0.16, 1, 0.05], palma: [-0.1, 0.05, 1], polo: [48, 40, -4] }];

/** La bandeja del té: en qué segundo la toma al llegar a su sitio y cuánto antes de irse la deja. En un rato muy corto no la toca. */
export const TE = { toma: 1.8, deja: 3 };
/** Cuánto la lleva ya en las manos, de 0 a 1. */
export const conBandeja = (c, dura) => (dura < 9 ? 0 : paso(TE.toma - 0.2, TE.toma + 0.7, c) * paso(TE.deja - 0.9, TE.deja, dura - c));

/**
 * La última carta. El cartero se la da al de la camisita cuando a ese rato le faltan `da` segundos; él la lleva en la patita y se la entrega a la maestra, delante de su librería, en el segundo `toma`. Va de una mano a la
 * otra en `pasa`. Ella saca la hoja del sobre y se las lee, la guarda entre las páginas de su libro y, como le piden que otra vez, la vuelve a sacar: `cada`, cuánto dura una lectura.
 */
export const CARTA = { da: 6.5, toma: 2.4, pasa: 0.5, cada: 34, abre: [2.6, 3.5], cierra: [19.6, 20.4], guarda: 21.6 };
/** Por dónde va la lectura en el segundo `c` de ese rato: `mano`, si la carta está en la mano o en el libro; `abierta`, si la hoja asoma del sobre; `lee`, `rien` y `piden`, lo que hacen ella y los tres. */
export const lectura = (c, dura) => {
  const [w, n] = vuelta(c - CARTA.toma - 0.6, CARTA.cada, dura - CARTA.toma - 1), { abre, cierra, guarda } = CARTA;
  if (w < 0) return { w, mano: c < CARTA.toma + 2 ? 1 : 0, saca: 0, abierta: 0, lee: 0, rien: 0, piden: 0 };
  return { w, mano: (n ? paso(0.9, 1.7, w) : 1) * (1 - paso(guarda, guarda + 0.8, w)), saca: max(n ? entre(0, 0.8, 1, 1.9, w) : 0, entre(guarda - 0.7, guarda + 0.3, guarda + 0.9, guarda + 1.7, w)), abierta: paso(...abre, w) * (1 - paso(...cierra, w)), lee: entre(2.2, 3.2, 14.2, 15.2, w), rien: entre(14.8, 15.4, 18.8, 19.6, w), piden: entre(24.6, 25.3, 29.4, 30.2, w) };
};
/** Con la carta en una patita, junto al pecho; y la maestra: al leerla, y al sacarla o meterla en el libro. */
/** La patita del cartero que da la carta sin acostarla, y la que busca otra en su bolsón. */
export const CARTERO = { da: { en: [41, 37, 24], dedos: [0.12, 0.94, 0.2], palma: [-0.15, 0, 1], polo: [40, 22, 0] }, busca: { en: [31, 27, 9], dedos: [-0.1, -0.95, 0.15], palma: [-0.9, 0, 0.2], polo: [46, 34, -8] } };
export const LLEVA = { en: [19, 27, 25], dedos: [-0.3, 0.94, 0.1], palma: [-0.15, 0, 1], polo: [38, 22, 2] };
export const LEE = { en: [22, 29, 31], dedos: [-0.42, 0.88, 0.2], palma: [-0.3, 0, 1], polo: [42, 22, 4] };
export const HOJEA = { en: [8, 43, 32], dedos: [-0.5, -0.35, 0.75], palma: [-0.4, -0.6, -0.6], polo: [40, 32, 4] };

/** El pez que se escapa: en qué segundo de la vuelta salta de la cubeta y cuánto vuela. */
const PEZ = { salta: 8, vuela: 1.15, de: [41.3, 1.25, 95.95], a: [40.3, 0, 99.8] }, CADA = 30;
/** Cómo va el pez en el segundo `c` de la pesca: `v`, por dónde vuela, de 0 a 1; `tras`, los segundos desde que saltó; `toca`, si en esta vuelta se escapa. */
export const pez = (c, dura) => { const [w, k] = vuelta(c, CADA, dura), toca = k >= 0 && k % 2 === 0, tras = toca ? w - PEZ.salta : -9; return { w, k, toca, tras, v: tope(tras / PEZ.vuela) }; };

/** El lápiz contra el marco de la puerta, al ras de la cabeza del chiquitín. */
const MARCA = { en: [40, 82, 9], dedos: [0.35, 0.3, 0.75], palma: [-0.6, -0.35, 0.3], polo: [48, 50, -4] };
/** Por dónde pasa esa patita al subir y al bajar: entre las dos caras, sin cruzarle el lápiz por delante a nadie. */
const SUBE_LAPIZ = { en: [28, 62, 38], dedos: [0.1, 0.7, 0.6], palma: [-0.7, -0.1, 0.3], polo: [46, 38, 6] };
/** Lo que se come con una patita: en la palma, justo bajo la boca. */
export const MUERDE = { en: [10, 47.5, 38], dedos: [-0.6, 0.25, 0.75], palma: [-0.25, 0.8, -0.55], polo: [42, 28, 6] };
/** El pan pasa de una mano a la otra a la altura del pecho, y no delante de la boca de nadie. */
export const PASA = { toma: { en: [39, 30, 27], dedos: [0.75, 0.05, 0.65], palma: [0, 1, 0], polo: [36, 16, 2] }, da: { en: [40, 40, 25], dedos: [0.85, 0, 0.5], palma: [0, 1, 0], polo: [38, 22, 0] },
  // (763) Lo mismo de lejos, por encima de quien esté en medio: ella lo echa y él lo ataja.
  echa: { en: [45, 53, 16], dedos: [0.8, 0.5, 0.35], palma: [-0.2, 0.9, 0.2], polo: [46, 36, -4] }, ataja: { en: [36, 47, 27], dedos: [0.55, 0.6, 0.6], palma: [0.2, 0.9, 0.1], polo: [42, 28, -2] } };
/** La mesa de la plaza (tres-plaza.js): dónde va, lo que mide, a qué altura quedan la tabla y la banca; y (761) los dos banquitos de las cabeceras, [x, z], el del más chico y el del cachorrito. */
export const MESA = { x: -33.7, z: 104.95, largo: 7.8, tabla: PISO + 1.24, asiento: PISO + 0.765, bancos: { peluche: [-38.25, 104.9], peque: [-29.1, 105] } };
/** (677) La siesta: la banca, a qué hora se sienta la abuela, contado desde que llegan, y dónde bailan los trompos. La abuela se levanta cuando el chiquitín ya se fue (tres-plaza.js). */
export const SIESTA = { banca: [-38.7, 102.1], largo: 4.6, abuela: [-39.6, 103.5, 0.12], sienta: 70, trompos: [-33, 108.4], portal: { antes: [-24.6, 104.6, 0.3], junto: [-29.9, 103.9, 0.3], desde: 8.8, hasta: 12.4 } };
/** El pan de la panadera: cada `PAN.cada` segundos les trae uno. `da`, cuándo se lo pasa al guía; `muerde`, los mordiscos. */
export const PAN = { cada: 26, da: 5, pasa: 0.75, muerde: [7.4, 9, 10.6, 12.2] };
export const delPan = (c, dura) => { const [w] = vuelta(c, PAN.cada, dura); return { w, recibe: w < 0 ? 0 : entre(PAN.da - 1.3, PAN.da - 0.4, PAN.da + 0.9, PAN.da + 1.6, w), come: w < 0 ? 0 : entre(PAN.da + 1, PAN.da + 1.9, 12.6, 13.4, w) }; };
/** Una pupusa cada `n` segundos: `k`, con las patitas en la boca; `queda`, cuánta queda; `sube`, de 0 a 1, del plato a la mano. */
export const bocado = (c, dura, n) => { const [w] = vuelta(c, n, dura), k = w < 0 ? 0 : entre(1.6, 2.5, 7.4, 8.2, w); return { w, k, come: k, sube: w < 0 ? 0 : paso(1.2, 2.3, w), queda: w < 0 ? 0 : paso(0.6, 1.1, w) * (1 - (paso(3, 3.15, w) + paso(4.6, 4.75, w) + paso(6.4, 6.6, w)) / 3) }; };

/**
 * Lo que se hace en cada rato. `talla`: de qué tamaño van; `fila`: en qué orden llegan; `estan`: el sitio de cada uno, [x, z, hacia dónde mira]; `asiento`: si se sienta, dónde, [x, y, z]; `hace(c, dura)`: su gesto en
 * el segundo `c`; `cosas(c, dura)`: lo que se mueve con ellos. Todo sale del reloj.
 */
/** (681) Desde dónde se les mira en cada rato, con la cámara de frente: [de dónde, a dónde, cuánto abarca]. El saludo se mira donde esté «Tú», y en su manta, desde la vista de la cumbre. @type {Record<string, [number[], number[], number]>} */
export const MIRAS = {
  prado: [[4.4, 11, 133], [4.4, 3.2, 104.8], 31],
  pesca: [[40, 6.6, 114], [42.7, 2.7, 95.4], 27], escuela: [[17, 12.5, 104], [16.5, 8.6, 79], 22], cartero: [[-32.4, 13, 127], [-31.8, 2.4, 107.85], 29.2], libreria: [[-6, 7.5, 125], [-15.7, 3.15, 101], 21],
  comen: [[-33.7, 8.6, 127], [-33.7, 3.7, 103], 26], siesta: [[-31.5, 9, 130], [-31.5, 3.4, 104], 27], gato: [[22, 13, 100], [22.6, 8.8, 75], 24], atardecer: [[-75, 7, -73], [-65.3, 4.7, -60], 31],
};
/** (681) Cuando alguien sube a sentarse con ellos, en la manta se corren de un brinquito para que se vean los tres: [cuándo despega, dónde cae (x, z), hacia dónde mira]. @type {Record<string, [number, number, number, number]>} */
export const A_UN_LADO = { chiquitin: [0, 25.5, 16.1, -0.62], camisita: [0.35, 20.4, 15.9, -0.55], guia: [0.8, 21.9, 11.7, -0.45] };

/** (765) Por dónde pasean arriba (tres-noche.js: `paseos`): el de la camisita baja un escalón y mira el pueblo; el chiquitín va a la otra orilla y mira el lago. */
const RONDA = { camisita: [[15.9, 15.15, 0.35]], chiquitin: [[25.8, 13.4], [25.9, 12.5, 1.1]] };
/** A qué altura se pisa por ahí: la nieve y, del lado de la escalera, sus escalones. */
export function porEscalones({ c, L, piso }, alto) { const l = Array.from({ length: 41 }, (_, i) => { const d = (i / 40) * Math.min(L, 4), p = c.getPointAt(d / L); return [p.x, p.z, d]; }); return (x, z) => { const [a, b, d] = l.reduce((m, p) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(m[0] - x, m[1] - z) ? p : m)); return Math.hypot(a - x, b - z) < 0.9 ? piso(d) : alto; }; }

/** (766) Los juegos del prado: a todos se llega por el mismo lado y todos empiezan en la misma ronda (`FILA`, juegos-base.js); de dónde va y qué hace cada quien en cada uno, juegos.js. (767) Los tres últimos son de un solo mapa. */
const EN_RONDA = { guia: [1.29, 102.74, -0.26], camisita: [-3.49, 103.82, -0.21], chiquitin: [4.06, 102.6, -0.28] };
/** Del mural y de la calle de atrás bajan por la loma, y cada quien entra a la ronda por su lado. */
const DE_LA_LOMA = { llega: { guia: 'loma', camisita: 'norte', chiquitin: 'loma' }, entra: { guia: [[2.6, 97.8]], camisita: [], chiquitin: [[6.2, 97.6]] } };
function enElPrado(...juegos) {
  const espera = (c, i) => { const [w] = vuelta(c + i * 3, 9, 1e9), k = entre(0.6, 1.1, 3.4, 4.2, w); return { brinca: w > 1.2 && w < 3.06 ? ((w - 1.2) % 0.62) / 0.62 : 0, prepara: seno(0.75, 1.25, w), gira: 0.3 * sin(c * 0.6 + i), mece: 0.3 * sin(c * 0.9 + i), manos: [capas([V.sube, k]), capas([V.sube, k])] }; };
  return Object.fromEntries(juegos.map((r) => [r, { prado: true, talla: 'abajo', fila: ['guia', 'camisita', 'chiquitin'], llega: 'norte', cruce: { guia: 'loma', camisita: 'norte', chiquitin: 'loma' }, sale: { guia: [[2.6, 97.8]], chiquitin: [[6.2, 97.6]] }, entra: { guia: [], camisita: [], chiquitin: [[3, 99.4]] }, desde: { siesta: { llega: 'cancha', entra: [] }, plaza: { llega: 'ronda', entra: [] }, pesca: { llega: 'prado', entra: { guia: [[3.2, 105]], camisita: [], chiquitin: [] } }, telar: { directo: 'sin salida', entra: { guia: [[12.4, 103.8], [6, 105.2]], camisita: [[3.4, 102]], chiquitin: [] } }, gato: DE_LA_LOMA, cartero: DE_LA_LOMA }, estan: EN_RONDA, va: (q, c, dura) => JUNTOS.va?.(r, q, c, dura), hace: Object.fromEntries(Object.keys(EN_RONDA).map((q, k) => [q, (c, dura) => JUNTOS.hace?.(r, q, c, dura) ?? espera(c, k)])) }]));
}

/** (941) Las actividades de la plaza: cada una en su sitio (plaza-lugares.js). Si su archivo no llega, esperan ahí, de pie. */
const enLaPlaza = () => Object.fromEntries(Object.entries(ACTOS).map(([r, { en, fila, lados, desde, hacia }]) => {
  const tres = (f) => Object.fromEntries(['guia', 'camisita', 'chiquitin'].map((q, k) => [q, f(q, k)]));
  return [r, { plaza: true, talla: 'abajo', fila, lados, desde, hacia, estan: tres((q) => en[q]), va: (q, c, dura) => JUNTOS.va?.(r, q, c, dura),
    hace: tres((q, k) => (c, dura) => JUNTOS.hace?.(r, q, c, dura) ?? { gira: 0.3 * sin(c * 0.6 + k), mece: 0.3 * sin(c * 0.9 + k), manos: [null, null] }) }];
}));


/** Los del prado, en un mapa donde de ahí se sale solo por atrás. */
export const porAtras = (R, desde) => Object.fromEntries(Object.entries(R).filter(([, r]) => r.prado).map(([n, r]) => [n, { ...r, desde: { ...r.desde, ...desde }, cruce: 'norte', sale: { chiquitin: [[3, 99.4]] } }]));
/** (784) El mismo ritmo de llamada a ambos lados de la montaña. */
export function llama(c, dura, puerta = false) {
  const [w] = vuelta(c, 13, dura - 12), k = w < 0 ? 0 : entre(0.6, 1.3, 5, 5.7, w), toc = entre(1.4, 1.6, 4.3, 4.6, w) * max(0, sin(w * 11)), ve = w < 0 ? 0 : entre(6.4, 7.4, 11, 12, w);
  // En el castillo sigue tocando la puerta. En la plaza pulsa el timbre y se vuelve hacia el cartero.
  return { rumbo: (puerta ? 1.35 : -1.05) * ve, gira: (puerta ? 0.3 : -0.3) * ve, cielo: 0.2 * k, ladea: 0.12 * entre(4.8, 5.4, 6.2, 6.8, w), brinca: w > 8 && w < 9.24 ? 0.6 * (((w - 8) % 0.62) / 0.62) : 0, mece: 0.3 * sin(c * 1.1),
    manos: [null, capas([{ ...V.senala, en: [V.senala.en[0], V.senala.en[1], V.senala.en[2] + (puerta ? -6 : 6) * toc] }, k])] };
}

export const RATOS = {
  // Arriba, en su nieve: el guía atrás y los chicos delante.
  arriba: {
    talla: 'arriba', estan: { camisita: [18.1, 14.35, 0.2], chiquitin: [24.4, 15.5, -0.1], guia: [21.6, 12.2, 0.02] },
    hace: {
      // Se voltea, recoge la bandeja del té de debajo de la tablita, se la acerca a uno y a otro, y antes de irse la deja donde estaba.
      guia: (c, dura) => { const q = dura - c, k = conBandeja(c, dura), [w] = vuelta(c - 3, 17, dura - 6), a = entre(1, 1.9, 5, 5.9, w), b = entre(8, 8.9, 12, 12.9, w), corto = dura < 9 ? 0 : 1, baja = (seno(TE.toma - 0.7, TE.toma + 0.9, c) + seno(TE.deja - 1.5, TE.deja + 0.4, q)) * corto, v = (entre(0.1, TE.toma - 0.2, TE.toma + 0.7, TE.toma + 2.1, c) + entre(0.2, TE.deja - 0.9, TE.deja, TE.deja + 1.4, q)) * corto; return { manos: [capas([V.caja, k]), capas([V.caja, k])], rumbo: -1.5 * v, prepara: 0.8 * baja, baja: 0.5 * baja + 0.12 * (a + b), gira: 0.34 * (b - a), mece: 0.2 * sin(c * 0.5) }; },
      camisita: (c, dura) => { const [w] = vuelta(c, 11, dura), si = w > 1 && w < 2.86, k = entre(0.5, 1, 3, 3.6, w); return { manos: [capas([V.sube, k]), capas([V.sube, k])], brinca: si ? ((w - 1) % 0.62) / 0.62 : 0, prepara: seno(0.55, 1.05, w), mece: 0.3 * sin(c * 0.8) }; },
      chiquitin: (c, dura) => { const [w] = vuelta(c + 4, 13, dura + 4), k = entre(0.6, 1.1, 3.8, 4.5, w); return { saluda: k, brazo: 1, ladea: 0.08 * k, mece: 0.3 * sin(c * 0.7 + 2) }; },
    },
  },
  // Sentados en la manta: descansan, el cuento y la noche (tres-noche.js). El chiquitín duerme con la cabeza en su almohada.
  ...deNoche({
    estan: { guia: [21.75, 13.2, 0], camisita: [18.1, 14.5, 0.12], chiquitin: [25.15, 15, -0.1] }, asiento: { guia: [22, NIDO + 0.1, 12.9], camisita: [18.45, NIDO + 0.1, 14.4], chiquitin: [25, NIDO + 0.1, 14.7] }, cama: [23.55, NIDO + 0.1, 14.5], ronda: RONDA, piso: porEscalones(ESCALERA, NIDO),
  }),
  // 7:30, el camino: los tres saludan a «Tú», con el chiquitín a hombros. Dónde se paran lo dice `saludar`.
  saludan: {
    talla: 'arriba',
    hace: {
      // Lo lleva de los piecitos y se mece con él.
      guia: (c) => ({ manos: [V.sube, V.sube], mece: 0.35 * sin(c * 0.9), ladea: 0.04 * sin(c * 0.45), gira: 0.12 * sin(c * 0.31) }),
      camisita: (c, dura) => { const [w] = vuelta(c, 12, dura), k = w < 0 ? 0 : entre(0.3, 0.8, 5.2, 6, w), si = w > 1.4 && w < 3.26; return { saluda: k, brazo: 1, brinca: si ? ((w - 1.4) % 0.62) / 0.62 : 0, prepara: seno(1, 1.45, w), cielo: 0.12 * k, mece: 0.3 * sin(c * 0.8), gira: 0.2 * sin(c * 0.37) * (1 - k) }; },
      chiquitin: (c, dura) => { const [w] = vuelta(c + 3, 12, dura + 3), k = w < 0 ? 0 : entre(0.4, 0.9, 6.4, 7.2, w); return { saluda: k, brazo: 1, cielo: 0.1, ladea: 0.07 * sin(c * 1.3) * k, mece: 0.3 * sin(c * 0.9), manos: [V.reposa, null] }; },
    },
  },
  // (766) Los juegos del prado, con Puppy y el más chico (juegos.js). El guía va adelante. Mientras el archivo de los juegos no llega, esperan en su sitio y brincan.
  ...enLaPlaza(),
  ...enElPrado(...RONDAS_DEL_PRADO, 'lleva', 'pelota', 'bandeja', 'carrera', 'escondidas', 'hombros', 'barrilete', 'cuerda', 'espadas', 'retazos', 'surf', 'senales'),
  // 8:30, el muelle. El de la camisita cuenta de qué tamaño era, y el pescado se les va de la cubeta. Caben entre la cubeta y la escalera: de ahí a la derecha, a 1920 × 1080 la pantalla los corta.
  pesca: {
    talla: 'abajo', fila: ['camisita', 'chiquitin', 'guia'], entra: [[51.4, 98.8], [50.2, 95.6], [48.4, 95.2]],
    estan: { camisita: [40.88, 94.8, 0.25], chiquitin: [42.42, 95.72, 0], guia: [44.05, 95.2, -0.3] }, asiento: { chiquitin: [42.42, MUELLE.y + 0.04, 96.15] },
    // En las tablas no se puede pasar uno delante de otro: el guía sale primero, se hace a un lado y los cuenta.
    junta: { fila: ['guia', 'chiquitin', 'camisita'], por: { guia: [[48.4, 95.2]], chiquitin: [[48.4, 95.2], [50.4, 96]], camisita: [[48.4, 95.2], [50.3, 96]] }, estan: { guia: [53.4, 94.2, -1.2], chiquitin: [53.3, 97.7, -1.1], camisita: [51, 99.5, -0.4] } },
    hace: {
      chiquitin(c, dura) {
        const { w, k, toca, tras } = pez(c, dura), ve = toca ? entre(0.1, 0.5, 6.4, 7.6, tras) : 0, grita = toca ? entre(0.25, 0.7, 3.9, 4.7, tras) : 0, hola = !toca && k >= 0 ? entre(11, 11.6, 14.6, 15.4, w) : 0, mece = 0.4 + 0.25 * sin(c * 0.23);
        // La cubeta se mueve sola: la mira de lado y, cuando el pez salta, lo sigue con los dos bracitos en alto.
        return { sienta: 1, patalea: mezcla(mece, 1, grita), gira: mezcla(-0.72, -0.3, ve) * (1 - hola) + 0.1 * sin(c * 0.4) * (1 - ve), baja: (toca ? 0.55 + 0.25 * paso(5.2, 6.4, w) : 0.55) * (1 - ve) * (1 - hola), cielo: 0.3 * grita, ladea: 0.07 * sin(c * 0.9) * (1 - ve), saluda: hola, brazo: 1,
          manos: [capas([V.reposa, 0.8 * (1 - grita)], [V.sube, grita]), capas([V.reposa, 0.8 * (1 - grita) * (1 - hola)], [V.sube, grita])] };
      },
      camisita(c, dura) {
        const { w, k, toca, tras } = pez(c, dura), ve = toca ? entre(0.1, 0.6, 5.4, 6.4, tras) : 0, q = k < 0 ? 0 : w;
        // «Era así… no, más: así.» Y cuando el pez se va, se ríe.
        const crece = 0.3 + 0.28 * paso(1.4, 2, q) + 0.42 * paso(3.4, 4.2, q) - 0.7 * paso(21, 23, q), rie = toca ? entre(2.2, 2.8, 5.6, 6.6, tras) : 0, abre = crece * (1 - rie) * (1 - 0.6 * ve);
        return { rumbo: -0.2 * ve, gira: 0.36 * (1 - ve) * (0.4 + 0.6 * entre(0.4, 1.1, 5, 6.2, q)) - 0.1 * ve, cielo: 0.18 * paso(3.4, 4.2, q) * (1 - paso(6, 7, q)), mece: rie * 1.1 * sin(c * 9) + 0.3 * sin(c * 0.9), baja: rie * 0.35 + 0.4 * entre(-0.1, 0.4, 1.6, 2.2, tras), ladea: 0.06 * sin(c * 1.1),
          manos: [0, 1].map(() => capas([V.agarra, (1 - abre) * (1 - rie)], [V.abre, abre], [V.panza, rie])) };
      },
      guia(c, dura) {
        const { w, k, toca, tras } = pez(c, dura), ve = toca ? entre(0.35, 1.1, 5.8, 7, tras) : 0, rie = toca ? entre(1.6, 2.3, 4.8, 5.8, tras) : 0, oye = k < 0 ? 0 : entre(1, 1.8, 6.4, 7.4, w), duda = k < 0 ? 0 : entre(3.6, 4.3, 6.6, 7.4, w);
        // Lo oye con la mano en la barbilla: no le cree el tamaño, pero no se lo dice.
        return { gira: -0.34 * max(oye, 0.6 * ve) + 0.1 * sin(c * 0.33) * (1 - ve), baja: 0.14 * oye + 0.16 * max(0, sin(c * 1.6)) * oye * (1 - duda), ladea: 0.05 * ve - 0.09 * duda, mece: 0.25 * sin(c * 0.6) * (1 - rie) + 0.7 * rie * sin(c * 7), manos: [capas([V.panza, max(rie, 0.75 * duda)]), capas([V.boca, 0.92 * duda], [V.panza, rie])] };
      },
    },
    /** El pescado y su salpicadura. */
    cosas(c, dura) {
      const { v, tras, toca } = pez(c, dura), en = toca && v > 0 && v < 1, { de, a } = PEZ;
      return { pescado: en ? { p: [mezcla(de[0], a[0], v), mezcla(de[1], a[1], v) + 4 * 1.25 * v * (1 - v), mezcla(de[2], a[2], v)], r: [0, -1.05, mezcla(1.1, -1.2, v)], s: 0.85 * paso(0, 0.12, v) } : null, salpica: toca ? { p: [a[0], 0.02, a[2]], k: (tras - PEZ.vuela) / 0.95 } : null };
    },
  },
  // 10:00, la escuela: a ver cuánto creció el chiquitín. El guía le pone la raya al ras de la cabeza; el de la camisita se mide solo.
  escuela: {
    talla: 'abajo', fila: ['camisita', 'chiquitin', 'guia'], sale: { chiquitin: [[13.6, 80.5]] }, estan: { chiquitin: [13.35, 79.15, 0.06], guia: [15.15, 79.05, -0.3], camisita: [18.3, 79.9, -0.5] },
    hace: {
      chiquitin(c, dura) {
        const [w] = vuelta(c, 26, dura), quieto = w < 0 ? 0 : entre(0.6, 1.4, 9, 9.6, w), ve = w < 0 ? 0 : entre(9.6, 10.5, 13.4, 14.3, w), fiesta = w < 0 ? 0 : entre(13.8, 14.4, 17.2, 18, w), b = w > 14.4 && w < 16.88;
        // Se estira todo lo que puede; luego se voltea a ver la raya y le parece que creció muchísimo.
        return { rumbo: 1.05 * ve, cielo: 0.12 * quieto + 0.35 * ve, gira: 0.4 * ve + 0.18 * sin(c * 0.5) * (1 - quieto), mece: (0.35 * sin(c * 0.8) + 0.5 * fiesta * sin(c * 5)) * (1 - quieto), brinca: b ? ((w - 14.4) % 0.62) / 0.62 : 0, prepara: seno(13.95, 14.45, w),
          manos: [0, 1].map(() => capas([V.junta, quieto * (1 - ve)], [V.asombra, ve], [V.sube, fiesta])) };
      },
      guia(c, dura) {
        const [w] = vuelta(c, 26, dura), saca = w < 0 ? 0 : entre(0.8, 1.5, 11, 11.9, w), marca = w < 0 ? 0 : entre(1.9, 3.3, 8.6, 10, w), oye = w < 0 ? 0 : entre(13.8, 14.6, 18, 19, w), raya = entre(3.6, 4, 7.6, 8, w) * sin(w * 5.5);
        return { lapiz: saca, gira: -0.42 * max(marca, oye * 0.9) + 0.1 * sin(c * 0.33) * (1 - marca), baja: 0.32 * marca + 0.3 * oye, mece: 0.2 * sin(c * 0.6) * (1 - marca) + 0.12 * raya, ladea: -0.05 * marca,
          manos: [capas([V.reposa, saca * (1 - paso(0, 0.5, marca))], [SUBE_LAPIZ, 4 * marca * (1 - marca)], [{ ...MARCA, en: [MARCA.en[0] + 2.4 * raya, MARCA.en[1], MARCA.en[2]] }, paso(0.45, 1, marca)]), capas([V.panza, 0.8 * oye])] };
      },
      camisita(c, dura) {
        const [w] = vuelta(c + 5, 15, dura + 5), k = w < 0 ? 0 : entre(0.8, 1.6, 7.6, 8.5, w), b = w > 2.6 && w < 5.08, mira = w < 0 ? 0 : entre(9, 9.8, 13, 13.9, w);
        // Con la patita al ras de la cabeza; como no le convence, brinca un poquito.
        return { manos: [null, capas([V.asombra, k])], brinca: b ? 0.5 * (((w - 2.6) % 0.62) / 0.62) : 0, prepara: seno(2.2, 2.7, w), cielo: 0.22 * k, gira: -0.5 * mira + 0.15 * sin(c * 0.4) * (1 - k), mece: 0.3 * sin(c * 0.9) };
      },
    },
  },
  // 11:30, delante de la ceiba: el de la camisita toca el timbre, el guía carga lo que pesa y el chiquitín quiere que lo carguen a él.
  cartero: {
    talla: 'abajo', fila: ['camisita', 'chiquitin', 'guia'], llega: 'comen', cruce: 'siesta',
    // Con la última carta siguen por el frente. Si vuelven a los juegos, salen por detrás sin retroceder.
    salePor: { libreria: 'correo' },
    /** Si de ahí van a la librería, el de la camisita acaba volteado hacia el cartero, que le da la última carta. `q`: lo que falta para irse. */
    fin: { libreria: { camisita: { gira: -0.48, hace: (q) => { const v = 1 - paso(9.4, 11.4, q), da = CARTA.da, r = entre(-da - 1.6, -da - 0.6, -da + 0.5, -da + 1.3, -q), b = q < 4.7 && q > 3.46; return { rumbo: -0.48 * v, gira: -0.45 * r, cielo: 0.14 * r, baja: 0.34 * entre(-5.6, -4.9, -2.2, -1.4, -q), brinca: b ? 0.7 * ((4.7 - q) % 0.62) / 0.62 : 0, manos: [capas([PASA.toma, r]), null] }; } } } },
    // Un mismo frente para la carta, el timbre y el paquete, por fuera de la vuelta a la fuente.
    buzon: [-34.45, 106.67],
    entra: { camisita: [[-36.5, 103.6]], chiquitin: [[-34.6, 101.2], [-28.4, 105.8]], guia: [[-31.4, 104.5]] }, estan: { camisita: [-35.8, 105.5, 0.2], guia: [-32.3, 106.6, -0.4], chiquitin: [-30.05, 107.9, -0.75] },
    /** El paquete: dónde lo dejó el cartero, dónde se queda junto al buzón y en qué segundos lo levanta y lo deja, [x, z, giro]. */
    paquete: { de: [-32.95, 108.25, -0.4], a: [-33.25, 107.7, 0.1], toma: 1.6, deja: 4.2 },
    hace: {
      camisita: (c, dura) => llama(c, dura),
      guia(c, dura) {
        const { k, baja } = carga(c, dura, RATOS.cartero.paquete), w = (c + 3) % 14, ve = entre(5, 6, 9, 10, w);
        return { manos: k > 0.01 ? [capas([V.caja, k]), capas([V.caja, k])] : [null, null], prepara: 0.8 * baja, baja: 0.5 * baja + 0.12 * k + 0.2 * ve, gira: 0.45 * ve * k - 0.2 * (1 - ve) * k, mece: 0.25 * sin(c * 0.7), ladea: 0.04 * ve };
      },
      chiquitin(c, dura) {
        const [w] = vuelta(c + 2, 11, dura + 2), k = w < 0 ? 0 : entre(0.5, 1.1, 6, 6.8, w), b = w > 1.4 && w < 3.26, mira = 0.3 * sin(c * 0.45);
        return { manos: [capas([V.sube, k]), capas([V.sube, k])], cielo: 0.3 * k, brinca: b ? ((w - 1.4) % 0.62) / 0.62 : 0, prepara: seno(1, 1.45, w), gira: mira * (1 - k) - 0.15 * k, mece: 0.35 * sin(c * 0.9) };
      },
    },
  },
  // 11:48, la librería: el de la camisita le da la última carta a la maestra, delante de su puerta, y ella se las lee. Desde la portada se ven los cuatro, cada uno con su cara. El chiquitín y el guía pisan el arranque
  // del camino: si «Tú» anda por ahí, ese rato no hay (`enVezDe`).
  libreria: {
    talla: 'abajo', cruce: 'arranque', fila: ['guia', 'chiquitin', 'camisita'], llega: 'arranque', entra: { camisita: [], chiquitin: [[-17.45, 102.65]], guia: [[-17.45, 102.65], [-16.2, 101.3]] }, sale: { chiquitin: [[-17.45, 102.65]], guia: [[-16.2, 101.3], [-17.45, 102.65]] },
    estan: { camisita: [-18.45, 100.85, -0.45], chiquitin: [-16.65, 101.75, -0.75], guia: [-14.9, 99.85, -0.8] },
    hace: {
      camisita(c, dura) {
        const { lee, rien, piden } = lectura(c, dura), da = entre(CARTA.toma - 1.5, CARTA.toma - 0.4, CARTA.toma + 0.5, CARTA.toma + 1.4, c), b = piden * (1 - paso(27.4, 27.5, lectura(c, dura).w));
        // Se la da estirando la patita; después oye con la cabeza de lado, y se ríe.
        return { gira: -0.5 * da - 0.62 * (1 - da), baja: 0.1 * lee, cielo: 0.2 * lee + 0.12 * piden, ladea: 0.09 * lee * sin(c * 0.5), mece: 0.3 * sin(c * 0.9) * (1 - rien) + rien * sin(c * 8.5), brinca: b > 0.5 ? 0.6 * ((c % 0.62) / 0.62) : 0,
          manos: [capas([PASA.da, da], [V.panza, rien], [V.junta, piden]), capas([V.panza, rien], [V.junta, piden])] };
      },
      chiquitin(c, dura) {
        const { lee, rien, piden, w } = lectura(c, dura), b = (rien > 0.5 && w > 15.6 && w < 17.46) || (piden > 0.5 && w > 25.6 && w < 27.46), w0 = rien > 0.5 ? 15.6 : 25.6;
        // Con las patitas juntas mientras lee; al final brinca, y pide otra vez con los dos bracitos en alto.
        return { gira: -0.5 + 0.12 * sin(c * 0.37) * (1 - lee), cielo: 0.26 * lee + 0.2 * piden, brinca: b ? ((w - w0) % 0.62) / 0.62 : 0, prepara: seno(15.1, 15.65, w) + seno(25.1, 25.65, w), mece: 0.35 * sin(c * 1.1) * (1 - lee) + 0.5 * rien * sin(c * 5), ladea: 0.06 * sin(c * 0.6),
          manos: [0, 1].map((i) => capas([V.junta, lee], [V.sube, max(piden, (i ? 1 : 0.9) * rien)])) };
      },
      guia(c, dura) {
        const { lee, rien, piden } = lectura(c, dura);
        // Oye con una mano en la panza y asiente; a la otra vuelta mira al chiquitín, que nunca se cansa.
        return { gira: -0.5 + 0.35 * piden, baja: 0.1 + 0.1 * lee * max(0, sin(c * 1.3)) + 0.22 * piden, mece: 0.22 * sin(c * 0.6) * (1 - rien) + 0.7 * rien * sin(c * 7), ladea: 0.05 * sin(c * 0.33), manos: [capas([V.panza, rien]), capas([V.panza, max(0.9 * lee, rien)])] };
      },
    },
  },
  // 12:15, la plaza: los tres en la banca, y la panadera les trae el pan que les guardó.
  comen: {
    talla: 'abajo', fila: ['guia', 'chiquitin', 'camisita'], desde: { libreria: { fila: ['camisita', 'chiquitin', 'guia'], llega: 'puestoFruta', entra: { camisita: [[-31, 99.9], [-35.2, 100]], chiquitin: [[-31, 99.9], [-33.2, 100.1]], guia: [[-29.6, 100.2]] } } }, estan: { camisita: [-36.05, 101.5, 0.1], chiquitin: [-33.7, 101.55, 0], guia: [-31.2, 101.4, 0.08] },
    asiento: { camisita: [-36.05, MESA.asiento, MESA.z - 1.95], chiquitin: [-33.7, MESA.asiento, MESA.z - 1.95], guia: [-31.2, MESA.asiento, MESA.z - 1.95] }, brinca: 0.62,
    hace: {
      guia(c, dura) {
        const { recibe, come, w } = delPan(c, dura), ve = w < 0 ? 0 : entre(15, 16, 19.5, 20.5, w);
        return { sienta: 1, patalea: 0.12, gira: 0.62 * max(recibe, entre(1, 1.8, 5.4, 6.2, w)) - 0.5 * ve + 0.1 * sin(c * 0.3) * (1 - recibe), baja: 0.12 * come + 0.18 * ve, mece: 0.2 * sin(c * 0.6), manos: [capas([V.reposa, 0.8]), capas([V.reposa, 0.8 * (1 - max(recibe, come))], [PASA.ataja, recibe], [MUERDE, come])] };
      },
      chiquitin(c, dura) {
        const { k, come } = bocado(c + 6, dura + 6, 17);
        return { sienta: 1, patalea: 0.75 + 0.25 * sin(c * 0.6), baja: 0.2 * k, gira: 0.2 * sin(c * 0.37) * (1 - come), ladea: 0.06 * sin(c * 0.8), manos: [capas([V.reposa, 0.9 * (1 - k)], [V.boca, k]), capas([V.reposa, 0.9 * (1 - k)], [V.boca, k])] };
      },
      camisita(c, dura) {
        const { k, come } = bocado(c + 13, dura + 13, 21), [w] = vuelta(c, 21, dura), hola = w < 0 ? 0 : entre(1.2, 1.9, 6, 6.8, w) * (1 - k);
        return { sienta: 1, patalea: 0.5, saluda: hola, brazo: -1, baja: 0.18 * k, gira: 0.35 * entre(10, 11, 15, 16, w) * (1 - come) - 0.15 * hola, mece: 0.35 * sin(c * 1.1), manos: [capas([V.reposa, 0.8 * (1 - hola)]), capas([V.reposa, 0.9 * (1 - k)], [MUERDE, k])] };
      },
    },
  },
  // 13:30, la siesta: el chiquitín se sube a la banca de la abuela y se queda dormido; el guía le carga un paquete al cartero y el de la camisita baila trompos con los oseznos.
  siesta: {
    talla: 'abajo', fila: ['camisita', 'chiquitin', 'guia'], llega: 'comen', cruce: { camisita: 'siesta', chiquitin: 'siesta', guia: 'paquete' }, desde: { comen: { directo: true } },
    entra: { camisita: [[-37.6, 100.9], [-39.7, 102.7], [-39.9, 105.1], [-38, 107.3]], chiquitin: [[-37.4, 100.9], [-38, 102.3]], guia: [[-29.4, 100], [-27, 99.7], [-25.1, 99.7], [-23.9, 101.2], [-23.7, 103.2]] },
    sale: { camisita: [[-35.4, 104.9]], chiquitin: [[-35.6, 103.9]], guia: [] },
    estan: { camisita: [-35.5, 107.6, 0.75], chiquitin: [-37.55, 103.5, 0], guia: SIESTA.portal.antes }, asiento: { chiquitin: [-37.95, MESA.asiento, SIESTA.banca[1]] }, brinca: 0.55,
    /** El paquete viene con el cartero: en qué segundo se lo pasa, y cuánto antes de irse se lo devuelve. */
    paquete: { trae: 'cartero', toma: 24, deja: 5 },
    hace: {
      chiquitin(c, dura) {
        const q = dura - c, s = paso(95, 96.5, c) * paso(7, 8.5, q), ya = paso(132, 150, c) * paso(26, 34, q), n = 1 - ya, bosteza = max(entre(14, 15, 17.4, 18.4, c), entre(52, 53, 55.4, 56.4, c), entre(106, 107, 109.6, 110.6, c), entre(15, 16, 18.6, 19.6, q)), talla = max(entre(28, 28.8, 32, 32.8, c), entre(70, 70.8, 74, 74.8, c)), [w] = vuelta(c - 98, 9), cabecea = s * n * entre(3, 6.4, 6.6, 7.1, w) * paso(98, 104, c);
        // Bosteza, se talla los ojos y espera a la abuela; se sube con ella, cabecea y se le va la cabeza.
        return { sienta: s, patalea: 0.55 * s * n, vuelca: 0.13 * ya, ladea: 0.3 * ya + 0.1 * talla, gira: -0.55 * entre(60, 62, 92, 95, c) - 0.24 * s * n, baja: 0.36 * cabecea + ya * (0.3 + 0.05 * sin(c * 1.15)) + 0.2 * talla, cielo: 0.22 * bosteza, duerme: max(ya, 0.88 * bosteza, 0.86 * cabecea), mece: 0.3 * sin(c * 0.9) * n + 0.05 * sin(c * 1.15) * ya,
          manos: [capas([V.boca, 0.9 * talla], [V.reposa, 0.85 * s * n], [V.panza, ya]), capas([V.boca, max(bosteza, 0.9 * talla)], [V.reposa, 0.85 * s * n * (1 - bosteza)], [V.panza, ya])] };
      },
      guia(c, dura) {
        const { toma, deja } = RATOS.siesta.paquete, q = dura - c, k = paso(toma - 0.9, toma, c) * paso(deja - 1.5, deja - 0.7, q), da = max(entre(toma - 1.6, toma - 0.6, toma + 0.8, toma + 1.7, c), entre(deja - 1.8, deja - 0.8, deja + 0.7, deja + 1.6, q)), [w] = vuelta(c - toma - 3, 26, dura - toma - 12), oye = w < 0 ? 0 : entre(2, 2.9, 7.4, 8.4, w), ve = w < 0 ? 0 : entre(9, 10, 15, 16, w), rie = w < 0 ? 0 : entre(16.4, 17, 19.4, 20.2, w), chico = w < 0 ? 0 : entre(21, 22, 24.6, 25.6, w), se = entre(1.2, 1.6, 2.8, 3.2, w - 2);
        // Lo sacude junto a la oreja a ver qué trae; el cartero le dice que no, y se ríen. Y de reojo cuida al chiquitín.
        return { rumbo: 0.55 * da, baja: 0.12 * k + 0.24 * oye, gira: 0.55 * ve + 0.35 * rie - 0.75 * chico + 0.3 * da, ladea: 0.13 * oye, mece: 0.2 * sin(c * 0.6) * (1 - oye) + 0.9 * se * sin(c * 15) + 0.6 * rie * sin(c * 7), manos: [capas([V.caja, k]), capas([V.caja, k])] };
      },
      camisita(c, dura) {
        const [w] = vuelta(c - 30, 24, dura - 34), tira = w < 0 ? 0 : entre(0.6, 1.4, 1.7, 2.6, w), mira = w < 0 ? 0 : entre(3, 4, 11, 12, w), sube = w < 0 ? 0 : entre(12.6, 13.2, 16.6, 17.4, w), b = w > 13.4 && w < 15.88, aplaude = w < 0 ? 0 : entre(18, 18.8, 22, 22.8, w), p = 0.5 + 0.5 * sin(c * 9);
        // Lo lanza, se agacha a verlo bailar y brinca porque duró más que el del osezno.
        return { baja: 0.2 * tira + 0.55 * mira, gira: 0.2 * sin(c * 0.5) * (1 - mira), prepara: 0.5 * mira + seno(12.95, 13.45, w), cielo: 0.15 * sube, brinca: b ? ((w - 13.4) % 0.62) / 0.62 : 0, mece: 0.35 * sin(c * 1.3) * (1 - mira), ladea: 0.08 * mira * sin(c * 0.9), manos: [capas([V.sube, sube], [V.junta, mira], [V.abre, aplaude * p * 0.5], [V.junta, aplaude * (1 - 0.5 * p)]), capas([V.brindis, tira], [V.sube, sube], [V.junta, mira], [V.abre, aplaude * p * 0.5], [V.junta, aplaude * (1 - 0.5 * p)])] };
      },
    },
  },
  // 15:00, el mural: buscan al gato por todos lados menos arriba, y él los mira.
  gato: {
    talla: 'abajo', fila: ['camisita', 'chiquitin', 'guia'], cruce: { camisita: 'mural', chiquitin: 'mural', guia: 'esquina' }, llega: { camisita: 'mural', chiquitin: 'mural', guia: 'esquina' }, entra: { camisita: [[24.6, 74.4]], chiquitin: [], guia: [] }, sale: { camisita: [[25.6, 74.4]] },
    estan: { camisita: [27.35, 71.5, -2.5], chiquitin: [23.7, 74.6, -0.15], guia: [19.4, 75, 0.45] },
    hace: {
      // Se asoma lejos, con la patita en la frente; se rasca la cabeza, no entiende. Cuando el chiquitín lo enseña, voltea para donde no es.
      guia(c, dura) {
        const [w] = vuelta(c, 44, dura - 2), v = w < 0 ? 0 : w, lejos = entre(1, 2, 11, 12, v), rasca = entre(13.4, 14.4, 19, 20, v), caso = entre(25, 26, 33, 34, v), nada = entre(35, 36, 40, 41, v), va = sin(v * 0.62);
        return { gira: lejos * 0.75 * va + 0.5 * caso * (v > 29 ? -1 : 1) * paso(0, 0.8, abs(v - 29)) + 0.12 * sin(c * 0.3), rumbo: 0.35 * lejos * va, ladea: 0.12 * rasca, cielo: 0, baja: 0.14 * lejos + 0.1 * caso, mece: 0.2 * sin(c * 0.6) * (1 - lejos),
          manos: [capas([V.panza, 0.8 * rasca], [V.abre, 0.9 * nada]), capas([V.asombra, max(lejos, 0.9 * caso, rasca * (0.86 + 0.14 * sin(c * 9)))], [V.abre, 0.9 * nada])] };
      },
      // Se asoma detrás de la pared, por un lado y por el otro; se voltea, dice que ahí no está y vuelve a asomarse.
      camisita(c, dura) {
        const [w] = vuelta(c, 44, dura - 2), v = w < 0 ? 0 : w, uno = entre(0.6, 1.8, 7.4, 8.4, v), dos = entre(14.6, 15.8, 22, 23, v), tres = entre(36, 37.2, 41.4, 42.6, v), busca = max(uno, dos, tres), nada = entre(8.8, 10, 12.8, 14, v), caso = entre(24.4, 25.6, 34, 35.4, v);
        return { baja: 0.4 * busca, prepara: 0.5 * busca, ladea: 0.24 * (uno + tres - dos) + 0.16 * nada, rumbo: 2.35 * nada + 1.15 * caso - 0.25 * dos, gira: 0.5 * busca * sin(c * 1.3) + 0.3 * nada * sin(c * 7) * entre(10, 10.6, 12, 12.6, v), mece: 0.25 * sin(c * 1.2) * (1 - busca), cielo: 0.1 * nada,
          manos: [capas([V.junta, 0.7 * busca], [V.abre, max(nada, 0.9 * caso)]), capas([V.junta, 0.7 * busca], [V.abre, max(nada, 0.9 * caso)])] };
      },
      // Es el único que mira para arriba: se voltea, lo ve, brinca y lo enseña. Nadie le hace caso, y lo saluda.
      chiquitin(c, dura) {
        const [w] = vuelta(c, 44, dura - 2), v = w < 0 ? 0 : w, mira = entre(18, 19.8, 41, 42.6, v), ve = entre(20, 21, 23.2, 24, v), ahi = entre(23.6, 24.4, 33, 33.8, v), hola = entre(35, 35.8, 40, 40.8, v), b = v > 24.4 && v < 28.12, cerca = entre(2, 3.2, 14, 15.4, v);
        return { rumbo: -2.75 * mira, cielo: 0.75 * mira, baja: 0.45 * cerca, gira: 0.55 * cerca * sin(c * 0.9) - 0.1 * mira, saluda: hola, brazo: -1, brinca: b ? ((v - 24.4) % 0.62) / 0.62 : 0, prepara: seno(23.95, 24.45, v), mece: 0.35 * sin(c * 1.3) * (1 - mira) + 0.3 * hola * sin(c * 4),
          manos: [capas([V.asombra, ve], [V.junta, 0.6 * cerca]), capas([V.asombra, ve], [V.senala, ahi], [V.junta, 0.6 * cerca])] };
      },
    },
  },
  // 17:00, la playa de atrás: se sientan en lo alto de la arena a ver irse el sol, con el faro enfrente. El chiquitín, a hombros; el de la camisita, por fin quieto.
  atardecer: {
    talla: 'abajo', por: 'mar', fila: ['guia', 'camisita', 'chiquitin'], entra: { guia: [], camisita: [], chiquitin: [] }, sale: { guia: [], camisita: [], chiquitin: [] },
    estan: { guia: [-66.1, -59.2, PI + 1], camisita: [-65.1, -61.1, PI + 1.02], chiquitin: [-63.9, -58.4, PI + 1] }, asiento: { guia: [-66.5, 3.1, -59.6], camisita: [-65.5, 2.6, -61.5] }, brinca: 0, hombros: 'chiquitin',
    hace: {
      guia(c, dura) {
        const q = dura - c, s = paso(1.6, 3, c) * paso(3, 4.4, q), carga = paso(15.2, 16, c) * paso(11.6, 12.4, q);
        return { sienta: s, patalea: 0.06, gira: 0.12 * sin(c * 0.21) + 0.3 * entre(9, 10, 13.6, 14.6, c), mece: 0.14 * sin(c * 0.55), cielo: 0.06, manos: [capas([V.reposa, s * (1 - carga)], [V.sube, carga]), capas([V.reposa, s * (1 - carga)], [V.sube, carga])] };
      },
      // Todavía da un par de brincos y dibuja en la arena; después se sienta, y ya ni las patas mueve.
      camisita(c, dura) {
        const q = dura - c, s = paso(21, 22.4, c) * paso(8, 9.4, q), b = c > 6 && c < 8.48, dibuja = entre(10, 11.2, 18, 19.2, c), calma = paso(40, 90, c);
        return { sienta: s, patalea: 0.5 * s * (1 - calma), brinca: b ? ((c - 6) % 0.62) / 0.62 : 0, prepara: seno(5.55, 6.05, c) + 0.5 * dibuja, baja: 0.75 * dibuja, gira: 0.16 * sin(c * 0.31) * (1 - 0.6 * calma) + 0.25 * dibuja * sin(c * 2.1), ladea: 0.1 * calma * paso(300, 330, c % 700) * (1 - paso(560, 600, c % 700)), mece: 0.3 * sin(c * 1.2) * (1 - s), cielo: 0.08 * s,
          manos: [capas([V.sube, b ? 1 : 0], [V.panza, 0.7 * dibuja], [V.reposa, 0.8 * s]), capas([V.sube, b ? 1 : 0], [V.agarra, dibuja], [V.reposa, 0.8 * s])] };
      },
      // Se trepa a los hombros del guía; señala el faro cuando se prende y, ya con sueño, apoya la barbilla.
      chiquitin(c, dura) {
        const q = dura - c, h = min(paso(0, 1, tope((c - 14.6) / 1.15)), paso(0, 1, tope((q - 11) / 1.15))), [w] = vuelta(c - 40, 95, dura - 60), ve = w < 0 ? 0 : entre(3, 3.8, 8, 9, w), hola = w < 0 ? 0 : entre(48, 48.8, 52, 53, w), sueno = paso(1500, 1600, c) * paso(40, 55, q);
        return { hombros: h, cielo: 0.08 + 0.3 * h * (1 - sueno), gira: 0.2 * sin(c * 0.23) * (1 - sueno), baja: 0.3 * sueno, ladea: 0.12 * sueno, saluda: 0, mece: 0.2 * sin(c * 0.9) * (1 - h), manos: [capas([V.sube, hola]), capas([V.senala, ve], [V.sube, hola])] };
      },
    },
  },
};
/** Lo que levanta y lo que suelta el guía: cuánto lo tiene ya entre las manos y cuánto se agacha. `toma`, en qué segundo lo levanta; `deja`, cuánto antes de irse lo suelta. */
const carga = (c, dura, { toma, deja }) => { const q = dura - c; return { k: paso(toma - 1, toma - 0.2, c) * paso(deja - 2.6, deja - 1.8, q), baja: seno(toma - 1, toma + 0.8, c) + seno(deja - 2.5, deja - 0.6, q) }; };
/** Un día entero: [qué rato, a qué hora empieza, a qué hora acaba]. Lo que queda en medio es camino; antes y después, están arriba. Los que caben cada día los elige app/static/hermanos-3d.js. */
export const DIA = [['saludan', 7.5, 8], ['lleva', 8.1, 9], ['pesca', 9.1, 9.35], ['pelota', 9.45, 10.35], ['escuela', 10.45, 10.7], ['carrera', 10.8, 11.4], ['cartero', 11.5, 11.8], ['libreria', 11.92, 12.2], ['comen', 12 + 1 / 3, 13.4], ['siesta', 13.5, 14.1], ['escondidas', 14.2, 15.15], ['gato', 15.25, 15.55], ['bandeja', 15.65, 16.65], ['hombros', 16.65, 17.45], ['atardecer', 17.6, 18.4]];
/** Qué hacen a esa hora con «Tú» en el metro `tu`: ese mismo rato, otro o nada. En los primeros metros del camino, donde se paran ellos para la última carta está él. */
export const enVezDe = (r, tu) => (r === 'libreria' && tu <= 11 ? '' : r);
