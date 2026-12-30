// (876) Lo que comparten los trenes de los tres mapas: la rueda de radios, las bielas, la caja de un vagón con sus ventanas de verdad y quien va asomado. Cada mapa arma el suyo con
// esto en `tren-vestido.js`. Medidas en metros, hacia adelante en +x, con el riel en y = 0; lo que rueda va en su propia pieza (tren.js la gira a la par de lo que avanza).
//
// Cada pieza se hace de dos maneras con las mismas instrucciones: la de cerca, con todo, y la de lejos, donde lo que no llega a verse no se pone. En la portada un metro del tren son diez puntos de
// la pantalla: un remache, un balaustre o un pliegue de la cortina no se ven, y pesaban lo que media plaza. Cuál se dibuja lo decide tren.js por lo cerca que esté quien mira.
import * as T from 'three';
import { TOMA } from './gestos.js';
import { conMenos, oso, PRENDAS } from './osos.js';
import { CAPAS } from './texturas.js';
import { Modelo } from './util.js';

const { PI, abs, cos, hypot, max, min, round, sin } = Math;
/** `lejos`: lo que se arme ahora es para verse de lejos. */
export const nivel = { lejos: false };
const V0 = new T.Vector3();
class Lejos extends Modelo {
  constructor() { super(); this.lejos = true; }
  redondo(n) { return max(4, min(9, round(n * 0.34))); }
  pon(g, c, o = {}) {
    if (!g.boundingBox) g.computeBoundingBox();
    const s = o.s ?? 1, [a, b] = g.boundingBox.getSize(V0).multiply({ x: s * (o.sx ?? 1), y: s * (o.sy ?? 1), z: s * (o.sz ?? 1) }).toArray().map(abs).sort((x, y) => y - x);
    return a < 0.17 || b < 0.042 ? this : super.pon(g, c, b < 0.2 && g.index?.count > 72 ? { ...o, sinSombra: true } : o); // un palito no llega a dos puntos y su sombra no se ve: la hacen los de pocas caras, que casi no cuestan (la moldura de todo un vagón)
  }
  bloque(w, h, d, c, o) { return this.caja(w, h, d, c, o); }
  esfera(r, c, o = {}) { return super.esfera(r, c, { ...o, m: 4 }); }
  torno(p, c, o = {}) { const g = max(...p.map(([r]) => r)), q = p.length - 1; return super.torno(q < 4 ? p : p.filter((_, i) => !i || i === q || (g > 0.09 ? i % 2 === 0 : p[i][0] === g && p.findIndex(([r]) => r === g) === i)), c, o); }
  tubo(p, r, c, o = {}) { return super.tubo(p, r, c, { ...o, n: 3, tramos: min(o.tramos ?? 9, max(1, round(p.length * 1.3))), tapas: false }); }
  placa(f, d, c, o = {}) { return super.placa(f, d, c, { ...o, bisel: 0, curva: min(3, o.curva ?? 3) }); }
}
export const pieza = () => (nivel.lejos ? new Lejos() : new Modelo());
/** Lo de `f` deja pasar la luz de adentro (una cortina, un vidrio): `k`, cuánta. Lo lee `alumbra`. */
export const cala = (m, k, f) => { const h = m.hueso; m.hueso = k; f(m); m.hueso = h; return m; };
/** Cuánto relumbra lo de `f`: 1, lo que cualquier metal; 2, uno pulido; 3, un espejo gastado. */
export const lustre = (m, k, f) => { const n = m.partes.length; f(m); for (const { attributes: { hueso: { array: a } } } of m.partes.slice(n)) for (let i = 0; i < a.length; i++) a[i] = k + (a[i] % 1); return m; };
/** Lo que brilla y lo que se alumbra desde adentro. `hueso` lleva las dos cosas: lo entero, cuánto relumbra; lo que sobra, cuánta luz de las lámparas le llega (`alumbra`). */
export const TROZOS = {
  cabezaV: 'attribute float hueso; varying float vCala;', vertice: 'vCala = hueso;',
  cabeza: 'varying float vCala;',
  brillo: `{ float lu = floor(vCala), ti = max(0., (vCala - lu - .05)/.9);
    if (lu > .5) { // el cielo que refleja: claro arriba, una franja donde se junta con la tierra, y abajo, la sombra; corre por la lámina al pasar el tren
      vec3 nT = normalize((vec4(normal, 0.)*viewMatrix).xyz), re = reflect(normalize(vMundo - cameraPosition), nT);
      float cie = smoothstep(-.05, .75, re.y), fra = exp(-pow((re.y - .16)*6.5, 2.)), fi = lu > 2.5 ? 1. : lu > 1.5 ? .62 : .3;
      outgoingLight *= mix(1., .74 + .42*cie, fi); outgoingLight += (diffuseColor.rgb*.5 + .12)*fra*fi*mix(vec3(.62,.60,.54), vec3(.10,.13,.22), uNoche); }
    outgoingLight = mix(outgoingLight, outgoingLight*.8 + diffuseColor.rgb*vec3(3., 1.85, .86)*ti + vec3(.30,.15,.045)*ti*ti, smoothstep(.12, .6, uFaroles)*smoothstep(0., .12, ti)); }`,
};
/**
 * La luz de las lámparas, puesta en cada punto de la pieza. `focos`: [x, y, z, hasta dónde llega, cuánta, y para una ventana, su media anchura, su media altura y hacia qué lado]. Los de adentro
 * alumbran lo que tienen delante y atraviesan lo que se deja (`cala`); una ventana alumbra su marco y se riega un poco por la pared de afuera.
 */
