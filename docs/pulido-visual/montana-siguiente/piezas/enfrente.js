
// ── La otra orilla se puebla mientras se sube la de aquí: casas, muelle, camino y luces, a los pies de la montaña que sigue. `n`: cuántas casas. ──
function poblada(alli, n) {
  const m = new Modelo(), v = new Modelo(), hal = [], az = semilla(31), TEJA = ['#2f7f78', '#256c69', '#3b9087'], P = ['#fbeedb', '#f2bd4c', '#7fcdb4', '#e98f6f', '#8fc3d8'];
  const casa = (f, R, y, l, i) => {
    const [x, z] = alli(f, R);
    m.en({ x, y, z, ry: -f + PI }, () => {
      m.bloque(l * 1.3, l * 0.66 + 14, l, P[i % 5], { y: l * 0.33 - 7, r: 0.2 });
      const t = new T.Shape(); t.moveTo(-l * 0.76, 0).lineTo(l * 0.76, 0).lineTo(0, l * 0.5).lineTo(-l * 0.76, 0);
      m.placa(t, l * 1.16, TEJA[i % 3], { y: l * 0.64, z: -l * 0.58 });
      for (const k of [-0.4, 0.4]) v.bloque(l * 0.22, l * 0.24, 0.4, '#ffdf9e', { x: l * k, y: l * 0.36, z: l * 0.51 });
      m.bloque(l * 0.24, l * 0.42, 0.5, '#6b4630', { y: l * 0.21, z: l * 0.51 });
    });
    if (i % 2 === 0) { const [a, b] = alli(f, R - l); hal.push([a, y + l * 0.6, b, l * 1.7]); }
  };
  const SITIOS = [[0.6, 455, 2.4], [0.565, 456, 2.4], [0.53, 455, 2.4], [0.655, 470, 7], [0.495, 456, 2.4], [0.62, 476, 8.4], [0.583, 477, 8.6], [0.46, 455, 2.4], [0.546, 477, 8.6], [0.51, 477, 8.6], [0.603, 498, 15], [0.565, 499, 15.4], [0.425, 456, 2.4], [0.475, 478, 8.8]];
  SITIOS.slice(0, n).forEach(([f, R, y], i) => casa(f, R, y, 9.6 + az() * 2, i));
  // El muelle, con su farol en la punta, y los faroles de la orilla.
  for (let i = 0; i < 9; i++) { const [x, z] = alli(0.69, 441 - i * 4.4); m.bloque(4.2, 0.7, 4.6, i % 2 ? '#a9804f' : '#b98f5c', { x, y: 1.9, z, ry: -0.69 }); m.cil(0.4, 0.4, 5, '#7a5a38', { x, y: 0, z, n: 6 }); }
  const farol = (f, R, y, r) => { const [x, z] = alli(f, R); m.cil(0.3, 0.42, 6, '#26364a', { x, y: y + 3, z, n: 8 }); v.esfera(1.1, '#ffd88a', { x, y: y + 6.6, z, n: 10 }); hal.push([x, y + 6.6, z, r]); };
  farol(0.69, 403, 2, 9);
  for (let i = 0; i < Math.min(9, n); i++) farol(0.4 + i * 0.033, 440, 4, 7);
  return [new T.Mesh(m.geometria(), mate()), new T.Mesh(v.geometria(), brillo({ vertexColors: true })), halos(hal, '#ffb45a', 0.9)];
}
