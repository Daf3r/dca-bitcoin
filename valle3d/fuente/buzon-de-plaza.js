// (784) El buzón de quita y pon del cartero. El borde de latón deja ver
// la ranura desde la portada. La banderita contesta al timbre de atrás.
import { arma } from './enseres.js';
import { Modelo } from './util.js';

export function buzonDePlaza() {
  const m = new Modelo(),
    b = new Modelo();
  const cobre = '#a74d31',
    oro = '#ffc34b',
    letra = '#fff2cb',
    fondo = '#18444a';
  // El fuste corto deja libre la mejilla del que llama desde la portada.
  // El timbre conserva la altura de la mano aunque baje la caja.
  m.cil(0.36, 0.48, 0.16, fondo, { y: 0.08, n: 16 })
    .cil(0.25, 0.33, 0.12, oro, { y: 0.21, n: 16 })
    .cil(0.16, 0.2, 0.42, '#297570', { y: 0.45, n: 12 })
    .cil(0.34, 0.21, 0.12, oro, { y: 0.61, n: 16 });
  m.bloque(1, 1.02, 0.75, '#cf4933', { y: 1.13, r: 0.12 })
    .bloque(1.07, 0.12, 0.8, cobre, { y: 0.71, r: 0.05 })
    .bloque(1.08, 0.16, 0.84, '#fc7544', { y: 1.6, r: 0.07 })
    .bloque(0.78, 0.22, 0.06, oro, { y: 1.37, z: 0.37, r: 0.03 })
    .caja(0.68, 0.085, 0.03, fondo, { y: 1.37, z: 0.4 })
    .caja(0.49, 0.31, 0.04, letra, { y: 1.01, z: 0.38 });
  for (const l of [-1, 1]) m.caja(0.29, 0.036, 0.025, cobre, { x: 0.116 * l, y: 1.08, z: 0.402, rz: 0.59 * l });
  m.cil(0.064, 0.064, 0.042, '#ea5734', { y: 0.99, z: 0.419, rx: Math.PI / 2, n: 12 });
  // Pulsador de latón, al alcance de la mano sin que roce la tapa al bajar.
  m.cil(0.07, 0.09, 0.51, fondo, { x: -0.15, y: 1.905, z: -0.3, n: 10 })
    .cil(0.07, 0.07, 0.3, cobre, { x: -0.15, y: 2.13, z: -0.42, rx: Math.PI / 2, n: 10 })
    .esfera(0.15, oro, { x: -0.15, y: 2.13, z: -0.53, n: 14 });
  // Gira alrededor de un remache, por el costado exterior de la caja.
  m.cil(0.11, 0.11, 0.18, oro, { x: 0.52, y: 1.26, rz: Math.PI / 2, n: 12 });
  b.caja(0.055, 0.91, 0.073, fondo, { y: 0.45 }).bloque(0.27, 0.24, 0.053, oro, { x: 0.12, y: 0.8, r: 0.022 });
  const grupo = arma(m),
    bandera = arma(b);
  grupo.name = 'Buzón del reparto';
  grupo.add(bandera);
  bandera.position.set(0.566, 1.26, 0);
  return { grupo, bandera };
}
