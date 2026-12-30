// (662) La boca del túnel del tren (tren.js), aparte para que cada mapa la haga a su modo: aquí, de sillares, con su farol.
import * as T from 'three';

const { PI } = Math;

/** (876) Por dentro: la bóveda de piedra, anillo tras anillo, cada uno más oscuro, y al fondo, nada. */
export function dentro(m, { VIA, PO, PC }) {
  const R = 1.6, H = 2.95, y0 = VIA - 0.25;
  const r = R - 0.06, aro = new T.Shape(); aro.moveTo(-R - 0.4, y0 - 0.4).lineTo(-R - 0.4, y0 + H - R).absarc(0, y0 + H - R, R + 0.4, PI, 0, true).lineTo(R + 0.4, y0 - 0.4).lineTo(r, y0 - 0.4).lineTo(r, y0 + H - R).absarc(0, y0 + H - R, r, 0, PI, false).lineTo(-r, y0 - 0.4);
  m.pegado(() => { for (let k = 0; k < 6; k++) m.placa(aro, 0.57, `#${new T.Color(k % 2 ? PC : PO).multiplyScalar(0.62 * 0.6 ** k).getHexString()}`, { z: -1.1 - k * 0.56, curva: 16 }); });
  m.caja(2 * R + 0.6, H + 0.6, 0.05, '#07060c', { y: y0 + H / 2, z: -3.92 });
}
/** Se llama ya puesta en su sitio (`donde`): +z mira hacia fuera del túnel y la vía entra por -z. `VIA`, su altura; `P`, `PO` y `PC`, los tres tonos de la piedra. */
export function boca(m, v, donde, { VIA, P, PO, PC }) {
  const R = 1.6, H = 2.95, y0 = VIA - 0.25, f = new T.Shape();
  f.moveTo(-3.0, -4).lineTo(-3.0, y0 + H + 1.15).lineTo(3.0, y0 + H + 1.15).lineTo(3.0, -4).lineTo(R, -4).lineTo(R, y0 + H - R).absarc(0, y0 + H - R, R, 0, Math.PI, false).lineTo(-R, -4).lineTo(-3.0, -4);
  m.placa(f, 3.2, P, { z: -3.0, curva: 16, bisel: 0.03 });
  m.bloque(6.7, 0.42, 3.6, PC, { y: y0 + H + 1.3, z: -1.3, r: 0.08 }).bloque(1.6, 0.8, 1.5, PC, { y: y0 + H + 1.75, z: -0.4, r: 0.1 });
  for (let k = 0; k < 15; k++) {
    const a = ((k + 0.5) / 15) * Math.PI;
    m.bloque(0.42, k === 7 ? 0.95 : 0.66, 0.2, k % 2 ? PC : PO, { x: Math.cos(a) * (R + 0.3), y: y0 + H - R + Math.sin(a) * (R + 0.3), z: 0.28, rz: a - Math.PI / 2, r: 0.05 });
  }
  for (const l of [-1, 1]) for (let k = 0; k < 9; k++) m.bloque(0.5 + (k % 2) * 0.24, 0.5, 0.16, k % 2 ? PC : PO, { x: l * 2.68, y: y0 - 1.4 + k * 0.56, z: 0.26, r: 0.05 });
  dentro(m, { VIA, PO, PC });
  m.cil(0.08, 0.08, 0.5, '#22323f', { y: y0 + H + 2.35, z: -0.4, n: 6 }).cil(0.36, 0.08, 0.26, '#22323f', { y: y0 + H + 3.15, z: -0.4, n: 6 });
  v.en(donde, () => v.cil(0.17, 0.26, 0.5, '#fff3d0', { y: y0 + H + 2.78, z: -0.4, n: 6 }));
}
/** Lo que se mueve en la boca: `[x, y, z, hacia dónde mira]`, su centro. Aquí, nada. */
export const luzDeBoca = (_en) => null;
/** (876) Si el suelo se abre detrás de la boca (horada.js). */
export const HUECA = true;
