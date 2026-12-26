// ── Las cosas de la gente del mundo remendado. Este texto entra en utileria.js: todo en medidas de oso (100 = su altura). ──
const MADR = '#9a6234', MADO = '#6f4322', { mezcla: mezR } = { mezcla: (a, b, t) => a + (b - a) * t };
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
  frascoR(c = '#e2a23a') { const m = new Modelo(); m.en({ y: -11 }, () => frascoR(m, c)); return malla(m); },
  /** El pan largo, recién salido. */
  panR() { const m = new Modelo(); m.tubo([[-19, 0, 0], [0, 1.4, 0], [19, 0, 0]], (t) => 5.4 * Math.sin(Math.PI * (0.12 + 0.76 * t)) ** 0.6, ['#b8702f', '#efb869'], { n: 16, tramos: 22 }); for (const x of [-10, -3.4, 3.4, 10]) m.tubo([[x - 2.4, 5.2, -2.6], [x, 6.3, 0], [x + 2.4, 5.4, 2.6]], 0.9, '#ffe2ac', { n: 6, tramos: 6 }); return malla(m); },
};
function frascoR(m, c) {
  m.torno([[0, 0], [6.4, 0], [7.2, 1.4], [7.2, 12], [5.6, 15.4], [5.4, 17], [0, 17]], (_x, y) => (y < 11.4 ? c : '#dfeef0'), { n: 22 }).torno([[0, 21], [5.4, 21], [6.6, 20.4], [6.6, 17], [0, 16.6]].reverse(), '#c98a45', { n: 22 });
  m.bloque(8.4, 6, 0.8, '#fff4de', { y: 6.6, z: 6.9, r: 0.6 });
}
