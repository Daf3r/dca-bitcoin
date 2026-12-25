// Los pinares: torres de granito con pinos en la pared. El camino sube en diagonales largas y pasa de una torre a otra por puentes.
const FORMA = (() => {
  const { hypot } = Math, loma1 = (x, z, cx, cz, rx, rz, y) => y * Math.max(0, 1 - ((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2) ** 1.3;
  const losas = [
    // La torre del centro: varios pilares juntos, con grietas hondas entre uno y otro. La cumbre, su hombro y los que la sostienen.
    losa(23.4, -1.4, 7.2, 6.6, 57.6, { n: 8, s: 3 }), losa(17.4, -8, 5.6, 4.8, 55.4, { s: 5, cae: [0.3, 0] }), losa(29.4, -8, 4.6, 4.6, 53, { s: 8 }),
    losa(36.2, 1.8, 6, 5.5, 46.2, { s: 11 }), losa(13.8, 1.4, 3.9, 5.4, 52, { s: 12 }), losa(19.4, 4.8, 5.6, 4.6, 51.4, { s: 14, cae: [-0.2, 0] }), losa(27.4, 5, 5, 4.8, 48.4, { s: 17 }),
    losa(14, 9.2, 3.8, 4.2, 41.4, { s: 19, cae: [0.2, 0] }), losa(20.8, 10.2, 5, 5, 43.5, { s: 21, b: 0.4, cae: [0.24, 0], tuerce: 0.1 }), losa(28.6, 10.2, 5.2, 5, 45.4, { s: 22, b: 0.4, tuerce: 0.1 }), losa(36.6, 8, 3.8, 3.8, 32.4, { s: 25 }),
    // La de la izquierda, con la terraza del segundo refugio.
    losa(-1, 0.6, 6.2, 5.8, 45.6, { s: 23, cae: [-0.16, 0] }), losa(4.6, -4.6, 3.6, 4, 40, { s: 26 }), losa(-7.6, -1, 4, 4.6, 38.6, { s: 31 }), losa(-1.6, 8.2, 8.8, 5.4, 33.4, { n: 9, s: 29 }), losa(-9, 7.4, 3.4, 3.8, 28, { s: 33 }), losa(4.4, 12.4, 3.6, 3, 25.6, { s: 35 }),
    // La de la derecha: tres agujas juntas y dos escalones.
    losa(54.4, -3, 5.6, 5.6, 53, { s: 37, cae: [0.24, 0] }), losa(51, 1.6, 4, 4.8, 42.6, { s: 41 }), losa(60.6, 0.8, 4.6, 5, 45, { s: 43 }), losa(54.6, 6, 4.6, 4.2, 35, { s: 45 }), losa(66.4, -4, 4, 4.6, 34.6, { s: 47 }), losa(61.6, 7, 3.8, 3.6, 28, { s: 49 }),
    // De donde nace el agua, entre las dos: la pared del fondo y el escalón del primer salto.
    losa(44.6, -6, 5, 4.4, 38.6, { s: 61 }), losa(44.6, 5.2, 3.8, 3.4, 24.6, { s: 63, b: 0.3 }),
    // Sueltas, más bajas, a los lados.
    losa(-18.6, -6, 4.4, 4.6, 32.5, { s: 51 }), losa(-24, -8, 3.4, 3.8, 25.4, { s: 53 }), losa(74.6, -8, 3.8, 4.2, 28.5, { s: 57 }), losa(80.4, -6, 3, 3.4, 22, { s: 59 }),
  ];
  for (const l of losas) if (l.w && ![19, 21, 22].includes(l.s)) l.mella = l.arriba(l.c[0], l.c[1]) > 27 ? 2.6 : 1.6;
  return {
    losas,
    /** Hasta los 15 metros, el pie de hoy; de ahí, un monte de pinos ancho, que hacia la derecha llega más lejos. */
    suelo(x, z, hoy) {
      const ancha = loma1(x, z, 46, -4, 52, 46, 21) + (z < 58 ? 0 : 0), tapa = 17.5 + (fbm(x * 0.05 + 2, z * 0.05, 2) - 0.5) * 7 - Math.max(0, z - 20) * 0.02;
      return Math.max(-suave(-hoy, -tapa, 2.4), ancha > 2 ? ancha - 2 + (fbm(x * 0.07, z * 0.07, 2) - 0.5) * 4 : -9);
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-10.4, 54.6], [-3, 50.4], [6, 48.6], [14, 46.8], [22, 44.8, undefined, 'puente'], [28.8, 43], [37, 39.6], [44.4, 34.4], [47, 28.6, 20.2], [43.6, 23, 21.6, 'puente'], [37.8, 19, 23.8], [30, 17.8, 26.4], [22, 17.6, 29], [14, 16, 31.4, 'puente'], [5.4, 14.6, 33.3], [1.2, 13.4, 34.3], [-2.4, 11.8, 35.4], [-1.9, 8.8, 36.4], [1.4, 7.8, 37.7], [5, 8, 39, 'puente'], [12.4, 10.8, 41.2], [19.6, 12, 43.2], [24.6, 12, 45], [26.2, 9.9, 46.6], [23.8, 7.8, 48.3], [20, 7.4, 50.2], [14.4, 5.4, 52.4], [15.2, 2, 54.8], [18.6, 1.4, 57.2]],
    rellanos: { cabana: [4.6, 41, 4, 2.2, 1.4], torre: [-7.6, 9.2, 2.6, 0.8, 1.3], cumbre: [23.6, -2, 3.2, 0.8, 1.3], osos: [40.4, 2.4, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 33.6, cumbre: 57.6, osos: 46.2 },
    rioAlto: [[43.8, 11.6], [42.2, 15.6], [40, 20], [38.4, 25], [35, 31], [30.6, 37], [27, 43], [25.6, 47.4], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
