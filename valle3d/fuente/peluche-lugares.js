// (731) Los sitios del cachorrito en este mapa: por dónde sale del pueblo con la charola, por dónde llega a la nieve de los tres hermanos y dónde se sienta cada quien a cenar. En otro mapa, `<mundo>/peluche-lugares.js`.
import { ATAJO, DETRAS, NIDO, PUESTOS } from './tres-lugares.js';

const [TX, , TZ] = PUESTOS.trampilla, [AX, , AZ] = PUESTOS.almohada;
/** Cuánto mide junto a los tres y entre los vecinos. */
export const MIDE = { arriba: 4, abajo: 2.05 };
export const CENA = {
  /** Se arriman para hacerle lugar: [x, z, hacia dónde mira]. */
  sitio: { guia: [21.05, 12.9, 0.1], camisita: [17.75, 14.8, 0.2], chiquitin: [23.95, 14.7, 0.05] },
  /** Él, en la almohada y la cobija doblada del chiquitín: [x, y, z, hacia dónde mira]. */
  puff: [AX + 0.2, NIDO + 1.02, AZ - 0.1, -0.12],
  /** Las escaleras de la trampilla, de abajo hacia arriba: [x, y, z]. De subida mira hacia el frente; de bajada, hacia adentro. */
  sube: [[TX + 0.6, NIDO - 5.4, TZ - 1], [TX + 0.6, NIDO - 1.3, TZ - 0.4], [TX + 0.6, NIDO, TZ + 1.4]],
  baja: [[TX + 0.5, NIDO - 5.4, TZ + 0.5], [TX + 0.5, NIDO - 1.3, TZ + 0.8], [TX + 0.6, NIDO, TZ + 1.5]],
  /** Por dónde pasan los tazones: del cachorrito al chiquitín, de él al guía y del guía al de la camisita. */
  pasan: { chiquitin: [25.35, 44.4, 15.35], guia: [22.5, 43.9, 15.35], camisita: [19.6, 43.95, 15.25] },
};
/** (732) La cocina en la plaza: su carrito, dónde se para él, encima de su cajón, y cuánto se corre para atender por la derecha; dónde come cada quien, [x, z, hacia dónde mira]; dónde se acercan a que les llenen el tazón, [x, z, de qué lado, a qué altura pasa: el del osezno, por encima de la olla];
 * y los que esa tarde ya andaban por ahí. */
export const COCINA = {
  carro: [-31, 103.6], piso: 0.4, chef: [-31.28, 1.12, 102.47], corre: 0.5,
  comen: { osezno: [-34.3, 104.5, 0.55], osezna: [-27.9, 104.8, -0.5], abuela: [-23.8, 103.2, -0.5] },
  piden: { osezno: [-33.1, 102.75, -1, 2.04], osezna: [-28.95, 102.75, 1, 1.7], abuela: [-28.65, 102.65, 1, 1.76] },
  quedan: { cartero: [-37, 103.1, 0.75], maestra: [-38.8, 105, 0.85], musico: [-42.4, 102.4, 0.55] },
  /** El de los globos sigue con lo suyo, corrido a un lado: ahí ni lo tapa la abuela ni le estorba. */
  globero: [-20.8, 104, -0.7],
};
/** (733) Donde juega: la vuelta de los oseznos (vida.js), [x, z, a lo ancho, a lo hondo]; la orilla donde se sienta, [x, a qué altura, z, hacia dónde mira]; desde dónde brinca, y en cuál de sus carreras se para ahí enfrente. */
export const JUEGA = { fuente: [-45.7, 104.2, 4.7, 4.1], orilla: [-43.26, 1.37, 104.8, 1], pie: [-42.29, 105.05], toca: 1 };
/** De detrás de las casas a la puerta de la bodega, que da a la trampilla. */
export const SALE = { de: DETRAS, entra: [[...ATAJO.puerta].reverse(), ATAJO.dentro], cruce: ['detras', 'bodega'], puerta: 'bodega' };
