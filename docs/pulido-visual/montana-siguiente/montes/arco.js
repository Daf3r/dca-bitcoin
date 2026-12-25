// El acantilado y su arco: por la izquierda, un prado que sube; por la derecha, una pared de capas que cae al mar, el arco y, al otro lado, la aguja de la llegada. El prado es terreno; la pared, el arco y la aguja son mallas (arco-piezas.js).
const FORMA = (() => {
  const { hypot, abs, sqrt, sin } = Math;
  const linea = (P) => (x) => { let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, u] = P[i], [b, v] = P[i + 1]; return mezcla(u, v, paso(0, 1, tope((x - a) / (b - a)))); };
  const mar = [[25, 22], [26.5, 34], [30, 45], [36, 55.6], [42, 62.6], [49, 67], [58, 69.5], [74, 72], [120, 77], [120, -90], [-90, -90], [-60, -38], [-30, -40], [6, -36], [20, -24], [25, -8]];
  // La cresta del prado, cuánto cae hacia el pueblo y dónde se corta.
  const cresta = linea([[-70, 2], [-46, 9], [-30, 20], [-14, 30], [2, 38.4], [14, 42.6], [24, 44.2], [40, 43.8]]), cae = linea([[-20, 0.86], [2, 0.76], [12, 0.52], [22, 0.27], [34, 0.12]]);
  const labio = linea([[2, 38], [8, 31], [14, 24.6], [20, 19.8], [26, 16], [31, 11.4], [35, 7], [44, 5.6], [60, 5.8]]);
  const prado = (x, z) => { const d = z + 7; return cresta(x) - (d > 0 ? cae(x) * d * (0.86 + 0.14 * tope(d / 12)) : -d * 1.05 + 0.04 * d * d) + (fbm(x * 0.07 + 5, z * 0.07, 2) - 0.5) * 2.2 * paso(34, 20, x); };
  // El arco: su eje, lo alto de la clave y lo que abre a cada altura.
  const X0 = 43.4, CLAVE = 33.4, abre = (y) => (y >= CLAVE ? 0 : 9.6 * sqrt(Math.max(0, 1 - tope(y / CLAVE) ** 2.5)) * (0.9 + 0.1 * tope(y / 16)));
  /** Lo alto del lomo: el prado hasta el borde y, de ahí, el arco. */
  const lomo = linea([[33, 43.5], [38, 42.8], [44, 42.4], [50, 43.4], [56, 45.4]]);
  /** Lo alto del prado y del lomo, sin escalón entre los dos. */
  const techo = (x, z) => mezcla(prado(x, z), lomo(x), paso(28.5, 37, x));
  /** La aguja: medio ancho y medio hondo según lo alto. */
  const AX = 58.8, AZ = 0, ancho = linea([[-4, 9.4], [6, 8.2], [18, 7], [30, 7.2], [42, 7.9], [50, 7.5], [55, 6.6], [57.4, 5.4]]);
  // Las capas: gruesas y claras, que salen; delgadas y rojizas, que se meten. Todas ladeadas un poco.
  const CAPAS = [-6, 2.6, 4.2, 8.6, 10, 14.8, 16.8, 20.4, 21.6, 26.6, 28.4, 32, 33.2, 37.6, 39.4, 43.4, 44.6, 49, 50.6, 54.6, 55.8, 62], ladeo = (x) => (x - 40) * 0.045;
  /** Cuánto sale la piedra a esa altura, y en qué capa cae. */
  const capa = (x, y) => { const h = y - ladeo(x); let i = 0; while (i < CAPAS.length - 2 && h > CAPAS[i + 1]) i++; const t = (h - CAPAS[i]) / (CAPAS[i + 1] - CAPAS[i]), dura = i % 2 === 0; return [i, dura ? 0.62 * (1 - abs(2 * t - 1) ** 5) : -0.42, t]; };
  // El camino de la aguja, cavado en su cara: [x0, x1, y0, y1].
  const FAJAS = [[51.4, 63.6, 45.2, 50], [63, 54, 51.4, 55.4]];
  const talla = (x, y) => { let q = 0; for (const [x0, x1, y0, y1] of FAJAS) { const a = Math.min(x0, x1), b = Math.max(x0, x1), d = y - mezcla(y0, y1, (x - x0) / (x1 - x0)); q += paso(a - 3, a - 1, x) * paso(b + 3, b + 1, x) * (-2.7 * paso(-0.25, 0.1, d) * paso(4.4, 2.4, d) + 1.3 * paso(-2.6, -0.45, d) * paso(0.05, -0.25, d)); } return q; };
  const surco = (x, y) => (fbm(x * 0.2 + 3, y * 0.05, 2) - 0.5) * 3 + (ruido(x * 0.75, y * 0.12) - 0.5) * 0.9;
  /** La cara de delante: de la pared o de la aguja. */
  const cara = (x, y) => labio(x) + capa(x, y)[1] + surco(x, y) * paso(60, 40, x) + tope((26 - y) / 26) * 1.6;
  const deAguja = (x, y) => { const r = ancho(y), u = (x - AX) / r; return AZ + r * 1.02 * sqrt(Math.max(0, 1 - abs(u) ** 2.3)); };
  const e = (x, z, y) => [x, z, y, 'rama'], faja = ([x0, x1, y0, y1], n) => Array.from({ length: n + 1 }, (_, i) => { const x = mezcla(x0, x1, i / n), y = mezcla(y0, y1, i / n); return e(x, deAguja(x, y) + 0.3, y); });
  const TORRE = [21.6, -6.4], CUMBRE = [59, -0.8], OSOS = [23.4, 20.6]; void sin;
  return {
    losas: [], alza: 0.5, talud: 1.5, suyo: { X0, CLAVE, abre, lomo, AX, AZ, ancho, CAPAS, capa, ladeo, talla, surco, cara, labio, prado, techo, deAguja },
    claros: [[8, 14, 27, 1.2], [-16, 12, 22, 1.2]],
    suelo(x, z, hoy) {
      const h = -suave(-hoy, -12.4, 2.4), d = -dentroDe(mar, x, z), base = d > 0 ? Math.max(-5, mezcla(Math.min(h, 0.4), -0.6, tope(d / 2.4)) - d * 0.5) : Math.min(h, 0.4 - d * (z > 61 ? 0.42 : mezcla(1.5, 0.8, paso(8, 20, x))));
      if (x > mezcla(28.6, 15, paso(-9, -15, z)) || z > labio(x) - 4.8 || z < -34) return x < 6 && z > -34 ? suave(base, prado(x, z), 1.6) : base;
      return suave(base, prado(x, z), 1.6);
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-9, 70], [-13, 61], [-10, 52.6], [-1, 47.6], [4.6, 43.6], [8.6, 38.4], [9, 32.4], [5.4, 26], [-0.6, 19], [-7.4, 11.6], [-13, 5], [-14.6, 0.2], [-10.6, -1.6], [-4, 1.4], [3.4, 5.6], [10, 9], [15, 9.4], [18.4, 6], [22.6, 2.6], ...[[28, 1.4], [32, 0.8], [36, 0.6], [41.4, 0.9]].map(([x, z]) => e(x, z, techo(x, z) + 0.45)), e(46, 1.2, 43.1), e(49, 2.2, 44.1),
      ...faja(FAJAS[0], 4), e(66.8, 2.4, 50.8), e(65.4, 4.2, 51.1),
      ...faja(FAJAS[1], 3), e(52.4, 0.4, 56.4), [55.4, -1.2, 57.4]],
    rellanos: { cabana: [-7, 43, 4, 2.2, 1.4], torre: [...TORRE, 2.6, 1.2, 1.3], cumbre: [...CUMBRE, 3.2, 0.8, 1.3], osos: [...OSOS, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { cumbre: 57.4, osos: 28.2 }, sueltos: ['cumbre', 'osos'],
    rioAlto: [[17.6, 41.6], [19, 43.4], [21, 45.4], [23.6, 47.6], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
