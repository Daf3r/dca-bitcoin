// El volcán que florece: en vez de humo, un bosque de maquilishuats. Un cono entero, dormido hace tanto que en la boca, tibia, le crecieron árboles que nunca dejan de florear.
// El camino sube en zigzag por el cafetal, siempre de frente; arriba entra por un tubo de lava corto y sale bajo las flores.
const FORMA = (() => {
  const C = [29, -8], borde = bordeDe([[0, 46], [45, 45], [90, 45], [130, 46], [155, 47.6], [178, 50.2], [198, 51.6], [214, 50.8], [235, 48.4], [270, 46.6], [315, 46.4], [360, 46]]), boca = deLaBoca(C, [18, 10.5]);
  // Los ríos de flores: por donde bajó la lava. [x arriba, x abajo, cuánto serpentea, hasta qué altura llega]. Los mismos números los usa el color del suelo (volcan.mjs).
  const COLADAS = [[19, 3, 2.4, 19], [30, 29, 2, 22], [39, 58, 2.2, 17]];
  const colada = (x, h) => { let m = 0; const t = tope((46 - h) / 34); if (h < 47.5) COLADAS.forEach(([a, b, s, y0], i) => { const c = mezcla(a, b, t ** 1.2) + Math.sin(h * 0.3 + i * 2) * s * t; m = Math.max(m, paso(2.2 + t * 2.4, 1.4 + t * 1.7, Math.abs(x - c)) * paso(y0 - 2, y0 + 2, h)); }); return m; };
  const crudo = (x, z) => {
    const { g, d, u, v } = boca(x, z), y = borde(g) + (fbm(u * 5 + 3, v * 5, 2) - 0.5) * 1.2;
    if (d <= 0) return Math.max(43, y + d * 0.9);
    const c = fbm(u * 3.2 + 5, v * 3.2 + d * 0.01, 2) - 0.5;
    return 8 + (y - 8) * Math.exp(-d / 31) + c * Math.min(4.4, d * 0.2) - Math.max(0, z - 46) * 0.5;
  };
  const mancha = (x, z, h) => { const { d } = boca(x, z); return paso(2, 5, d) * paso(45, 40, h + (fbm(x * 0.09, z * 0.09, 2) - 0.5) * 6) * paso(10.6, 12.2, h) * paso(54, 49, z) * paso(-34, -28, x) * paso(-26, -18, z) * (z > -8 && colada(x, h) > 0.2 ? 0 : 1); };
  /** En la cara del frente, a qué z está esa altura. */
  const en = (x, y, que) => { let a = -6, b = 62; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; crudo(x, m) > y ? (a = m) : (b = m); } return que ? [x, a, y, que] : [x, a, y]; };
  const [, zb] = en(6, 34.6);
  return {
    losas: [losa(5, zb - 5, 5.8, 4.6, 41.6, { n: 9, s: 5, w: 4.4, b: 1.3, tuerce: 0.1, giro: 0.35 })], crudo,
    suelo(x, z, hoy) {
      const tapa = 13 + (fbm(x * 0.05 + 2, z * 0.05, 2) - 0.5) * 4, r = Math.hypot(x - C[0], z - C[1]) < 100 ? crudo(x, z) : -9, k = z > -8 ? colada(x, r) : 0;
      return Math.max(-suave(-hoy, -tapa, 2.4), aTerrazas(r, mancha(x, z, r) * 0.9) - k * 0.7);
    },
    ocultos: [[211, 220]], // el tubo de lava: «Tú» lo cruza caminando y ningún saldo lo deja adentro
    suyo: { paso: POR_TERRAZA, cafetal: (x, z) => mancha(x, z, crudo(x, z)), colada: (x, z) => (z > -8 ? colada(x, crudo(x, z)) : 0), fase: (x, z) => { const u = crudo(x, z) / POR_TERRAZA; return u - Math.floor(u); }, C, BOCA: [5.8, zb + 0.5] },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.6, 78.4], [-9.4, 70.6], [-15.4, 63], [-17.8, 55.6], [-14, 50.6, 11.8], [-6.6, 48.2, 12.8], [1.6, 44.4, 14], en(9, 15.6), en(18, 17.6), en(30, 19.2), en(42, 20.9), en(52, 22.6), en(58, 24.2), en(56, 26), en(48, 27.8), en(38, 29.4), en(28, 31), en(19, 32.6), en(10.6, 33.9), [5.8, zb - 1.2, 34.7, 'tunel'], [5.4, zb - 5.8, 36.2], [10.4, en(10.4, 37.4)[1], 37.4], en(18, 38.6), en(27, 39.8), en(35, 40.8), en(41, 41.8), [44.6, 1.4, 43], [43.4, -1.8, 44.4], [39, -0.6, 45.3], [33, 0.6, 46.2], [27, 0.8, 47], [21, -0.4, 48.2], [16.4, -3, 49.8], [14, -6.2, 51.2]],
    rellanos: { cabana: [-7, 42.6, 5, 2, 1.6], patio: [-4.4, 53.2, 3.7, 3.4, 1.8], cafe: [-0.6, zb + 1.2, 2.6, 2.6, 1.5], torre: [11.6, zb + 2.4, 1.4, 1, 1.3], cumbre: [13.4, -9.6, 3.2, 1.4, 1.3], osos: [59.4, -4, 2.6, 2.4, 1.6], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { cabana: 12.8, patio: 11, cafe: 34.4, cumbre: 51.8, osos: 37.2 },
    claros: [[C[0], C[1], 15, 1.5], [26.6, 43, 6], [59.4, 2, 7]],
    rioAlto: [[27.6, 40], [26.6, 43], [25.6, 46], [25.8, 48.6], [26.4, 50.8]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
