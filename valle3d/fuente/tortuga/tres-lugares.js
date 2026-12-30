// (830) Dónde viven y a dónde van los hermanos en la montaña tortuga: su repisa de coral, junto a la cumbre, con las gradas que la unen al camino. En el pueblo hacen lo de siempre, así que eso y casi todos los gestos salen de
// ../tres-lugares.js; aquí va lo que cambia, con los mismos nombres. Del atajo salen por detrás de las casas, donde nadie los ve.
import { DE_LA_MAREA } from './ratos-marea.js';
import { enLargo, largos } from './terreno.js';
import { alCamino, ENCIMA } from './tres-camino.js';
import { escalera } from './tres-cosas.js';
import { deNoche } from './tres-noche.js';
import * as VALLE from '../tres-lugares.js';

export * from '../tres-lugares.js';

const { hypot, PI } = Math;
export const ANDAN = true;
/** El piso de su repisa. */
export const NIDO = 48;
/** Todo lo de arriba guarda las medidas de su nieve del valle: solo cambia de sitio. `V`, de allá para acá. */
const D = [-33.2, NIDO - VALLE.NIDO, -19.6], V = (x, z, ...r) => [x + D[0], z + D[2], ...r], VY = (x, y, z, ...r) => [x + D[0], y + D[1], z + D[2], ...r];
const { trampilla, manta, tablita, bandeja, libro, almohada, paraguas, osoDeNieve } = VALLE.PUESTOS;
/** Dónde va lo suyo, [x, y, z, hacia dónde mira]. */
export const PUESTOS = { ...VALLE.PUESTOS, trampilla: VY(...trampilla), manta: VY(...manta), tablita: VY(...tablita), bandeja: VY(...bandeja), libro: VY(...libro), almohada: VY(...almohada), paraguas: VY(...paraguas), osoDeNieve: VY(...osoDeNieve) };
/** La de abajo, para el más chico y Puppy. */
export const TABLADO = { ...VALLE.TABLADO, x: VALLE.TABLADO.x + D[0], z: VALLE.TABLADO.z + D[2] };
/** En qué metro del camino acaban sus gradas: en la última vuelta antes de la cumbre, más arriba que su repisa. Ese es el que queda más a la izquierda. */
export const BAJADA = (() => { let s = 290; for (let q = 286; q < largos.at(-1) - 1; q += 0.25) if (enLargo(q).p.x < enLargo(s).p.x) s = q; return s; })();
const { x: BX, y: BY, z: BZ } = enLargo(BAJADA).p;
export const ESCALERA = escalera([[-5.6, -4.5], [-4, -4.5], [mezcla2(-4, BX, 0.5), mezcla2(-4.5, BZ, 0.42)], [BX - 1.3, BZ - 0.1], [BX - 0.2, BZ]], NIDO, BY + ENCIMA, 10, [1.1, 0.6]);
function mezcla2(a, b, k) { return a + (b - a) * k; }
export const TALA = [];

/** En el pueblo no hay bodega: salen y entran por detrás de las casas. */
export const porDetras = () => true;
export const enPuerta = () => '';
export const dentroDe = (x, z) => hypot(x - VALLE.DETRAS[0], z - VALLE.DETRAS[1]) < 0.3;
export const POR = {};
export const ATAJO = { ...VALLE.ATAJO, trampa: V(...VALLE.ATAJO.trampa), frente: V(...VALLE.ATAJO.frente), salen: {} };
/** Entre la milpa y la loma está la poza de la marea (pozas.js): se le da la vuelta por la izquierda. Al tronco de mar se va por la arena, por fuera de la plaza, que a esa hora está llena. */
Object.assign(VALLE.PLANO.CRUCES, { nacen: [-30, 114.9] });
{ const l = VALLE.PLANO.CAMINOS, i = l.findIndex(([a, b]) => a === 'milpa' && b === 'loma'); l.splice(i, 1, ['milpa', 'loma', [16.4, 104], [14.8, 100.6], [14.6, 97.6], [12.4, 95.7]]); }
{ const l = VALLE.PLANO.CAMINOS, i = l.findIndex(([a, b]) => a === 'prado' && b === 'loma'); l.splice(i, 1, ['prado', 'loma', [3.6, 99.8], [5.4, 96.4]]); } // por fuera de quien trabaja las salinas
VALLE.PLANO.CAMINOS.push(['patio', 'norte', [-8.2, 83.6], [-5.8, 88.3], [-2.5, 87.1], [-1.6, 92], [-1.4, 96]], ['norte', 'nacen', [-7.4, 103.4], [-9.4, 108], [-14.4, 111.6], [-22, 113.9]]);
/** (832) Con el portal puesto, el cartero espera al guía justo donde pasaban al salir de la siesta: le dan la vuelta por delante. */
const POR_DELANTE = { false: [[-35.4, 100.8], [-32, 103.6], [-26.5, 104.7], [-21.8, 104.2]], true: [[-35.4, 100.8], [-33.4, 103.5], [-30.4, 105.4], [-27.4, 107], [-23, 106.2], [-19.6, 104.4]] };
export function conPortal(si = VALLE.conPortal()) {
  const hay = VALLE.conPortal(si), l = VALLE.PLANO.CAMINOS, i = l.findIndex(([a, b]) => a === 'comen' && b === 'arranque');
  l[i] = ['comen', 'arranque', ...POR_DELANTE[hay]];
  return hay;
}
export const RODEOS = { camisita: VALLE.RODEOS.camisita.map((p) => V(...p)), guia: VALLE.RODEOS.guia.map((p) => V(...p)) };

