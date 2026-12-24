// (535) Lo que cuelga del borde de las tarjetas según la época: hojas, luces, gotas y papel picado. No entra en la app: `retratos.mjs` le saca la
// foto con `bordes.json` y `bordes.py` recorta un tramo que se repite. Un paso es un píxel de la tarjeta; el borde está en y = 0 y todo cuelga
// hacia abajo. Cada tramo mide `TRAMO` y se arma cinco veces, para que en la costura siga lo mismo.
import * as T from 'three';
import { mate } from './materiales.js';
import { Modelo } from './util.js';

const { PI, sin, cos } = Math;
export const TRAMO = { hojas: 240, luces: 160, gotas: 200, picado: 180 };
const repite = (ancho, f) => {
  const g = new T.Group();
  for (let i = -2; i <= 2; i++) { const h = f(); h.position.x = i * ancho; g.add(h); }
  return g;
};
const malla = (m, o) => new T.Mesh(m.geometria(), mate(o));
const vidrio = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, ...o });
/** Una cuerda de clavito a clavito, con `n` ondas en el tramo. Devuelve también por dónde pasa. */
function cuerda(m, ancho, n, cae, r, color, arriba = -1.6) {
  const y = (x) => { const t = ((((x + ancho / 2) / ancho) * n) % 1 + 1) % 1; return arriba - cae * 4 * t * (1 - t); };
  for (let k = 0; k < n; k++) {
    const a = -ancho / 2 + (k * ancho) / n;
    m.tubo(Array.from({ length: 9 }, (_, j) => { const x = a + ((j / 8) * ancho) / n; return [x, j % 8 ? y(x) : arriba, 0]; }), r, color, { n: 8, tramos: 28 });
  }
  return y;
}

// ── Las luces de diciembre ──
const FOCO = ['#e4392f', '#ffb52b', '#1f9d63', '#2f7fd0', '#f0801f'];
/** `prende`: de noche y en el tema oscuro van encendidas. */
export const luces = (prende = false) => repite(TRAMO.luces, () => {
  const m = new Modelo(), g = new T.Group(), y = cuerda(m, TRAMO.luces, 1, 3.6, 0.62, '#2c6a58');
  FOCO.forEach((c, i) => {
    const x = -64 + 32 * i, h = y(x), rz = [0.16, -0.08, 0, 0.1, -0.16][i];
    m.en({ x, y: h, rz }, () => { m.cil(1.75, 1.5, 3.2, '#235545', { y: -1.5, n: 14 }); m.cil(1.95, 1.95, 0.7, '#3b8a72', { y: -2.9, n: 14 }); });
    const f = new T.Mesh(new T.LatheGeometry([[0, -9.4], [0.7, -9.1], [1.9, -7.6], [2.9, -5.4], [3, -3.6], [2.3, -1.9], [1.6, -0.9], [0, -0.7]].map(([a, b]) => new T.Vector2(a, b)), 28), prende
      ? vidrio(c, { emissive: c, emissiveIntensity: 1.5 }) : vidrio(c));
    f.position.set(x - sin(-rz) * 2.6, h - 2.6, 0);
    f.rotation.z = rz;
    g.add(f);
    if (prende) { const n = new T.Mesh(new T.SphereGeometry(1.35, 16, 12), new T.MeshBasicMaterial({ color: '#fff6d8' })); n.position.set(x + sin(rz) * 6.6, h - 7, 2.2); n.scale.set(1, 1.35, 0.5); g.add(n); }
  });
  g.add(malla(m));
  return g;
});

