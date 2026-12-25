// (571) Lo que pintan los oseznos en la pared de la escuela: un dibujo por mes, con brocha gorda y pintura de bote. Qué toca cada mes lo dice la
// app (app/static/escuela-3d.js); aquí se pinta, en un cuadro de 100 × 100 por mes. Cada dibujo es una lista de pasos, en el orden en que se
// pinta: a medio pintar se ven los primeros.
import { semilla } from './util.js';

/** La pared, en metros del valle: seis columnas y dos filas, con el año arriba. */
export const MURAL = { an: 6.3, al: 2.42 };
const { PI, abs, cos, floor, max, sin } = Math, ROJO = '#e2452f', NARANJA = '#f5872b', AMARILLO = '#ffc832', VERDE = '#4fa650', VERDON = '#2f7d47', AZUL = '#3f86d0', CELESTE = '#8fd0ee', MORADO = '#8c5bb5', ROSA = '#f58db5', CAFE = '#8a5230', NEGRO = '#33272a', BLANCO = '#fffdf6', NOCHE = '#33407f', TEAL = '#1f9490';

/** El pincel: todo sale un poco torcido, como lo hacen ellos. */
function pincel(k, semi) {
  const az = semilla(semi), va = (n) => (az() - 0.5) * 2 * n;
  /** Una curva que pasa cerca de los puntos. */
  const linea = (p, cierra) => {
    const q = p.map(([x, y]) => [x + va(0.8), y + va(0.8)]), n = q.length;
    k.beginPath();
    if (n < 3) { k.moveTo(...q[0]); k.lineTo(...q[1]); return; }
    const medio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (cierra) { k.moveTo(...medio(q[n - 1], q[0])); for (let i = 0; i < n; i++) k.quadraticCurveTo(...q[i], ...medio(q[i], q[(i + 1) % n])); k.closePath(); return; }
    k.moveTo(...q[0]);
    for (let i = 1; i < n - 1; i++) k.quadraticCurveTo(...q[i], ...(i === n - 2 ? q[n - 1] : medio(q[i], q[i + 1])));
  };
  const d = {
    az,
    /** Un brochazo. */
    trazo(c, w, ...p) { k.strokeStyle = c; k.lineWidth = w; k.lineCap = k.lineJoin = 'round'; linea(p); k.stroke(); k.globalAlpha = 0.18; k.strokeStyle = BLANCO; k.lineWidth = w * 0.28; linea(p.map(([x, y]) => [x - w * 0.16, y - w * 0.16])); k.stroke(); k.globalAlpha = 1; return d; },
    /** Una mancha de pintura: el color y, encima, dos o tres pasadas que se notan. */
    mancha(c, ...p) {
      linea(p, true); k.fillStyle = c; k.fill();
      if (c === BLANCO) return d; // en lo blanco, una sombra se ve sucia
      k.save(); k.clip();
      const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), x0 = Math.min(...xs), x1 = max(...xs), y0 = Math.min(...ys), y1 = max(...ys);
      for (let i = 0; i < 4; i++) { const y = y0 + ((i + 0.3 + az() * 0.5) * (y1 - y0)) / 4; k.strokeStyle = i % 2 ? BLANCO : NEGRO; k.globalAlpha = i % 2 ? 0.16 : 0.045; k.lineWidth = (y1 - y0) * 0.09 + 1; k.beginPath(); k.moveTo(x0 - 2, y + va(3)); k.quadraticCurveTo((x0 + x1) / 2, y + va(6), x1 + 2, y + va(3)); k.stroke(); }
      k.restore();
      return d;
    },
    bola(c, x, y, r, ry = r) { return d.mancha(c, ...Array.from({ length: 10 }, (_, i) => [x + cos((i / 10) * 2 * PI) * r * 1.03, y + sin((i / 10) * 2 * PI) * ry * 1.03])); },
    caja(c, x, y, w, h) { const e = 0.6; return d.mancha(c, [x, y + e], [x, y], [x + e, y], [x + w / 2, y], [x + w - e, y], [x + w, y], [x + w, y + e], [x + w, y + h / 2], [x + w, y + h - e], [x + w, y + h], [x + w - e, y + h], [x + w / 2, y + h], [x + e, y + h], [x, y + h], [x, y + h - e], [x, y + h / 2]); },
    punto(c, x, y, r) { k.fillStyle = c; k.beginPath(); k.arc(x, y, r, 0, 2 * PI); k.fill(); return d; },
    /** El fondo, a brochazos, con el canto desparejo. */
    fondo(c, suelo, y = 74) { d.mancha(c, [7, 8], [30, 5], [70, 7], [93, 6], [95, 40], [93, 92], [60, 94], [30, 92], [6, 94], [5, 45]); if (suelo) d.mancha(suelo, [5, y], [30, y - 3], [60, y + 1], [94, y - 2], [95, 84], [93, 93], [50, 94], [7, 93], [5, 85]); return d; },
    sol(x = 80, y = 20, r = 9) { d.bola(AMARILLO, x, y, r); for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI + 0.2; d.trazo(AMARILLO, 2.6, [x + cos(a) * r * 1.35, y + sin(a) * r * 1.35], [x + cos(a) * r * 1.95, y + sin(a) * r * 1.95]); } return d; },
    luna(x = 78, y = 22) { d.bola('#fff2b8', x, y, 9); return d.bola(NOCHE, x + 5, y - 3, 7.5); },
    estrellas(...p) { for (const [x, y, r = 2] of p) d.trazo('#fff2b8', r * 0.8, [x - r, y], [x + r, y]).trazo('#fff2b8', r * 0.8, [x, y - r], [x, y + r]); return d; },
    /** Un osito como los que ellos dibujan: la cabeza grande, dos puntos y una sonrisa. */
    oso(x, y, s, ropa, mano = 0) {
      const p = (a, b) => [x + a * s, y + b * s];
      for (const l of [-1, 1]) d.bola(BLANCO, ...p(l * 7, -27), 4 * s).trazo(BLANCO, 5 * s, p(l * 4, -3), p(l * 4.6, 2)).trazo(BLANCO, 4.4 * s, p(l * 6, -11), p(l * 13, mano && l === Math.sign(mano) ? -21 : -6));
      d.mancha(ropa, p(-6, -14), p(6, -14), p(8, -3), p(0, -1.5), p(-8, -3)).bola(BLANCO, ...p(0, -20), 10 * s, 9 * s);
      for (const l of [-1, 1]) d.punto(NEGRO, ...p(l * 4, -21.5), 1.35 * s).punto('#f7a9a0', ...p(l * 6.6, -17.5), 1.7 * s);
      d.punto(NEGRO, ...p(0, -18.5), 1.5 * s);
      return d.trazo(NEGRO, 1.1 * s, p(-2.6, -16), p(0, -14.4), p(2.6, -16));
    },
    flor(c, x, y, r, tallo) { if (tallo) d.trazo(VERDON, 2.2, [x, y], [x + va(2), y + tallo * 0.5], [x + va(2), y + tallo]); for (let i = 0; i < 5; i++) d.bola(c, x + cos(i * 1.257) * r, y + sin(i * 1.257) * r, r * 0.72); return d.bola(AMARILLO, x, y, r * 0.62); },
    copa(c, x, y, r) { for (let i = 0; i < 7; i++) d.bola(i % 2 ? c[0] : c[1], x + cos(i * 0.9) * r * 0.62, y + sin(i * 0.9) * r * 0.45, r * 0.56); return d.bola(c[0], x, y, r * 0.7, r * 0.6); },
  };
  return d;
}

