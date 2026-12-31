// (830) La vía de la montaña tortuga: un muelle de pilotes con pilares de piedra de coral, el malecón del andén y los techos de palma. Toma el lugar de ../via-suya.js; las piezas están en malecon.js.
import { conchita } from './plaza-mar.js';
import { claroDeMuelle, malecon, maquinaDeMar, salvavidas, vagonDeMar } from './malecon.js';
import { dosAguas } from './casas.js';

export const VIA_SUYA = {
  tonos: { P: '#dfb99e', PO: '#c99a84', PC: '#f3e2c8', VE: '#a58868', VO: '#7c6249', MAD: '#8a6e52', zocalo: '#25a79c', barro: '#e88f86' },
  chica: 1.7,
  claro: claroDeMuelle,
  frente: malecon,
  techo: dosAguas,
  cerro: (m, h) => m.pon(...conchita(h > 0.28 ? '#f0705a' : '#25a79c'), { s: h * 1.15 }),
  adorno: (m, Y, z) => salvavidas(m, -1.35, Y + 0.38, z, 0.3),
  maquina: maquinaDeMar,
  vagon: vagonDeMar,
};
