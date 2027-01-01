// (819) El telar de la playa: cañas amarradas con soga y, en vez de manta, un petate de palma teñida, de la espuma a lo hondo. La naveta es un hueso de jibia y el peine, de concha. Al lado, una almeja con los ovillos de palma.
import * as T from 'three';

const CANA = '#d9bd7a', NUDO = '#b08f4c', SOGA = '#efe0bb', CORAL = '#f0806a';
export const SUYO = {
  telas: ['#f1e6c6', '#a6e0d4', '#49bdb6', '#1f8593', '#15506b'],
  filo: '#f6ecd0', urdimbre: '#efe2bd', de: 'paja', trenza: true, flecos: ['#f1e6c6', '#f0806a'],
  naveta: ['#fbf4e4', '#f0806a'], peine: ['#d9bd7a', '#fbe7dc'],
  /** @param {import('../util.js').Modelo} m @param {{ W: number, alto: number, viga: number, pecho: number[], pie: number }} q */
  marco(m, { W, alto, viga, pecho, pie }) {
    /** Una caña, con sus nudos. */
    const cana = (/** @type {number} */ r, /** @type {number} */ l, /** @type {any} */ o) => m.en(o, () => { m.cil(r, r * 1.05, l, CANA, { n: 12, de: 'palo' }); for (let y = -l / 2 + 0.2; y < l / 2 - 0.1; y += 0.42) m.cil(r * 1.16, r * 1.16, 0.03, NUDO, { y, n: 12, de: 'palo' }); });
    const amarra = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => { for (let k = 0; k < 4; k++) m.cil(0.088, 0.088, 0.026, SOGA, { x, y: y + (k - 1.5) * 0.03, z, n: 12, de: 'soga' }); };
    for (const l of [-1, 1]) {
      cana(0.06, alto + 0.1, { x: l * W, y: (alto + 0.1) / 2, rz: l * 0.02 });
      cana(0.045, 1.05, { x: l * W, y: 0.42, z: 0.34, rx: -0.62 });
      cana(0.05, 0.9, { x: l * W, y: 0.05, z: pie + 0.1, rx: Math.PI / 2 });
      for (const [y, z] of [[viga, 0], [pecho[0], 0]]) amarra(l * W, y, z);
      m.bloque(0.06, 0.06, pecho[1] + 0.06, NUDO, { x: l * W, y: pecho[0], z: pecho[1] / 2, r: 0.02 });
      // Una estrella y una concha, de adorno.
      m.en({ x: l * W, y: alto + 0.14, rx: -0.15 }, () => {
        if (l > 0) { for (let k = 0; k < 5; k++) m.en({ rz: (k / 5) * 2 * Math.PI }, () => m.pon(new T.ConeGeometry(0.05, 0.15, 10), CORAL, { y: 0.07, sz: 0.55, de: 'coral' })); m.esfera(0.052, CORAL, { sz: 0.7, n: 12, de: 'coral' }); return; }
        // La concha: un abanico de costillas.
        for (let k = -3; k <= 3; k++) m.en({ rz: k * 0.3 }, () => m.pon(new T.SphereGeometry(1, 8, 6), k % 2 ? '#fbe7dc' : '#f3b9a6', { y: 0.09, sx: 0.032, sy: 0.1, sz: 0.03, de: 'concha' }));
        m.esfera(0.035, '#f3b9a6', { y: -0.005, sx: 1.7, sz: 0.8, n: 10, de: 'concha' });
      });
    }
    cana(0.06, 2 * W + 0.34, { y: viga, rz: Math.PI / 2 });
    cana(0.055, 2 * W + 0.2, { y: pecho[0], z: pecho[1], rz: Math.PI / 2 });
  },
  /** La almeja abierta, con los ovillos de palma. */
  alLado(/** @type {any} */ m, /** @type {(m: any, x: number, y: number, z: number, r: number, c: string[]) => void} */ ovillo) {
    const valva = (/** @type {number} */ s) => { for (let k = -5; k <= 5; k++) m.en({ ry: k * 0.27 }, () => m.pon(new T.SphereGeometry(1, 8, 6), k % 2 ? '#fbe7dc' : '#f0c4b2', { y: 0.02 * s, z: 0.24, sx: 0.085, sy: 0.07, sz: 0.27, de: 'concha' })); };
    m.en({ y: 0.09, z: -0.2 }, () => { valva(1); m.cil(0.3, 0.24, 0.05, '#fff6ec', { y: 0.05, z: 0.24, n: 20, de: 'concha' }); });
    m.en({ y: 0.14, z: -0.24, rx: -1.15 }, () => valva(-1));
    [[-0.13, 0.27, 0.06, 0.14, 2], [0.13, 0.27, 0.08, 0.14, 3], [0, 0.3, -0.06, 0.12, 0]].forEach(([x, y, z, r, c]) => { ovillo(m, x, y, z, r, [this.telas[c], this.telas[c]]); });
  },
};
