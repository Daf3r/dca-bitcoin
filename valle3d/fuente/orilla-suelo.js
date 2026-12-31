// (834) De qué es el suelo de la orilla y qué crece en ella, que cambia de un mapa a otro. Este es el prado del valle de siempre. Lo demás de la orilla (dónde va cada lugar, el sendero, la cámara) es de
// todos y está en orilla.js.
import * as T from 'three';
import { P } from './plantas.js';
import { paso } from './util.js';

const tonos = (...l) => l.map((c) => new T.Color(c));

/**
 * Las regiones. `V`: el prado; `tierra`: los ramales; `alto`: cuánto sube la orilla; `siembra`: lo que crece,
 * [planta, cuántas, desde y hasta qué z, tamaño menor y mayor, sitio, tonos].
 */
export const REG = {
  lago: {
    alto: 0, V: tonos('#6f9f5c', '#8fb467', '#b7c67c', '#578a5c'), tierra: tonos('#e0b577', '#c08f55'), roca: tonos('#a8a698', '#7d8088'),
    siembra: [['pino', 3, -5.4, -1.5, 0.9, 1.4, 'borde'], ['arbol', 3, -4.5, 5, 0.72, 0.95, 'borde'], ['junco', 9, -7, -5.6, 0.7, 1.1, 'agua'], ['mata', 12, -5, 24, 0.6, 1.1], ['hierba', 90, -5.6, 26, 0.8, 1.4],
      ['flor', 14, -4.5, 24, 0.9, 1.5, '', '#ff7f6a'], ['flor', 14, -4.5, 24, 0.9, 1.5, '', '#fff4de'], ['flor', 12, -4.5, 24, 0.9, 1.5, '', '#ffd05e'], ['flor', 12, -4.5, 24, 0.9, 1.5, '', '#c79bea'], ['piedra', 12, -7, 22, 0.16, 0.42]],
  },
};
/** El corte del suelo, del lago a la cámara: [z, alto]. */
export const LOMO = [[-14, -2.6], [-10, -1.5], [-7.4, -0.32], [-6.2, 0.18], [-3.5, 0.55], [0, 0.66], [4, 0.46], [7, 0.12], [8.6, 0.02], [10.5, 0.1], [16, 0.5], [34, 0.9]];
const ARENA = new T.Color('#e9cf95');
/** El color del fondo, bajo el agua. */
export const FONDO = new T.Color('#3f8f8c');
/** La arena junto al agua. `n` y `g`: manchas grandes y chicas, de 0 a 1. */
export const playa = (c, _x, z, y, { g }) => c.lerp(ARENA, paso(0.34, 0.06, y + (g - 0.5) * 0.18) * paso(-3.4, -5, z));
/** Cuánta espuma hay donde el agua toca tierra: `vH`, lo hondo; `q` y `r`, manchas que se mueven. */
export const ESPUMA = 'smoothstep(.20, .08, vH + (q - .5)*.10)*.75';
/** Hasta qué hondo crece esa planta en el agua, y a qué alto se queda la que va en lo más hondo. */
export const honda = (_cual) => -0.62, FLOTA = -9;
/** Lo que se arma con la obra y no con las hojas. */
export const deObra = (cual) => cual === 'piedra';
/** Lo que se le pone a la orilla del sendero, de trecho en trecho. */
export const alBorde = (m, x, y, z, az) => P.piedra(m, x, y - 0.02, z, 0.13 + az() * 0.1, az, ['#d6d0bd', '#b9b7a8']);
