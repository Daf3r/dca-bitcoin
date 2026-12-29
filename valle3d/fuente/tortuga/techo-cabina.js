// (830) El techo de la cabina: un caparazón de placas, como el de ella. Toma el lugar de ../techo-cabina.js.
import * as T from 'three';
import { MAR } from './piezas-mar.js';

const { PI, sin, cos } = Math;
/** El techo de la cabina: un caparazón de placas, como el de ella. */
export function techoDeCabina(m, y2, W, D) {
  const y = y2 + 0.05, w = W * 0.645, d = D * 0.655;
  const N = 24, C = [MAR.carey2, MAR.carey, '#2f8a9a']; const p = [], c = [], q = new T.Color(); const P = (i, j) => { const f = (j / N) * PI * 2, k = [1, 0.86, 0.52, 0.02][i], h = [0, 0.2, 0.4, 0.46][i]; return [sin(f) * w * k, y + h, cos(f) * d * k]; }; for (let i = 0; i < 3; i++) for (let j = 0; j < N; j++) { const t = i === 2 ? '#3fa39a' : C[(Math.floor(j / 4) + i) % 3], junta = j % 4 === 0; for (const [a, b] of [[i, j], [i, j + 1], [i + 1, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]]) { p.push(...P(a, b)); q.set(junta ? '#f3dca8' : t).toArray(c, c.length); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(Array.from({ length: p.length / 3 }, (_, i) => i)); g.computeVertexNormals(); m.pon(g, new Float32Array(c)); m.torno([[0.9, 0], [1.02, 0.03], [1, 0.1], [0.9, 0.08]], '#f3dca8', { y: y - 0.04, sx: w, sz: d, n: 30 }); }
