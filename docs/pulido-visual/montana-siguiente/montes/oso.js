// El oso guardián (borrador): la montaña es un oso sentado que duerme de cara al pueblo. Roca y pinos; la nieve, en la cabeza y los hombros. El camino sube por el pie, la panza, el hombro y el cachete, y termina entre las orejas.
const FORMA = (() => {
  const { abs, hypot } = Math, CX = 27;
  const lomas = [[-9, -6, 25, 25, 22], [64, -7, 26, 24, 22], [27, -21, 33, 30, 16]];
  const loma = (x, z) => { let h = -99; for (const [a, b, y, rx, rz] of lomas) { const q = ((x - a) / rx) ** 2 + ((z - b) / rz) ** 2; h = Math.max(h, 9 + (y - 9) * Math.exp(-1.25 * q ** 0.85) - 16 * Math.max(0, q - 1.1)); } return h; };
  // De grande a chico: [pieza, cuánto se funde con lo que ya había].
  const CARA = huevo(CX, 42, 3, 14.2, 10.2, 11.6), HOCICO = huevo(CX, 38.4, 13.4, 5.7, 4.3, 5.2);
  const partes = [
    [huevo(CX, 24, -5, 22, 21, 17.5), 0], [huevo(CX, 32, -4, 17.5, 11, 13), 5], [hueso([9.6, 32.4, -1], [6.8, 23, 9.6], 7, 6.1), 2.4], [hueso([44.4, 32.4, -1], [47.2, 23, 9.6], 7, 6.1), 2.4],
    [huevo(5.6, 16.4, 19.4, 8.4, 8, 8), 1.6], [huevo(48.4, 16.4, 19.4, 8.4, 8, 8), 1.6], [CARA, 1.8], [HOCICO, 1.6], [huevo(15, 50, 0.4, 4.7, 4.9, 3), 1.1], [huevo(39, 50, 0.4, 4.7, 4.9, 3), 1.1],
  ];
  const oso = (x, y, z) => { let d = 99; for (const [f, k] of partes) { const e = f(x, y, z); d = k && e < 12 ? une(d, e, k) : Math.min(d, e); } return d; };
  /** Lo hondo de la oreja. */
  const oido = (x, y, z) => Math.min(huevo(14.8, 50.2, 3.6, 2.9, 3.1, 1.7)(x, y, z), huevo(39.2, 50.2, 3.6, 2.9, 3.1, 1.7)(x, y, z));
  const cuerpo = (x, y, z) => { const o = oso(x, y, z), cara = tope((y - 33) / 4), d = o < 3 && y > 44 ? resta(o, oido(x, y, z), 0.5) : o; return Math.min(d + ruido3(x, y, z, 0.13) * 1.5 * (1 - cara * 0.85) + ruido3(x, y, z, 0.42) * mezcla(0.7, 0.25, cara), (y - loma(x, z)) * 0.68 + ruido3(x, y, z, 0.12) * 2); };
  /** Puntos pegados al lado derecho de la cabeza: [z, y]. */
  const alLado = (l) => l.map(([z, y]) => { let x = 58; for (let i = 0; i < 200 && cuerpo(x, y + 0.6, z) > 0.03; i++) x -= Math.max(0.05, cuerpo(x, y + 0.6, z) * 0.6); return [x - 0.4, z, y, 'rama']; });
  const P = pegados(cuerpo, [
    [9.8, 14.6], [6, 17], [1.6, 19.4], [-0.6, 21.4], [1.4, 23.4], [6, 24.8], [11, 25.8], [16, 26.4], [22, 26.8], [28, 27.3], [34, 27.9], [40, 28.7], [45.6, 29.9], [50, 31.4], [50.6, 33.2], [47.6, 34.8], [43.8, 36], [41, 37.2],
  ]).concat(alLado([[3.2, 38.2], [0, 39.3], [-3.2, 40.4], [-5.4, 41.4], [-4, 42.3], [-0.8, 43.3], [2.6, 44.5]]), pegados(cuerpo, [[37, 46.4], [33.4, 48.6], [29.8, 50.3]]));
  void abs; void hypot;
  return {
    losas: [], alza: 0.12, talud: 1.5, suyo: { cuerpo, oso, oido, loma, CX },
    claros: [[27, 24, 24, 1.35], [27, 42, 9, 1]],
    suelo(x, z, hoy) { return Math.max(-suave(-hoy, -12.8, 2.4), Math.min(12.4, loma(x, z) - 3)); },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-11.4, 55.4], [-5, 50.6], [1.4, 47], [6.4, 42], [10.4, 36], ...P],
    rellanos: { cabana: [-5.4, 42, 4, 2.2, 1.4], torre: [56, 5, 2.6, 0.8, 1.3], cumbre: [26.4, 1, 3.2, 0.8, 1.3], osos: [6.4, 1.6, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 28.4, cumbre: 51.7, osos: 39 }, sueltos: ['torre', 'cumbre', 'osos'],
    rioAlto: [[27, 20], [27, 26], [26.8, 32], [26.6, 38], [26.2, 45], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
