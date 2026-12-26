// (664) Lo que comparten los lugares de la orilla, sea cual sea el mundo: el hoyo del agua, los banderines, el agua que cae con su espuma, la garza y las luces de Navidad. Los lugares están en lago.js.
import * as T from 'three';
import { mezcla, paso, ruido, semilla } from './util.js';

const { cos, floor, hypot, PI, sin } = Math;
/** Un hoyo o una loma ovalada: 1 en el centro y 0 donde sigue el suelo de siempre. */
export const ovalo = (x, z, cx, cz, rx, rz, a = 0.7, b = 1) => 1 - paso(a, b, hypot((x - cx) / rx, (z - cz) / rz) + (ruido(x * 0.7 + cx, z * 0.7) - 0.5) * 0.16);
/** Una guirnalda de banderines entre dos puntos. */
export function banderines(m, a, b, cae = 0.5, n = 9, tonos = ['#e2492f', '#fff4de', '#1f8f8c', '#ffce5a'], s = 1) {
  const en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - 4 * cae * t * (1 - t), mezcla(a[2], b[2], t)], ry = -Math.atan2(b[2] - a[2], b[0] - a[0]);
  m.tubo(Array.from({ length: 9 }, (_, i) => en(i / 8)), 0.022, '#7a5a3a', { n: 4, tramos: 20, tapas: false });
  const f = new T.Shape([[-0.17, 0], [0.17, 0], [0, -0.42]].map(([x, y]) => new T.Vector2(x, y)));
  for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.5) / n); m.placa(f, 0.025, tonos[i % tonos.length], { x, y, z, ry, s }); }
}
/** Agua que cae, con el dibujo del río: `pts` es la línea del centro, de arriba abajo; `w`, el ancho. */
export function caida(c, pts, w, n = 14) {
  const nu = 10, pos = [], uv = [], ix = [], cr = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)));
  for (let i = 0; i <= n; i++) { const p = cr.getPointAt(i / n), W2 = typeof w === 'function' ? w(i / n) : w; for (let j = 0; j <= nu; j++) { const u = j / nu - 0.5; pos.push(p.x + u * W2, p.y, p.z + (0.25 - u * u) * 0.5); uv.push(2.4 + (u + 0.5) * W2 * 1.15, (i / n) * cr.getLength() * 0.2); if (i < n && j < nu) { const k = i * (nu + 1) + j; ix.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return c.extra(new T.Mesh(g, c.chorro));
}
export const espuma = (m, x, y, z, rx, rz, n = 22, semi = 4) => { const a = semilla(semi); for (let i = 0; i < n; i++) { const t = a() * 6.283, r = a() ** 0.5; m.esfera(0.13 + a() * 0.15, '#f4fdff', { x: x + cos(t) * r * rx, y: y + a() * 0.1, z: z + sin(t) * r * rz, sy: 0.5, n: 8, m: 5 }); } };
/** Una garza blanca. `que`: quieta, pesca, vuela o posada. */
export function garza(m, x, y, z, s, ry, que = 'quieta') {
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
export const luces = (c, pts, cae = 0.14, cada = 0.36, k = 1) => c.luces(pts, cae, cada, k);

