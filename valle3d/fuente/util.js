// Herramientas comunes: azar con semilla, ruido suave y un «modelador» que junta muchas piezas en una sola geometría.
import * as T from 'three';
import { tintura } from './tinta.js';
import { CAPAS, capaDe } from './texturas.js';

export const semilla = (n) => () => {
  n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
  return n / 4294967296;
};
export const mezcla = (a, b, t) => a + (b - a) * t;
export const tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** De 0 a 1 arrancando y frenando parejo: acelera hasta `a`, va a la misma velocidad y frena en el último `d`. */
export const arranca = (u, a, d) => { const v = 1 / (1 - (a + d) / 2); return u < a ? (v * u * u) / (2 * a) : u > 1 - d ? 1 - (v * (1 - u) ** 2) / (2 * d) : v * (u - a / 2); };
/** Cuánto cuenta el suelo de más adelante y de más atrás para quien camina: mucho lo que pisa y cada vez menos hasta dos metros, así la cuesta empieza y acaba sin quiebre. (649) */
const CUESTA = Array.from({ length: 21 }, (_, i) => { const d = (i - 10) * 0.2; return [d, Math.cos((d / 2.2) * (Math.PI / 2)) ** 2 / 11]; });
/** A qué altura va quien camina: el filo de un puente o de un entablado se sube como una rampa corta, y no de un salto. `anda`, de 0 (quieto, el suelo exacto) a 1. */
export const rampa = (suelo, x, anda) => { const y = suelo(x); return anda > 0.01 ? mezcla(y, CUESTA.reduce((s, [d, k]) => s + suelo(x + d) * k, 0), anda) : y; };
export const paso = (a, b, v) => {
  const t = tope((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
/** El mayor de los dos, con la esquina redondeada en `k` metros. */
export const suave = (a, b, k) => {
  const h = tope(0.5 + (0.5 * (a - b)) / k);
  return mezcla(b, a, h) + k * h * (1 - h);
};
/** Lo que falta para dar la vuelta por el lado corto, de -π a π. */
const vuelta = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
/**
 * Hacia dónde mira quien anda por el sendero sin voltearse de golpe. `rumbo`: hacia dónde va; `anda`, de 0 (parado, mira a `frente`) a 1. Al subir de espaldas se le ve un poco la cara: el giro
 * se queda corto por los lados y se completa justo atrás. Y si el camino pasa por ahí, sigue girando hacia el mismo lado: con un tope, cambiaba de un hombro al otro en un paso. (659)
 */
export function volteador() {
  let va = null, de = 0;
  return (rumbo, anda, frente) => {
    if (anda < 1e-3) { va = null; return frente; }
    const sale = va === null;
    va = sale ? vuelta(rumbo) : va + vuelta(rumbo - va);
    const w = vuelta(va), q = Math.abs(w), mira = va - (q > 1.4 ? Math.sign(w) * 0.45 * Math.sin((Math.PI * (q - 1.4)) / (Math.PI - 1.4)) : 0);
    if (sale || anda > 0.99) de = 2 * Math.PI * Math.round((mira - frente) / (2 * Math.PI)); // al arrancar y al pararse, por el lado corto
    return mezcla(frente + de, mira, anda);
  };
}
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

/** Color de un texto hexadecimal, ya en espacio lineal. */
export const tinta = (c) => new T.Color(c);
export const mezclaColor = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString();

const tonos = new Map();
/** Los colores se repiten: cada uno se convierte una vez. */
function tono(c) {
  let t = tonos.get(c);
  if (!t) tonos.set(c, (t = new T.Color(c)));
  return t;
}
const giro = new T.Matrix3(), C = new T.Color();
/** La matriz de lo que se pone en `donde`, dentro de `m`. */
const puesta = (m, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s }) => m.clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz)));

