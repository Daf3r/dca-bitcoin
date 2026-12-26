// ── La escuela de la ceiba (se cose en escuela.js): una raíz grande la abraza por encima del tejado, con sus bejucos, sus hongos y tres nidos de luz ──
function raizDeLaEscuela(m, v, hal, W, D, H) {
  // Una sola raíz la abraza: sube por la izquierda, corre por la cumbrera, detrás de la campana, y baja por la derecha. Otra, del cerro, llega por detrás y se le une arriba. Dejan libres la puerta, las ventanas, la campana y el mural.
  const en = (x, z, d) => [x, altura(...deEscuela(x, z)) - PISO_E + d, z], IZQ = [en(-8.2, 2.3, -0.7), en(-7.0, 2.6, 0.05), en(-5.9, 2.35, 0.14), en(-4.95, 2.75, 0.4), [-4.62, 1.2, 2.9], [-4.72, 2.6, 2.95], [-4.0, 4.05, 2.45], [-3.4, 5.15, 1.25]], DER = [[3.4, 5.05, 1.2], [4.0, 3.9, 2.4], [4.42, 2.5, 2.8], [4.3, 1.1, 2.75], en(4.5, 3.3, 0.35), en(5.1, 4.4, 0.1), en(5.7, 5.3, 0.04), en(6.6, 6.0, -0.6)];
  raizC_(m, [...IZQ, [-2.75, 5.95, 0.15], [-1.7, 6.3, -0.6], [0, 6.35, -0.95], [1.7, 6.2, -0.65], [2.7, 5.85, 0.12], ...DER], (t) => 0.27 + 0.3 * Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.92)) ** 0.8 * (1 - 0.22 * t), { n: 13, tramos: 108, semi: 4, musgo: 1 });
  raizC_(m, [en(-3.6, -6.2, -1), [-3.3, 2.6, -4.2], [-2.9, 5.0, -1.9], [-2.3, 6.0, -0.55], [-1.2, 6.2, -0.7]], (t) => 0.8 - 0.45 * t, { n: 11, tramos: 26, semi: 12, musgo: 1 });
  // Las hijas: dos delgadas que se apartan sobre la palma.
  raizC_(m, [[-2.85, 5.6, 0.45], [-2.45, 4.85, 1.35], [-2.6, 4.1, 2.25], [-2.35, 3.62, 2.82], [-2.4, 3.2, 2.86]], (t) => 0.2 * (1 - 0.75 * t), { n: 7, tramos: 18, semi: 9, musgo: 1 }); raizC_(m, [[3.0, 5.5, 0.4], [2.6, 4.8, 1.3], [2.75, 4.0, 2.3], [2.5, 3.5, 2.84]], (t) => 0.17 * (1 - 0.75 * t), { n: 7, tramos: 16, semi: 15, musgo: 1 });
  // Repisas de hongo por donde sube.
  for (const [x, y, z, s] of [[-3.75, 4.75, 2.3, 0.56], [-4.85, 3.3, 3.2, 0.44], [-4.9, 1.95, 3.15, 0.34], [4.45, 3.35, 3.0, 0.42], [3.5, 5.15, 1.45, 0.36]]) m.torno([[0, 0.02], [0.62, 0], [0.98, 0.05], [1, 0.14], [0.8, 0.4], [0.42, 0.58], [0, 0.64]], (_x, q) => (q < 0.05 * s ? '#f8e6c6' : q < 0.28 * s ? '#f0a052' : '#e07a36'), { x, y, z, s, n: 14 });
  // Bejucos en el alero, sin tapar la campana ni las ventanas.
  for (const [x, L] of [[-3.55, 0.75], [-2.05, 0.5], [2.1, 0.55], [3.6, 0.85]]) { const y = 3.5, z = 2.78; m.tubo([[x, y + 0.2, z - 0.1], [x + 0.05, y - L * 0.5, z + 0.08], [x, y - L, z + 0.04]], 0.03, '#5a8b40', { n: 4, tramos: 4, tapas: false }); for (let i = 0; i < 4; i++) m.esfera(0.12, ['#5f9a3f', '#7fae4c', '#96c25a'][i % 3], { x: x + (i % 2 ? 0.1 : -0.1), y: y - (L * (i + 0.5)) / 4, z: z + 0.1, sy: 0.55, n: 6, m: 4 }); }
  // El nido de luz, como los del árbol, colgado de la raíz de la derecha.
  for (const [x, y, z] of [[5.05, 2.75, 3.05]]) {
    m.tubo([[x - 0.75, y + 1.05, z - 0.45], [x - 0.35, y + 1.12, z - 0.15], [x, y + 0.85, z], [x, y + 0.5, z]], (t) => 0.06 - 0.03 * t, '#8a6a42', { n: 5, tramos: 7, tapas: false }).torno([[0.3, 0.02], [0.34, 0.1], [0.24, 0.32], [0.08, 0.5], [0, 0.5]], ['#a87a3c', '#e0ba74'], { x, y, z, n: 10 }).torno([[0, -0.5], [0.16, -0.48], [0.28, -0.36], [0.3, -0.3]], '#b98a48', { x, y, z, n: 10 });
    for (let i = 0; i < 6; i++) { const a = i * 1.047; m.tubo([[x + cos(a) * 0.29, y - 0.32, z + sin(a) * 0.29], [x + cos(a) * 0.35, y - 0.12, z + sin(a) * 0.35], [x + cos(a) * 0.31, y + 0.06, z + sin(a) * 0.31]], 0.026, '#a87a3c', { n: 4, tramos: 2, tapas: false }); }
    v.esfera(0.25, '#fff3d0', { x, y: y - 0.12, z, sy: 1.05, n: 10 }); const [a, b] = deEscuela(x, z); hal.push([a, PISO_E + y - 0.12, b, 2.8]);
  }
  for (const [x, z, s] of [[-6.9, 3.6, 1.0], [5.6, 3.4, 0.8]]) { const [a, b] = deEscuela(x, z); m.en({ x, y: altura(a, b) - PISO_E, z }, () => { for (let i = 0; i < 7; i++) { const g = i * 0.9; m.tubo([[0, 0, 0], [cos(g) * 0.35 * s, 0.5 * s, sin(g) * 0.35 * s], [cos(g) * 0.85 * s, 0.34 * s, sin(g) * 0.85 * s]], (t) => 0.09 * s * (1 - 0.8 * t) * (t < 0.1 ? 0.5 : 1), i % 2 ? '#4f9a48' : '#6fb552', { n: 4, tramos: 5, tapas: false, sy: 1 }); } }); }
  void W; void D; void H;
}
