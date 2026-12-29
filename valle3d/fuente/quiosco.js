// Medidas de la plaza junto al quiosco. El reino comparte su arquitectura con el valle
// y tiene su propia entrada, más ancha para que pase el heraldo con el banderín.
export const BANCA = -41.6, ALERO = 0, FAROL = 0, TARIMA = 0.88;
export const gancho = (lado, y = 0) => [-44.2 + 2 * lado, y + 4.1, 97.2];
export const PUESTOS = { osezna: [-43.35, 97.45, 0.3], osezno: [-43.35, 97.45, 0.3] };
// Se asoma por el vano oblicuo antes de salvar el respaldo de la banca.
export const gatoDelQuiosco = (piso, [x, , z, ry]) => ({
  en: [x, piso + TARIMA, z, ry],
  baja: [[-43.45, piso + TARIMA, 97.22], [-41.8, piso, 100.12]],
  saltos: [.1, .88],
});
export const asienta = null;
export const alAbrigo = (piso) => ({ y: piso + TARIMA });
export const poste = (i) => (i / 8) * 6.283;
export const medioArco = () => Math.PI / 8;

export function tarima(m, r) {
  m.cil(r + 0.25, r + 0.2, 0.75, '#e8cfa0', { y: 0.37, n: 8 }).cil(r + 0.36, r + 0.36, 0.16, '#fff1d6', { y: 0.8, n: 8 });
  m.cil(0.62, 0.62, 0.5, '#e8cfa0', { y: 0.2, z: r + 0.2, n: 4, ry: 0.785 });
}
