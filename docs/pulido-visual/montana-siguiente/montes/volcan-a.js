// El volcán que rebosa: en vez de lava, agua. Una sola montaña abierta por delante como un sillón; adentro, la laguna turquesa, que baja en terrazas hasta el río.
// El camino cruza el cafetal, pasa sobre las pozas, sube por el brazo derecho y zigzaguea por la pared de adentro: siempre de cara a quien mira, sin túnel.
const FORMA = (() => {
  const C = [27, -4], borde = bordeDe([[0, 41.6], [16, 37], [32, 32.6], [50, 29.4], [68, 27], [90, 26], [114, 27], [130, 30.4], [146, 36], [162, 42.4], [178, 48], [194, 52], [210, 54], [226, 53.8], [245, 52.6], [265, 51.4], [285, 50.4], [305, 49.4], [322, 48], [342, 45.6], [360, 41.6]]);
  const boca = deLaBoca(C, [19.5, 13, 19, 23]);
  // La laguna y las pozas: { x, z, ancho, fondo, lo alto del agua al centro, cuánto se recuesta hacia quien mira }.
  const LAGUNA = { x: 27, z: -2.4, rx: 15.6, rz: 9.8, y: 28.4, i: 0.16, s: 7 };
  const POZAS = [LAGUNA,
    { x: 27.4, z: 11.6, rx: 8.4, rz: 3.3, y: 24.7, i: 0.3, s: 3 }, { x: 15.4, z: 12.6, rx: 4.6, rz: 2.8, y: 23.8, i: 0.3, s: 11 }, { x: 39.4, z: 13, rx: 4.6, rz: 2.9, y: 23.4, i: 0.3, s: 23 },
    { x: 20.8, z: 18, rx: 6.4, rz: 3.2, y: 20.9, i: 0.3, s: 41 }, { x: 33.8, z: 18.6, rx: 6.6, rz: 3.2, y: 20.4, i: 0.3, s: 53 }, { x: 42.8, z: 20.4, rx: 3.4, rz: 2.4, y: 19.2, i: 0.3, s: 67 }, { x: 12, z: 21.4, rx: 3.7, rz: 2.5, y: 18.6, i: 0.3, s: 71 },
    { x: 27.4, z: 25.2, rx: 9.2, rz: 3.7, y: 17, i: 0.3, s: 83 }, { x: 27, z: 40.4, rx: 7, rz: 3.2, y: 13.5, i: 0.26, s: 97 }];
  const rampa = (x, z) => 25.4 - (z - 8.8) * 0.57 + Math.max(0, Math.abs(x - 27.4) - 14) * 0.5;
  const enPozas = (x, z) => paso(20, 15.5, Math.abs(x - 27.4) + Math.max(0, 14 - z) * 0.3) * paso(7, 9.2, z) * paso(33, 29.5, z);
  const orillaDe = (x, z) => LAGUNA.y - (z - LAGUNA.z) * LAGUNA.i;
  const crudo = (x, z) => {
    const { g, d, u, v } = boca(x, z), y = borde(g) + (fbm(u * 5 + 3, v * 5, 2) - 0.5) * 1.2;
    if (d > 0) {
      // Por fuera, la falda de un volcán: empinada arriba y muy tendida abajo, con barrancas suaves.
      const c = fbm(u * 3.4 + 9, v * 3.4 + d * 0.01, 2) - 0.5;
      return 8 + (y - 8) * Math.exp(-d / 31) + c * Math.min(5, d * 0.24) - Math.max(0, z - 46) * 0.5;
    }
    // Por dentro, la pared: baja del borde a la orilla de la laguna, más tendida cuanto más abajo.
    const agua = orillaDe(x, z), l = Math.hypot((x - LAGUNA.x) / LAGUNA.rx, (z - LAGUNA.z) / LAGUNA.rz);
    if (l < 1.03) return agua - 1.5 * paso(1.03, 0.9, l);
    const k = Math.max(0.001, Math.hypot(x - LAGUNA.x, z - LAGUNA.z) * (1 - 1.03 / l)), t = tope(k / (k - d));
    return mezcla(agua + 0.1, y, t ** 1.15) + (fbm(x * 0.3, z * 0.3, 2) - 0.5) * 2.2 * t * (1 - t) * 4;
  };
  const mancha = (x, z, h) => { const { d } = boca(x, z); return paso(1.5, 4, d) * paso(43, 37, h + (fbm(x * 0.09, z * 0.09, 2) - 0.5) * 8) * paso(10.6, 12.2, h) * paso(54, 49, z) * paso(-36, -30, x) * paso(18, 21, Math.abs(x - 27.4) + Math.max(0, 8 - z) * 0.9) * paso(-26, -18, z); };
  return {
    losas: [], crudo,
    suelo(x, z, hoy) {
      const tapa = 13 + (fbm(x * 0.05 + 2, z * 0.05, 2) - 0.5) * 4, r = Math.hypot(x - C[0], z - C[1]) < 100 ? crudo(x, z) : -9, k = enPozas(x, z);
      const h = Math.max(-suave(-hoy, -tapa, 2.4), aTerrazas(r, mancha(x, z, r) * 0.9));
      return k > 0 ? mezcla(h, rampa(x, z), k) : h;
    },
    suyo: { POZAS, paso: POR_TERRAZA, cafetal: (x, z) => mancha(x, z, crudo(x, z)), fase: (x, z) => { const u = crudo(x, z) / POR_TERRAZA; return u - Math.floor(u); },
      // Dónde se agarra algo verde en la pared de adentro: al pie, junto al agua, y en las repisas.
      jardin: (x, z) => { const { d } = boca(x, z), l = Math.hypot((x - LAGUNA.x) / LAGUNA.rx, (z - LAGUNA.z) / LAGUNA.rz); return d < -0.4 && l > 1.06 && z < 6 ? mezcla(0.42, 1, paso(1.5, 1.1, l)) : 0; } },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.6, 78.4], [-9.4, 70.6], [-15.4, 63], [-17.8, 55.6], [-14, 50.6, 11.2], [-6.6, 48.2, 12], [1.6, 44, 13], [8.6, 38, 14.2], [15.4, 33.4, 14.9, 'puente'], [39.4, 32.6, 15.6], [46, 28.8, 17.4], [52, 23, 20.4], [55.2, 16, 23.8], [54.2, 9.6, 26.8], [49.8, 5, 28.9], [44.6, 0.6, 30], [41.8, -5.6, 31.2], [36, -11, 32.8], [27.4, -13.6, 34.8], [19.4, -12.8, 36.8], [17, -9.8, 37.8], [15.6, -11.6, 39.4], [19, -14.6, 41], [25, -16.6, 43], [31.4, -17.2, 45], [37, -17.4, 47.2], [38.6, -19.2, 48.6], [34.6, -21.4, 49.8], [27, -22.4, 51], [20, -22, 52.2], [14, -20, 53.4], [10, -17.4, 54]],
    rellanos: { cabana: [-7, 42.6, 5, 2, 1.6], patio: [-4.4, 53.2, 3.7, 3.4, 1.8], torre: [51.6, 1.2, 2.8, 1, 1.3], cumbre: [8.2, -14.8, 3.2, 1.6, 1.4], osos: [-4.6, 9.6, 2.6, 2.4, 1.6], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { cabana: 12, patio: 10.6, torre: 30.2, cumbre: 54.2, osos: 28.8 },
    claros: [[27.4, 20, 17, 1.05], [27, 41, 8.4], [27, -4, 20, 1], [-4.6, 15, 7]],
    rioAlto: [[27, 43.8, 12.4], [26.4, 46.4], [26, 48.6], [26.4, 50.6]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
