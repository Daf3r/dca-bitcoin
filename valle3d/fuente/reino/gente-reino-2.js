// Los otros seis del reino: quien arma los vitrales, quien labra la piedra, quien cuida las abejas de la lavanda, el heraldo, el juglar y quien vuela el halcón.
import * as T from 'three';
import { ACERO, AZUL, AZULO, costurero, CREMA, CUERO, CUEROO, enPie, HOJA, LILA, LILAO, MADERA, MANO_D, MANO_I, ORO, OROO, PAJA, PAJAO, PIZARRA, VINO, VINOO } from './costura.js';
import { PELOTAS, TROMPETA } from './cuelga.js';
import { LLEVA } from './gente-reino.js';
import { MANGO } from './mazo.js';
import { mezcla, paso, tabla, tope } from './util.js';

const { PI, sin, cos, abs, max } = Math, V = 2 * PI, serie = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));
const carga = (quien, brazos) => { LLEVA[quien] = brazos.map(enPie); return brazos; };
/** Un vidrio con el sol detrás: su color va un poco pasado, y de noche no se apaga. */
const vidrio = (c, k = 1.5) => { const q = new T.Color(c).multiplyScalar(k); return (g) => { const n = g.attributes.position.count, l = new Float32Array(n * 3); for (let i = 0; i < n; i++) { l[i * 3] = q.r; l[i * 3 + 1] = q.g; l[i * 3 + 2] = q.b; } return l; }; };
const VIDRIOS = { azul: vidrio('#3d74d8'), vino: vidrio('#c4354f'), oro: vidrio('#f2b43c'), verde: vidrio('#3f9f78'), lila: vidrio('#9a7be0') }, PLOMO = '#3f4660';

