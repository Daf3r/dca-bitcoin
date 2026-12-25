    const L = 5.6, B = 3, BX = CX + ISLA[0] * 1.7, BZ = CZ + ISLA[1] * 1.7, k = 18, medio = (t) => B * (1 - (t > 0 ? 0.96 : 0.4) * max(0, (Math.abs(t) - 0.3) / 0.7) ** (t > 0 ? 1.75 : 2)), fuera = (x, b) => [BX + ISLA[0] * x - ISLA[1] * b, BZ + ISLA[1] * x + ISLA[0] * b];
    // Los postes de la borda: de la popa a la proa por un lado y de vuelta por el otro; la popa queda abierta para subir.
    const TS = [-0.99, -0.74, -0.48, -0.2, 0.08, 0.34, 0.58, 0.78, 0.93], lado = (s) => TS.map((t) => fuera(t * L, s * medio(t) * 0.95)), pts = [...lado(1), ...lado(-1).reverse()];
    m.en({ x: BX, y: Y, z: BZ, ry: Math.atan2(-ISLA[1], ISLA[0]) }, () => {
      m.en({ rx: PI }, () => casco(m, L, B, 2.1, '#3fa9a5', '#2a7f80', 1, { filas: 6, cubierta: '#a86a44', timon: false, arrufo: 0.02, lanza: 0.5 }));
      // La cubierta, de tablas a lo largo.
      for (let i = 0; i < 19; i++) { const b = (i - 9) * 0.3, q = 1 - (Math.abs(b) + 0.16) / B, x1 = L * (0.3 + 0.7 * (max(0, q) / 0.96) ** (1 / 1.75)) - 0.1, x0 = -L * (0.3 + 0.7 * Math.min(1, (max(0, q) / 0.4) ** 0.5)) + 0.04; m.bloque(x1 - x0, 0.06, 0.27, ['#d8b083', '#cf9f70', '#e2b88a', '#c79a6a'][(i * 7) % 4], { x: (x0 + x1) / 2, y: 0.02, z: b, r: 0.02 }); }
      // La borda: postes claros con su anillo, un pasamano de madera y un cabo.
      for (const s of [-1, 1]) {
        const p = TS.map((t) => [t * L, s * medio(t) * 0.95]);
        for (const [x, z] of p) m.torno([[0, 0], [0.13, 0], [0.13, 0.07], [0.085, 0.14], [0.08, 0.78], [0, 0.8]], CAL, { x, y: 0.03, z, n: 12 }).cil(0.092, 0.092, 0.16, ROJO, { x, y: 0.55, z, n: 12 });
        m.tubo(p.map(([x, z]) => [x, 0.86, z]), 0.085, '#7a4a32', { n: 7, tramos: 30 }); for (let i = 1; i < p.length; i++) cabo(m, [p[i - 1][0], 0.48, p[i - 1][1]], [p[i][0], 0.48, p[i][1]], 0.07, 0.03);
        // Los puntales que lo tienen derecho en la arena, y los obenques.
        m.tubo([[-3.2, -0.35, s * 2.95], [-3.4, -1.5, s * 4.1]], 0.11, '#7a4a32', { n: 7, tramos: 1 });
        for (const a of [0.9, 1.7]) m.tubo([[2.3, 5.9, 0], [a, 0.86, s * medio(a / L) * 0.97]], 0.035, CUERDA, { n: 5, tramos: 1, tapas: false });
      }
      // El mástil con su vela cuadrada, tendida; el bauprés y su cabo.
      m.cil(0.2, 0.11, 7.4, ['#7a4a32', '#c98a5a'], { x: 2.3, y: 3.7, n: 11 }).esfera(0.17, ORO, { x: 2.3, y: 7.5, n: 12 }); for (const y of [1.2, 2.5]) m.cil(0.21, 0.21, 0.26, CUERDA, { x: 2.3, y, n: 11 });
      m.cil(0.09, 0.09, 5.3, '#7a4a32', { x: 2.12, y: 6.45, rx: PI / 2, n: 8 }).cil(0.07, 0.07, 5.0, '#7a4a32', { x: 2.12, y: 3.06, rx: PI / 2, n: 8 });
      for (let i = 0; i < 6; i++) lamina(m, 10, 3, (u, w) => { const v = (i + 1 - w) / 6, b = (u - 0.5) * 2; return [2.16 + 0.85 * sin(PI * v) ** 0.8 * (1 - b * b * 0.75), 6.38 - v * 3.24, b * (2.3 + 0.12 * v)]; }, i % 2 ? '#fff1da' : '#f7c65b', 0.03);
      m.tubo([[L - 0.9, -0.05, 0], [L + 2.1, 1.25, 0]], (t) => 0.16 - 0.07 * t, ['#7a4a32', '#c98a5a'], { n: 9, tramos: 2 }).esfera(0.13, ORO, { x: L + 2.15, y: 1.28, n: 10 }); m.tubo([[2.3, 7.2, 0], [L + 2.05, 1.32, 0]], 0.032, CUERDA, { n: 5, tramos: 1, tapas: false });
      lamina(m, 8, 3, (u, w) => [2.3 - u * 0.25, 7.42 - w * 0.55 * (1 - u * 0.8) - u * 0.12, 0.05 + u * 1.5 + sin(u * 5) * 0.05], ROJO, 0.02);
      // La pasarela, un barril y un cabo enrollado.
      m.en({ x: -L + 0.02, y: 0.02, rz: 0.335 }, () => { for (let i = 0; i < 6; i++) m.bloque(0.37, 0.09, 1.7, ['#d8b083', '#cf9f70', '#e2b88a'][i % 3], { x: -0.2 - i * 0.4, y: 0, r: 0.03 }); for (const s of [-0.7, 0.7]) m.bloque(2.4, 0.14, 0.12, '#7a4a32', { x: -1.2, y: -0.1, z: s, r: 0.03 }); });
      m.torno([[0, 0], [0.27, 0], [0.34, 0.32], [0.28, 0.66], [0, 0.64]], '#a86a44', { x: -4.35, y: 0.05, z: -1.65, n: 14 }); for (const y of [0.16, 0.54]) m.pon(new T.TorusGeometry(0.305, 0.03, 5, 18).rotateX(PI / 2), ORO, { x: -4.35, y: y + 0.05, z: -1.65 });
      for (let i = 0; i < 3; i++) m.pon(new T.TorusGeometry(0.26 - i * 0.03, 0.055, 6, 20).rotateX(PI / 2), CUERDA, { x: -3.5, y: 0.1 + i * 0.09, z: -1.9 });
    });
    // La rosa de los vientos, pintada en la cubierta.
    m.cil(1.2, 1.2, 0.05, AZUL, { x: CX, y: Y + 0.045, z: CZ, n: 40 });
    for (const [q, r, w, t] of [[1, 0.86, 0.18, ORO], [0, 1.1, 0.22, CAL]]) for (let i = 0; i < 4; i++) for (const l of [-1, 1]) { const f = new T.Shape().moveTo(0, 0).lineTo(l * w, w).lineTo(0, r).lineTo(0, 0); m.placa(f, 0.02 + (1 - q) * 0.012, l > 0 ? t : q ? '#d8973a' : ROJO, { x: CX, y: Y + 0.07, z: CZ, rx: -PI / 2, rz: (i * PI) / 2 + (q * PI) / 4 }); }
    // En los dos postes de la entrada, un fanal.
    for (const [x, z] of [pts[0], pts.at(-1)]) { paloDeOrilla(m, x, Y, z, 1.3, 0.09); fanal(m, v, x, Y + 1.76, z, 1); c.hal(x, Y + 1.78, z, 1.4); }
    // De noche, un farol colgado del mástil alumbra la vela.
    { const [a, b] = fuera(2.12, 0.75); fanal(m, v, a, Y + 2.42, b, 0.9); m.cil(0.022, 0.022, 0.3, CUERDA, { x: a, y: Y + 3, z: b, n: 4 }); c.hal(a, Y + 2.42, b, 1.6); c.lamp(a, Y + 3.9, b + 0.6, 6); }
