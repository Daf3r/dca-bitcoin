// (661) Lo lejano del mundo remendado: donde había lomas y bosque, tierras de otros mundos cosidas entre sí (colcha.js) y un mar de nubes delante (algodon.js), y el cielo roto,
// por donde viene el otro mundo. Toma el lugar de ../lejania.js.
import * as T from 'three';
import { algodon } from './algodon.js';
import { colcha } from './colcha.js';
import { F, OJO } from './encuadre.js';
import { lejosDelLago } from './lejos-del-lago.js';
import { otroMundo, pedazosPorLlegar } from './otro-mundo.js';

/** Un banco de nubes a `d` metros, con el lomo a `alto` metros. */
function banco({ alto, d, orden, ...o }) {
  const P = [], V = [];
  for (let px = -900; px <= 2820; px += 120) { const x = ((px - 960) / F) * d; for (const y of [-40, alto + 3]) { P.push(x, y, OJO.z - d); V.push(x, y); } }
  const m = algodon({ P, V, base: alto, pie: [-40, -20, 1.1], ...o });
  m.renderOrder = orden;
  return m;
}
export function lejania() {
  const G = new T.Group();
  G.add(
    colcha(),
    banco({ alto: 27, d: 850, orden: -3, copo: 46, alza: 17, bruma: 0.24, viento: 0.5, s: 3 }),
    banco({ alto: 20, d: 640, orden: -2, copo: 34, alza: 14, bruma: 0.12, viento: 0.38, s: 7 }),
    banco({ alto: 14, d: 400, orden: -1.5, copo: 23, alza: 11, bruma: 0.05, viento: 0.3, s: 5 }),
  );
  const roto = new T.Group().add(otroMundo(), pedazosPorLlegar());
  roto.traverse((o) => { o.frustumCulled = false; });
  return G.add(roto, lejosDelLago());
}
