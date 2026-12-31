// (847) El circo que llega por mar: la carpa es de velas de lancha, y se trabaja con boyas y cocos. Las piezas llegan en su archivo (fiestas-carpa.js). Toma el lugar de ../circo-piezas.js: dónde va y cuánto mide es lo de siempre.
import { luegoDe } from './fiesta-que-llega.js';

export { ALERO, enGrupo, focos, LONA, MASTIL, PISTA, PUNTA, R, RA, RB, RP, YL, YP } from '../circo-piezas.js';
const de = (cual, ...con) => luegoDe('fiestas-carpa', cual, ...con);
export const lona = () => de('lona'), rotulo = () => de('rotulo'), armazon = () => de('armazon'), pelotona = () => de('pelotona'), aro = () => de('aro'), tarima = () => de('tarima'), bola = (i) => de('coco', i);
