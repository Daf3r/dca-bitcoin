// Las piezas sueltas de las paradas y de la orilla, para sus láminas.
import * as T from 'three';
import { suelta, tortuguita } from './mar.js';
import { mate } from './materiales.js';
import { PLAYA, farolDeOrilla } from './orilla-plantas.js';
import { PIEL, tortuga } from './paradas-tortuga.js';
import { cepilloM, coralDePiedra, valvaCubo } from './paradas-a.js';
import { raya } from './paradas-b.js';
import { banderinM, boyaM, CA, carritoM, valvon } from './paradas-hitos.js';
import { semilla } from './util.js';
const planta = (k, s = 1, n = 5) => () => suelta((m) => PLAYA[k](m, 0, 0, 0, s, semilla(n), undefined, null), { side: T.DoubleSide });
export const PIEZAS = {
  Mangle: planta('mangle'), 'Uva de playa': planta('uvaDePlaya'), 'Riñonina': planta('rinonina'), Raicillas: planta('raicillas', 1.6), 'Piedra de coral': planta('coral', 0.6), Concha: planta('concha', 1.4, 3), Palito: planta('palito', 1.4), 'Farol de boya': () => suelta((m) => farolDeOrilla(m, m, -0.01, 0, 0)),
  'Tortuga joven': () => suelta((m) => m.en({ s: 1.6 }, () => tortuga(m, PIEL.joven, { filas: 22, cols: 60 }))), 'Golfina ya pulida': () => suelta((m) => m.en({ s: 2.4 }, () => tortuga(m, PIEL.golfina, { filas: 26, cols: 72, cierra: true }))), Tortuguita: () => suelta((m) => m.en({ s: 0.62 }, () => tortuguita(m))),
  'Raya gavilán': () => { const R = raya(mate({ side: T.DoubleSide })); R.mueve(0.9, 0.5); return R.G; }, 'Cuerno de coral': () => suelta((m) => coralDePiedra(m, semilla(4))), 'Cubeta de almeja': () => suelta((m) => valvaCubo(m)),
  Cepillo: () => suelta((m) => m.en({ y: 0.02 }, () => cepilloM(m))), 'Almeja y perla': () => suelta((m) => m.en({ y: 1.12 }, () => { valvon(m, 2.75, CA, false); m.en({ rx: -1.0 }, () => valvon(m, 2.75, CA, true)); m.pon(new T.SphereGeometry(0.66, 30, 20), '#fdf3f6', { y: 0.16, z: 1.42 }); })), Carrito: () => suelta((m) => { m.en({ y: 0.86 }, () => carritoM(m)); m.pon(new T.SphereGeometry(0.66, 30, 20), '#fdf3f6', { y: 1.08 }); }), 'Boya con banderín': () => suelta((m) => { boyaM(m); m.en({ y: 0.2 }, () => banderinM(m)); }),
};
