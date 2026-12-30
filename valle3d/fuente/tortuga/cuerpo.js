// (841) Con qué se arma el cuerpo de una tortuga grande: la mamá (tortuga.js) y su cría (cria-forma.js).
import * as T from 'three';
import { alDerecho, ARO, manta } from './pellejo.js';
import { mezcla, tope } from './util.js';

/** Junta las piezas del cuerpo en una sola malla. Cada punto lleva su color y su `cuero`: [a lo largo, a lo ancho, cuántas escamas, a quién obedece]. */
export class Cuerpo {
  /** `peso(x, y, z)`: a quién obedece un punto, si la pieza no lo dice. */
  constructor(peso = (_x, _y, _z) => 0) { this.g = []; this.m = new T.Matrix4(); this.peso = peso; }
  en(donde, f) { const a = this.m; this.m = a.clone().multiply(new T.Matrix4().compose(new T.Vector3(donde.x ?? 0, donde.y ?? 0, donde.z ?? 0), new T.Quaternion().setFromEuler(new T.Euler(donde.rx ?? 0, donde.ry ?? 0, donde.rz ?? 0, 'YXZ')), new T.Vector3(donde.s ?? donde.sx ?? 1, donde.s ?? donde.sy ?? 1, donde.s ?? donde.sz ?? 1))); f(); this.m = a; }
  /** `piel(i)` → [u, v, escamas], y si quiere, a quién obedece; `cierra(i)`, en los párpados: 10 más lo que gira al cerrarse, y el signo dice cuál (respira.js). */
  pon(geo, color, { piel = () => [0, 0, 0], cierra = null } = {}) {
    const g = geo.index ? geo : geo.setIndex([...Array(geo.attributes.position.count).keys()]), n = g.attributes.position.count, c = color instanceof Float32Array ? color : new Float32Array(n * 3), s = new Float32Array(n * 4);
    if (c !== color) { const k = new T.Color(color); for (let i = 0; i < n; i++) k.toArray(c, i * 3); }
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(this.m); const p = g.attributes.position; for (let i = 0; i < n; i++) { const [a, b, e, w] = piel(i); s.set([a, b, e, w ?? this.peso(p.getX(i), p.getY(i), p.getZ(i))], i * 4); }
    g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('cuero', new T.BufferAttribute(s, 4)); g.setAttribute('cierra', new T.BufferAttribute(Float32Array.from({ length: n }, (_, i) => cierra?.(i) ?? 0), 1)); this.g.push(g);
  }
  esfera(r, color, donde, { n = 16, ...o } = {}) { this.en(donde, () => this.pon(new T.SphereGeometry(r, n, Math.round(n * 0.66)), color, o)); }
  malla(material) {
    const n = this.g.reduce((s, g) => s + g.attributes.position.count, 0), q = this.g.reduce((s, g) => s + g.index.count, 0), G = new T.BufferGeometry(), ix = new (n > 65535 ? Uint32Array : Uint16Array)(q);
    for (const [k, w] of [['position', 3], ['normal', 3], ['color', 3], ['cuero', 4], ['cierra', 1]]) { const a = new Float32Array(n * w); let v = 0; for (const g of this.g) { a.set(g.attributes[k].array, v); v += g.attributes[k].array.length; } G.setAttribute(k, new T.BufferAttribute(a, w)); }
    let v = 0, b = 0; for (const g of this.g) { for (const i of g.index.array) ix[v++] = i + b; b += g.attributes.position.count; } G.setIndex(new T.BufferAttribute(ix, 1));
    const o = new T.Mesh(G, material), todo = G.index, poco = new T.BufferAttribute(new ix.constructor(this.paraLaSombra()), 1);
    // La sombra de algo tan grande no necesita cada escama: va con uno de cada dos cortes, y son sesenta mil triángulos menos. (detalle.js puede cambiarle la forma: esa otra se deja como está.)
    o.onBeforeShadow = (_r, _o, _c, _s, g) => { if (g === G) g.index = poco; };
    o.onAfterShadow = (_r, _o, _c, _s, g) => { if (g === G) g.index = todo; };
    return o;
  }
  /** Los triángulos de cada malla de filas por columnas, saltando uno de cada dos cortes. Donde hay pocos no se salta ninguno: los pétalos del borde echan su sombra a ondas sobre la barriga. */
  paraLaSombra() {
    const L = []; let b = 0;
    for (const g of this.g) {
      const x = g.index.array, [F, C] = g.userData.malla ?? [0, 0], n = g.attributes.position.count, de = C > 11 ? 2 : 1, dj = F > 8 ? 2 : 1;
      if (!F || n !== F * (C + 1)) for (const i of x) L.push(i + b);
      else for (let i = 0; i < C; i += de) for (let j = 0; j < F - 1; j += dj) {
        const i2 = Math.min(C, i + de), j2 = Math.min(F - 1, j + dj), [p, q, r, s] = [[i, j], [i2, j], [i, j2], [i2, j2]].map(([u, v]) => u * F + v + b), k = (i * (F - 1) + j) * 6, suma = x[k] === i * F + j && x[k + 1] === (i + 1) * F + j;
        L.push(...(suma ? [p, q, r, r, q, s] : [p, r, q, r, s, q]));
      }
      b += n;
    }
    return L;
  }
}
export const tinte = (a, b, k) => `#${new T.Color(a).lerp(new T.Color(b), tope(k)).getHexString()}`;
/** Una placa redondeada que descansa en la piel: ahí queda lisa y con su canto. `M4` la pone; `a` y `b`, su medio largo y su medio ancho; `cae`, cuánto se dobla con lo que lleva debajo. */
export function placaDePiel(c, M4, a, b, color, canto, { n = 6, alto = 0.24, giro = 0, cae = 0 } = {}) {
  const F = [[1.03, -0.5], [1, 0.3], [0.9, 0.75], [0.62, 1], [0.01, 1.08]], Q = 24, g = manta(F.length, Q, (i, l) => { const t = (i / Q) * ARO + giro, k = Math.cos(Math.PI / n) / Math.cos(((((t - giro) % (ARO / n)) + ARO / n) % (ARO / n)) - Math.PI / n), r = mezcla(1, k, 0.62) * F[l][0]; return [Math.cos(t) * r * a, F[l][1] * alto - (cae && ((r * a) ** 2 * Math.cos(t) ** 2 + (r * b) ** 2 * Math.sin(t) ** 2) * cae), Math.sin(t) * r * b, l < 2 ? canto : color]; });
  alDerecho(g[0], (i) => (i % F.length > 2 ? { x: 0, y: 1, z: 0 } : null)); cose2(g[0], F.length, Q); g[0].applyMatrix4(M4);
  // Cada escudo cuenta sus anillos desde su centro, como una placa del carey, pero sin la miel (-0.75: pellejo.js).
  const id = (escudos = (escudos + 1) % 97) * 10; c.pon(...g, { piel: (i) => { const t = (Math.floor(i / F.length) / Q) * ARO, r = Math.min(1, F[i % F.length][0]); return [id + Math.cos(t) * r, Math.sin(t) * r, -0.75]; } });
}
let escudos = 0;
/** Cose el principio y el final de una manta que da la vuelta por columnas. */
export function cose2(g, filas, cols) { const N = g.attributes.normal; for (let j = 0; j < filas; j++) { const a = j, b = cols * filas + j, v = [0, 1, 2].map((k) => N.array[a * 3 + k] + N.array[b * 3 + k]), L = Math.hypot(...v) || 1; for (const q of [a, b]) N.setXYZ(q, v[0] / L, v[1] / L, v[2] / L); } }
