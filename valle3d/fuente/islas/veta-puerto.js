// Las piezas rígidas del puerto guardan en «hueso» la función de cada superficie.
// Conservan esa numeración para las animaciones, pero las pinta el mate común.
import { mate } from './materiales.js';
import { tipos } from './velamen.js';
import { M } from './paleta.js';

export function fibra(m, tipo, de) {
  for (let i = de; i < m.partes.length; i++) m.partes[i].attributes.hueso.array.fill(tipo + 1);
}

export function matePuerto(op = {}, t = {}) {
  return mate(op, {
    ...t,
    cabezaV: `attribute float hueso;
      ${tipos}
      ${t.cabezaV ?? ''}`,
    vertice: /* glsl */ `
      if (hueso >= 1.) {
        float tipoI = floor(hueso)-1.;
        vTexto.x = capaIsla[int(tipoI)];
        float hilo = fract(hueso)*524288.-1.;
        if (hilo >= 0.) {
          vec2 punto = vec2(floor(hilo/512.),mod(hilo,512.))/511.;
          if (tipoI == ${M.madera}.) vLugar = vec3(punto.yx*8.,0.);
          else if (tipoI == ${M.lona}.) vLugar = vec3(punto*vec2(3.6,3.4),0.);
          else if (tipoI == ${M.mimbre}.) vLugar = vec3(punto.x*156.,position.y*28.,0.);
          else if (tipoI == ${M.pared}.) vLugar = vec3(punto*vec2(6.,3.),0.);
        }
      }
      ${t.vertice ?? ''}`,
  });
}
