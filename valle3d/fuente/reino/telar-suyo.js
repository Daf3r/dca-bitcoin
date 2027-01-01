// (819) El telar del castillo: dos torrecitas de sillar con su remate dorado, la viga con cintas, y un tapiz granate con filo de oro que se tiende como alfombra. Al lado, el cofre de los ovillos.
const A = '#cfc6ba', B = '#a89d90', ORO = '#e3b04b', VINO = '#7c2638';
export const SUYO = {
  telas: ['#f3e7cf', '#e6b9a6', '#c9677a', '#9a2f4b', '#5a1630'],
  filo: '#e3b04b', urdimbre: '#f6ead0', de: 'tela', flecos: ['#e3b04b', '#c98f2f'],
  naveta: ['#e3b04b', '#9a6a22'], peine: ['#8a5230', '#e3b04b'],
  /** @param {import('../util.js').Modelo} m @param {{ W: number, alto: number, viga: number, pecho: number[], pie: number }} q */
  marco(m, { W, alto, viga, pecho, pie }) {
    for (const l of [-1, 1]) {
      // La torrecita: su zócalo, sus hiladas de sillar y las almenas.
      m.bloque(0.34, 0.12, 0.5, B, { x: l * W, y: 0.06, z: pie * 0.4, r: 0.03, de: 'piedra' });
      for (let i = 0; i < 6; i++) m.bloque(0.24 - 0.012 * i, 0.235, 0.24 - 0.012 * i, i % 2 ? A : '#dcd4c8', { x: l * W, y: 0.24 + i * 0.235, r: 0.025, de: 'piedra' });
      m.bloque(0.25, 0.07, 0.25, B, { x: l * W, y: alto - 0.02, r: 0.02, de: 'piedra' });
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.bloque(0.075, 0.09, 0.075, A, { x: l * W + a * 0.085, y: alto + 0.055, z: b * 0.085, r: 0.012, de: 'piedra' });
      m.torno([[0, 0], [0.075, 0], [0.06, 0.05], [0.02, 0.17], [0, 0.24]], VINO, { x: l * W, y: alto + 0.02, n: 12, de: 'tela' }).esfera(0.032, ORO, { x: l * W, y: alto + 0.28, n: 10, de: 'metal' });
      m.bloque(0.09, 0.09, pecho[1] + 0.12, '#8a5230', { x: l * (W - 0.02), y: pecho[0], z: pecho[1] / 2 + 0.04, r: 0.02 });
      for (const [y, z] of [[viga, 0.02], pecho]) m.cil(0.07, 0.07, 0.05, ORO, { x: l * (W - 0.15), y, z, rz: Math.PI / 2, n: 14, de: 'metal' });
    }
    m.cil(0.07, 0.07, 2 * W, '#8a5230', { y: viga, rz: Math.PI / 2, n: 16 }).cil(0.065, 0.065, 2 * W, '#8a5230', { y: pecho[0], z: pecho[1], rz: Math.PI / 2, n: 16 });
  },
  /** El cofre, abierto, con sus ovillos. */
  alLado(/** @type {any} */ m, /** @type {(m: any, x: number, y: number, z: number, r: number, c: string[]) => void} */ ovillo) {
    m.bloque(0.72, 0.34, 0.46, '#8a5230', { y: 0.19, r: 0.03 }).bloque(0.6, 0.03, 0.36, '#4a2a18', { y: 0.35, r: 0.01 });
    for (const x of [-0.25, 0.25]) m.bloque(0.06, 0.36, 0.49, ORO, { x, y: 0.19, r: 0.012, de: 'metal' });
    m.en({ y: 0.37, z: -0.23, rx: -0.35 }, () => { m.bloque(0.72, 0.4, 0.06, '#8a5230', { y: 0.2, r: 0.03 }); for (const x of [-0.25, 0.25]) m.bloque(0.06, 0.42, 0.08, ORO, { x, y: 0.2, r: 0.012, de: 'metal' }); });
    m.bloque(0.09, 0.1, 0.03, ORO, { y: 0.29, z: 0.235, r: 0.012, de: 'metal' });
    [[-0.17, 0.42, 0.04, 0.15, 2], [0.12, 0.42, 0.05, 0.16, 4], [0.02, 0.5, -0.05, 0.13, 0]].forEach(([x, y, z, r, c]) => { ovillo(m, x, y, z, r, [this.telas[c], c === 0 ? ORO : this.telas[c]]); });
  },
};