export function alumbra(g, focos = []) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, h = g.attributes.hueso.array, piel = g.attributes.piel?.array;
  for (let i = 0; i < h.length; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nz = N[i * 3 + 2], pasa = h[i] % 1, lu = Math.floor(h[i]) || (piel?.[i * 4] === CAPAS.metal ? 1 : 0);
    let luz = 0;
    for (const [fx, fy, fz, al, k, mw, mh, l] of focos) {
      if (l) { // de una ventana hacia afuera
        if (pasa || z * l < fz * l - 0.09 || (nz * l < -0.4 && z * l > fz * l)) continue;
        luz += k * max(0, 1 - hypot(max(0, abs(x - fx) - mw), max(0, abs(y - fy) - mh), max(0, z * l - fz * l - 0.1)) / al) ** 2;
      } else {
        const dx = fx - x, dy = fy - y, dz = fz - z, d = hypot(dx, dy, dz) || 1e-3, a = max(0, 1 - d / al);
        luz += k * a * a * (pasa || 0.22 + 0.78 * max(0, (N[i * 3] * dx + N[i * 3 + 1] * dy + nz * dz) / d));
      }
    }
    h[i] = lu + 0.05 + 0.9 * min(1, luz);
  }
  return g;
}
export const HOLLIN = '#262a33', ACERO = '#59616c', LATON = '#b98d42', LATON_V = '#8a6a34';
/** Donde pisa la rueda, y por dónde andan las bielas. */
export const TROCHA = 0.56;