/** (690) Lo que mide la pieza `g`, de punta a punta, al cuadrado. */
const talla2 = ({ attributes: { position: { array: P } } }) => {
  let s = 0;
  for (let k = 0; k < 3; k++) { let a = Infinity, b = -Infinity; for (let i = k; i < P.length; i += 3) { if (P[i] < a) a = P[i]; if (P[i] > b) b = P[i]; } s += (b - a) ** 2; }
  return s;
};
// (690) La sombra ligera: al dibujar la sombra de una malla se para donde empieza lo chico, que va al final (`geometria`). Lo que se enseña a trozos (los letreros, las uvas) no lleva `grandes`.
T.Mesh.prototype.onBeforeShadow = (_r, _o, _c, _s, g) => { if (g.userData.grandes) g.setDrawRange(0, g.userData.grandes); };
T.Mesh.prototype.onAfterShadow = (_r, _o, _c, _s, g) => { if (g.userData.grandes) g.setDrawRange(0, Infinity); };
/** (874) En el espejo del agua, `o` se dibuja con otro trozo de su forma, más liviano: con las olas no se nota. `alla` y `aqui`: [desde, cuántos]. El espejo mira solo la capa 0. */
export function masLigeroEnElAgua(o, alla, aqui = [0, Infinity]) {
  o.onBeforeRender = (_r, _e, c, g) => { if (c.layers.mask === 1) g.setDrawRange(...alla); };
  o.onAfterRender = (_r, _e, _c, g) => g.setDrawRange(...aqui);
  o.geometry.setDrawRange(...aqui);
  return o;
}

/** Cuánto se redondea todo lo que se modela. En un teléfono, menos (montar.js: `LIGERO`). */
export const obra = { detalle: 1 };
/**
 * Junta piezas de colores en una sola geometría: una llamada de dibujo para todo el pueblo.
 * El color puede ser un texto, un par [abajo, arriba] o una función (x, y, z) → texto. `de`: de qué es, si en otro mundo cambia de color (tintes.js).
 */
