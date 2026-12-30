// (661) El agua del mundo remendado: el río de siempre, que aquí nace en el regazo del rey y baja por el pliegue de en medio de la capa. Lo pide ladera.js.
import * as T from 'three';
import { AGUA as VELOS, deAgua, juntas, unSoloRio } from './caidas.js';
import { DE_HILO, sujeta, tira } from './agua-hilo.js';
import { rio as rioDelValle } from './camino.js';
import { MALLA } from './capa.js';
import { altura, rioBajo } from './terreno.js';
import { mezcla, paso, semilla } from './util.js';

const AGUA = { cabeza: DE_HILO.cabeza, vertice: VELOS.vertice.replace('vMundo = p;', `${DE_HILO.vertice} vMundo = p;`), color: `float hilo = 0.; ${VELOS.color.replace('if (cae > .01) {', `${DE_HILO.color}\n      if (cae > .01) {`).replace(/$/, `\n      ${DE_HILO.luz}`)}` };
/** (879) La caída del regazo: once cabos de lana que salen del mar tejido, bajan juntos por el escalón, se abren y acaban cada uno donde quiere, sujetos a la tela con puntadas. Van sobre la
 * malla que se dibuja (`MALLA`) y no sobre la forma: en el escalón se llevan medio metro, y ahí se hundía. */
function fleco() {
  const { P, I } = MALLA, L = [], cara = [], az = semilla(31), n = 34, { max, sin } = Math, agrega = (p, uv, t, ix) => L.push(deAgua(p, uv, Array(p.length / 3).fill(t), ix));
  for (let i = 0; i < I.length; i += 3) { const v = [0, 1, 2].map((j) => P.slice(I[i + j] * 3, I[i + j] * 3 + 3)); if (v.some(([x, y, z]) => x > 21 && x < 33 && z > 17 && z < 36 && y < 24)) cara.push(v.flat()); }
  const alto = (x, z) => { let m = -9; for (const [a, b, c, d, e, f, g, h, i] of cara) { const D = (f - i) * (a - g) + (g - d) * (c - i), u = ((f - i) * (x - g) + (g - d) * (z - i)) / D, v = ((i - c) * (x - g) + (a - g) * (z - i)) / D; if (u >= 0 && v >= 0 && u + v <= 1) m = max(m, b * u + e * v + h * (1 - u - v)); } return m; };
  for (let k = 0; k < 11; k++) {
    // Por fuera del canto: en el escalón, la tela de un poco más arriba manda.
    const u = k / 5 - 1, z0 = 18.6 + az(), z1 = 27.6 + az() * 5.2 - u * u * 1.4, fin = 26.9 + u * 2.3 + az() - 0.5, p = [], uv = [], ix = [], en = (z) => { const x = mezcla(27 + u * 1.45, fin, paso(23, z1, z) ** 1.4) + 0.13 * sin(z * 1.4 + k * 2.3) * paso(22, 26, z); return [x, max(alto(x, z), alto(x, z - 0.15) - 0.1, alto(x, z - 0.32) - 0.5)]; };
    let v = k * 1.7;
    for (let i = 0; i <= n; i++) {
      const z = i < 4 ? mezcla(z0, 20, i / 4) : i < 18 ? mezcla(20, 22.8, (i - 4) / 14) : mezcla(22.8, z1, (i - 18) / 16), t = (z - z0) / (z1 - z0), [x, y] = en(z), w = mezcla(0.21, 0.15, t) * paso(0, 0.06, t) * paso(1.02, 0.9, t) + 0.015;
      if (i) v += Math.hypot(y - p.at(-14), z - p.at(-13));
      for (let j = 0; j < 5; j++) { const s = j / 2 - 1; p.push(x + s * w, y + 0.18 - 0.12 * s * s - 0.3 * paso(0.05, 0, t), z); uv.push(u * 0.68 + s * 0.07, v); if (i < n && j < 4) { const q = i * 5 + j; ix.push(q, q + 5, q + 1, q + 1, q + 5, q + 6); } }
    }
    agrega(p, uv, -1, ix);
    for (const a of [0.55, 1.7 + az(), 3.6 + az() * 1.5]) { const z = z1 - a, [x, y] = en(z), e = new T.IcosahedronGeometry(1, 1), A = e.attributes.position.array, N = [...A]; if (z < 24.5) continue; e.scale(0.27, 0.075, 0.055).rotateY((az() - 0.5) * 0.9).translate(x, y + 0.19, z); agrega([...A], N.filter((_, q) => q % 3 < 2), -2, N.slice(0, N.length / 3).map((_, q) => q)); }
  }
  return L;
}
export function rio() {
  const G = rioDelValle({ agua: AGUA, gradas: tira, penas: (q) => sujeta(q, rioBajo, altura) }), m = G.children[0].material;
  G.add(new T.Mesh(juntas(fleco()), m));
  unSoloRio(G, m);
  return G;
}
