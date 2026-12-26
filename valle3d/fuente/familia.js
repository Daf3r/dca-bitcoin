// (574) El osito de cada quien, en el valle: su vecino se viste del color que escogió y la puerta de su casa se pinta igual. No añade nada que dibujar:
// la ropa es otra piel del mismo oso y la puerta, otro color de los mismos vértices de la malla del pueblo.
import * as T from 'three';
import { tonoDe } from '../../app/static/ositos-familia.js';
import { tela } from './tinta.js';
import { mezclaColor } from './util.js';

/** El tono de su puerta: el de la ropa que escogió o, con la de siempre, el que su osito lleva en este mapa. */
const suTono = (o) => (o.ropa === 'suya' ? tela(o.quien, tonoDe(o)) : tonoDe(o));
/** Las partes de una puerta (`pueblo.js: puerta`): el marco, la hoja y las tres juntas de las tablas. */
const HOJA = 1, JUNTAS = [2, 3, 4], MARCO = 0, c = new T.Color(), a = new T.Vector3(), rayo = new T.Raycaster();

/**
 * @param {{ todos: any[] }} osos
 * @param {{ malla: T.Mesh, puertas: Record<string, { partes: [number, number][], en: number[] }> }} pueblo
 */
export function familia(osos, { malla, puertas }) {
  const color = /** @type {T.BufferAttribute} */ (malla.geometry.attributes.color), vestidos = new Map(), pintadas = new Map(), suyos = {};
  let puesta = '';
  const pinta = ([de, a], tono) => { c.set(tono); for (let i = de; i < a; i++) color.setXYZ(i, c.r, c.g, c.b); };
  return {
    /** La familia de hoy: `[{ quien, ropa, casa }]`. Lo que ya nadie escoge vuelve a ser lo de siempre. */
    pon(l = []) {
      const clave = l.map((o) => [o.quien, o.ropa, o.casa]).join(';');
      if (clave === puesta) return;
      puesta = clave;
      for (const s of osos.todos) {
        const o = l.find((x) => x.quien === s.quien), ropa = o && o.ropa !== 'suya' ? `${s.quien}~${o.ropa}` : s.quien;
        if ((vestidos.get(s.quien) ?? s.quien) !== ropa) { s.cambia(ropa); vestidos.set(s.quien, ropa); }
      }
      for (const [k, d] of pintadas) color.array.set(d, puertas[k].partes[0][0] * 3);
      pintadas.clear();
      for (const [k, { partes: P }] of Object.entries(puertas)) {
        const [uno, dos] = suyos[k] = l.filter((o) => o.casa === k);
        if (!uno) continue;
        pintadas.set(k, color.array.slice(P[0][0] * 3, P.at(-1)[1] * 3));
        pinta(P[HOJA], suTono(uno));
        for (const i of JUNTAS) pinta(P[i], mezclaColor(suTono(uno), '#1a0d08', 0.4));
        if (dos) pinta(P[MARCO], suTono(dos)); // si viven dos, la hoja es de uno y el marco, del otro
      }
      color.needsUpdate = true;
    },
    /** La casa cuya puerta está en ese punto de la pantalla, si se ve: `casa:rosada`. `en`: de un punto del valle a la pantalla; `radio`: lo que mide allí un metro. */
    toca(x, y, cam, en, radio) {
      for (const [k, { en: p }] of Object.entries(puertas)) {
        if (!suyos[k]?.length) continue;
        const [px, py] = en(a.set(...p));
        if (a.set(...p).project(cam).z > 1 || Math.hypot(px - x, (py - y) * 0.7) > Math.max(12, radio(a.set(...p)) * 0.8)) continue;
        const d = a.set(...p).distanceTo(cam.position);
        rayo.set(cam.position, a.sub(cam.position).normalize());
        if ((rayo.intersectObject(malla)[0]?.distance ?? d) > d - 1) return `casa:${k}`;
      }
      return null;
    },
    donde: (k) => puertas[k.slice(5)]?.en,
  };
}
