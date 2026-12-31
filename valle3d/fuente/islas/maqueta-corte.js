// El perfil del frasco sirve tanto para pintarlo como para encuadrar el cuello y el corcho.
import { CENTRO, HONDO } from '../maqueta-corte.js';
export * from '../maqueta-corte.js';

export const CY = HONDO - 6.4 + 56, CZ = CENTRO[1];
/** (904) [x, alto, fondo]: el asiento, la panza, los hombros y el cuello, que es corto para que el frasco quepa entero en la pantalla. */
const molde = [
  [-123, .01, .01], [-123, 40, 96], [-122, 48, 109], [-118.5, 53, 115], [-112, 55.6, 118.4],
  [-100, 56, 119], [-50, 56, 119], [30, 56, 119], [94, 56, 119], [104, 55.4, 117.6], [112, 52.4, 110], [118.5, 46, 95], [123.5, 37.6, 74],
  [127.5, 29.6, 52], [131, 23.6, 34], [134.5, 20.6, 24], [138, 20, 20.4], [142, 20, 20], [152, 20, 20],
];
/** El punto del frasco en `u`, de 0 en el asiento a 1 en la boca: el perfil va por una curva que pasa por el molde, sin esquinas. `a`: la vuelta. */
export function puntoDelFrasco(u, a) {
  const n = molde.length - 1, q = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(q), t = q - i, de = j => molde[Math.min(n, Math.max(0, j))];
  const [x, y, z] = [0, 1, 2].map(k => {
    const [p0, p1, p2, p3] = [de(i - 1)[k], de(i)[k], de(i + 1)[k], de(i + 2)[k]];
    // Cada tramo sube o baja sin pasarse: la pendiente nunca es más de tres veces la suya.
    const m = (a1, b1) => (a1 * b1 <= 0 ? 0 : Math.sign(a1) * Math.min(Math.abs(a1 + b1) / 2, 3 * Math.abs(a1), 3 * Math.abs(b1))), m1 = m(p1 - p0, p2 - p1), m2 = m(p2 - p1, p3 - p2);
    return p1 + t * (m1 + t * (3 * (p2 - p1) - 2 * m1 - m2 + t * (m1 + m2 - 2 * (p2 - p1))));
  });
  const cuello = Math.max(0, Math.min(1, (x - 100) / 34)), potencia = .56 + .44 * cuello * cuello * (3 - 2 * cuello);
  const forma = c => Math.sign(c) * Math.abs(c) ** potencia;
  return [x, CY + y * forma(Math.cos(a)), CZ + z * forma(Math.sin(a))];
}

/** Lo que tiene que caber al llegar: el frasco, la boca y su corcho. */
export const MARCO = [...[.1, .3, .5, .6, .8, 1].flatMap(u => Array.from({ length: 12 }, (_, i) => puntoDelFrasco(u, Math.PI * i / 6))), ...[0, 1, 2, 3].map(i => [171, CY + 20 * Math.cos(Math.PI * i / 2), CZ + 20 * Math.sin(Math.PI * i / 2)])];