/** Aquí las gradas salen por el lado del chiquitín, y el de la camisita queda en la otra punta: baja de último, cuando el guía ya va adelante con el chiquitín a hombros, y sube de primero. */
export const MAS_CERCA = 'guia', MAS_LEJOS = 'camisita';
/** El de la camisita cruza toda la repisa: hay que darle más. */
export const TARDA_TU = 21;
const SUBIDA = alCamino({ BAJADA, ESCALERA, NIDO, saludan: () => RATOS.saludan, cerca: MAS_CERCA, lejos: MAS_LEJOS });
export const { ARRIBA, cuestaArriba, metroDe, separa, rutaACamino } = SUBIDA;
/** Si «Tú» viene subiendo y corren a su casa, el que espera su turno al pie de las gradas las mira: si se volteara a ver a «Tú», el chiquitín, a hombros, daría la vuelta de golpe. */
export function saludar(tu, lejos) {
  const r = SUBIDA.saludar(tu, lejos);
  if (!r || !(lejos?.casa > 3)) return r;
  const estan = Object.fromEntries([MAS_CERCA, MAS_LEJOS].map((q) => [q, [r.estan[q][0], r.estan[q][1], cuestaArriba(r.en[q], lejos.casa)]]));
  return { ...r, estan: { ...estan, chiquitin: estan.guia } };
}
export const HOMBROS = { ...VALLE.HOMBROS, guia: V(21.6, 12.2, PI), chiquitin: V(21.7, 15.65, PI) };
export const A_UN_LADO = Object.fromEntries(Object.entries(VALLE.A_UN_LADO).map(([q, [t, x, z, r]]) => [q, [t, ...V(x, z), r]]));

const deAqui = (o, f = V) => Object.fromEntries(Object.entries(o).map(([q, p]) => [q, f(...p)]));
export const RATOS = {
  ...VALLE.RATOS, ...VALLE.porAtras(VALLE.RATOS), ...DE_LA_MAREA,
  arriba: { ...VALLE.RATOS.arriba, estan: deAqui(VALLE.RATOS.arriba.estan) },
  // El de la camisita se asoma por la orilla de la tablita; el chiquitín, por la de las gradas, a ver si alguien viene bajando de la cumbre.
  ...deNoche({ estan: deAqui(VALLE.RATOS.descansan.estan), asiento: deAqui(VALLE.RATOS.descansan.asiento, VY), cama: VY(...VALLE.RATOS.descansan.cama), ronda: { camisita: [V(17, 15.4, 0.3)], chiquitin: [V(26.8, 15.2), V(26.9, 14.8, 0.8)] }, piso: () => NIDO }),
};
delete RATOS.pesca; delete RATOS.atardecer;
/** De la librería a la mesa pasan por detrás del puesto de los cocos, que a esa hora se está armando. */
{
  const via = [[-20.4, 99.2], [-22.9, 100.1], [-25.1, 99.4], [-28, 99.5]];
  RATOS.comen = { ...RATOS.comen, desde: { ...RATOS.comen.desde, libreria: {
    fila: ['camisita', 'chiquitin', 'guia'], directo: 'sin salida',
    entra: { camisita: [...via, [-31, 99.9], [-35.2, 100]], chiquitin: [[-18.3, 100], ...via, [-31, 99.9], [-33.2, 100.1]], guia: [[-17.4, 99.95], ...via, [-29.6, 100.2]] },
  } } };
}
/** De la poza al prado se va por la loma; el chiquitín, que está del otro lado, por delante. */
const DE_LA_POZA = { directo: 'sin salida', fila: ['camisita', 'guia', 'chiquitin'], entra: { camisita: [[12.4, 95.9], [7.6, 95.7], [4.6, 97.6], [-0.6, 100], [-2.8, 102]], guia: [[16.4, 95.6], [12.4, 95.7], [7.4, 95.7], [4.6, 98.2], [2.6, 100.8]], chiquitin: [[22.4, 103.2], [16.4, 104], [9, 104.4]] } };
for (const r of Object.keys(RATOS)) if (RATOS[r].prado) RATOS[r] = { ...RATOS[r], desde: { ...RATOS[r].desde, pozas: DE_LA_POZA } };
/** A las nueve, la poza; al atardecer, las tortuguitas. */
export const DIA = VALLE.DIA.map(([r, ...h]) => [{ pesca: 'pozas', atardecer: 'nacen' }[r] ?? r, ...h]);
/** Desde dónde se les mira: a la poza, desde el prado; a las tortuguitas, desde el agua. */
export const MIRAS = { ...VALLE.MIRAS, pozas: [[20.8, 6.2, 114.5], [19.3, 2, 98.8], 27], nacen: [[-40.6, 10.6, 137.4], [-43.2, 1.2, 112.6], 27] };
delete MIRAS.pesca; delete MIRAS.atardecer;
export const llegada = (de, a) => VALLE.llegada(de, a, RATOS);
export const caminoDe = (de, a, q) => VALLE.caminoEntre(RATOS, de, a, q);