// ── El papel picado de agosto ──
const PAPEL = ['#ff8a1f', '#1d9aa0', '#ffc02e', '#e85d8a', '#57a83c', '#7d57b8'];
/** Una hoja de papel picado: el fleco de abajo, una flor en medio y cuatro rombos. */
function hojaPicada(w, h) {
  const s = new T.Shape(), n = 5;
  s.moveTo(-w, 0);
  s.lineTo(-w, -h + 2);
  for (let i = 0; i < n; i++) { const a = -w + (2 * w * i) / n, b = a + (2 * w) / n; s.quadraticCurveTo(a, -h - 0.6, (a + b) / 2, -h - 0.6); s.quadraticCurveTo(b, -h - 0.6, b, -h + 2); }
  s.lineTo(w, 0);
  s.closePath();
  const hueco = (l) => { const p = new T.Path(); l.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); s.holes.push(p); };
  const cy = -h * 0.5;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI + PI / 6, u = [cos(a), sin(a)], v = [-u[1], u[0]]; hueco([[1.1, 0], [2.4, 0.95], [4, 0], [2.4, -0.95]].map(([d, k]) => [u[0] * d + v[0] * k, cy + u[1] * d + v[1] * k])); }
  for (const x of [-1, 1]) for (const y of [-2.6, -h + 3.4]) hueco([[0, 1.25], [1.25, 0], [0, -1.25], [-1.25, 0]].map(([a, b]) => [x * (w - 2.9) + a, y + b]));
  return s;
}
export const picado = () => repite(TRAMO.picado, () => {
  const m = new Modelo(), g = new T.Group(), y = cuerda(m, TRAMO.picado, 1, 2.2, 0.5, '#b98a4a', -1.2);
  g.add(malla(m));
  PAPEL.forEach((c, i) => {
    const x = -75 + 30 * i, geo = new T.ShapeGeometry(hojaPicada(12.6, 14.6), 10), p = geo.attributes.position;
    // El papel hace una panza suave: la luz lo dice.
    for (let k = 0; k < p.count; k++) { const u = p.getX(k) / 12.6, v = -p.getY(k) / 14.6; p.setZ(k, 1.5 * sin(u * 2.4 + i * 1.3) * v + v * v * (i % 2 ? 1.6 : -1)); }
    geo.computeVertexNormals();
    const h = new T.Mesh(geo, new T.MeshStandardMaterial({ color: c, roughness: 0.85, side: T.DoubleSide }));
    h.position.set(x, y(x) + 0.3, 0.7);
    h.rotation.z = (y(x + 6) - y(x - 6)) / 12;
    g.add(h);
  });
  return g;
});

// ── Las hojas de noviembre ──
const SECAS = [['#c65a1c', '#f0a030'], ['#e08a1e', '#ffc94e'], ['#a63d1c', '#e2752c'], ['#8f9a35', '#d9c04a'], ['#d2691e', '#ffb03c'], ['#b8481f', '#ee8f35']];
/** Una hoja con su pecíolo y su nervio, algo doblada por el medio. Cuelga desde (0, 0). */
function hoja(m, [a, b], L, W, donde) {
  m.en(donde, () => {
    const s = new T.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(W * 0.9, -L * 0.18, W * 1.15, -L * 0.62, 0, -L);
    s.bezierCurveTo(-W * 1.15, -L * 0.62, -W * 0.9, -L * 0.18, 0, 0);
    for (const z of [0, -0.25]) {
      const g = new T.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: false, curveSegments: 14 }), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + Math.abs(p.getX(i)) * 0.42 - (p.getY(i) / L) ** 2 * 1.2 + z);
      g.computeVertexNormals();
      m.pon(g, (x, y) => (Math.abs(x) < W * 0.42 ? b : a), { y: -1.8 });
    }
    m.tubo([[0, 0.6, 0], [0.15, -1, 0.3], [0, -1.8 - L * 0.4, 0.75], [0, -1.8 - L * 0.86, -0.3]], (t) => 0.42 * (1 - t * 0.7), '#7a4420', { n: 6, tramos: 14 });
  });
}
export const hojas = () => repite(TRAMO.hojas, () => {
  const m = new Modelo(), W = TRAMO.hojas, y = (x) => -2 - 1.1 * sin((x / W) * 2 * PI * 3) - 0.7 * sin((x / W) * 2 * PI * 5 + 1);
  m.tubo(Array.from({ length: 41 }, (_, i) => { const x = -W / 2 + (W * i) / 40; return [x, y(x), 0]; }), 0.72, '#7d4a26', { n: 8, tramos: 120, tapas: false });
  // [dónde, largo, ancho, giro, color]: en ramitos y con huecos, como quedan de verdad.
  for (const [x, L, w, rz, c] of [[-108, 11, 4, 0.5, 0], [-101, 13, 4.6, -0.12, 1], [-93, 9.5, 3.6, -0.62, 3], [-70, 12, 4.2, 0.28, 2], [-61, 10, 3.8, -0.34, 4], [-36, 9, 3.5, 0.62, 5], [-29, 13.4, 4.7, 0.08, 4], [-20, 11, 4, -0.48, 0],
    [4, 11.5, 4.2, 0.2, 1], [12, 9.5, 3.7, -0.5, 2], [37, 10.5, 3.9, 0.55, 3], [44, 13, 4.6, -0.06, 5], [52, 10.5, 3.9, -0.6, 1], [78, 12.4, 4.4, 0.24, 0], [87, 10, 3.7, -0.36, 4]]) hoja(m, SECAS[c], L, w, { x, y: y(x), z: 0.4 + (c % 3) * 0.5, rz: -rz, ry: rz * 0.5 });
  // Dos zarcillos: la rama está viva.
  for (const [x, k] of [[-80, 1], [26, -1], [66, 1]]) m.tubo(Array.from({ length: 14 }, (_, i) => { const a = i * 0.62, r = 2.3 * (1 - i / 17); return [x + k * (i * 0.34 + sin(a) * r * 0.7), y(x) - 1 - i * 0.3 - (1 - cos(a)) * r * 0.4, 0.6]; }), 0.26, '#8d9a45', { n: 6, tramos: 40 });
  return malla(m);
});

