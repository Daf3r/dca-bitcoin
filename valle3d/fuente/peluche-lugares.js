// (731) Los sitios del cachorrito: por dónde sale del pueblo con la charola, por dónde llega a donde viven los tres hermanos y dónde se sienta cada quien a cenar. Arriba todo va contado desde la manta y la trampilla de cada mapa (tres-lugares.js); la cocina, desde su carrito (chef.js). Así sirven en todos.
import { OLLA, SUBIDO } from './chef.js';
import { ATAJO, DETRAS, NIDO, PUESTOS } from './tres-lugares.js';

const [TX, , TZ] = PUESTOS.trampilla, [MX, , MZ] = PUESTOS.manta, CARRO = [-31, 103.6], PISO = 0.4;
/** Cuánto mide junto a los tres y entre los vecinos. */
export const MIDE = { arriba: 4, abajo: 2.05 };
export const CENA = {
  /** Se arriman para hacerle lugar: [x, z, hacia dónde mira]. */
  sitio: { guia: [MX - 1.15, MZ - 2.85, 0.1], camisita: [MX - 4.45, MZ - 0.1, 0.2], chiquitin: [MX + 1.75, MZ - 0.2, 0.05] },
  /** (764) Cuando ya bajó, el chiquitín y el guía se vuelven a abrir: lo que se corre cada uno. Así su gorro, visto desde lejos, no le tapa la cara a nadie. En el orden en que pasan los tazones. */
  aparta: [0.95, 0.35, 0],
  /** Y lo que se hace para atrás el chiquitín mientras Puppy le pasa por delante, [x, z]. */
  cede: [0.12, -0.95],
  /** Él, de pie en la esquina de la manta, mientras reparte: [x, z, hacia dónde mira]. */
  sirve: [MX + 4, MZ + 1.1, -0.3],
  /** Las escaleras de la trampilla, de abajo hacia arriba: [x, y, z]. De subida mira hacia el frente; de bajada, hacia adentro. */
  sube: [[TX + 0.6, NIDO - 5.4, TZ - 1], [TX + 0.6, NIDO - 1.3, TZ - 0.4], [TX + 0.6, NIDO, TZ + 1.4]],
  baja: [[TX + 0.5, NIDO - 5.4, TZ + 0.5], [TX + 0.5, NIDO - 1.3, TZ + 0.8], [TX + 0.6, NIDO, TZ + 1.4]],
  /** Por dónde pasan los tazones: del cachorrito al chiquitín, de él al guía y del guía al de la camisita. */
  pasan: { chiquitin: [MX + 2.9, NIDO + 1.31, MZ + 1.21], guia: [MX - 0.08, NIDO + 1.28, MZ + 0.02], camisita: [MX - 2.6, NIDO + 1.33, MZ + 0.36] },
};
/** (732) La cocina en la plaza: su carrito, dónde se para él, encima de su cajón, y cuánto se corre para atender por la derecha; dónde come cada quien, [x, z, hacia dónde mira]; dónde se acercan a que les llenen el tazón, [x, z, de qué lado, a qué altura pasa: el del osezno, por encima de la olla];
 * y los que esa tarde ya andaban por ahí. */
export const COCINA = {
  carro: CARRO, piso: PISO, chef: [CARRO[0] + SUBIDO[0], PISO + SUBIDO[1], CARRO[1] + SUBIDO[2]], corre: 0.5,
  comen: { osezno: [-34.3, 104.5, 0.55], osezna: [-26.3, 104.9, -0.6], abuela: [-23.8, 103.2, -0.5] },
  piden: { osezno: [-33.1, 102.75, -1, PISO + OLLA.en[1] + OLLA.alto + 0.09], osezna: [-28.95, 102.75, 1, 1.7], abuela: [-28.65, 102.65, 1, 1.76] },
  quedan: { cartero: [-37, 103.1, 0.75], maestra: [-39.6, 104.2, 0.85], musico: [-42.4, 102.4, 0.55] },
  /** La panadera, un paso a la izquierda de su puerta: detrás del gorro no se le veía bien la cara. */
  panadera: [-34.5, 97.6, 0.06],
  /** El de los globos sigue con lo suyo, corrido a un lado: ahí ni lo tapa la abuela ni le estorba. */
  globero: [-20.8, 104, -0.7],
  /** El día que viene el sombrerero del tren, el globero lo recibe más cerca de la fuente. */
  conVisita: [-20.9, 108.2, -0.8],
  /** En diciembre, ahí está el portal: se queda en su sitio de diciembre (momentos.js). */
  enDiciembre: { globero: [-8.8, 101.8] },
  /** Y quien quedaba detrás del portal, visto desde la portada, se cambia de sitio: la osezna come y pide del lado de su hermano, la abuela se arrima al carrito y el cartero se va al otro lado. */
  diciembre: { comen: { osezno: [-34.3, 105.35, 0.55], osezna: [-36.9, 103.9, 0.6], abuela: [-28.3, 100.9, -0.35] }, piden: { osezna: [-33.1, 102.75, -1, PISO + OLLA.en[1] + OLLA.alto + 0.09] }, quedan: { cartero: [-21.9, 100.4, -0.5] } },
};
/** (733) Donde juega: la vuelta de los oseznos (vida.js), [x, z, a lo ancho, a lo hondo]; la orilla donde se sienta, [x, a qué altura, z, hacia dónde mira]; desde dónde brinca, y en cuál de sus carreras se para ahí enfrente. */
export const JUEGA = { fuente: [-45.7, 104.2, 4.7, 4.1], orilla: [-43.26, 1.37, 104.8, 1], pie: [-42.29, 105.05], toca: 1 };
/** (735) Desde dónde se mira la cena, { p, o, fov }, si la vista de la cumbre queda lejos. */
export const MIRA = { p: [MX - 4, NIDO + 4.6, MZ + 33], o: [MX + 0.3, NIDO + 1.9, MZ], fov: 25 };
/** De detrás de las casas a la puerta de la bodega, que da a la trampilla. */
export const SALE = { de: DETRAS, entra: [[...ATAJO.puerta].reverse(), ATAJO.dentro], cruce: ['detras', 'bodega'], puerta: 'bodega' };
