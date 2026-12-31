// (834) Los recuerdos de las seis paradas del arrecife, en la mochila de «Tú». Se distinguen por la forma y por el color: medio coco café, cepillito de cerdas, velero de concha, tortuguita verde, raya azul con pintas y frasquito que alumbra.
import * as T from 'three';
import { COLOR, CORDON, PROPIO, SITIO } from '../tu-recuerdos.js';
import { valva } from './piezas-mar.js';
import { alumbra } from './tu-comun.js';

export * from '../tu-recuerdos.js';
const { PI, sin, cos, abs } = Math, ARO = PI * 2, MADERA = '#a58868', SOGA = '#f3e2bd', CAL = '#fff3e0', COCO = '#6e4226', CORCHO2 = '#a56c3b';

COLOR.arrecife = '#ffce6a';
// Las aletas de buceo tapan la tapa de la mochila: lo que en los otros mapas va ahí, aquí cuelga de los costados, y el cordón, del borde de abajo.
Object.assign(SITIO, { descanso: [-25.6, 32.5, 30.5], oficio: [-25.4, 18.6, 31], viaje: [25.8, 28, 30.5] });
Object.assign(CORDON, { y: 14.4, z: 37, cae: 1 });
Object.assign(PROPIO, {
  /** Descanso, la hamaca: medio coco con su pajilla. */
  hamaca(m) { m.en({ s: 1.1 }, () => { m.pon(new T.SphereGeometry(4.4, 14, 8, 0, ARO, PI / 2, PI / 2), COCO, { rx: 0.95 }); m.en({ rx: 0.95 }, () => m.torno([[4.4, 0], [4.5, 0.5], [3.5, 0.6], [2.9, -0.9], [0, -1.3]], CAL, { n: 16 })); m.sin(() => m.tubo([[0.6, 0.6, 1], [2.2, 4.4, 2.2], [4.4, 5.2, 2.2]], 0.62, '#ff6b4a', { n: 5, tramos: 6 })); }); },
  /** Oficio, la golfina: el cepillito de cerdas con que se pulió. Lomo de madera, mango corto y las cerdas claras hacia abajo. */
  golfina(m) { m.en({ rz: 0.42, s: 1.12 }, () => { m.esfera(1, '#a5561f', { y: 0.9, sx: 4.7, sy: 1.75, sz: 1.7, n: 11 }).tubo([[3.4, 1.2, 0], [6, 2, 0], [8.2, 2.9, 0]], (t) => 1.25 - 0.3 * t, '#a5561f', { n: 6, tramos: 4 }); for (let i = 0; i < 5; i++) m.cil(0.86, 1.02, 3.3, i % 2 ? '#fff3e0' : '#ffd98a', { x: -3.2 + i * 1.6, y: -1.7, z: 0.1, rz: (i - 2) * 0.07, n: 6 }); m.sin(() => m.tubo([[-3, 2.1, 1.1], [0, 2.7, 1.1], [2.6, 2.2, 1.1]], 0.32, '#ff8a4a', { n: 4, tramos: 4 })); }); },
  /** Viaje, la concha con vela. */
  vela(m) { m.en({ s: 1.12, y: -0.6 }, () => { m.esfera(1, '#ff6b4a', { y: -2.8, sx: 4.6, sy: 1.9, sz: 1.5, n: 11 }); m.cil(0.4, 0.4, 8.4, MADERA, { y: 1.2, n: 5 }); m.en({ x: 0.2, y: -1.6, z: 0.5, s: 6.6, sz: 4 }, () => valva(m, { ancho: 0.78, rayos: 5, n: 3, filas: 4, onda: 0.05, hondo: 0.22, orejas: false, C: [CAL, '#ffd98a', '#ffffff', CAL] })); }); },
  /** Animales, las tortuguitas: una tortuguita recién nacida, de madera pintada. */
  tortuguitas(m) { m.en({ rz: 0.35, s: 1.02 }, () => { m.esfera(1, '#4aa83f', { sx: 3.3, sy: 3.9, sz: 1.7, n: 11 }); m.esfera(1.5, '#8bd46a', { y: 4.7, z: 0.2, n: 8 }); for (const [x, y, a, k] of [[-3.7, 2.1, 0.9, 1], [3.7, 2.1, -0.9, 1], [-2.6, -3.3, 2.3, 0.7], [2.6, -3.3, -2.3, 0.7]]) m.esfera(1, '#8bd46a', { x, y, rz: a, sx: 0.95 * k, sy: 2.5 * k, sz: 0.6, n: 7 }); m.sin(() => { m.esfera(1, '#d8f07a', { z: 1.25, sx: 1.1, sy: 1.2, sz: 0.6, n: 6 }); for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.esfera(1, '#2f7d34', { x: sin(a) * 2, y: cos(a) * 2.4, z: 1.02, sx: 0.8, sy: 0.8, sz: 0.5, n: 5 }); } }); }); },
  /** Cruce, el vado de las rayas: una raya gavilán, azul oscura con pintas blancas: hocico de pato, alas en punta echadas hacia atrás y cola larguísima. */
  rayas(m) { m.en({ rz: -0.3, s: 1 }, () => { const C = '#223f7d', f = new T.Shape(); f.moveTo(0, 5.3); f.quadraticCurveTo(1.5, 5.2, 1.6, 3.7); f.quadraticCurveTo(4, 2.6, 7, -2); f.quadraticCurveTo(3.6, -1.5, 1.2, -3.2); f.lineTo(-1.2, -3.2); f.quadraticCurveTo(-3.6, -1.5, -7, -2); f.quadraticCurveTo(-4, 2.6, -1.6, 3.7); f.quadraticCurveTo(-1.5, 5.2, 0, 5.3); f.closePath(); m.placa(f, 0.8, C, { bisel: 0.45, curva: 5, z: 0.2 }); m.esfera(1, C, { y: 0.6, z: 0.9, sx: 1.7, sy: 3.4, sz: 0.8, n: 9 }); m.tubo([[0, -2.8, 0.7], [0.7, -5.4, 0.7], [-0.3, -8.2, 0.7], [0.5, -10.4, 0.7]], (t) => 0.62 - 0.36 * t, C, { n: 5, tramos: 7 }); m.sin(() => { for (const x of [-1.35, 1.35]) m.esfera(0.5, '#ffffff', { x, y: 3.7, z: 1.35, n: 5 }); for (const [x, y, q] of [[-2.7, 1.1, 0.5], [2.7, 1.1, 0.5], [-4.3, -0.4, 0.46], [4.3, -0.4, 0.46], [-2.5, -0.9, 0.42], [2.5, -0.9, 0.42], [0, 1.6, 0.46], [-0.9, -0.4, 0.4], [0.9, -0.4, 0.4], [-5.5, -1.3, 0.32], [5.5, -1.3, 0.32]]) m.esfera(q, '#ffffff', { x, y, z: abs(x) < 1.2 ? 1.66 : 1.4, sz: 0.4, n: 6 }); }); }); },
  /** Naturaleza, la poza que brilla: un frasquito con su agua, que de noche alumbra. */
  poza(m) { m.en({ y: -0.4 }, () => { alumbra(m, () => m.torno([[0, -4.7], [2.8, -4.6], [3.3, -3.4], [3.3, 0.7], [2.2, 2], [1.6, 2.6]], '#fff', { n: 11 }), '#25cfe6', 1); alumbra(m, () => m.torno([[3.34, -0.3], [3.36, 0.7], [2.26, 2.04], [1.66, 2.62]], '#fff', { n: 11 }), '#c9fbff', 1); m.sin(() => m.esfera(1, '#ffffff', { x: -1.9, y: -1.7, z: 2.75, sx: 0.4, sy: 1.6, sz: 0.3, ry: -0.6, n: 6 })); m.torno([[1.7, 2.2], [2.3, 2.7], [1.7, 3.2]], SOGA, { n: 9 }).cil(1.5, 1.3, 2, CORCHO2, { y: 4, n: 8 }); m.sin(() => { for (const [x, y, r] of [[-1, -2.4, 0.6], [1.1, -0.9, 0.5], [0.2, -3.2, 0.4]]) m.esfera(r, '#ffffff', { x, y, z: 3.1, sz: 0.5, n: 5 }); }); }); },
});