/** Las dos ruedas de un eje, de una pieza: llanta con pestaña, radios que se afinan, cubo y, si mueve bielas, contrapeso y muñón. */
export function eje(r, { n = 8, llanta = ACERO, rayo = '#b8442e', cubo = LATON, an = 0.1, brazo = 0, cortes = 20 } = {}) {
  const m = pieza();
  m.cil(0.05, 0.05, TROCHA * 2, HOLLIN, { rx: PI / 2, n: 6, de: 'metal' });
  for (const l of [-1, 1]) m.en({ z: TROCHA * l }, () => {
    m.torno([[r * 0.84, -an / 2], [r, -an / 2], [r, an / 2], [r * 0.84, an / 2], [r * 0.84, -an / 2]], llanta, { rx: PI / 2, n: cortes, de: 'metal' });
    m.torno([[r * 0.8, -an * 0.36], [r * 0.87, -an * 0.36], [r * 0.87, an * 0.36], [r * 0.8, an * 0.36]], rayo, { rx: PI / 2, n: cortes, de: 'pintura' });
    for (let k = 0; k < n; k++) { const a = (k / n) * PI * 2 + 0.2; m.caja(r * 0.72, 0.034 + r * 0.05, an * 0.4, rayo, { x: cos(a) * r * 0.48, y: sin(a) * r * 0.48, rz: a, de: 'pintura' }); }
    m.cil(r * 0.17, r * 0.2, an * 1.5, cubo, { rx: PI / 2, n: 9, de: 'metal' });
    if (!brazo) return;
    // El contrapeso, del lado contrario al muñón de la biela.
    const a0 = l > 0 ? PI : PI / 2, f = new T.Shape();
    f.absarc(0, 0, r * 0.82, a0 - 0.62, a0 + 0.62, false); f.lineTo(cos(a0 + 0.5) * r * 0.5, sin(a0 + 0.5) * r * 0.5); f.lineTo(cos(a0 - 0.5) * r * 0.5, sin(a0 - 0.5) * r * 0.5);
    m.placa(f, an * 0.6, rayo, { z: -an * 0.3, curva: 5, de: 'pintura' });
    m.cil(0.045, 0.045, 0.24, ACERO, { x: -cos(a0) * brazo, y: -sin(a0) * brazo, z: 0.09 * l, rx: PI / 2, n: 7, de: 'metal' });
  });
  return m;
}
/** Una biela de `l` metros, del muñón (en 0, 0) hacia `+x`: con sus dos ojos y su canal. */
export function biela(l, z, c = '#8d96a1', g = 0.05) {
  const m = pieza();
  m.caja(l, 0.075, g, c, { x: l / 2, z, de: 'metal' }).caja(l - 0.2, 0.026, g + 0.012, ACERO, { x: l / 2, z, de: 'metal' });
  for (const x of [0, l]) m.cil(0.085, 0.085, g + 0.03, LATON, { x, z, rx: PI / 2, n: 9, de: 'metal' });
  return m;
}
/** El émbolo que entra y sale del cilindro, con su cruceta. */
export function embolo(l, z) {
  const m = pieza();
  return m.cil(0.028, 0.028, l, '#aeb6bf', { x: l / 2, z, rz: PI / 2, n: 6, de: 'metal' }).bloque(0.16, 0.15, 0.1, ACERO, { z, r: 0.02, de: 'metal' });
}
/** Remaches: cabecitas de ocho caras. `l`, dónde: [x, y, z, hacia dónde salen]. */
const CLAVO = new T.OctahedronGeometry(1, 0);
export function remaches(m, l, r = 0.024, c = LATON_V) { m.pegado(() => { for (const [x, y, z] of l) m.pon(CLAVO, c, { x, y, z, s: r, de: 'metal' }); }); return m; }
/** Una fila de remaches entre dos puntos. */
export const fila = ([a, b, c], [d, e, f], n) => Array.from({ length: n }, (_, i) => { const k = n > 1 ? i / (n - 1) : 0; return [a + (d - a) * k, b + (e - b) * k, c + (f - c) * k]; });
/** El enganche con su gancho, y los dos topes. */
export function engancha(m, x, l, { y = 0.6, tope = LATON, fierro = HOLLIN } = {}) {
  m.caja(0.34, 0.09, 0.12, fierro, { x: x + 0.13 * l, y, de: 'metal' }).pon(new T.TorusGeometry(0.075, 0.026, 5, 9), ACERO, { x: x + 0.3 * l, y, rx: PI / 2, de: 'metal' });
  for (const z of [-0.42, 0.42]) m.cil(0.05, 0.05, 0.16, fierro, { x: x + 0.05 * l, y, z, rz: PI / 2, n: 7, de: 'metal' }).cil(0.105, 0.105, 0.035, tope, { x: x + 0.14 * l, y, z, rz: PI / 2, n: 10, de: 'metal' });
}
/** Dónde va la puerta: lo de siempre (forasteros.js la abre y la cierra). */
export const PUERTA = 1.28, HP = PUERTA / 2;
/** Una cortina de pliegues, de `w` por `h`, colgada en `y` (su orilla de arriba) y mirando hacia `l`. Deja pasar la luz de adentro. `ondas`, cuántos pliegues; `abre`, cuánto se recoge abajo. */
export function visillo(m, x, y, z, w, h, l, c, { ondas = 5, hondo = 0.018, cala: k = 0.85, vuelo = 0.035, orla = null } = {}) {
  const n = m.lejos ? 1 : ondas * 4, V = m.lejos ? [0, 1] : orla ? [0, 0.3, 0.6, 0.87, 0.871, 0.935, 0.936, 1] : [0, 0.3, 0.65, 1], f = V.length - 1, P = [], I = [], C = [], base = new T.Color(c).multiplyScalar(m.lejos ? 0.86 : 1), t = new T.Color(), o = orla && new T.Color(orla);
  for (let j = 0; j <= f; j++) for (let i = 0; i <= n; i++) {
    const u = i / n, v = V[j], s = sin(u * ondas * PI * 2) * hondo * (m.lejos ? 0 : 0.5 + 0.5 * v); P.push((u - 0.5) * w * (1 + 0.02 * v), -v * h + (j === f ? 0.006 * cos(u * ondas * PI * 2) : 0), s * l + 0.02 * v * vuelo * l);
    t.copy(o && !m.lejos && (j === 4 || j === 5) ? o : base).multiplyScalar(0.9 + 0.14 * cos(u * ondas * PI * 2)); C.push(t.r, t.g, t.b);
  }
  for (let j = 0; j < f; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(...(l > 0 ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b])); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  return cala(m, k, () => m.pegado(() => m.pon(g, new Float32Array(C), { x, y, z, de: 'tela' })));
}
/** Un vidrio que no es una cartulina: redondo (`r`) o de `w` por `h`, oscuro abajo, con el cielo arriba y dos destellos al sesgo. Mira hacia +z de donde se ponga. */
export function vidrio(m, { r = 0, w = 2 * r, h = 2 * r, x = 0, y = 0, z = 0, ry = 0, c = '#4c7f8a', cala: k = 0.75, n = 6 }) {
  const g = r ? new T.CircleGeometry(r, m.lejos ? 7 : 20) : new T.PlaneGeometry(w, h, m.lejos ? 1 : n, m.lejos ? 1 : n), a = new T.Color(c), claro = a.clone().lerp(new T.Color('#e9f6f7'), 0.55), t = new T.Color();
  cala(m, k, () => m.pegado(() => m.pon(g, (px, py) => t.copy(a).multiplyScalar(0.62).lerp(claro, min(1, max(0, 0.42 + py / h))).getStyle(), { x, y, z, ry, de: 'pintura' })));
  if (m.lejos) return m;
  const f = new T.Shape(), H = h * 0.36; f.moveTo(-0.02, -H).lineTo(0.018, -H).lineTo(0.018 + H * 0.9, H).lineTo(H * 0.9 - 0.02, H).lineTo(-0.02, -H);
  cala(m, k, () => m.en({ x, y, z, ry }, () => m.pegado(() => { for (const [dx, e] of [[-w * 0.24, 1], [-w * 0.05, 0.5]]) m.pon(new T.ShapeGeometry(f), `#${claro.getHexString()}`, { x: dx, z: 0.004, sx: e, sy: 0.86, de: 'pintura' }); })));
  return m;
}
/**
 * Lo de adentro de un vagón de `L` por `W`: el piso, el cielo raso y, de punta a punta, el tabique de madera con sus asientos a cada lado, la red de los bultos y las lámparas que lo alumbran.
 * `y`: [piso, antepecho, dintel, techo]. `abierto`: el fondo del hueco de la puerta, que nadie lo atraviese (forasteros.js). Deja en `m.focos` de dónde sale la luz (`alumbra`).
 */