const arbolConFlor = (tonos) => (d) => [() => d.fondo('#cfeaf5', '#9ccb6a', 78), () => d.trazo(CAFE, 8, [50, 86], [49, 66], [51, 50]).trazo(CAFE, 4.5, [50, 62], [38, 48]).trazo(CAFE, 4.5, [50, 60], [63, 47]), () => d.copa(tonos, 50, 36, 27), () => { for (let i = 0; i < 9; i++) d.punto(tonos[i % 2], 18 + d.az() * 64, 80 + d.az() * 9, 1.9); }];
/** @type {Record<string, (d: ReturnType<typeof pincel>) => (() => unknown)[]>} */
export const DIBUJOS = {
  // Enero: los tres primeros bloques de la cadena; el café tendido al sol.
  cadena: (d) => [() => d.fondo('#fbe3b0', '#e7b46a', 72), ...[0, 1, 2].map((i) => () => { const x = 9 + i * 29; d.caja(NARANJA, x, 40, 22, 23).trazo('#c9601a', 2.2, [x + 1, 41], [x + 11, 41.5], [x + 21, 41]); d.trazo(BLANCO, 3.2, [x + 8, 46], [x + 8, 58]).trazo(BLANCO, 3, [x + 8, 46.5], [x + 15, 48], [x + 8.5, 51.8]).trazo(BLANCO, 3, [x + 8, 52], [x + 16, 54.5], [x + 8, 57.6]); }), () => { for (const x of [33, 62]) d.trazo(NEGRO, 2.6, [x - 3, 51], [x, 49], [x + 5, 52]); }, () => d.sol(50, 20, 8)],
  cafe: (d) => [() => d.fondo('#d9eef6', '#d6b07a', 52), () => d.mancha('#8f4b2b', [14, 64], [48, 58], [86, 63], [90, 82], [50, 88], [11, 82]), () => { for (let i = 0; i < 26; i++) d.punto(i % 3 ? '#c23a2c' : '#5d2f1c', 18 + d.az() * 66, 65 + d.az() * 17, 2.1); }, () => d.oso(33, 62, 1.35, TEAL, 1), () => d.trazo(CAFE, 2.8, [49, 32], [58, 76]).trazo(CAFE, 3, [50, 78], [66, 75]), () => d.sol(80, 21)],
  corazon: (d) => [() => d.fondo('#ffe3ea'), () => d.mancha(ROJO, [50, 34], [40, 18], [20, 22], [20, 42], [34, 60], [50, 76], [66, 60], [80, 42], [80, 22], [60, 18]), () => d.oso(37, 88, 1.15, ROSA, 1), () => d.oso(63, 88, 1.15, TEAL, -1)],
  maquilishuat: arbolConFlor(['#f79ac0', '#fbc0d8']),
  mango: (d) => [() => d.fondo('#fff0c2', '#a7cf6d', 80), () => d.trazo(CAFE, 6, [8, 14], [40, 20], [88, 12]), () => { for (const [x, y] of [[20, 22], [44, 26], [70, 22], [84, 20]]) d.mancha(VERDE, [x, y - 6], [x + 9, y], [x + 2, y + 10], [x - 6, y + 2]); }, ...[[30, 48, 11], [55, 54, 12], [77, 45, 10]].map(([x, y, r], i) => () => d.trazo(VERDON, 1.8, [x, 22], [x + 1, y - r]).mancha(i % 2 ? AMARILLO : NARANJA, [x - r * 0.6, y - r], [x + r * 0.8, y - r * 0.8], [x + r, y + r * 0.5], [x, y + r * 1.25], [x - r, y + r * 0.4]).bola('#f0603a', x + r * 0.25, y - r * 0.2, r * 0.4)), () => d.oso(26, 92, 0.9, MORADO, 1)],
  lago: (d) => [() => d.fondo('#cdeaf6', AZUL, 58), () => d.sol(22, 22), () => d.mancha('#5b8f5a', [40, 58], [58, 34], [70, 44], [82, 30], [95, 58]), () => { for (const [x, y] of [[12, 70], [62, 74], [30, 86], [74, 88]]) d.trazo(CELESTE, 2.4, [x, y], [x + 7, y - 3], [x + 14, y]); }, () => d.trazo(CAFE, 3, [46, 70], [46, 36]).mancha(BLANCO, [48, 36], [70, 62], [48, 63]).mancha(ROJO, [44, 40], [44, 62], [30, 62]), () => d.mancha(CAFE, [26, 68], [72, 68], [62, 80], [36, 80])],
  fuego: arbolConFlor(['#e5402c', '#f36c38']),
  libro: (d) => [() => d.fondo('#dff0d8'), () => d.mancha(ROJO, [12, 34], [50, 40], [88, 34], [88, 80], [50, 86], [12, 80]), () => d.mancha(BLANCO, [16, 30], [34, 28], [50, 36], [50, 80], [32, 73], [16, 75]).mancha(BLANCO, [84, 30], [66, 28], [50, 36], [50, 80], [68, 73], [84, 75]), () => { for (let i = 0; i < 4; i++) d.trazo('#a9a096', 1.8, [57, 45 + i * 7], [67, 42 + i * 7], [78, 42.5 + i * 7]); }, () => d.sol(33, 48, 5.5), () => d.trazo(VERDE, 3, [22, 66], [33, 62], [44, 67])],
  flores: (d) => [() => d.fondo('#fdebf0'), () => d.mancha(AZUL, [36, 62], [64, 62], [68, 78], [60, 90], [40, 90], [32, 78]), () => d.trazo(VERDON, 2.4, [46, 62], [34, 42]).trazo(VERDON, 2.4, [50, 62], [50, 34]).trazo(VERDON, 2.4, [54, 62], [67, 44]), () => d.flor(ROJO, 31, 36, 7), () => d.flor(MORADO, 51, 25, 7.5), () => d.flor(ROSA, 71, 38, 7), () => d.trazo(BLANCO, 3, [35, 74], [50, 78], [65, 74])],
  pizza: (d) => [() => d.fondo('#dff1f3'), ...[[32, 38, 23], [67, 66, 23]].map(([x, y, r], i) => () => { d.bola('#d18a45', x, y, r).bola('#ffcf55', x, y, r * 0.82); for (let j = 0; j < 6; j++) d.bola(ROJO, x + cos(j * 1.05 + i) * r * 0.5, y + sin(j * 1.05 + i) * r * 0.5, r * 0.14); d.punto(VERDE, x, y, 2.4).punto(VERDE, x + 6, y - 5, 2); }), () => d.oso(76, 38, 1, VERDE), () => d.oso(24, 92, 1, NARANJA)],
  arbolito: (d) => [() => d.fondo('#d6eef7', '#9a6a42', 74), () => d.sol(18, 22), () => d.trazo(VERDON, 3.4, [56, 82], [55, 66], [57, 52]), () => d.mancha(VERDE, [57, 56], [42, 50], [38, 38], [54, 42]).mancha('#7cc45e', [57, 54], [72, 46], [78, 34], [60, 38]), () => d.oso(27, 86, 1.25, ROSA, 1), () => d.mancha(AZUL, [44, 60], [52, 58], [53, 66], [45, 67]), () => { for (let i = 0; i < 5; i++) d.trazo(CELESTE, 1.8, [53 + i, 66 + i * 3], [53 + i, 69 + i * 3]); }],
  paraguas: (d) => [() => d.fondo('#b9cfe0', '#7f9fb5', 82), () => { for (let i = 0; i < 16; i++) { const x = 10 + d.az() * 80, y = 10 + d.az() * 62; d.trazo('#5f93c8', 2, [x, y], [x - 2, y + 7]); } }, () => d.oso(41, 88, 1.25, ROSA), () => d.oso(64, 88, 1.1, TEAL), () => d.trazo(CAFE, 2.8, [52, 76], [52, 34]).mancha(ROJO, [18, 46], [28, 24], [52, 14], [78, 24], [88, 46], [70, 41], [52, 45], [35, 41])],
  arcoiris: (d) => [() => d.fondo('#d9f0f8', '#8dc763', 76), ...[ROJO, NARANJA, AMARILLO, VERDE, AZUL, MORADO].map((c, i) => () => d.trazo(c, 5.4, [12 + i * 5, 76], [18 + i * 4.4, 44 + i * 3], [50, 12 + i * 5.6], [82 - i * 4.4, 44 + i * 3], [88 - i * 5, 76])), () => d.oso(50, 90, 1.05, NARANJA, 1)],
  pupusa: (d) => [() => d.fondo('#ffe9bd'), () => d.bola('#5b8f9c', 50, 60, 40, 28).bola('#eef6f4', 50, 58, 34, 23), () => d.bola('#f0cf86', 50, 56, 25, 17), () => { for (const [x, y] of [[40, 50], [55, 52], [48, 62], [61, 60], [37, 60]]) d.punto('#a8692e', x, y, 2.6); }, () => { for (let i = 0; i < 3; i++) d.trazo('#fffdf6', 3, [36 + i * 14, 30], [32 + i * 14, 22], [40 + i * 14, 15], [35 + i * 14, 8]); }, () => { for (let i = 0; i < 5; i++) d.trazo(i % 2 ? '#d14a86' : '#f4f7e4', 2.6, [66 + i * 3, 70 - i], [72 + i * 2, 66 - i * 2]); }],
  elote: (d) => [() => d.fondo('#dff0f5', '#a7cf6d', 82), () => d.mancha(AMARILLO, [50, 8], [64, 20], [66, 50], [58, 78], [42, 78], [34, 50], [36, 20]), () => { for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) d.punto('#f2a21f', 41 + j * 6, 20 + i * 7.6, 2); }, () => d.mancha(VERDE, [50, 90], [28, 72], [18, 36], [36, 52], [47, 80]).mancha('#74b84f', [50, 90], [72, 72], [84, 38], [64, 54], [53, 80])],
  papel: (d) => [() => d.fondo('#fdf0d0'), () => d.trazo(CAFE, 2, [5, 22], [50, 30], [95, 20]), ...[ROSA, AZUL, AMARILLO, VERDE].map((c, i) => () => { const x = 9 + i * 21.5; d.mancha(c, [x, 27], [x + 18, 27], [x + 18, 50], [x + 13, 56], [x + 9, 50], [x + 5, 56], [x, 50]); d.punto(BLANCO, x + 9, 37, 3).punto(BLANCO, x + 4, 45, 1.6).punto(BLANCO, x + 14, 45, 1.6); }), () => d.oso(36, 93, 1.05, ROJO, 1), () => d.oso(64, 93, 1.05, MORADO, -1)],
  bandera: (d) => [() => d.fondo('#e6f4ea', '#9ccb6a', 82), () => d.trazo(CAFE, 3.6, [22, 90], [22, 12]), () => d.caja('#2f66b5', 24, 15, 62, 15), () => d.caja(BLANCO, 24, 30, 62, 15), () => d.caja('#2f66b5', 24, 45, 62, 15), () => d.mancha(AMARILLO, [55, 31.5], [61, 42.5], [49, 42.5]), () => d.oso(52, 92, 1, AZUL, -1), () => d.oso(76, 92, 0.95, ROSA, 1)],
  farolito: (d) => [() => d.fondo(NOCHE, '#28305f', 80), () => d.estrellas([16, 18], [36, 12, 1.6], [58, 20], [86, 44, 1.6]), () => d.luna(80, 20), ...[[24, AMARILLO], [52, ROJO], [79, VERDE]].map(([x, c], i) => () => { d.oso(x - 5, 88, 0.95, [TEAL, ROSA, MORADO][i], 1); d.trazo(CAFE, 2, [x + 8, 70], [x + 9, 46]); d.bola('#ffe9a0', x + 9, 54, 8.5).bola(c, x + 9, 54, 5.6); })],
  pinata: (d) => [() => d.fondo('#dff0f7', '#a7cf6d', 82), () => d.trazo(CAFE, 2, [50, 4], [50, 24]), () => { for (let i = 0; i < 7; i++) { const a = (i / 7) * 2 * PI - PI / 2; d.mancha([ROJO, AMARILLO, AZUL, ROSA, VERDE, NARANJA, MORADO][i], [50 + cos(a - 0.4) * 12, 40 + sin(a - 0.4) * 12], [50 + cos(a) * 27, 40 + sin(a) * 27], [50 + cos(a + 0.4) * 12, 40 + sin(a + 0.4) * 12]); } }, () => d.bola(NARANJA, 50, 40, 14).bola(AMARILLO, 50, 40, 7), () => { for (let i = 0; i < 9; i++) d.punto([ROJO, AZUL, ROSA][i % 3], 28 + d.az() * 44, 68 + d.az() * 18, 2.4); }, () => d.oso(20, 92, 1, TEAL, 1), () => d.oso(80, 92, 1, ROSA, -1)],
  carta: (d) => [() => d.fondo('#d8ecf8'), () => d.caja(BLANCO, 14, 30, 72, 46), () => d.trazo('#b9ab98', 2.6, [15, 31], [50, 57], [85, 31]).trazo('#b9ab98', 2, [15, 75], [40, 52]).trazo('#b9ab98', 2, [85, 75], [60, 52]), () => d.mancha(ROJO, [50, 50], [44, 43], [37, 48], [40, 57], [50, 66], [60, 57], [63, 48], [56, 43]), () => { for (const [x, y] of [[20, 16], [74, 18]]) d.trazo(AZUL, 2.4, [x - 7, y - 2], [x - 3, y - 6], [x, y], [x + 4, y - 6], [x + 8, y - 2]); }],
  ayote: (d) => [() => d.fondo(NOCHE, '#4b3a5f', 78), () => d.estrellas([18, 16], [40, 11, 1.6], [62, 18, 1.6]), () => d.luna(82, 19), () => d.trazo(VERDE, 5, [50, 40], [54, 28]), () => d.bola(NARANJA, 33, 62, 17, 22).bola(NARANJA, 67, 62, 17, 22).bola('#ff9a3c', 50, 62, 18, 24), () => { for (const l of [-1, 1]) d.mancha('#ffe27a', [50 + l * 13, 50], [50 + l * 7, 59], [50 + l * 19, 59]); d.mancha('#ffe27a', [30, 68], [42, 73], [50, 69], [58, 73], [70, 68], [62, 79], [50, 81], [38, 79]); }],
  guitarra: (d) => [() => d.fondo('#fde6c3'), () => d.trazo(CAFE, 6.4, [56, 50], [80, 16]).trazo(NEGRO, 5.6, [80, 17], [86, 9]), () => d.bola('#d97f35', 36, 68, 21, 19).bola('#d97f35', 53, 51, 14, 13), () => d.bola(NEGRO, 45, 59, 6.4), () => d.trazo(BLANCO, 1.2, [33, 73], [82, 14]).trazo(BLANCO, 1.2, [36, 75], [84, 16]), () => { for (const [x, y, c] of [[20, 26, ROJO], [42, 18, AZUL], [80, 56, VERDE]]) d.bola(c, x, y, 4.4, 3.6).trazo(c, 2.4, [x + 4, y], [x + 4, y - 15], [x + 10, y - 12]); }],
  arbol: (d) => [() => d.fondo('#cfe6f5', '#f4f9fb', 78), () => d.caja(CAFE, 45, 76, 10, 13), () => d.mancha(VERDON, [50, 42], [76, 78], [50, 82], [24, 78]), () => d.mancha(VERDE, [50, 27], [70, 58], [50, 62], [30, 58]), () => d.mancha('#74b84f', [50, 12], [63, 38], [50, 42], [37, 38]), () => { for (const [x, y, c] of [[43, 35, ROJO], [56, 33, AMARILLO], [40, 53, AZUL], [54, 51, ROSA], [63, 56, ROJO], [34, 73, AMARILLO], [49, 72, ROJO], [64, 73, AZUL]]) d.bola(c, x, y, 3.3); }, () => { for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI - PI / 2; d.trazo(AMARILLO, 3.6, [50, 12], [50 + cos(a) * 7, 12 + sin(a) * 7]); } }, () => d.caja(ROJO, 14, 77, 15, 12).trazo(AMARILLO, 2.4, [21.5, 77], [21.5, 89]), () => d.caja(AZUL, 73, 79, 12, 10).trazo(BLANCO, 2.2, [79, 79], [79, 89])],
  estrella: (d) => [() => d.fondo(NOCHE, '#d9b27a', 82), () => d.estrellas([14, 14, 1.6], [84, 34, 1.6], [90, 14]), () => d.trazo('#ffe27a', 6, [58, 26], [80, 12], [92, 8]).trazo('#fff2b8', 3, [56, 30], [78, 22]), () => { for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI - PI / 2; d.trazo(AMARILLO, 6.5, [46, 30], [46 + cos(a) * 13, 30 + sin(a) * 13]); } }, () => d.oso(28, 90, 1.05, AZUL, 1), () => d.oso(52, 90, 1.05, '#e9d7b0', -1), () => d.mancha('#a08a7c', [66, 72], [84, 70], [87, 84], [66, 85]).bola('#a08a7c', 88, 67, 6, 5).trazo('#7c685c', 3, [69, 84], [69, 91]).trazo('#7c685c', 3, [82, 84], [82, 91]).trazo('#7c685c', 2.4, [87, 62], [86, 56]).trazo('#7c685c', 2.4, [90, 62], [91, 56])],
  // Las visitas.
  boda: (d) => [() => d.fondo('#fdeef2', '#b8d98c', 80), () => d.trazo(VERDE, 5, [16, 86], [18, 40], [50, 12], [82, 40], [84, 86]), () => { for (let i = 0; i < 9; i++) { const a = PI + (i / 8) * PI; d.bola([ROSA, BLANCO, ROJO][i % 3], 50 + cos(a) * 32, 46 + sin(a) * 32, 4.2); } }, () => d.oso(37, 88, 1.25, BLANCO, 1), () => d.oso(62, 88, 1.25, NEGRO, -1), () => d.mancha(ROJO, [50, 38], [45, 33], [40, 37], [50, 48], [60, 37], [55, 33])],
  cine: (d) => [() => d.fondo('#3a3560', '#5b4a63', 78), () => d.trazo(CAFE, 3.4, [16, 80], [16, 14]).trazo(CAFE, 3.4, [84, 80], [84, 14]), () => d.caja('#fff6d8', 19, 15, 62, 42), () => d.mancha(NEGRO, [40, 50], [42, 34], [36, 24], [48, 32], [56, 24], [58, 36], [68, 42], [60, 50]), () => d.oso(26, 94, 0.9, TEAL), () => d.oso(50, 94, 0.9, ROSA), () => d.oso(74, 94, 0.9, NARANJA)],
  globos: (d) => [() => d.fondo('#d3ecf8', '#a7cf6d', 82), () => { for (const [x, y] of [[26, 26], [46, 18], [66, 24], [36, 42], [58, 40]]) d.trazo('#a9a096', 1.3, [x, y + 8], [48, 72]); }, ...[[26, 24, ROJO], [46, 16, AMARILLO], [67, 23, AZUL], [36, 40, VERDE], [58, 39, ROSA]].map(([x, y, c]) => () => d.bola(c, x, y, 9, 11)), () => d.oso(40, 92, 1.2, ROJO, 1)],
  telescopio: (d) => [() => d.fondo(NOCHE, '#2b355f', 82), () => d.estrellas([14, 24, 2.4], [30, 12], [46, 28, 1.6], [62, 10, 2.4], [88, 44]), () => d.bola('#f7d59a', 78, 22, 9).trazo('#f0a35c', 3, [64, 27], [78, 24], [92, 17]), () => d.trazo(CAFE, 3, [56, 70], [48, 90]).trazo(CAFE, 3, [56, 70], [66, 90]).trazo(TEAL, 8, [44, 74], [68, 52]).trazo(AMARILLO, 9, [67, 53], [70, 50]), () => d.oso(27, 90, 1.25, ROSA, 1)],
  paletero: (d) => [() => d.fondo('#fdf0cf', '#e7c98f', 80), () => d.caja(TEAL, 34, 48, 44, 28), () => d.caja(BLANCO, 38, 53, 36, 10), () => { for (const x of [43, 69]) d.bola(NEGRO, x, 80, 8).bola('#cfd6da', x, 80, 4); }, () => d.trazo(CAFE, 2.4, [70, 47], [70, 22]).mancha(ROJO, [48, 26], [70, 10], [92, 26], [70, 23]), () => d.trazo(CAFE, 2.6, [22, 44], [22, 54]).mancha(ROSA, [15, 20], [22, 14], [29, 20], [29, 44], [15, 44]), () => d.oso(18, 92, 0.95, MORADO, 1)],
  fotografo: (d) => [() => d.fondo('#e3f1e2', '#cfa877', 80), () => d.trazo(CAFE, 3, [70, 60], [60, 88]).trazo(CAFE, 3, [72, 60], [84, 88]).trazo(CAFE, 3, [71, 60], [72, 88]), () => d.caja(NEGRO, 56, 38, 28, 22), () => d.bola('#8fa3ad', 63, 49, 7).bola(CELESTE, 63, 49, 4), () => { for (let i = 0; i < 7; i++) { const a = i * 0.9; d.trazo(AMARILLO, 3, [78 + cos(a) * 5, 24 + sin(a) * 5], [78 + cos(a) * 11, 24 + sin(a) * 11]); } }, () => d.oso(19, 90, 1, ROJO, -1), () => d.oso(40, 90, 1, AZUL, 1)],
};
/** El boceto a lápiz de lo que viene: el marco y una cruz, para no torcerse. */
function boceto(k, d) { k.globalAlpha = 0.5; d.trazo('#8c8a90', 1, [7, 8], [50, 6], [93, 8]).trazo('#8c8a90', 1, [94, 7], [95, 50], [93, 93]).trazo('#8c8a90', 1, [93, 93], [50, 94], [7, 92]).trazo('#8c8a90', 1, [6, 92], [5, 50], [7, 8]).trazo('#8c8a90', 0.8, [50, 14], [51, 86]).trazo('#8c8a90', 0.8, [14, 50], [86, 51]); k.globalAlpha = 1; }

