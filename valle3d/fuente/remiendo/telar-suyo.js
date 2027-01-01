// (819) El bastidor del mundo remendado: dos agujas de coser clavadas, un lápiz de viga y dos carretes por ruedas. Aquí la manta es de retazos: cada semana, una tira de paños distintos, más oscuros cuanto más se guardó.
import * as T from 'three';

const ACERO = '#b9c3cb', HILO = '#fff3dc', LAPIZ = '#f2b632', MAD = '#c98d4b';
export const SUYO = {
  telas: ['#f4ead2', '#a8d3cf', '#e99a62', '#3f7f8f', '#33406f'],
  /** Los paños de una misma tira: el mismo tono, cada uno de su color. */
  panos: [['#f4ead2', '#efe0c0', '#f8f0de'], ['#a8d3cf', '#f2c9a8', '#cfe0a0'], ['#e99a62', '#6fb3b0', '#e7b84a'], ['#3f7f8f', '#c4553f', '#7d8f3a'], ['#33406f', '#8a2f45', '#2f5d52']],
  filo: '#fff3dc', urdimbre: '#fff3dc', de: 'tejido', flecos: ['#e8612c', '#2a8a60'],
  naveta: ['#c9d2d8', '#e8612c'], peine: ['#c98d4b', '#e9c98a'],
  /** @param {import('../util.js').Modelo} m @param {{ W: number, alto: number, viga: number, pecho: number[], pie: number }} q */
  marco(m, { W, alto, viga, pecho, pie }) {
    for (const l of [-1, 1]) {
      // La aguja, con la punta en su alfiletero y el ojo arriba.
      m.esfera(1, l > 0 ? '#c4553f' : '#2a8a60', { x: l * W, y: 0.13, z: pie * 0.5, sx: 0.27, sy: 0.17, sz: 0.27, n: 20, de: 'tejido' });
      for (let k = 0; k < 6; k++) { const a = (k / 6) * 2 * Math.PI; m.pegado(() => m.tubo([[l * W + 0.05 * Math.cos(a), 0.295, pie * 0.5 + 0.05 * Math.sin(a)], [l * W + 0.2 * Math.cos(a), 0.24, pie * 0.5 + 0.2 * Math.sin(a)], [l * W + 0.272 * Math.cos(a), 0.12, pie * 0.5 + 0.272 * Math.sin(a)]], 0.012, HILO, { n: 4, tramos: 6, tapas: false })); }
      m.cil(0.05, 0.03, alto - 0.05, ACERO, { x: l * W, y: 0.16 + alto / 2, n: 14, de: 'metal' });
      m.pon(new T.TorusGeometry(0.075, 0.026, 8, 20), ACERO, { x: l * W, y: alto + 0.2, sy: 1.7, de: 'metal' });
      for (const [y, z] of [[viga, 0], pecho]) m.cil(0.1, 0.1, 0.05, MAD, { x: l * (W - 0.12), y, z, rz: Math.PI / 2, n: 18 }).cil(0.1, 0.1, 0.05, MAD, { x: l * (W + 0.12), y, z, rz: Math.PI / 2, n: 18 }).cil(0.075, 0.075, 0.2, l > 0 ? '#e8612c' : '#3f7f8f', { x: l * W, y, z, rz: Math.PI / 2, n: 18, de: 'tejido' });
      m.bloque(0.07, 0.07, pecho[1] + 0.06, MAD, { x: l * W, y: pecho[0], z: pecho[1] / 2, r: 0.02 });
    }
    // El lápiz, de seis caras: la punta de un lado y la goma del otro.
    m.cil(0.07, 0.07, 2 * W + 0.36, LAPIZ, { y: viga, rz: Math.PI / 2, n: 6 }).cil(0.07, 0.022, 0.15, '#f0d3a2', { x: W + 0.25, y: viga, rz: -Math.PI / 2, n: 12 }).cil(0.022, 0.004, 0.05, '#2b3340', { x: W + 0.35, y: viga, rz: -Math.PI / 2, n: 10 });
    m.cil(0.074, 0.074, 0.07, '#c9ced3', { x: -W - 0.2, y: viga, rz: Math.PI / 2, n: 14, de: 'metal' }).cil(0.07, 0.07, 0.1, '#e98b8b', { x: -W - 0.28, y: viga, rz: Math.PI / 2, n: 14 }).cil(0.06, 0.06, 2 * W, MAD, { y: pecho[0], z: pecho[1], rz: Math.PI / 2, n: 14 });
  },
  /** La caja de los retazos: un dedal grande, con ovillos y un botón. */
  alLado(/** @type {any} */ m, /** @type {(m: any, x: number, y: number, z: number, r: number, c: string[]) => void} */ ovillo) {
    m.torno([[0.34, 0], [0.37, 0.02], [0.37, 0.07], [0.35, 0.09], [0.36, 0.36], [0.33, 0.37], [0.3, 0.2]], '#cdd5da', { n: 26, de: 'metal' });
    for (let f = 0; f < 3; f++) for (let k = 0; k < 16; k++) { const a = ((k + f / 2) / 16) * 2 * Math.PI; m.pegado(() => m.esfera(0.018, '#8f9aa3', { x: 0.358 * Math.cos(a), y: 0.15 + f * 0.07, z: 0.358 * Math.sin(a), n: 6, de: 'metal' })); }
    [[-0.13, 0.4, 0.08, 0.17, 2], [0.15, 0.4, 0.08, 0.16, 3], [0.01, 0.44, -0.12, 0.17, 1], [0.02, 0.57, 0.03, 0.14, 4]].forEach(([x, y, z, r, c]) => { ovillo(m, x, y, z, r, this.panos[c].slice(0, 2)); });
    m.cil(0.12, 0.12, 0.04, '#e8612c', { x: 0.45, y: 0.1, z: 0.24, rx: 1.2, n: 20 });
  },
};
