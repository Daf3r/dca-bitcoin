// (819) Cómo es el telar de este mapa (telar-tele.js lo arma y lo mueve): de madera, con sus clavijas, y la manta teñida de añil. Cada mapa trae el suyo.

const A = '#8a5a34', B = '#6d4426', C = '#b98a52';
export const SUYO = {
  /** Una semana sin compra, y de la más clara a la más oscura. */
  telas: ['#f0e2c4', '#9fc3e0', '#5f93c6', '#2f639f', '#173a70'],
  /** El filo de cada franja y el hilo que la cruza, la urdimbre y de qué material es la manta. */
  filo: '#e9d9b8', urdimbre: '#f3e6cb', de: 'punto', flecos: ['#f3e6cb', '#2f639f'],
  naveta: ['#c98d4b', '#8a5a34'], peine: ['#a8713f', '#d9b57c'],
  /** @param {import('./util.js').Modelo} m @param {{ W: number, alto: number, viga: number, pecho: number[], pie: number }} q las medidas: medio ancho, lo que suben los postes, dónde va la viga y el rodillo del pecho [y, z] */
  marco(m, { W, alto, viga, pecho, pie }) {
    for (const l of [-1, 1]) {
      m.bloque(0.13, alto, 0.13, A, { x: l * W, y: alto / 2, r: 0.025 }).bloque(0.15, 0.1, 0.86, B, { x: l * W, y: 0.05, z: pie, r: 0.03 });
      m.torno([[0, 0], [0.05, 0], [0.085, 0.05], [0.045, 0.1], [0.06, 0.16], [0, 0.2]], C, { x: l * W, y: alto, n: 14 });
      m.bloque(0.09, 0.1, pecho[1] + 0.1, B, { x: l * W, y: pecho[0], z: pecho[1] / 2, r: 0.02 });
      for (const [y, z] of [[viga, 0], pecho]) m.cil(0.1, 0.1, 0.07, B, { x: l * (W + 0.1), y, z, rz: Math.PI / 2, n: 14 }).cil(0.035, 0.035, 0.12, '#e0b04a', { x: l * (W + 0.12), y, z, rz: Math.PI / 2, n: 10 });
    }
    m.cil(0.075, 0.075, 2 * W, A, { y: viga, rz: Math.PI / 2, n: 16 }).cil(0.065, 0.065, 2 * W, A, { y: pecho[0], z: pecho[1], rz: Math.PI / 2, n: 16 });
  },
  /** Lo que tiene al lado: la canasta con sus ovillos. */
  alLado(/** @type {any} */ m, /** @type {(m: any, x: number, y: number, z: number, r: number, c: string[]) => void} */ ovillo) {
    for (let f = 0; f < 5; f++) m.torno([[0.3 + 0.02 * f, 0], [0.335 + 0.02 * f, 0.035], [0.3 + 0.02 * f, 0.07]], f % 2 ? '#b97f41' : '#d9a25c', { y: 0.07 * f, n: 22, de: 'mimbre' });
    m.cil(0.3, 0.27, 0.3, '#7f5126', { y: 0.16, n: 18, de: 'mimbre' });
    [[-0.14, 0.4, 0.08, 0.17, 1], [0.15, 0.4, 0.1, 0.16, 3], [0, 0.42, -0.13, 0.17, 0], [0.02, 0.56, 0.04, 0.15, 4]].forEach(([x, y, z, r, c]) => { ovillo(m, x, y, z, r, [this.telas[c], this.telas[c]]); });
  },
};
