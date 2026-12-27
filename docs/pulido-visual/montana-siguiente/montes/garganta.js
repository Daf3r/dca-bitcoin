// La garganta (boceto 56, los pinares B): dos muros de granito partidos de arriba abajo y, en medio, una aguja sola. El camino cruza el vacío cuatro veces; la última, por el tronco de un pino.
const FORMA = (() => {
  const { hypot } = Math, loma1 = (x, z, cx, cz, rx, rz, y) => y * Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2) ** 1.3;
  const losas = [
    // El muro de la izquierda: la cumbre, sus hombros y las columnas de delante, por donde va la repisa.
    losa(19, -2.6, 7.4, 6.4, 57.6, { n: 8, s: 3 }), losa(12.4, -8, 5.6, 5, 53.6, { s: 5, cae: [0.3, 0] }), losa(9.6, 0.4, 5, 5, 50.6, { s: 12 }), losa(1.6, -1.6, 6, 5.2, 48, { n: 8, s: 23, tuerce: 0.12 }), losa(-5.4, -4, 4, 4.4, 38, { s: 31 }),
    losa(16.6, 5.4, 6.2, 5, 45, { s: 14 }), losa(7, 6.6, 6, 4.4, 40.6, { s: 17 }), losa(-2.6, 7, 6, 4.6, 36.6, { s: 29 }), losa(13.8, 11, 9, 4.4, 34, { n: 9, s: 21, tuerce: 0.1 }), losa(2, 12, 8, 4, 31.6, { n: 9, s: 33, tuerce: 0.1 }), losa(-10, 5, 3.6, 4, 29.6, { s: 35 }),
    // La aguja: sola en medio del vacío.
    losa(33, 3.6, 3.7, 3.9, 40.6, { n: 9, s: 61, b: 0.4, tuerce: 0.1, w: 11 }), losa(33.6, 4, 4.5, 4.6, 33, { n: 8, s: 63, w: 7 }), losa(33.2, 5, 5.6, 5.4, 26.6, { n: 8, s: 65, w: 6 }),
    // De donde nace el agua: la pared del fondo, más baja que los puentes, con una canal entre dos hombros. El agua sale del labio de en medio y baja pegada a la piedra.
    losa(41.4, -12, 6.6, 4, 39.8, { s: 66 }), losa(37.2, -6.6, 3, 3.8, 38.8, { n: 7, s: 67 }), losa(45.3, -6.6, 2.9, 3.8, 38, { n: 7, s: 69 }), losa(41.3, -7.8, 2.5, 3.4, 36, { n: 7, s: 71 }), losa(26.6, -9, 4, 3.6, 31, { s: 68 }),
    // El muro de la derecha.
    losa(49.6, -4.4, 7, 6, 51.8, { n: 8, s: 37 }), losa(58, -3.6, 5.6, 5.6, 53.6, { s: 41, cae: [0.2, 0] }), losa(64.6, -2, 4.6, 5, 46, { s: 43 }), losa(70.4, -4, 4, 4.4, 37.6, { s: 47 }),
    losa(48.4, 4, 6, 4.6, 43.6, { n: 8, s: 45 }), losa(57, 4, 6.4, 5, 47, { n: 8, s: 49 }), losa(64, 5.4, 4.4, 4.4, 38, { s: 51 }), losa(50, 9.6, 7, 4.2, 38.6, { n: 9, s: 53, tuerce: 0.12 }), losa(59.4, 10.2, 5.4, 4, 35.4, { n: 8, s: 55, tuerce: 0.12 }), losa(69.6, 4, 3.6, 3.8, 29, { s: 57 }),
    // Sueltas, más bajas, a los lados.
    losa(-17.6, -5, 4, 4.4, 30, { s: 52 }), losa(-23.4, -8, 3.2, 3.6, 24, { s: 54 }), losa(78, -7, 3.8, 4.2, 28.5, { s: 58 }), losa(84, -6, 3, 3.4, 21, { s: 59 }),
  ];
  for (const l of losas) if (l.w && ![61, 23, 21, 33].includes(l.s)) l.mella = l.arriba(l.c[0], l.c[1]) > 27 ? 2.4 : 1.6;
  return {
    losas,
    /** Hasta los 15 metros, el pie de hoy; de ahí, un monte de pinos ancho. Entre los dos muros baja: por ahí sale el agua. */
    suelo(x, z, hoy) {
      const ancha = loma1(x, z, 46, -4, 52, 46, 21), tapa = 17.5 + (fbm(x * 0.05 + 2, z * 0.05, 2) - 0.5) * 7 - Math.max(0, z - 20) * 0.02;
      const h = Math.max(-suave(-hoy, -tapa, 2.4), ancha > 2 ? ancha - 2 + (fbm(x * 0.07, z * 0.07, 2) - 0.5) * 4 : -9);
      return h - 5 * Math.max(0, 1 - hypot((x - 31) / 8, (z - 9) / 15)) ** 0.7;
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-10.4, 54.6], [-3, 50.4], [6, 48.6], [14, 46.8], [22, 44.8, undefined, 'puente'], [28.8, 43], [38, 40], [47, 36.4], [55, 31.4], [58.6, 25.6, 19.6], [57.4, 20.4, 21.4], [52, 17.4, 23.4], [46.4, 16, 25.2, 'puente'], [21.6, 16.2, 28.4], [14, 16, 30], [6, 15.6, 31.6], [-1, 14.4, 33.2], [-4.4, 12, 34.6], [-2.2, 10, 35.8], [4, 10, 37.4], [12, 9.6, 39.2], [19.4, 8.6, 40.6, 'puente'], [31, 6.4, 41], [35, 6.2, 41.2, 'puente'], [45.4, 7.4, 43], [52, 8, 44.8], [58.6, 7.2, 46.6], [60.6, 4.6, 47.8], [57, 2.6, 49.2], [51.6, 1, 50.8], [47.4, 0, 52.2, 'puente'], [25.2, -0.6, 57], [21.4, -0.8, 57.6]],
    rellanos: { cabana: [6.4, 41.4, 4.4, 2.2, 1.4], torre: [33, 2.6, 3, 0.8, 1.2], cumbre: [17.6, -2.8, 3.2, 0.8, 1.3], osos: [2.2, -1, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 40.8, cumbre: 57.6, osos: 48 },
    rioAlto: [[31, 15], [30.4, 20], [30, 25], [29, 31], [28.2, 37], [27, 43], [25.6, 47.4], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