export function visten2(c) {
  const { base, prenda, falda, sombrero, lentes, bigote, correa, sabana, enRopa, anchoTorso, FONDO, CUERPO, CABEZA, VESTIR } = c, SUELTO = 8, { pano, tela, cinto, ala, orejas, enCabeza } = costurero(c);
  /** Un trozo de disco, con grueso, visto por los dos lados. */
  const gajo = (m, a0, a1, r0, r1, z, color, nu = 5) => { for (const [k, da] of [[z, false], [-z, true]]) { const g = sabana(nu, 1, (u, v) => { const a = mezcla(a0, a1, da ? 1 - u : u), r = mezcla(r0, r1, v); return [sin(a) * r, cos(a) * r, k]; }); m.pon(g, typeof color === 'function' ? color(g) : color); } };

  // ── La vidriera ──
  /** El rosetón: ocho pétalos de colores, sus gotas y el ojo del centro, todo en su red de plomo. */
  function roseton(m, R) {
    const C = ['azul', 'vino', 'oro', 'verde'];
    m.sin(() => {
      for (let i = 0; i < 8; i++) { const a = (i / 8) * V; gajo(m, a - PI / 8, a + PI / 8, R * 0.36, R * 0.92, 0.5, VIDRIOS[C[i % 4]], 6); gajo(m, a, a + PI / 4, R * 0.12, R * 0.36, 0.5, VIDRIOS[i % 2 ? 'lila' : 'oro'], 3); }
      gajo(m, 0, V, 0, R * 0.13, 0.7, VIDRIOS.vino, 16);
    });
    m.tubo(serie(47, (t) => [sin(t * V * 47 / 48) * R, cos(t * V * 47 / 48) * R, 0]), 2.5, PIZARRA, { n: 8, tramos: 60, cerrado: true });
    m.sin(() => {
      for (const [r, g] of [[0.36, 1.1], [0.13, 1]]) m.tubo(serie(31, (t) => [sin(t * V * 31 / 32) * R * r, cos(t * V * 31 / 32) * R * r, 0]), g, PLOMO, { n: 5, tramos: 40, cerrado: true });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * V, p = (b, r) => [sin(b) * R * r, cos(b) * R * r, 0];
        m.tubo([p(a + PI / 8, 0.36), p(a + PI / 8, 0.97)], 1, PLOMO, { n: 5, tramos: 2, tapas: false }).tubo([p(a, 0.13), p(a, 0.36)], 0.8, PLOMO, { n: 5, tramos: 2, tapas: false });
        // El arco de cada pétalo.
        m.tubo(serie(10, (t) => { const b = mezcla(-PI / 8, PI / 8, t); return p(a + b, 0.9 - 0.2 * (abs(b) / (PI / 8)) ** 2); }), 0.85, PLOMO, { n: 5, tramos: 12, tapas: false });
      }
    });
  }
  /** La boina: caída a un lado, con su rabito. */
  const boina = (m, color, orilla) => enCabeza(m, { x: 2, y: 91, z: -3, rx: -0.12, rz: -0.17 }, () => {
    m.torno([[20, -3], [23.6, -2.6], [24.6, 0], [30.6, 3.4], [32, 6.6], [29.6, 10.4], [21, 14], [9, 15.6], [0, 15.8]], color, { sz: 0.95, n: 52 }).torno([[22, -3.6], [24.6, -3.2], [25, -0.6], [23, 0]], orilla, { sz: 0.95, n: 32 }).tubo([[0, 15, 0], [0.6, 18, 0], [2, 20, 0.4]], 1.3, orilla, { n: 7, tramos: 6 });
  });

  // ── El cantero ──
  /** Un sillar recién labrado: los cantos lisos y el centro picado a cincel. */
  const sillar = (m, w, h, d) => {
    m.bloque(w, h, d, '#cdbd9d', { r: 1.5 });
    m.sin(() => {
      for (const [ry, a, l] of [[0, w, d], [PI, w, d], [PI / 2, d, w], [-PI / 2, d, w]]) m.en({ ry }, () => {
        m.bloque(a - 5, h - 5, 0.6, '#dccfb2', { z: l / 2 + 0.05, r: 0.2 });
        for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const x = mezcla(-a / 2 + 5, a / 2 - 5, (i + (j % 2) * 0.4) / 4.4), y = mezcla(-h / 2 + 5, h / 2 - 5, j / 2); m.tubo([[x - 1, y - 1.1, l / 2 + 0.4], [x + 1, y + 1.1, l / 2 + 0.4]], 0.42, '#b09e7c', { n: 4, tramos: 1 }); }
      });
    });
  };

  // ── La colmenera ──
  /** Una colmena de paja: rollos cosidos, su puertita y el asa de arriba. */
  const colmena = (m) => {
    const N = 7, R = tabla([[0, 13.6], [0.3, 14.4], [0.6, 12.8], [0.85, 8.4], [1, 3]]), l = [[0, 0], [12, 0]];
    for (let i = 0; i < N; i++) for (const [k, q] of [[0.1, -0.7], [0.5, 1.2], [0.9, -0.5]]) l.push([R((i + k) / N) + q, 1 + ((i + k) / N) * 23]);
    l.push([0, 25]);
    m.torno(l, PAJA, { n: 26 }).tubo([[-3, 23, 0], [-2.4, 28, 0], [2.4, 28, 0], [3, 23, 0]], 1.2, PAJAO, { n: 6, tramos: 12 });
    m.sin(() => {
      for (let i = 0; i < N; i++) for (let k = 0; k < 14; k++) { const a = ((k + (i % 2) * 0.5) / 14) * V, y = 1 + ((i + 0.5) / N) * 23, r = R((i + 0.5) / N) + 1.15; m.tubo([[sin(a - 0.05) * r, y - 1.1, cos(a - 0.05) * r], [sin(a + 0.05) * r, y + 1.1, cos(a + 0.05) * r]], 0.34, PAJAO, { n: 3, tramos: 1, tapas: false }); }
      m.esfera(1, '#4a2f1c', { y: 5.6, z: 14.6, sx: 3.2, sy: 3.6, sz: 1.4, n: 12 });
    });
  };
  /** Una abeja gordita, con sus rayas y sus alas. */
  const abeja = (m) => { m.esfera(2.5, '#f2b632', { sz: 1.35, n: 10 }); m.sin(() => { for (const z of [-1.4, 0.7]) m.torno([[2.4, -0.45], [2.62, 0], [2.4, 0.45]], '#3a2a22', { z, rx: PI / 2, n: 10, s: z < 0 ? 0.93 : 1 }); for (const l of [-1, 1]) m.esfera(1, '#ffffff', { x: 1.9 * l, y: 2.6, z: -0.6, sx: 2.2, sy: 0.4, sz: 1.5, rz: 0.55 * l, n: 7 }).esfera(0.5, '#24110f', { x: 0.9 * l, y: 0.6, z: 3, n: 5 }); }); };
  /** Una espiga de lavanda. */
  const lavanda = (m, donde, L = 15) => m.en(donde, () => { m.tubo([[0, 0, 0], [0.4, L * 0.5, 0], [0, L, 0]], 0.5, '#6f9a5c', { n: 4, tramos: 4 }); for (let i = 0; i < 5; i++) m.esfera(1.9 - i * 0.22, i % 2 ? LILAO : LILA, { y: L * 0.55 + i * L * 0.12, x: i % 2 ? 0.5 : -0.4, sy: 0.9, n: 7 }); });

  // ── El juglar ──
  /** Un cascabel, con su ranura. */
  const cascabel = (m, x, y, z, r = 3) => { m.esfera(r, ORO, { x, y, z, n: 12 }); m.sin(() => m.torno([[r * 0.98, -0.3], [r * 1.05, 0], [r * 0.98, 0.3]], OROO, { x, y, z, n: 12 }).esfera(r * 0.3, '#4a2f1c', { x, y: y - r * 0.5, z: z + r * 0.8, n: 6 })); };

  Object.assign(VESTIR, {
    /** Quien arma los vitrales del castillo: carga el rosetón a la espalda y prueba cada vidrio contra el sol. */
    vidriera(m) {
      const B = { manga: CREMA, puno: CREMA, largo: 0.44, grueso: 1.06 };
      base(m, { orejas: 'lado', pestanas: true, cejas: '#9a7460', boca: 'abierta', cola: false, pantalon: '#5b74b0', bota: CUEROO, brazos: carga('vidriera', [
        { ...B, codo: [-31, 33, 7], mano: [-37, 33, 20], dedos: [-0.25, 0.86, 0.4], palma: [0.86, 0.2, 0.2], cierra: 0.55 },
        { ...B, codo: [28, 32, 6], mano: [23, 28, 19], dedos: [-0.72, 0.05, 0.6], palma: [-0.4, 0, -0.9] },
      ]) }, () => {
        prenda(m, CREMA, 14);
        // El mandil de cuero, con sus bolsillos: la regla, el lápiz y las pinzas de corte.
        pano(m, -0.5, 0.5, () => 44.4, () => 32, 1.2, CUERO, 14, 4); pano(m, -1.25, 1.25, (a) => 32.4 - 4 * tope((abs(a) - 0.5) / 0.75), (a) => 11.4 + 2.4 * abs(a), 1.5, CUERO, 26, 6);
        m.sin(() => m.tubo(serie(26, (t) => { const a = mezcla(-1.25, 1.25, t), p = enRopa(a, 12.2 + 2.4 * abs(a), 1.8); return p; }), 0.5, '#b98a5a', { n: 4, tramos: 34 }));
        for (const [a, w] of [[-0.52, 12], [0.55, 12]]) { const p = enRopa(a, 20.4, 2.5); m.en({ x: p[0], y: p[1], z: p[2], ry: a, rx: -0.06 }, () => {
          m.bloque(w, 10, 2.2, CUEROO, { r: 0.9 });
          if (a < 0) m.bloque(2.2, 17, 0.9, '#efcf86', { x: -3, y: 6, rz: 0.1, r: 0.3 }).cil(0.9, 0.9, 15, VINO, { x: 0.4, y: 5.6, rz: -0.05, n: 6 }).cil(0.05, 0.9, 2.6, '#f3dcae', { x: 0.8, y: 14.2, rz: -0.05, n: 6 }); else for (const l of [-1, 1]) m.tubo([[1.4 * l, 2, 0], [2.4 * l, 8, 0], [0.6 * l, 12.6, 0], [0.5 * l, 15.6, 0]], 0.95, l < 0 ? ACERO : '#8b96aa', { n: 6, tramos: 9 });
        }); }
        for (const l of [-1, 1]) correa(m, [[0.42 * l, 44], [0.7 * l, 48], [1.5 * l, 50.6], [2.3 * l, 47], [2.6 * l, 34], [2.62 * l, 22]], 1.9, CUEROO, 1.2);
        cinto(m, 27.4, 3.6, CUEROO, { mas: 1.9 });
        // El armazón de la espalda: dos palos, dos travesaños y el estante donde descansa el rosetón.
        for (const x of [-11, 11]) m.cil(1.6, 1.6, 46, MADERA, { x, y: 35, z: -27, n: 8 });
        for (const y of [27, 48]) m.bloque(28, 3, 2.4, '#a8703c', { y, z: -26.6, r: 0.8 });
        m.bloque(36, 3, 15, '#a8703c', { x: 6, y: 15.4, z: -33, r: 1 }).bloque(36, 5, 2.4, MADERA, { x: 6, y: 17.6, z: -39.8, r: 0.8 });
        m.en({ x: 5, y: 60, z: -36, rx: -0.05 }, () => roseton(m, 42.5));
        for (const x of [-11, 11]) m.sin(() => m.torno([[1.6, -1.6], [2.3, 0], [1.6, 1.6]], '#e0c48c', { x, y: 50, z: -28, n: 9 }));
      });
      boina(m, VINO, VINOO);
      // El vidrio que prueba: un rombo azul, en su marco.
      m.hueso = MANO_I; m.en({ x: -39.6, y: 50.4, z: 24.6, ry: 0.2, rz: 0.06 }, () => { const l = 10.4, q = [[0, l], [l, 0], [0, -l], [-l, 0]]; m.sin(() => { for (const k of [0.5, -0.5]) { const g = sabana(1, 1, (u, v) => { const w = k > 0 ? u : 1 - u; return [(w - 0.5 + v - 0.5) * l, (v - 0.5 - (w - 0.5)) * l, k]; }); m.pon(g, VIDRIOS.azul(g)); } }); q.forEach((a, i) => { const b = q[(i + 1) % 4]; m.tubo([[...a, 0], [...b, 0]], 1.15, PLOMO, { n: 6, tramos: 2 }); }); });
    },
    /** Quien labra los sillares de la muralla: ancho como un portón, con su gorro de papel. */
    cantero(m) {
      const B = { manga: '#8ea3bf', largo: 0.46, grueso: 1.16 }, CAMISA = '#8ea3bf', BARBA = '#d6cfdc';
      base(m, { orejas: 'no', bigote: true, cola: false, pantalon: '#75684f', bota: '#5a4030', brazos: carga('cantero', [
        { ...B, codo: [-33, 31, 4], mano: [-46, 42.5, 6], dedos: [-0.3, 0.05, 0.95], palma: [0, 1, 0], cierra: 0.12 },
        { ...B, codo: [32, 34, 3], agarra: { p: [MANGO.x, MANGO.y, MANGO.z], eje: [0.24, 1, 0.16] }, dedos: [-0.1, -0.2, 1], palma: [-1, 0, 0] },
      ]) }, () => {
        prenda(m, CAMISA, 14);
        // La panza, y encima el mandil de cuero largo, atado atrás.
        m.torno([[18, 13], [24.4, 13.6], [27.4, 17], [28.6, 23], [27.4, 30], [24, 37], [20.4, 43], [17, 47.6], [12, 51]], CAMISA, { sz: 0.93, n: 34 });
        const R = tabla([[8, 27.6], [13, 28], [17, 28.8], [23, 29.8], [30, 28.6], [37, 25.2], [43, 21.6]]), en = (a, y, k = 0) => [sin(a) * (R(y) + k), y, cos(a) * (R(y) + k) * 0.93], f = (u, v, k = 0) => { const y = mezcla(42.6, 8.6, v), A = mezcla(0.6, 1.36, paso(41, 28, y)), a = mezcla(-A, A, u); return en(a, y, k); };
        tela(m, f, CUERO, CUEROO, { nu: 26, nv: 8, filo: CUEROO, r: 0.75 });
        m.torno([[28.6, 25.2], [30.8, 25.8], [30.8, 29], [28.4, 29.6]], CUEROO, { sz: 0.93, n: 34 }); { const p = en(0, 27.4, 2); m.bloque(6, 5.6, 1.4, ORO, { x: 0, y: 27.4, z: p[2], r: 0.7 }); }
        // Los tirantes: suben por el hombro, se cruzan en la espalda y bajan hasta el cinto.
        const hombro = tabla([[24, 30.4], [30, 29.2], [37, 25.4], [43, 21.4], [47.6, 18], [50.6, 14.2]]);
        for (const l of [-1, 1]) m.tubo(new T.CatmullRomCurve3([[0.52, 41.6], [0.7, 45.6], [1.45, 49.6], [2.2, 47.6], [2.62, 43], [3.05, 36], [3.5, 27.6]].map(([a, y]) => new T.Vector3(a * l, y * 0.05, 0)), false, 'centripetal').getPoints(36).map((q) => { const y = q.y / 0.05, r = hombro(y) + 0.5; return [sin(q.x) * r, y, cos(q.x) * r * 0.93]; }), 1.7, CUEROO, { n: 7, tramos: 60 });
        // Los cinceles, en la bolsa del mandil.
        { const p = en(0.5, 19, 0.9); m.en({ x: p[0], y: p[1], z: p[2], ry: 0.5, rx: 0.05 }, () => { m.bloque(15, 9, 2.6, CUEROO, { r: 1 }); for (const [x, c2] of [[-4.4, ACERO], [0, '#8b96aa'], [4.2, ACERO]]) m.cil(1.05, 1.05, 14, c2, { x, y: 5, n: 7 }).cil(1.5, 1.7, 2.2, '#6d7789', { x, y: 12.4, n: 7 }); }); }
      });
      orejas(m, { x: 31.6, y: 77.4, giro: 1.2, r: 8.8, cejas: false });
      // Las cejas, la barba cuadrada, en mechones, y el bigote.
      m.hueso = CABEZA;
      for (const l of [-1, 1]) m.tubo([[5.6 * l, 82.4, 25.4], [11 * l, 85, 24], [17.4 * l, 82, 20.6]], (t) => 1.1 + 1.5 * sin(PI * t), BARBA, { n: 7, tramos: 9 });
      const fb = (u, v, k = 0) => { const a = mezcla(-1.32, 1.32, u), q = abs(a) / 1.32, y = mezcla(mezcla(60.5, 72, q ** 2), mezcla(35.5, 47, q ** 3), v), r = mezcla(31.4, mezcla(33, 26, q), sin(PI * tope(v * 0.75))) - 5.5 * v ** 3 + 0.9 * abs(sin(u * PI * 7)) * paso(0, 0.4, v) + k; return [sin(a) * r * 0.92, y, cos(a) * r * 0.98 - 1]; };
      m.pon(sabana(56, 9, (u, v) => fb(u, v)), BARBA); m.sin(() => m.pon(sabana(26, 5, (u, v) => fb(1 - u, v, -4)), '#b9b0c2'));
      m.tubo(serie(44, (t) => fb(t, 1, -2)), 2.2, BARBA, { n: 7, tramos: 56 });
      bigote(m, '#e6e0ea', 1.04);
      // El gorro de papel, doblado como los de siempre: una caja con su vuelta.
      enCabeza(m, { y: 87.6, z: -2.6, rx: -0.1 }, () => {
        m.bloque(43, 21, 38, '#f4ecd8', { y: 8.6, r: 1.4 }).bloque(46.6, 7.4, 41.4, '#fffaf0', { y: 0.4, r: 1.2 });
        m.sin(() => { for (const [ry, a, l] of [[0, 43, 38], [PI, 43, 38], [PI / 2, 38, 43], [-PI / 2, 38, 43]]) m.en({ ry }, () => { for (const s of [-1, 1]) m.tubo([[(a / 2 - 1) * s, 4.4, l / 2 + 0.1], [0, 17.8, l / 2 + 0.1]], 0.42, '#cfc1a0', { n: 4, tramos: 1 }); for (let i = 0; i < 3; i++) m.tubo([[-a / 2 + 4, -0.8 + i * 1.5, (l + 3.4) / 2 + 0.1], [a / 2 - 4 - i * 6, -0.8 + i * 1.5, (l + 3.4) / 2 + 0.1]], 0.24, '#d9cfb8', { n: 3, tramos: 1 }); }); });
      });
      // El sillar, en la palma y contra el hombro; en la otra, el mazo.
      m.hueso = MANO_I; m.en({ x: -49, y: 58.6, z: 9, ry: 0.1, rz: 0.03 }, () => sillar(m, 25, 19, 22));
      m.hueso = MANO_D; m.en(MANGO, () => m.en({ rz: PI }, () => { m.cil(1.7, 1.9, 34, MADERA, { y: -2, n: 9 }).torno([[0, -9], [7.6, -8.6], [8.6, -7.4], [7.2, 6.6], [6.2, 7.6], [0, 8]], '#b9793f', { y: -14, n: 18 }).torno([[7.9, -1.4], [8.7, -0.6], [8.6, 1.2], [7.6, 2]], '#7a4b2a', { y: -14, n: 18 }); }));
    },
    /** Quien cuida las abejas de la lavanda: de mucha edad y muy poca altura, casi toda sombrero. */
    colmenera(m) {
      const VELO = '#e2d7f3', B = { manga: CREMA, puno: LILA, largo: 0.84 };
      base(m, { orejas: 'no', pestanas: true, cola: false, bota: '#7a5a6a', brazos: carga('colmenera', [-1, 1].map((l) => ({ ...B, codo: [27 * l, 28, 9], mano: [15.4 * l, 21.4, 31], dedos: [-0.5 * l, 0.15, 0.86], palma: [-0.75 * l, 0.62, 0], cierra: 0.3 }))) }, () => {
        prenda(m, CREMA, 24);
        falda(m, LILA, { r: 31, capas: [[8.4, 2.4, CREMA], [13, 1.2, LILAO]] });
        // El delantal, con sus espigas bordadas, y la toquilla cruzada.
        const en = tabla([[7, 31], [14, 29], [22.4, 26.4], [33, 22.8]]), f = (u, v, k = 0) => { const y = mezcla(33, 9.6, v), a = mezcla(-0.95, 0.95, u), r = en(y) + 1.6 + k; return [sin(a) * r, y, cos(a) * r * 0.92]; };
        tela(m, f, '#fff6e2', CREMA, { nu: 22, nv: 5, filo: LILAO, r: 0.6 });
        m.sin(() => { for (const u of [0.18, 0.5, 0.82]) { m.tubo(serie(4, (t) => f(u, 0.95 - 0.5 * t, 0.3)), 0.42, '#6f9a5c', { n: 4, tramos: 5 }); for (let i = 0; i < 4; i++) { const p = f(u, 0.62 - i * 0.09, 0.5); m.esfera(1.25 - i * 0.12, i % 2 ? LILAO : LILA, { x: p[0], y: p[1], z: p[2], n: 6 }); } } });
        for (const l of [-1, 1]) pano(m, l < 0 ? -2.9 : 0.05, l < 0 ? -0.05 : 2.9, (a) => 49.4 - 3.4 * paso(1.4, 0, abs(a)), (a) => 33 + 9 * paso(0.2, 1.8, abs(a)), l > 0 ? 2.6 : 2, l > 0 ? '#c9b3ea' : '#bda5e2', 26, 6);
      });
      m.hueso = CABEZA;
      for (const l of [-1, 1]) m.sin(() => m.tubo([[6 * l, 83.6, 24.6], [11 * l, 85.8, 23.4], [16.4 * l, 83.4, 21]], (t) => 0.9 + 1.1 * sin(PI * t), '#d3ccd9', { n: 6, tramos: 9 }));
      lentes(m, ORO, 6.6);
      for (const l of [-1, 1]) m.orejas[l < 0 ? 0 : 1] = [24 * l, 88, 0];
      // El sombrero de paja y el velo: recogido por delante, y cae por los lados y la espalda.
      sombrero(m, { ala: PAJA, copa: '#f0d490', cinta: LILAO, de: 'paja', r1: 47, alto: 17, alza: (a, v) => -v * v * 4.4 + sin(a * 3 + 0.6) * 0.7 * v });
      m.en({ y: 85.8, z: -1, rx: -0.07 }, () => {
        const A = 0.98, f2 = (u, v, k = 0) => { const a = mezcla(A, V - A, u), o = sin(a * 21), r = mezcla(44, 37.5, paso(0, 0.5, v)) + 2.2 * v * v + (0.5 + 1.1 * v) * o + k; return [sin(a) * r, mezcla(-3.6, -39 + 3 * cos(a), v), cos(a) * r * 0.94]; };
        m.sin(() => m.pon(sabana(110, 7, (u, v) => f2(1 - u, v)), VELO).pon(sabana(110, 7, (u, v) => f2(u, v, -1)), '#cdbfe6'));
        m.tubo(serie(110, (t) => f2(t, 1, -0.5)), 0.8, LILAO, { n: 5, tramos: 120 }); for (const u of [0, 1]) m.tubo(serie(8, (t) => f2(u, t, -0.5)), 0.9, LILAO, { n: 5, tramos: 12 });
        // Lo recogido, en un rollo sobre el ala.
        m.tubo(serie(12, (t) => { const a = mezcla(-A, A, t), r = 41; return [sin(a) * r, 0.4 - 0.4 * cos(a * 6), cos(a) * r * 0.94]; }), (t) => 2.6 + 0.5 * sin(t * 40), VELO, { n: 8, tramos: 34 });
        for (const l of [-1, 1]) m.esfera(3, LILAO, { x: sin(A) * 41 * l, y: 1, z: cos(A) * 41 * 0.94, sz: 0.7, n: 10 });
      });
      m.en({ x: 21, y: 92, z: 13, ry: 0.9 }, () => { lavanda(m, { rz: -0.35, rx: 0.2 }, 17); lavanda(m, { rz: -0.75, x: 1 }, 14); lavanda(m, { rz: 0.05, x: -1, rx: 0.1 }, 15); m.esfera(2.4, CREMA, { n: 8 }); });
      m.hueso = CUERPO; m.en({ y: 20, z: 37.4 }, () => colmena(m));
      // Tres abejas, cada una en su hueso (cuelga.js las pasea).
      for (const [h, x, y, z] of [[18, -22, 52, 40], [19, 22, 40, 44], [SUELTO, 6, 56, 47]]) { m.hueso = h; m.en({ x, y, z }, () => abeja(m)); }
    },
    /** El heraldo: lo más chico del reino, con una trompeta más alta que su dueño. */
    heraldo(m) {
      const B = { rayas: [VINO, CREMA], vueltas: 3, manga: CREMA, puno: ORO, largo: 0.88 };
      base(m, { orejas: 'lado', boca: 'abierta', cejas: '#c79a74', pantalon: AZULO, bota: CUERO, calcetin: ORO, canaMas: 4, cola: false, brazos: carga('heraldo', [
        { ...B, codo: [-30, 32, -1], mano: [-21, 25, 11], dedos: [0.86, -0.1, 0.5], palma: [0.3, -0.3, -0.9], cierra: 0.5 },
        { ...B, codo: [31, 32, 3], agarra: { p: [36, 37, 12], eje: [0.05, 1, -0.17] }, dedos: [-1, 0, 0.1], palma: [0, 0, -1] },
      ]) }, () => {
        prenda(m, CREMA, 14);
        // El tabardo, mitad vino y mitad azul, delante y detrás. Sin emblema.
        for (const l of [-1, 1]) for (const [c0, dd] of [[l < 0 ? VINO : AZUL, 0], [l < 0 ? AZUL : VINO, PI]]) {
          const f = (u, v, k = 0) => { const y = mezcla(48.2, 13.25 - 2.4 * abs(sin(u * PI * 2)), v), A = mezcla(0.86, 1.16, v), a = dd + mezcla(0, A * l, u), q = tope((24 - y) / 12), p = enRopa(a, max(y, 16), 1.9 + k), r = 1 + 0.17 * q; return [p[0] * r, y, p[2] * r]; };
          tela(m, l > 0 ? f : (u, v, k) => f(1 - u, v, k), c0, CREMA, { nu: 14, nv: 7, filo: ORO, r: 0.75 });
        }
        cinto(m, 26.4, 3.4, CUERO, { mas: 2.6 });
        m.torno([[12, 46], [18.6, 46.6], [20, 48.4], [18, 50.6], [12, 52.4]], CREMA, { sz: 0.96, n: 28 });
        m.sin(() => { for (let i = 0; i < 22; i++) { const a = (i / 22) * V; m.tubo([[sin(a) * 18.8, 46.8, cos(a) * 18], [sin(a) * 20.3, 48.4, cos(a) * 19.4], [sin(a) * 18.2, 50.4, cos(a) * 17.4]], 0.4, '#d5c49c', { n: 3, tramos: 4, tapas: false }); } });
      });
      // El birrete, ladeado, con su pluma.
      enCabeza(m, { x: -3, y: 92.6, z: -1, rx: -0.1, rz: 0.15 }, () => {
        m.torno([[17, -3], [21.4, -2.6], [22.4, 0], [21.6, 2.4], [25, 6.4], [24.6, 9.8], [19, 12.6], [8, 13.8], [0, 14]], VINO, { sz: 0.95, n: 32 }).torno([[21, -2.4], [23.2, -1.8], [23.4, 1.6], [21.4, 2.4]], ORO, { sz: 0.95, n: 32 });
        const eje = new T.CatmullRomCurve3([[-20, 0, 8], [-25, 13, 3], [-23, 27, -8], [-13, 35, -20], [-5, 33, -29]].map((p) => new T.Vector3(...p)));
        const pl = (u, v) => { const p = eje.getPoint(u), t = eje.getTangent(u), n = new T.Vector3(0.5, 0.1, 1).cross(t).normalize(), w = 6.4 * sin(PI * tope(0.1 + 0.88 * u)) ** 0.7 * (1 + 0.1 * sin(u * 40)); return p.addScaledVector(n, (v - 0.5) * 2 * w).toArray(); };
        m.pon(sabana(26, 2, pl), '#fffaf0').pon(sabana(26, 2, (u, v) => pl(u, 1 - v)), '#efe3cc'); m.sin(() => m.tubo(serie(12, (t) => pl(t, 0.5)), 0.7, '#d9c7a0', { n: 5, tramos: 20 })); m.esfera(2.8, ORO, { x: -20.6, y: 0.4, z: 9, n: 10 });
      });
      // La trompeta, y el banderín: liso, en su propio hueso, para que caiga siempre a plomo.
      m.en(TROMPETA, () => {
      m.hueso = MANO_D;
      m.torno([[0, 2.4], [2.6, 2.4], [2.9, 3.2], [1.5, 5.4], [1.5, 60], [1.9, 80], [2.8, 92], [4.8, 100], [8.4, 106], [12.6, 109.4], [13.2, 110.6], [11.4, 109.6], [5, 102], [0, 96]], ORO, {  n: 22 });
      for (const y of [20, 44, 78]) m.torno([[1.5, -1.6], [2.9, -0.7], [2.9, 0.7], [1.5, 1.6]], OROO, { y, n: 14 });
      m.hueso = 18;
      const fl = (u, v) => { const w = u * 27, corte = 5.4 * u * (1 - abs(v * 2 - 1)); return [1.6 + w - corte, mezcla(74, 46, v), 1.5 * sin(u * 5) * u]; };
      m.pon(sabana(9, 8, (u, v) => fl(1 - u, v)), VINO).pon(sabana(9, 8, fl), VINO);
      m.tubo([...serie(5, (t) => fl(t, 0)), ...serie(6, (t) => fl(1, t)).slice(1, -1), ...serie(5, (t) => fl(1 - t, 1))], 0.75, ORO, { n: 5, tramos: 44 });
      m.sin(() => m.tubo(serie(8, (t) => { const p = fl(0.42, 0.08 + 0.84 * t); return [p[0], p[1], p[2]]; }), 1.1, ORO, { n: 5, tramos: 10 }));
      for (const y of [72, 60, 48]) m.torno([[1.6, -0.6], [2.7, 0], [1.6, 0.6]], CUERO, { y, n: 10 });
      });
    },
    /** El juglar: un gorro de dos puntas y tres pelotas que casi nunca se caen. */
    juglar(m) {
      const VE = HOJA, OR = '#e9b04a', B = { largo: 0.9, puno: CREMA };
      base(m, { orejas: 'no', boca: 'abierta', cola: false, pantalon: '#e9b04a', bota: VINO, brazos: carga('juglar', [-1, 1].map((l) => ({ ...B, manga: l < 0 ? OR : VE, codo: [27 * l, 27, 6], mano: [19 * l, 32, 24], dedos: [0.05 * l, 0.08, 1], palma: [-0.1 * l, 1, 0], cierra: 0.25 }))) }, () => {
        prenda(m, OR, 14);
        // Una pata de cada color, y la punta de los zapatos, enroscada con su cascabel.
        m.hueso = 6; m.torno([[8.4, 4.4], [10.2, 5], [10.4, 12], [11, 17], [9, 18]], VE, { x: 9.6, n: 18 });
        for (const l of [-1, 1]) { m.hueso = l < 0 ? 13 : 14; m.tubo([[9.6 * l, 3.6, 12], [10.4 * l, 3.8, 19], [11 * l, 7.6, 23.4], [11 * l, 11, 20.8]], (t) => 3.4 - 2 * t, VINO, { n: 8, tramos: 12 }); cascabel(m, 11 * l, 12, 19.4, 2); }
        // El jubón, mitad y mitad, con su orilla de picos.
        m.hueso = CUERPO;
        for (const l of [-1, 1]) {
          const f = (u, v, k = 0) => { const a = l > 0 ? u * PI : -(1 - u) * PI, pico = abs(((a / V * 10 + 20) % 1) * 2 - 1), y = mezcla(48, 15.4 - 5 * pico, v), q = tope((24 - y) / 13), p = enRopa(a, max(y, 16), 1.7 + k), r = 1 + 0.16 * q; return [p[0] * r, y, p[2] * r]; };
          tela(m, f, l < 0 ? OR : VE, CREMA, { nu: 40, nv: 7, filo: CREMA, r: 0.7, lados: false });
          m.sin(() => { for (const [a, y] of [[0.55, 38], [0.5, 30], [1.15, 34], [2.6, 36], [2, 31]]) { const p = enRopa(a * l, y, 2.2); m.en({ x: p[0], y, z: p[2], ry: a * l }, () => { const g = sabana(1, 1, (u, v) => [(u - 0.5 + v - 0.5) * 3.6, (v - u) * 5, 0]); m.pon(g, l < 0 ? VE : OR); }); } });
        }
        cinto(m, 24.8, 3.2, VINO, { mas: 2.1 });
        // El cuello de picos, con un cascabel en cada punta.
        const fc = (u, v, k = 0) => { const a = u * V, pico = abs(((u * 8) % 1) * 2 - 1), L = 1 - pico, r = mezcla(12.6, 20 + 6 * L, v) + k; return [sin(a) * r, 51.4 - v * (4 + 6.6 * L) + 1.4 * sin(PI * v), cos(a) * r * 0.95]; };
        tela(m, fc, VINO, VINOO, { nu: 64, nv: 4, filo: ORO, r: 0.6, lados: false });
        for (let i = 0; i < 8; i++) { const p = fc((i + 0.5) / 8, 1, 0.6); cascabel(m, p[0], p[1] - 1.6, p[2], 1.9); }
      });
      // El gorro: ceñido, mitad y mitad, con dos puntas que caen a los lados.
      m.hueso = CABEZA;
      for (const l of [-1, 1]) {
        const f = (u, v, k = 0) => { const a = l > 0 ? u * PI : -(1 - u) * PI, e = mezcla(mezcla(0.05, 0.66, 0.5 + 0.5 * cos(a)), PI / 2, v), r = 2 + k; return [sin(a) * cos(e) * (30 + r), 71 + sin(e) * (26.5 + r), cos(a) * cos(e) * (27 + r)]; };
        m.pon(sabana(26, 9, (u, v) => f(1 - u, v)), l < 0 ? VE : OR);
        m.tubo(serie(24, (t) => f(t, 0, -0.2)), 1.7, VINO, { n: 7, tramos: 32 });
        m.tubo([[9 * l, 92, -2], [24 * l, 103, -2], [41 * l, 104, -1], [50 * l, 94, 0], [51 * l, 84, 1]], tabla([[0, 13], [0.3, 11], [0.6, 7.6], [0.85, 4], [1, 2.4]]), l < 0 ? VE : OR, { n: 14, tramos: 22 });
        cascabel(m, 51 * l, 80.4, 1.2, 4);
      }
      orejas(m, { x: 32.6, y: 71.6, giro: 1.42, r: 8.4, cejas: '#a9826c' });
      m.hueso = CABEZA; m.sin(() => m.tubo(serie(14, (t) => { const e = mezcla(0.7, PI - 0.2, t); return [0, 71 + sin(e) * 28.7, cos(e) * 29.2]; }), 0.9, CREMA, { n: 5, tramos: 20 }));
      // Las pelotas, cada una en su hueso (cuelga.js las lanza).
      for (const [h, i] of [[18, 0], [19, 1], [SUELTO, 2]]) { m.hueso = h; m.en({ x: PELOTAS[i][0], y: PELOTAS[i][1], z: PELOTAS[i][2] }, () => { m.esfera(5.2, [VINO, AZUL, CREMA][i], { n: 16 }); m.sin(() => { for (const rx of [0, PI / 2]) m.torno([[5.15, -0.7], [5.36, 0], [5.15, 0.7]], i === 2 ? VINO : ORO, { rx, n: 20 }); }); }); }
    },
    /** Quien vuela el halcón de las torres: el brazo en alto, siempre listo para recibirlo. */
    halconera(m) {
      const TE = '#b4623c', TEO = '#8e4729', B = { manga: CREMA, largo: 0.86 };
      base(m, { orejas: 'no', cola: false, pantalon: '#6d5340', bota: CUEROO, canaMas: 8, brazos: carga('halconera', [
        { ...B, puno: CUERO, guante: '#9a6238', grueso: 1.14, largo: 0.7, codo: [-34, 36, 3], mano: [-47, 48, 13], dedos: [-0.35, 0.2, 0.9], palma: [0.75, -0.6, 0.2], cierra: 0.85 },
        { ...B, puno: TE, codo: [29, 32, 5], agarra: { p: [31, 26, 16], eje: [0, 1, 0.2] }, dedos: [-0.4, -0.2, 0.9], palma: [-1, 0, -0.3] },
      ]) }, () => {
        prenda(m, CREMA, 14);
        // La sobrevesta, abierta a los lados y más larga atrás, con sus cordones.
        const f = (u, v, k = 0) => { const a = u * V, y = mezcla(47.4, 11.4 - 4 * paso(1.9, PI, PI - abs(a - PI)) + 1.2 * cos(a * 6), v), q = tope((25 - y) / 14), p = enRopa(a, max(y, 16), 1.6 + k), r = (1 + 0.2 * q) * (y < 16 ? 1.03 : 1); return [p[0] * r, y, p[2] * r]; };
        tela(m, f, TE, TEO, { nu: 60, nv: 8, filo: '#e8c98c', r: 0.75, lados: false });
        pano(m, -0.2, 0.2, () => 46.8, (a) => 32 + 26 * abs(a), 2, CREMA, 8, 5);
        m.sin(() => { for (let i = 0; i < 3; i++) { const y = 36.4 + i * 3.8; m.tubo([enRopa(-0.2, y, 2.6), enRopa(0, y + 1.4, 2.7), enRopa(0.2, y + 2.8, 2.6)], 0.5, CUEROO, { n: 4, tramos: 4 }).tubo([enRopa(0.2, y, 2.6), enRopa(0, y + 1.4, 2.8), enRopa(-0.2, y + 2.8, 2.6)], 0.5, CUEROO, { n: 4, tramos: 4 }); } });
        cinto(m, 28, 4.2, CUEROO, { mas: 2.3 });
        { const p = enRopa(-0.85, 21, 4); m.en({ x: p[0], y: p[1], z: p[2], ry: -0.85 }, () => m.bloque(11, 10, 5, CUERO, { r: 2 }).bloque(11.8, 4.6, 5.8, CUEROO, { y: 3.4, r: 1.6 }).esfera(1.2, ORO, { y: 1.4, z: 3, n: 7 })); }
        // La muceta: un cuello ancho con su capucha caída a la espalda.
        m.torno([[12, 41.4], [22.4, 41], [23.4, 42.4], [22, 46], [19, 49.6], [15.4, 52.4], [11.4, 53]], TEO, { sz: 0.96, n: 32 }); m.sin(() => m.torno([[22.6, 40.6], [23.8, 41.6], [23.2, 43]], '#e8c98c', { sz: 0.96, n: 32 }));
        const cuello = tabla([[24, 27], [32, 25.6], [41, 24.4], [46, 22.6], [50, 19]]), capucha = (u, v, k = 0) => { const w = u * 2 - 1, q = 1 - abs(w) ** 2.2, y = mezcla(50.2 - 1.6 * abs(w), 47.4 - 19 * q, v), r = cuello(y) + (1.2 + 5.6 * sin(PI * v ** 0.7) ** 0.8) * q ** 0.5 + k, a = PI + 0.98 * w * (1 - 0.18 * v); return [sin(a) * r, y, cos(a) * r * 0.96]; };
        m.pon(sabana(26, 10, (u, v) => capucha(u, v)), TEO).tubo(serie(22, (t) => capucha(t, 0, 0.6)), (t) => 1 + 1.3 * sin(PI * t), TE, { n: 7, tramos: 26 });
        m.sin(() => m.tubo(serie(10, (t) => capucha(0.5, 0.06 + 0.92 * t, 0.15)), 0.4, '#e8c98c', { n: 4, tramos: 16 }));
      });
      orejas(m, { x: 32.4, y: 77, giro: 1.25, r: 8.8, cejas: '#7a5a48' });
      // El bicoquete: la punta al frente, la vuelta de atrás en alto y una pluma larga.
      enCabeza(m, { y: 86.4, z: -1, rx: -0.06 }, () => {
        const G = '#6f7d4c', GO = '#56623a';
        m.torno([[24.6, -1], [25.2, 1], [24, 7], [20.4, 13], [13.4, 18.4], [5, 21.4], [0, 22]], G, { sz: 0.97, n: 34 });
        const f = (u, v, k = 0) => { const a = u * V, d = PI - abs(a - PI), pico = Math.exp(-((d / 0.62) ** 2)), atras = paso(0.5, 1.5, d), r = 24.6 + v * (3.4 + 25 * pico + 2.2 * atras) + k * atras; return [sin(a) * r, -0.6 + v * (11.6 * atras - 2.4 * pico) + k * (1 - atras), cos(a) * r * 0.97]; };
        m.pon(sabana(60, 4, (u, v) => f(1 - u, v, 0.7)), GO).pon(sabana(60, 4, (u, v) => f(u, v, -0.7)), G); m.tubo(serie(59, (t) => f(t * 59 / 60, 1)), 0.95, '#e8c98c', { n: 6, tramos: 84, cerrado: true });
        const eje = new T.CatmullRomCurve3([[25, 6, 2], [31, 17, -10], [30, 25, -27], [25, 24, -44]].map((p) => new T.Vector3(...p))), pl = (u, v) => { const p = eje.getPoint(u), t = eje.getTangent(u), n = new T.Vector3(1, 0.15, 0).cross(t).normalize(), w = 5 * sin(PI * tope(0.12 + 0.86 * u)) ** 0.7; return p.addScaledVector(n, (v - 0.5) * 2 * w).toArray(); };
        m.pon(sabana(20, 2, pl), VINO).pon(sabana(20, 2, (u, v) => pl(u, 1 - v)), VINO); m.sin(() => m.tubo(serie(10, (t) => pl(t, 0.5)), 0.65, '#d98a98', { n: 5, tramos: 16 }));
      });
      // El guantelete, y en la otra patita el señuelo: su cuerda y dos alas de cuero.
      m.hueso = 9; m.en({ x: -42.6, y: 44, z: 9.6 }, () => { const q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-13, 12, 10).normalize())); m.en({ rx: q.x, ry: q.y, rz: q.z }, () => m.torno([[8.4, -9], [10.6, -8.4], [9, 0], [7.6, 6]], '#9a6238', { n: 18 }).torno([[10.2, -9.2], [11.4, -8.2], [10.2, -6.8]], ORO, { n: 18 })); });
      m.hueso = MANO_D; m.en({ x: 31, y: 26, z: 16 }, () => { m.tubo([[0, 6, 0], [0, 0, 0], [0.6, -7, 1]], 0.95, '#d9c08c', { n: 6, tramos: 8 }).torno([[1, -1.2], [2.2, 0], [1, 1.2]], CUEROO, { y: 6.4, n: 9 }); m.en({ y: -12, z: 1 }, () => { m.esfera(3.4, VINO, { sy: 1.5, n: 10 }); for (const l of [-1, 1]) { const g = (u, v) => { const w = 4 * sin(PI * tope(0.16 + 0.84 * u)) ** 0.8; return [(2 + 9 * u) * l, 2 - 6 * u + (v - 0.5) * 2 * w, 0.4 * sin(u * 3)]; }; m.pon(sabana(7, 1, g), '#d9824a').pon(sabana(7, 1, (u, v) => g(1 - u, v)), '#b4623c'); } }); });
    },
  });
}
