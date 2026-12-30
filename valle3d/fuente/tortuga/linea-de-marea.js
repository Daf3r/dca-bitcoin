// (830) Hasta dónde subió el mar anoche: dos líneas de sargazo que dan vueltas por la arena de enfrente, con conchas, vidrios de mar, algún madero y una estrella. La arena que queda del lado del agua va mojada (mundo.js: SUELO).
// Todo es bajito, de menos de un palmo: por aquí se camina, se juega y brota el letrero de la tele.
import * as T from 'three';
import { conchaTirada, DONDE_SUBEN } from './costa.js';
import { manta, MAR, tronco } from './piezas-mar.js';
import { NIDO } from './pozas.js';
import { lejosDelCamino } from './terreno.js';
import { estrella } from './tortuga.js';
import { semilla } from './util.js';

const { cos, max, PI, sin } = Math, ARO = PI * 2;
/** Por dónde va cada línea: la de anoche y, más arriba, la de la luna llena. En el sombreador, la misma cuenta (`MAREA`). */
const LINEAS = [(x) => 118.6 + 1.7 * sin(x * 0.11 + 1) + 0.8 * sin(x * 0.29 + 2), (x) => 113.6 + 1.1 * sin(x * 0.13 + 3.4) + 0.5 * sin(x * 0.37)];
export const MAREA = '118.6 + 1.7*sin(P.x*.11 + 1.) + .8*sin(P.x*.29 + 2.)';
const ALGA = [['#8a7a2c', '#c4ab4c'], ['#5f6b2a', '#97a046'], ['#9a6a2a', '#d39a48'], ['#6d5a26', '#a98d3e']], VIDRIO = ['#7fd6cf', '#a8e0b0', '#8fc4ea'];

/** Un montoncito de sargazo: cintas anchas de orilla rizada, echadas unas sobre otras y más altas al centro, con sus bolitas de aire. Cada una, clara por el lomo. Unos 120 triángulos. */
function sargazo(m, az, s) {
  const N = 7;
  for (let i = 0; i < N; i++) {
    const [hondo, lomo] = ALGA[Math.floor(az() * 4)], a = (i / N) * PI * 2 + az() * 0.9, L = (0.45 + az() * 0.4) * s, w = (0.11 + az() * 0.07) * s, f = az() * 6, c = cos(a), d = sin(a), dobla = (az() - 0.5) * 1.1, h = 0.1 + 0.05 * (i % 3);
    m.pon(...manta(4, 2, (j, k) => {
      const u = j / 4, q = (k - 1) * w * (sin(PI * (0.14 + 0.8 * u)) ** 0.7) * (1 + 0.18 * (j % 2 ? 1 : -1)), g = dobla * u * u, r = 0.06 * s + L * u;
      return [c * r - d * (q + g * L), max(0.015, h * (1 - u) ** 1.2 + 0.045 * sin(u * 8 + f) + (k === 1 ? 0.035 : 0)), (d * r + c * (q + g * L)) * 0.62, k === 1 ? lomo : hondo];
    }, true));
  }
  for (let i = 0; i < 4; i++) { const a = az() * PI * 2, r = (0.1 + az() * 0.36) * s; m.pon(new T.OctahedronGeometry(0.062 + az() * 0.02), '#d8b858', { x: cos(a) * r, y: 0.1, z: sin(a) * r * 0.6 }); }
}
/** `suelo(x, z)`, lo alto de la arena; `m`, un modelo que ya sabe qué le toca (vida-playa.js). */
export function lineaDeMarea(m, suelo) {
  const az = semilla(818), concha = conchaTirada(), en = (x, z, o, f) => { const y = suelo(x, z); if (DONDE_SUBEN.some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) return; if (y > 0.24 && y < 1.4 && lejosDelCamino(x, z) > 2 && !(Math.abs(x - NIDO[0]) < 3.4 && Math.abs(z - NIDO[1]) < 2.4)) m.en({ x, z, ...o, y: y + (o.y ?? 0) }, f); };
  LINEAS.forEach((por, k) => {
    for (let x = k ? -7 : -78; x < 72; x += k ? 1.7 + az() * 1.8 : 0.95 + az() * 1.0) {
      // Va en montoncitos con huecos entre uno y otro; la de arriba está más rota: a trechos ya se la llevó el viento.
      if (sin(x * (k ? 0.31 : 0.47) + k * 2) + 0.5 * sin(x * 0.21 + 1) > (k ? 0.2 : 0.42)) continue;
      const z = por(x) + (az() - 0.5) * 0.7, s = (k ? 0.6 : 0.85) + az() * 0.7; en(x, z, { ry: (az() - 0.5) * 0.9 }, () => sargazo(m, az, s));
      if (az() < 0.36) en(x + 0.6, z + (az() - 0.3) * 1.3, { y: 0.03, ry: az() * ARO, s: 1 + az() * 0.9 }, () => m.pon(concha, [MAR.rosa, MAR.cal, '#f2b48c', '#d9b8e6'][Math.floor(az() * 4)]));
      if (az() < 0.2) en(x - 0.4, z + 0.5 + az(), {}, () => m.pon(new T.IcosahedronGeometry(0.1 + az() * 0.07, 0), VIDRIO[Math.floor(az() * 3)], { y: 0.05, sy: 0.55, ry: az() * 6 }));
    }
  });
  // Los maderos que trajo, y dos estrellas.
  for (const [x, dz, ry, L, r, sem] of [[27.6, -0.7, 0.18, 2.4, 0.24, 3], [-19.4, 0.5, -0.25, 1.9, 0.2, 7], [57.4, -0.4, 0.3, 2.1, 0.22, 5], [-62.4, 0.2, 0.12, 1.7, 0.18, 9]]) en(x, LINEAS[0](x) + dz, { y: r * 0.5, ry }, () => tronco(m, [[-L, 0.02, 0], [-L * 0.3, r * 0.4, 0.12], [L * 0.4, r * 0.25, -0.08], [L, r, 0.1]], r, { n: 7, nudos: 2, sem, c: ['#8f7a63', '#c9b394'] }));
  for (const [x, dz, s, c] of [[7.6, 1.2, 0.34, '#ff8a4c'], [33.4, 1.4, 0.3, '#e8607a']]) en(x, LINEAS[0](x) + dz, { y: 0.02, ry: x, s }, () => estrella(m, c));
}
