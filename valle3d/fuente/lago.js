// (518) Los lugares del lago, la primera región de la orilla (orilla.js): el faro, el molino, el embarcadero, la isla de las garzas, el vado, las ninfas, el
// arco de las campanas y la gran escalinata. Cada uno es un objeto con lo suyo: `suelo` cambia el terreno, `haz` lo arma y lo demás dice dónde no crece nada.
import * as T from 'three';
import { roca } from './camino.js';
import { lamina } from './enseres-ano.js';
import { TOMA } from './gestos.js';
import { barca, velero } from './laguna.js';
import * as L from './lugares.js';
import { P } from './plantas.js';
import { follaje } from './pueblo.js';
import { mezcla, Modelo, paso, ruido, semilla } from './util.js';

const { abs, cos, floor, hypot, max, min, PI, sin } = Math;
const MAD = '#a9683a', MADO = '#6e4026', MADC = '#d39a5b', ROJO = '#dd4a34', FIERRO = '#2b3f4c', ORO = '#ffce5a', CUERDA = '#e6cf9c', CB = new T.Color();

/** Un hoyo o una loma ovalada: 1 en el centro y 0 donde sigue el suelo de siempre. */
const ovalo = (x, z, cx, cz, rx, rz, a = 0.7, b = 1) => 1 - paso(a, b, hypot((x - cx) / rx, (z - cz) / rz) + (ruido(x * 0.7 + cx, z * 0.7) - 0.5) * 0.16);
/** Un muelle de tablas por `pts` [[x, z]…], con sus pilotes. */
function muelle(m, pts, y, ancho = 1.7, fondo = -1.6, az = semilla(3)) {
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = pts[i - 1], [c, d] = pts[i], l = hypot(c - a, d - b), ry = -Math.atan2(d - b, c - a), n = Math.round(l / 0.42);
    m.en({ x: (a + c) / 2, y, z: (b + d) / 2, ry }, () => {
      for (let k = 0; k < n; k++) m.bloque(0.37, 0.11, ancho + (az() - 0.5) * 0.16, ['#c98f56', '#b97c45', '#d5a068'][floor(az() * 3)], { x: -l / 2 + (k + 0.5) * (l / n), z: (az() - 0.5) * 0.06, r: 0.03 });
      for (const s of [-1, 1]) m.bloque(l, 0.16, 0.15, '#7d4c2a', { y: -0.14, z: s * (ancho / 2 - 0.22), r: 0.03 });
      const p = max(1, Math.round(l / 2.2)); for (let k = 0; k <= p; k++) for (const s of [-1, 1]) m.cil(0.12, 0.1, 0.62 - fondo, '#8a5a34', { x: -l / 2 + (k / p) * l, y: 0.52 - (0.62 - fondo) / 2, z: s * (ancho / 2 + 0.02), n: 9 }).esfera(0.13, '#f2dcae', { x: -l / 2 + (k / p) * l, y: 0.53, z: s * (ancho / 2 + 0.02), sy: 0.5, n: 9 });
    });
  }
}
/** Una guirnalda de banderines entre dos puntos. */
function banderines(m, a, b, cae = 0.5, n = 9, tonos = ['#e2492f', '#fff4de', '#1f8f8c', '#ffce5a'], s = 1) {
  const en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - 4 * cae * t * (1 - t), mezcla(a[2], b[2], t)], ry = -Math.atan2(b[2] - a[2], b[0] - a[0]);
  m.tubo(Array.from({ length: 9 }, (_, i) => en(i / 8)), 0.022, '#7a5a3a', { n: 4, tramos: 20, tapas: false });
  const f = new T.Shape([[-0.17, 0], [0.17, 0], [0, -0.42]].map(([x, y]) => new T.Vector2(x, y)));
  for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.5) / n); m.placa(f, 0.025, tonos[i % tonos.length], { x, y, z, ry, s }); }
}
/** Agua que cae, con el dibujo del río: `pts` es la línea del centro, de arriba abajo; `w`, el ancho. */
function caida(c, pts, w, n = 14) {
  const nu = 10, pos = [], uv = [], ix = [], cr = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
  for (let i = 0; i <= n; i++) { const p = cr.getPointAt(i / n), W2 = typeof w === 'function' ? w(i / n) : w; for (let j = 0; j <= nu; j++) { const u = j / nu - 0.5; pos.push(p.x + u * W2, p.y, p.z + (0.25 - u * u) * 0.5); uv.push(2.4 + (u + 0.5) * W2 * 1.15, (i / n) * cr.getLength() * 0.2); if (i < n && j < nu) { const k = i * (nu + 1) + j; ix.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return c.extra(new T.Mesh(g, c.chorro));
}
const espuma = (m, x, y, z, rx, rz, n = 22, semi = 4) => { const a = semilla(semi); for (let i = 0; i < n; i++) { const t = a() * 6.283, r = a() ** 0.5; m.esfera(0.13 + a() * 0.15, '#f4fdff', { x: x + cos(t) * r * rx, y: y + a() * 0.1, z: z + sin(t) * r * rz, sy: 0.5, n: 8, m: 5 }); } };
/** Una garza blanca. `que`: quieta, pesca, vuela o posada. */
function garza(m, x, y, z, s, ry, que = 'quieta') {
  const B = ['#dfe8ee', '#ffffff'], PA = '#3a3f4a', PICO = '#ffb53d';
  m.en({ x, y, z, ry, s }, () => {
    const alto = que === 'posada' ? 0.42 : que === 'vuela' ? 0 : 0.95;
    if (que !== 'vuela') { for (const l of [-1, 1]) if (!(que === 'quieta' && l > 0)) m.tubo([[0.02 * l, alto + 0.04, l * 0.1], [-0.03, alto * 0.5, l * 0.1], [0.03, 0, l * 0.1]], 0.026, PA, { n: 5, tramos: 4 }).tubo([[0.03, 0.01, l * 0.1], [0.2, 0.01, l * 0.13]], 0.02, PA, { n: 4, tramos: 1 }); if (que === 'quieta') m.tubo([[0.0, alto + 0.04, 0.1], [0.14, alto - 0.28, 0.1], [-0.06, alto - 0.42, 0.1]], 0.026, PA, { n: 5, tramos: 6 }); } else for (const l of [-1, 1]) m.tubo([[-0.4, 0.06, l * 0.06], [-1.05, 0.02, l * 0.07]], 0.024, PA, { n: 5, tramos: 1 });
    m.en({ y: alto + 0.24, rz: que === 'vuela' ? 0.02 : -0.34 }, () => { m.torno([[0, -0.52], [0.1, -0.44], [0.24, -0.12], [0.23, 0.16], [0.11, 0.38], [0, 0.46]], B, { rz: -PI / 2, sx: 0.92, n: 18 }); for (let i = 0; i < 4; i++) m.pon(new T.SphereGeometry(1, 9, 6), '#eef4f8', { x: -0.42 - i * 0.04, y: -0.02 - i * 0.035, sx: 0.22, sy: 0.035, sz: 0.07 - i * 0.01, rz: 0.16 }); });
    const cu = que === 'pesca' ? [[0.34, alto + 0.3, 0], [0.66, alto + 0.42, 0], [0.86, alto + 0.05, 0], [0.92, alto - 0.42, 0]] : que === 'vuela' ? [[0.36, 0.3, 0], [0.62, 0.42, 0], [0.6, 0.2, 0], [0.82, 0.2, 0]] : [[0.3, alto + 0.42, 0], [0.52, alto + 0.66, 0], [0.3, alto + 0.98, 0], [0.42, alto + 1.3, 0]];
    m.tubo(cu, (t) => 0.115 - 0.05 * t, '#ffffff', { n: 9, tramos: 16 }); const [hx, hy] = cu[3], rz = que === 'pesca' ? -1.25 : que === 'vuela' ? -0.02 : -0.12;
    m.en({ x: hx, y: hy, rz }, () => { m.pon(new T.SphereGeometry(1, 14, 10), '#ffffff', { x: 0.06, sx: 0.15, sy: 0.1, sz: 0.09 }).cil(0.004, 0.042, 0.46, PICO, { x: 0.4, y: -0.012, rz: -PI / 2 - 0.04, n: 7 }); for (const l of [-1, 1]) m.esfera(0.02, '#1c1a24', { x: 0.11, y: 0.025, z: 0.078 * l, n: 6 }); m.tubo([[-0.04, 0.05, 0], [-0.22, 0.07, 0], [-0.4, -0.02, 0]], (t) => 0.022 * (1 - t * 0.8), '#ffffff', { n: 5, tramos: 5 }); });
    if (que === 'vuela') for (const l of [-1, 1]) { const f = new T.Shape().moveTo(0.34, 0).quadraticCurveTo(0.4, 0.7, 0.1, 1.5).quadraticCurveTo(-0.05, 1.72, -0.18, 1.6).lineTo(-0.24, 1.36).lineTo(-0.36, 1.3).lineTo(-0.34, 1.0).lineTo(-0.46, 0.86).lineTo(-0.38, 0.3).lineTo(-0.34, 0).lineTo(0.34, 0); m.placa(f, 0.03, '#f6fbff', { y: 0.28, rx: l * 1.05, sz: 1, bisel: 0.012 }); }
    else for (const l of [-1, 1]) m.pon(new T.SphereGeometry(1, 14, 9), ['#d3dfe8', '#fbfdff'], { x: -0.06, y: alto + 0.26, z: 0.18 * l, sx: 0.4, sy: 0.19, sz: 0.07, rz: -0.42 });
  });
}
/** Luces de Navidad por `pts` (solo cuando toca). */
const luces = (c, pts, cae = 0.14, cada = 0.36, k = 1) => c.luces(pts, cae, cada, k);

/** El faro y el molino son los de la franja de siempre (lugares.js), con su suelo y su sendero. */
function suyo(k, hacer, o) {
  const X = L.cx(k);
  return {
    suyo: true, cruza: true, senda: (x) => L.senda(X + x), suelo: (x, z, y, H) => L.suelo(X + x, z) + H * paso(-9.4, -5.4, z),
    haz(c) {
      L.HAL.length = 0;
      for (const l of L.LAMP) l.length = 0;
      const G = new T.Group();
      c.en({ x: -X, y: c.H }, () => hacer(c.m, c.v, G));
      G.position.set(-X, c.H, 0);
      G.traverse((q) => { if (q.isMesh) q.material = c.obra; });
      c.G.add(G);
      for (const [x, y, z, r] of L.HAL) c.hal(x - X, y + c.H, z, r);
      for (const [x, y, z, r] of L.LAMP[k]) c.lamp(x - X, y + c.H, z, r);
      let rueda = null;
      G.traverse((q) => { if (q.userData.actor === 'rueda') rueda = q; });
      if (rueda) c.vive((t) => { rueda.rotation.z = -t * 0.32; });
    },
    ...o,
  };
}
const faro = suyo(0, L.faro, { ramal: [-0.2, 1.4, 1.5], estorba: [[-0.9, -1.3, 2.9], [2.3, -0.7, 2.7]] });
const molino = suyo(1, L.molino, {
  ramal: [-1.9, 2.6, -1.5], estorba: [[-0.8, -0.6, 3.7], [2.2, 1.2, 2.2], [-3.2, 2.1, 1.1], [3.4, 6, 1.4], [3.7, 8.6, 2.2], [4.6, 11, 1.6], [6, 15, 1.8], [7, 19, 2]],
  // El sendero cruza el arroyo por su puentecito.
  piso: (x, y) => { const t = (x - L.arroyo(8.7)) / 4; return abs(t) < 0.5 ? max(y, 0.15 + cos(t * PI) * 0.46) : y; }, sinCama: (x) => abs(x - L.arroyo(8.7)) < 1.9,
  tinte: (c, x, z, _y, { g }) => { c.lerp(CB.set('#e9cf95'), paso(L.ANCHO * 1.55, L.ANCHO * 1.2, abs(x - L.arroyo(z)) + (g - 0.5) * 0.3) * 0.8); },
});

const embarcadero = {
  ramal: [-5.2, 4.2, 0.6], vista: [0.6, 5.6], faroles: [[7.2, 5.4]], arbol: [6.4, 3.6],
  estorba: [[-5.2, 3.6, 1.3], [0, -1, 6.4], [2, 3.2, 3.6], [-7.3, 3.2, 1.0]],
  suelo: (x, z, y) => mezcla(y, -1.5, ovalo(x, z, 0.8, -3.6, 7.6, 8.4, 0.8, 1)),
  haz(c) {
    const { m, v, h, az } = c, Y = 0.62;
    muelle(m, [[-5.2, 4.5], [-5.2, -1.5]], Y, 1.9, -1.6, az); muelle(m, [[-6.15, -1.9], [5.6, -1.9]], Y, 1.9, -1.7, az);
    // La portada del muelle, con su campana y su techito.
    c.en({ x: -5.2, z: 3.75 }, () => {
      for (const l of [-1, 1]) m.bloque(0.26, 3.5, 0.26, MADO, { x: l * 1.12, y: Y + 1.7, r: 0.05 }).bloque(0.8, 0.15, 0.14, MAD, { x: l * 0.8, y: Y + 2.98, rz: l * -0.8, r: 0.03 });
      m.bloque(2.9, 0.24, 0.3, MAD, { y: Y + 3.42, r: 0.06 }); for (const l of [-1, 1]) m.bloque(3.3, 0.11, 0.95, l > 0 ? '#2f8a72' : '#246b5a', { y: Y + 3.86, z: l * 0.38, rx: l * 0.55, r: 0.03 });
      m.torno([[0, 0.5], [0.12, 0.5], [0.2, 0.34], [0.24, 0.1], [0.34, 0], [0.3, -0.02], [0, 0.06]], ORO, { y: Y + 2.62, n: 18 }).esfera(0.07, FIERRO, { y: Y + 2.57, n: 8 }).cil(0.02, 0.02, 0.35, FIERRO, { y: Y + 3.24, n: 5 });
      luces(c, [[-1.6, Y + 3.62, 0.82], [0, Y + 3.62, 0.82], [1.6, Y + 3.62, 0.82]], 0.12, 0.28);
    });
    m.cil(0.16, 0.13, 1.5, '#8a5a34', { x: 5.3, y: Y + 0.55, z: -1.1, n: 10 }).cil(0.16, 0.13, 1.5, '#8a5a34', { x: 5.3, y: Y + 0.55, z: -2.7, n: 10 }).esfera(0.17, '#f2dcae', { x: 5.3, y: Y + 1.3, z: -1.1, sy: 0.5, n: 9 }).esfera(0.17, '#f2dcae', { x: 5.3, y: Y + 1.3, z: -2.7, sy: 0.5, n: 9 });
    // El mástil de las banderas, donde el muelle da la vuelta.
    m.cil(0.13, 0.08, 6.6, '#fff4de', { x: -5.9, y: Y + 3.2, z: -2.6, n: 10 }).esfera(0.17, ORO, { x: -5.9, y: Y + 6.6, z: -2.6, n: 12 }).bloque(1.7, 0.1, 0.1, '#fff4de', { x: -5.9, y: Y + 5.1, z: -2.6, r: 0.03 });
    m.cil(0.1, 0.07, 3.6, '#fff4de', { x: 5.3, y: Y + 1.9, z: -2.75, n: 9 }).esfera(0.13, ORO, { x: 5.3, y: Y + 3.75, z: -2.75, n: 10 }); banderines(m, [-5.9, Y + 6.3, -2.6], [5.3, Y + 3.6, -2.75], 0.75, 17); banderines(m, [-5.9, Y + 6.3, -2.6], [-6.3, Y + 3.9, 3.7], 0.35, 8);
    // Dos faroles sobre el muelle y un salvavidas en el poste.
    for (const x of [-2.2, 1.7]) { m.cil(0.06, 0.05, 1.9, FIERRO, { x, y: Y + 0.95, z: -2.7, n: 8 }).cil(0.24, 0.06, 0.18, FIERRO, { x, y: Y + 2.36, z: -2.7, n: 6 }).cil(0.12, 0.18, 0.05, FIERRO, { x, y: Y + 1.92, z: -2.7, n: 6 }); v.cil(0.11, 0.18, 0.34, '#fff3d0', { x, y: Y + 2.11, z: -2.7, n: 6 }); c.hal(x, Y + 2.1, -2.7, 1.5); c.lamp(x, Y + 2, -2.2, 5); }
    m.pon(new T.TorusGeometry(0.36, 0.11, 10, 26), (x, y) => ((Math.atan2(y, x) * 2 / PI + 8.5) % 1 < 0.42 ? '#e2492f' : '#fff6e4'), { x: -4.18, y: Y + 0.35, z: 2.2, ry: PI / 2 });
    // La lancha del paseo, con su toldo a rayas.
    const barco = (x, z, k, ry, toldo) => c.en({ x, y: -0.02, z, ry, s: k }, () => {
      const b = barca(); m.pon(b, b.attributes.color.array);
      if (!toldo) return;
      for (const a of [-1.3, 1.25]) for (const b of [-0.55, 0.55]) m.cil(0.04, 0.035, 1.85, '#fff4de', { x: a, y: 0.92, z: b * (a > 0 ? 0.95 : 1), n: 7 });
      const n = 10; for (let i = 0; i < n; i++) lamina(m, 2, 9, (u, w) => { const X = -1.62 + ((i + u) / n) * 3.24, q = (w - 0.5) * 2; return [X, 1.86 + 0.3 * (1 - q * q) - (abs(q) > 0.97 ? 0.1 : 0), -q * 0.86]; }, i % 2 ? '#fff4de' : '#1f8f8c', 0.03);
      for (let i = 0; i < 13; i++) for (const l of [-1, 1]) m.cil(0.1, 0.1, 0.03, i % 2 ? '#fff4de' : '#1f8f8c', { x: -1.5 + i * 0.25, y: 1.8, z: l * 0.87, rx: PI / 2, n: 10 });
      luces(c, [[-1.62, 1.85, 0.92], [0, 1.85, 0.92], [1.62, 1.85, 0.92]], 0.1, 0.24);
    });
    barco(-0.4, 0.85, 1.42, -0.06, true); barco(3.6, -5.6, 0.98, 0.35, false);
    c.oso('pescador', -1.35, 0.8, { y: -0.42, alto: 2.25, ry: 0.35, guarda: true, pose: { saluda: 1, brazo: -1 }, t: 2.2 }); c.oso('osezna', 0.55, 0.8, { y: -0.32, alto: 1.75, ry: 0.1, t: 1.4 });
    m.en({ x: 2.6, y: 0.05, z: 1.15, ry: 0.1 }, () => { m.tubo([[-0.6, 0.2, 0.2], [1.5, -0.35, 0.6]], 0.045, '#c98a4a', { n: 6, tramos: 2 }); });
    // El velero, atrás, y las cuerdas de amarre.
    const vl = velero(); m.pon(vl, vl.attributes.color.array, { x: -2.6, y: -0.2, z: -6.1, s: 0.56, ry: 0.12 });
    m.tubo([[1.65, 0.25, 0.55], [2.1, 0.05, -0.3], [2.5, Y + 0.1, -0.95]], 0.035, '#e6cf9c', { n: 5 }); m.cil(0.1, 0.13, 0.34, '#6e4026', { x: 2.5, y: Y + 0.2, z: -1.0, n: 9 });
    // La carga: canastos, un barril y dos remos apoyados.
    for (const [x, z, s] of [[3.5, -2.3, 1], [4.1, -1.75, 0.8]]) m.torno([[0, 0], [0.26, 0], [0.36, 0.42], [0.4, 0.44], [0.36, 0.48], [0, 0.4]], '#d9a45a', { x, y: Y + 0.05, z, s, n: 14 }); for (let i = 0; i < 9; i++) m.esfera(0.13, i % 2 ? '#ff9a2e' : '#ffc24a', { x: 3.5 + cos(i * 2.4) * 0.2, y: Y + 0.52 + (i % 3) * 0.05, z: -2.3 + sin(i * 2.4) * 0.2, n: 8 });
    c.oso('maestra', -5.0, 0.4, { y: Y + 0.04, alto: 2.45, ry: 0.75, guarda: true, pose: { manos: [null, TOMA.senala] }, t: 1.1 });
  },
};

const garzas = {
  vista: [0, 6.4], faroles: [[-7.2, 5.6], [7.4, 5.4]], ramal: [4.9, 4.6, -1], arbol: [-7.4, 2.6],
  estorba: [[0, -2, 6.6], [4.8, 3.8, 2.0], [-3, 3, 3.4]],
  suelo: (x, z, y) => { const a = mezcla(y, -1.25, ovalo(x, z, -0.4, -3.2, 8.2, 8.0, 0.8, 1)); return max(a, mezcla(-1.25, 0.62, ovalo(x, z, 0.9, -3.4, 3.5, 2.4, 0.35, 1.02))); },
  haz(c) {
    const { m, h, v, az } = c, y0 = c.y(1.4, -3.6);
    // El amate inclinado sobre el agua, con sus raíces a la vista.
    const T1 = [[1.7, y0 - 0.2, -3.7], [1.5, y0 + 1.5, -3.6], [0.6, y0 + 3.0, -3.4], [-1.0, y0 + 4.1, -3.1]];
    m.tubo(T1, (t) => 0.52 - 0.26 * t, ['#8a7058', '#b39878'], { n: 12, tramos: 22 }); for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, r = 1.0 + az() * 0.7; m.tubo([[1.65, y0 + 0.7, -3.68], [1.65 + cos(a) * r * 0.55, y0 + 0.22, -3.68 + sin(a) * r * 0.5], [1.65 + cos(a) * r, y0 - 0.5, -3.68 + sin(a) * r * 0.8]], (t) => 0.2 - 0.11 * t, '#8a7058', { n: 7, tramos: 8 }); }
    for (const [a, b, d] of [[-2.9, 4.9, -2.7], [-1.4, 5.7, -3.6], [0.4, 5.3, -2.9], [2.0, 4.9, -3.7], [0.8, 4.1, -4.4]]) m.tubo([[a > 0 ? 0.7 : -0.4, y0 + (a > 0 ? 2.9 : 3.7), -3.3], [(a + 0.3) * 0.6, y0 + b * 0.82, (d - 3.3) / 2], [a, y0 + b, d]], (t) => 0.2 - 0.13 * t, '#9a8066', { n: 7, tramos: 8 });
    for (const [a, b, d, r] of [[-3.1, 5.1, -2.7, 0.95], [-2.1, 5.6, -3.2, 1.15], [-0.9, 6.1, -3.6, 1.2], [0.5, 5.8, -3.0, 1.1], [1.7, 5.2, -3.7, 1.0], [2.5, 4.7, -3.9, 0.75], [0.7, 4.8, -4.5, 0.9], [-3.9, 4.6, -2.5, 0.62], [-0.4, 5.2, -2.4, 0.8]]) follaje(h, a, y0 + b, d, r, ['#2f6f4a', '#8fc663'], ((a + 9) * 3) | 0);
    // Las barbas que cuelgan hasta el agua.
    for (let i = 0; i < 13; i++) { const a = -3.6 + i * 0.5, b = y0 + 4.6 + (i % 3) * 0.2, l = 1.0 + ((i * 7) % 5) * 0.3; h.tubo([[a, b, -2.5 + (i % 2) * 0.4], [a + 0.06, b - l * 0.6, -2.45 + (i % 2) * 0.4], [a, b - l, -2.5 + (i % 2) * 0.4]], (t) => 0.06 - 0.035 * t, '#6fa05a', { n: 5, tramos: 4 }); }
    garza(m, -3.6, -0.62, 0.9, 1.62, -0.25, 'quieta'); garza(m, -5.5, -0.6, -1.2, 1.4, 0.3, 'pesca'); garza(m, 3.3, c.y(3.2, -2.2) - 0.06, -2.2, 1.5, PI + 0.3, 'quieta'); garza(m, -0.4, -0.6, 1.6, 1.45, PI + 0.25, 'pesca');
    garza(m, -1.2, y0 + 6.95, -3.4, 1.35, 0.3, 'posada'); garza(m, 1.8, y0 + 5.95, -3.6, 1.25, PI - 0.2, 'posada');
    // Una más planea sobre el agua, en una vuelta larga.
    const g = new Modelo();
    garza(g, 0, 0, 0, 1.5, 0, 'vuela');
    const va = c.extra(new T.Mesh(g.geometria(), c.obra)), alto = y0 + 5.2;
    c.vive((t) => {
      const a = t * 0.23 + 0.5;
      va.position.set(0.6 + cos(a) * 8, alto + sin(a * 2 + 1) * 0.5, -12.2 + sin(a) * 2.6); // siempre por detrás de la copa: no la atraviesa
      va.rotation.set(0.24, -Math.atan2(cos(a) * 2.6, -sin(a) * 8), 0, 'YXZ');
    });
    // El nido, en la copa.
    m.pon(new T.TorusGeometry(0.42, 0.16, 7, 18), '#b98a52', { x: -1.25, y: y0 + 6.95, z: -3.4, rx: PI / 2 }); for (const [a, b] of [[0, 0.1], [-0.2, -0.08], [0.18, -0.06]]) m.esfera(0.13, '#cfe6ee', { x: -1.25 + a, y: y0 + 7.0, z: -3.35 + b, sy: 1.25, n: 9 });
    for (const [x, z, s] of [[-6.6, 2.6, 1.15], [-5.8, 3.2, 0.9], [5.9, -0.6, 1.1], [6.4, 0.5, 0.95], [-7.1, -1.8, 1.1], [2.9, -5.2, 0.9]]) P.junco(h, x, max(-0.5, c.y(x, z)), z, s, az);
    // La cerca de caña desde donde se miran sin asustarlas.
    m.en({ x: 4.6, y: c.y(4.6, 2.9), z: 2.7, ry: -0.12 }, () => { for (let i = 0; i < 15; i++) m.cil(0.07, 0.07, 1.25 + az() * 0.22, i % 2 ? '#d9b46a' : '#c79f55', { x: -1.5 + i * 0.215, y: 0.55, n: 7 }); for (const b of [0.4, 0.95]) m.bloque(3.3, 0.08, 0.08, '#8a5a34', { y: b, z: 0.09, r: 0.02 }); });
    c.oso('osezno', 3.9, 4.1, { alto: 1.9, ry: PI - 0.55, t: 1, guarda: true }); c.oso('abuela', 5.5, 4.3, { alto: 2.35, ry: PI + 0.5, t: 2, pose: { manos: [TOMA.senala, null] } });
  },
};

const RIO = (z) => -0.2 + sin(z * 0.28 + 1) * 0.75 + max(0, z - 10) * 0.16;
const vado = {
  faroles: [[-6.4, 5.4], [6.5, 5.6]], arbol: [-7.2, 3.4],
  estorba: [[0, -3.5, 5.2], [0, 1, 3.4], [0, 4.5, 3.1], [0, 8.6, 3.2], [0.6, 12, 3], [1.4, 16, 3.2], [2.4, 21, 3.6], [-3.3, 6.2, 0.9]],
  suelo: (x, z, y, H) => { const d = abs(x - RIO(z)), roc = mezcla(y, 1.7 + H * 0.3, ovalo(x, z, -0.2, -5.4, 6.6, 3.6, 0.55, 1)); return mezcla(-0.95, mezcla(roc, y, paso(-1.2, 0, z)), paso(1.7, 3.0, d + 9 * paso(-3.5, -4.1, z))); },
  sinCama: (x) => abs(x) < 3.0, sinBrasa: (x) => abs(x) < 2.9,
  piso: (x, s) => (abs(x) < 3 ? 0.14 : s),
  haz(c) {
    const { m, h, v, az } = c;
    // La peña de donde baja el agua, en tres escalones.
    const pe = [[-3.9, 0.9, -4.0, 1.7, 0], [-2.7, 1.9, -5.0, 1.8, 1], [3.7, 1.0, -4.2, 1.75, 2], [2.7, 2.0, -5.1, 1.75, 3], [-2.35, 0.35, -2.7, 1.1, 4], [2.4, 0.35, -2.8, 1.15, 5], [0, 1.4, -6.3, 2.2, 2], [-4.9, 0.3, -2.4, 0.95, 3], [4.9, 0.3, -2.7, 1.0, 1], [-1.75, 3.2, -5.7, 1.0, 5], [1.8, 3.1, -5.6, 1.05, 4], [0, 1.2, -5.0, 1.5, 0]];
    for (const [x, y, z, s, i] of pe) m.pon(roca(i), ['#7f8a92', '#b9bdb2'], { x, y, z, s, sy: s * 1.1, ry: i * 1.7 });
    m.bloque(3.1, 3.0, 1.2, '#6f7a82', { y: 1.5, z: -4.5, r: 0.3 }); caida(c, [[0, 3.14, -5.3], [0, 3.16, -4.2], [0, 2.7, -3.72], [0, 1.55, -3.56]], (t) => 1.7 + t * 0.35, 16); m.bloque(2.9, 0.34, 1.1, '#8f989c', { y: 1.32, z: -3.55, r: 0.14 });
    caida(c, [[0, 1.56, -3.7], [0, 1.55, -3.05], [0.02, 1.1, -2.85], [0.02, -0.32, -2.72]], (t) => 2.15 + t * 0.5, 18); espuma(m, 0, -0.3, -2.3, 1.6, 0.55, 30); for (const [x, y, z] of [[-1.9, 2.3, -3.6], [2.0, 2.3, -3.7], [-3.4, 2.9, -4.2], [3.4, 2.9, -4.4], [-4.6, 1.2, -2.0], [4.7, 1.25, -2.2], [-0.9, 3.9, -5.7], [1.2, 3.9, -5.7], [-2.6, 1.0, -2.0], [2.7, 1.0, -2.0]]) P.helecho(h, x, y, z, 0.75 + az() * 0.3, az);
    for (const [x, z, s] of [[-3.2, 1.5, 0.7], [3.1, 3.1, 0.62], [-2.9, 4.6, 0.5], [3.4, -0.6, 0.8], [3.3, 11.6, 0.55], [-1.9, 12.4, 0.6], [4.6, 15.8, 0.7], [-0.9, 17.5, 0.55]]) m.pon(roca((s * 10) | 0), ['#8a949a', '#c3c6bb'], { x, y: c.y(x, z) + 0.1, z, s, ry: s * 9 });
    // Las cinco piedras del paso, planas y con musgo; en el centro de cada una, una lucecita.
    for (let i = 0; i < 5; i++) { const x = -2.28 + i * 1.14, z = c.senda(x) + (i % 2 ? 0.24 : -0.2), r = 0.56 + (i % 2) * 0.07; m.torno([[0, -0.9], [r * 0.9, -0.9], [r * 1.06, -0.12], [r, 0.06], [r * 0.82, 0.13], [0, 0.15]], ['#7d868c', '#cfd0c3'], { x, z, ry: i, sz: 0.92, n: 11 }); m.torno([[r * 1.0, 0.02], [r * 0.94, 0.09], [r * 0.72, 0.145]], '#7faf5a', { x, z, ry: i * 2, sz: 0.92, n: 11 }); v.cil(0.2, 0.2, 0.03, '#ffb84a', { x, y: 0.155, z, n: 14 }); m.pon(new T.TorusGeometry(0.21, 0.035, 6, 18), '#6d767c', { x, y: 0.155, z, rx: PI / 2 }); }
    c.hal(-1.6, 0.4, 8.6, 1.3); c.hal(1.6, 0.4, 8.6, 1.3); c.lamp(0, 1.4, 9.4, 4.6); c.lamp(0, 1.6, -1.4, 4.4);
    c.animal('rana', 3.0, 5.9, { alto: 0.95, ry: -0.5, y: c.y(3.0, 5.9) }); c.animal('rana', -3.1, 1.5, { alto: 0.8, ry: 0.6, y: 0.55 });
    // Quien cruza por el agua, y quien lo espera al otro lado.
    c.oso('osezna', 1.7, 1.2, { y: -0.62, alto: 1.95, ry: -0.35, guarda: true, pose: { saluda: 1, brazo: 0 }, t: 1.6 }); c.oso('globero', 4.4, 5.2, { alto: 2.45, ry: -0.6, guarda: true, t: 2.4 });
  },
};

const petalo = new T.SphereGeometry(1, 9, 7), loto = (m, v, x, y, z, s, t = ['#fff0f6', '#ff5fa6'], abre = 1) => {
  for (const [n, a, l, w] of [[9, 1.12 * abre, 0.62, 0.2], [8, 0.78 * abre, 0.6, 0.19], [6, 0.38 * abre, 0.5, 0.16]]) for (let i = 0; i < n; i++) m.en({ x, y, z, ry: (i / n) * 2 * PI + n, s }, () => m.en({ rx: a }, () => m.pon(petalo, t, { y: l * 0.56, sx: w, sy: l * 0.56, sz: 0.07 })));
  v.esfera(0.15, '#ffd45e', { x, y: y + 0.16 * s, z, s, sy: 0.7 * s, n: 12 });
};
const hojaL = (m, x, z, r, ry, y = -0.27, tono = ['#3f8f55', '#7cc063']) => {
  const pos = [0, 0, 0], ix = [], n = 40, a0 = 0.16, col = []; for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (2 * PI - 2 * a0); for (const [q, h] of [[0.55, 0.012], [0.93, 0.0], [1, 0.14], [1.03, 0.14], [1.0, -0.05]]) pos.push(cos(a) * q * r, h * (r > 0.8 ? 1.25 : 0.8), sin(a) * q * r); }
  for (let i = 0; i < n; i++) { const k = 1 + i * 5; ix.push(0, k + 5, k); for (let j = 0; j < 4; j++) ix.push(k + j, k + 5 + j, k + j + 1, k + j + 1, k + 5 + j, k + 6 + j); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); const A = new T.Color(tono[0]), B = new T.Color(tono[1]), R = new T.Color('#c96a5a'), t = new T.Color();
  for (let i = 0; i < pos.length / 3; i++) { const k = (i - 1) % 5, w = floor((i - 1) / 5); t.copy(B).lerp(A, i ? (w % 4 < 1.5 ? 0.5 : 0) : 0); if (i && k >= 2) t.copy(R).lerp(B, 0.35); t.toArray(col, i * 3); }
  m.pon(g, new Float32Array(col), { x, y, z, ry });
};
const ninfas = {
  faroles: [[-7.5, 5.8], [7.6, 5.7]], vista: [0, 6.2], arbol: [7.5, 3.2],
  estorba: [[0, -1.5, 7], [-3, 3, 4], [3, 3, 4]],
  suelo: (x, z, y) => mezcla(y, -1.1, ovalo(x, z, 0, -1.4, 7.9, 8.2, 0.86, 1)),
  tinteAgua: (x, z, h) => ['#2f8a86', 0.35 * paso(0, 0.5, h)],
  haz(c) {
    const { m, h, v, az } = c;
    for (const [x, z, r, a] of [[-3.5, 1.7, 1.75, 0.4], [0.6, 2.9, 1.45, 2], [3.9, 1.1, 1.8, 4], [0.1, -0.8, 1.55, 5.2], [-5.6, -1.2, 1.2, 1], [-2.2, -3.4, 1.35, 3], [2.6, -3.0, 1.4, 0.5], [5.8, -2.1, 1.1, 2.2], [-1.6, 4.4, 0.8, 1.4], [2.7, 4.3, 0.75, 4.4], [-5.4, 3.5, 0.8, 5], [5.9, 3.4, 0.72, 0.2], [-0.5, -5.4, 1.0, 1.1], [4.4, -5.0, 0.85, 3.3], [-4.6, -4.9, 0.9, 2.6]]) hojaL(m, x, z, r, a);
    // Las flores flotando y las altas, sobre su tallo, con las hojas de sombrilla.
    for (const [x, z, s, k] of [[-1.5, 1.0, 1.35, 0], [2.2, 1.2, 1.15, 1], [-4.6, 0.4, 0.95, 1], [5.5, 0.1, 0.9, 0], [0.9, -2.6, 1.1, 0], [-3.8, -2.3, 0.9, 2], [-3.5, 4.1, 0.72, 0]]) loto(m, v, x, -0.24, z, s, [['#fff0f6', '#ff4f9c'], ['#ffffff', '#ffb0d2'], ['#fff0c0', '#ffa01e']][k]);
    const alta = (x, z, H, s, k) => { m.tubo([[x, -0.8, z], [x + 0.1, H * 0.5, z], [x, H, z]], 0.05, '#5c9a4a', { n: 6, tramos: 5 }); loto(m, v, x, H - 0.02, z, s, [['#fff0f6', '#ff4f9c'], ['#ffffff', '#ffb0d2']][k % 2], 0.82); c.hal(x, H + 0.3, z, 1.0); };
    const sombrilla = (x, z, H, r, k = 0) => { m.tubo([[x - 0.1, -0.8, z], [x + 0.12, H * 0.5, z], [x, H, z]], 0.05, '#5c9a4a', { n: 6, tramos: 5 }); m.torno([[0, -0.02], [r * 0.3, 0.05], [r * 0.8, 0.14], [r, 0.06], [r * 0.8, 0.1], [0, -0.06]], ['#3a8a55', '#8fd074'], { x, y: H, z, rx: 0.16, rz: k * 0.14, n: 22 }); };
    alta(-5.9, -3.4, 2.9, 1.15, 0); alta(-4.4, -5.6, 3.5, 1.2, 1); alta(4.2, -4.0, 3.2, 1.2, 0); alta(6.5, -4.6, 2.6, 1.05, 1); alta(1.0, -6.0, 3.0, 1.1, 0);
    sombrilla(-5.0, -4.4, 2.2, 1.0, 1); sombrilla(-6.9, -4.3, 1.8, 0.9, -1); sombrilla(5.4, -5.2, 2.2, 1.05, 1); sombrilla(3.0, -5.6, 1.8, 0.85, -1); sombrilla(-0.6, -6.4, 2.0, 0.9, 1); sombrilla(-2.6, -5.9, 2.5, 0.95, -1); sombrilla(7.2, -3.4, 1.7, 0.8, 1);
    c.lamp(-1.5, 0.9, 1.8, 4.6); c.lamp(4.6, 1.8, -2.6, 5); c.lamp(-4.9, 2.0, -3, 5);
    c.oso('osezno', 3.9, 1.0, { y: 0.02, alto: 1.95, ry: -0.5, guarda: true, pose: { brinca: 0.5 }, t: 2 }); c.oso('panadera', 6.1, 5.4, { alto: 2.45, ry: -1.15, guarda: true, pose: { manos: [TOMA.senala, null] }, t: 1.2 });
    c.animal('rana', 0.7, 2.9, { alto: 1.0, ry: -0.3, y: -0.24 }); c.animal('rana', 0.1, -0.8, { alto: 0.85, ry: 0.7, y: -0.24 });
  },
};

// Los dos lugares grandes, uno por etapa: miden 36 metros, el doble que una parada.
const PIE = '#d9cfb4', PIE2 = '#c4b897', PIEO = '#a3987c';
/** Un pebetero de piedra con su fuego. */
const pebetero = (c, x, y, z, s = 1) => { const { m, v } = c; m.torno([[0, 0], [0.5, 0], [0.5, 0.16], [0.28, 0.3], [0.24, 0.95], [0.52, 1.2], [0.62, 1.45], [0.5, 1.45], [0, 1.3]], [PIEO, PIE], { x, y, z, s, n: 20 }); v.torno([[0, 1.3], [0.36, 1.42], [0.32, 1.8], [0.13, 2.4], [0, 2.7]], '#ffb43e', { x, y, z, s, n: 12 }).torno([[0, 1.3], [0.2, 1.42], [0.15, 1.8], [0, 2.2]], '#fff0b4', { x, y, z: z + 0.16 * s, s, n: 10 }); c.hal(x, y + 1.9 * s, z, 2.1 * s); c.lamp(x, y + 2.0 * s, z + 0.8, 7 * s); };
const escalinata = {
  ramal: [0, 5.0, 0], estorba: [[0, -3, 11.5], [-9, 3, 3.6], [9, 3, 3.6], [0, 4, 5], [-13.4, 1.2, 1.9], [13.6, 1.4, 2.2]], faroles: [[-15.5, 5.8], [15.5, 5.8]], arbol: [-14.4, 3.4], menos: { arbol: 0.8 },
  suelo: (x, z, y, H) => mezcla(y, H + 0.7, ovalo(x, z, 0, -2, 13.5, 8.6, 0.8, 1)),
  tinte: (c, x, z, y, { g }) => { const d = max(abs(x) / 10.8, abs(z - 0.8) / 5.4); if (z > 2.6) { const r = ((x + 40) * 0.78 + (floor(z * 1.1) % 2) * 0.5) % 1, q = (z * 1.1) % 1; c.lerp(CB.set(r < 0.06 || q < 0.07 ? '#a08f6c' : g > 0.5 ? '#d9cba6' : '#cbbb94'), 0.92 * paso(1.02, 0.94, d + (g - 0.5) * 0.08)); } else c.lerp(CB.set('#b9a87f'), 0.5 * paso(1.2, 0.9, d)); },
  haz(c) {
    const { m, h, v, az, H } = c, y = H + 0.66, Z = -3.2, N = 6, A = 1.18, W0 = 19.5, D0 = 11.6, IN = 1.36;
    // Seis cuerpos en talud, cada uno con su cornisa y las piedras a la vista.
    const cuerpo = (w, d, yy, a, t) => { const q = 0.32, g = new T.CylinderGeometry(1, 1, 1, 4, 1).rotateY(PI / 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const arr = p.getY(i) > 0, sx = Math.sign(p.getX(i)), sz = Math.sign(p.getZ(i)); if (abs(p.getX(i)) + abs(p.getZ(i)) < 0.01) { p.setY(i, arr ? a : 0); continue; } p.setXYZ(i, sx * (w / 2 - (arr ? q : 0)), arr ? a : 0, sz * (d / 2 - (arr ? q : 0))); } g.deleteAttribute('uv'); const n = g.toNonIndexed(); n.computeVertexNormals(); m.pon(n, t, { y: yy, z: Z }); };
    for (let i = 0; i < N; i++) {
      const w = W0 - i * IN * 2, d = D0 - i * IN * 1.45, yy = y + i * A; cuerpo(w, d, yy, A - 0.2, i % 2 ? [PIE2, PIE] : ['#b8ab88', '#d2c7a8']); m.bloque(w - 0.34, 0.26, d - 0.34, '#e6dcc2', { y: yy + A - 0.13, z: Z, r: 0.07 });
      for (let k = 0; k < w * 1.5; k++) { const x = (az() - 0.5) * (w - 1.2); if (abs(x) < 2.7) continue; const t = 0.12 + az() * 0.62; m.bloque(0.5 + az() * 0.4, 0.24, 0.08, ['#e0d6ba', '#b3a682', '#a3967a'][floor(az() * 3)], { x, y: yy + t, z: Z + d / 2 - 0.33 * (t / (A - 0.2)) + 0.0, rx: -0.3, r: 0.04 }); }
      // Los tableros rojos con su greca, como quedaban recién pintados.
      if (i % 2 === 1) for (const l of [-1, 1]) for (let k = 0; k < 3 - floor(i / 3); k++) { const x = l * (3.6 + k * 1.95); if (abs(x) > w / 2 - 1) continue; m.bloque(1.5, 0.56, 0.09, '#b8452f', { x, y: yy + 0.5, z: Z + d / 2 - 0.12, rx: -0.3, r: 0.04 }); m.tubo([[x - 0.55, yy + 0.34, Z + d / 2 - 0.0], [x - 0.55, yy + 0.66, Z + d / 2 - 0.1], [x - 0.1, yy + 0.66, Z + d / 2 - 0.1], [x - 0.1, yy + 0.46, Z + d / 2 - 0.04], [x + 0.2, yy + 0.46, Z + d / 2 - 0.04], [x + 0.2, yy + 0.66, Z + d / 2 - 0.1], [x + 0.56, yy + 0.66, Z + d / 2 - 0.1], [x + 0.56, yy + 0.34, Z + d / 2]], 0.045, '#f7e7c2', { n: 5, tramos: 42 }); }
      if (i && i < 5) for (const l of [-1, 1]) if (az() < 0.85) { const x = l * (w / 2 - 0.5 - az() * 1.4); follaje(h, x, yy + A * 0.1 - A + A + 0.06, Z + d / 2 + 0.1 + IN * 0.25, 0.34 + az() * 0.16, ['#3f7f45', '#9fcf6a'], i, true); }
    }
    // La escalinata, con sus alfardas y un pebetero en cada descanso.
    const top = y + N * A, zp = Z + D0 / 2 + 1.7, zt = Z + (D0 - (N - 1) * IN * 1.45) / 2 - 0.1, ne = 26; for (let i = 0; i < ne; i++) { const t = i / ne, yy = mezcla(y, top, (i + 1) / ne); m.bloque(3.7, (top - y) / ne + 0.3, 0.5, i % 2 ? '#eee4ca' : '#dfd4b6', { y: yy - (top - y) / ne / 2 - 0.15, z: mezcla(zp, zt, t) - 0.1, r: 0.04 }); }
    const l0 = hypot(zp - zt, top - y), an = Math.atan2(top - y, zp - zt); for (const s of [-1, 1]) { m.bloque(0.72, 0.95, l0 + 0.5, ['#c9bd9c', '#efe6cd'], { x: s * 2.22, y: (y + top) / 2 + 0.02, z: (zp + zt) / 2, rx: an, r: 0.08 }); m.bloque(1.25, 1.25, 1.3, PIE, { x: s * 2.35, y: y + 0.5, z: zp + 0.35, r: 0.1 }).bloque(1.45, 0.22, 1.5, '#efe6cd', { x: s * 2.35, y: y + 1.2, z: zp + 0.35, r: 0.06 }); pebetero(c, s * 2.35, y + 1.28, zp + 0.35, 0.86); }
    // El templo de arriba: tres vanos, el friso y la crestería.
    const Zt = Z - 0.5; m.bloque(6.0, 0.3, 3.0, '#e6dcc2', { y: top + 0.1, z: Zt, r: 0.06 }); for (const x of [-2.55, -0.95, 0.95, 2.55]) m.bloque(0.72, 1.9, 0.72, PIE, { x, y: top + 1.15, z: Zt + 1.0, r: 0.06 }); m.bloque(5.8, 1.9, 1.5, PIE2, { y: top + 1.15, z: Zt - 0.55, r: 0.06 }); for (const x of [-1.75, 0, 1.75]) { m.caja(1.0, 1.75, 0.1, '#4a2a20', { x, y: top + 1.05, z: Zt + 0.25 }); v.bloque(0.62, 1.1, 0.06, '#ffb84a', { x, y: top + 0.85, z: Zt + 0.32, r: 0.1 }); c.hal(x, top + 1.0, Zt + 1.3, 1.5); }
    m.bloque(6.2, 0.3, 3.0, '#efe6cd', { y: top + 2.2, z: Zt, r: 0.06 }).bloque(5.7, 0.7, 2.5, '#b8452f', { y: top + 2.66, z: Zt, r: 0.06 }).bloque(6.1, 0.24, 2.9, '#efe6cd', { y: top + 3.08, z: Zt, r: 0.06 }); for (let i = 0; i < 7; i++) m.cil(0.2, 0.2, 0.1, i % 2 ? '#f7e7c2' : '#2f9ba0', { x: -2.4 + i * 0.8, y: top + 2.66, z: Zt + 1.28, rx: PI / 2, n: 18 }); for (const [x, a] of [[-1.8, 0.7], [-0.9, 1.05], [0, 1.4], [0.9, 1.05], [1.8, 0.7]]) m.bloque(0.72, a, 0.5, x ? PIE : '#efe6cd', { x, y: top + 3.18 + a / 2, z: Zt, r: 0.07 });
    c.lamp(0, top + 1.3, Zt + 2.6, 6.5);
    // Dos banderas de la montaña y dos pebeteros grandes en la plaza.
    for (const s of [-1, 1]) { m.cil(0.09, 0.07, 4.4, '#8a5a34', { x: s * 3.75, y: top - 2 * A + 2.1, z: Z + 0.9, n: 9 }).esfera(0.15, ORO, { x: s * 3.75, y: top - 2 * A + 4.35, z: Z + 0.9, n: 10 }); lamina(m, 12, 6, (u, w) => [s * 3.75 + 0.06 + u * 1.9 - 0.3 * (1 - abs(w - 0.5) * 2) * paso(0.6, 1, u), top - 2 * A + 4.15 - w * 1.15 - u * 0.1, Z + 0.9 + sin(u * 6 + s) * 0.16 * u], '#ff8420', 0.03); pebetero(c, s * 7.6, c.y(s * 7.6, 4.2) - 0.04, 4.2, 1.2); }
    // La gente: unos suben, otra señala, y el guía explica.
    const esc = (t) => [mezcla(y, top, t) + 0.02, mezcla(zp, zt, t) + 0.1]; { const [a, b] = esc(0.34); c.oso('osezno', -0.8, b, { y: a, alto: 1.95, ry: PI - 0.35, t: 1.1, guarda: true }); const [a2, b2] = esc(0.62); c.oso('dama', 0.75, b2, { y: a2, alto: 2.3, ry: 0.15, t: 2, pose: { saluda: 1, brazo: 0 } }); }
    c.oso('astronomo', -5.0, 4.1, { alto: 2.6, ry: 0.5, t: 1.3, pose: { manos: [null, TOMA.senala] } }); c.oso('osezna', -3.6, 4.7, { alto: 1.95, ry: PI + 0.5, t: 1.8 }); c.oso('sombrerero', 4.75, 4.0, { alto: 2.6, ry: -0.5, guarda: true, t: 1.2 }); c.oso('forastera', 6.35, 5.3, { alto: 2.5, ry: -1.1, t: 2.4 }); c.animal('venado', -11.4, 2.2, { alto: 2.1, ry: 0.5 }); c.animal('cria', -10.3, 3.1, { alto: 1.3, ry: 0.7 });
    P.guineo(h, -12.6, c.y(-12.6, -1.6), -1.6, 1.5, az); P.guineo(h, 13.0, c.y(13, -2), -2, 1.5, az); P.arbol(h, 12.2, c.y(12.2, -4.8), -4.8, 1.7, az); P.arbol(h, -11.9, c.y(-11.9, -5.2), -5.2, 1.6, az); for (const [x, z] of [[-10.6, 3.9], [10.8, 3.2], [-9.4, 5.6], [10.0, 5.4], [-12.6, 4.4]]) P.maguey(h, x, c.y(x, z), z, 0.95, az, 0);
    for (const s of [-1, 1]) luces(c, [[s * 2.7, y + 1.6, zp + 0.4], [s * 2.4, mezcla(y, top, 0.5) + 1.2, (zp + zt) / 2 + 0.3], [s * 2.3, top + 0.7, zt + 0.3]], 0.35, 0.36); luces(c, [[-3.0, top + 2.2, Zt + 1.62], [0, top + 2.2, Zt + 1.62], [3.0, top + 2.2, Zt + 1.62]], 0.16, 0.3); for (const [i, w] of [[2, 14.4], [4, 9]]) luces(c, Array.from({ length: 7 }, (_, k) => [-w / 2 + k * w / 6, y + i * A + 0.02, Z + (D0 - i * IN * 1.45) / 2 + 0.16]).filter(([x]) => abs(x) > 2.6), 0.1, 0.4);
  },
};
/** Un muro con vanos en arco: `v` = [[x, ancho, alto, base]…]. */
const muro = (w, a, vanos, hombro = 0) => { const s = new T.Shape(); s.moveTo(-w / 2, 0).lineTo(w / 2, 0); if (hombro) { s.lineTo(w / 2, a - hombro * 0.55).quadraticCurveTo(w / 2 - hombro * 0.1, a - hombro * 0.1, w / 2 - hombro, a).lineTo(-w / 2 + hombro, a).quadraticCurveTo(-w / 2 + hombro * 0.1, a - hombro * 0.1, -w / 2, a - hombro * 0.55); } else s.lineTo(w / 2, a).lineTo(-w / 2, a); s.lineTo(-w / 2, 0); for (const [x, an, al, b = 0] of vanos) { const p = new T.Path(), r = an / 2; p.moveTo(x - r, b).lineTo(x - r, b + al - r).absarc(x, b + al - r, r, PI, 0, true).lineTo(x + r, b).lineTo(x - r, b); s.holes.push(p); } return s; };
const arco = {
  ramal: [0, 5.2, 0], estorba: [[0, -2, 9.0], [-7, 3, 3], [7, 3, 3], [0, 4, 5], [-10.6, 2, 2.2], [10.6, 2, 2.2]], faroles: [[-15.4, 5.8], [15.4, 5.8]], arbol: [-13.2, 3.2],
  suelo: (x, z, y, H) => mezcla(y, H + 0.8, ovalo(x, z, 0, -1.4, 12.6, 7.8, 0.8, 1)),
  tinte: (c, x, z, y, { g }) => { const d = max(abs(x) / 9.2, abs(z - 1.2) / 5.4), r = hypot(x, z - 2.2), a = Math.atan2(z - 2.2, x); c.lerp(CB.set(((r * 0.92) % 1) < 0.09 || ((a / (2 * PI) + 1) * max(6, floor(r * 0.92) * 7 + 6)) % 1 < 0.05 ? '#a9886a' : g > 0.52 ? '#e8caa0' : '#dcb98c'), 0.92 * paso(1.02, 0.94, d + (g - 0.5) * 0.08)); },
  haz(c) {
    const { m, h, v, az, H } = c, y = H + 0.78, Z = -2.2, F = 1.7, CAL = '#fff3df', CAL2 = '#f3e2c6', TJ = '#c9573a', PI1 = '#c9bda6';
    const cuerpo = (f, yy, t = CAL) => m.placa(f, F, t, { y: yy, z: Z - F / 2, curva: 22, bisel: 0.06 });
    // Tres cuerpos: abajo los tres pasos, en medio tres campanas y arriba la mayor.
    m.bloque(16.4, 0.7, 3.0, PI1, { y: y + 0.1, z: Z, r: 0.1 }); const V1 = [[0, 3.5, 4.7, 0.3], [-4.9, 2.3, 3.5, 0.3], [4.9, 2.3, 3.5, 0.3]], V2 = [[-2.9, 1.75, 2.5, 0.5], [0, 1.75, 2.5, 0.5], [2.9, 1.75, 2.5, 0.5]], V3 = [[0, 2.1, 2.5, 0.3]];
    cuerpo(muro(15.2, 5.9, V1.map(([x, a, b, d]) => [x, a, b, d - 0.02])), y + 0.4); m.bloque(15.9, 0.4, F + 0.75, TJ, { y: y + 6.42, z: Z, r: 0.1 }).bloque(15.5, 0.24, F + 0.5, CAL2, { y: y + 6.12, z: Z, r: 0.06 });
    cuerpo(muro(12.2, 3.7, V2, 2.0), y + 6.6); m.bloque(8.6, 0.34, F + 0.6, TJ, { y: y + 10.36, z: Z, r: 0.08 }); cuerpo(muro(5.4, 3.3, V3, 1.5), y + 10.5); m.bloque(2.6, 0.26, F + 0.45, TJ, { y: y + 13.86, z: Z, r: 0.07 });
    // Pilastras, zócalo de azulejo y arcos de ladrillo.
    for (const x of [-7.2, -2.75, 2.75, 7.2]) m.bloque(0.9, 5.6, 0.5, CAL2, { x, y: y + 3.3, z: Z + F / 2 + 0.1, r: 0.07 }).bloque(1.15, 0.3, 0.75, PI1, { x, y: y + 5.7, z: Z + F / 2 + 0.12, r: 0.06 }).bloque(1.15, 0.5, 0.75, PI1, { x, y: y + 0.7, z: Z + F / 2 + 0.12, r: 0.06 });
    for (const [x, w] of [[-7.2, 0.9], [-2.75, 0.9], [2.75, 0.9], [7.2, 0.9]]) for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) m.bloque(0.27, 0.27, 0.05, (i + j) % 2 ? '#2f7fa8' : '#fff4de', { x: x - 0.3 + i * 0.3, y: y + 1.15 + j * 0.3, z: Z + F / 2 + 0.37, r: 0.02 });
    const dov = ([x, a, b, d], yy) => { const r = a / 2, n = Math.round(r * 7) | 1; for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * PI; m.bloque(0.4, i === (n - 1) / 2 ? 0.62 : 0.46, 0.14, i % 2 ? '#d9714e' : '#c9573a', { x: x + cos(t) * (r + 0.22), y: yy + d + b - r + sin(t) * (r + 0.22), z: Z + F / 2 + 0.1, rz: t - PI / 2, r: 0.04 }); } }; V1.forEach((q) => dov(q, y + 0.4)); V2.forEach((q) => dov(q, y + 6.6)); V3.forEach((q) => dov(q, y + 10.5));
    // Las cuatro campanas, una por cada millón, con su yugo; de noche las alumbra un farol por dentro.
    const campana = (x, yy, s, g = 0) => m.en({ x, y: yy, z: Z, s, rz: g }, () => { m.bloque(1.5, 0.26, 0.4, MADO, { y: 0.12, r: 0.06 }).torno([[0, -0.12], [0.2, -0.12], [0.32, -0.26], [0.38, -0.62], [0.46, -0.98], [0.66, -1.22], [0.68, -1.34], [0.58, -1.34], [0.4, -1.05], [0, -0.9]], ['#ff9d1f', '#ffcf5c'], { n: 30 }).torno([[0.4, -0.72], [0.44, -0.77], [0.42, -0.82]], '#8a5a14', { n: 30 }).cil(0.05, 0.05, 0.7, FIERRO, { y: -1.1, n: 7 }).esfera(0.15, FIERRO, { y: -1.46, n: 10 }); });
    campana(-2.9, y + 6.6 + 2.62, 1.05, 0.16); campana(0, y + 6.6 + 2.62, 1.05, -0.08); campana(2.9, y + 6.6 + 2.62, 1.05, 0.1); campana(0, y + 10.5 + 2.45, 1.28, -0.12); for (const [x, yy] of [[-2.9, 8.0], [0, 8.0], [2.9, 8.0], [0, 11.7]]) c.hal(x, y + yy, Z + 1.2, 1.7);
    // Remates, la estrella de arriba y las cuerdas que bajan.
    for (const x of [-7.4, -5.4, 5.4, 7.4]) m.torno([[0, 0], [0.34, 0], [0.3, 0.2], [0.14, 0.34], [0.34, 0.72], [0.26, 1.02], [0.07, 1.3], [0, 1.5]], CAL2, { x, y: y + 6.6, z: Z, n: 18 }); { const e = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * 0.6283, q = i % 2 ? 0.3 : 0.7; e[i ? 'lineTo' : 'moveTo'](sin(a) * q, cos(a) * q); } v.placa(e, 0.16, '#ffd45e', { y: y + 14.9, z: Z - 0.08, bisel: 0.06 }); m.cil(0.07, 0.07, 0.6, FIERRO, { y: y + 14.2, z: Z, n: 7 }); c.hal(0, y + 14.9, Z + 0.4, 1.8); }
    m.tubo([[-2.9, y + 7.6, Z + 0.1], [-2.98, y + 4.2, Z + 1.5], [-2.9, y + 1.5, Z + 3.0]], 0.045, CUERDA, { n: 5, tramos: 16 }); m.tubo([[2.9, y + 7.6, Z + 0.1], [2.95, y + 4.4, Z + 1.35], [3.4, y + 2.2, Z + 2.5]], 0.045, CUERDA, { n: 5, tramos: 16 }).esfera(0.1, ROJO, { x: 3.4, y: y + 2.15, z: Z + 2.5, sy: 1.6, n: 8 });
    // La bugambilia trepa por el lado derecho; dos bancas de azulejo, y los escalones.
    const B = [['#a81f6a', '#ff6fb4'], ['#b8286f', '#ff8cc4'], ['#2f6f42', '#7cc06a']]; for (let i = 0; i < 74; i++) { const t = i / 74, x = 7.7 - t * t * 5.4 + (az() - 0.5) * 1.3, yy = y + 0.7 + t * 6.6 + (az() - 0.5) * 0.9; follaje(h, x, yy, Z + F / 2 + 0.2 + az() * 0.3, 0.34 + az() * 0.28, B[az() < 0.3 ? 2 : i % 2], i, i % 3 > 0); } for (let i = 0; i < 22; i++) follaje(h, -7.6 + (az() - 0.5) * 1.4, y + 0.6 + az() * 2.2, Z + F / 2 + 0.2 + az() * 0.3, 0.3 + az() * 0.24, B[az() < 0.4 ? 2 : 1], i, true);
    for (let i = 0; i < 3; i++) m.bloque(17.2 + i * 0.7, 0.22, 0.6, i % 2 ? '#d9cdb4' : '#e6dcc6', { y: y + 0.28 - i * 0.2, z: Z + 1.75 + i * 0.5, r: 0.05 }); for (const s of [-1, 1]) { m.bloque(2.8, 0.5, 0.8, CAL, { x: s * 6.9, y: y + 0.3, z: 3.2, r: 0.08 }).bloque(3.0, 0.14, 0.95, TJ, { x: s * 6.9, y: y + 0.62, z: 3.2, r: 0.05 }); for (let i = 0; i < 8; i++) m.bloque(0.26, 0.26, 0.04, i % 2 ? '#2f7fa8' : '#ffce5a', { x: s * 6.9 - 1.05 + i * 0.3, y: y + 0.3, z: 3.62, r: 0.02 }); }
    banderines(m, [-7.4, y + 7.9, Z + 0.3], [-13.6, c.y(-13.6, 1) + 3.6, 1.0], 0.7, 11); banderines(m, [7.4, y + 7.9, Z + 0.3], [13.6, c.y(13.6, 1) + 3.6, 1.0], 0.7, 11); for (const s of [-1, 1]) m.cil(0.1, 0.08, 3.8, '#fff4de', { x: s * 13.6, y: c.y(s * 13.6, 1) + 1.8, z: 1, n: 9 }).esfera(0.15, ORO, { x: s * 13.6, y: c.y(s * 13.6, 1) + 3.75, z: 1, n: 10 });
    for (const s of [-1, 1]) { m.cil(0.03, 0.03, 0.5, FIERRO, { x: s * 4.9, y: y + 3.9, z: Z + 1.1, n: 5 }).cil(0.24, 0.06, 0.2, FIERRO, { x: s * 4.9, y: y + 3.6, z: Z + 1.1, n: 6 }); v.cil(0.12, 0.2, 0.4, '#fff3d0', { x: s * 4.9, y: y + 3.3, z: Z + 1.1, n: 6 }); c.hal(s * 4.9, y + 3.3, Z + 1.1, 1.7); c.lamp(s * 4.9, y + 3.2, Z + 2.2, 6.5); } c.lamp(0, y + 3.0, Z + 3.0, 7.5); c.lamp(-1.6, y + 8.4, Z + 3.0, 7.0); c.lamp(2.2, y + 9.6, Z + 3.2, 7.5);
    // El campanero cuelga de la cuerda; otros se tapan las orejas.
    c.oso('cartero', -1.9, Z + 2.75, { y: y + 0.1, alto: 2.5, ry: -0.35, t: 1.2, guarda: true, pose: { manos: [TOMA.pregon, null] } }); c.oso('osezno', 1.15, 2.7, { alto: 1.95, ry: -0.5, guarda: true, t: 1.6, pose: { manos: [TOMA.sube, TOMA.sube] } }); c.oso('osezna', 3.15, 3.5, { alto: 1.95, ry: -0.7, t: 1.2, pose: { saluda: 1, brazo: 0 } }); c.oso('musico', -6.4, 4.5, { alto: 2.55, ry: 0.4, t: 1.7 }); c.oso('tallador', 6.4, 4.4, { alto: 2.4, ry: -0.4, t: 1.3 });
    P.palma(h, -11.2, c.y(-11.2, -1.2), -1.2, 1.55, az); P.palma(h, 11.4, c.y(11.4, -1.4), -1.4, 1.5, az); P.arbol(h, 13.4, c.y(13.4, -4.4), -4.4, 1.5, az); P.arbol(h, -13.6, c.y(-13.6, -4.6), -4.6, 1.45, az);
    luces(c, Array.from({ length: 9 }, (_, i) => [-7.8 + i * 1.95, y + 6.2, Z + 1.35]), 0.22, 0.34); luces(c, [[-4.4, y + 10.2, Z + 1.25], [0, y + 10.2, Z + 1.25], [4.4, y + 10.2, Z + 1.25]], 0.16, 0.32);
  },
};

/** Los lugares hechos. Uno que falte enseña su prado. */
/** (521) La noche en que se llega se acampa delante del sendero: la carpa y el fuego, a cuántos metros de «Tú» (y su `z`). Donde el agua cruza el prado, el
 * campamento va a un lado: `campo`, el metro del lugar donde se queda «Tú». */
export const CAMPO = { carpa: [-4.9, 12.4], fuego: [-0.95, 12.1] };
molino.campo = -1.8;
vado.campo = -9;
export const LUGARES = { faro, molino, embarcadero, garzas, vado, ninfas, arco, escalinata };