export class Modelo {
  /** @param {string} [de] */
  constructor(de) {
    this.tinte = de ? tintura(de) : null;
    this.partes = [];
    this.chica = 0.4; // lo que mide menos no hace sombra: está en `geometria`
    this.m = new T.Matrix4();
    this.hueso = 0;
    this.pie = null; // (869) a qué altura está el suelo: por ahí suben la tierra y la humedad (texturas.js)
    this.liso = false; // (869) `true`: sin la textura de su material
    this.raso = false; // (864) `true`: lo que se ponga va pegado a otra pieza, que ya hace la sombra
    this.fino = false; // `true`: conserva hasta los cantos más pequeños
    this.detalle = obra.detalle; // menos de 1 quita cortes a todo lo redondo
  }
  /** Todo lo que se ponga dentro de `f` queda movido, girado y a escala. */
  en(donde, f) {
    const antes = this.m;
    this.m = puesta(antes, donde);
    f(this);
    this.m = antes;
    return this;
  }
  /** (864) Lo de `f` va pegado a una pared o encima de algo que ya hace la sombra: se ve igual y no se dibuja dos veces. */
  pegado(f) {
    this.raso = true;
    f(this);
    this.raso = false;
    return this;
  }
  redondo(n) {
    return Math.max(5, Math.round(n * this.detalle));
  }
  /** (506) Escribe la pieza ya en su sitio, de una pasada: antes se copiaba la forma dos veces por pieza, y son miles al abrir. */
  pon(geo, color, donde = {}) {
    this.tonoDe = Array.isArray(color) ? color[0] : typeof color === 'string' ? color : null;
    if (this.tinte) color = this.tinte(color);
    const { position: { array: P }, normal } = geo.attributes, N = normal.array, n = P.length / 3, c = new Float32Array(n * 3), p = new Float32Array(n * 3), l = new Float32Array(n * 3);
    if (color instanceof Float32Array) c.set(color);
    else if (typeof color === 'string') {
      const { r, g, b } = tono(color);
      for (let i = 0; i < c.length; i += 3) { c[i] = r; c[i + 1] = g; c[i + 2] = b; }
    } else if (Array.isArray(color)) {
      const a = tono(color[0]), b = tono(color[1]);
      let abajo = Infinity, arriba = -Infinity;
      for (let i = 1; i < P.length; i += 3) { if (P[i] < abajo) abajo = P[i]; if (P[i] > arriba) arriba = P[i]; }
      const alto = arriba - abajo || 1;
      for (let i = 0; i < c.length; i += 3) {
        const t = (P[i + 1] - abajo) / alto;
        c[i] = a.r + (b.r - a.r) * t; c[i + 1] = a.g + (b.g - a.g) * t; c[i + 2] = a.b + (b.b - a.b) * t;
      }
    } else for (let i = 0; i < n; i++) { const { r, g, b } = tono(color(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], i)); c[i * 3] = r; c[i * 3 + 1] = g; c[i * 3 + 2] = b; }
    const m = puesta(this.m, donde), e = m.elements, k = giro.getNormalMatrix(m).elements;
    for (let i = 0; i < p.length; i += 3) {
      const x = P[i], y = P[i + 1], z = P[i + 2], nx = N[i], ny = N[i + 1], nz = N[i + 2];
      p[i] = e[0] * x + e[4] * y + e[8] * z + e[12];
      p[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
      p[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
      const a = k[0] * nx + k[3] * ny + k[6] * nz, b = k[1] * nx + k[4] * ny + k[7] * nz, d = k[2] * nx + k[5] * ny + k[8] * nz, u = 1 / (Math.sqrt(a * a + b * b + d * d) || 1);
      l[i] = a * u; l[i + 1] = b * u; l[i + 2] = d * u;
    }
    const orden = geo.index ? geo.index.array.slice() : Uint32Array.from({ length: n }, (_, i) => i);
    if (m.determinant() < 0) for (let i = 0; i < orden.length; i += 3) { const a = orden[i]; orden[i] = orden[i + 1]; orden[i + 1] = a; }
    const g = new T.BufferGeometry();
    g.setIndex(new T.BufferAttribute(orden, 1));
    g.setAttribute('position', new T.BufferAttribute(p, 3));
    g.setAttribute('normal', new T.BufferAttribute(l, 3));
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    g.setAttribute('hueso', new T.BufferAttribute(new Float32Array(n).fill(this.hueso), 1));
    if (!this.liso) g.setAttribute('piel', new T.BufferAttribute(this.piel(geo, m, p, c, donde.de), 4, true));
    if (this.raso || donde.sinSombra) g.sinSombra = true;
    this.partes.push(g);
    return this;
  }
  /** (869) De qué es la pieza (`de`; si no se dice, por su color), hacia dónde le corre la veta, sus cantos y a qué altura queda sobre `pie`. */
  piel({ type, attributes: { position: { array: P }, canto, uv } }, { elements: e }, p, c, de) {
    if (this.deOso) {
      const s = new Uint8Array((P.length / 3) * 4), k = this.deOso(this.tonoDe, de ?? this.de, this.hueso === 7 || (this.bordado && this.hueso === 2), this.hueso);
      // (878) Las mangas y los palos llevan la tela y la veta a lo largo de sí mismos, no alrededor del cuerpo: aquí va en qué parte de la vuelta cae cada punto (de 1 a 255; 0, los demás).
      const eje = uv && (this.hueso === 3 || this.hueso === 4 || k[0] === CAPAS.madera) ? { TubeGeometry: 1, LatheGeometry: 0 }[type] : undefined;
      for (let i = 0; i < s.length; i += 4) { s[i] = k[0]; s[i + 1] = k[1]; s[i + 2] = eje === undefined ? 0 : 1 + Math.round(uv.array[i / 2 + eje] * 254); s[i + 3] = 255; }
      return s;
    }
    const s = new Uint8Array((P.length / 3) * 4), casa = this.pie !== null;
    let k = de ? CAPAS[de] : capaDe(C.setRGB(c[0], c[1], c[2]).getHex()), veta = 0;
    if (k === CAPAS.madera || (casa && !de && k === CAPAS.pintura)) {
      let mejor = 0, otra = 0, eje = 1;
      for (let i = 0; i < 3; i++) { let a = Infinity, b = -Infinity; for (let j = i; j < P.length; j += 3) { if (P[j] < a) a = P[j]; if (P[j] > b) b = P[j]; } const l = (b - a) * Math.hypot(e[i * 4], e[i * 4 + 1], e[i * 4 + 2]); if (l > mejor) { otra = mejor; mejor = l; eje = i; } else if (l > otra) otra = l; }
      if (k === CAPAS.pintura && otra > 1.4) k = CAPAS.cal; // una pared, y no un palo pintado
      const [x, y, z] = [0, 1, 2].map((j) => Math.abs(e[eje * 4 + j]));
      veta = y > x && y > z ? 0 : x > z ? 1 : 2;
    }
    for (let i = 0, j = 0; i < s.length; i += 4, j++) { s[i] = k; s[i + 1] = veta; s[i + 2] = canto ? canto.array[j] : 0; s[i + 3] = this.pie === null ? 255 : tope((p[j * 3 + 1] - this.pie) / 2.55) * 255; }
    return s;
  }
  caja(w, h, d, color, o) {
    return this.pon(caja(w, h, d), color, o);
  }
  /** Caja con los cantos redondeados: la luz dibuja el borde. */
  bloque(w, h, d, color, o = {}) {
    // (669) Un canto de menos de cuatro centímetros no se ve y gasta nueve veces más: va de caja, salvo en lo que se mira de cerca (`fino`).
    const r = o.r ?? Math.min(w, h, d) * 0.16;
    return this.pon(r < 0.04 && !this.fino ? caja(w, h, d) : bloque(w, h, d, r), color, o);
  }
  cil(r0, r1, h, color, o = {}) {
    return this.pon(cilindro(r1, r0, h, this.redondo(o.n ?? 16), o.abierto ?? false), color, o);
  }
  esfera(r, color, o = {}) {
    return this.pon(bola(r, this.redondo(o.n ?? 16), o.m ?? Math.max(4, Math.round((o.n ?? 16) * 0.66 * this.detalle))), color, o);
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
          this.pon(bola(R, o.n ?? 8, 6), color, { x: q.x, y: q.y, z: q.z });
        }
      }
    }
    return this.pon(g, color, o);
  }
  placa(forma, fondo, color, o = {}) {
    const g = new T.ExtrudeGeometry(forma, { depth: fondo, bevelEnabled: !!o.bisel, bevelSize: o.bisel || 0, bevelThickness: o.bisel || 0, bevelSegments: 2, curveSegments: o.curva ?? 10 });
    return this.pon(g, color, o);
  }
  /**
   * (690) `chica`: la pieza que mide menos, de punta a punta, se ve igual pero no hace sombra, que a ese tamaño no se nota: 40 cm, o lo que valgan en las medidas de quien la pide. Tampoco la que
   * lleva `sinSombra`, porque debajo tiene otra que ya la hace. `0`: todo hace sombra y las piezas quedan en el orden en que se pusieron.
   */
  geometria(chica = this.chica) {
    const de = this.partes, junta = new T.BufferGeometry();
    this.partes = [];
    let n = 0, m = 0;
    for (const { attributes: a, index } of de) { n += a.position.count; m += index.count; }
    for (const [k, cada] of [['position', 3], ['normal', 3], ['color', 3], ['hueso', 1], ...(this.liso ? [] : [['piel', 4]])]) {
      const todo = new (k === 'piel' ? Uint8Array : Float32Array)(n * cada);
      let v = 0;
      for (const { attributes: a } of de) { todo.set(a[k].array, v); v += a[k].array.length; }
      junta.setAttribute(k, new T.BufferAttribute(todo, cada, k === 'piel'));
    }
    const orden = new (n > 65535 ? Uint32Array : Uint16Array)(m);
    let v = 0;
    const chicas = de.map((g) => chica > 0 && (g.sinSombra || talla2(g) < chica * chica));
    for (const vuelta of [false, true]) {
      let base = 0;
      de.forEach(({ attributes: a, index: { array: x } }, k) => {
        if (chicas[k] === vuelta) for (let i = 0; i < x.length; i++) orden[v++] = x[i] + base;
        base += a.position.count;
      });
      if (!vuelta && v && v < m) junta.userData.grandes = v;
    }
    junta.setIndex(new T.BufferAttribute(orden, 1));
    return junta;
  }
}
/** (690) `junta` es la suma de `de`, en ese orden: lo chico de cada una pasa al final, como en `geometria`. */
export function sombraLigera(junta, de) {
  if (!de.some((g) => g.userData.grandes)) return junta;
  const x = junta.index.array, orden = x.slice();
  let v = 0;
  for (const chico of [false, true]) {
    let ini = 0;
    for (const { index: { count: n }, userData: { grandes = n } } of de) {
      const trozo = chico ? x.subarray(ini + grandes, ini + n) : x.subarray(ini, ini + grandes);
      orden.set(trozo, v);
      v += trozo.length;
      ini += n;
    }
    if (!chico) junta.userData.grandes = v;
  }
  junta.index.array.set(orden);
  return junta;
}
/** (810) Una lista que recuerda solo las `n` últimas cosas que se usaron: la tele se queda abierta días enteros, y lo de cada día se quedaba para siempre. @param {number} n */
export function recientes(n) {
  const m = new Map();
  return {
    /** @param {any} k */ get(k) { const v = m.get(k); if (v !== undefined) { m.delete(k); m.set(k, v); } return v; },
    /** @param {any} k @param {any} v */ set(k, v) { m.delete(k); m.set(k, v); if (m.size > n) m.delete(m.keys().next().value); return v; },
  };
}
const guardadas = new Map();
/** Una forma que se repite se hace una vez. */
const guarda = (k, haz) => {
  let g = guardadas.get(k);
  if (!g) guardadas.set(k, (g = haz()));
  return g;
};
/** Con el valle ya armado sobran: lo que llegue después las vuelve a hacer. */
export const olvida = () => { guardadas.clear(); tonos.clear(); };
const caja = (w, h, d) => guarda(`c${w},${h},${d}`, () => new T.BoxGeometry(w, h, d));
const cilindro = (a, b, h, n, abierto) => guarda(`l${a},${b},${h},${n},${abierto}`, () => new T.CylinderGeometry(a, b, h, n, 1, abierto));
const bola = (r, n, m) => guarda(`e${r},${n},${m}`, () => new T.SphereGeometry(r, n, m));
function bloque(w, h, d, r) {
  const k = `b${w},${h},${d},${r}`;
  if (guardadas.has(k)) return guardadas.get(k);
  r = Math.min(r, w / 2, h / 2, d / 2);
  // Una caja con las orillas llevadas al radio: cantos suaves con pocos triángulos. Lo pequeño lleva un solo corte por canto.
  const n = Math.min(w, h, d) > 1.5 ? 5 : 3, g = new T.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, nn = g.attributes.normal, canto = new Uint8Array(p.count);
  const v = new T.Vector3(), c = new T.Vector3();
  const lleva = (u, L) => {
    const i = Math.round((u + 0.5) * n), s = i < n / 2 ? -1 : 1, e = i < n / 2 ? i : n - i; // 0 canto; el último, la cara
    return s * (L / 2 - (e === 0 ? 0 : e === 1 && n === 5 ? r * 0.42 : r));
  };
  for (let i = 0; i < p.count; i++) {
    canto[i] = [p.getX(i), p.getY(i), p.getZ(i)].filter((q) => Math.abs(q) > 0.499).length > 1 ? 255 : 0; // (869) por donde se gasta
    v.set(lleva(p.getX(i), w), lleva(p.getY(i), h), lleva(p.getZ(i), d));
    c.set(tope(v.x, -(w / 2 - r), w / 2 - r), tope(v.y, -(h / 2 - r), h / 2 - r), tope(v.z, -(d / 2 - r), d / 2 - r));
    v.sub(c);
    if (v.lengthSq() > 1e-9) {
      v.normalize();
      nn.setXYZ(i, v.x, v.y, v.z);
    }
    p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
  }
  g.setAttribute('canto', new T.BufferAttribute(canto, 1));
  guardadas.set(k, g);
  return g;
}
