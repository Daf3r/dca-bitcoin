// ── La playa del puerto (boceto 56, C). Entra en playa.js: abedules dorados en vez de palmeras, la caseta del baño caliente y los témpanos que se quedaron en la orilla. ──
/** Un abedul: tronco blanco con sus marcas y la copa dorada. Se cimbra igual que la palmera que había ahí, así que la hamaca cuelga del mismo sitio. */
export function palmera(m, x, z, alto, cae, hacia, az) {
  const y = arena(x, z) - 0.15, h = alto * 0.86, dx = cos(hacia) * cae * 0.6, dz = sin(hacia) * cae * 0.6, eje = (u) => [x + dx * u * u, y + h * u, z + dz * u * u];
  m.tubo(Array.from({ length: 7 }, (_, i) => eje(i / 6)), (t) => 0.27 - 0.17 * t + 0.1 * (1 - t) ** 6, '#f3eee2', { n: 9, tramos: 16 });
  for (let i = 0; i < 9; i++) { const u = 0.07 + i * 0.075, p = eje(u), a = i * 2.4; m.caja(0.05, 0.07, 0.24, '#4a4348', { x: p[0] + cos(a) * (0.25 - 0.14 * u), y: p[1], z: p[2] + sin(a) * (0.25 - 0.14 * u), ry: -a }); }
  for (const [u, a, l] of [[0.52, 0.4, 1.3], [0.6, 2.6, 1.2], [0.68, 4.5, 1.1]]) { const p = eje(u); m.tubo([p, [p[0] + cos(a) * l * 0.5, p[1] + l * 0.5, p[2] + sin(a) * l * 0.5], [p[0] + cos(a) * l, p[1] + l * 1.3, p[2] + sin(a) * l]], (t) => 0.09 - 0.05 * t, '#e6dfd0', { n: 6, tramos: 5 }); }
  for (const [a, r, u, s] of [[0.4, 1.25, 0.72, 1.12], [2.6, 1.2, 0.79, 1.2], [4.5, 1.15, 0.83, 1.1], [1.6, 0.5, 0.94, 1.25], [3.7, 0.4, 1.06, 0.95], [5.5, 1.0, 0.98, 0.9]]) { const p = eje(u), k = s * (0.92 + az() * 0.2); m.pon(new T.IcosahedronGeometry(k, 2), [['#a8671c', '#f0b23c'], ['#b8761f', '#f8c955'], ['#99591a', '#e6a030']][floor(az() * 3)], { x: p[0] + cos(a) * r, y: p[1], z: p[2] + sin(a) * r, sy: 0.82, ry: a }); }
}
/** La caseta del baño caliente: tablas rojas, techo de casco, su ventana encendida y la escalera que baja al agua. */
function caseta(m, v) {
  const x = -73.4, z = -46.4, y = arena(x, z) + 0.35;
  m.en({ x, y, z, ry: 0.34 }, () => v.en({ x, y, z, ry: 0.34 }, () => {
    for (const a of [-1.6, 0, 1.6]) for (const b of [-1.2, 1.2]) m.cil(0.12, 0.14, 1.6, '#5f3d26', { x: a, y: -0.75, z: b, n: 7 });
    for (let i = 0; i < 11; i++) m.bloque(0.4, 0.1, 4.2, i % 2 ? '#d8a566' : '#c58f52', { x: -2.1 + i * 0.42, y: 0, z: 0.7, r: 0.02 });
    m.caja(3.7, 2.7, 2.5, '#b5402f', { y: 1.4 }); for (let i = 0; i < 10; i++) m.caja(0.04, 2.6, 2.54, '#7f281c', { x: -1.66 + i * 0.37, y: 1.4 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(0.2, 2.7, 0.2, '#f6ead0', { x: a * 1.83, y: 1.4, z: b * 1.23 });
    m.en({ y: 2.7 }, () => tejado(m, 3.7, 2.5, 1.25, { semi: 3 }));
    m.bloque(1.1, 2.0, 0.1, '#f6ead0', { x: -0.95, y: 1.07, z: 1.27, r: 0.03 }).bloque(0.9, 1.85, 0.1, '#2f8580', { x: -0.95, y: 1.0, z: 1.3, r: 0.03 }).esfera(0.06, '#dba23a', { x: -0.62, y: 1.0, z: 1.38, n: 8 });
    m.cil(0.46, 0.46, 0.1, '#dba23a', { x: 0.75, y: 1.5, z: 1.27, rx: PI / 2, n: 18 }); v.cil(0.35, 0.35, 0.06, '#ffd998', { x: 0.75, y: 1.5, z: 1.33, rx: PI / 2, n: 18 });
    // El tonel de agua fría, con su cucharón, y las toallas en el cabo.
    m.torno([[0, 0], [0.4, 0], [0.5, 0.4], [0.42, 0.85], [0.36, 0.85], [0.36, 0.7], [0, 0.7]], '#a56c3e', { x: 2.05, y: 0.05, z: 1.7, n: 14 }).cil(0.36, 0.36, 0.03, '#7fd0dc', { x: 2.05, y: 0.78, z: 1.7, n: 14 }); for (const q of [0.16, 0.66]) m.torno([[0.45, q - 0.04], [0.51, q], [0.45, q + 0.04]], '#dba23a', { x: 2.05, y: 0.05, z: 1.7, n: 14 });
    for (const a of [-2.0, 0.4]) m.cil(0.06, 0.07, 1.9, '#7c5334', { x: a, y: 0.95, z: 2.55, n: 7 }).esfera(0.09, '#dba23a', { x: a, y: 1.94, z: 2.55, n: 8 });
    m.tubo([[-2.0, 1.78, 2.55], [-0.8, 1.64, 2.55], [0.4, 1.78, 2.55]], 0.03, '#e3c48c', { n: 5, tramos: 8 }); for (const [a, c] of [[-1.5, '#fff1d8'], [-0.8, '#e2725b'], [-0.1, '#2f8580']]) { m.caja(0.5, 0.86, 0.05, c, { x: a, y: 1.24, z: 2.55 }); m.caja(0.51, 0.1, 0.06, '#dba23a', { x: a, y: 0.96, z: 2.55 }); }
    for (let i = 0; i < 4; i++) m.bloque(1.3, 0.1, 0.36, '#c58f52', { x: 1.25, y: -0.12 - i * 0.24, z: 3.0 + i * 0.36, r: 0.02 }); for (const a of [-1, 1]) m.tubo([[1.25 + a * 0.66, 0.0, 2.7], [1.25 + a * 0.66, -1.0, 4.4]], 0.06, '#7c5334', { n: 5, tramos: 1 });
  }));
}
/** Los témpanos: placas gruesas de hielo turquesa con su nieve encima, quietas en el agua. */
function tempanos(m) {
  const az = semilla(91);
  for (const [x, z, s] of [[-88, -37.4, 1.7], [-80.5, -31.8, 2.3], [-70, -33.6, 1.3], [-62.5, -29.4, 2.6], [-52.8, -29.8, 1.5], [-47, -23.2, 2.0], [-92.5, -30.6, 2.1], [-73.8, -24.4, 1.6], [-55.6, -20.8, 1.9]]) {
    const n = 7 + floor(az() * 3), r = Array.from({ length: n }, () => 0.78 + az() * 0.34), f = (k, h) => { const p = new T.Shape(); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; (i ? p.lineTo : p.moveTo).call(p, cos(a) * r[i] * s * k, sin(a) * r[i] * s * k * 0.8); } p.closePath(); return new T.ExtrudeGeometry(p, { depth: h, bevelEnabled: false }).rotateX(-PI / 2); };
    m.en({ x, y: AGUA - 0.32, z, ry: az() * 6, rx: (az() - 0.5) * 0.06, rz: (az() - 0.5) * 0.06 }, () => m.pon(f(1, 0.56), ['#1f8f9c', '#9fe4e4']).pon(f(0.9, 0.12), '#f7fbfb', { y: 0.56 }));
  }
}
/** La poza del baño: un agujero en el hielo, con su orilla de nieve y su baranda de cabo. */
function pozaDelBano(m) {
  const co = cos(0.34), se = sin(0.34), u = 1.25, w = 5.5, x = -73.4 + u * co + w * se, z = -46.4 - u * se + w * co, y = max(altura(x, z), arena(x, z)), az = semilla(97), N = 18, r = (i) => 1.75 + 0.22 * sin(i * 1.9) + 0.12 * sin(i * 3.1), s = new T.Shape();
  for (let i = 0; i <= N; i++) { const a = (i / N) * 2 * PI; (i ? s.lineTo : s.moveTo).call(s, cos(a) * r(i % N), sin(a) * r(i % N) * 0.82); }
  m.pon(new T.ShapeGeometry(s).rotateX(-PI / 2), '#0d6f80', { x, y: y + 0.05, z });
  for (let i = 0; i < N; i++) { const a = (i / N) * 2 * PI; if (sin(a) < -0.72) continue; const k = 0.3 + az() * 0.14; m.pon(new T.IcosahedronGeometry(k, 1), i % 3 ? '#f7fbfb' : '#bfeaec', { x: x + cos(a) * (r(i) + 0.16), y: y + 0.03, z: z + sin(a) * (r(i) + 0.16) * 0.82, sy: 0.5, ry: a }); }
}
