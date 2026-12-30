// El perfil del frasco sirve tanto para pintarlo como para encuadrar el cuello y el corcho.
import { CENTRO, HONDO } from '../maqueta-corte.js';
export * from '../maqueta-corte.js';

export const CY = HONDO - 6.4 + 56, CZ = CENTRO[1];
export const molde = [
  [-123, .01, .01], [-123, 42, 101], [-122, 48, 109], [-119, 53, 114], [-113, 56, 118],
  [-106, 56, 119], [98, 56, 119], [107, 55.9, 118], [114, 54, 114], [120, 50, 106],
  [126, 44, 89], [130, 37, 68], [134, 30, 46], [138, 24, 32], [142, 21, 24],
  [145, 20, 20], [168, 20, 20], [170, 21, 21], [172, 21, 21],
];
export function puntoDelFrasco([x, y, z], a) {
  const potencia = .56 + .44 * Math.max(0, Math.min(1, (x - 105) / 40));
  const forma = t => Math.sign(t) * Math.abs(t) ** potencia;
  return [x, CY + y * forma(Math.cos(a)), CZ + z * forma(Math.sin(a))];
}

export const MARCO = [...molde, [190, 20, 20]].flatMap(q => Array.from({ length: 16 }, (_, i) => puntoDelFrasco(q, Math.PI * i / 8)));
