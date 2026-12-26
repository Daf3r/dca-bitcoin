// (653) Lo sembrado del reino: cipreses en la playa y espliego donde había magueyes. Toma el lugar de ../flora.js.
import * as T from 'three';
import { Modelo, semilla } from './util.js';

const { sin, cos, floor, atan2 } = Math, VERDE = ['#2a604a', '#2f6b52', '#37795a', '#418763'];
/** Un ciprés, donde iba una palmera: un huso oscuro, un poco torcido, con el verde a vetas. */
export function palmera(m, x, z, largo, _cae, _hacia, az, arena) {
  const y = arena(x, z) - 0.2, ry = az() * 6, alto = largo * 1.05;
  const perfil = [[0.18, 0], [0.22, 0.9], [0.8, 1.05], [1.16, 0.2 * alto], [1.12, 0.42 * alto], [0.84, 0.66 * alto], [0.44, 0.88 * alto], [0.1, 1.06 * alto], [0, 1.08 * alto]];
  m.en({ x, y, z, ry, rz: (az() - 0.5) * 0.05 }, () => {
    m.torno(perfil, (px, py, pz) => (py < 1 ? '#6b4a33' : VERDE[floor((sin(atan2(pz, px) * 5 + py * 0.7) * 0.5 + 0.5) * 3.99)]), { n: 11 });
    for (let i = 0; i < 7; i++) { const a = i * 2.4, t = 0.16 + i * 0.1; m.pon(new T.ConeGeometry(0.42, alto * 0.24, 5), VERDE[i % 4], { x: cos(a) * 0.82 * (1.2 - t), y: alto * t + 0.9, z: sin(a) * 0.82 * (1.2 - t) }); }
  });
}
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