// ── Las gotas del invierno ──
export const gotas = () => repite(TRAMO.gotas, () => {
  const g = new T.Group(), agua = vidrio('#4fb2e4', { roughness: 0.1, emissive: '#1f7fc0', emissiveIntensity: 0.42 }), brillo = new T.MeshBasicMaterial({ color: '#ffffff' }), W = TRAMO.gotas;
  const pon = (geo, mat, x, y, z = 0, s = 1) => { const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.scale.set(...[s].flat().length === 3 ? s : [s, s, s]); g.add(o); };
  // [dónde, radio, cuánto cuelga]: unas apenas asoman y otras están por caer. `suelta`: ya cayó.
  const L = [[-91, 1.6, 3.4], [-78, 2.7, 9], [-66, 1.5, 3], [-50, 2.1, 5.6], [-31, 3.1, 11.4], [-19, 1.6, 3.6], [-3, 2.3, 6.4], [13, 1.5, 3], [24, 2.8, 9.6], [42, 1.9, 4.6], [58, 3, 7.4], [70, 1.5, 3.2], [84, 2.3, 6.6]];
  const borde = new Modelo(), alto = (x) => L.reduce((s, [a, r]) => s + r * 0.42 * Math.exp(-(((x - a + W * 1.5) % W - W / 2) ** 2) / (r * r * 3.4)), 0.75);
  borde.tubo(Array.from({ length: 201 }, (_, i) => { const x = -W / 2 + (W * i) / 200; return [x, -alto(x) * 0.5, 0]; }), (t) => alto(-W / 2 + W * t) * 0.72, '#63bfe6', { n: 10, tramos: 400, tapas: false });
  g.add(new T.Mesh(borde.geometria(), agua));
  for (const [x, r, cae] of L) {
    const p = [];
    for (let i = 0; i <= 26; i++) { const a = (i / 26) * PI, y = -cos(a) * r, u = Math.max(0, y / r); p.push(new T.Vector2(sin(a) * r * (1 - 0.62 * u * u) + 0.001, u ? y + u * u * (cae - r * 1.6) : y)); }
    pon(new T.LatheGeometry(p, 26), agua, x, -cae + r * 0.4, 0.2);
    pon(new T.CylinderGeometry(r * 0.42, r * 0.3, cae, 14), agua, x, -cae * 0.5, 0.1); // el cuello: ninguna queda suelta del borde
    pon(new T.SphereGeometry(1, 12, 10), brillo, x - r * 0.36, -cae + r * 0.72, r * 0.86, [r * 0.2, r * 0.34, r * 0.14]);
  }
  const caida = [];
  for (let i = 0; i <= 26; i++) { const a = (i / 26) * PI, y = -cos(a), u = Math.max(0, y); caida.push(new T.Vector2(sin(a) * (1 - 0.55 * u) + 0.001, y + u * u * 0.9)); }
  for (const [x, y, r] of [[-31.2, -17.6, 1.7], [58, -14.8, 1.4]]) { pon(new T.LatheGeometry(caida, 22), agua, x, y, 0, r); pon(new T.SphereGeometry(1, 10, 8), brillo, x - r * 0.34, y + r * 0.2, r * 0.9, [r * 0.2, r * 0.32, r * 0.14]); }
  return g;
});
export const BORDES = { hojas, luces, gotas, picado };
