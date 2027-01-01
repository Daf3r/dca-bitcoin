// Tintes del puerto. Los identificadores son los mismos que en el guardarropa y en las fachadas compartidas.
// El color de casa que escoge cada familia se aplica después, como en los demás mundos.
import { CORAL, TURQ, SOL, CREMA, MAR, ROBLE, LATON } from './paleta.js';

const AZUL = '#31618a',
  FONDO = '#234a6c',
  ROJO = '#b9503c',
  COBRE = '#d79a78';
const PUENTE = { '#d8c7a2': '#db968e', '#b7a37f': '#ad6b66', '#ecdfc0': '#ffe0ca', '#cdb98f': '#e5aaa0' };
export const TINTES = {
  iglesia: { '#e27a3f': CORAL, '#d9b98a': COBRE, '#efe0cb': '#f4e4c8' },
  kiosco: { '#1c9c9c': TURQ, '#157d80': MAR, '#fff3dc': CREMA },
  fuente: { '#efe3c8': '#f3dab1', '#cbb894': '#cea378' },
  toldo: { '#1f8f8c': CORAL, '#fff4de': CREMA, '#dd4a34': CORAL },
  escuela: {
    '#fdf3dd': CREMA,
    '#3f86c6': TURQ,
    '#2c649e': MAR,
    '#e2a63c': SOL,
    '#fff8e8': '#f9f1de',
    '#1f5f8f': FONDO,
    '#dcc49a': '#e3b47c',
    '#cdb288': '#c28d5d',
    '#e3d3ad': '#e4b77d',
    '#d3c19a': '#d89d65',
    '#f0b440': LATON,
  },
  teleferico: { '#a9683a': ROBLE, '#b9c0b8': '#d8b083', '#a5b0b0': '#c79a6a' },
  viaducto: PUENTE,
  anden: { ...PUENTE, '#c9502f': CORAL, '#b9462a': ROJO, '#a83f26': MAR },
  tren: { '#1d5f6e': MAR, '#17303d': '#20344a', '#e0452f': CORAL, '#e0563a': CORAL, '#8f2f2a': ROJO, '#1f8f8c': TURQ, '#155f66': MAR },
  ultimoCoche: { '#e0563a': SOL, '#8f2f2a': '#b57928' },
  // Las prendas conservan sus señas, para que se puedan seguir cambiando en familia.
  panadera: { '#178489': CORAL, '#28375a': MAR },
  abuela: { '#8f2f4b': CORAL, '#b04263': CREMA, '#2d3163': MAR, '#e06a86': SOL, '#c74f6e': '#f6d49b', '#9e3655': ROJO, '#d8432f': SOL },
  maestra: { '#f2a32c': TURQ, '#d8432f': SOL, '#2f8fd0': CORAL, '#f0574a': SOL },
  globero: { '#1c7280': FONDO, '#d8432f': TURQ, '#e0503a': CORAL, '#b93a28': ROJO, '#fff6e6': CREMA },
  musico: { '#232b52': AZUL, '#2a3263': TURQ, '#fff6e6': CREMA, '#c4392e': CORAL },
  cartero: { '#3f78c4': AZUL, '#27406f': FONDO, '#2d5fa6': CREMA, '#26355a': ROBLE },
  carpintero: { '#d8552f': CORAL, '#a83c22': ROJO, '#26406f': AZUL },
  osezna: { '#f389ab': '#f59a86', '#b03a5a': MAR, '#f0608c': TURQ, '#d8436f': CORAL },
  osezno: { '#e0503a': TURQ, '#178489': CORAL, '#12696e': ROJO },
  pescador: { '#2f6f9a': TURQ, '#3f8a63': CORAL, '#2f7a5c': MAR, '#1f5540': '#1d5a5b' },
  marquesina: { '#e9738c': CORAL },
  juegos: { '#e8573c': CORAL, '#3f8fd0': TURQ, '#ffd05e': SOL },
  ruedo: { '#dd4a34': CORAL, '#e9b95a': LATON },
};
