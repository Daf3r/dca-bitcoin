// El río que sube: piedras de río gigantes, una sobre otra, y el agua que trepa por delante hasta salirse al cielo. Las piedras y el agua son mallas (rio-piezas.js); el terreno es solo el prado de abajo.
const FORMA = (() => {
  const { hypot, atan2, sin, cos, sqrt, abs, sign } = Math;
  /** Cada piedra: centro, medio ancho, medio alto y medio hondo, cuánto se ladea y su semilla. Las cinco primeras son la montaña; las otras, las columnas de los lados. */
  const PIEDRAS = [
    { c: [30, 16, 5], r: [25, 6.9, 14], lad: 0.02, s: 2 }, { c: [27, 27.7, 1.5], r: [19.6, 5.9, 11.5], lad: -0.03, s: 5 }, { c: [33, 37.7, -1.5], r: [15.6, 5.2, 9.7], lad: 0.03, s: 8 }, { c: [28.6, 46.3, -4], r: [11.9, 4.4, 8], lad: -0.025, s: 11 }, { c: [31.4, 53.3, -6], r: [9, 3.6, 7], lad: 0, s: 14 },
    { c: [64.2, 15, 0], r: [9.4, 6.9, 8], lad: -0.03, s: 17 }, { c: [62, 26.6, -1], r: [7.6, 5.4, 6.6], lad: 0.05, s: 20 }, { c: [63.6, 36.2, -1], r: [7.1, 4.8, 6.4], lad: 0, s: 23 },
    { c: [1.4, 17, -4], r: [8, 6.4, 6.8], lad: 0.04, s: 26 }, { c: [3.6, 27.6, -3], r: [6.7, 5, 6], lad: 0, s: 29 },
  ];
  const borde = (k, a) => { const { s } = PIEDRAS[k]; return 1 + 0.045 * sin(2 * a + s) + 0.032 * sin(3 * a + s * 2.1) + 0.014 * sin(5 * a + s * 3.3); };
  /** El perfil de una piedra de río: panza redonda, arriba y abajo casi plana. `h`, de -1 a 1. */
  const panza = (h) => tope(1 - abs(h) ** 3.2) ** (1 / 2.3);
  const altoDe = (k, x, y) => { const { c, r, lad } = PIEDRAS[k]; return (y - c[1] - lad * (x - c[0])) / r[1]; };
  /** La cara de delante de una piedra, en `x`, `y`: su z, o nada si ahí ya no hay piedra. */
  const cara = (k, x, y) => {
    const { c, r } = PIEDRAS[k], R = panza(altoDe(k, x, y)), u = (x - c[0]) / r[0]; let v = 0.5;
    for (let i = 0; i < 4; i++) { const q = (R * borde(k, atan2(v, u))) ** 2 - u * u; if (q <= 0) return null; v = sqrt(q); }
    return c[2] + v * r[2];
  };
  /** Lo alto de una piedra, por arriba, en `x`, `z`. */
  const encima = (k, x, z) => { const { c, r, lad } = PIEDRAS[k], u = (x - c[0]) / r[0], v = (z - c[2]) / r[2], q = hypot(u, v) / borde(k, atan2(v, u)); return c[1] + lad * (x - c[0]) + r[1] * tope(1 - tope(q) ** 2.3) ** (1 / 3.2); };
  // Por dónde va el agua, según lo alto: [y, x]. Una ese ancha que cruza el camino en cada piedra.
  const ESE = [[11, 38], [14, 37.4], [18, 35.4], [22.4, 30.4], [26, 25], [29, 23], [32.4, 25], [36, 31.6], [39, 35.4], [42.4, 35.6], [45.4, 33.8], [48, 34.6], [50.4, 38]];
  const xRio = (y) => { let i = 0; while (i < ESE.length - 2 && y > ESE[i + 1][0]) i++; const p = (q) => ESE[Math.min(ESE.length - 1, Math.max(0, q))], t = tope((y - p(i)[0]) / (p(i + 1)[0] - p(i)[0])), [a, b, c, d] = [p(i - 1)[1], p(i)[1], p(i + 1)[1], p(i + 2)[1]]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); };
  const e = (x, z, y) => [x, z, y, 'rama'];
  /** El camino por la cara de una piedra: sube parejo de un lado al otro. Donde cruza el agua, se separa y hace puente. */
  const FAJAS = [[0, 8.4, 46.6, 14, 21], [1, 43, 11.6, 23.9, 31.6], [2, 20, 45.4, 34.9, 40.9], [3, 38.6, 19, 43.5, 49], [4, 24, 35.6, 51.9, 55.4]];
  const faja = ([k, x0, x1, y0, y1], n) => Array.from({ length: n + 1 }, (_, i) => { const x = mezcla(x0, x1, i / n), y = mezcla(y0, y1, i / n), z = cara(k, x, y); return e(x, (z ?? PIEDRAS[k].c[2]) + 0.2 + (k < 4 ? 1.25 * paso(6, 2.4, abs(x - xRio(y))) : 0), y); });
  const POZA = [39, 26.4, 8.6, 7.8], enPoza = (z) => 13.3 + (33.4 - z) * 0.2; // centro y medios anchos; lo alto del agua, que se ladea hacia quien mira
  const TORRE = [3.2, -3.4], CUMBRE = [30.4, -6.8], OSOS = [63.6, 0.4];
  void cos; void sign;
  return {
    losas: [], alza: 0.12, talud: 1.3, suyo: { PIEDRAS, borde, panza, cara, encima, xRio, FAJAS, altoDe, POZA, enPoza },
    claros: [[39, 28, 11, 1.25], [36, 42, 9, 1.1], [2, 22, 12, 1.1]],
    suelo(x, z, hoy) {
      const tapa = 13.4 + (fbm(x * 0.05 + 2, z * 0.05, 2) - 0.5) * 4;
      // La poza de la que arranca el agua: el suelo sube hacia la piedra, y ella con él. Así se ve desde la portada; plana, quedaba de canto.
      const [px, pz, rx, rz] = POZA, q = hypot((x - px) / rx, (z - pz) / rz); return mezcla(-suave(-hoy, -tapa, 2.4), enPoza(z) - 0.75 * paso(1, 0.86, q), paso(1.5, 1.08, q));
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-10.4, 54.6], [-3, 50.2], [5, 47.4], [12.6, 42.6], [15.6, 36.4], [12, 30.6], [4.6, 27.4], [-2, 23.2], [-3, 17.8], [1.6, 14.2, undefined, 'rama'],
      ...faja(FAJAS[0], 9), e(50.6, 6.6, 21.9), e(49.4, 2.6, 22.9),
      ...faja(FAJAS[1], 7), e(7.4, 2.6, 32.4), e(6.6, -0.4, 32.9), e(9.6, -1.6, 33.5), e(14.4, 0.2, 34.1),
      ...faja(FAJAS[2], 6), e(48.4, -0.6, 41.7), e(46.4, -3.2, 42.5), e(42.6, -2.8, 43),
      ...faja(FAJAS[3], 5), e(18, -3.2, 50), e(19, -5.6, 50.8), e(21.6, -4.6, 51.4),
      ...faja(FAJAS[4], 3), e(37.4, -3.4, 56.2), [35.4, -5.6, 56.9]],
    rellanos: { cabana: [-3.4, 42.6, 4, 2.2, 1.4], torre: [...TORRE, 2.6, 0.8, 1.3], cumbre: [...CUMBRE, 3.2, 0.8, 1.3], osos: [...OSOS, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 32.7, cumbre: 56.9, osos: 41 }, sueltos: ['torre', 'cumbre', 'osos'],
    rioAlto: [[38.6, 33.6], [37.4, 36.4], [33.6, 40], [29, 43.6], [26.2, 47.6], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
