// Las piezas sueltas de los gráficos: la cabina que cuelga de «Sats por dólar» y los vagones de «Pulso de la red». Solo para fotos
// (`retratos.mjs`); no entra en la app.
import * as T from 'three';
import { mate } from './materiales.js';
import { cabina } from './teleferico.js';
import { Modelo } from './util.js';

const FIERRO = '#2b3f4c', CREMA = '#fff4de', GIRO = -0.27;
/** La cabina con dos ositos asomados. Cuelga de un rodillo redondo: así agarra el cable con cualquier pendiente. */
export function cabinaDeCable() {
  const G = new T.Group(), g = cabina('#dd4a34', '#9d2f24', [
    [-0.53, 0.12, 2.02, 0.2, ['#d9382f', CREMA]], [0.6, 0.2, 1.84, 0.3, ['#2f8f5b', CREMA]],
  ]);
  // El carro de dos ruedas del valle va derecho por el cable: aquí se corta y en su lugar va el rodillo.
  const corte = [new T.Plane(new T.Vector3(0, -1, 0), 0)];
  G.userData.corta = (y) => { corte[0].constant = y; };
  g.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.clippingPlanes = corte; } });
  g.rotation.y = GIRO;
  const m = new Modelo(), Y = -0.62;
  m.tubo([[0, Y, 0], [0, -1.06, 0], [0, -1.62, 0]], 0.1, FIERRO, { n: 12, tramos: 4 }).cil(0.32, 0.32, 0.2, FIERRO, { y: Y, rx: Math.PI / 2, n: 36 }).cil(0.25, 0.25, 0.26, '#f0b94e', { y: Y, rx: Math.PI / 2, n: 36 }).cil(0.1, 0.1, 0.34, CREMA, { y: Y, rx: Math.PI / 2, n: 24 });
  // De noche, su farolito alumbra las caras.
  const luz = new T.PointLight('#ffc46a', 0, 0, 1.2);
  luz.position.set(0.2, -1.95, 2.1);
  G.userData.luz = luz;
  G.add(g, new T.Mesh(m.geometria(), mate()), luz);
  return { obj: G, corte: -1.3, y: Y };
}
