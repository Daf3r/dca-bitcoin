// ── Los lugares de la orilla que en las islas son otra cosa. Este texto entra en lago.js, después de cielo-a-orilla: mismos nombres, mismo orden y mismo sitio. El mirador es un barco varado;
// la isla de las garzas flota; el vado sale de un islote con cascada; las ninfas crecen en el aire, y la gran escalinata sube por terrazas de la roca de las islas. ──
const GRAMA = ['#8cc265', '#a9d06e', '#78b65c', '#98ca68'], GRAMAO = '#5f9f4e', ROCAT = ['#dba583', '#c98a70', '#b06f63', '#e3b793', '#96606a'], PRADOS = ['#d9a9ea', '#f4a9c2', '#f7d273'];
/** Un pedazo de isla. Arriba, grama con manchas de flores; a los lados, la roca por capas. `perfil`: [cuánto baja del filo, qué parte del radio], de arriba abajo; `cuadra`, 2 es un óvalo y 5 una losa de esquinas redondas. Devuelve el alto de un punto de arriba y dónde queda el filo hacia la cámara. */
function terron(m, { x, y, z, rx, rz, perfil, sube = 0.3, s = 1, n = 28, vaiven = 1, prados = 0.5, cuadra = 2, aspera = 0.24 }) {
  const onda = (a) => 1 + vaiven * (0.055 * sin(2 * a + s) + 0.045 * sin(3 * a + s * 2.1) + 0.028 * sin(5 * a + s * 3.3)), borde = (a) => onda(a) / (abs(cos(a)) ** cuadra + abs(sin(a)) ** cuadra) ** (1 / cuadra), alto = (k) => sube * (1 - min(1, k) ** 2);
  const anillos = [[alto(0), 0, 0], [alto(0.36), 0.36, 0], [alto(0.7), 0.7, 0], [0, 1, 0], [-0.2, 1.045, 1], ...perfil.map(([d, k]) => [d, k, 2])], fin = perfil.at(-1)[0], pos = [], col = [], K = new T.Color();
  const P = (j, i) => { const [d, k, t] = anillos[j], a = (i / n) * 2 * PI, q = t < 1 ? 1 : 1 + (ruido(cos(a) * 2.6 + s * 5, sin(a) * 2.6 + d * 1.1 + 9) - 0.5) * (t > 1 ? aspera : aspera * 0.4) * (k > 0.1 ? 1 : 0), b = borde(a) * k * q; return [x + cos(a) * rx * b, y + d + (t > 1 && j < anillos.length - 1 ? (ruido(a * 2 + s, d * 3) - 0.5) * 0.26 : 0) * (i % n === 0 ? 0 : 1), z + sin(a) * rz * b]; };
  const cara = (A, B, C, tono) => { pos.push(...A, ...B, ...C); for (let i = 0; i < 3; i++) K.toArray(col, col.length); void tono; };
  for (let j = 1; j < anillos.length; j++) for (let i = 0; i < n; i++) {
    const A = P(j - 1, i), B = P(j - 1, (i + 1) % n), C = P(j, (i + 1) % n), D = P(j, i), t = anillos[j][2], u = ruido(A[0] * 0.9 + s, A[2] * 0.9 + j), w = ruido(i * 0.7 + s * 3, j * 1.7);
    if (t === 0) K.set(ruido(D[0] * 0.55 + s * 11, D[2] * 0.8 + 4) > 1 - prados * 0.62 ? PRADOS[floor(u * 2.99)] : GRAMA[floor(u * 3.99)]); else if (t === 1) K.set(GRAMAO); else K.set(ROCAT[(floor((anillos[j][0] / fin) * 4.4 + w * 1.3)) % 5]);
    K.multiplyScalar(0.95 + w * 0.1); if (j > 1) cara(A, B, C); if (anillos[j][1] > 0.02 || j < 2) cara(A, C, D);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
  return { alto: (X, Z) => { const a = Math.atan2((Z - z) / rz, (X - x) / rx); return y + alto(hypot((X - x) / rx, (Z - z) / rz) / borde(a)); }, filo: (X, e = 1) => { const u = max(-1, min(1, (X - x) / rx)), w = (1 - abs(u) ** cuadra) ** (1 / cuadra); return z + rz * w * onda(Math.atan2(w, u)) * e; } };
}
let PRISMA = null; const TONOSC = ['#6fdcf0', '#45b4e6', '#8f9cf0', '#b08cf0', '#5fcbea', '#b9f0fb'];
/** Un racimo de cristales que cuelga (o nace, con `arriba`): da su propia luz, como los de las islas grandes. */
function cristales(v, x, y, z, s, semi, n = 4, arriba = false) {
  PRISMA ??= mergePrisma(); const a = semilla(semi * 13 + 7), c = new Float32Array(PRISMA.attributes.position.count * 3), K = new T.Color(); for (let i = 0; i < c.length / 3; i++) { K.set(TONOSC[floor(i / 3) % 6]); K.b = 1.06; K.toArray(c, i * 3); } // el azul pasado de 1 es su seña: de noche `brillo` les deja su color (camino.js)
  for (let i = 0; i < n; i++) { const g = i * 2.4 + a(), ab = i ? 0.3 + a() * 0.4 : 0.05, k = s * (i ? 0.45 + a() * 0.3 : 1); v.pon(PRISMA, c, { x: x + (i ? cos(g) * s * 0.26 : 0), y, z: z + (i ? sin(g) * s * 0.26 : 0), rx: sin(g) * ab * (arriba ? 1 : -1) + (arriba ? 0 : PI), rz: -cos(g) * ab, s: k }); }
}
const mergePrisma = () => { const q = []; for (let i = 0; i < 6; i++) { const [a, b] = [i, i + 1].map((k) => (k * PI) / 3), A = [cos(a) * 0.17, -0.2, sin(a) * 0.17], B = [cos(b) * 0.17, -0.2, sin(b) * 0.17], C = [cos(b) * 0.21, 0.72, sin(b) * 0.21], D = [cos(a) * 0.21, 0.72, sin(a) * 0.21]; q.push(...A, ...D, ...B, ...B, ...D, ...C, ...D, 0, 1.12, 0, ...C); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q, 3)); g.computeVertexNormals(); return g; };
/** Un cabo grueso, de dos torones, con su panza; y el noray donde se amarra. */
export const cabo = (m, a, b, cae = 0.3, r = 0.075) => m.tubo(Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - 4 * cae * t * (1 - t), mezcla(a[2], b[2], t)]; }), r, VSOGA, { n: 6, tramos: 16 });
const noray = (m, x, y, z, s = 1) => m.en({ x, y, z, s }, () => { m.cil(0.27, 0.22, 0.95, [VROBLE, VTABLA], { y: 0.36, n: 10 }).cil(0.36, 0.3, 0.16, VCORAL, { y: 0.88, n: 10 }); for (const k of [0.42, 0.55, 0.68]) m.pon(new T.TorusGeometry(0.255, 0.06, 6, 16).rotateX(PI / 2), VSOGA, { y: k }); });
/** Lo que flota: se arma en tres modelos aparte y se mece sin salirse de su amarra. */
function flota(c, hacer, f) { const G = new T.Group(), m = new Modelo(), v = new Modelo(), h = new Modelo(); hacer(m, v, h); for (const [q, t, s] of [[m, c.obra, 1], [v, c.brilla, 0], [h, c.hojas, 1]]) if (q.partes.length) { const o = new T.Mesh(q.geometria(), t); o.castShadow = o.receiveShadow = !!s; G.add(o); } c.extra(G); c.vive((t) => f(G, t)); return G; }
/** Un arbolito de copa redonda, de los que hay en las islas. */
const COPAS = [['#a77bd6', '#d6b5f2'], ['#ee8fb4', '#ffc6d8'], ['#54b79a', '#a5e0b4'], ['#f3b04d', '#ffdf8e']];
const copita = (m, h, x, y, z, s, k) => { m.cil(0.11 * s, 0.07 * s, 1.0 * s, VROBLE, { x, y: y + 0.42 * s, z, n: 6 }); follaje(h, x, y + 1.35 * s, z, 0.72 * s, COPAS[k], k + 2, true); follaje(h, x + 0.42 * s, y + 1.02 * s, z + 0.16 * s, 0.46 * s, COPAS[k], k + 3, true); };

