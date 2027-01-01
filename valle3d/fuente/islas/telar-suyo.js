// (819) El telar del puerto: dos palos de barco con sus amarras, un motón de cada lado y un banderín; lo que se teje es la vela de la próxima salida, de lona en franjas. Al lado, un barril con los ovillos y un rollo de cabo.
import * as T from 'three';

const PALO = '#a86a44', ROBLE = '#7a4a32', SOGA = '#e9c98b', LATON = '#ffce5a', CREMA = '#fff1da', TEAL = '#1f7f78', ROJO = '#d0503c', { PI } = Math;
export const SUYO = {
  telas: ['#fff1da', '#f3c65e', '#3fa796', '#d0503c', '#1f4a6b'],
  filo: '#fff6e6', urdimbre: '#f4e6c4', de: 'tela', flecos: ['#fff1da', '#3fa796'],
  naveta: ['#a86a44', '#ffce5a'], peine: ['#7a4a32', '#ffce5a'],
  /** @param {import('../util.js').Modelo} m @param {{ W: number, alto: number, viga: number, pecho: number[], pie: number }} q */
  marco(m, { W, alto, viga, pecho, pie }) {
    /** Vueltas de cabo alrededor de un palo. */
    const amarra = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z, r = 0.09, n = 4) => { for (let k = 0; k < n; k++) m.pon(new T.TorusGeometry(r, 0.018, 6, 16).rotateX(PI / 2), SOGA, { x, y: y + (k - (n - 1) / 2) * 0.034, z, de: 'soga' }); };
    for (const l of [-1, 1]) {
      const x = l * W;
      // El palo: más delgado arriba, con sus zunchos y su perilla de latón.
      m.cil(0.062, 0.088, alto + 0.16, PALO, { x, y: (alto + 0.16) / 2, n: 14, de: 'madera' });
      for (const y of [0.16, alto + 0.02]) m.cil(0.094 - y * 0.014, 0.096 - y * 0.014, 0.05, LATON, { x, y, n: 16, de: 'metal' });
      m.torno([[0, 0], [0.07, 0], [0.075, 0.03], [0.04, 0.05], [0.062, 0.1], [0.045, 0.15], [0, 0.165]], LATON, { x, y: alto + 0.15, n: 14, de: 'metal' });
      // El pie: una cuaderna curva, como las del barco.
      m.tubo([[x, 0.05, -0.36], [x, 0.12, -0.16], [x, 0.16, 0], [x, 0.12, pie * 0.5 + 0.1], [x, 0.05, pie + 0.42]], (/** @type {number} */ t) => 0.05 + 0.03 * Math.sin(t * PI), ROBLE, { n: 9, tramos: 12 });
      amarra(x, 0.27, 0, 0.1, 3); amarra(x, viga, 0); amarra(x, pecho[0], 0);
      m.bloque(0.075, 0.075, pecho[1] + 0.1, ROBLE, { x, y: pecho[0], z: pecho[1] / 2 + 0.03, r: 0.024 });
      // El motón que cuelga de la verga, con su cabo.
      m.en({ x: x + l * 0.17, y: viga - 0.2 }, () => {
        m.tubo([[0, 0.2, 0], [0.012, 0.12, 0], [0, 0.07, 0]], 0.013, SOGA, { n: 5, tramos: 4 });
        m.pon(new T.SphereGeometry(1, 14, 10), ROBLE, { sx: 0.045, sy: 0.085, sz: 0.06, de: 'madera' }).cil(0.03, 0.03, 0.1, LATON, { rz: PI / 2, n: 12, de: 'metal' });
        m.tubo([[0, -0.03, 0.055], [-l * 0.02, -0.3, 0.06], [-l * 0.06, -0.62, 0.04], [-l * 0.15, -0.8, 0.02]], 0.013, SOGA, { n: 5, tramos: 10 });
      });
    }
    m.cil(0.066, 0.066, 2 * W + 0.5, PALO, { y: viga, rz: PI / 2, n: 14, de: 'madera' }).cil(0.06, 0.06, 2 * W + 0.16, PALO, { y: pecho[0], z: pecho[1], rz: PI / 2, n: 14, de: 'madera' });
    for (const l of [-1, 1]) m.esfera(0.075, LATON, { x: l * (W + 0.26), y: viga, n: 12, de: 'metal' });
    // El banderín de un solo lado, con su raya.
    m.en({ x: W, y: alto + 0.06, z: 0.02 }, () => { for (const [a, b, c] of [[0, 0.16, TEAL], [0.16, 0.3, CREMA], [0.3, 0.42, ROJO]]) m.pon(new T.CylinderGeometry(0.16 * (1 - b / 0.44), 0.16 * (1 - a / 0.44), b - a, 2, 1), c, { x: 0.07 + (a + b) / 2, rz: -PI / 2, rx: PI / 2, sz: 1, de: 'tela' }); });
  },
  /** El barril, con los ovillos asomando, y el rollo de cabo. */
  alLado(/** @type {any} */ m, /** @type {(m: any, x: number, y: number, z: number, r: number, c: string[]) => void} */ ovillo) {
    m.torno([[0, 0.02], [0.23, 0.02], [0.285, 0.14], [0.3, 0.24], [0.285, 0.35], [0.245, 0.45], [0.215, 0.45], [0.215, 0.37], [0, 0.37]], PALO, { n: 22, de: 'madera' });
    for (const [y, r] of [[0.07, 0.262], [0.18, 0.302], [0.31, 0.302], [0.41, 0.272]]) m.pon(new T.TorusGeometry(r, 0.016, 5, 24).rotateX(PI / 2), LATON, { y, sy: 1.5, de: 'metal' });
    [[-0.1, 0.49, 0.06, 0.135, 2], [0.11, 0.49, 0.05, 0.135, 3], [0, 0.5, -0.1, 0.125, 1], [0.01, 0.62, 0.01, 0.12, 0]].forEach(([x, y, z, r, c]) => { ovillo(m, x, y, z, r, [this.telas[c], this.telas[c]]); });
    for (let k = 0; k < 4; k++) m.pon(new T.TorusGeometry(0.17 - (k % 2) * 0.012, 0.03, 7, 24).rotateX(PI / 2), SOGA, { x: 0.02, y: 0.03 + k * 0.052, z: 0.52, de: 'soga' });
  },
};
