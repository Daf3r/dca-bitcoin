// (830) Hasta dónde subió el mar anoche: dos líneas de sargazo que dan vueltas por la arena de enfrente, con conchas, vidrios de mar, algún madero y una estrella. La arena que queda del lado del agua va mojada (mundo.js: SUELO).
// Todo es bajito, de menos de un palmo: por aquí se camina, se juega y brota el letrero de la tele.
import * as T from 'three';
import { conchaTirada } from './costa.js';
import { manta, MAR, tronco } from './piezas-mar.js';
import { TRONCO } from './pozas.js';
import { lejosDelCamino } from './terreno.js';
import { estrella } from './tortuga.js';
import { semilla } from './util.js';

const { cos, PI, sin } = Math, ARO = PI * 2;
/** Por dónde va cada línea: la de anoche y, más arriba, la de la luna llena. En el sombreador, la misma cuenta (`MAREA`). */
const LINEAS = [(x) => 118.6 + 1.7 * sin(x * 0.11 + 1) + 0.8 * sin(x * 0.29 + 2), (x) => 113.6 + 1.1 * sin(x * 0.13 + 3.4) + 0.5 * sin(x * 0.37)];
export const MAREA = '118.6 + 1.7*sin(P.x*.11 + 1.) + .8*sin(P.x*.29 + 2.)';
const ALGA = ['#5b4a22', '#7a6428', '#46401f', '#8a5a2c'], VIDRIO = ['#7fd6cf', '#a8e0b0', '#8fc4ea'];

/** Un manojo de sargazo seco: tiras onduladas que se cruzan, con sus bolitas. Unos 50 triángulos. */
function sargazo(m, az, s) {
  for (let i = 0; i < 5; i++) {
    const a = az() * PI, L = (0.5 + az() * 0.5) * s, w = 0.065 + az() * 0.05, f = az() * 6, c = cos(a), d = sin(a) * 0.45, x0 = (az() - 0.5) * s, z0 = (az() - 0.5) * 0.3 * s;
    m.pon(...manta(1, 4, (k, j) => { const u = 1 - (j / 4) * 2, r = 0.12 * sin(u * 5 + f), q = (k * 2 - 1) * w; return [x0 + c * u * L - d * (r + q), 0.02 + 0.07 * (1 - u * u) * (1 + 0.6 * sin(u * 7 + f)), z0 + d * u * L + c * (r + q), ALGA[(i + k) % 4]]; }, true));
  }
  for (let i = 0; i < 2; i++) m.pon(new T.OctahedronGeometry(0.05, 0), ALGA[1], { x: (az() - 0.5) * s, y: 0.07, z: (az() - 0.5) * 0.3 * s });
}
/** `suelo(x, z)`, lo alto de la arena; `m`, un modelo que ya sabe qué le toca (vida-playa.js). */
export function lineaDeMarea(m, suelo) {
  const az = semilla(818), concha = conchaTirada(), en = (x, z, o, f) => { const y = suelo(x, z); if (y > 0.24 && y < 1.4 && lejosDelCamino(x, z) > 2 && !(Math.abs(x - TRONCO.x) < 6.4 && Math.abs(z - TRONCO.z - 0.7) < 1.9)) m.en({ x, z, ...o, y: y + (o.y ?? 0) }, f); };
  LINEAS.forEach((por, k) => {
    for (let x = k ? -7 : -78; x < 72; x += k ? 1.5 + az() * 1.6 : 0.8 + az() * 0.75) {
      // La de arriba está más rota: a trechos ya se la llevó el viento.
      if (sin(x * (k ? 0.31 : 0.17) + k * 2) > (k ? 0.2 : 0.86)) continue;
      const z = por(x) + (az() - 0.5) * 0.7, s = (k ? 0.55 : 0.8) + az() * 0.55; en(x, z, { ry: (az() - 0.5) * 0.9 }, () => sargazo(m, az, s));
      if (az() < 0.36) en(x + 0.6, z + (az() - 0.3) * 1.3, { y: 0.03, ry: az() * ARO, s: 1 + az() * 0.9 }, () => m.pon(concha, [MAR.rosa, MAR.cal, '#f2b48c', '#d9b8e6'][Math.floor(az() * 4)]));
      if (az() < 0.2) en(x - 0.4, z + 0.5 + az(), {}, () => m.pon(new T.IcosahedronGeometry(0.1 + az() * 0.07, 0), VIDRIO[Math.floor(az() * 3)], { y: 0.05, sy: 0.55, ry: az() * 6 }));
    }
  });
  // Los maderos que trajo, y dos estrellas.
  for (const [x, dz, ry, L, r, sem] of [[27.6, -0.7, 0.18, 2.4, 0.24, 3], [-19.4, 0.5, -0.25, 1.9, 0.2, 7], [57.4, -0.4, 0.3, 2.1, 0.22, 5], [-62.4, 0.2, 0.12, 1.7, 0.18, 9], [16.8, 0.9, -0.5, 1, 0.11, 6]]) en(x, LINEAS[0](x) + dz, { y: r * 0.5, ry }, () => tronco(m, [[-L, 0.02, 0], [-L * 0.3, r * 0.4, 0.12], [L * 0.4, r * 0.25, -0.08], [L, r, 0.1]], r, { n: 7, nudos: 2, sem, c: ['#8f7a63', '#c9b394'] }));
  for (const [x, dz, s, c] of [[7.6, 1.2, 0.34, '#ff8a4c'], [33.4, 1.4, 0.3, '#e8607a']]) en(x, LINEAS[0](x) + dz, { y: 0.02, ry: x, s }, () => estrella(m, c));
}