export function adentro(m, v, { L, W, y: [y0, y1, y2, y3], dentro = '#8a5a38', piso = '#4a3024', cielo = '#b08a58', asiento = '#7c2f33', bultos = ['#8a5a34', '#5b6d4a'], vanos = [], abierto = false }) {
  const x1 = L / 2 - 0.08; m.focos ??= [];
  m.caja(L - 0.04, 0.06, W - 0.04, piso, { y: y0 + 0.02, de: 'madera' }).caja(L - 0.04, 0.05, W - 0.04, cielo, { y: y3 - 0.03, de: 'madera' });
  const tono = new T.Color(dentro), pone = (a, b) => {
    const n = max(1, round((b - a) / 0.57)), w = (b - a) / n, H = y2 - y1 + 0.3, yc = (y1 + y2) / 2 - 0.02;
    if (m.lejos) { m.caja(b - a, H, 0.06, dentro, { x: (a + b) / 2, y: yc, de: 'madera' }); m.focos.push([(a + b) / 2, y2 - 0.1, 0.3, 1.5, 0.8], [(a + b) / 2, y2 - 0.1, -0.3, 1.5, 0.8]); return; }
    const N = round((b - a) / 0.14); // el tabique, de tablas, cada una de su tono y con puntos de sobra para que la luz se vaya apagando hacia abajo
    for (let i = 0; i < N; i++) m.pon(new T.BoxGeometry((b - a) / N - 0.006, H, 0.05, 1, 5, 1), `#${tono.clone().multiplyScalar(0.86 + 0.24 * ((i * 7) % 5) / 4).getHexString()}`, { x: a + ((i + 0.5) * (b - a)) / N, y: yc, de: 'madera' });
    for (const l of [-1, 1]) m.pegado(() => {
      m.caja(b - a, 0.035, 0.02, piso, { x: (a + b) / 2, y: y2 - 0.17, z: 0.035 * l, de: 'madera' });
      const suyos = vanos.filter((q) => q > a && q < b).sort((p, q) => p - q);
      for (let i = 0; i < n; i++) { // un asiento por ventana, acolchado, con su cabecera
        const x = suyos[i] ?? a + (i + 0.5) * w; m.bloque(w * 0.86, 0.46, 0.12, asiento, { x, y: y1 + 0.02, z: 0.09 * l, r: 0.055, de: 'tela' });
        for (const q of [-1, 0, 1]) m.bloque(w * 0.24, 0.3, 0.05, asiento, { x: x + q * w * 0.265, y: y1 + 0.03, z: 0.155 * l, r: 0.045, de: 'tela' });
        m.torno([[0.012, 0], [0.012, 0.02], [0, 0.026]], LATON, { x: x - w * 0.133, y: y1 + 0.1, z: 0.15 * l, rx: PI / 2 * l, n: 7, de: 'metal' }).torno([[0.012, 0], [0.012, 0.02], [0, 0.026]], LATON, { x: x + w * 0.133, y: y1 + 0.1, z: 0.15 * l, rx: PI / 2 * l, n: 7, de: 'metal' });
        if (i % 2) m.bloque(0.26, 0.15, 0.17, bultos[i % 3 ? 0 : 1], { x, y: y2 + 0.055, z: 0.13 * l, r: 0.045, de: 'cuero' }).caja(0.03, 0.155, 0.175, LATON_V, { x: x - 0.07, y: y2 + 0.055, z: 0.13 * l, de: 'metal' }).caja(0.03, 0.155, 0.175, LATON_V, { x: x + 0.07, y: y2 + 0.055, z: 0.13 * l, de: 'metal' });
      }
      m.caja(b - a, 0.018, 0.018, LATON, { x: (a + b) / 2, y: y2 - 0.03, z: 0.22 * l, de: 'metal' }).caja(b - a, 0.012, 0.2, LATON_V, { x: (a + b) / 2, y: y2 - 0.03, z: 0.12 * l, de: 'metal' });
      for (let i = 1; i < n; i++) { // y entre ventana y ventana, su lamparita
        const x = suyos.length > 1 ? (suyos[i - 1] + suyos[i]) / 2 : a + i * w; m.torno([[0.05, 0], [0.055, 0.012], [0.03, 0.055]], LATON, { x, y: y2 - 0.13, z: 0.1 * l, n: 9, de: 'metal' }); v.esfera(0.034, '#fff3cf', { x, y: y2 - 0.145, z: 0.1 * l, n: 9, m: 6 }); m.focos.push([x, y2 - 0.16, 0.26 * l, 1.25, 1.35]);
      }
      if (n < 2) m.focos.push([(a + b) / 2, y2 - 0.1, 0.24 * l, 1.0, 1]);
    });
  };
  if (abierto) m.caja(PUERTA, y3 - y0, 0.03, dentro, { y: (y0 + y3) / 2, z: -0.5, de: 'madera' }); else m.focos.push(...[-0.34, 0.34].flatMap((x) => [-1, 1].map((l) => [x, y2 - 0.22, 0.32 * l, 1.05, 1.15])));
  if (L < 2) pone(-x1, x1); else { pone(-x1, -HP); pone(HP, x1); }
}
/**
 * La caja de un vagón, hueca: antepecho, postes y friso con los vanos abiertos, y lo de adentro. `vanos`: el centro de cada ventana; `av`, su ancho. `pared(m, x, y, w, h, z, l)` cubre cada
 * tramo ciego: tablas, lámina… `abierto`: sin la puerta de este lado.
 */