/** @param {CanvasRenderingContext2D} k @param {number} w @param {number} h @param {{ anio: string, dibujos: string[], va: number, boceto: boolean }} mural */
export function pintaMural(k, w, h, { anio, dibujos, va, boceto: hay }) {
  const arriba = h * 0.13, cw = w / 6, ch = (h - arriba) / 2, d0 = pincel(k, 571);
  // El año, con una guirnalda de manitas a los lados.
  k.save();
  k.scale(arriba / 100, arriba / 100);
  const W = w / (arriba / 100);
  k.textAlign = 'center'; k.textBaseline = 'middle';
  k.font = '800 76px Bricolage, "Bricolage reserva", sans-serif';
  [...`${anio}`].forEach((c, i) => { k.save(); k.translate(W / 2 + (i - 1.5) * 62, 56); k.rotate((i % 2 ? 1 : -1) * 0.07); k.fillStyle = [ROJO, AZUL, '#e39a12', VERDON][i]; k.fillText(c, 0, 0); k.restore(); });
  for (const l of [-1, 1]) for (let i = 0; i < 3; i++) { const x = W / 2 + l * (230 + i * 118), c = [ROSA, TEAL, NARANJA][i]; d0.bola(c, x, 62, 19, 16); for (let j = 0; j < 4; j++) d0.bola(c, x - 21 + j * 14, 34 + abs(j - 1.5) * 5, 6.4, 7.4); }
  k.restore();
  dibujos.forEach((q, i) => {
    const ultimo = i === dibujos.length - 1, u = ultimo ? va : 1, d = pincel(k, i * 37 + 11);
    if (ultimo && !u && !hay) return;
    k.save();
    k.translate((i % 6) * cw, arriba + floor(i / 6) * ch);
    k.scale(cw / 100, ch / 100);
    if (ultimo && u < 0.12) boceto(k, d);
    const pasos = (DIBUJOS[q] ?? DIBUJOS.arcoiris)(d);
    if (u) for (const f of pasos.slice(0, Math.ceil(pasos.length * u))) f();
    k.restore();
  });
}
