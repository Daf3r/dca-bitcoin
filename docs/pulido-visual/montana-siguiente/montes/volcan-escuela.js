// ── La escuela del volcán (se cose en escuela.js): paredes pintadas con el cafetal, zócalo de lava, puertas del color de la laguna y una buganvilia sobre la teja.
// La puerta con sus rayitas, el letrero, la campana, los lápices y el mural de los oseznos son los de siempre. ──
const LAVA_E = ['#7f7177', '#6d6067', '#8f8085', '#625760', '#9a8b8e'];
function piedrasE(m, w, y, z, h, gr, az) { for (let x = -w / 2; x < w / 2 - 0.05;) { const a = Math.min(0.42 + az() * 0.4, w / 2 - x); m.pon(new T.BoxGeometry(a - 0.035, h - 0.03, gr), LAVA_E[Math.floor(az() * 5)], { x: x + a / 2, y, z: z + az() * 0.03, rz: (az() - 0.5) * 0.03 }); x += a; } }
/** Lo pintado en la pared: figuras planas, a un dedo del repello. Matas de café, flores y un torogoz. */
function pintada(m, W, D) {
  const plana1 = (pts, c, x, y, o = {}) => m.placa(new T.Shape(pts.map((p) => new T.Vector2(...p))), 0.018, c, { x, y, z: D / 2 + 0.012, bisel: 0, curva: 8, ...o });
  const hojaP = (x, y, g, l, c) => { const s = new T.Shape(); s.moveTo(0, 0).quadraticCurveTo(l * 0.36, l * 0.42, 0, l).quadraticCurveTo(-l * 0.36, l * 0.42, 0, 0); m.placa(s, 0.018, c, { x, y, z: D / 2 + 0.014, rz: g, bisel: 0, curva: 6 }); };
  const bola = (x, y, r, c, z = 0.03) => m.cil(r, r, 0.02, c, { x, y, z: D / 2 + z, rx: PI / 2, n: 12 });
  for (const s of [-1, 1]) {
    // Una rama a cada lado de la ventana, que sube del zócalo y se dobla sobre el dintel.
    for (const [x0, va] of [[1.98, -1], [3.58, 1]]) for (let i = 0; i < 6; i++) { const x = s * (x0 + Math.sin(i * 0.9) * 0.05 * va), y = 1.02 + i * 0.4; for (const k of [-1, 1]) hojaP(x, y, k * (0.75 + (i % 2) * 0.2), 0.42 - i * 0.02, ['#2f8f4e', '#58ad52', '#1f7a4a'][(i + k + 3) % 3]); if (i > 0 && i < 5) { bola(x + 0.08, y + 0.08, 0.075, '#e0322c'); bola(x - 0.07, y + 0.05, 0.065, i % 2 ? '#f0632f' : '#c9271f'); } else if (i === 5) for (let q = 0; q < 5; q++) bola(x + Math.cos(q * 1.257) * 0.1, y + 0.12 + Math.sin(q * 1.257) * 0.1, 0.06, '#ffffff'); }
    // Las flores bajo la ventana.
    for (const [a, c] of [[2.45, '#f06aa8'], [2.8, '#ffb03c'], [3.12, '#f06aa8']]) { for (let q = 0; q < 6; q++) bola(s * a + Math.cos(q * 1.047) * 0.1, 1.16 + Math.sin(q * 1.047) * 0.1, 0.075, c); bola(s * a, 1.16, 0.06, '#ffe27a', 0.04); }
  }
  // El torogoz, sobre la ventana de la derecha: el cuerpo turquesa, el pecho canela y las dos plumas largas de la cola.
  { const x = 2.78, y = 3.16, z = D / 2 + 0.05; m.pon(new T.SphereGeometry(1, 12, 8), '#1fa39a', { x, y, z, sx: 0.24, sy: 0.14, sz: 0.02, rz: 0.35 }).pon(new T.SphereGeometry(1, 10, 7), '#d98a4a', { x: x + 0.08, y: y - 0.03, z: z + 0.012, sx: 0.13, sy: 0.09, sz: 0.02, rz: 0.35 }).cil(0.1, 0.1, 0.02, '#1f7f9c', { x: x + 0.23, y: y + 0.13, z: z + 0.01, rx: PI / 2, n: 12 }).pon(new T.ConeGeometry(0.035, 0.16, 5), '#22323f', { x: x + 0.38, y: y + 0.12, z: z + 0.01, rz: -PI / 2 }).cil(0.022, 0.022, 0.02, '#ffffff', { x: x + 0.25, y: y + 0.15, z: z + 0.025, rx: PI / 2, n: 8 }); for (const k of [0, 1]) m.pon(new T.BoxGeometry(0.44, 0.03, 0.015), '#1f7f9c', { x: x - 0.4, y: y - 0.17 - k * 0.07, z, rz: 0.42 - k * 0.12 }).cil(0.045, 0.045, 0.02, '#1fa39a', { x: x - 0.61, y: y - 0.26 - k * 0.05, z: z + 0.005, rx: PI / 2, n: 8 }); }
  void plana1; void W;
}
/** La buganvilia: sube por la esquina de la izquierda y se derrama sobre la teja. */
function buganvilia(m, x, y, z, az) {
  m.tubo([[x, -0.2, z], [x - 0.12, 1.4, z + 0.05], [x + 0.06, 2.9, z + 0.02], [x + 0.5, y, z - 0.35]], (t) => 0.1 - 0.05 * t, '#7a5638', { n: 6, tramos: 8 });
  const g = new T.IcosahedronGeometry(1, 1), C1 = [['#d13f8f', '#ff8fc4'], ['#c02f80', '#f76fb0'], ['#e055a0', '#ffa9d2']];
  for (let i = 0; i < 15; i++) { const u = i / 14, a = x - 0.25 + u * 2.3 + (az() - 0.5) * 0.35, sube = Math.sin(u * 2.4), r = 0.3 + az() * 0.2; m.pon(g, C1[i % 3], { x: a, y: y - 0.25 + sube * 0.55 + az() * 0.15, z: z + 0.12 - sube * 0.55 + (az() - 0.5) * 0.3, s: r, sy: r * 0.72, ry: az() * 6 }); }
  for (let i = 0; i < 6; i++) m.pon(g, i % 3 ? C1[i % 3] : ['#3b8746', '#74b757'], { x: x + (az() - 0.5) * 0.3, y: 1.3 + i * 0.36, z: z + 0.1, s: 0.19 + az() * 0.08, ry: az() * 6 });
}
/** Los andenes de la loma: tres muros de piedra seca, a nivel, con su arriate sembrado. Dejan libres la entrada y los dos caminos por donde suben los osos (camina.js: LOMA y PINTURA). */
export const ANDENES = [[[0.4, 82.6], 1, 8.6], [[20.8, 87.4], 1, 8.4], [[25.2, 78.8], 1, 5.4]];
const FLORES_ANDEN = [['#ff7ab4', '#f2559e', '#ffd0e4'], ['#ffb03c', '#ff8a4a', '#ffe08a'], ['#ff7ab4', '#ffb03c', '#fff0f6']];
let trazos = null; const trazaAndenes = () => (trazos ??= ANDENES.map((q) => aNivel(...q)));
/** Ni grama alta ni matas donde va un andén. */
export const enAnden = (x, z, r = 0) => trazaAndenes().some((l) => l.some((q, i) => i % 3 === 0 && Math.hypot(q.x - q.bx * 0.7 - x, q.z - q.bz * 0.7 - z) < 1.25 + r));
function andenesDeLava(m, az) { for (const l of trazaAndenes()) muroSeco(m, l, az, { flores: FLORES_ANDEN, mata }); }
