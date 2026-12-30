// (868) Los árboles sembrados al azar, aquí de lana: pinos de tres gorros tejidos y árboles de cuatro ovillos. Son los de ovillo.js con menos cortes, porque se repiten por cientos.
import { verdeVivo } from './hierbas-vivas.js';
import { LANA, OVILLO, PIEZAS, PUNTO } from './ovillo.js';
import { Modelo } from './util.js';

export { bolaDeHojas, copa, follaje, Hojas, pinito } from '../arboleda.js';

const palo = (m, alto) => { m.hueso = LANA; m.cil(0.12, 0.19, alto + 0.15, '#8a5f42', { y: alto / 2 - 0.1, n: 6, abierto: true }); };
/** (876) `n` menor que 9: el de la espalda del valle, que solo se ve en la maqueta y de lejos. Son trescientos y pico. */
export function pino(n = 9) {
  const m = new Modelo(), lejos = n < 9; palo(m, 1.2);
  for (let i = 0; i < 3; i++) {
    const r = 1.02 - i * 0.28, b = 0.5 + i * 0.92, tono = i % 2 ? '#5da287' : '#4a8c74';
    m.hueso = PUNTO; m.torno([[r * 0.98, 0.12], ...(lejos ? [] : [[r * 0.6, 0.76]]), [0.001, 1.4 - i * 0.04]], tono, { y: b, n: lejos ? 6 : 9 });
    m.hueso = PUNTO + 0.4; m.torno([...(lejos ? [] : [[r * 0.7, 0]]), [r * 1.08, 0.02], [r * 0.95, 0.24]], '#cdb981', { y: b, n: lejos ? 6 : 9 });
  }
  m.hueso = OVILLO; m.esfera(0.2, '#fff3d0', { y: 3.72, n: lejos ? 4 : 7, m: lejos ? 3 : 5 });
  const g = m.geometria(); if (!lejos) g.userData.deMesa = () => pino(7); // en la maqueta caben cientos y se miran de más lejos (maqueta-corte.js)
  return g;
}
export function redondo(semi) {
  const m = new Modelo(); palo(m, 1.7);
  for (const [x, y, z, r, c] of [[0, 2.16, 0, 0.84, '#f4f4ee'], [0.7, 1.8, 0.2, 0.56, '#c9d2c4'], [-0.64, 1.84, 0.26, 0.58, '#dfe6da'], [0.05, 1.78, -0.62, 0.56, '#c9d2c4']]) { m.hueso = OVILLO + ((x * 7 + z * 3 + semi) % 1 + 1) % 1 * 0.38; m.esfera(r, c, { x, y, z, n: 10, m: 7, rx: x * 3, rz: z * 2 }); }
  return m.geometria();
}
export const florido = () => redondo(1), deHojas = () => verdeVivo(PIEZAS);
