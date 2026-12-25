// La ola congelada: una sola ola enorme que se heló al romper, enroscada hacia el lago. El lomo y su falda son terreno; el labio y el tubo, una malla aparte (ola-piezas.js).
const FORMA = (() => {
  // El perfil del lomo visto de frente: [x, altura]. Cada corte hacia adelante es el mismo perfil, más chico, encogido hacia (6, 12).
  const LOMO = [[-34, 11.4], [-26, 12.4], [-18, 15.4], [-8, 23], [2, 33.5], [12, 44.5], [20, 52], [27, 56], [32.6, 57.5], [33.4, 50], [33.9, 38], [34.2, 24], [35, 12], [37, 4]];
  const lomo = (x) => { if (x <= LOMO[0][0] || x >= 37) return 0; let i = 0; while (x > LOMO[i + 1][0]) i++; const P = (j) => LOMO[Math.max(0, Math.min(LOMO.length - 1, j))], [a, u] = P(i), [b, v] = P(i + 1), t = (x - a) / (b - a); if (i > 7) return mezcla(u, v, t);
    const m0 = (v - P(i - 1)[1]) / (b - P(i - 1)[0]), m1 = i === 7 ? 0.1 : (P(i + 2)[1] - u) / (P(i + 2)[0] - a), L = b - a, t2 = t * t, t3 = t2 * t; return u * (2 * t3 - 3 * t2 + 1) + m0 * L * (t3 - 2 * t2 + t) + v * (3 * t2 - 2 * t3) + m1 * L * (t3 - t2); };
  const talla = (z) => (z > -2 ? 1 - tope((z + 2) / 37) ** 1.3 : z < -14 ? 1 - tope((-14 - z) / 34) ** 1.6 : 1);
  const ola = (x, z) => { const k = talla(z); if (k < 0.02) return 0; return 12 + k * (lomo((x - 4.7) / k + 6) - 12); };
  return {
    losas: [], talud: 1.3, alza: 0.15,
    claros: [[8, 4, 36, 1.3], [46, 8, 22, 1.2]],
    suelo(x, z, hoy) {
      const tapa = 14.2 + (fbm(x * 0.05 + 2, z * 0.05, 2) - 0.5) * 4, h = Math.max(-suave(-hoy, -tapa, 2.4), 8 * paso(30, -10, z) * paso(-62, -30, x) * paso(96, 66, x)), o = ola(x, z);
      // La orilla de la ola se deshace en ventisqueros.
      return o > h - 3 ? suave(h, o + (fbm(x * 0.16, z * 0.16, 2) - 0.5) * 1.3 * paso(30, 14, o), 1.6) : h;
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-9, 70], [-13, 61], [-10, 52.6], [-2, 47.4], [4.4, 44], [8, 40], [6.4, 35], [1.8, 29], [-2.6, 21.6], [-7, 14], [-10.4, 6.6], [-9.4, 0.8], [-3, 3.2], [4.6, 10], [11.6, 17], [15.6, 19], [15.6, 15], [11.4, 8.4], [7.6, 1.4], [8.6, -3.6], [14, -1.6], [19.6, 4.6], [23, 8.8], [25.6, 6.8], [27.4, 2.6], [28.6, -2.4], [28.8, -5.6]],
    rellanos: { cabana: [-9, 43, 4, 2.2, 1.4], torre: [2.4, 0.6, 2.7, 1, 1.2], cumbre: [29.2, -8.4, 3.2, 0.8, 1.3], osos: [57.2, -2.2, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 35.4, cumbre: 56.7, osos: 55.4 }, sueltos: ['osos'],
    rioAlto: [[45, 15], [42.6, 21], [38.4, 28], [33.6, 35.4], [29, 42], [26.2, 47.2], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
