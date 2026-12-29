// (772) Un vano a plomo con el pasillo de la plaza y una rampa entre la banca y los pendones.
// Las cotas del suelo, de la luz y de la llegada son las mismas que se usan al levantar la malla.
import * as T from 'three';
import { rampaDelQuiosco } from './rampa-quiosco.js';

export const BANCA = -40.88, ALERO = 0.65, FAROL = 1.49, TARIMA = 0.16;
const X = -44.2, Z = 96.6, rampa = rampaDelQuiosco(TARIMA, 1.3), PIE = rampa.pie;
export const TRASERA = null, asienta = rampa.asienta;
// Se ata al capitel exterior. Si se ancla en el tejado el primer foco queda dentro de las tejas.
export const gancho = (lado, y = 0) => [X + lado * (2.15 * Math.cos(Math.PI / 8) + 0.15), y + 3.52 + ALERO, Z + 2.15 * Math.sin(Math.PI / 8)];
export const PUESTOS = { osezna: [X, Z, 0.1], osezno: [-43.49, 95.98, -0.1], heraldo: [-45.18, 97.09, -0.32] };
// Junto al frente, a la derecha del heraldo. Tiene espacio para bajar
// por el vano de la rampa con un solo brinco.
export const gatoDelQuiosco = (piso, en) => ({
  en: [X + .38, piso + TARIMA, Z + 1.48, en[3]],
  baja: [[X, piso, PIE + .43]],
});
export const poste = (i) => ((i + 1) * Math.PI) / 4 + (i === 1 ? -0.4 : i === 2 ? 0.4 : 0);
export const medioArco = (i) => (poste(i + 1) - poste(i)) / 2;

export function tarima(m, r) {
  // El frente del octágono coincide con la arista alta de la rampa incluso con detalle reducido.
  m.pon(new T.CylinderGeometry(r + 0.2, r + 0.25, TARIMA - 0.08, 8), '#e8cfa0', { y: (TARIMA - 0.09) / 2 });
  m.pon(new T.CylinderGeometry(r + 0.36, r + 0.36, 0.1, 8), '#fff1d6', { y: TARIMA - 0.05 });
  rampa.pon(m);
}

export function alAbrigo(piso, quien) {
  // El heraldo entra de espaldas para que el banderín gire fuera del arco.
  const heraldo = quien === 'heraldo', vano = {
    via: [[X + (heraldo ? -0.06 : 0.06), Z + 1.29], [X, rampa.borde], [X, PIE], [X + 0.12, PIE + 0.29]],
    radio: PIE - Z, mira: heraldo ? -0.53 : null,
    altura: (z) => rampa.altura(z, piso),
  };
  return { y: piso + TARIMA, sube: [X + 0.17, PIE + 0.55], vano };
}
