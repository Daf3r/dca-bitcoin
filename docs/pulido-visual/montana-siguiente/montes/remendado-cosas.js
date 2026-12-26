// ── Las cosas de la gente del mundo remendado. Este texto entra en utileria.js: todo en medidas de oso (100 = su altura). ──
const MADR = '#9a6234', MADO = '#6f4322', PIEDRA_R = '#6d7480', PIEDRA_RO = '#4f5661';
/** Los retazos con los que está cosido este mundo: salen en los cojines y en las colchas. */
const RETAZOS = ['#2f7a48', '#c9862c', '#8c3b3b', '#3a6c96', '#7a5aa0', '#d8c79a', '#4d8f86'];
const DEL_REMENDADO = {
  /** El estante de la panadería: seis tablas, más alto que nadie. `falta`: el frasco que ya no está. */
  estanteR(falta = -1) {
    const m = new Modelo(), W = 74, H = 214, F = 24, C = ['#e2a23a', '#c4522f', '#7fae5a', '#8a5fb0', '#e58aa0', '#4f9ab8'];
    for (const l of [-1, 1]) for (const z of [-1, 1]) m.bloque(5, H, 5, MADO, { x: l * (W / 2 - 1), y: H / 2, z: z * (F / 2 - 1), r: 1.2 });
    for (let k = 0; k < 6; k++) m.bloque(W + 4, 3.4, F + 3, MADR, { y: 6 + k * 40, r: 1 });
    m.bloque(W - 2, H - 4, 1.6, '#7f4f2a', { y: H / 2, z: -F / 2 + 1, r: 0.4 });
    m.tubo([[-W / 2 - 3, H, 2], [-W / 4, H + 7, 2], [0, H + 10, 2], [W / 4, H + 7, 2], [W / 2 + 3, H, 2]], 2.4, MADO, { n: 8, tramos: 20 });
    let n = 0;
    for (let k = 0; k < 5; k++) for (const x of k === 1 ? [-22, 20] : [-24, -8, 8, 24]) {
      const y = 7.8 + k * 40, c = C[(k * 2 + n) % 6]; n++;
      if (k === 4 && x === 8 && falta >= 0) continue;
      if (k === 1) { for (const [q, w] of [[-6, 5], [0, 5.6], [6, 5]]) m.bloque(w, 24, 17, C[(n + q + 6) % 6], { x: x + q, y: y + 12, z: 0, r: 0.8, rz: q ? 0 : 0.03 }); continue; }
      if (k === 2 && x > 0) { m.pon(new T.SphereGeometry(1, 16, 10), ['#b8702f', '#eab062'], { x: x === 8 ? 10 : 25, y: y + 6, sx: 6.6, sy: 6, sz: 10 }); continue; }
      m.en({ x, y }, () => frascoR(m, c));
    }
    return malla(m);
  },
  /** Un pedazo de suelo redondo, para que en el estudio nadie flote. */
  peanaR(r = 74, c = '#a9c78a', borde = '#7f9c66') { const m = new Modelo(); m.torno([[0, 0], [r - 2, 0], [r, -1.4], [r - 1, -7], [0, -7]].reverse(), (_x, y) => (y > -1 ? c : borde), { n: 72 }); return malla(m); },
  frascoR(c = '#e2a23a') { const m = new Modelo(); m.en({ y: -11 }, () => frascoR(m, c)); return malla(m); },
  /** El trono del rey: piedra, oro y un cojín de retazos que le cosieron. Quien se sienta apoya las botas en y = -18, sobre la tarima; el piso queda en y = -25. */
  tronoR() {
    const m = new Modelo(), { metal } = Modelo, OR = metal('#8f5a14', '#d79a29', '#f6c64f', '#fff3b8'), V = '#24603a', P = [PIEDRA_RO, PIEDRA_R];
    // La tarima y el asiento.
    m.bloque(124, 7, 98, P, { y: -21.5, z: 2, r: 1.8 }).bloque(76, 18, 48, P, { y: -9, z: -4, r: 2 }).bloque(79, 2.6, 51, OR, { y: -1.4, z: -4, r: 1 });
    // El cojín, de retazos, con su puntada.
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) m.bloque(13.2, 5.4, 14.4, RETAZOS[(i * 3 + k * 2) % 7], { x: -19.5 + i * 13, y: 1.4 - 0.5 * ((i === 0 || i === 3) + (k !== 1)), z: -17 + k * 14, r: 2.2 });
    for (let i = 0; i < 3; i++) m.tubo([[-13 + i * 13, 4, -22], [-13 + i * 13, 4.3, -3], [-13 + i * 13, 3.6, 17]], 0.5, '#f7edd4', { n: 5, tramos: 8 });
    // El respaldo, echado hacia atrás: piedra, tapiz verde y marco de oro, con la montañita arriba.
    m.en({ y: -18, z: -26, rx: -0.21 }, () => {
      const orla = (w, h, k) => { const l = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * (i / 24); l.push([Math.cos(a) * w, h + Math.sin(a) * w * k]); } return l; }, forma = (w, h, k) => { const f = new T.Shape(); f.moveTo(-w, 0); f.lineTo(w, 0); for (const [x, y] of orla(w, h, k)) f.lineTo(x, y); f.closePath(); return f; };
      m.placa(forma(47, 104, 0.62), 7, PIEDRA_R, { bisel: 1.2, z: -8 }).placa(forma(38, 102, 0.6), 2.4, V, { bisel: 1.4, z: 0.4 });
      const marco = (w, h, k, r, z) => m.tubo([[w, 2, z], [w, h * 0.5, z], ...orla(w, h, k).map(([x, y]) => [x, y, z]), [-w, h * 0.5, z], [-w, 2, z]], r, OR, { n: 8, tramos: 90 });
      marco(47, 104, 0.62, 2.1, 1); marco(39.4, 102, 0.6, 1.3, 2.6);
      for (let y = 30; y < 120; y += 15) for (let x = -30 + ((y / 15) % 2 > 1 ? 7.5 : 0); x <= 30; x += 15) if (Math.hypot(x, Math.max(0, y - 102) * 1.6) < 33) m.esfera(1.3, OR, { x, y, z: 3.6, n: 8 });
      // La montañita, de oro, coronando el respaldo.
      { const f = new T.Shape(); f.moveTo(-19, 0); for (const [x, y] of [[-5, 21], [3, 9], [8, 15], [20, 0]]) f.lineTo(x, y); f.closePath(); m.placa(f, 4, OR, { bisel: 1, y: 130, z: -6.6 }); }
      for (const l of [-1, 1]) m.torno([[0, 0], [5.4, 0], [6, 3], [3.6, 5], [4.6, 9], [6.2, 13], [4.6, 17.6], [1.4, 20.6], [0, 26]], OR, { x: 47 * l, y: 102, z: -4, n: 18 });
    });
    // Los brazos, que acaban en bola.
    for (const l of [-1, 1]) {
      m.bloque(13, 37, 40, P, { x: 37 * l, y: 1, z: -7, r: 2 }).bloque(15, 4, 45, V, { x: 37 * l, y: 21, z: -6, r: 1.8 }).bloque(15.6, 1.6, 46, OR, { x: 37 * l, y: 18.6, z: -6, r: 0.7 });
      m.esfera(6.6, OR, { x: 37 * l, y: 18.4, z: 17, n: 18 }).torno([[8, -1], [8.4, 0], [8, 1]], OR, { x: 37 * l, y: 18.4, z: 12, rx: Math.PI / 2, n: 20 });
    }
    return malla(m);
  },
  /** El martillo: cabeza cuadrada de cantos matados y mango corto de cuero. Se agarra por el mango (el origen) y la cabeza queda arriba. */
  martilloR(brilla = 0) {
    const m = new Modelo(), { metal, luz } = Modelo, H = metal('#4f5861', '#828c96', '#b3bcc4', '#f4f7f9'), HO = metal('#3d454d', '#69727b', '#939da6', '#dfe5e9');
    m.en({ y: 19.6 }, () => {
      const f = new T.Shape(), a = 8.2, c = 3; // el canto matado, como un ocho lados
      for (const [k, [x, y]] of [[-a + c, -a], [a - c, -a], [a, -a + c], [a, a - c], [a - c, a], [-a + c, a], [-a, a - c], [-a, -a + c]].entries()) f[k ? 'lineTo' : 'moveTo'](x, y);
      f.closePath();
      m.placa(f, 22, H, { bisel: 1.3, x: -11, ry: Math.PI / 2 });
      for (const l of [-1, 1]) m.bloque(1.6, 11.4, 11.4, HO, { x: 12.6 * l, r: 0.8 }).torno([[8.4, -0.9], [9.8, -0.5], [9.8, 0.5], [8.4, 0.9]], HO, { x: 7.6 * l, rz: Math.PI / 2, n: 8, ry: 0 });
      if (brilla) for (const l of [-1, 1]) m.tubo([[-4, 0, 10.2 * l], [-1.4, 3, 10.2 * l], [0.8, -2.2, 10.2 * l], [4, 1.4, 10.2 * l]], 0.7, luz('#bfe9ff', 2.2), { n: 6, tramos: 12 });
    });
    m.cil(3.1, 3.1, 3, HO, { y: 10, n: 14 }).cil(2.5, 2.6, 22, '#5a3820', { y: 0, n: 14 });
    for (let i = 0; i < 9; i++) m.torno([[2.3, -0.9], [3.15, -0.5], [3.15, 0.5], [2.3, 0.9]], i % 2 ? '#7a5230' : '#6a4526', { y: 7.6 - i * 2.2, rz: 0.12, n: 12 });
    m.torno([[0, -2.4], [2.6, -2], [3.6, 0], [2.8, 1.6], [0, 1.8]], HO, { y: -12, n: 14 });
    m.tubo([[0, -14, 0], [3.6, -17.4, 0.6], [2.6, -23, 1], [-2.6, -23, 1], [-3.6, -17.4, 0.6], [0, -14, 0]], 0.62, '#5a3820', { n: 6, tramos: 22 });
    return malla(m);
  },
  /** El café del rey: la taza de la casa, y una pajilla que le cabe entre las barras. */
  cafeR(paja = 1) {
    const m = new Modelo();
    m.en({ y: -7 }, () => {
      m.torno([[0, 0], [5.8, 0], [6.6, 0.8], [7, 6], [7.1, 13], [6.6, 13.5], [6, 13], [5.8, 10.8], [0, 10.8]], '#fff6e6', { n: 26 }).cil(6, 6, 0.4, '#5a3019', { y: 11.3, n: 22 });
      m.torno([[6.9, 0.4], [7.05, 0.8], [7.2, 2.2], [7, 2.4]], '#24603a', { n: 26 });
      const c = [[-4, 4.6], [-1, 9.4], [0.8, 6.8], [2, 8.2], [4.2, 4.6]];
      for (let i = 0; i < 4; i++) { const [a, b] = [c[i], c[i + 1]]; m.tubo([a, b].map(([x, y]) => [Math.sin(x / 7.2) * 7.25, y, Math.cos(x / 7.2) * 7.25]), 0.62, '#e8792b', { n: 6, tramos: 4 }); }
      m.tubo([[Math.sin(-4 / 7.2) * 7.25, 4.6, Math.cos(4 / 7.2) * 7.25], [0, 4.5, 7.3], [Math.sin(4.2 / 7.2) * 7.25, 4.6, Math.cos(4.2 / 7.2) * 7.25]], 0.55, '#e8792b', { n: 6, tramos: 8 });
      if (paja) { const l = [[2.6, 1.6, 1.6], [-0.6, 13, -0.4], [-2, 19.4, -1.6], [-4.4, 21.6, -4.4], [-8.2, 22.8, -8.4]]; m.tubo(l, 1.15, (_x, _y, _z, i) => (Math.floor(i / 21) % 2 ? '#d8402f' : '#fffaf0'), { n: 6, tramos: 34 }); }
    });
    return malla(m);
  },
  /** El pan largo, recién salido. */
  panR() { const m = new Modelo(); m.tubo([[-19, 0, 0], [0, 1.4, 0], [19, 0, 0]], (t) => 5.4 * Math.sin(Math.PI * (0.12 + 0.76 * t)) ** 0.6, ['#b8702f', '#efb869'], { n: 16, tramos: 22 }); for (const x of [-10, -3.4, 3.4, 10]) m.tubo([[x - 2.4, 5.2, -2.6], [x, 6.3, 0], [x + 2.4, 5.4, 2.6]], 0.9, '#ffe2ac', { n: 6, tramos: 6 }); return malla(m); },
};
function frascoR(m, c) {
  m.torno([[0, 0], [6.4, 0], [7.2, 1.4], [7.2, 12], [5.6, 15.4], [5.4, 17], [0, 17]], (_x, y) => (y < 11.4 ? c : '#dfeef0'), { n: 22 }).torno([[0, 21], [5.4, 21], [6.6, 20.4], [6.6, 17], [0, 16.6]].reverse(), '#c98a45', { n: 22 });
  m.bloque(8.4, 6, 0.8, '#fff4de', { y: 6.6, z: 6.9, r: 0.6 });
}
