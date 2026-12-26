// Los diez que solo viven en el reino: los mismos osos blancos, con el traje de su oficio. Un solo gorro cada quien, sin capas ni emblemas. Lo que llevan
// siempre en la patita va cosido a su hueso: no cuesta un dibujo más.
import * as T from 'three';
import { AZUL, AZULO, barraDePan, COBRE, COBREO, costurero, CREMA, CUERO, CUEROO, enPie, libroCerrado, MADERA, MANO_D, MANO_I, ORO, OROO, VINO, VINOO } from './costura.js';
import { mezcla, paso, tabla, tope } from './util.js';

const { PI, sin, cos, abs } = Math, V = 2 * PI, serie = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));

/** Cómo lleva cada quien lo suyo al andar, por su nombre: se llena al coserlo. */
export const LLEVA = {};
const carga = (quien, brazos) => { LLEVA[quien] = brazos.map(enPie); return brazos; };
export function visten(c) {
  const { base, prenda, falda, correa, sabana, enRopa, anchoTorso, trazo, caraZ, PELO, FONDO, CUERPO, CABEZA, VESTIR } = c, { pano, tela, cinto, enCabeza } = costurero(c);

  // ── La reina que hace fila ──
  /** El cuello de abanico: nace en los hombros y se abre por detrás de la cabeza. Baja a los lados, para que de perfil se le vea la cara. */
  function abanico(m) {
    m.hueso = CUERPO;
    const A0 = 1.12, N = 13, f = (u, v, k = 0) => {
      const a = mezcla(A0, V - A0, u), q = paso(1.2, 2.5, PI - abs(a - PI)), onda = abs(sin(u * PI * N)), H = mezcla(49.5, 99, q) + 2.8 * onda * (0.4 + q) * v, R = mezcla(26, 60, q ** 0.72);
      const r = mezcla(17.5, R, v ** 0.72) + 3.6 * sin(PI * v ** 0.6) + k + 0.5 * onda * v;
      return [sin(a) * r, mezcla(44, H, v ** 1.15), cos(a) * r * 0.94 - 1];
    };
    tela(m, (u, v, k) => f(1 - u, v, k), VINO, CREMA, { nu: 78, nv: 7, filo: ORO, r: 0.75, grueso: 1.2 });
    // Las varillas, doradas, y una perla en cada punta.
    m.sin(() => { for (let i = 0; i <= N; i++) { const u = i / N; if (i && i < N) m.tubo(serie(5, (t) => f(u, 0.18 + 0.8 * t, -1.5)), 0.5, ORO, { n: 4, tramos: 7, tapas: false }).tubo(serie(5, (t) => f(u, 0.12 + 0.86 * t, 0.15)), 0.5, OROO, { n: 4, tramos: 7, tapas: false }); } });
    for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, p = f(u, 1, -0.6); m.esfera(1.5, '#fffaf0', { x: p[0], y: p[1] + 1, z: p[2], n: 8 }); }
  }
  /** La corona: la banda con sus piedras, ocho hojas y el terciopelo por dentro. */
  function corona(m) {
    enCabeza(m, { y: 93.4, z: -2, rx: -0.1 }, () => {
      m.torno([[17.2, 3], [16.4, 7.4], [12, 10.6], [5, 12], [0, 12.2]], VINO, { n: 28 });
      m.torno([[18.4, -3], [20, -2.4], [19.4, 0], [19.6, 3.4], [20.6, 4.2], [18.6, 5]], ORO, { n: 34 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * V, x = sin(a), z = cos(a);
        m.en({ x: x * 19.4, z: z * 19.4, ry: a }, () => {
          m.tubo([[0, 3, 0], [0, 7.4, 1.1], [0, 11.6, 2.4], [0, 14.6, 3.2]], tabla([[0, 2.4], [0.35, 3.5], [0.75, 1.9], [1, 0.7]]), ORO, { n: 6, tramos: 7 });
          m.esfera(1.75, '#fffaf0', { y: 16, z: 3.5, n: 9 });
          m.sin(() => m.esfera(1.5, i % 2 ? '#3f8f7c' : '#c23b52', { y: 0.6, z: 0.6, sz: 0.6, n: 8 }));
        });
      }
    });
  }
  /** La canasta del pan: cuelga del puño por lo alto del asa, que corre de atrás adelante. Las barras asoman a los lados de la patita, nunca por ella. */
  function canasta(m, x, y, z) {
    m.hueso = MANO_I;
    m.en({ x, y, z }, () => {
      m.en({ ry: PI / 2 }, () => {
        m.torno([[0, -13], [8, -13], [9.6, -11], [11.6, -2], [12.2, 0], [10.8, 0.4], [10, -2], [0, -4]], (px, py, pz) => ((Math.floor((Math.atan2(px, pz) / V) * 18 + 40) + Math.floor(py / 2.6 + 40)) % 2 ? '#c08a4a' : '#a87236'), { n: 26, sz: 0.86 });
        m.tubo(serie(28, (t) => [sin(t * V) * 11.8, 0.4, cos(t * V) * 10.2]), 1, '#8a5a2c', { n: 5, tramos: 30 });
        m.tubo([[-11.4, 0, 0], [-10.4, 9, 0], [-6, 15.2, 0], [0, 16.6, 0], [6, 15.2, 0], [10.4, 9, 0], [11.4, 0, 0]], 1.3, '#8a5a2c', { n: 7, tramos: 22 });
      });
      barraDePan(m, { x: -5.4, y: -8, z: 4.4, rz: 0.4, rx: 0.2 }, 26, 3.1); barraDePan(m, { x: -5, y: -8, z: -4.6, rz: 0.3, rx: -0.22 }, 31, 3.1); barraDePan(m, { x: 5.2, y: -8, z: 0.6, rz: -0.3, rx: 0.04 }, 24, 3);
      m.sin(() => m.pon(sabana(12, 3, (u, v) => { const a = mezcla(-1.2, 1.2, u) - 0.9; return [sin(a) * (11.4 + v * 0.8), mezcla(1, -6.4 + 2.4 * cos((a + 0.9) * 2.4), v), cos(a) * (13 + v * 0.8)]; }), '#fffaf0'));
    });
  }
  /** El vestido: campana de crema bordada, y encima la bata de vino, abierta al frente. */
  function campana(m) {
    falda(m, CREMA, { r: 37, y: 5.4, capas: [[7.4, 2.2, ORO], [12, 1.2, OROO]] });
    const en = tabla([[5.4, 37], [13.4, 34.6], [22.4, 31], [33, 24], [36, 21]]), A = (v) => mezcla(0.62, 0.3, 1 - v) * 1, f = (u, v, k = 0) => { const y = mezcla(37, 7.2, v), a0 = A(v), a = mezcla(a0, V - a0, u), r = en(y) + 1.5 + 0.9 * v * sin(a * 13) + k; return [sin(a) * r, y, cos(a) * r * 0.9]; };
    m.hueso = CUERPO;
    m.pon(sabana(66, 8, (u, v) => f(u, v)), VINO);
    m.sin(() => m.pon(sabana(40, 3, (u, v) => f(1 - u, mezcla(0.5, 1, v), -1)), VINOO));
    for (const u of [0, 1]) m.tubo(serie(8, (t) => f(u, t, 0.1)), 1, ORO, { n: 5, tramos: 12 });
    m.tubo(serie(56, (t) => f(t, 1, 0.1)), 0.95, ORO, { n: 5, tramos: 62 });
    // El bordado del frente: una guía que sube, con sus hojitas.
    m.sin(() => { for (let i = 0; i < 4; i++) { const y = 10.6 + i * 5.6, r = en(y) + 0.5; for (const l of [-1, 1]) m.esfera(1, ORO, { x: 3.4 * l, y: y + 1.4, z: r * 0.9 - 0.2, sx: 2.3, sy: 1, sz: 0.5, rz: 0.6 * l, n: 7 }); m.esfera(1.3, VINO, { y, z: r * 0.9, sz: 0.5, n: 8 }); } });
  }
  /** Una hombrera abullonada, que gira con el brazo. */
  const bombacho = (m, l, color, raya) => { m.hueso = l < 0 ? 3 : 4; m.en({ x: 19.6 * l, y: 42.4, z: 1.2, rz: 0.72 * l }, () => { m.pon(new T.SphereGeometry(1, 18, 12), color, { sx: 9.6, sy: 10.4, sz: 9.8 }); m.sin(() => { for (let i = 0; i < 6; i++) { const a = (i / 6) * V; m.tubo(serie(5, (t) => { const e = mezcla(-0.95, 0.95, t); return [sin(a) * cos(e) * 9.9, sin(e) * 10.5, cos(a) * cos(e) * 10.1]; }), (t) => 0.9 * sin(PI * t) + 0.15, raya, { n: 4, tramos: 7 }); } }); }); };

  /** Las orejas, donde las deja el sombrero: `giro`, cuánto caen. Van en su hueso, como las de todos; y las cejas, que sin orejas de fábrica no salen. */
  function orejas(m, { x = 33, y = 80, z = -2, r = 9, giro = 1.05, cejas = '#a9826c' } = {}) {
    for (const l of [-1, 1]) {
      m.hueso = l < 0 ? 15 : 16;
      m.en({ x: x * l, y, z, rz: -giro * l, ry: 0.12 * l }, () => { m.esfera(r, PELO, { sz: 0.62, n: 18 }); m.sin(() => m.esfera(r * 0.66, '#f3b195', { z: r * 0.4, y: -0.6, sz: 0.42, n: 14 })); });
      m.orejas[l < 0 ? 0 : 1] = [x * 0.84 * l, y - 1, z];
      m.hueso = CABEZA;
      if (cejas) m.sin(() => trazo(m, [[6.6 * l, 82.6], [11 * l, 84.9], [15.6 * l, 82.9]], (t) => 0.7 + 0.75 * sin(PI * t), caraZ, 0.3, cejas));
    }
  }

  // ── El pescalibros ──
  /** Un libro abierto boca abajo sobre la cabeza: hace de techo. */
  function libroSombrero(m, tapa, filo) {
    enCabeza(m, { y: 101.6, z: -1.5, rx: -0.09 }, () => {
      for (const l of [-1, 1]) {
        const T0 = (u, v, k = 0) => { const x = u * 35, cae = 13.5 * u ** 1.2 + 1.2 * sin(u * PI) - k; return [x * l, -cae + 0.6, mezcla(-24, 24, v)]; };
        const cara = (k0, k1, x1, z1, color) => {
          const f = (u, v, k) => { const p = T0(u * x1, v, k); return [p[0], p[1], p[2] * z1]; };
          m.pon(sabana(9, 2, (u, v) => f(l > 0 ? u : 1 - u, v, k1)), color).pon(sabana(9, 2, (u, v) => f(l > 0 ? u : 1 - u, 1 - v, k0)), color);
          for (const v of [0, 1]) m.pon(sabana(9, 1, (u, w) => f(l > 0 ? (v ? u : 1 - u) : (v ? 1 - u : u), v, w ? k0 : k1)), color);
          m.pon(sabana(1, 2, (w, v) => f(1, l > 0 ? 1 - v : v, w ? k1 : k0)), color);
        };
        cara(0, 1.5, 1, 1, tapa);
        cara(-4.6, 0, 0.955, 0.94, '#fff4dc');
        m.sin(() => { for (const k of [-1.4, -2.9]) m.tubo(serie(9, (t) => { const p = T0(t * 0.955, 1, k); return [p[0], p[1], 24 * 0.94 + 0.05]; }), 0.24, '#d8c49c', { n: 3, tramos: 10, tapas: false }); });
        for (const v of [0.05, 0.95]) m.sin(() => m.tubo(serie(7, (t) => { const p = T0(0.62 + 0.36 * t, v, 1.7); return p; }), 0.55, filo, { n: 4, tramos: 8 }));
        for (const v of [0.06, 0.94]) { const p = T0(0.95, v, 1.6); m.bloque(5, 1, 5, filo, { x: p[0], y: p[1], z: p[2], rz: -0.46 * l, r: 0.4 }); }
      }
      m.tubo([[0, 1.4, -24.4], [0, 1.6, 0], [0, 1.4, 24.4]], 2.1, tapa, { n: 8, tramos: 8 });
      for (const z of [-16, -5.4, 5.4, 16]) m.torno([[2.2, -0.8], [2.9, 0], [2.2, 0.8]], filo, { y: 1.5, z, rx: PI / 2, n: 10 });
      // La cinta que marca la página: sale por el canto, del lado contrario a la red, y cuelga junto a la oreja.
      m.tubo([[-30, -10.6, 12], [-34.6, -13.4, 12.4], [-36.8, -18, 13], [-36, -23, 13.6], [-37.4, -27, 13.4]], tabla([[0, 0.9], [0.75, 1], [1, 1.5]]), VINO, { n: 6, tramos: 12 });
    });
  }
  /** Un libro que aletea: las dos tapas abiertas y sus hojas en abanico. */
  const libroVuela = (m, donde, tapa, abre = 0.55) => m.en(donde, () => {
    for (const l of [-1, 1]) for (const [k, w, color, e] of [[0, 11.6, tapa, 1.1], [0.16, 10.6, '#fff4dc', 0.9], [0.42, 9.8, '#fffaf0', 0.35]]) m.en({ rz: (abre + k * 0.9) * l }, () => m.bloque(w, e, 15 - k * 2, color, { x: (w / 2) * l, r: e * 0.4 }));
    m.tubo([[0, -0.2, -7.6], [0, -0.2, 7.6]], 1.1, tapa, { n: 6, tramos: 3 });
  });
  /** La red: el mango, el aro y la malla que cae hacia atrás, con lo que atrapó. */
  function red(m, pie, cima) {
    m.hueso = MANO_D;
    const d = [0, 1, 2].map((i) => cima[i] - pie[i]), L = Math.hypot(...d), u = d.map((v) => v / L), q = (t) => pie.map((v, i) => v + d[i] * t);
    m.tubo([pie, q(0.5), cima], (t) => 1.85 - 0.35 * t, MADERA, { n: 8, tramos: 6 });
    m.tubo([q(0.1), q(0.2)], 2.3, CUERO, { n: 8, tramos: 3 });
    m.tubo([q(0.9), q(1)], 2.2, ORO, { n: 8, tramos: 3 });
    // El aro mira al frente; la malla cuelga por detrás.
    const R = 21, C = cima.map((v, i) => v + u[i] * (R + 0.5)), X = [1, 0, 0], k = u[0], x = X.map((v, i) => v - u[i] * k), lx = Math.hypot(...x), ex = x.map((v) => v / lx), ez = [ex[1] * u[2] - ex[2] * u[1], ex[2] * u[0] - ex[0] * u[2], ex[0] * u[1] - ex[1] * u[0]];
    const en = (a, r, z, cae = 0) => C.map((v, i) => v + (ex[i] * sin(a) + u[i] * cos(a)) * r + ez[i] * z - (i === 1 ? cae : 0));
    m.tubo(serie(40, (t) => en(t * V, R, 0)), 1.35, OROO, { n: 7, tramos: 48 });
    const P = [[1, 0, 0], [0.97, 9, 1], [0.86, 18, 3.6], [0.64, 26, 7.6], [0.34, 31, 11.4], [0.04, 33, 13.4]], pe = (t) => { const s = t * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), w = s - i; return [0, 1, 2].map((j) => mezcla(P[i][j], P[i + 1][j], w)); };
    m.sin(() => { for (const g of [-1, 1]) for (let i = 0; i < 12; i++) m.tubo(serie(10, (t) => { const [r, z, cae] = pe(t); return en(((i + g * t * 1.6) / 12) * V, R * r, -z, cae); }), 0.42, '#f7f0de', { n: 3, tramos: 11, tapas: false }); });
    return en(0.3, 3, -15, 5);
  }

  // ── La aguadora ──
  /** Una cubeta de cobre llena hasta arriba, colgada de su cuerda. `y1`, dónde se amarra. */
  function cubeta(m, x, z, y1) {
    m.en({ x, y: 9, z }, () => {
      m.torno([[0, 0], [8.4, 0], [9, 1], [11.4, 17.4], [12.2, 18.2], [11.8, 19.4], [10.6, 18.6], [10.2, 16.8]], COBRE, { n: 24 });
      m.torno([[9.6, 4], [10.4, 4.8], [10.3, 6.4], [10, 7]], COBREO, { n: 24 }).torno([[10.8, 12.6], [11.6, 13.4], [11.5, 15], [11.1, 15.6]], COBREO, { n: 24 });
      m.sin(() => m.torno([[10.5, 16.8], [6, 17.3], [0, 17.2]], '#57b8d8', { n: 20 }).torno([[4.6, 17.5], [5.6, 17.65], [6.6, 17.5]], '#d9f4fb', { n: 18 }).torno([[8.6, 17.2], [9.1, 17.35], [9.6, 17.2]], '#d9f4fb', { n: 18 }));
      m.tubo([[-11.4, 18, 0], [-9.4, 25, 0], [0, 30, 0], [9.4, 25, 0], [11.4, 18, 0]], 0.95, '#5a4a44', { n: 6, tramos: 16 });
      m.tubo([[0, 29.4, 0], [0, y1 - 9, 0]], 0.9, '#e0c48c', { n: 6, tramos: 3 }).esfera(1.9, '#cda864', { y: 30, n: 8 });
    });
  }
  /** El balancín, tallado: descansa en los hombros y rodea la nuca. */
  function balancin(m) {
    m.hueso = CUERPO;
    m.tubo([[-46, 49.6, 0], [-34, 52, -3], [-20, 52.6, -14.5], [0, 51.4, -21.5], [20, 52.6, -14.5], [34, 52, -3], [46, 49.6, 0]], tabla([[0, 1.9], [0.2, 2.7], [0.5, 3.4], [0.8, 2.7], [1, 1.9]]), '#a8703c', { n: 9, tramos: 34 });
    for (const l of [-1, 1]) m.torno([[2, -1.2], [2.8, 0], [2, 1.2]], '#6f4526', { x: 43.4 * l, y: 50.2, z: -0.7, rz: PI / 2, n: 10 });
  }
  /** El pañuelo de la cabeza: ceñido atrás, con sus lunares y las dos puntas del nudo. */
  function panoleta(m, color, lunar) {
    m.hueso = CABEZA;
    const f = (u, v, k = 0) => { const a = mezcla(-PI, PI, u), e = mezcla(mezcla(0.42, 0.98, 0.5 + 0.5 * cos(a)), PI / 2, v), r = 1.8 + k; return [sin(a) * cos(e) * (30 + r), 71 + sin(e) * (26.5 + r), cos(a) * cos(e) * (27 + r)]; };
    m.pon(sabana(44, 9, (u, v) => f(1 - u, v)), color);
    m.tubo(serie(44, (t) => f(t, 0, -0.2)), 1.7, color, { n: 7, tramos: 60 });
    m.sin(() => { for (let j = 0; j < 4; j++) for (let i = 0; i < [16, 13, 9, 5][j]; i++) { const p = f(((i + (j % 2) * 0.5) / [16, 13, 9, 5][j] + 0.02) % 1, 0.16 + j * 0.2, 0.15), n = [p[0], p[1] - 71, p[2]], L = Math.hypot(...n); m.esfera(1.35, lunar, { x: p[0] + (n[0] / L) * 0.1, y: p[1] + (n[1] / L) * 0.1, z: p[2] + (n[2] / L) * 0.1, n: 6, m: 5 }); } });
    m.en({ y: 82, z: -29, rx: 0.2 }, () => { m.esfera(3.2, color, { n: 10, sz: 0.8 }); for (const l of [-1, 1]) m.tubo([[1 * l, -1, 0], [6 * l, -6, -2.6], [8 * l, -14, -2]], tabla([[0, 1.6], [0.5, 3.2], [1, 0.8]]), color, { n: 7, tramos: 9 }); });
  }

  Object.assign(VESTIR, {
    reina(m) {
      const B = { manga: VINO, puno: CREMA, largo: 0.9 };
      base(m, { orejas: 'lado', pestanas: true, cejas: '#bdb3c4', cola: false, bota: VINOO, brazos: carga('reina', [
        { ...B, codo: [-31.5, 35.5, 3], agarra: { p: [-39, 34.6, 16], eje: [0, 0, 1] }, dedos: [0.12, -1, 0], palma: [1, 0, 0] },
        { ...B, codo: [29, 33.5, 5], mano: [18.5, 31, 23], dedos: [-0.9, 0.15, 0.45], palma: [-0.2, 0, -1] },
      ]) }, () => {
        campana(m);
        prenda(m, VINO, 26);
        // El peto, en punta hasta la cintura, con sus lazos.
        pano(m, -0.6, 0.6, () => 46.6, (a) => 27.6 + 19.4 * max(0, (abs(a) / 0.62 - 0.3) / 0.7), 0.7, CREMA, 18, 6);
        for (const l of [-1, 1]) m.tubo(serie(8, (t) => enRopa(0.62 * l * (0.3 + 0.7 * t), mezcla(27.4, 46.8, t), 0.9)), 0.9, ORO, { n: 5, tramos: 12 });
        m.sin(() => { for (let i = 0; i < 3; i++) { const y = 33 + i * 4.4, p = enRopa(0, y, 1.1); for (const l of [-1, 1]) m.esfera(1, VINO, { x: p[0] + 2.4 * l, y, z: p[2], sx: 2.6, sy: 1.5, sz: 0.7, rz: 0.35 * l, n: 9 }); m.esfera(1.2, ORO, { x: p[0], y, z: p[2] + 0.5, n: 7 }); } });
        // El collar de perlas.
        for (let i = 0; i <= 10; i++) { const a = mezcla(-0.8, 0.8, i / 10), p = enRopa(a, 48.2 - 3 * cos(a * 1.9), 1.2); m.esfera(1.45, '#fffaf0', { x: p[0], y: p[1], z: p[2], n: 8 }); }
        abanico(m);
      });
      for (const l of [-1, 1]) bombacho(m, l, VINO, CREMA);
      corona(m); canasta(m, -39, 18, 16);
    },
    /** Quien atrapa los libros que se escapan de la torre. */
    pescalibros(m) {
      const VE = '#2f6b57', VEO = '#22503f', B = { manga: VE, puno: '#d7a24a', largo: 0.86 };
      base(m, { orejas: 'no', boca: 'abierta', cola: false, pantalon: '#c79a4c', bota: '#5a3a26', canaMas: 7, brazos: carga('pescalibros', [
        { ...B, codo: [-27.5, 35, 6], mano: [-17, 35.6, 23], dedos: [0.75, 0.3, 0.6], palma: [0.3, 0, -1] },
        { ...B, codo: [30.5, 30, 6], agarra: { p: [25.6, 35.4, 15.4], eje: [0.2, 0.7, -0.66] }, dedos: [-1, 0, 0.2], palma: [0, -0.3, -1] },
      ]) }, () => {
        prenda(m, CREMA, 14);
        // El gabán, abierto al frente, con vuelo abajo y su doblez en el pecho.
        const f = (u, v, k = 0) => { const y = mezcla(48.6, 9.5, v), a0 = mezcla(0.16, 0.5, v), a = mezcla(a0, V - a0, u), q = tope((26 - y) / 17); const p = enRopa(a, max(y, 16), 1.3 + k); const r = mezcla(1, 1.2, q ** 1.3) * (y < 16 ? 26.6 / 21.7 : 1) + 0.02 * q * sin(a * 8); return [p[0] * r, y, p[2] * r]; };
        tela(m, f, VE, VEO, { nu: 48, nv: 10, filo: '#d7a24a', r: 0.75 });
        for (const l of [-1, 1]) pano(m, 0.2 * l, 0.78 * l, (a) => 48.4 - 1.5 * abs(a), (a) => 47 - 17 * max(0, 1 - abs(abs(a) - 0.2) / 0.58) ** 0.7, 2.1, VEO, 10, 5);
        for (const y of [30, 25, 20]) { const p = enRopa(0.3, y, 1.6); m.esfera(1.4, ORO, { x: p[0], y, z: p[2] + 0.6, sz: 0.6, n: 9 }); }
        // Los bolsillos, con libros que asoman.
        for (const [a, y, w, tapa] of [[-0.95, 19.6, 11, VINO], [0.98, 19.6, 11, AZUL]]) { const p = enRopa(a, y, 3.4); m.en({ x: p[0], y: p[1], z: p[2], ry: a, rx: -0.1 }, () => { m.bloque(w, 9, 3.4, VE, { r: 1.2 }).bloque(w + 0.8, 2.4, 4, VEO, { y: 4.4, r: 0.8 }); m.en({ y: 7.6, rz: a > 0 ? -0.16 : 0.14, z: -0.2 }, () => m.bloque(8, 9, 2.6, tapa, { r: 0.5 }).bloque(7.2, 8.6, 1.7, '#fff4dc', { y: 0.6, r: 0.3 })); }); }
        // La correa y el morral de los rescatados.
        correa(m, [[-2.3, 26], [-1.5, 31], [-0.7, 38], [0.1, 44], [0.9, 48.4], [1.9, 49.6], [2.7, 44], [3.4, 35], [3.98, 26]], 1.7, CUERO, 2.7);
        m.torno([[13, 45.6], [18.6, 46.2], [18.2, 49.6], [13, 52.4]], '#d7a24a', { sz: 0.95, n: 26 });
        { const p = enRopa(-1.9, 21, 8.4); m.en({ x: p[0], y: p[1], z: p[2], ry: -1.9 }, () => {
          m.bloque(23, 19, 9, CUERO, { r: 3 }).bloque(24, 9, 10.4, CUEROO, { y: 6, r: 2.6 }).bloque(3, 4, 1.2, ORO, { y: 1.6, z: 5.4, r: 0.5 });
          m.en({ x: -5.4, y: 12, rz: 0.12 }, () => m.bloque(4.6, 12, 7.4, AZUL, { r: 0.6 }).bloque(3.2, 11.6, 7.8, '#fff4dc', { y: 0.8, r: 0.3 })); m.en({ x: 1, y: 13.4, rz: -0.08 }, () => m.bloque(5, 12, 7.4, VINO, { r: 0.6 }).bloque(3.6, 11.6, 7.8, '#fff4dc', { y: 0.8, r: 0.3 })); m.en({ x: 7, y: 11.4, rz: -0.3 }, () => m.bloque(3.8, 11, 7, '#4f8a5a', { r: 0.6 }).bloque(2.6, 10.6, 7.4, '#fff4dc', { y: 0.8, r: 0.3 }));
        }); }
      });
      orejas(m, { x: 33.4, y: 78.5, giro: 1.2, cejas: '#8a6a58' });
      libroSombrero(m, AZULO, ORO);
      const p = red(m, [21.6, 26, 24.2], [41, 93.4, -40]);
      m.hueso = MANO_D; libroVuela(m, { x: p[0], y: p[1], z: p[2], rx: 0.5, rz: -0.25, ry: 0.5 }, VINO, 0.6);
    },
    /** La escudera del caracol: una olla de cobre por casco y, en vez de lanza, el cepillo de tallar la concha. */
    escudera(m) {
      const B = { manga: '#a9b6cb', puno: AZULO, largo: 0.9 };
      base(m, { orejas: 'no', pestanas: true, boca: 'diente', cola: false, pantalon: '#7a86a0', bota: '#8a5230', canaMas: 6, calcetin: ORO, brazos: carga('escudera', [
        { ...B, codo: [-26, 33, 9], mano: [-13, 31, 25], dedos: [0.35, -0.1, 0.9], palma: [0.8, 0, -0.3], cierra: 0.95 },
        { ...B, codo: [29, 34, 7], agarra: { p: [32, 39, 18], eje: [0.08, 1, 0] }, dedos: [-1, 0, 0.2], palma: [0, 0, -1] },
      ]) }, () => {
        prenda(m, '#a9b6cb', 14);
        // El jubón acolchado: rombos cosidos, con su orilla.
        const f = (u, v, k = 0) => { const a = u * V, y = mezcla(46.4, 13.6, v), q = tope((24 - y) / 11), p = enRopa(a, max(y, 16), 1.6 + k), r = 1 + 0.13 * q; return [p[0] * r, y, p[2] * r]; };
        m.pon(sabana(48, 8, (u, v) => f(u, v)), AZUL); m.sin(() => m.pon(sabana(34, 2, (u, v) => f(1 - u, mezcla(0.7, 1, v), -1)), AZULO));
        m.sin(() => { for (const g of [-1, 1]) for (let i = 0; i < 12; i++) m.tubo(serie(8, (t) => f((i + g * t * 2.1) / 12, 0.04 + t * 0.9, 0.05)), 0.42, '#5d7fd0', { n: 3, tramos: 12, tapas: false }); });
        m.tubo(serie(48, (t) => f(t, 1)), 1.15, ORO, { n: 5, tramos: 56 });
        cinto(m, 24.6, 4.4, CUERO);
        m.torno([[13, 45], [19.8, 45.6], [21, 48.6], [18.6, 51.4], [12.5, 52.8]], VINO, { sz: 0.97, n: 28 });
        m.en({ x: -12, y: 47, z: 15, ry: -0.6 }, () => { m.esfera(3, VINO, { n: 10 }); for (const [x, L] of [[-2.4, 12], [2.6, 9.6]]) m.tubo([[x * 0.4, -1, 0], [x, -L * 0.6, 1.6], [x * 1.3, -L, 1]], tabla([[0, 1.4], [0.6, 2.8], [1, 1.8]]), VINO, { n: 7, tramos: 8 }); });
      });
      orejas(m, { x: 32.6, y: 77, giro: 1.25, r: 9.4 });
      // La olla, boca abajo, con sus dos asas y el mango hacia atrás.
      enCabeza(m, { y: 86.4, z: -1.2, rx: -0.12, rz: 0.05 }, () => {
        m.torno([[25.4, -3.4], [28.6, -3.6], [29.4, -2.2], [28.4, -0.6], [27.8, 0], [27.8, 9], [26.9, 13.4], [24, 16.6], [19, 18.2], [10, 18.9], [0, 19]], COBRE, { sz: 0.94, n: 36 });
        m.torno([[27.7, 0.6], [28.5, 1.2], [28.5, 2.8], [27.6, 3.4]], COBREO, { sz: 0.94, n: 36 });
        for (const l of [-1, 1]) m.tubo([[27 * l, 7.6, 6.4], [33 * l, 8.6, 5.2], [34 * l, 8.8, 0], [33 * l, 8.6, -5.2], [27 * l, 7.6, -6.4]], 1.5, COBREO, { n: 7, tramos: 16 });
        m.sin(() => { for (const a of [-1, 1]) for (const z of [-6.4, 6.4]) m.esfera(1.5, '#f0b98a', { x: 27.4 * a, y: 7.6, z, n: 7 }); m.tubo(serie(10, (t) => { const a = mezcla(-0.95, -0.35, t); return [sin(a) * 28, 7.4, cos(a) * 28 * 0.94]; }), (t) => 1.1 * sin(PI * t) + 0.1, '#f2c49a', { n: 5, tramos: 14 }); });
      });
      // El cepillo: el palo, la tabla y las cerdas.
      m.hueso = MANO_D;
      m.en({ x: 32, y: 39, z: 18, rz: -0.08 }, () => {
        m.cil(1.6, 1.7, 88, MADERA, { y: 11, n: 9 }).cil(2.2, 2.2, 7, CUERO, { y: -29, n: 9 }).cil(2.3, 2.3, 4, ORO, { y: 48, n: 10 });
        m.en({ y: 62 }, () => { m.bloque(9, 26, 6, '#b9793f', { r: 2.6 }); for (let i = 0; i < 6; i++) for (const x of [-2.6, 0, 2.6]) m.torno([[0, 0], [1.1, 0], [1.75, 7.4], [0, 8]], (px, py) => (py > 5 ? '#fff8ea' : '#e6d3a6'), { x, y: -10 + i * 4, z: 2.6, rx: PI / 2, n: 7 }); });
      });
    },
    /** Quien baja el agua de la cascada. */
    aguadora(m) {
      const AG = '#3fa9b5', AGO = '#2b8391', CO = '#e2705a', B = { manga: CREMA, puno: CREMA, largo: 0.44, grueso: 1.14 };
      base(m, { orejas: 'lado', pestanas: true, cejas: '#b98d74', pantalon: '#e9dcc0', cola: false, brazos: carga('aguadora', [-1, 1].map((l) => ({ ...B, codo: [32 * l, 35.5, 4], agarra: { p: [43.4 * l, 43.4, 0.4], eje: [0, 1, 0] }, dedos: [0.5 * l, 0.1, 0.8], palma: [-l, 0, 0] }))) }, () => {
        prenda(m, CREMA, 15);
        // El pantalón arremangado: anda descalza por el arroyo.
        for (const l of [-1, 1]) { m.hueso = l < 0 ? 5 : 6; m.torno([[7.6, 9], [9.8, 9.4], [10, 12], [8, 12.6]], '#d3bf94', { x: 9.6 * l, n: 16 }); }
        m.hueso = CUERPO;
        // El sayo color de agua, con su orilla de olas.
        const f = (u, v, k = 0) => { const a = u * V, y = mezcla(43.5, 12.4 + 1.3 * sin(a * 9), v), q = tope((24 - y) / 12), p = enRopa(a, max(y, 16), 1.5 + k), r = (1 + 0.16 * q) * (y < 16 ? 1.12 : 1); return [p[0] * r, y, p[2] * r]; };
        m.pon(sabana(64, 8, (u, v) => f(u, v)), AG); m.sin(() => m.pon(sabana(40, 2, (u, v) => f(1 - u, mezcla(0.7, 1, v), -1)), AGO));
        m.tubo(serie(64, (t) => f(t, 1, 0.1)), 1.1, '#e8f7f8', { n: 5, tramos: 90 });
        m.sin(() => m.tubo(serie(64, (t) => { const p = f(t, 0.86, 0.35); return [p[0], p[1] + 0.9 * sin(t * V * 9 + 1.4), p[2]]; }), 0.6, '#bfe8ec', { n: 4, tramos: 90 }));
        for (const l of [-1, 1]) correa(m, [[0.5 * l, 42.6], [0.66 * l, 46.6], [1.4 * l, 50.6], [2.3 * l, 47], [2.62 * l, 42.6]], 2, AG, 0.6);
        cinto(m, 25.4, 4, CO, { mas: 1.9, hebilla: null }); { const p = enRopa(-0.7, 25.4, 2.4); m.en({ x: p[0], y: p[1], z: p[2], ry: -0.7 }, () => { m.esfera(3, CO, { sz: 0.7, n: 10 }); for (const l of [-1, 1]) m.tubo([[0.6 * l, -1, 0], [2.6 * l, -6, 0.8], [3 * l, -12, 0.2]], tabla([[0, 1.2], [0.6, 2.2], [1, 1.4]]), CO, { n: 6, tramos: 7 }); }); }
        // La almohadilla de los hombros, donde descansa el palo.
        m.torno([[13, 46], [19.4, 46.6], [20.2, 49], [18, 51.2], [12, 52.6]], '#f7ecd2', { sz: 0.98, n: 28 });
        balancin(m);
      });
      panoleta(m, CO, '#fff1dc');
      for (const l of [-1, 1]) { m.hueso = l < 0 ? 18 : 19; cubeta(m, 43.4 * l, -0.7, 50); } // cuelgan de sus propios huesos (cuelga.js)
    },
  });
}
const { max } = Math;
