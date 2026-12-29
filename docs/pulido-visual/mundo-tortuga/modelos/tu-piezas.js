// Los seis recuerdos de «Tú», sueltos y parados, para su lámina. El dibujo de cada uno está en tu-arrecife.js; aquí solo se agrandan (en la mochila miden unos 60 cm del mundo) y se apoyan en el suelo.
import * as T from 'three';
import { pielYLinea, RECUERDOS_TU } from './osos.js';
import { Modelo } from './util.js';
const suelto = (k) => () => {
  const m = new Modelo(); m.detalle = +(globalThis.process?.env?.FINO ?? 1.8); m.en({ s: 0.1 }, () => RECUERDOS_TU[`arrecife_${k}`](m, '#ffce6a'));
  const g = m.geometria(), h = g.attributes.hueso, ix = g.index.array, c = g.clone(), [piel, linea] = pielYLinea(), fuera = []; g.computeBoundingBox();
  for (let i = 0; i < ix.length; i += 3) if (h.getX(ix[i]) < 100) fuera.push(ix[i], ix[i + 1], ix[i + 2]);
  c.setIndex(fuera); const G = new T.Group(), o = new T.Mesh(g, piel); o.castShadow = true; G.add(o, new T.Mesh(c, linea)); G.position.y = -g.boundingBox.min.y; return G;
};
export const PIEZAS = Object.fromEntries(['descanso', 'oficio', 'viaje', 'animales', 'cruce', 'naturaleza'].map((k) => [k, suelto(k)]));
