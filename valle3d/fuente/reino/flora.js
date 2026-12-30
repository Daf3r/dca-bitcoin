// (653) Lo sembrado del reino: cipreses en la playa y espliego donde había magueyes. Toma el lugar de ../flora.js.
import * as T from 'three';
import { cipres } from './flora-viva.js';
import { Modelo, semilla } from './util.js';

const { sin, cos } = Math;
/** Un ciprés, donde iba una palmera. (878) El mismo de la puerta grande, hoja por hoja: el de aquí era un huso liso. */
export const palmera = (m, x, z, largo, _cae, _hacia, az, arena) => cipres(m, x, arena(x, z) - 0.2, z, largo * 1.12, az);
/** Una mata de espliego: la mata grande de la orilla del monte. */
export function maguey() {
  const m = new Modelo(), az = semilla(14);
  for (let i = 0; i < 15; i++) {
    const g = i * 2.4, c = 0.1 + (i / 15) * 0.62, h = 0.84 + az() * 0.26, X = sin(g) * sin(c), Z = cos(g) * sin(c), Y = cos(c);
    m.tubo([[X * 0.1, 0, Z * 0.1], [X * h, Y * h, Z * h]], 0.03, '#7f9f78', { n: 4, tramos: 1, tapas: false });
    for (let k = 0; k < 3; k++) m.pon(new T.OctahedronGeometry(0.115 - k * 0.022, 0), ['#8f7ad0', '#a58be0', '#7763ba'][(i + k) % 3], { x: X * (h + k * 0.15), y: Y * (h + k * 0.15), z: Z * (h + k * 0.15), sy: 1.5 });
  }
  return m.geometria(0.3); // (690) casi todo es menudo: a las flores se les deja la sombra
}
