// El índice se guarda por vértice. La veta sigue el largo de la pieza incluso al girarla.
export const M = {
  madera: 0,
  tablas: 1,
  lona: 2,
  vela: 3,
  roca: 4,
  grama: 5,
  cristal: 6,
  cuerda: 7,
  laton: 8,
  pintura: 9,
  agua: 10,
  nube: 11,
  losa: 12,
  hoja: 13,
  hierro: 14,
  ventana: 15,
  luz: 16,
  fuego: 17,
  mimbre: 18,
  papel: 19,
  pared: 20,
  caracola: 21,
  cielo: 22,
  barro: 23,
  lente: 24,
  espuma: 25,
  gota: 26,
  estela: 27,
  salto: 28,
  surtidor: 29,
  meta: 30,
};
export const ROBLE = '#7a4a32', NOGAL = '#a86a44', MIEL = '#c98a5a', TRIGO = '#d8b083', PINO = '#e3bf94';
export const CREMA = '#fff1da', CORAL = '#e2735a', TURQ = '#3fa9a5', SOL = '#f7c65b', LILA = '#a88be0';
export const SOGA = '#e9c98b', LATON = '#ffce5a', BRONCE = '#c98a4e', HIERRO = '#39485d', MAR = '#2a7f80';
export const AZUL = '#375377', MUSGO = '#659e55', ROSA = '#f09cbc', CIELO = '#99e2e6';

// Los lotes del barco distinguen las funciones aunque se pinten con la misma capa.
// Un mástil es de madera maciza, el suelo y las duelas llevan brea entre tablas.
export const CAPA_DE_PIEZA = [
  'madera', 'tabla', 'lona', 'lona', 'capas', 'zacate', 'cristal', 'soga',
  'laton', 'pintura', 'agua', 'nieve', 'piedra', 'hoja', 'metal', 'cristal',
  'cristal', 'pintura', 'mimbre', 'algodon', 'cal', 'piedra', 'nieve',
  'barro', 'cristal', 'agua', 'agua', 'agua', 'agua', 'agua', 'lona',
];
