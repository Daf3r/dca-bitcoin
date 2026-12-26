// ── La cueva de la ceiba (se cose en cueva.js): no es de roca, es el hueco que dejan las raíces por debajo del árbol. Costillas de raíz de lado a lado, hongos que alumbran y la poza azul de añil. ──
const TIERRA_C = ['#6f5848', '#8a7059', '#54413a', '#a08468'], LUZ_H = [[-5.7, 1.3, 9.9], [6.9, 2.3, 9.9], [-3.6, 0.5, 2.4], [3.1, 0.4, 12.4], [-6.6, 4.4, 4.0], [6.4, 4.7, 7.9]];
/** La pared es tierra apretada, sin filos: las vetas corren de arriba abajo. */
function paredDeTierra(m, boveda) {
  const g = boveda.clone(); g.deleteAttribute('normal'); g.computeVertexNormals(); const n = g.attributes.normal, q = g.attributes.position, K = new T.Color(), c = new Float32Array(q.count * 3), T4 = TIERRA_C.map((t) => new T.Color(t));
  let s = 0; for (let i = 0; i < q.count; i++) s += n.getX(i) * -q.getX(i) + n.getY(i) * (3 - q.getY(i)); if (s < 0) for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getY(i), q.getX(i)), v = ruido(a * 9 + 3, q.getZ(i) * 0.45), w = ruido(a * 17 + 11, q.getZ(i) * 0.8); K.copy(T4[2]).lerp(T4[0], tope(v * 1.6)).lerp(T4[3], tope(w * 1.6 - 0.6)).toArray(c, i * 3); }
  m.pon(g, c);
}
function raices(m, az) {
  const an = angosta, libre = (x, y, z, d) => !NACEN.some(([a, b, c, , cu]) => hypot(a - x, (c - z) * 0.9, cu ? 0 : (b > 2 ? b : 0.8) - min(y, b > 2 ? 9 : 0.8)) < d);
  /** Una costilla: sale del piso, sube pegada a la pared y baja por la otra. `u0`, `u1`: de qué parte del arco a cuál. */
  const costilla = (z, dz, r, semi, u0 = 0, u1 = 1) => {
    const P = [], N = 14; for (let i = 0; i <= N; i++) { const t = i / N, u = mezcla(u0, u1, t), a = mezcla(-0.05, PI + 0.05, u), zz = max(0.7, z + dz * (u - 0.5) * 2 + sin(u * 8 + semi) * 0.32), g = bulto(u * 24, zz) * 0.955, cae = u0 > 0 || u1 < 1 ? paso(0.86, 1, t) * 0.7 : 0; P.push([-cos(a) * ANCHA(zz) * g, max(-0.9, sin(a) * ALTA(zz) * g * (0.86 + 0.14 * abs(sin(a)))) + cae, zz]); }
    raizC_(m, P, (t) => r * (u0 > 0 || u1 < 1 ? 1 - 0.72 * t : 0.62 + 0.55 * abs(2 * t - 1) ** 2), { n: 11, tramos: 36, semi, musgo: 0.7 });
  };
  costilla(1.15, 0.35, 0.5, 3); costilla(10.9, 0.7, 0.62, 5); costilla(13.6, -0.8, 0.66, 8); costilla(16.4, 0.5, 0.6, 12);
  costilla(3.9, 0.9, 0.46, 15, 0, 0.44); costilla(2.7, 0.6, 0.5, 18, 1, 0.56); costilla(9.2, 0.5, 0.42, 21, 1, 0.62); costilla(9.4, 0.4, 0.4, 24, 0, 0.36);
  // Las delgadas, que se enredan en la pared entre costilla y costilla.
  for (const [z, dz, r, semi, a, b] of [[5.2, 1.2, 0.2, 31, 0, 0.5], [6.6, -1.4, 0.17, 33, 0, 0.42], [7.7, 1.1, 0.22, 35, 0, 0.55], [2.0, 1.4, 0.18, 37, 0, 0.48], [5.0, 1.3, 0.2, 41, 1, 0.5], [6.8, -1.2, 0.18, 43, 1, 0.55], [2.1, 1.2, 0.17, 47, 1, 0.46]]) costilla(z, dz, r, semi, a, b);
  // Al pie se abren y se agarran del suelo.
  for (const [x, z, g, L] of [[-6.9, 10.6, 0.5, 2.6], [-6.6, 3.7, 0.2, 2.2], [7.4, 11.4, 2.5, 2.4], [6.2, 2.9, 2.9, 1.7], [-7.4, 13.4, 0.1, 2.6], [7.6, 13.4, 3.2, 2.2]]) for (const k of [-0.35, 0.45]) { const X = x * an, a = g + k, P = [0, 0.3, 0.65, 1].map((t) => { const px = X + cos(a) * L * t * an, pz = z + sin(a) * L * t; return [px, suelo(px, pz) + [0.75, 0.26, 0.1, -0.2][round_(t * 3)], pz]; }); if (alCamino(P[3][0], P[3][2]) > 1.2 && enPoza(P[2][0], P[2][2]) > 0.95 && libre(P[2][0], 0.8, P[2][2], 1.2)) raizC_(m, P, (t) => 0.3 * (1 - 0.7 * t), { n: 8, tramos: 12, semi: x + k, musgo: 1 }); }
  /** Una raíz colgada: baja del techo haciendo eses, se adelgaza y suelta hebras. */
  const cuelga = (x, z, largo, gr, va = 0) => {
    const y0 = techo(x, z) + 0.35, pts = [], f = az() * 6, n = 6; for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x + (sin(f + t * 5) * 0.22 + va * t) * (0.3 + t), y0 - largo * t, z + cos(f + t * 4) * 0.16 * t]); }
    const R = ['#a98c68', '#c2a67f', '#8d7152']; m.tubo(pts, (t) => gr * (1 - t * 0.82), R[(az() * 3) | 0], { n: 6, tramos: 11 });
    for (let i = 0; i < 2; i++) { const t = 0.35 + az() * 0.45, p = pts[floor(t * n)], l = (az() < 0.5 ? -1 : 1) * (0.2 + az() * 0.35); m.tubo([p, [p[0] + l * 0.7, p[1] - 0.35, p[2] + 0.05], [p[0] + l, p[1] - 0.8 - az() * 0.7, p[2] + 0.04]], (u) => gr * 0.4 * (1 - u * 0.8), R[2], { n: 4, tramos: 5 }); }
  };
  for (const [x, z, l, g, v] of [[-5.4, 3.0, 3.0, 0.16, -0.5], [-6.6, 6.8, 2.2, 0.14, -0.4], [-4.2, 9.6, 1.7, 0.12, -0.3], [5.6, 2.2, 3.0, 0.18, 0.5], [7.0, 8.2, 2.2, 0.14, 0.4], [5.2, 10.2, 1.7, 0.12, 0.3]]) if (!NACEN.some(([a, , b]) => hypot(a - x * an, b - z) < 1.25)) cuelga(x * an, z, l, g, v * an);
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; cuelga(u * 2.5 * an, 1.7 + az() * 0.5, 0.6 + abs(u) * 1.5 + az() * 0.3, 0.055 + az() * 0.03, u * 0.2); }
  const helecho = (x, z, s) => m.en({ x: x * an, y: suelo(x * an, z) - 0.03, z, s, ry: az() * 6 }, () => { for (let i = 0; i < 7; i++) hojaDe(m, 0.95, [[0, 0.05], [0.25, 0.14], [0.7, 0.1], [1, 0]], 0.015, i % 2 ? ['#2f7d45', '#6fbf58'] : ['#3d8a48', '#8acb62'], { y: 0, ry: i * 0.9, rx: 0.75 + (i % 3) * 0.12, dobla: 0.9, lleno: 0.1, n: 6 }); });
  for (const [x, z, s] of [[-2.5, 1.0, 0.85], [2.2, 1.3, 0.75], [-4.1, 4.4, 0.8], [1.05, 8.3, 0.62], [7.4, 10.4, 0.9], [-5.6, 11.4, 0.8]]) helecho(x, z, s);
  // Copos que se colaron por la boca, a la orilla del agua.
  for (let i = 0; i < 9; i++) { const a = 2.2 + i * 0.42, x = (POZA[0] * an + (1 - an) * 0.9) + cos(a) * POZA[2] * an * 1.24, z = POZA[1] + sin(a) * POZA[3] * 1.2; if (alCamino(x, z) > 0.7) for (const k of [0, 1]) m.esfera(0.12 + az() * 0.06, '#fff6e8', { x: x + k * 0.16, y: suelo(x, z) + 0.08, z: z + k * 0.08, sy: 0.8, n: 6, m: 4 }); }
}
const round_ = Math.round;
/** Los hongos que alumbran: en repisas sobre la raíz y en ruedos en el suelo. Se encienden solos; de día, menos. */
function hongosDeLuz(az) {
  const m = new Modelo(), an = angosta;
  LUZ_H.forEach(([x, y, z], i) => { const l = Math.sign(x), alto = y > 2; for (let k = 0; k < (alto ? 3 : 5); k++) {
    const s = (alto ? 0.52 : 0.3) * (1 - k * (alto ? 0.22 : 0.12)), a = k * 2.4 + i, X = alto ? l * (ANCHA(z) * bulto(l < 0 ? 4 : 20, z) * 0.93 - 0.1 - k * 0.12) * (1 - max(0, y + k * 0.62 - 3) * 0.045) : x * an + cos(a) * 0.42 * (k > 0), Z = z + (alto ? (k - 1) * 0.42 : sin(a) * 0.42 * (k > 0)), Y = alto ? y + k * 0.62 : suelo(X, Z), h = alto ? 0 : 0.42 + s * 0.9;
    if (!alto) m.tubo([[X, Y - 0.05, Z], [X + 0.03, Y + h * 0.5, Z], [X, Y + h, Z]], (t) => 0.07 + 0.05 * (1 - t), ['#c98f52', '#ffe9bf'], { n: 6, tramos: 3, tapas: false });
    m.torno([[0, 0.02], [0.62, 0], [0.98, 0.04], [1, 0.14], [0.8, 0.42], [0.42, 0.62], [0, 0.68]], (_x, q) => (q < 0.06 * s ? '#fff0c4' : q < 0.3 * s ? '#ffb04c' : '#f58a36'), { x: X, y: Y + h, z: Z, s, n: 14 });
    for (let p = 0; p < 4; p++) { const b = p * 1.57 + k, r = 0.6 * s; m.esfera(0.09 * s + 0.02, '#fff3d2', { x: X + cos(b) * r, y: Y + h + 0.5 * s, z: Z + sin(b) * r, sy: 0.5, n: 6, m: 4 }); }
  } }); void az;
  return new T.Mesh(m.geometria(), new T.ShaderMaterial({ uniforms: { uFueraN: FUERA_N, uTiempo: U.uTiempo }, vertexShader: 'attribute vec3 color; varying vec3 vC; varying float vS; void main(){ vC = color; vS = position.x*3. + position.z; vec3 n = normalize(mat3(modelViewMatrix)*normal); vC *= .74 + .30*max(n.y*.6 + n.z*.6, 0.); gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: 'varying vec3 vC; varying float vS; uniform float uFueraN, uTiempo; void main(){ gl_FragColor = vec4(pow(vC, vec3(2.2))*mix(.92, 1.12, uFueraN)*(.96 + .05*sin(uTiempo*.8 + vS)), 1.); \n#include <colorspace_fragment>\n }' }));
}
/** Lo que alumbra cada ruedo, para el sombreado de la pared: [x, y, z] ya en el sitio de la cueva. */
const lucesDeHongo = () => LUZ_H.map(([x, y, z]) => `vec3(${(X + x * angosta * (y > 2 ? 0.86 : 1)).toFixed(2)}, ${(y + 0.7).toFixed(2)}, ${z.toFixed(2)})`);
