// La piedra negra: un volcán ancho con la boca rota hacia quien mira. Dentro, la laguna; la rebosa por la mella. El camino rodea la boca.
const FORMA = (() => {
  const { hypot, atan2, PI, exp } = Math, CX = 27, CZ = -6, RX = 21, RZ = 15;
  // Lo alto del borde según el rumbo, en grados: 0, a la derecha; 90, hacia quien mira (la mella); 180, a la izquierda (la cumbre); 270, al fondo.
  const BORDE = [[0, 50], [24, 47], [42, 41.5], [56, 40], [64, 31], [78, 29.4], [96, 29.4], [107, 32], [117, 40], [138, 45], [152, 48], [166, 54], [186, 59], [204, 55], [228, 50], [262, 47], [296, 46.4], [326, 50], [344, 52], [360, 50]];
  const borde = (g) => { let i = 0; while (g > BORDE[i + 1][0]) i++; const [a, u] = BORDE[i], [b, v] = BORDE[i + 1]; return mezcla(u, v, paso(0, 1, (g - a) / (b - a))); };
  const volcan = (x, z) => {
    const u = (x - CX) / RX, v = (z - CZ) / RZ, q = hypot(u, v) || 0.001, a = atan2(v, u), g = ((a * 180) / PI + 360) % 360, L = hypot(x - CX, z - CZ), d = L * (1 - 1 / q), cu = u / q, cv = v / q;
    const y = borde(g) + (fbm(cu * 6 + 3, cv * 6, 2) - 0.5) * 3.4 * (g > 60 && g < 110 ? 0.1 : 1);
    if (d <= 0) return Math.max(26.5, y + d * 4.6 + (fbm(x * 0.4, z * 0.4, 2) - 0.5) * 2.4 * paso(0, -1.5, d));
    // Por fuera: muy tendido abajo y empinado arriba, con costillas de lava que bajan desde el borde.
    const costilla = 1 - Math.abs(fbm(cu * 4.6 + 9, cv * 4.6 + d * 0.012, 2) - 0.5) * 5, mella = paso(58, 70, g) * paso(114, 102, g);
    const h = y - (y - 7) * (1 - exp(-d / 23)) + Math.max(-0.6, costilla) * Math.min(3.6, d * 0.26) + (fbm(x * 0.16, z * 0.16, 3) - 0.5) * 3.2 * tope(d / 6);
    return mezcla(h, y - Math.min(12.6, d * 6) - Math.max(0, d - 3) * 0.1, mella);
  };
  const losas = [
    // Los dos cuernos y los dientes del borde.
    losa(6, -8.4, 5.2, 5.6, 60.4, { n: 9, s: 3, w: 5, b: 0.6, tuerce: 0.14 }), losa(1.6, -12, 3.4, 3, 55, { s: 5, w: 4, b: 0.4 }),
    losa(49.4, -8.4, 4.4, 4, 54.6, { s: 11, w: 4.6, b: 0.4, cae: [0.3, 0] }), losa(45, -14.8, 3.2, 3, 51, { s: 13, w: 5, b: 0.4 }), losa(54.6, -11, 3, 3, 47.6, { s: 15, w: 4, b: 0.4 }), losa(35.4, -20.8, 4.2, 2.4, 47.8, { s: 17, w: 4, b: 0.3, cae: [0.5, 0] }), losa(22, -21.8, 2.2, 2, 50.6, { s: 19, w: 4, b: 0.3 }), losa(53, -5.4, 4, 3.6, 47, { s: 23, w: 5, b: 0.4 }),
    // Donde se sientan los tres, a la derecha de la mella.
    losa(43.2, 5.4, 6, 4.6, 41.2, { n: 9, s: 21, w: 5, b: 0.4 }),
  ];
  // Las pozas por donde rebosa la laguna: [x, z, ancho, fondo, alto del agua]. Bajan por la mella como una escalera.
  const POZAS = [[21.6, 7.2, 3.3, 2.7, 29.7], [27.7, 7.8, 3.7, 3, 29.7], [33.7, 7.1, 3.2, 2.6, 29.7], [24.2, 10.6, 3, 2.5, 27.7], [30.1, 11, 3.4, 2.7, 27.5], [35.4, 10.4, 2.5, 2.1, 27.9], [21.2, 13.4, 2.5, 2.1, 25.7], [26.8, 14, 3.3, 2.6, 25.4], [32.9, 13.8, 3.1, 2.4, 25.6], [23.8, 16.6, 2.8, 2.3, 23.4], [29.7, 17.2, 3.4, 2.5, 23.1], [35, 16.6, 2.3, 2, 23.6], [26.6, 19.4, 2.9, 2.1, 21.2], [32.2, 19.4, 2.7, 2, 21.4], [28.7, 23, 5.6, 3.2, 18.9], [25.4, 27, 2.7, 2.2, 17], [30.6, 27.2, 3, 2.3, 16.8], [27.9, 30.2, 3.1, 2.3, 14.9]];
  const rampa = (x, z) => 28.6 - (z - 7.4) * 0.63 + Math.max(0, Math.abs(x - 28.4) - 7.6) * 0.8;
  return {
    losas, POZAS,
    suelo(x, z, hoy) { const tapa = 14.6 + (fbm(x * 0.05 + 2, z * 0.05, 2) - 0.5) * 5; const h = Math.max(-suave(-hoy, -tapa, 2.4), hypot(x - CX, z - CZ) < 92 ? volcan(x, z) - Math.max(0, z - 44) * 0.8 : -9);
      return mezcla(h, rampa(x, z), paso(11.4, 9, Math.abs(x - 28.4)) * paso(4.5, 7.5, z) * paso(34, 30, z)); },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.6, 78.4], [-9.4, 70.6], [-15.4, 63], [-17.4, 54], [-13.6, 46.4], [-6, 41, 14.6], [2.6, 36.6, 16], [11.6, 31.6, 17.6], [18.4, 25.6, 19.4], [23, 23.6, 20.1, 'puente'], [34.6, 22.6, 21.4], [41.6, 23, 22.8], [49.6, 21.4, 25.2], [56.4, 17.4, 28.2], [60.4, 11, 31.2], [61.2, 4, 34], [58.6, -0.4, 35.6], [54.4, -3.2, 36.6, 'tunel'], [45.4, -9.4, 38.2], [37, -16.2, 40], [28, -18.4, 42], [19.4, -17.4, 44], [13.4, -14, 46.4], [11.6, -9.4, 48.8], [13, -4.6, 51], [11, -0.8, 53.2], [7.4, -1.2, 55.6], [5.2, -4, 58.4], [5.4, -5.8, 59.9]],
    rellanos: { cabana: [-1.4, 45.4, 4, 2.2, 1.4], torre: [64.4, 14, 2.8, 1.2, 1.3], cumbre: [6.8, -7.8, 3.2, 0.8, 1.3], osos: [43.4, 5.8, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { cumbre: 60.4, osos: 41.2 },
    claros: [[29, 32, 5.5]],
    rioAlto: [[28.2, 31.6], [27.4, 34.6], [25.6, 39], [25.2, 44], [25.8, 47.4], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