const garzas = {
  vista: [0, 6.4], faroles: [[-7.2, 5.6], [7.4, 5.4]], ramal: [4.9, 4.6, -1], arbol: [-7.4, 2.6],
  estorba: [[0, -2, 6.6], [4.8, 3.8, 2.0], [-3, 3, 3.4], [6.9, 1.4, 1]],
  suelo: (x, z, y) => mezcla(y, -1.35, ovalo(x, z, -0.4, -3.2, 8.2, 8.0, 0.8, 1)),
  // La sombra de la isla en el agua: dice que está en el aire.
  tinteAgua: (x, z) => ['#1d6f80', 0.55 * paso(1.15, 0.45, hypot((x - 0.5) / 3.9, (z + 3.3) / 2.6))],
  haz(c) {
    const { m, h, v, az } = c, X = 0.5, Z = -3.6, Y = 2.35, E = 0.8, y0 = Y + 0.22;
    flota(c, (m, v, h) => {
      const t = terron(m, { x: X, y: Y, z: Z, rx: 3.7, rz: 2.5, sube: 0.34, s: 2.3, perfil: [[-0.6, 0.98], [-1.05, 0.8], [-1.5, 0.52], [-1.95, 0.2], [-2.1, 0.04]] });
      cristales(v, X - 0.1, Y - 1.6, Z + 0.35, 1.05, 3, 5); cristales(v, X - 2.0, Y - 0.85, Z + 1.15, 0.8, 5, 3); cristales(v, X + 2.1, Y - 0.85, Z + 1.1, 0.85, 8, 3);
      // El amate de siempre, asomado al agua; sus raíces abrazan la roca y cuelgan por el filo.
      m.en({ x: X, y: y0, z: Z, s: E }, () => h.en({ x: X, y: y0, z: Z, s: E }, () => {
        const q = (l) => l.map(([a, b, d]) => [a - 0.5, b, d + 3.6]);
        m.tubo(q([[1.7, -0.3, -3.7], [1.5, 1.5, -3.6], [0.6, 3.0, -3.4], [-1.0, 4.1, -3.1]]), (t) => 0.52 - 0.26 * t, ['#8a6350', '#b98d72'], { n: 12, tramos: 22 });
        for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, r = 1.0 + az() * 0.6; m.tubo(q([[1.65, 0.7, -3.68], [1.65 + cos(a) * r * 0.55, 0.24, -3.68 + sin(a) * r * 0.5], [1.65 + cos(a) * r, -0.32, -3.68 + sin(a) * r * 0.8]]), (t) => 0.2 - 0.11 * t, '#8a6350', { n: 7, tramos: 8 }); }
        for (const [a, b, d] of [[-2.9, 4.9, -2.7], [-1.4, 5.7, -3.6], [0.4, 5.3, -2.9], [2.0, 4.9, -3.7], [0.8, 4.1, -4.4]]) m.tubo(q([[a > 0 ? 0.7 : -0.4, a > 0 ? 2.9 : 3.7, -3.3], [(a + 0.3) * 0.6, b * 0.82, (d - 3.3) / 2], [a, b, d]]), (t) => 0.2 - 0.13 * t, '#9a7360', { n: 7, tramos: 8 });
        for (const [a, b, d, r] of [[-3.1, 5.1, -2.7, 0.95], [-2.1, 5.6, -3.2, 1.15], [-0.9, 6.1, -3.6, 1.2], [0.5, 5.8, -3.0, 1.1], [1.7, 5.2, -3.7, 1.0], [2.5, 4.7, -3.9, 0.75], [0.7, 4.8, -4.5, 0.9], [-3.9, 4.6, -2.5, 0.62], [-0.4, 5.2, -2.4, 0.8]]) follaje(h, a - 0.5, b, d + 3.6, r, ['#2f7f68', '#8fd08a'], ((a + 9) * 3) | 0);
        for (let i = 0; i < 9; i++) { const a = -4.1 + i * 0.42, l = 0.8 + ((i * 7) % 5) * 0.24, d = 1.1 + (i % 2) * 0.35; h.tubo([[a, 4.5, d], [a + 0.06, 4.5 - l * 0.6, d + 0.05], [a, 4.5 - l, d]], (t) => 0.06 - 0.035 * t, '#79b86a', { n: 5, tramos: 4 }); }
        // El nido y las dos que miran desde arriba.
        m.pon(new T.TorusGeometry(0.42, 0.16, 7, 18), '#b98a52', { x: -1.75, y: 6.95, z: 0.2, rx: PI / 2 }); for (const [a, b] of [[0, 0.1], [-0.2, -0.08], [0.18, -0.06]]) m.esfera(0.13, '#cfe6ee', { x: -1.75 + a, y: 7, z: 0.25 + b, sy: 1.25, n: 9 });
        garza(m, -1.7, 6.95, 0.2, 1.5, 0.3, 'posada'); garza(m, 1.3, 5.95, 0, 1.4, PI - 0.2, 'posada');
      }));
      for (const [a, l, d] of [[-2.2, 1.3, 0.2], [-1.2, 1.7, 0.1], [2.5, 1.2, 0.1], [3.3, 0.9, -0.3]]) { const z = t.filo(X + a, 1.02); h.tubo([[X + a, Y + 0.02, z - 0.1], [X + a + 0.08, Y - 0.35, z + 0.1], [X + a + d * 0.4, Y - l, z - 0.1]], (k) => 0.055 - 0.035 * k, '#6fae62', { n: 5, tramos: 7 }); }
      for (const [a, b, s] of [[-2.3, 0.9, 0.62], [2.4, 0.9, 0.7], [-0.4, 1.7, 0.5]]) P.helecho(h, X + a, t.alto(X + a, Z + b), Z + b, s, az);
      // El herraje donde se agarran los cabos.
      for (const [a, b] of [[3.0, 0.9], [-3.1, 0.6]]) m.pon(new T.TorusGeometry(0.2, 0.055, 6, 16), VLATON, { x: X + a, y: Y - 0.05, z: Z + b, ry: 0.5 * Math.sign(a) });
    }, (G, t) => { G.position.y = 0.075 * sin(t * 0.55); G.rotation.set(0, 0, 0.006 * sin(t * 0.41 + 1)); });
    for (const [a, b, x, z] of [[3.0, 0.9, 6.9, 1.4], [-3.1, 0.6, -7.0, -0.9]]) { const y = c.y(x, z); noray(m, x, y, z); cabo(m, [X + a, Y - 0.1, Z + b], [x, y + 0.56, z], 0.22); }
    garza(m, -2.7, -0.62, 1.9, 1.62, PI + 0.3, 'quieta'); garza(m, -6.1, -0.6, -1.0, 1.4, 0.3, 'pesca'); garza(m, 2.5, -0.6, 1.1, 1.5, PI + 0.3, 'pesca');
    // Una más planea sobre el agua, en una vuelta larga.
    const g = new Modelo(); garza(g, 0, 0, 0, 1.5, 0, 'vuela');
    const va = c.extra(new T.Mesh(g.geometria(), c.obra)), alto = 2.5;
    c.vive((t) => { const a = t * 0.23 + 0.5; va.position.set(0.6 + cos(a) * 8, alto + sin(a * 2 + 1) * 0.3, -12.2 + sin(a) * 2.6); va.rotation.set(0.24, -Math.atan2(cos(a) * 2.6, -sin(a) * 8), 0, 'YXZ'); });
    for (const [x, z, s] of [[-6.6, 2.6, 1.15], [-5.8, 3.2, 0.9], [-7.1, -2.8, 1.1], [7.3, -1.0, 1.0]]) P.junco(h, x, max(-0.5, c.y(x, z)), z, s, az);
    // La borda desde donde se miran sin asustarlas: tres postes con su cabo.
    { const p = [[3.1, 2.75], [4.7, 2.5], [6.2, 2.9]].map(([x, z]) => [x, c.y(x, z), z]); for (const [x, y, z] of p) paloDeOrilla(m, x, y - 0.05, z, 1.05, 0.1); for (let i = 1; i < 3; i++) for (const k of [0.45, 0.86]) cabo(m, [p[i - 1][0], p[i - 1][1] + k, p[i - 1][2]], [p[i][0], p[i][1] + k, p[i][2]], 0.07, 0.035); }
    c.lamp(X - 0.6, Y + 1.4, Z + 2.4, 5);
    c.oso('osezno', 3.9, 4.1, { alto: 1.9, ry: PI - 0.55, t: 1, guarda: true }); c.oso('abuela', 5.5, 4.3, { alto: 2.35, ry: PI + 0.5, t: 2, pose: { manos: [TOMA.senala, null] } });
  },
};

