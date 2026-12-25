// Las islas de hielo: cuatro pedazos de cordillera que flotan sobre las cumbres. Los picos de abajo son terreno; las islas, una malla (islas-piezas.js). Se sube de una a otra por escalones de témpano.
const FORMA = (() => {
  const { hypot, atan2, sin } = Math;
  /** Cada isla: centro (x, alto del borde, z), medio ancho y medio hondo, cuánto sube su loma, cuánto cuelga y su semilla. */
  const ISLAS = [
    { c: [27, 31.2, 9], r: [11.6, 8.2], sube: 3.8, hondo: 9, s: 3 },
    { c: [9, 40.2, 1], r: [11.6, 8.4], sube: 4.3, hondo: 10.5, s: 5 },
    { c: [36.5, 50.2, -6], r: [15.6, 11], sube: 7, hondo: 14.5, s: 9 },
    { c: [61.4, 45, -2.4], r: [9.2, 7], sube: 1.5, hondo: 10.5, s: 12 },
  ];
  const TORRE = [2.7, -3.5], CUMBRE = [33.2, -8.2], OSOS = [61.4, 0.8], LLANOS = [[...TORRE, 2.5, 43.4], [...CUMBRE, 3.4, 57], [...OSOS, 4.4, 46.55]];
  /** El contorno de una isla no es un óvalo: entra y sale. */
  const borde = (k, a) => { const s = ISLAS[k].s; return 1 + 0.09 * sin(2 * a + s) + 0.07 * sin(3 * a + s * 2.1) + 0.045 * sin(5 * a + s * 3.3); };
  const dentro = (k, x, z) => { const { c, r } = ISLAS[k], u = (x - c[0]) / r[0], v = (z - c[2]) / r[1]; return hypot(u, v) / borde(k, atan2(v, u)); };
  /** Lo alto de la nieve: una loma corrida hacia atrás, para que su cara mire al pueblo. */
  const encima = (k, x, z) => {
    const { c, r, sube } = ISLAS[k], d = hypot(((x - c[0]) / r[0]) * 0.95, ((z - c[2]) / r[1] + 0.32) / 1.32);
    let h = c[1] + sube * tope((1 - d) / 0.86) ** 0.85 + (ruido(x * 0.35 + k * 9, z * 0.35) - 0.5) * 0.5;
    for (const [a, b, q, y] of LLANOS) if (Math.abs(y - h) < 6) h = mezcla(y, h, paso(q, q + 2.4, hypot(x - a, z - b)));
    return h;
  };
  const pico = (x, z, a, b, alto, r, plano = 0) => { const dx = x - a, dz = (z - b) * 1.08, g = atan2(dz, dx), d = Math.max(0, hypot(dx, dz) - plano) * (1 + 0.2 * sin(g * 3 + a) + 0.13 * sin(g * 5 + b)), f = Math.max(0, 1 - d / r); return f <= 0 ? -20 : 2 + (alto - 2) * f ** 1.12 + (1 - Math.abs(2 * ruido(g * 2.2 + a, d * 0.12) - 1) - 0.5) * 3 * f * paso(0, 5, d); };
  const e = (x, z, y) => [x, z, y, 'rama'];
  return {
    losas: [], alza: 0.12, talud: 1.3, suyo: { ISLAS, borde, dentro, encima },
    claros: [[44, 9.6, 8, 1.2], [2, 13, 15, 1.1]],
    suelo(x, z, hoy) {
      const tapa = 13.6 + (fbm(x * 0.05 + 2, z * 0.05, 2) - 0.5) * 4;
      let h = -suave(-hoy, -tapa, 2.4);
      for (const p of [[2, 12.4, 25.4, 27, 2], [23, -14, 22, 27], [54, -18, 28, 30], [79, -12, 23, 26], [-22, -10, 21, 26]]) h = suave(h, pico(x, z, ...p), 1.2);
      return h;
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-10.4, 54.6], [-3, 50.2], [5, 47.4], [11.4, 43], [13.4, 37], [9, 31.6], [1.4, 28.6], [-6, 25.4], [-8.4, 20.8], [-4, 18.4], [2, 18], [6.4, 15.4], [4.6, 12.4, undefined, 'rama'],
      e(9, 13.6, 27.4), e(13.2, 13, 29.7), e(17.2, 11.4, 31.8), e(22, 13.4, 32.3), e(28, 13.8, 32.9), e(33, 12, 33.6), e(34.8, 8.8, 34.3), e(31.4, 6.2, 35.2),
      e(26.6, 5, 37.2), e(22.4, 4.2, 39.2), e(18.4, 4, 40.7), e(14, 6.2, 41.2), e(8.4, 6.8, 41.8), e(3.8, 5.2, 42.4), e(2.8, 2, 43), e(5.4, -0.2, 43.8), e(9.6, -1.4, 44.7),
      e(14, -2.2, 46.8), e(18.4, -2.8, 48.9), e(22.6, -2.8, 50.8), e(27, 0, 51.5), e(33, 1.8, 52.3), e(39.6, 1.6, 53.1), e(45, -0.6, 54), e(47, -4, 54.9), e(44.4, -7, 55.9), e(41, -8, 56.7), [37.4, -7.8, 57.1]],
    rellanos: { cabana: [-3.4, 42.6, 4, 2.2, 1.4], torre: [...TORRE, 2.6, 0.8, 1.3], cumbre: [...CUMBRE, 3.2, 0.8, 1.3], osos: [...OSOS, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 43.5, cumbre: 57.1, osos: 46.6 }, sueltos: ['torre', 'cumbre', 'osos'],
    rioAlto: [[44, 11.4], [43, 18], [39.6, 26], [34.6, 34.2], [29, 42], [26.2, 47.2], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
