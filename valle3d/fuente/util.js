// Herramientas comunes: azar con semilla, ruido suave y un «modelador» que junta muchas piezas en una sola geometría.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const semilla = (n) => () => {
  n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
  return n / 4294967296;
};
export const mezcla = (a, b, t) => a + (b - a) * t;
export const tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const paso = (a, b, v) => {
  const t = tope((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const dado = (x, y) => {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** Ruido de valor, de 0 a 1. */
export function ruido(x, y) {
  const i = Math.floor(x), j = Math.floor(y);
  let u = x - i, v = y - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  return mezcla(mezcla(dado(i, j), dado(i + 1, j), u), mezcla(dado(i, j + 1), dado(i + 1, j + 1), u), v);
}
export const fbm = (x, y, n = 4) => {
  let s = 0, a = 0.5, t = 0;
  for (let i = 0; i < n; i++) {
    s += a * ruido(x, y);
    t += a;
    a *= 0.5;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 9.7;
  }
  return s / t;
};
/** Interpola una tabla [[x, y], …] con curvas suaves y sin rebotes. */
export function tabla(p) {
  const n = p.length, m = [];
  const d = p.slice(1).map((q, i) => (q[1] - p[i][1]) / (q[0] - p[i][0]));
  for (let i = 0; i < n; i++) m[i] = i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  return (x) => {
    if (x <= p[0][0]) return p[0][1];
    if (x >= p[n - 1][0]) return p[n - 1][1] + m[n - 1] * (x - p[n - 1][0]);
    let i = 0;
    while (x > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * p[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}

const col = new T.Color();
/** Color de un texto hexadecimal, ya en espacio lineal. */
export const tinta = (c) => new T.Color(c);
export const mezclaColor = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString();

/** Cuánto se redondea todo lo que se modela. En un teléfono, menos (montar.js: `LIGERO`). */
export const obra = { detalle: 1 };
/**
 * Junta piezas de colores en una sola geometría: una llamada de dibujo para todo el pueblo.
 * El color puede ser un texto, un par [abajo, arriba] o una función (x, y, z) → texto.
 */
export class Modelo {
  constructor() {
    this.partes = [];
    this.m = new T.Matrix4();
    this.hueso = 0;
    this.detalle = obra.detalle; // menos de 1 quita cortes a todo lo redondo
  }
  /** Todo lo que se ponga dentro de `f` queda movido, girado y a escala. */
  en({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s }, f) {
    const antes = this.m;
    this.m = antes.clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz)));
    f(this);
    this.m = antes;
    return this;
  }
  redondo(n) {
    return Math.max(5, Math.round(n * this.detalle));
  }
  pon(geo, color, donde = {}) {
    let g = geo.index ? geo : geo.clone();
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    g = g.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const n = g.attributes.position.count, p = g.attributes.position, c = new Float32Array(n * 3);
    if (color instanceof Float32Array) c.set(color);
    else if (typeof color === 'string') {
      col.set(color);
      for (let i = 0; i < n; i++) col.toArray(c, i * 3);
    } else if (Array.isArray(color)) {
      g.computeBoundingBox();
      const { min, max } = g.boundingBox, a = new T.Color(color[0]), b = new T.Color(color[1]);
      for (let i = 0; i < n; i++) col.copy(a).lerp(b, (p.getY(i) - min.y) / (max.y - min.y || 1)).toArray(c, i * 3);
    } else for (let i = 0; i < n; i++) col.set(color(p.getX(i), p.getY(i), p.getZ(i), i)).toArray(c, i * 3);
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    const antes = this.m;
    this.en(donde, () => {
      g.applyMatrix4(this.m);
      if (this.m.determinant() < 0) {
        const ix = g.index.array;
        for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]];
      }
    });
    this.m = antes;
    const h = new Float32Array(n).fill(this.hueso);
    g.setAttribute('hueso', new T.BufferAttribute(h, 1));
    g.morphAttributes = {};
    this.partes.push(g);
    return this;
  }
  caja(w, h, d, color, o) {
    return this.pon(caja(w, h, d), color, o);
  }
  /** Caja con los cantos redondeados: la luz dibuja el borde. */
  bloque(w, h, d, color, o = {}) {
    return this.pon(bloque(w, h, d, o.r ?? Math.min(w, h, d) * 0.16), color, o);
  }
  cil(r0, r1, h, color, o = {}) {
    return this.pon(new T.CylinderGeometry(r1, r0, h, this.redondo(o.n ?? 16), 1, o.abierto ?? false), color, o);
  }
  esfera(r, color, o = {}) {
    return this.pon(new T.SphereGeometry(r, this.redondo(o.n ?? 16), o.m ?? Math.max(4, Math.round((o.n ?? 16) * 0.66 * this.detalle))), color, o);
  }
  torno(puntos, color, o = {}) {
    return this.pon(new T.LatheGeometry(puntos.map(([x, y]) => new T.Vector2(x, y)), this.redondo(o.n ?? 24)), color, o);
  }
  tubo(puntos, r, color, o = {}) {
    const c = new T.CatmullRomCurve3(puntos.map((p) => new T.Vector3(...p)), o.cerrado ?? false);
    const g = new T.TubeGeometry(c, o.tramos ?? puntos.length * 4, 1, o.n ?? 8, o.cerrado ?? false);
    const p = g.attributes.position, n = (o.n ?? 8) + 1, k = p.count / n, q = new T.Vector3();
    for (let i = 0; i < k; i++) {
      const t = i / (k - 1), R = typeof r === 'function' ? r(t) : r;
      c.getPointAt(t, q);
      for (let j = 0; j < n; j++) {
        const a = i * n + j;
        p.setXYZ(a, q.x + (p.getX(a) - q.x) * R, q.y + (p.getY(a) - q.y) * R, q.z + (p.getZ(a) - q.z) * R);
      }
    }
    if (o.tapas !== false && !o.cerrado) {
      for (const t of [0, 1]) {
        const R = typeof r === 'function' ? r(t) : r;
        if (R > 0.001) {
          c.getPointAt(t, q);
          this.pon(new T.SphereGeometry(R, o.n ?? 8, 6), color, { x: q.x, y: q.y, z: q.z });
        }
      }
    }
    return this.pon(g, color, o);
  }
  placa(forma, fondo, color, o = {}) {
    const g = new T.ExtrudeGeometry(forma, { depth: fondo, bevelEnabled: !!o.bisel, bevelSize: o.bisel || 0, bevelThickness: o.bisel || 0, bevelSegments: 2, curveSegments: o.curva ?? 10 });
    return this.pon(g, color, o);
  }
  geometria() {
    const g = mergeGeometries(this.partes, false);
    for (const p of this.partes) p.dispose();
    this.partes = [];
    return g;
  }
}
const guardadas = new Map();
function caja(w, h, d) {
  const k = `c${w},${h},${d}`;
  if (!guardadas.has(k)) guardadas.set(k, new T.BoxGeometry(w, h, d));
  return guardadas.get(k);
}
function bloque(w, h, d, r) {
  const k = `b${w},${h},${d},${r}`;
  if (guardadas.has(k)) return guardadas.get(k);
  r = Math.min(r, w / 2, h / 2, d / 2);
  // Una caja con las orillas llevadas al radio: cantos suaves con pocos triángulos. Lo pequeño lleva un solo corte por canto.
  const n = Math.min(w, h, d) > 1.5 ? 5 : 3, g = new T.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, nn = g.attributes.normal;
  const v = new T.Vector3(), c = new T.Vector3();
  const lleva = (u, L) => {
    const i = Math.round((u + 0.5) * n), s = i < n / 2 ? -1 : 1, e = i < n / 2 ? i : n - i; // 0 canto; el último, la cara
    return s * (L / 2 - (e === 0 ? 0 : e === 1 && n === 5 ? r * 0.42 : r));
  };
  for (let i = 0; i < p.count; i++) {
    v.set(lleva(p.getX(i), w), lleva(p.getY(i), h), lleva(p.getZ(i), d));
    c.set(tope(v.x, -(w / 2 - r), w / 2 - r), tope(v.y, -(h / 2 - r), h / 2 - r), tope(v.z, -(d / 2 - r), d / 2 - r));
    v.sub(c);
    if (v.lengthSq() > 1e-9) {
      v.normalize();
      nn.setXYZ(i, v.x, v.y, v.z);
    }
    p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
  }
  guardadas.set(k, g);
  return g;
}