const RIO = (z) => -0.2 + sin(z * 0.28 + 1) * 0.75 + max(0, z - 10) * 0.16;
const vado = {
  campo: -9, faroles: [[-6.4, 5.4], [6.5, 5.6]], arbol: [-7.2, 3.4],
  estorba: [[0, -3.5, 5.6], [0, 1, 3.4], [0, 4.5, 3.1], [0, 8.6, 3.2], [0.6, 12, 3], [1.4, 16, 3.2], [2.4, 21, 3.6], [-3.3, 6.2, 0.9], [-4.9, 1.0, 1.1], [5.0, 0.8, 1.1]],
  suelo: (x, z, y) => { const d = abs(x - RIO(z)), poza = mezcla(y, -1.2, ovalo(x, z, 0, -5.2, 6.0, 5.6, 0.72, 1)); return min(poza, mezcla(-0.95, y, paso(1.7, 3.0, d + 9 * paso(-3.5, -4.1, z)))); },
  tinteAgua: (x, z) => ['#1d6f80', 0.5 * paso(1.15, 0.45, hypot(x / 3.7, (z + 5.2) / 2.4))],
  sinCama: (x) => abs(x) < 3.0, sinBrasa: (x) => abs(x) < 2.9,
  piso: (x, s) => (abs(x) < 3 ? 0.14 : s),
  haz(c) {
    const { m, h, v, az } = c, Y = 4.15, Z = -5.3;
    // El islote de donde baja el agua: nace en una pocita, corre por su canalito y cae al vado.
    const t = terron(m, { x: 0, y: Y, z: Z, rx: 3.9, rz: 2.35, sube: 0.36, s: 5.2, vaiven: 0.7, prados: 0.6, perfil: [[-0.6, 0.97], [-1.15, 0.76], [-1.8, 0.5], [-2.5, 0.24], [-3.0, 0.04]] }), F = t.filo(0, 1.05);
    cristales(v, -1.25, Y - 1.75, Z + 0.9, 1.15, 4, 4); cristales(v, 1.45, Y - 1.7, Z + 0.9, 1.05, 6, 4); cristales(v, -2.7, Y - 0.85, Z + 0.95, 0.85, 7, 3); cristales(v, 2.8, Y - 0.85, Z + 0.95, 0.9, 9, 3);
    caida(c, [[0, Y + 0.42, Z - 0.9], [0, Y + 0.38, Z + 0.4], [0.02, Y + 0.14, F - 0.12], [0.04, Y - 0.35, F + 0.2], [0.02, Y - 2.2, F + 0.34], [0, -0.32, F + 0.42]], (k) => 1.35 + k * 0.7, 26); espuma(m, 0, -0.28, F + 0.6, 1.5, 0.6, 30);
    for (const s of [-1, 1]) for (const [k, a] of [[-0.6, 0.3], [0.15, 0.26], [0.95, 0.3], [1.7, 0.27]]) m.pon(roca((k * 3 + 4) | 0), ['#c98a70', '#ecc9a4'], { x: s * (0.92 + az() * 0.1), y: t.alto(s * 0.9, Z + k) + 0.06, z: Z + k, s: a, ry: k * 7 + s });
    copita(m, h, -2.35, t.alto(-2.35, Z - 0.1) - 0.05, Z - 0.1, 1.25, 0); copita(m, h, 2.5, t.alto(2.5, Z - 0.3) - 0.05, Z - 0.3, 1.35, 1); copita(m, h, 1.55, t.alto(1.55, Z + 0.7) - 0.05, Z + 0.7, 0.8, 3); follaje(h, -1.4, t.alto(-1.4, Z + 1.1) + 0.1, Z + 1.1, 0.36, COPAS[2], 1, true);
    for (const [a, l] of [[-3.0, 1.1], [-1.9, 1.6], [1.8, 1.4], [2.9, 1.0]]) { const z = t.filo(a, 1.02); h.tubo([[a, Y + 0.02, z - 0.1], [a + 0.08, Y - 0.4, z + 0.08], [a, Y - l, z - 0.08]], (k) => 0.055 - 0.035 * k, '#6fae62', { n: 5, tramos: 7 }); }
    // Sujeto por dos cabos a los norays de la orilla.
    for (const [s, x, z] of [[-1, -4.9, 1.0], [1, 5.0, 0.8]]) { const y = c.y(x, z), a = [s * 3.2, Y - 0.12, t.filo(s * 3.2, 0.98)]; noray(m, x, y, z, 1.1); m.pon(new T.TorusGeometry(0.2, 0.055, 6, 16), VLATON, { x: a[0], y: a[1] - 0.1, z: a[2] + 0.12, ry: s * 0.6 }); cabo(m, [a[0], a[1] - 0.25, a[2] + 0.12], [x, y + 0.62, z], 0.16); }
    for (const [x, z, s] of [[-3.2, 1.5, 0.7], [3.1, 3.1, 0.62], [-2.9, 4.6, 0.5], [3.4, -0.6, 0.8], [3.3, 11.6, 0.55], [-1.9, 12.4, 0.6], [4.6, 15.8, 0.7], [-0.9, 17.5, 0.55]]) m.pon(roca((s * 10) | 0), ['#b06f63', '#e8c09c'], { x, y: c.y(x, z) + 0.1, z, s, ry: s * 9 });
    // Las cinco piedras del paso: pedacitos de isla que flotan a un palmo del agua, con su cristal encendido.
    for (let i = 0; i < 5; i++) { const x = -2.28 + i * 1.14, z = c.senda(x) + (i % 2 ? 0.24 : -0.2), r = 0.56 + (i % 2) * 0.06; m.torno([[0, -0.36], [r * 0.3, -0.24], [r * 0.82, -0.05], [r * 1.05, 0.03]], ['#96606a', '#dba583'], { x, z, ry: i, sz: 0.92, n: 9 }).torno([[r * 1.05, 0.02], [r, 0.1], [r * 0.82, 0.14], [0, 0.15]], ['#c98a70', '#f3d8b4'], { x, z, ry: i, sz: 0.92, n: 9 }); m.torno([[r * 0.98, 0.095], [r * 0.86, 0.15], [r * 0.7, 0.152]], '#8cc265', { x, z, ry: i, sz: 0.92, n: 9 }); v.cil(0.24, 0.24, 0.03, '#6fdcf0', { x, y: 0.158, z, n: 6 }); m.pon(new T.TorusGeometry(0.25, 0.035, 5, 6), VLATON, { x, y: 0.157, z, rx: PI / 2 }); }
    // Un pasamano de cabo, del lado del agua, dice por dónde se cruza.
    { const p = [-3.35, 0, 3.35].map((x) => [x, x ? c.y(x, c.senda(x) - 1.05) - 0.05 : -1, c.senda(x) - 1.05]); for (const [x, y, z] of p) paloDeOrilla(m, x, y, z, 1.2 - y, 0.1); for (let i = 1; i < 3; i++) for (const k of [0.62, 1.05]) cabo(m, [p[i - 1][0], k, p[i - 1][2]], [p[i][0], k, p[i][2]], 0.1, 0.045); }
    c.hal(-1.6, 0.4, 8.6, 1.3); c.hal(1.6, 0.4, 8.6, 1.3); c.lamp(0, 1.4, 9.4, 4.6); c.lamp(0, 1.6, -1.4, 4.4); c.lamp(-1.4, Y + 1.6, Z + 1.6, 4.4);
    c.animal('rana', 3.0, 5.9, { alto: 0.95, ry: -0.5, y: c.y(3.0, 5.9) }); c.animal('rana', -4.2, 3.0, { alto: 0.8, ry: 0.6 }); // sobre la piedra quedaba hundida
    c.oso('osezna', 2.0, 2.5, { y: -0.62, alto: 1.95, ry: -0.35, guarda: true, pose: { saluda: 1, brazo: 0 }, t: 1.6 }); c.oso('globero', 4.4, 5.2, { alto: 2.45, ry: -0.6, guarda: true, t: 2.4 });
  },
};

