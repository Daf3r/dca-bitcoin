// El encuadre de la portada. La escena de la app es un lienzo de 1920 × 880; aquí cada punto de ese lienzo es un rayo que sale de
// la cámara. Así la montaña, el camino, el río y la laguna caen donde siempre, y el volumen está en la distancia.
import * as T from 'three';

export const F = 2015; // distancia focal en píxeles del lienzo
export const HORIZONTE = 400; // altura del horizonte en el lienzo
export const OJO = new T.Vector3(0, 23.82, 220);
/** Punto del rayo (px, py) a la distancia `d` de la cámara. */
export const rayo = (px, py, d) => new T.Vector3(((px - 960) / F) * d, OJO.y + ((HORIZONTE - py) / F) * d, OJO.z - d);
/** Distancia a la que el rayo de la altura `py` toca un plano horizontal. */
export const hasta = (py, y = 0) => ((OJO.y - y) * F) / (py - HORIZONTE);
/** Punto del suelo plano que se ve en (px, py). */
export const enPlano = (px, py, y = 0) => rayo(px, py, hasta(py, y));
/** De mundo a lienzo. */
export const aLienzo = (p) => {
  const d = OJO.z - p.z;
  return [960 + (p.x / d) * F, HORIZONTE - ((p.y - OJO.y) / d) * F];
};
/** Lee un trazo SVG con M, L, Q, T, C y S y lo devuelve como puntos. */
export function puntosDe(trazo, porCurva = 14) {
  const r = [];
  let x = 0, y = 0, cx = 0, cy = 0, antes = '';
  for (const [, c, resto] of trazo.matchAll(/([MLQTCSZ])([^MLQTCSZ]*)/g)) {
    const n = (resto.match(/-?\d*\.?\d+/g) || []).map(Number);
    if (c === 'M' || c === 'L') for (let i = 0; i < n.length; i += 2) r.push([(x = n[i]), (y = n[i + 1])]);
    else if (c === 'Q' || c === 'T') {
      for (let i = 0; i < n.length; i += c === 'Q' ? 4 : 2) {
        if (c === 'Q') [cx, cy] = [n[i], n[i + 1]];
        else [cx, cy] = antes === 'Q' || antes === 'T' ? [2 * x - cx, 2 * y - cy] : [x, y];
        const [ex, ey] = c === 'Q' ? [n[i + 2], n[i + 3]] : [n[i], n[i + 1]];
        for (let k = 1; k <= porCurva; k++) {
          const t = k / porCurva, u = 1 - t;
          r.push([u * u * x + 2 * u * t * cx + t * t * ex, u * u * y + 2 * u * t * cy + t * t * ey]);
        }
        [x, y] = [ex, ey];
        antes = c;
      }
    } else if (c === 'C' || c === 'S') {
      for (let i = 0; i < n.length; i += 6) {
        if (c === 'S') n.splice(i, 0, 2 * x - cx, 2 * y - cy);
        [cx, cy] = [n[i + 2], n[i + 3]];
        for (let k = 1; k <= porCurva; k++) {
          const t = k / porCurva, u = 1 - t;
          r.push([0, 1].map((j) => u ** 3 * [x, y][j] + 3 * u * u * t * n[i + j] + 3 * u * t * t * n[i + 2 + j] + t ** 3 * n[i + 4 + j]));
        }
        [x, y] = [n[i + 4], n[i + 5]];
      }
    }
    antes = c;
  }
  return r;
}
/** Reparte los puntos de una línea a pasos iguales. */
export function parejo(p, cada) {
  const r = [p[0]];
  let falta = cada;
  for (let i = 1; i < p.length; i++) {
    let [ax, ay] = p[i - 1];
    const [bx, by] = p[i];
    let L = Math.hypot(bx - ax, by - ay);
    while (L >= falta) {
      const t = falta / L;
      ax += (bx - ax) * t;
      ay += (by - ay) * t;
      r.push([ax, ay]);
      L -= falta;
      falta = cada;
    }
    falta -= L;
  }
  r.push(p.at(-1));
  return r;
}
