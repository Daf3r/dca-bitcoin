// (834) La playa de atrás de la montaña tortuga: piedra de coral donde había piedra del cerro, bejuco en el médano, una concha por ceja en la boca del túnel y la lancha bien asentada, con sus
// bancas adentro y el remo echado sobre ellas. Toma el lugar de ../playa-suya.js.
import * as T from 'three';
import { bejucoDePlaya, cejaDeConcha } from './marea.js';

const { PI } = Math;
export const SUYA = {
  arena: 'seca',
  // Al atardecer la luz es muy morada: la arena guarda su color.
  luz: ' diffuseColor.rgb *= mix(vec3(1.), vec3(1.22, 1.16, .80), 4.*uNoche*(1. - uNoche));',
  castillo: ['#b9935f', '#e6c98f', '#d0ab72'],
  piedra: ['#dfb99e', '#f3e2c8', '#c99a84'],
  rocas: ['#d2a890', '#e2b9a0', '#b98a80', '#ecd6bc'],
  mata: (m, x, y, z, az) => m.en({ x, y: y + 0.02, z, s: 1.05 + az() * 0.4, ry: az() * 6 }, () => bejucoDePlaya(m, az)),
  ceja: (m, y) => {
    cejaDeConcha(m, y);
    // Adentro no se ve nada: de cerca se le veía la pared del fondo.
    const R = 1.6, y0 = y - 1.4 - 2.95, f = new T.Shape(); f.moveTo(-R, y0 - 0.3).lineTo(-R, y0 + 2.95 - R).absarc(0, y0 + 2.95 - R, R, PI, 0, true).lineTo(R, y0 - 0.3).lineTo(-R, y0 - 0.3);
    m.placa(f, 0.05, '#0d0a14', { z: -0.42, curva: 16 });
  },
  lancha: { pone: () => ({ x: -89.6, y: -0.12, z: -50.2, ry: 0, rz: 0.055, rx: 0.17 }), bancas: [[-1.2, 1.14], [0.2, 1.42]], remo: [[-1.7, 0.66, -0.3], [0.2, 0.64, 0.06], [1.2, 0.72, 0.22]], pala: { x: 1.4, y: 0.745, z: 0.26, ry: -0.17, rz: 0.1, r: 0.02 } },
  estrellas: [], // de mar solo hay dos: la de ella y la de «Tú»
};