/** Una hoja que crece en el aire: el tallo sube del agua haciendo curva, y debajo le cuelgan raicitas con su gota. */
const hojaAlta = (m, v, x, z, y, r, ry, d = 0.5) => { hojaL(m, x, z, r, ry, y); m.torno([[0, -0.3], [r * 0.2, -0.2], [r * 0.62, -0.07], [r * 0.98, -0.01]], ['#8a4f6e', '#c97a92'], { x, y, z, n: 20 }); m.tubo([[x - d, -0.9, z + 0.1], [x - d * 0.2, y * 0.35, z + 0.05], [x + d * 0.35, y * 0.72, z], [x, y - 0.25, z]], (t) => 0.1 - 0.035 * t, ['#4a8a4e', '#8cc265'], { n: 7, tramos: 14 }); for (let i = 0; i < 4; i++) { const a = i * 1.6 + ry, l = 0.32 + ((i * 7) % 3) * 0.14, X = x + cos(a) * r * 0.55, W = z + sin(a) * r * 0.55; m.tubo([[X, y - 0.05, W], [X + 0.04, y - 0.1 - l * 0.6, W], [X, y - 0.1 - l, W]], 0.022, '#c97a92', { n: 4, tramos: 3, tapas: false }); v.esfera(0.07, '#9fe9f7', { x: X, y: y - 0.16 - l, z: W, sy: 1.35, n: 7 }); } };
/** Un botón que ya casi es globo: gajos de colores, su cuellito y el tallo que lo sujeta. */
const globito = (m, x, z, H, r, k, giro = 0) => { const T3 = [[VCORAL, VLONA], ['#ee8fb4', '#ffe3ec'], [VSOL, VLONA], ['#a88be0', '#eadcff']][k]; m.tubo([[x - 0.5, -0.9, z + 0.1], [x - 0.35, H * 0.4, z], [x + 0.22, H * 0.74, z], [x, H - r * 1.1, z]], (t) => 0.075 - 0.03 * t, ['#4a8a4e', '#8cc265'], { n: 6, tramos: 14 }); m.en({ x, y: H, z, s: r }, () => { gajos(m, [[0.2, -1.12], [0.62, -0.72], [0.94, -0.1], [0.96, 0.32], [0.7, 0.78], [0.3, 1.1], [0.06, 1.42]], 10, T3, 0, giro); for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.en({ ry: a }, () => m.pon(petalo, GRAMAO, { y: -0.92, z: 0.34, rx: 0.75, sx: 0.2, sy: 0.42, sz: 0.06 })); } }); };
const ninfas = {
  faroles: [[-7.5, 5.8], [7.6, 5.7]], vista: [0, 6.2], arbol: [7.5, 3.2],
  estorba: [[0, -1.5, 7], [-3, 3, 4], [3, 3, 4]],
  suelo: (x, z, y) => mezcla(y, -1.1, ovalo(x, z, 0, -1.4, 7.9, 8.2, 0.86, 1)),
  tinteAgua: (x, z, h) => ['#2f8a86', 0.35 * paso(0, 0.5, h)],
  haz(c) {
    const { m, v } = c;
    // Abajo, las del agua: pocas, y donde están las ranas y la osezna que brinca.
    for (const [x, z, r, a] of [[0.6, 2.9, 1.45, 2], [-3.2, 3.0, 1.2, 0.4], [2.7, 4.3, 0.75, 4.4], [-1.6, 4.5, 0.7, 1.4], [5.9, 3.2, 0.72, 0.2], [-5.6, 2.2, 0.8, 5]]) hojaL(m, x, z, r, a);
    hojaAlta(m, v, 3.9, 1.0, 0.42, 1.75, 4, 0.4); loto(m, v, -3.0, -0.24, 2.9, 0.85); loto(m, v, 2.1, -0.24, 1.6, 0.8, ['#fff0c0', '#ffa01e']);
    // Las demás suben por el aire como peldaños, cada una con su flor, y entre ellas los botones que ya parecen globos. Van en dos grupos: uno se mece cuando el otro ya vuelve.
    const pie = (G, t, f) => { G.rotation.set(0.016 * sin(t * 0.43 + f), 0, 0.034 * sin(t * 0.52 + f * 1.7)); };
    flota(c, (m, v) => {
      for (const [x, z, y, r, a, k, s] of [[-1.3, 0.3, 1.0, 1.35, 5.2, 0, 1.15], [-4.9, -2.0, 2.55, 1.3, 1, 1, 0.95], [2.5, -4.4, 3.3, 1.2, 3, 0, 0.95]]) { hojaAlta(m, v, x, z, y, r, a, 0.7); loto(m, v, x, y + 0.03, z, s, [['#fff0f6', '#ff4f9c'], ['#ffffff', '#ffb0d2']][k]); }
      globito(m, -6.3, -3.6, 4.4, 0.72, 0, 0.2); globito(m, 0.7, -5.4, 5.2, 0.8, 2, 0.4); globito(m, 5.6, -2.9, 3.9, 0.66, 1, 0);
    }, (G, t) => pie(G, t, 0));
    flota(c, (m, v) => {
      for (const [x, z, y, r, a, k, s] of [[-3.6, -0.6, 1.75, 1.2, 2.2, 0, 1.0], [-3.0, -4.6, 3.6, 1.35, 0.5, 1, 1.05], [5.2, -1.4, 1.9, 1.15, 5, 0, 0.9]]) { hojaAlta(m, v, x, z, y, r, a, -0.6); loto(m, v, x, y + 0.03, z, s, [['#fff0c0', '#ffa01e'], ['#fff0f6', '#ff4f9c']][k]); }
      globito(m, -4.6, -6.2, 5.6, 0.78, 3, 0); globito(m, 3.9, -6.2, 5.0, 0.74, 0, 0.5); globito(m, -1.4, -3.4, 3.1, 0.55, 1, 0.3);
    }, (G, t) => pie(G, t, 2.6));
    // Los globitos se alumbran como farolitos de papel.
    for (const [x, y, z, r] of [[-6.3, 4.4, -3.6, 1.7], [0.7, 5.2, -5.4, 1.9], [5.6, 3.9, -2.9, 1.6], [-4.6, 5.6, -6.2, 1.8], [3.9, 5, -6.2, 1.8], [-1.4, 3.1, -3.4, 1.4]]) c.hal(x, y - 0.1, z + 0.8, r);
    for (const [x, y, z] of [[-1.3, 1.3, 0.3], [-4.9, 2.9, -2.0], [-3.0, 3.9, -4.6], [2.5, 3.6, -4.4], [5.2, 2.2, -1.4], [-3.6, 2.0, -0.6]]) c.hal(x, y, z + 0.4, 1.1);
    c.lamp(-1.5, 1.9, 1.8, 4.6); c.lamp(4.6, 2.6, -1.6, 5); c.lamp(-4.4, 4.2, -2.6, 5.6); c.lamp(0.8, 5.2, -3.8, 5);
    c.oso('osezno', 3.9, 1.0, { y: 0.71, alto: 1.95, ry: -0.5, guarda: true, pose: { brinca: 0.5 }, t: 2 }); c.oso('panadera', 6.1, 5.4, { alto: 2.45, ry: -1.15, guarda: true, pose: { manos: [TOMA.senala, null] }, t: 1.2 });
    c.animal('rana', 0.7, 2.9, { alto: 1.0, ry: -0.3, y: -0.24 }); c.animal('rana', -3.6, 3.4, { alto: 0.85, ry: 0.7, y: -0.24 });
  },
};

