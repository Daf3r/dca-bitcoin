// La forma de las piscuchas del concurso. Un mapa con las suyas pone su `piscucha-forma.js`; los colores, la cola y cómo vuelan, en concurso.js.
import { mezcla } from './util.js';

/** El grano del papel, en trozos de sombreador: lo que se declara, lo del vértice y lo del color. Aquí, ninguno. */
export const GRANO = { de: '', v: '', f: '' };
/** Un rombo de papel en dos colores, con sus varitas y sus dos tirantes. La cola nace en (0, -1.35, 0). `C`: varita, un papel y el otro; `cara(color, a, b, c)`, un triángulo. */
export function rombo(m, [MAD, A, B], cara) {
  const R = 1.05, P = [[0, 1.3], [R, 0.25], [0, -1.35], [-R, 0.25]];
  for (let i = 0; i < 4; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % 4], a = [x0, y0, 0], b = [x1, y1, 0], o = [0, 0.25, 0.13], q = (p, k) => p.map((v, j) => mezcla(o[j], v, k));
    // El centro, de un color, y la orilla, del otro.
    cara(i % 2 ? A : B, o, q(a, 0.5), q(b, 0.5));
    cara(i % 2 ? B : A, q(a, 0.5), a, b);
    cara(i % 2 ? B : A, q(a, 0.5), b, q(b, 0.5));
    m.tubo([a, b], 0.018, MAD, { n: 4, tramos: 1, tapas: false });
  }
  m.tubo([[0, 1.32, 0.02], [0, 0.25, 0.14], [0, -1.36, 0.02]], 0.028, MAD, { n: 5, tramos: 6 }).tubo([[-R, 0.25, 0.02], [0, 0.25, 0.15], [R, 0.25, 0.02]], 0.028, MAD, { n: 5, tramos: 6 });
  for (const y of [0.95, -0.7]) m.tubo([[0, y, 0.06], [0, 0.2, 0.62]], 0.009, MAD, { n: 3, tramos: 1, tapas: false });
}
