// El corazón de luz (borrador): la montaña partida por una grieta, de la cumbre a la falda, forrada de cristales por dentro. Se encienden de abajo hacia arriba, hasta donde va «Tú».
const FORMA = (() => {
  const { hypot, abs } = Math;
  // Dos hojas de piedra, la de la bandera más alta, y los contrafuertes que las sostienen.
  const PICOS = [
    pico(13.6, -5, 59, [[-4, 2.3], [48, 1.42], [104, 1.14], [152, 1.22], [205, 1.5], [270, 1.5], [325, 1.7]]), pico(38, -7, 52.6, [[12, 1.24], [62, 1.16], [112, 1.2], [168, 2.4], [230, 1.6], [292, 1.4]]),
    pico(3.4, 0, 46, [[20, 1.5], [84, 1.5], [140, 1.6], [196, 1.9], [270, 1.3]]), pico(-3.4, 4, 35.5, [[20, 1.2], [84, 1.3], [140, 1.4], [196, 1.7], [270, 1.3]]), pico(47, -3, 42.4, [[8, 1.7], [66, 1.4], [120, 1.6], [180, 1.5], [270, 1.5]]), pico(-14, 1, 27.5, [[30, 0.9], [92, 1.1], [158, 1.0], [214, 1.1], [280, 1]]), pico(53, -1, 34, [[0, 1.12], [58, 1.05], [118, 1.2], [180, 1.1], [270, 1.1]]), pico(68, -2, 21.5, [[10, 0.85], [80, 0.9], [150, 1], [270, 0.9]]),
    pico(26, -15, 27, [[0, 0.5], [90, 0.8], [180, 0.5], [270, 1.2]]),
    pico(9, 19, 30.5, [[20, 1.5], [82, 1.05], [140, 1.2], [200, 1.4], [270, 0.8]]), pico(43, 18, 28.5, [[-6, 1.1], [62, 1.0], [118, 1.12], [184, 1.5], [270, 0.8]]),
  ];
  const cerro = (x, z) => { let h = -99; for (const p of PICOS) h = Math.max(h, p(x, z)); return h; };
  /** La grieta: por dónde va, lo que abre y hasta dónde entra, según lo alto. */
  const eje = tabla([[4, 27.4], [12, 28], [18, 28], [23, 26.6], [28, 25.6], [33, 26.6], [38, 26], [43.5, 27.2], [49, 26.6], [55, 27.4], [62, 27.4]]), abre = tabla([[6, 5], [12, 7.4], [20, 9.6], [28, 10], [36, 9.4], [44, 8.8], [50, 8.6], [58, 9.4], [64, 10]]), fondo = tabla([[8, 2], [14, -2], [20, -8], [25, -20], [28, -60]]);
  // Entra un poco hacia la derecha: así se le ve el fondo igual desde el monitor que desde el teléfono.
  const boca = tabla([[10, 34], [24, 24], [36, 14], [44, 8], [52, 2]]), medio = (y, z) => eje(y) + 0.36 * tope((33 - y) / 9) * tope(boca(y) - z, 0, 40);
  const grieta = (x, y, z) => {
    const f = fondo(y), w = abre(y) * (0.5 + 0.5 * tope((z - f) / 17)) + (ruido(y * 0.34, x > medio(y, z) ? 3 : 8) - 0.5) * 2.2;
    return Math.max((abs(x - medio(y, z)) - w) * 0.84, (f - z) * 0.74, 9.4 - y);
  };
  const monte = (x, y, z) => (y - cerro(x, z)) * 0.62 + ruido3(x, y, z, 0.12) * 2 + ruido3(x, y, z, 0.42) * 0.7;
  const cuerpo = (x, y, z) => { const a = monte(x, y, z); if (a > 6) return a; return resta(a, grieta(x, y, z), 0.5); };
  /** El borde de la grieta de ese lado, a esa altura: ahí se apoya un puente. */
  const orilla = (y, s) => { for (let x = eje(y) + s * 2; abs(x - 26) < 30; x += s * 0.25) { const z = frenteDe(monte, x, y + 0.6); if (z != null && grieta(x, y + 0.6, z) > 1.3 && grieta(x, y + 4, z - 1) > 0.6) return x + s * 0.5; } throw new Error(`la grieta no tiene borde a ${y}`); }, puente = (y0, y1, s) => [[orilla(y0, -s), y0, 'puente'], [orilla(y1, s), y1, 'rama']];
  const P = pegados(cuerpo, [
    [10.6, 14], [14.4, 14.8], ...puente(15.8, 18.4, 1), [43.4, 19.6], [47, 20.6], [49.4, 21.6], [47.4, 22.8], [42.6, 23.8], ...puente(25, 27.2, -1),
    [9, 28], [4.2, 29.2], [-0.4, 30.8], [-1.4, 32.2], [2.6, 33.8], [7.6, 35.6], [12.4, 37.2], ...puente(38.4, 41.2, 1), [39.4, 43], [39.6, 44.2], ...puente(45, 47.6, -1), [14.6, 48.4], [13.2, 49.6], [12, 50.6], [14.6, 51.6],
  ]);
  void hypot;
  return {
    losas: [], alza: 0.12, talud: 1.5, suyo: { cuerpo, monte, grieta, medio, eje, abre, fondo, cerro },
    claros: [[26, 26, 20, 1.5], [26, 42, 9, 1]],
    suelo(x, z, hoy) { return Math.max(-suave(-hoy, -13.4, 2.4), Math.min(12.5, cerro(x, z) - 3)); },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-11.4, 55.4], [-5, 50.6], [1.4, 47], [6, 43], ...P],
    rellanos: { cabana: [-5.4, 42, 4, 2.2, 1.4], torre: [6.4, 18.6, 2.6, 0.8, 1.3], cumbre: [14.6, 0, 3.2, 0.8, 1.3], osos: [44, 6, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 28.8, cumbre: 51.8, osos: 38 }, sueltos: ['torre', 'cumbre', 'osos'],
    rioAlto: [[27.6, 26], [27.8, 31], [27.4, 36], [26.8, 41], [26.2, 46], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
