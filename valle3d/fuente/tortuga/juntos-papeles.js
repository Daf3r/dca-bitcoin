// (832) El papel de Puppy en los dos ratos que solo hay en la tortuga. Los demás, en ../juntos-papeles.js.
import { acompana, brinquitos, salud, SUYO as VALLE } from '../juntos-papeles.js';
import { TOMA as V } from './gestos.js';
import { camada, LOS_DOS, marea } from './ratos-marea.js';
import { capas, entre } from './tres-lugares.js';
import { tope } from './util.js';

export { acompana, brinquitos, salud };
const { atan2, max, sin } = Math, dos = (...l) => [capas(...l), capas(...l)];
export const SUYO = {
  ...VALLE,
  /** La poza: huele el agua, el pez le salpica la nariz y se sacude. Con el cangrejo se echa para atrás, y al final le cae bien. */
  pozas(c, dura) {
    const m = marea(c, dura), { w } = m, huele = max(entre(0.8, 1.8, 4.3, 4.6, w), entre(12.8, 13.8, 15.2, 16, w)), moja = entre(5.5, 5.7, 6.2, 6.7, w), sacude = entre(6.4, 6.9, 8.2, 9, w), susto = entre(17.4, 17.8, 19.6, 20.4, w), feliz = entre(24.5, 25.3, 30, 31.2, w);
    return { cola: 0.35 + 0.65 * max(huele, feliz, sacude), baja: 0.44 * huele + 0.05 * huele * sin(w * 9) + 0.34 * m.cangrejo * (1 - susto) * (1 - feliz) + 0.12 * m.toca, cielo: 0.3 * susto + 0.24 * moja + 0.1 * feliz, duerme: 0.9 * moja, gira: 0.3 * sacude * sin(w * 9) - 0.3 * m.toca + 0.12 * m.cangrejo * sin(w * 0.9), ladea: 0.16 * m.toca + 0.05 * sin(c * 0.7), mece: 0.2 * sin(c * 0.9) + 0.7 * sacude * sin(w * 9 + 0.7) + 0.45 * feliz * sin(w * 7), prepara: 0.5 * max(entre(17.3, 17.6, 17.65, 17.9, w), entre(24.7, 25, 25.05, 25.3, w)), brinca: brinquitos(17.65, 1, w) + brinquitos(25.05, 3, w),
      manos: dos([V.asombra, 0.9 * susto], [V.panza, 0.7 * m.toca], [V.sube, 0.85 * feliz]) };
  },
  /** Las tortuguitas: las huele cuando salen, mueve la cola con cada una y les ladra adiós, quedito, desde lejos. */
  nacen(c) {
    const m = camada(c), [x, z, ry] = LOS_DOS.nacen.peluche, g = tope(atan2(-40.7 + 1.7 * m.lejos - x, 121.4 + 10.6 * m.lejos - z) - ry, -0.95, 0.95), v = max(m.baja, m.nace, m.aviso), huele = m.nace * (m.cual % 2 ? 1 : 0.3), si = m.cual % 3 === 2 ? m.nace : 0, t = m.w - [0, 7, 13.5, 20, 27.5, 35][max(0, m.cual)], n = acompana(c), k = 1 - max(v, m.espera, m.adios);
    const h = { cola: 0.4 + 0.6 * max(m.nace, m.adios), gira: 0.8 * g * v + 0.12 * huele * sin(c * 2.2), baja: (0.36 - 0.28 * m.lejos) * v + 0.1 * huele + 0.05 * huele * sin(c * 9), cielo: 0.1 * m.adios, ladea: 0.14 * m.espera, mece: 0.2 * sin(c * 0.9) + 0.45 * max(si, m.adios) * sin(c * 7), saluda: 0, prepara: si ? 0.5 * entre(0.9, 1.2, 1.25, 1.5, t) : 0, brinca: si ? brinquitos(1.25, 2, t) : 0 };
    for (const q of ['gira', 'baja', 'cielo', 'ladea', 'mece', 'cola']) h[q] = h[q] * (1 - k) + (n[q] ?? 0) * k;
    return { ...h, manos: dos([V.junta, 0.85 * m.espera], [V.sube, 0.85 * max(si, m.adios)]) };
  },
};
