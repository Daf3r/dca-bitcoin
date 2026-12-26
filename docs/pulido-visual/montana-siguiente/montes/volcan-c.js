// El volcán que junta los dos: el agua de la A y las flores de la B. El labio alto queda a la izquierda, con la bandera; por el bajo, a la derecha, crecen maquilishuats sueltos.
// Adentro, la laguna turquesa, que baja de poza en poza hasta el río. Por fuera, el cafetal y dos ríos de flores por donde un día bajó la lava.
const FORMA = (() => {
  const C = [27, -4], borde = bordeDe([[0, 38], [16, 34.2], [32, 30.6], [50, 28.4], [68, 27], [90, 26], [114, 27], [130, 30], [146, 35.6], [162, 42.6], [178, 49], [194, 53.2], [210, 54], [226, 53], [240, 50.4], [252, 46.6], [264, 44.4], [280, 43.4], [300, 43.4], [318, 44.6], [334, 44.4], [347, 41.4], [360, 38]]);
  const boca = deLaBoca(C, [19.5, 13, 19, 23]);
  // La laguna y las pozas: { x, z, ancho, fondo, lo alto del agua al centro, cuánto se recuesta hacia quien mira }. Cada una mete su orilla de atrás bajo el labio de la de arriba.
  const LAGUNA = { x: 27, z: -2.4, rx: 15.6, rz: 9.8, y: 28.4, i: 0.16, s: 7 };
  // Ninguna es pareja de otra: la grande se corre a la derecha y se toca con la que tiene al lado; la chica de la derecha queda metida en la ladera. `k`, qué tan torcida es su orilla.
  const POZAS = [LAGUNA,
    { x: 30.6, z: 10.4, rx: 8.2, rz: 4, y: 24.7, i: 0.3, s: 3, k: 1.5 }, { x: 17.4, z: 11.8, rx: 5.6, rz: 3.5, y: 22.7, i: 0.3, s: 11, k: 1.7 }, { x: 42.2, z: 12.4, rx: 3.5, rz: 2.6, y: 21.9, i: 0.3, s: 23, k: 1.6, hundida: 1 },
    { x: 24.2, z: 17.6, rx: 8, rz: 4, y: 20.3, i: 0.3, s: 41, k: 1.6 }, { x: 36.8, z: 18, rx: 5.2, rz: 3.6, y: 18.9, i: 0.3, s: 53, k: 1.7 },
    { x: 27.8, z: 24.8, rx: 10.6, rz: 4.6, y: 16.5, i: 0.3, s: 83, k: 1.4 }, { x: 27.2, z: 36.4, rx: 7.8, rz: 7.2, y: 13.3, i: 0.22, s: 97 }];
  const radio = (p, a) => 1 + (ruido(Math.cos(a) * 1.5 + p.s, Math.sin(a) * 1.5 + 5) - 0.5) * 0.24 * (p.k ?? 1) + (ruido(Math.cos(a) * 4 + p.s, Math.sin(a) * 4 + 9) - 0.5) * 0.1 * (p.k ?? 1);
  const rampa = (x, z) => 25.4 - (z - 8.8) * 0.57 + Math.max(0, Math.abs(x - 27.4) - 14) * 0.5;
  const enPozas = (x, z) => paso(20, 15.5, Math.abs(x - 27.4) + Math.max(0, 14 - z) * 0.3) * paso(7, 9.2, z) * paso(33, 29.5, z);
  const orillaDe = (x, z) => LAGUNA.y - (z - LAGUNA.z) * LAGUNA.i;
  /** Las pozas están metidas en la ladera: por atrás y por los lados, la tierra les llega al borde; solo por delante asoma su muro de cal. */
  const acuna = (x, z, h) => {
    let r = h; const l = [];
    for (let i = 1; i < POZAS.length; i++) { const p = POZAS[i], u = (x - p.x) / p.rx, v = (z - p.z) / p.rz, q = Math.hypot(u, v); if (q > 2.6) continue; const e = q / radio(p, Math.atan2(v, u)), d = Math.hypot(x - p.x, z - p.z) * (1 - 1 / Math.max(0.01, e)), a = p.y - (z - p.z) * p.i; l.push([d, a]); r = mezcla(r, Math.max(r, a + 0.55), paso(p.hundida ? 0.86 : 0.42, p.hundida ? 0.5 : -0.05, v / Math.max(0.01, q)) * paso(3.8, 1.3, d)); }
    // Las dos puntas de adelante de la laguna, donde no rebosa, también quedan metidas en la tierra.
    { const e = Math.hypot((x - LAGUNA.x) / LAGUNA.rx, (z - LAGUNA.z) / LAGUNA.rz) / radio(LAGUNA, Math.atan2((z - LAGUNA.z) / LAGUNA.rz, (x - LAGUNA.x) / LAGUNA.rx)), d = Math.hypot(x - LAGUNA.x, z - LAGUNA.z) * (1 - 1 / Math.max(0.01, e)); if (d > -0.6) r = mezcla(r, Math.max(r, orillaDe(x, z) + 0.6), (x < 27.4 ? paso(5.4, 7.2, 27.4 - x) : paso(9.2, 11.4, x - 27.4)) * paso(5, 1.6, d) * paso(-0.6, 0.6, d)); }
    for (const [d, a] of l) if (d < 0.75) r = Math.min(r, mezcla(a - 1.3, a + 0.2, paso(-0.3, 0.75, d)));
    return r;
  };
  // Los ríos de flores, por fuera del cono: [x arriba, x abajo, de qué altura, hasta cuál, medio ancho arriba, abajo].
  const COLADAS = [[4.6, -15.4, 47.5, 16.4, 1.4, 4.4], [51, 67, 34, 17.6, 1, 2.6]];
  const colada = (x, z, h) => { if (z < -6) return 0; let m = 0; COLADAS.forEach(([a, b, de, a0, w0, w1], i) => { const t = (de - h) / (de - a0); if (t < 0 || t > 1.06) return; const c = mezcla(a, b, t) + Math.sin(t * 7 + i * 2) * 1.5 * t, w = mezcla(w0, w1, t); m = Math.max(m, paso(w * 1.25, w * 0.6, Math.abs(x - c)) * mezcla(0.5, 1, paso(0, 0.55, t)) * paso(1.06, 0.96, t)); }); return m; };
  /** Lo más bajo de la falda: por delante se junta con el prado; por la espalda y por el poniente llega al lago y ahí se corta en farallón. */
  const baja = (x, z, d) => { const at = paso(-8, -44, z), q = d + (fbm(x * 0.07 + 3, z * 0.07 + 8, 2) - 0.5) * 16; return 8 - 24 * paso(mezcla(52, 33, at), mezcla(92, 50, at), q) * paso(24, 6, z); };
  const crudo = (x, z) => {
    const { g, d, u, v } = boca(x, z), y = borde(g) + (fbm(u * 5 + 3, v * 5, 2) - 0.5) * 1.2;
    if (d > 0) {
      // Por fuera, la falda de un volcán: empinada arriba y muy tendida abajo, con barrancas suaves.
      const c = fbm(u * 3.4 + 9, v * 3.4 + d * 0.01, 2) - 0.5;
      return baja(x, z, d) + (y - 8) * Math.exp(-d / 31) + c * Math.min(5, d * 0.24) - Math.max(0, z - 46) * 0.5;
    }
    // Por dentro, la pared: baja del borde a la orilla de la laguna, más tendida cuanto más abajo.
    const agua = orillaDe(x, z), l = Math.hypot((x - LAGUNA.x) / LAGUNA.rx, (z - LAGUNA.z) / LAGUNA.rz);
    if (l < 1.03) return agua - 1.5 * paso(1.03, 0.9, l);
    const k = Math.max(0.001, Math.hypot(x - LAGUNA.x, z - LAGUNA.z) * (1 - 1.03 / l)), t = tope(k / (k - d));
    return mezcla(agua + 0.1, y, t ** 1.15) + (fbm(x * 0.3, z * 0.3, 2) - 0.5) * 2.2 * t * (1 - t) * 4;
  };
  /** Del lado del lago la falda se corta en un farallón: ahí siguen, donde siempre, el túnel del tren, su bodega, la escalera del andén y la playa. */
  const alMar = (x, z, hoy, r) => mezcla(r, Math.min(r, hoy), paso(-24, -31, x + (fbm(z * 0.13 + 4, x * 0.05, 2) - 0.5) * 5) * paso(56, 50, z));
  // Detrás del beneficio queda un prado: ahí ondea la bandera de los 100 mil, fuera del cafetal.
  const prado = (x, z) => paso(1.15, 0.85, Math.hypot((x - 1) / 11, (z - 31) / 9.4));
  // ── Lo de atrás, que se ve al dar la vuelta ──
  /** Por dónde bajó la lava: del borde al lago, cada vez más ancha. Los mismos números están en el sombreador del suelo (volcan.mjs: TIERRA_ROJA). */
  const enColada = (x, z) => Math.abs(x - (25 + (-24 - z) * 0.2 + Math.sin(z * 0.11) * 3)) / mezcla(mezcla(3.4, 12.5, paso(-24, -62, z)), 16.5, paso(-56, -74, z)) + (fbm(x * 0.13 + 5, z * 0.13, 2) - 0.5) * 0.5;
  /** La falda de atrás: el espolón que baja de cada repisa del borde (sin él, la repisa queda sobre un pilar), la lava que llega al agua y, a su lado, la caleta. */
  const atras = (x, z, h) => {
    if (z > -14) return h;
    for (const [px, pz, r, y] of [[8.2, -14.8, 3.2, 54.2], [14.2, -24.6, 2.8, 53.4], [28.6, -26.2, 2, 45], [36.6, -25, 1.8, 44]]) { const d = Math.max(0, Math.hypot((x - px) * 1.35, z - pz) - r - 0.8), n = fbm(x * 0.2 + 1, z * 0.2, 2) - 0.5; h = Math.max(h, mezcla(h, y - 0.8 - d * 1.2 - n * Math.min(d, 12) * 0.5, paso(0.5, 4, pz - z))); }
    const q = enColada(x, z), c = Math.hypot((x - 2) / 16, (z + 60) / 12) + (fbm(x * 0.12, z * 0.12 + 7, 2) - 0.5) * 0.35;
    const playa = 1.7 - Math.max(0, -53 - z) * 0.13;
    if (c < 1.25 && z < -47) h = mezcla(Math.min(h, playa), h, paso(0.86, 1.1, c)), h = Math.max(h, mezcla(playa, -5, paso(0.95, 1.25, c)));
    if (z < -42 && q < 1.5) { const t = tope((-42 - z) / 29), r = mezcla(26.6, 1.1, t ** 0.9) + (fbm(x * 0.24, z * 0.1, 3) - 0.5) * 3.4 - Math.max(0, -71.6 - z + (fbm(x * 0.2 + 2, 3, 2) - 0.5) * 9) * 1.6; h = mezcla(r, h, Math.max(paso(0.82, 1.28, q), x < 25 ? paso(1.3, 1.05, c) * paso(0.55, 0.8, q) : 0)); }
    return h;
  };
  /** Las terrazas de atrás: el café sigue dando la vuelta, y se corta en la lava y antes del farallón. */
  const vuelta = (x, z, h) => paso(-15, -21, z) * paso(18.6, 20.4, h) * paso(1.3, 1.62, enColada(x, z)) * paso(44, 39, h + (fbm(x * 0.09, z * 0.09, 2) - 0.5) * 6) * paso(1.5, 4, boca(x, z).d) * paso(-27, -23, x);
  const mancha = (x, z, h) => { const { d } = boca(x, z); return paso(1.5, 4, d) * paso(43, 37, h + (fbm(x * 0.09, z * 0.09, 2) - 0.5) * 8) * paso(10.6, 12.2, h) * paso(54, 49, z) * paso(-27, -22, x) * paso(18, 21, Math.abs(x - 27.4) + Math.max(0, 8 - z) * 0.9) * paso(-26, -18, z) * (1 - prado(x, z)) * (colada(x, z, h) > 0.12 ? 0 : 1); };
  const aLaguna = (x, z) => Math.hypot((x - LAGUNA.x) / LAGUNA.rx, (z - LAGUNA.z) / LAGUNA.rz);
  return {
    losas: [], crudo,
    suelo(x, z, hoy) {
      const tapa = 13 + (fbm(x * 0.05 + 2, z * 0.05, 2) - 0.5) * 4, r = alMar(x, z, hoy, Math.hypot(x - C[0], z - C[1]) < 100 ? crudo(x, z) : -9), k = enPozas(x, z);
      const h = Math.max(-suave(-mezcla(hoy, -9, paso(-46, -54, z) * paso(-24, -16, x)), -tapa, 2.4), aTerrazas(atras(x, z, r), Math.max(mancha(x, z, r), z < -14 ? vuelta(x, z, r) : 0) * 0.9) - colada(x, z, r) * 0.5);
      return Math.abs(x - 27) < 26 && z > 1 && z < 48 ? acuna(x, z, k > 0 ? mezcla(h, rampa(x, z), k) : h) : h;
    },
    suyo: { POZAS, radio, paso: POR_TERRAZA, borde, boca, C, LAGUNA, cafetal: (x, z) => mancha(x, z, crudo(x, z)), enColada, terrazas: (x, z) => { const h = crudo(x, z); return Math.max(mancha(x, z, h), z < -14 ? vuelta(x, z, h) : 0); }, faseDeAtras: (x, z) => { const u = atras(x, z, crudo(x, z)) / POR_TERRAZA; return u - Math.floor(u); }, fase: (x, z) => { const u = crudo(x, z) / POR_TERRAZA; return u - Math.floor(u); }, colada: (x, z) => colada(x, z, crudo(x, z)),
      // Dónde se agarra algo verde: al pie de la pared, junto al agua, en el filo del borde y en la tierra que queda entre poza y poza.
      jardin: (x, z) => { const { d } = boca(x, z), l = aLaguna(x, z); if (z < 6 && d < -0.4 && l > 1.06) return Math.max(mezcla(0.34, 1, paso(1.5, 1.1, l)), paso(-3, -0.8, d)); if (z < 9 || z > 31 || Math.abs(x - 27.4) > 20) return 0;
        for (let i = 1; i < POZAS.length; i++) { const p = POZAS[i], u = (x - p.x) / p.rx, v = (z - p.z) / p.rz, e = Math.hypot(u, v) / radio(p, Math.atan2(v, u)); if (Math.hypot(x - p.x, z - p.z) * (1 - 1 / Math.max(0.01, e)) < 1.7) return 0; } return 0.85; } },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.6, 78.4], [-9.4, 70.6], [-15.4, 63], [-17.8, 55.6], [-14, 50.6, 11.2], [-6.6, 48.2, 12], [1.6, 44, 13], [8.6, 38.4, 14.4], [14.6, 34, 15.6, 'puente'], [40, 32.8, 16.6], [46, 28.8, 18], [52, 23, 20.6], [55.2, 16, 23.8], [54.2, 9.6, 26.8], [49.8, 5, 28.9], [44.6, 0.6, 30], [41.8, -5.6, 31.1], [36, -11, 32.4], [27.4, -13.6, 34], [19.4, -12.8, 35.8], [17, -9.8, 36.8], [15.6, -11.6, 38.2], [19, -14.6, 39.4], [25, -16.6, 40.8], [31.4, -17.2, 42.2], [37, -17.4, 43.2], [38.6, -19.2, 43.8], [34.6, -21.4, 44.2], [27.4, -22.6, 44.8], [21.8, -21.8, 46.8], [17.2, -20.2, 49.8], [13.8, -17.6, 52.3], [11, -15.2, 53.7]],
    rellanos: { cabana: [-7, 42.6, 5, 2, 1.6], patio: [-4.4, 53.2, 3.7, 3.4, 1.8], torre: [51.6, 1.2, 2.4, 1, 1.3], cumbre: [8.2, -14.8, 3.2, 1.6, 1.4], mirador: [14.2, -24.6, 2.8, 1.6, 1.2], arbolA: [28.6, -26.2, 2, 1.4, 1.4], arbolB: [36.6, -25, 1.8, 1.4, 1.4], osos: [5, 9.6, 2.6, 2.4, 1.6], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { cabana: 12, patio: 10.6, torre: 30.2, cumbre: 54.2, mirador: 53.4, arbolA: 45, arbolB: 44, osos: 27.6 },
    claros: [[27.4, 20, 17, 1.05], [42.4, 13.6, 5.4], [27, 41, 8.4], [27, -4, 20, 1], [5, 15, 7], [1, 31, 9]],
    rioAlto: [[27, 43.2, 11.7], [26.4, 46.4], [26, 48.6], [26.4, 50.6]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
