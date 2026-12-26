// (661) La ropa del mundo remendado, y con qué sube «Tú». Toma el lugar de ../ropa-mundo.js.
import * as T from 'three';

/**
 * (667) «Tú» en la orilla, donde a veces suelta la aguja para hacer algo (detenido.js). `suelta`: la aguja va en el hueso de la falda, que con pantalón no se usa, y así puede guardarla. `echado`:
 * además, el gorro va en su propio hueso, para que al recostarse se le resbale (alfiletero.js).
 */
export const vistenMundo = ({ ATUENDO, CABEZA, FALDA, SUELTO, VESTIR }) => {
  const viste = (m, a) => { VESTIR.tu(m, false, { ...a, vara: false }); m.hueso = FALDA; vara(m); };
  return Object.fromEntries(Object.entries(ATUENDO).flatMap(([t, a]) => [
    [`caminante-${t}-suelta`, (m) => viste(m, a)],
    [`caminante-${t}-echado`, (m) => viste(m, { ...a, gorro: (q) => {
      let h = q.hueso;
      Object.defineProperty(q, 'hueso', { configurable: true, get: () => h, set: (v) => { h = v === CABEZA ? SUELTO : v; } });
      a.gorro(q);
      Object.defineProperty(q, 'hueso', { configurable: true, enumerable: true, writable: true, value: h });
    } })],
  ]));
};
/** Aquí la vara es la aguja con que se cose el camino: de acero, con la punta en el suelo, y por su ojo pasa el hilo. */
export const vara = (m) => {
  const HILO = ['#1fa866', '#63f0ae'], ACERO = '#c3d0d2';
  m.tubo([[21.5, -0.6, 14.5], [28, 31, 18.5], [34.1, 61, 22.2]], (t) => 0.35 + 1.75 * Math.min(1, t * 1.7) ** 0.8, ACERO, { n: 10, tramos: 14 });
  // El ojo: un óvalo alargado, en la misma línea que la vara.
  m.en({ x: 35, y: 65.6, z: 22.8, rz: -0.2, rx: 0.12 }, () => m.pon(new T.TorusGeometry(3, 1.35, 8, 26).scale(1, 1.75, 1), ACERO));
  // El hilo entra por el ojo, le da dos vueltas a la vara y cuelga.
  m.tubo([[36.8, 57.4, 26.4], [35.4, 63, 25.4], [35, 66.4, 22.8], [35.2, 64, 19.6], [36.6, 57, 20], [35.6, 53, 23.6], [31.4, 51.4, 23.2], [31, 50, 19.4], [34.4, 48.6, 19.4], [35, 46.8, 23.2], [36.6, 42.6, 25], [36.4, 37, 25.6], [37.6, 32.6, 25.4]], 1.05, HILO, { n: 7, tramos: 60 });
};
