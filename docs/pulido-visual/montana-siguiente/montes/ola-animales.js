// ── Los animales del puerto helado. Este texto entra en animales.js, antes de HACER: medidas en centésimas de su alto, el frente hacia +z y los pies en y = 0. ──
/** La foca: gris de hielo, con la panza clara y sus pecas. Está echada, mira, y a ratos aplaude con las aletas. Anda a panzazos. */
function focaDeAqui({ obj, pieza }, { cria = false } = {}) {
  const G = cria ? '#eef1ee' : '#8da7b6', O = cria ? '#a9b9c2' : '#6c8799', P = cria ? '#fffdf6' : '#f6ecd8', PIEL_ = (_x, y, z) => mezclaColor(G, P, paso(-4, 4, z < -8 ? 9 - y : 9 - y + (z + 8) * 1.32));
  const cola = pieza(obj, [0, 20, -52], (m) => {
    m.tubo([[0, 22, -44], [0, 17, -72], [0, 13, -96], [0, 14, -110]], (t) => mezcla(19, 6.5, t ** 0.8), PIEL_, { n: 26, tramos: 26 });
    bola(m, G, 0, 22, -44, 19.6, 19.6, 19.6); bola(m, G, 0, 14, -110, 7.2, 7.2, 7.6);
    for (const l of [-1, 1]) m.en({ x: 3 * l, y: 13, z: -106, ry: 0.5 * -l, rx: -1.5 }, () => hoja(m, 31, [[0, 4], [0.4, 9.4], [0.8, 9], [0.94, 5], [1, 0]], 3, O, { n: 12 }));
  });
  const cuerpo = pieza(obj, [0, 22, -40], (m) => {
    m.tubo([[0, 23, -56], [0, 26, -34], [0, 29, -8], [0, 38, 13], [0, 53, 22]], tabla([[0, 21], [0.3, 27], [0.6, 30], [0.84, 25], [1, 19]]), PIEL_, { n: 44, tramos: 44 });
    bola(m, G, 0, 23, -55, 21.9, 21.9, 23.5, { n: 28, k: 20 }); bola(m, P, 0, 53, 22.6, 19.3, 18, 19);
    // Las pecas del lomo, hundidas en la piel.
    if (!cria) m.sin(() => { for (const [x, y, z, r] of [[-15, 48, -30, 5], [12, 51, -22, 6], [-6, 55.4, -12, 4], [19, 45, -40, 4], [-21, 46, -8, 4.6], [4, 50.6, -40, 5], [20, 50, -4, 3.6], [-9, 49, -46, 3.4]]) bola(m, O, x * 0.97, y - 1.5, z, r, 1.7, r * 1.1, { rz: -x * 0.03, n: 14, k: 9 }); });
  });
  const cabeza = pieza(cuerpo, [0, 56, 22], (m) => {
    const cara = enBola(0, 74, 27, 27, 24.6, 25);
    bola(m, G, 0, 74, 27, 27, 24.6, 25, { n: 32, k: 22 });
    for (const l of [-1, 1]) bola(m, P, 7.6 * l, 65.4, 45, 10.6, 8.8, 9.6, { n: 20, k: 14 });
    bola(m, P, 0, 60.6, 44, 7.4, 5.6, 7);
    m.sin(() => { bola(m, TINTA, 0, 71.6, 53.2, 4.9, 3.5, 3, { n: 14, k: 10 }); bola(m, '#ffffff', -1.5, 73.4, 55, 1.4, 0.7, 0.6, { n: 8, k: 6 }); });
    for (const l of [-1, 1]) {
      m.sin(() => { for (const [x, y] of [[9, 67], [12.6, 64.6], [9.6, 62]]) bola(m, '#8a7a6c', x * l, y, 54.4 - (x - 9) * 0.7, 0.95, 0.95, 0.6, { n: 6, k: 5 }); });
      for (const [y, d] of [[67, 3], [63.4, -1]]) m.sin(() => m.tubo([[14 * l, y, 51], [21 * l, y + d * 0.5, 50], [27 * l, y + d, 46]], (t) => mezcla(0.55, 0.22, t), '#fffaf0', { n: 4, tramos: 6 }));
      linea(m, [[0, 65, 54.6], [2.6 * l, 62.4, 53.8], [6.4 * l, 62.2, 53.6]], 0.62);
      rubor(m, 19 * l, 66.6, cara(19, 66.6) + 0.4, 0.85 * l);
      m.sin(() => bola(m, O, 8 * l, 94, cara(8, 94), 4, 2.4, 1.6, { rx: -0.8, n: 9, k: 6 }));
    }
  });
  const ojos = pieza(cabeza, [0, 79, 48], (m) => { for (const l of [-1, 1]) ojo(m, 11.4 * l, 79, enBola(0, 74, 27, 27, 24.6, 25)(11.4, 79) - 0.4, 5.2, 0.42 * l); });
  const aletas = [-1, 1].map((l) => pieza(cuerpo, [22 * l, 32, 12], (m) => m.en({ x: 21 * l, y: 31, z: 12, rz: (Math.PI - 0.78) * -l, rx: -0.35 }, () => hoja(m, 37, [[0, 6], [0.24, 10], [0.62, 10.6], [0.9, 6], [1, 0]], 3.6, O, { n: 14 }))));
  /** `anda` y `zanco`: a panzazos; `salto`: cada brinco de la cría; `calla`: 0 cuando llama y aplaude; `escarba`: se rasca con las aletas. */
  return (t, f, { anda = 0, zanco = 0, salto = 0, calla = 1, escarba = 0 } = {}) => {
    const r = rato(t, f, 11, 3.4), k = Math.max(cria ? 0 : paso(0, 0.18, r) * (1 - paso(0.82, 1, r)) * (1 - anda), 1 - calla, 0.7 * escarba), w = zanco * 2 * Math.PI, s = Math.sin(w), palma = Math.abs(Math.sin(t * 7.4)), i = salto ? Math.sin(2 * Math.PI * salto) : 0;
    cuerpo.rotation.x = -0.2 * k - 0.1 * anda * (0.5 + 0.5 * s) - 0.3 * i;
    cuerpo.scale.y = 1 + 0.016 * Math.sin(t * 1.7 + f);
    cola.rotation.x = 0.16 * anda * (0.5 + 0.5 * Math.sin(w - 1.5));
    cola.rotation.y = 0.16 * Math.sin(t * 1.1 + f) * (1 - anda);
    cabeza.rotation.set(-0.1 * k + 0.08 * anda * s + 0.04 * Math.sin(t * 0.9 + f), 0.5 * otea(t, f, 4.6) * (1 - k) * (1 - 0.7 * anda), 0.12 * otea(t, f + 3, 6) * (1 - anda));
    aletas.forEach((a, i) => { const l = i ? 1 : -1; a.rotation.set(-1.05 * k - 0.5 * anda * s, 0, l * (0.62 - 0.5 * palma) * k * -1); });
    parpadea(ojos, t, f);
  };
}
/** El frailecillo: espalda negra, cara blanca y el pico de colores. Camina de lado a lado, pica y sacude las alas. */
function frailecilloDeAqui({ obj, pieza }) {
  const N = '#27303f', B = '#fffaf0', NAR = '#f07b2c';
  const pies = [-1, 1].map((l) => pieza(obj, [9 * l, 18, 0], (m) => { m.tubo([[9 * l, 19, -1], [9 * l, 3, 1]], 2.5, NAR, { n: 9, tramos: 4 }); m.en({ x: 9 * l, y: 1.6, z: 7 }, () => bola(m, NAR, 0, 0, 0, 8, 1.9, 10, { n: 16, k: 8 })); }));
  const cuerpo = pieza(obj, [0, 16, 0], (m) => {
    m.torno(suave([[0, 12], [15, 14], [25, 26], [26.4, 42], [21, 58], [15, 68], [0, 72]], 26), N, { sz: 0.94, n: 34 });
    bola(m, B, 0, 39, 6.6, 21.4, 25.4, 19.8, { n: 28, k: 20 });
    m.en({ y: 21, z: -21, rx: -2.1 }, () => hoja(m, 17, [[0, 8], [0.5, 9], [0.9, 6], [1, 0]], 3, N, { n: 10 }));
  });
  const cabeza = pieza(cuerpo, [0, 64, 0], (m) => {
    bola(m, N, 0, 77, 0, 23, 22, 21.6, { n: 30, k: 20 });
    for (const l of [-1, 1]) bola(m, B, 10.6 * l, 75.6, 7.6, 12.4, 13.8, 13.6, { ry: 0.5 * l, n: 22, k: 16 });
    // El pico, alto y aplastado: base de pizarra, un filo crema y la punta naranja.
    m.en({ y: 73.4, z: 14, rx: Math.PI / 2 + 0.16, sx: 0.56 }, () => m.torno([[0, 0], [12.6, 1], [12.2, 8]], '#5c7c99', { n: 22 }).torno([[12.6, 7.6], [12.4, 11]], '#ffe2a0', { n: 22 }).torno([[12.4, 11], [11.2, 17], [7.6, 23.4], [3, 27.4], [0, 28.4]], NAR, { n: 22 }));
    for (const l of [-1, 1]) { m.sin(() => bola(m, '#ffb03a', 7.6 * l, 66.2, 19.6, 3, 3, 2.4, { n: 10, k: 8 })); rubor(m, 17.4 * l, 69.6, 17.4, 0.95 * l, 3); }
  });
  const ojos = pieza(cabeza, [0, 81, 17], (m) => { for (const l of [-1, 1]) ojo(m, 10.6 * l, 81.4, 18.4, 3.9, 0.62 * l); });
  const alas = [-1, 1].map((l) => pieza(cuerpo, [23 * l, 57, 0], (m) => m.en({ x: 22 * l, y: 58, z: -1, rz: (Math.PI - 0.16) * -l }, () => hoja(m, 37, [[0, 6], [0.2, 11], [0.55, 11.6], [0.86, 6], [1, 0]], 3.4, N, { ry: 1.35 * l, n: 14 }))));
  return (t, f, { anda = 0, zanco = 0, pica: come, canta = 0, bana = 0 } = {}) => {
    const w = zanco * 2 * Math.PI, u = rato(t, f, come === undefined ? 8 : 3.4, 2.4), k = (u ? paso(0, 0.2, u) * (1 - paso(0.8, 1, u)) : 0) * (come ?? 1) * (1 - anda), v = rato(t, f + 4.6, 12, 1.7), bate = Math.max(bana, paso(0, 0.2, v) * (1 - paso(0.8, 1, v)) * (1 - anda) * (1 - k));
    cuerpo.rotation.set(0.5 * k * (0.86 + 0.14 * Math.cos(t * 15)) - 0.12 * canta - 0.06 * bate, 0, 0.13 * anda * Math.sin(w));
    cuerpo.scale.y = 1 + 0.014 * Math.sin(t * 2.2 + f);
    cabeza.rotation.set(0.55 * k - 0.3 * canta, 0.75 * otea(t, f, 3.4) * (1 - k) * (1 - 0.8 * anda), 0.16 * otea(t, f + 2, 5) * (1 - k) - 0.09 * anda * Math.sin(w));
    alas.forEach((a, i) => { const l = i ? 1 : -1; a.rotation.z = l * (0.03 + 0.05 * anda * Math.abs(Math.sin(w)) + bate * (0.6 + 0.5 * Math.sin(t * 17))); });
    pies.forEach((p, i) => { p.rotation.x = 0.55 * anda * Math.sin(w + (i ? Math.PI : 0)); });
    parpadea(ojos, t, f);
  };
}