export function caja(m, v, op) {
  const { L, W, y: [y0, y1, y2, y3], vanos, av, pared, marco, puerta = true, abierto = false } = op, e = 0.07, hz = W / 2 - e / 2, x1 = L / 2;
  adentro(m, v, op);
  for (const s of [-1, 1]) pared(m, s * (x1 - e / 2), y0, e, y3 - y0, 0, 0, W);
  for (const l of [-1, 1]) {
    const huecos = [...vanos].sort((a, b) => a - b), z = hz * l;
    for (const [a, b] of puerta ? [[-x1, -HP], [HP, x1]] : [[-x1, x1]]) {
      pared(m, (a + b) / 2, y0, b - a, y1 - y0, z, l);
      pared(m, (a + b) / 2, y2, b - a, y3 - y2, z, l);
      let x = a;
      for (const c of [...huecos.filter((q) => q > a && q < b), Infinity]) { const h = Math.min(b, c - av / 2); if (h - x > 0.02) pared(m, (x + h) / 2, y1, h - x, y2 - y1, z, l); x = c + av / 2; if (x > b) break; }
    }
    for (const c of huecos) { marco?.(m, v, c, l, z); m.focos.push([c, (y1 + y2) / 2, z, 0.62, 0.22, av / 2, (y2 - y1) / 2, l]); }
    if (puerta && !(abierto && l > 0)) { pared(m, 0, y0, PUERTA, y3 - y0, z - 0.03 * l, l); for (const s of [-1, 1]) m.focos.push([s * 0.31, (y1 + y2) / 2, z, 0.6, 0.2, 0.22, (y2 - y1) / 2 - 0.04, l]); }
  }
}

