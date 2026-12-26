// La ceiba hueca: el árbol entero es la montaña. Sus gambas son la falda; el camino sube por el lomo de una, da la vuelta por dentro del tronco, que está abierto por delante, sale a la rama grande y cruza la corteza hasta la horqueta de arriba.
const FORMA = (() => {
  const CX = 26, CZ = -6, eje = tabla([[8, 26], [20, 25.6], [34, 26.4], [46, 25.6], [56, 24]]), ejeZ = () => CZ;
  const cuerpoT = tronco(eje, ejeZ, tabla([[6, 27], [12, 23], [18, 19.6], [24, 17.6], [30, 16.6], [36, 16.4], [41, 16.6], [44.6, 15.4], [46.6, 11.5], [48, 6], [49.4, 1], [52, -4]]), 2);
  // Las gambas: las dos de adelante enmarcan el hueco; por la de la izquierda sube el camino.
  const G = [
    gamba(CX, CZ, -0.78, { L: 57, alto: 25.6, base: 12.5, ancho: 1.9, cae: 1.7, tuerce: 0.8, s: 1 }), gamba(CX, CZ, 0.74, { L: 52, alto: 38, ancho: 1.5, cae: 2, s: 3 }), gamba(CX, CZ, 1.14, { L: 60, alto: 38, ancho: 1.7, cae: 1.9, s: 5 }),
    gamba(CX, CZ, -1.22, { L: 62, alto: 40, ancho: 1.6, cae: 2, s: 8 }), gamba(CX, CZ, 1.58, { L: 60, alto: 40, ancho: 1.6, cae: 1.9, s: 11 }), gamba(CX, CZ, -1.7, { L: 60, alto: 40, ancho: 1.6, cae: 1.9, s: 14 }), gamba(CX, CZ, 2.3, { L: 46, alto: 36, ancho: 1.6, cae: 2, s: 17 }), gamba(CX, CZ, -2.4, { L: 46, alto: 36, ancho: 1.6, cae: 2, s: 20 }),
  ];
  const RAMAS = [
    [[36, 31, -4, 5], [47, 33.4, -1.4, 3.5], [58, 35.8, 0, 2.5], [67, 37, -1, 1.7], [76, 35.4, -3, 1]], // la grande, de la que cuelgan los nidos
    [[34, 38, -8, 4.4], [44, 40.4, -7, 2.7], [53, 40.4, -4.4, 2], [58.6, 37.4, -1.6, 1.7]], // por donde se regresa: sale del tronco y baja a juntarse con la otra
    [[15, 38.6, -4, 4.8], [6, 41.2, -1.8, 3.6], [-3.4, 42.4, -1.4, 2.6], [-11, 40, -4, 1.7], [-16.4, 36, -5, 0.9]], // la de los tres
    [[18, 44, -9, 3.6], [8, 47.4, -11, 2.4], [-2, 48, -12, 1.4]], [[34, 44, -10, 3.6], [44, 46.6, -12, 2.4], [54, 47.6, -13, 1.4]],
    [[12, 43.6, -4, 3.6], [11, 47, -5, 2.6], [16.4, 48.8, -4, 2.3], [21, 50.6, -3, 2.2], [25.4, 51.4, -4, 3]], [[27, 44, -7, 5], [27, 51, -6, 2.6]], // la horqueta de la cumbre
    [[60, 37, -3, 1.6], [70, 40.6, -7, 1.1]],
  ].map(ramaDe);
  /** El hueco: una ojiva abierta por delante, tan alta como un campanario. */
  const HUECO = huevo(28.4, 22.8, 3.6, 10, 17.6, 14.4, -0.06), BOCA = huevo(23.6, 23, 14, 13.2, 17, 14.4), BOVEDA = huevo(28.4, 30.4, 1.4, 10, 9.8, 12), hueco = (x, y, z) => Math.max(une(une(HUECO(x, y, z), BOVEDA(x, y, z), 1.5), BOCA(x, y, z), 1.5) + ruido3(x, y * 0.4, z, 0.35) * 0.9, 12.7 - y);
  const lomo = [...[50, 45, 40, 35, 30, 26].map((u) => G[0].lomo(u)), [11, 13, 17.4], [16.4, 11.4, 17.9]];
  // Adentro, tres rampas: la primera por delante, la segunda más atrás y la tercera pegada al fondo. Como cada una queda detrás de la anterior, ninguna le tapa la cara a quien sube.
  const dentro = [[21.4, 10.6, 18.4], [26.4, 10.2, 19.1], [31.2, 9.4, 19.9], [34.6, 7.8, 20.7], [35.6, 5.4, 21.5], [33.6, 3.8, 22.3], [29.8, 3.4, 23.2], [26.4, 3.2, 24.1], [23.8, 2, 25], [23, -0.4, 25.9], [24.4, -2.4, 26.7], [27.4, -3, 27.6], [30.4, -2.6, 28.6], [33.8, -0.8, 29.5], [35.8, 2.4, 30.4], [36.4, 6, 31.3]];
  const fuera = [[38, 8, 32.3], [41, 7, 33.5], [44, 3.8, 34.8], [47.4, 1.6, 36], [51.4, 1, 37.2], [55.6, 1, 38.2], [58.4, -0.6, 39], [56.6, -3.4, 39.9], [52, -5, 41.2], [47, -4, 42.4], [43.2, -0.2, 43.2], [39.8, 5.4, 43.6]];
  const frente = [[35.4, 9, 43.9], [30, 10.8, 44.2], [24, 11, 44.5], [18, 9.6, 44.9], [12.6, 6, 45.4], [9, 1.4, 46.4], [8.4, -3, 47.8], [11.6, -5.4, 49.4], [15.8, -4.2, 51], [19.4, -2.2, 52.5], [22.4, -2.2, 53.8]];
  const ARRIBA = [...lomo, ...dentro, ...fuera, ...frente], libre = aireDe(ARRIBA, [[-3.4, 45, 1.6, 6], [24.6, 54, -3.4, 5.4], [62.6, 38.6, 1.4, 4]]);
  const PISOS = [[28, 51.4, -16, 16, 6, 8], [36, 49.4, -5, 9.6, 3.6, 6], [6, 48.4, -15, 12, 4.8, 7.6], [50, 48, -15, 12, 4.6, 7.6], [-7, 41, -8.8, 9, 3.7, 6.8], [76, 41.6, -8, 9.4, 3.5, 6.8], [-13, 34.4, -5, 4.7, 2.3, 4.2], [80, 36, -4.6, 6, 2.2, 4.6]];
  const hojas = copa(PISOS, libre);
  const madera = (x, y, z) => { let d = cuerpoT(x, y, z); if (d < 34) for (const g of G) d = une(d, g(x, y, z), 2.6); for (const r of RAMAS) d = une(d, r(x, y, z), 1.6); return resta(d + ruido3(x, y * 0.35, z, 0.5) * 0.5, hueco(x, y, z), 0.7); };
  const cuerpo = (x, y, z) => Math.min(madera(x, y, z), hojas(x, y, z));
  void pico; void pegados; void frenteDe;
  return {
    losas: [], alza: 0.12, talud: 1.5, suyo: { cuerpo, madera, hojas, hueco, PISOS, G, CX, CZ, eje },
    claros: [[26, 16, 33, 1.5], [-19, 39, 10.5]],
    suelo(x, z, hoy) { return -suave(-hoy, -12.8 - (fbm(x * 0.06, z * 0.06, 2) - 0.5) * 2, 2.4); },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.6, 62.6], [-13.4, 55], [-13.4, 48], [-12.6, 41.4], [-11.4, 35.4], ...ARRIBA.map((q) => [...q, 'rama'])],
    rellanos: { cabana: [-21.4, 41, 4, 2.2, 1.4], torre: [59.6, 0, 2.6, 0.8, 1.3], cumbre: [25, -3.6, 3.2, 0.8, 1.3], osos: [-3.4, 1.4, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 38.9, cumbre: 53.9, osos: 45 }, sueltos: ['torre', 'cumbre', 'osos'],
    rioAlto: [[27, 14, 12.6], [27.4, 20, 12.2], [27, 28], [26, 36], [25.8, 44], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