/** La tina de roble donde cae el agua. */
const tina = (m, x, y, z, r) => { m.torno([[r * 0.9, 0], [r * 1.02, 0.1], [r * 1.05, 0.62], [r * 0.93, 0.66], [r * 0.9, 0.46]], [VROBLE, VTABLA], { x, y, z, n: 22 }).cil(r * 0.94, r * 0.94, 0.05, '#6fd0e2', { x, y: y + 0.48, z, n: 22 }); for (const k of [0.16, 0.5]) m.pon(new T.TorusGeometry(r * 1.045, 0.045, 5, 24).rotateX(PI / 2), VLATON, { x, y: y + k, z }); espuma(m, x, y + 0.5, z - r * 0.35, r * 0.55, r * 0.34, 12, 9); };
const escalinata = {
  ramal: [0, 5.0, 0], estorba: [[0, -3, 11.5], [-9, 3, 3.6], [9, 3, 3.6], [0, 4, 5], [-13.4, 1.2, 1.9], [13.6, 1.4, 2.2]], faroles: [[-15.5, 5.8], [15.5, 5.8]], arbol: [-14.4, 3.4], menos: { arbol: 0.8 },
  suelo: (x, z, y, H) => mezcla(y, H + 0.7, ovalo(x, z, 0, -2, 13.5, 8.6, 0.8, 1)),
  // La plaza, de tablas anchas.
  tinte: (c, x, z, _y, { g }) => { const d = max(abs(x) / 10.8, abs(z - 0.8) / 5.4); if (z > 2.6) { c.lerp(CB.set(floor(z * 1.4) % 2 ? '#dcb78c' : '#d0a374'), 0.94 * paso(1.02, 0.94, d + (g - 0.5) * 0.05)); } else c.lerp(CB.set('#b9a27f'), 0.5 * paso(1.2, 0.9, d)); },
  haz(c) {
    const { m, h, v, az, H } = c, y = H + 0.66, Z = -3.2, N = 6, A = 1.18, D0 = 11.6, IN = 1.36;
    const top = y + N * A, zp = Z + D0 / 2 + 1.7, zt = Z + (D0 - (N - 1) * IN * 1.45) / 2 - 0.1, ne = 26, zE = (f) => mezcla(zp, zt, f);
    // La pirámide de siempre, en cinco cuerpos de la roca de las islas, cada uno con su grama; el filo queda siempre detrás de las gradas.
    const T5 = [[9.9, 5.9], [8.4, 5.0], [6.9, 4.1], [5.4, 3.2], [3.9, 2.3]].map(([rx, rz], i) => { const f = (i + 1) / 5; return terron(m, { x: 0, y: mezcla(y, top, f) - 0.04, z: zE(f) - rz - 0.4, rx, rz, sube: 0.06, s: 3.1 + i * 2.3, n: 40, vaiven: 0.22, cuadra: 5, aspera: 0.07, prados: i < 4 ? 0.62 : 0.2, perfil: [[-0.5, 1.0], [-0.95, 1.035], [-1.5, 1.06]] }); });
    const suelo = (i) => mezcla(y, top, (i + 1) / 5) + 0.02;
    // Los tableros con su greca, en los cuerpos de siempre.
    for (const i of [1, 3]) for (const s of [-1, 1]) { const x = s * 3.0, z = T5[i].filo(x, 1.035) + 0.1, Y = suelo(i) - 0.74; m.bloque(1.2, 0.58, 0.1, VTURQO, { x, y: Y, z, rx: -0.12, r: 0.04 }); m.tubo([[-0.44, -0.17], [-0.44, 0.17], [-0.08, 0.17], [-0.08, -0.04], [0.16, -0.04], [0.16, 0.17], [0.45, 0.17], [0.45, -0.17]].map(([a, b]) => [x + a, Y + b, z + 0.07 - b * 0.12]), 0.04, VLONA, { n: 5, tramos: 42 }); }
    // El relleno debajo de las gradas, de la misma roca.
    { const f = new T.Shape().moveTo(zp - 0.35, y - 0.3).lineTo(zt - 0.6, top - 0.5).lineTo(zt - 3, top - 0.5).lineTo(zt - 3, y - 0.3).lineTo(zp - 0.35, y - 0.3); m.placa(f, 3.5, '#c98a70', { x: 1.75, ry: -PI / 2 }); }
    // La gran escalinata, de tablones, con su baranda de cabo: abajo dos fanales grandes.
    for (let i = 0; i < ne; i++) { const t = i / ne, yy = mezcla(y, top, (i + 1) / ne); m.bloque(3.9, (top - y) / ne + 0.1, 0.52, ['#e2b88a', '#d8b083', '#cf9f70'][i % 3], { y: yy - (top - y) / ne / 2 - 0.05, z: mezcla(zp, zt, t) - 0.1, r: 0.04 }); }
    const l0 = hypot(zp - zt, top - y), an = Math.atan2(top - y, zp - zt);
    for (const s of [-1, 1]) {
      m.bloque(0.34, 0.62, l0 + 0.5, [VROBLE, VTABLAO], { x: s * 2.06, y: (y + top) / 2 - 0.02, z: (zp + zt) / 2, rx: an, r: 0.07 });
      const p = Array.from({ length: 7 }, (_, i) => { const t = 0.04 + (i / 6) * 0.94; return [s * 2.12, mezcla(y, top, t) + 0.1, zE(t)]; }); for (const [a, b, d] of p.slice(1)) paloDeOrilla(m, a, b, d, 1.15, 0.1);
      for (let i = 1; i < 7; i++) cabo(m, [p[i - 1][0], p[i - 1][1] + 1.05, p[i - 1][2]], [p[i][0], p[i][1] + 1.05, p[i][2]], 0.12, 0.05);
      m.cil(0.5, 0.42, 1.25, [VROBLE, VTABLA], { x: s * 2.35, y: y + 0.55, z: zp + 0.35, n: 12 }); for (const k of [0.4, 0.8]) m.pon(new T.TorusGeometry(0.47, 0.07, 6, 18).rotateX(PI / 2), VSOGA, { x: s * 2.35, y: y + k, z: zp + 0.35 });
      fanal(m, v, s * 2.35, y + 1.62, zp + 0.35, 1.7); c.hal(s * 2.35, y + 1.7, zp + 0.35, 1.9); c.lamp(s * 2.35, y + 1.9, zp + 1.1, 6);
      // El agua baja de terraza en terraza hasta su tina.
      const x = [4.3, 4.9, 5.5, 6.1].map((k) => k * s), S = [3, 2, 1, 0].map(suelo), F = [3, 2, 1, 0].map((i, k) => T5[i].filo(x[k], 1.05)), agua = [[x[0] - s * 0.4, S[0] + 0.08, F[0] - 1.0]];
      for (let k = 0; k < 4; k++) { const abajo = k < 3 ? S[k + 1] + 0.08 : y + 0.5; agua.push([x[k], S[k] + 0.06, F[k] - 0.1], [x[k] + s * 0.06, S[k] - 0.5, F[k] + 0.2], [x[k] + s * 0.12, abajo, F[k] + 0.32]); if (k < 3) espuma(m, x[k] + s * 0.14, abajo - 0.02, F[k] + 0.46, 0.5 + k * 0.06, 0.2, 8, 3 + k); }
      caida(c, agua, (k) => 0.75 + k * 0.4, 56); tina(m, x[3] + s * 0.12, y - 0.06, F[3] + 0.72, 1.0);
      cristales(v, s * 7.4, S[2] - 0.05, T5[1].filo(s * 7.3, 0.72), 1.15, 5 + s, 4, true); cristales(v, s * 8.9, S[3] - 0.05, T5[0].filo(s * 8.7, 0.72), 1.0, 8 + s, 3, true);
    }
    // Quienes viven en las terrazas: arbolitos de colores y matas.
    for (const [x, i, e, s, k] of [[-3.2, 3, 0.55, 0.95, 1], [3.3, 3, 0.5, 0.9, 0], [-6.0, 2, 0.5, 1.2, 0], [6.1, 2, 0.45, 1.25, 1], [-7.6, 1, 0.2, 1.3, 3], [7.7, 1, 0.15, 1.3, 2]]) copita(m, h, x, suelo(i) - 0.05, T5[i].filo(x, e), s, k);
    for (const [x, i, k] of [[-3.1, 2, 2], [3.2, 2, 3], [-3.3, 0, 1], [3.4, 0, 0], [-7.7, 0, 2], [7.6, 0, 1]]) follaje(h, x, suelo(i) + 0.12, T5[i].filo(x, 0.93), 0.36, COPAS[k], i + k, true);
    // Arriba, la casa del barco: paredes de tabla, tres puertas con luz y el casco de techo.
    const Zt = Z - 0.5; m.bloque(6.0, 0.3, 3.0, VTABLAO, { y: top + 0.1, z: Zt, r: 0.06 }); for (const x of [-2.55, -0.95, 0.95, 2.55]) { m.cil(0.24, 0.2, 1.95, [VROBLE, VTABLA], { x, y: top + 1.15, z: Zt + 1.0, n: 10 }); for (const k of [0.5, 1.75]) m.cil(0.27, 0.27, 0.2, VSOGA, { x, y: top + k, z: Zt + 1.0, n: 10 }); }
    m.bloque(5.8, 1.9, 1.5, '#e2b88a', { y: top + 1.15, z: Zt - 0.55, r: 0.06 }); for (const k of [0.55, 0.95, 1.35, 1.75]) m.caja(5.84, 0.05, 0.05, VTABLAO, { y: top + k, z: Zt + 0.2 });
    for (const x of [-1.75, 0, 1.75]) { m.bloque(1.16, 1.85, 0.12, VTURQO, { x, y: top + 1.08, z: Zt + 0.22, r: 0.05 }); m.caja(0.9, 1.65, 0.1, '#4a2a20', { x, y: top + 1.02, z: Zt + 0.26 }); v.bloque(0.62, 1.1, 0.06, '#ffb84a', { x, y: top + 0.85, z: Zt + 0.32, r: 0.1 }); c.hal(x, top + 1.0, Zt + 1.3, 1.5); }
    m.bloque(6.2, 0.3, 3.0, VLONA, { y: top + 2.2, z: Zt, r: 0.06 }).bloque(5.7, 0.7, 2.5, VTURQO, { y: top + 2.66, z: Zt, r: 0.06 }).bloque(6.1, 0.24, 2.9, VLONA, { y: top + 3.08, z: Zt, r: 0.06 }); for (let i = 0; i < 7; i++) m.cil(0.2, 0.2, 0.1, i % 2 ? VLONA : VCORAL, { x: -2.4 + i * 0.8, y: top + 2.66, z: Zt + 1.28, rx: PI / 2, n: 18 });
    m.en({ y: top + 3.12, z: Zt }, () => casco(m, 3.9, 1.95, 2.5, VCORAL, VCORALO, 1)); c.lamp(0, top + 1.3, Zt + 2.6, 6.5);
    // Dos banderas de color y dos fanales grandes en la plaza.
    for (const s of [-1, 1]) { paloDeOrilla(m, s * 4.15, suelo(3) - 0.1, Z - 0.6, 4.6, 0.11); lamina(m, 12, 6, (u, w) => [s * 4.2 + s * (0.06 + u * 1.9 - 0.3 * (1 - abs(w - 0.5) * 2) * paso(0.6, 1, u)), suelo(3) + 4.4 - w * 1.15 - u * 0.1, Z - 0.6 + sin(u * 6 + s) * 0.16 * u], s > 0 ? VSOL : VTURQ, 0.03); const Y = c.y(s * 7.8, 4.4); m.cil(0.4, 0.3, 1.5, [VROBLE, VTABLA], { x: s * 7.8, y: Y + 0.7, z: 4.4, n: 12 }); for (const k of [0.4, 1.1]) m.pon(new T.TorusGeometry(0.37, 0.06, 6, 18).rotateX(PI / 2), VSOGA, { x: s * 7.8, y: Y + k, z: 4.4 }); fanal(m, v, s * 7.8, Y + 1.95, 4.4, 2); c.hal(s * 7.8, Y + 2, 4.4, 2.2); c.lamp(s * 7.8, Y + 2.2, 5.2, 7); }
    // La gente: unos suben, otra señala, y el guía explica.
    const esc = (t) => [mezcla(y, top, t) + 0.02, mezcla(zp, zt, t) + 0.1]; { const [a, b] = esc(0.34); c.oso('osezno', -0.8, b, { y: a, alto: 1.95, ry: PI - 0.35, t: 1.1, guarda: true }); const [a2, b2] = esc(0.62); c.oso('dama', 0.75, b2, { y: a2, alto: 2.3, ry: 0.15, t: 2, pose: { saluda: 1, brazo: 0 } }); }
    c.oso('astronomo', -4.6, 4.9, { alto: 2.6, ry: 0.5, t: 1.3, pose: { manos: [null, TOMA.senala] } }); c.oso('osezna', -3.2, 5.2, { alto: 1.95, ry: PI + 0.5, t: 1.8 }); c.oso('sombrerero', 4.3, 4.9, { alto: 2.6, ry: -0.5, guarda: true, t: 1.2 }); c.oso('forastera', 5.9, 5.6, { alto: 2.5, ry: -1.1, t: 2.4 }); c.animal('venado', -11.4, 2.2, { alto: 2.1, ry: 0.5 }); c.animal('cria', -10.3, 3.1, { alto: 1.3, ry: 0.7 });
    P.guineo(h, -12.6, c.y(-12.6, -1.6), -1.6, 1.5, az); P.guineo(h, 13.0, c.y(13, -2), -2, 1.5, az); P.arbol(h, 12.6, c.y(12.6, -4.8), -4.8, 1.7, az); P.arbol(h, -12.4, c.y(-12.4, -5.2), -5.2, 1.6, az); for (const [x, z] of [[-10.6, 3.9], [10.8, 3.2], [-9.6, 5.8], [10.2, 5.6], [-12.6, 4.4]]) P.maguey(h, x, c.y(x, z), z, 0.95, az, 0);
    for (const s of [-1, 1]) luces(c, [[s * 2.35, y + 1.5, zp + 0.1], [s * 2.12, mezcla(y, top, 0.5) + 1.2, zE(0.5) + 0.12], [s * 2.12, top + 1.1, zt + 0.1]], 0.2, 0.36); luces(c, [[-3.0, top + 2.2, Zt + 1.62], [0, top + 2.2, Zt + 1.62], [3.0, top + 2.2, Zt + 1.62]], 0.16, 0.3); for (const [i, w] of [[1, 7.4], [3, 4.8]]) for (const s of [-1, 1]) luces(c, Array.from({ length: 4 }, (_, k) => { const x = s * mezcla(2.7, w, k / 3); return [x, suelo(i) + 0.02, T5[i].filo(x, 1.05)]; }), 0.1, 0.4);
  },
};
