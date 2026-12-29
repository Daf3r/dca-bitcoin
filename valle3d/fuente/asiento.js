// (860) La sombra de contacto de un rincón: donde algo se apoya en el suelo, la tierra se oscurece. Es una sola imagen de un byte por punto (cuatro puntos por metro) que lee el
// suelo (suelo.js), así que no agrega dibujos ni parpadea de lado. Cada mapa dice qué rectángulo cubre.
import * as T from 'three';

/** @param {number[]} r [x, z, ancho, fondo], en metros */
export function asiento([x0, z0, an, fo]) {
  const w = an * 4, h = fo * 4, p = new Uint8Array(w * h), mapa = new T.DataTexture(p, w, h, T.RedFormat);
  mapa.magFilter = mapa.minFilter = T.LinearFilter;
  mapa.needsUpdate = true;
  /** Una mancha redonda: el centro, el radio y cuánto oscurece. */
  const marca = (x, z, radio, fuerza = 0.8) => {
    const a = (x - x0) * 4 - 0.5, b = (z - z0) * 4 - 0.5, r = radio * 4;
    for (let v = Math.max(1, Math.floor(b - r)); v <= Math.min(h - 2, b + r); v++) for (let u = Math.max(1, Math.floor(a - r)); u <= Math.min(w - 2, a + r); u++) {
      const d = 1 - ((u - a) ** 2 + (v - b) ** 2) / (r * r);
      if (d > 0) { const i = v * w + u; p[i] += (255 - p[i]) * Math.min(1, d * 1.5) * d * fuerza; }
    }
  };
  return { mapa, marca };
}
/** Cómo la lee el suelo: `c` es su color y `P`, el punto. */
export const leeAsiento = ([x0, z0, an, fo], tono = 'vec3(.62,.56,.46)') => `if (P.x > ${x0}. && P.x < ${x0 + an}. && P.z > ${z0}. && P.z < ${z0 + fo}.) c *= 1. - ${tono}*texture2D(uAsiento, (P.xz - vec2(${x0}., ${z0}.))/vec2(${an}., ${fo}.)).r;`;
