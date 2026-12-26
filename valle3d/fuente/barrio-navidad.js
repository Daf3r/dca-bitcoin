// (631) La calle nueva en Navidad: luces en los aleros de cada casa ya terminada, una corona en su puerta, una tira entre dos faroles y el árbol de los años encendido.
// Las piezas son las mismas de la plaza (navidad.js); aquí va solo dónde. Se arma el primer día de Navidad que haga falta.
import * as T from 'three';
import { EMPINA } from './aldea.js';
import { ARBOL, CASAS, enCasa, FAROLES, pisoDe } from './barrio-plano.js';
import { ramos, talla } from './barrio-obras.js';
import { mate } from './materiales.js';
import { COLORES, corona, luces, tira } from './navidad.js';
import { altura } from './terreno.js';
import { Modelo, semilla } from './util.js';

/** Dónde está la puerta de cada casa, a lo ancho, y a qué altura va su corona. @type {Record<string, [number, number]>} */
const PUERTA = { costura: [-1.5, 1.35], floristeria: [1.6, 1.35], familia: [0, 1.35], relojeria: [0, 1.4], clinica: [0, 1.45], radio: [-1.1, 1.3] };

/** @param {{ hecha: (c: any) => boolean, calle: boolean, anios: number }} op `hecha`: si esa casa ya está terminada */
export function calleDeNavidad({ hecha, calle, anios }) {
  const m = new Modelo(), lu = [], G = new T.Group();
  CASAS.forEach((c, i) => {
    if (!hecha(c)) return;
    const y = pisoDe(c), F = c.d / 2, alero = c.quiosco ? [2.1, 2.98, 2.9] : c.k === 'relojeria' ? [2.05, 2.72, F + 0.3] : [c.w / 2 + 0.24, c.h - (0.42 * c.alto * EMPINA) / F - 0.16, F + 0.47], en = (s) => { const [x, z] = enCasa(c, s * alero[0], alero[2]); return [x, y + alero[1], z]; };
    tira(m, lu, en(-1), en(1), 0.06, 0.5, 0.1, i);
    const [u, alto] = PUERTA[c.k] ?? (c.k === 'casa' ? [c.semi % 2 ? 0 : -1.4, 1.3] : []);
    if (alto) { const [x, z] = enCasa(c, u, F + 0.16); corona(m, x, y + alto, z, c.ry, 0.33); }
  });
  if (calle) { const p = [FAROLES[5], FAROLES[6]].map(([x, z]) => [x, altura(x, z) + 4.05, z]); tira(m, lu, p[0], p[1], 0.32, 0.72, 0.12, 2); }
  if (anios) {
    const k = talla(anios), l = ramos(anios), [X, Z] = ARBOL, Y = altura(X, Z), az = semilla(1225);
    for (const [i, [x, y, z, s]] of l.entries()) for (let j = 0, n = Math.round(9 * s * Math.min(1.3, k)); j < n; j++) {
      const a = az() * 6.283, h = -0.45 + 1.2 * az(), q = Math.sqrt(Math.max(0, 1 - h * h)), r = s * 1.05, P = [x + Math.sin(a) * q * r, y + h * r, z + Math.cos(a) * q * r];
      if (h < 1 && !l.some(([b, c, d, e], o) => o !== i && Math.hypot(P[0] - b, P[1] - c, P[2] - d) < e * 1.02)) lu.push([X + P[0] * k, Y + P[1] * k, Z + P[2] * k, 0.07 + 0.02 * Math.min(2, k), COLORES[(i + j) % 5]]);
    }
  }
  if (!lu.length) return null;
  const a = new T.Mesh(m.geometria(), mate());
  G.add(a, luces(lu));
  G.traverse((o) => o.layers.set(1)); // no salen en el agua
  return G;
}
