// La rama de pino con sus piñas, del mismo tamaño y con la misma costura que las tiras de guirnaldas.js.
const pinos = () => repite(200, () => {
  const m = new Modelo(), W = 200, y = (x) => -2.2 - 0.9 * sin((x / W) * 2 * PI * 2) - 0.6 * sin((x / W) * 2 * PI * 5 + 2), V = ['#2f7f58', '#3b9468', '#256c4c', '#4aa877'];
  m.tubo(Array.from({ length: 41 }, (_, i) => { const x = -W / 2 + (W * i) / 40; return [x, y(x), 0]; }), 0.7, '#7d4a26', { n: 8, tramos: 120, tapas: false });
  // Las agujas, en ramitos que cuelgan a los dos lados.
  const ramito = (x, rz, L, c) => m.en({ x, y: y(x), rz, z: 0.4 }, () => {
    m.tubo([[0, 0, 0], [0.2, -L * 0.5, 0.2], [0, -L, 0]], 0.34, '#7d4a26', { n: 6, tramos: 8 });
    for (let i = 0; i < 9; i++) for (const l of [-1, 1]) m.en({ y: -L * (0.12 + i * 0.105), rz: l * 0.72, z: 0.2 + (i % 2) * 0.3 }, () => m.tubo([[0, 0, 0], [0, -4.6 + i * 0.26, 0.2]], (t) => 0.62 * (1 - t * 0.75), V[(c + i) % 4], { n: 6, tramos: 4 }));
  });
  const pina = (x, k) => m.en({ x, y: y(x) - 0.6, z: 1.4, s: k }, () => {
    m.tubo([[0, 0.8, 0], [0, -2, 0]], 0.4, '#6b4025', { n: 6, tramos: 4 });
    m.pon(new T.SphereGeometry(1, 18, 14).scale(3, 4.6, 3), '#7d4a28', { y: -6 });
    for (let f = 0; f < 6; f++) for (let i = 0; i < 9; i++) { const u = -0.78 + f * 0.31, r = 3 * Math.sqrt(1 - u * u), a = ((i + (f % 2) / 2) / 9) * 2 * PI; m.pon(new T.SphereGeometry(1, 8, 6).scale(1.05, 0.72, 0.6), f % 2 ? '#c98a50' : '#b5733f', { x: sin(a) * r, z: Math.cos(a) * r, y: -6 - u * 4.6, ry: a, rx: 0.5 }); }
  });
  for (const [x, rz, L, c] of [[-92, 0.42, 12, 0], [-83, -0.2, 14.5, 1], [-74, -0.62, 11, 2], [-44, 0.5, 11.5, 3], [-34, -0.1, 15, 0], [-25, -0.6, 11, 1], [8, 0.46, 12.5, 2], [17, -0.12, 14.6, 3], [27, -0.58, 11, 0], [57, 0.52, 11, 1], [66, 0.02, 15, 2], [76, -0.5, 12, 3]]) ramito(x, rz, L, c);
  pina(-59, 0.92); pina(-8, 1.05); pina(43, 0.88); pina(91, 1);
  return malla(m);
});