// ── Quien va adentro ──
const K = 0.018, moldesDelTren = new Map();
/** Las prendas de viaje, en las medidas de un oso (osos.js: PRENDAS). `t`, sus tonos. */
const CABEZA = 2, CUERPO = 1;
Object.assign(PRENDAS, {
  /** Un sombrero de palma, con su cinta. */
  paja(m, dy, [c = '#ecd7a4', cinta = '#b83a2e'] = []) {
    m.hueso = CABEZA;
    m.en({ y: 85.6 + dy, z: -2, rx: -0.1 }, () => m.torno([[21, -0.8], [30, -1.6], [35.4, 0.2], [36, 1.6], [34, 2], [24.4, 1.2]], c, { sz: 0.95, n: 40 }).torno([[23.6, 0], [22.6, 8], [20, 14.6], [15, 17.4], [6, 16.2], [0, 15.6]], c, { sz: 0.95, n: 34 }).torno([[23.9, 0.6], [24.8, 1.4], [23.4, 6.6], [22.6, 7]], cinta, { sz: 0.95, n: 34 }));
  },
  /** Una boina de terciopelo, caída de un lado, con su pluma. */
  boina(m, dy, [c = '#8a2f45', pluma = '#fff4e0'] = []) {
    m.hueso = CABEZA;
    m.en({ y: 87 + dy, x: 1, z: -2, rx: -0.12, rz: -0.12 }, () => { m.torno([[20, -1], [22.4, 0], [22.6, 3], [27.6, 6.6], [27, 11], [20, 14.8], [8, 16.4], [0, 16.4]], c, { sz: 0.92, n: 34 }).torno([[21.6, -0.6], [23, 0.2], [23, 3], [21.8, 3.4]], '#d8b26a', { sz: 0.93, n: 34 }); m.tubo([[20, 6, 8], [27, 15, 4], [27, 26, -4], [20, 33, -10]], (q) => 0.7 + 2.5 * sin(PI * min(1, q * 0.9 + 0.08)), pluma, { n: 8, tramos: 14 }); });
  },
  /** Un gorro de punto con su vuelta y su borla. */
  punto(m, dy, [c = '#6d5abb', o = '#efe2c2'] = []) {
    m.hueso = CABEZA;
    m.en({ y: 86.4 + dy, z: -1.5, rx: -0.12, rz: 0.06 }, () => { m.torno([[22.6, 0], [23, 4], [21.6, 11], [17, 18], [9, 22.4], [0, 23.4]], (_x, y) => (Math.floor(y / 3.4) % 2 ? c : o), { sz: 0.92, n: 32 }).torno([[22, -2.6], [25, -1.4], [25.4, 2.4], [23.4, 4.4]], c, { sz: 0.93, n: 36 }).esfera(6.4, o, { y: 26, n: 14 }); });
  },
  /** El casco de cuero del que vuela, con los lentes arriba. */
  lentes(m, dy, [c = '#7a4a2c', v = '#8ff0e6'] = []) {
    m.hueso = CABEZA;
    m.en({ y: 73 + dy }, () => {
      m.torno([[25.4, 6.4], [25.8, 11], [23.6, 18], [18.6, 23], [10, 26], [0, 27]], c, { sz: 0.95, z: -1.4, n: 34 });
      for (const s of [-1, 1]) m.torno([[4.2, 0], [6.6, 0.4], [6.8, 2.6], [5, 3.4]], '#b98d42', { x: 7.6 * s, y: 17.4, z: 20.6, rx: 1.22, n: 18 }).esfera(4.9, v, { x: 7.6 * s, y: 17.8, z: 21.6, sz: 0.42, n: 14 });
      m.tubo(Array.from({ length: 13 }, (_, i) => { const a = 0.5 + (i / 12) * 5.28; return [sin(a) * 24.8, 16.4, cos(a) * 23.4 - 1.4]; }), 1.5, '#3b2a22', { n: 6, tramos: 26 });
    });
  },
  /** Una capa corta sobre los hombros, con su cuello: rebozo, capa de gala o poncho de retazos, según los tonos. */
  capita(m, dy, [a = '#d9382f', b = '#fff1dc', cuello = b] = []) {
    m.hueso = CUERPO;
    m.torno([[29.6, 26], [30, 27.4], [28, 35], [24.6, 42], [20, 47.6], [15, 51]], (x, y, z) => (y < 29.4 || Math.floor((Math.atan2(x, z) / 6.2832 + 0.5) * 12) % 4 === 0 ? b : a), { y: dy, sz: 0.94, n: 48 }).torno([[14, 47], [19.6, 48], [20.6, 51], [18.6, 54], [14.6, 54.6]], cuello, { y: dy, sz: 0.97, n: 36 });
    m.esfera(2.3, '#d8b26a', { y: 47.6 + dy, z: 19.8, n: 10 });
  },
  /** El libro que se lleva para el camino, abierto delante de los ojos. */
  libro(m, dy, [c = '#8a2f45'] = []) {
    m.hueso = CUERPO;
    m.en({ y: 50 + dy, z: 28.5, rx: 0.4 }, () => { for (const s of [-1, 1]) m.en({ x: 7.6 * s, ry: 0.26 * s }, () => m.bloque(14.8, 18.5, 1.3, c, { r: 0.6 }).bloque(13.4, 17, 2, '#fff6e2', { z: -1.5, r: 0.5 }).caja(8.6, 1, 0.3, '#d8b26a', { y: 5, z: 0.72 }).caja(8.6, 1, 0.3, '#d8b26a', { y: -5.4, z: 0.72 }).esfera(2, '#d8b26a', { z: 0.6, sz: 0.3, n: 10 })); m.cil(1, 1, 18.5, c, { z: 1.4, n: 8 }); });
  },
});
/** Las patitas en el marco de la ventana; la que dice adiós, junto al cachete, para que quepa en el vano; y las dos que sostienen el libro. */
const APOYA = { en: [14.5, 45, 33], dedos: [-0.12, 0.1, 1], palma: [0, -1, 0.05], polo: [38, 26, 4] }, ADIOS = { en: [21.5, 60, 25], dedos: [0.08, 1, 0.12], palma: [-0.1, 0, 1], polo: [44, 34, 2] }, LEE = { en: [15.5, 46, 28], dedos: [-0.3, 0.75, 0.6], palma: [-0.9, 0, -0.4], polo: [38, 26, 4] };
/** Cómo va cada quien: saluda, mira por la ventana con las patitas en el marco, lee, o se durmió recostado. */
const COMO = {
  saluda: { manos: [ADIOS, APOYA], gira: 0.12, cielo: 0.04, ladea: 0.12 },
  mira: { manos: [APOYA, APOYA], gira: 0.3, cielo: 0.1, ladea: 0.1 },
  lee: { manos: [LEE, LEE], baja: 0.5 },
  duerme: { manos: [null, APOYA], duerme: 1, ladea: 0.42, baja: 0.22, gira: 0.12 },
  platica: { manos: [APOYA, null], gira: -0.36, ladea: -0.14 },
};
/** Un oso en esa postura, hecho de una pieza y cortado a la altura `corta` (de 0 a 100): lo que tapa la pared no se dibuja. Devuelve su piel y su contorno, en las medidas del oso. */
function posado(como, ropa, corta, cuanto, hacia) {
  return conMenos(cuanto, moldesDelTren, () => {
    const s = oso('chiquitin', { alto: 100 }), M = new T.Matrix4(), M3 = new T.Matrix3(), p = new T.Vector3(), a = new T.Vector3(), n = new T.Vector3(), b = new T.Vector3(), junto = [[], []];
    for (const [q, ...tonos] of ropa) s.viste(q, ...tonos);
    const suya = { ...COMO[como] }; if (hacia) suya.ladea = Math.abs(suya.ladea ?? 0) * hacia; s.anima(0, suya); s.anima(40, suya); s.obj.updateMatrixWorld(true);
    s.obj.traverse((o) => {
      if (!o.isSkinnedMesh) return;
      const { position: P, normal: N, skinIndex: SI, skinWeight: SW, ...mas } = o.geometry.attributes, I = o.geometry.index.array, h = o.skeleton.bones.map((q, i) => M.multiplyMatrices(q.matrixWorld, o.skeleton.boneInverses[i]).clone()), p1 = new Float32Array(P.count * 3), n1 = new Float32Array(P.count * 3);
      for (let i = 0; i < P.count; i++) {
        p.fromBufferAttribute(P, i); n.fromBufferAttribute(N, i); a.set(0, 0, 0); b.set(0, 0, 0);
        for (let j = 0; j < 4; j++) { const w = SW.getComponent(i, j); if (!w) continue; const H = h[SI.getComponent(i, j)]; a.addScaledVector(V0.copy(p).applyMatrix4(H), w); b.addScaledVector(V0.copy(n).applyMatrix3(M3.setFromMatrix4(H)), w); }
        a.toArray(p1, i * 3); b.multiplyScalar((n.length() || 1) / (b.length() || 1)).toArray(n1, i * 3);
      }
      // Solo los triángulos que asoman, y solo sus puntos.
      const va = new Int32Array(P.count).fill(-1), de = [], ix = [];
      for (let i = 0; i < I.length; i += 3) if (max(p1[I[i] * 3 + 1], p1[I[i + 1] * 3 + 1], p1[I[i + 2] * 3 + 1]) > corta) for (let j = 0; j < 3; j++) { const q = I[i + j]; if (va[q] < 0) { va[q] = de.length; de.push(q); } ix.push(va[q]); }
      if (!ix.length) return;
      const g = new T.BufferGeometry(), copia = (A, k, norm) => { const r = new A.constructor(de.length * k); de.forEach((q, i) => { for (let j = 0; j < k; j++) r[i * k + j] = A[q * k + j]; }); return new T.BufferAttribute(r, k, norm); };
      g.setAttribute('position', copia(p1, 3)); g.setAttribute('normal', copia(n1, 3)); for (const [k, q] of Object.entries(mas)) g.setAttribute(k, copia(q.array, q.itemSize, q.normalized));
      g.setIndex(new T.BufferAttribute(new Uint32Array(ix), 1)); junto[o.material.side === T.BackSide ? 1 : 0].push(g);
    });
    return junto;
  });
}
/** La gente de un vagón: [piel, contorno], ya en su sitio, o nada. `gente`: [{ como, ropa, x, y, z, ry, alto, corta }]. Van a la escala `K`, que es la que espera el contorno. */
export function pasajeros(gente, junta, cuanto = 0.36) {
  const l = [[], []], M = new T.Matrix4();
  for (const { como, ropa = [], x, y, z, ry = 0, alto, corta = 26, hacia = 0 } of gente) posado(como, ropa, corta, cuanto, hacia).forEach((q, j) => { const k = alto / 100 / K; for (const g of q) l[j].push(g.applyMatrix4(M.makeRotationY(ry).scale(V0.set(k, k, k)).setPosition(x / K, y / K, z / K))); });
  return { K, partes: l.map((q) => (q.length ? junta(q) : null)) };
}
/** Esa misma gente, de lejos: con pocas caras, pero con su cabeza vuelta a donde mira, los ojos, el hocico, los cachetes, la pata que saluda, el gorro y el color de su ropa. */
export function bultos(m, gente) {
  const P = '#fbf6ef', pon = (g, c, o) => Modelo.prototype.pon.call(m, g, c, o), bola = (r, c, o, n = 7) => pon(new T.SphereGeometry(r, n, max(3, n - 3)), c, o);
  for (const { como = 'mira', ropa = [], gorra = null, x, y, z, ry = 0, alto: k } of gente) {
    const de = (q) => ropa.find(([w]) => w === q), capa = de('capita') ?? de('punto'), { gira = 0, baja = 0 } = COMO[como], duerme = como === 'duerme';
    m.en({ x, y, z, ry }, () => {
      pon(new T.CylinderGeometry(0.13 * k, 0.235 * k, 0.36 * k, 8, 1), de('capita') ? capa[1] : P, { y: 0.33 * k }); if (de('bufanda')) pon(new T.CylinderGeometry(0.16 * k, 0.19 * k, 0.09 * k, 8, 1), de('bufanda')[1], { y: 0.47 * k });
      for (const s of [-1, 1]) bola(0.065 * k, P, como === 'saluda' && s > 0 ? { x: 0.25 * k, y: 0.64 * k, z: 0.22 * k } : { x: s * 0.15 * k, y: 0.45 * k, z: 0.27 * k }, 5);
      if (de('libro')) pon(new T.BoxGeometry(0.3 * k, 0.18 * k, 0.03 * k), de('libro')[1], { y: 0.5 * k, z: 0.29 * k, rx: -0.4 });
      m.en({ y: 0.69 * k, ry: gira * 1.3, rx: baja * 0.3 }, () => {
        bola(0.25 * k, P, { sx: 1.06, sy: 0.94, sz: 0.94 }, 7); bola(0.095 * k, '#fffdf8', { y: -0.06 * k, z: 0.215 * k, sx: 1.25, sy: 0.85 }, 6);
        for (const s of [-1, 1]) {
          bola(0.075 * k, P, { x: s * 0.18 * k, y: 0.2 * k, sz: 0.6 }, 5); pon(new T.OctahedronGeometry(0.04 * k, 0), '#f0a08c', { x: s * 0.165 * k, y: -0.075 * k, z: 0.185 * k, sy: 0.7, sz: 0.5 });
          pon(new T.OctahedronGeometry(0.036 * k, 0), '#241a18', { x: s * 0.088 * k, y: 0.02 * k, z: 0.222 * k, sy: duerme ? 0.35 : 1.25, sz: 0.6 });
        }
        pon(new T.OctahedronGeometry(0.044 * k, 0), '#241a18', { y: -0.03 * k, z: 0.305 * k, sy: 0.75, sz: 0.6 });
        const g = de('paja') ?? de('boina') ?? de('punto'); if (de('paja')) { pon(new T.CylinderGeometry(0.31 * k, 0.31 * k, 0.025 * k, 9, 1), g[1], { y: 0.14 * k }); pon(new T.CylinderGeometry(0.165 * k, 0.18 * k, 0.13 * k, 8, 1), g[1], { y: 0.21 * k }); pon(new T.CylinderGeometry(0.186 * k, 0.186 * k, 0.04 * k, 8, 1), g[2], { y: 0.172 * k }); }
        else if (g) bola(0.235 * k, g[1], { y: (g[0] === 'boina' ? 0.17 : 0.1) * k, sx: 1.05, sy: g[0] === 'boina' ? 0.36 : 0.75 }, 8);
        if (gorra) { pon(new T.CylinderGeometry(0.225 * k, 0.215 * k, 0.13 * k, 9, 1), gorra, { y: 0.19 * k }); pon(new T.CylinderGeometry(0.222 * k, 0.225 * k, 0.035 * k, 9, 1), '#c8402e', { y: 0.115 * k }); }
        if (de('lentes')) { pon(new T.CylinderGeometry(0.257 * k, 0.262 * k, 0.05 * k, 9, 1), de('lentes')[1], { y: 0.1 * k }); for (const s of [-1, 1]) pon(new T.OctahedronGeometry(0.06 * k, 0), de('lentes')[2], { x: s * 0.075 * k, y: 0.12 * k, z: 0.24 * k, sz: 0.5 }); }
      });
    });
  }
  return m;
}
/** Un toldo o un techo curvo de `L` por `W`, combado `h`, por franjas (`tono(i)`), que empieza en `y`. */
export function boveda(m, { L, W, y, h, n, tono, cortes = 7, x = 0, grueso = 0.05, de, junta = null }) {
  if (m.lejos) cortes = 4;
  const r = (h * h + (W / 2) ** 2) / (2 * h), a = Math.asin(W / 2 / r), f = new T.Shape();
  for (let i = 0; i <= cortes; i++) { const q = -a + (2 * a * i) / cortes; f[i ? 'lineTo' : 'moveTo'](sin(q) * r, cos(q) * r - r + h); }
  for (let i = cortes; i >= 0; i--) { const q = -a + (2 * a * i) / cortes; f.lineTo(sin(q) * (r - grueso), cos(q) * (r - grueso) - r + h); }
  for (let i = 0; i < n; i++) m.placa(f, L / n + 0.002, tono(i), { x: x - L / 2 + (i * L) / n, y, ry: PI / 2, de });
  // `junta`: el filo levantado donde se traslapan dos láminas.
  if (junta && !m.lejos) m.pegado(() => { for (let i = 0; i <= n; i++) m.tubo(Array.from({ length: 6 }, (_, k) => { const q = (-a + (2 * a * k) / 5) * 0.985; return [x + (i / n - 0.5) * (L - 0.05), y + cos(q) * r - r + h + 0.006, sin(q) * r]; }), 0.013, junta, { n: 4, tramos: 9, tapas: false, de: 'metal' }); });
}
/** Un techo con los cantos redondos, por anillos: `perfil`, [lo que se mete, alto] de la orilla a lo más alto. `tono(i, k)`: por gajo y por anillo; si no da ninguno, ahí queda abierto. */
export function cubierta(m, { L, W, perfil, n = 28, canto = 0.4, tono, y = 0, x = 0, de }) {
  if (m.lejos) { const t0 = tono, f = n / 12, p0 = perfil, q = p0.length - 1, sirven = [...new Set([0, 1, round(q * 0.55), q])].sort((a, b) => a - b); n = 12; perfil = sirven.map((i) => p0[i]); tono = (i, k) => t0(Math.floor(i * f), sirven[k + 1] - 1); }
  const P = [], C = [], c = new T.Color(), pt = (a, [q, h]) => { const u = cos(a), w = sin(a), f = (s) => Math.sign(s) * Math.abs(s) ** canto; return [x + f(u) * (L / 2 - q), y + h, f(w) * (W / 2 - q)]; };
  for (let k = 0; k < perfil.length - 1; k++) for (let i = 0; i < n; i++) {
    const q = tono(i, k); if (!q) continue;
    const a = (i / n) * PI * 2, b = ((i + 1) / n) * PI * 2, A = pt(a, perfil[k]), B = pt(b, perfil[k]), D = pt(a, perfil[k + 1]), E = pt(b, perfil[k + 1]);
    P.push(...A, ...D, ...B, ...B, ...D, ...E); c.set(q); for (let j = 0; j < 6; j++) C.push(c.r, c.g, c.b);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
  // Las normales de los que comparten sitio, juntas: que no se vean los gajos.
  const N = g.attributes.normal, M = new Map(), k3 = (i) => [0, 1, 2].map((j) => Math.round(P[i * 3 + j] * 500)).join();
  for (let i = 0; i < N.count; i++) { const q = M.get(k3(i)) ?? M.set(k3(i), [0, 0, 0]).get(k3(i)); q[0] += N.getX(i); q[1] += N.getY(i); q[2] += N.getZ(i); }
  for (let i = 0; i < N.count; i++) { const q = M.get(k3(i)), l = Math.hypot(...q) || 1; N.setXYZ(i, q[0] / l, q[1] / l, q[2] / l); }
  return m.pon(g, new Float32Array(C), { de });
}
