// La ceiba hueca: el árbol entero es la montaña. Sus gambas son la falda; el camino sube por el lomo de una, da la vuelta por dentro del tronco, que está abierto por delante, sale a la rama grande y cruza la corteza hasta la horqueta de arriba.
/** Los cojines de la copa. Cada piso lleva su orilla, que es lo que se ve desde el valle, de tres hileras; por arriba y por detrás, unos cuantos grandes. `l`: [x, y, z, ancho, alto, hondo]. Junto al camino y donde alguien se sienta (`libre`), ni uno. Devuelve [x, y, z, radio, piso]. */
function cojinesDe(l, libre, s = 61) {
  const az = semilla(s), B = [], pon = (x, y, z, R, k) => { const d = libre(x, y, z); if (d > R * 0.8) B.push([x, y, z, Math.min(R, d), k]); };
  l.forEach(([a, b, c, rx, ry, rz], k) => {
    const L = Math.PI * Math.sqrt((rx * rx + rz * rz) / 2);
    for (const [h, q, paso1, R] of [[-0.12, 0.97, 2.7, 2], [0.4, 0.88, 2.9, 2.3], [0.84, 0.62, 3.5, 2.7]]) { const n = Math.ceil((L * q) / paso1), g = az(); for (let i = 0; i < n; i++) { const w = ((i + g + (az() - 0.5) * 0.5) / n) * Math.PI * 1.24 - 0.12 * Math.PI, e = q * (0.94 + az() * 0.1); pon(a + Math.cos(w) * rx * e, b + ry * (h + (az() - 0.5) * 0.24), c + Math.sin(w) * rz * e, R * (0.86 + az() * 0.4), k); } }
    for (let i = 0, n = Math.ceil((rx * rz) / 9); i < n; i++) { const r = Math.sqrt((i + 0.5) / n) * 0.86, w = i * 2.39996, x = Math.cos(w) * r, z = Math.sin(w) * r; pon(a + x * rx, b + ry * (0.62 * Math.sqrt(1 - r * r) + 0.1), c + z * rz, 3.6 + az(), k); if (i % 2) pon(a + x * rx, b - ry * 0.1, c + z * rz, 3 + az(), k); }
  });
  return { B, l };
}
const FORMA = (() => {
  const CX = 26, CZ = -6, eje = tabla([[8, 26], [20, 25.6], [34, 26.4], [46, 25.6], [56, 24]]), ejeZ = () => CZ;
  const cuerpoT = tronco(eje, ejeZ, tabla([[6, 27], [12, 23], [18, 19.6], [24, 17.6], [30, 16.6], [36, 16.4], [41, 16.6], [44.6, 15.4], [46.6, 11.5], [48, 6], [49.4, 1], [52, -4]]), 2);
  // Las gambas: las dos de adelante enmarcan el hueco; por la de la izquierda sube el camino.
  const G = [
    gamba(CX, CZ, -0.78, { L: 57, alto: 25.6, base: 12.5, ancho: 1.9, cae: 1.7, tuerce: 0.8, s: 1 }), gamba(CX, CZ, 0.74, { L: 52, alto: 38, ancho: 1.5, cae: 2, s: 3, hunde: 12 }), gamba(CX, CZ, 1.14, { L: 60, alto: 38, ancho: 1.7, cae: 1.9, s: 5, hunde: 12 }),
    gamba(CX, CZ, 1.58, { L: 60, alto: 40, ancho: 1.6, cae: 1.9, s: 11, hunde: 12 }), gamba(CX, CZ, -1.7, { L: 60, alto: 40, ancho: 1.6, cae: 1.9, s: 14, hunde: 12 }), gamba(CX, CZ, 2.3, { L: 46, alto: 36, ancho: 1.6, cae: 2, s: 17, hunde: 12 }), gamba(CX, CZ, -2.4, { L: 46, alto: 36, ancho: 1.6, cae: 2, s: 20, hunde: 12 }),
  ];
  const RAMAS = [
    // La raíz en arco: sale de la falda del tronco, vuela sobre el prado y se clava lejos. En su lomo va la casa del algodón (100 mil).
    [[17, 31, -5, 6.4], [7, 28.4, 0.6, 4.6], [-3.4, 24.6, 5.4, 3.5], [-13.6, 19.4, 9.4, 3], [-21.8, 14.6, 12, 2.5], [-28, 9, 14, 2.3]], [[-10.4, 19.8, 8.6, 2.4], [-11.6, 15.6, 12.6, 1.6], [-14.6, 10.6, 16.4, 1.7]],
    [[36, 31, -4, 5], [47, 33.4, -1.4, 3.5], [58, 35.8, 0, 2.5], [67, 37, -1, 1.7], [76, 35.4, -3, 1]], // la grande, de la que cuelgan los nidos
    [[34, 38, -8, 4.4], [44, 40.4, -7, 2.7], [53, 40.4, -4.4, 2], [58.6, 37.4, -1.6, 1.7]], // por donde se regresa: sale del tronco y baja a juntarse con la otra
    [[15, 38.6, -4, 4.8], [6, 41.2, -1.8, 3.6], [-3.4, 42.4, -1.4, 2.6], [-11, 40, -4, 1.7], [-16.4, 36, -5, 0.9]], // la de los tres
    // Las que sostienen la copa: salen de lo alto del tronco y se abren como las varillas de un paraguas.
    [[18, 43, -10, 5], [8, 47.6, -14, 3.3], [-3, 50.4, -16, 2]], [[34, 43, -11, 5.4], [46, 47.8, -15, 3.6], [59, 50.6, -17, 2.4], [72, 51, -15, 1.4]], [[25, 45, -13, 6], [30, 53, -21, 3.6]], [[20, 45, -13, 4.6], [13, 52, -19, 2.8]],
    [[37, 41.6, -8, 3.4], [49, 45.6, -9, 2.5], [62, 47, -9.4, 1.7], [74, 45.4, -8, 1.1]],
    [[12, 43.6, -4, 3.6], [11, 47, -5, 2.6], [16.4, 48.8, -4, 2.3], [21, 50.6, -3, 2.2], [25.4, 51.4, -4, 3]], [[27, 44, -7, 5], [27, 51, -6, 2.6]], // la horqueta de la cumbre
    [[68, 37, -2, 1.7], [77, 40.4, -5, 1.2]],
  ].map(ramaDe);
  /** El hueco: una ojiva abierta por delante, tan alta como un campanario. */
  const HUECO = huevo(28.4, 22.8, 3.6, 10, 17.6, 14.4, -0.06), BOCA = huevo(23.6, 23, 14, 13.2, 17, 14.4), BOVEDA = huevo(28.4, 30.4, 1.4, 10, 9.8, 12);
  /** La ventana grande de afuera, en lo alto del pilar izquierdo: un cuartito tallado, donde se asoma quien vive ahí. */
  const VENTANA = [15.2, 37.4, 6.4], CUARTO = huevo(...VENTANA, 2.85, 2.85, 3.9), hueco = (x, y, z) => Math.min(Math.max(une(une(HUECO(x, y, z), BOVEDA(x, y, z), 1.5), BOCA(x, y, z), 1.5) + ruido3(x, y * 0.4, z, 0.35) * 0.9, 12.7 - y), CUARTO(x, y, z));
  const lomo = [...[50, 45, 40, 35, 30, 26].map((u) => G[0].lomo(u)), [11, 13, 17.4], [16.4, 11.4, 17.9]];
  // Adentro, tres rampas: la primera por delante, la segunda más atrás y la tercera pegada al fondo. Como cada una queda detrás de la anterior, ninguna le tapa la cara a quien sube.
  const dentro = [[21.4, 10.6, 18.4], [26.4, 10.2, 19.1], [31.2, 9.4, 19.9], [34.6, 7.8, 20.7], [35.6, 5.4, 21.5], [33.6, 3.8, 22.3], [29.8, 3.4, 23.2], [26.4, 3.2, 24.1], [23.8, 2, 25], [23, -0.4, 25.9], [24.4, -2.4, 26.7], [27.4, -3, 27.6], [30.4, -2.6, 28.6], [33.8, -0.8, 29.5], [35.8, 2.4, 30.4], [36.4, 6, 31.3]];
  const fuera = [[38, 8, 32.3], [41, 7, 33.5], [44, 3.8, 34.8], [47.4, 1.6, 36], [51.4, 1, 37.2], [55.6, 1, 38.2], [58.4, -0.6, 39], [56.6, -3.4, 39.9], [52, -5, 41.2], [47, -4, 42.4], [43.2, -0.2, 43.2], [39.8, 5.4, 43.6]];
  const frente = [[35.4, 9, 43.9], [30, 10.8, 44.2], [24, 11, 44.5], [18, 9.6, 44.9], [12.6, 6, 45.4], [9, 1.4, 46.4], [8.4, -3, 47.8], [11.6, -5.4, 49.4], [15.8, -4.2, 51], [19.4, -2.2, 52.5], [22.4, -2.2, 53.8]];
  const ARRIBA = [...lomo, ...dentro, ...fuera, ...frente], libre = aireDe(ARRIBA, [[-3.4, 45, 1.6, 6], [24.6, 54, -3.4, 5.4], [62.6, 38.6, 1.4, 4]]);
  // La copa: un paraguas ancho y plano, por detrás de la cumbre. Arriba casi no sube ni baja; en las puntas cae.
  const COPA = cojinesDe([
    [28, 54.2, -25, 17, 5, 10], [11, 52.8, -21, 13, 5, 9], [48, 54.4, -23, 15.5, 5.2, 10], [67, 52, -18, 13.5, 5, 9], [83, 47.4, -12, 11, 4.6, 8], // atrás, de punta a punta
    [-0.2, 48.2, -13, 8.6, 4.4, 7.4], [43.6, 51.6, -10, 9.6, 3.6, 6.4], [61, 48.4, -11, 9.6, 4, 6.4], [77, 43.4, -7.6, 8.6, 3.6, 6], // adelante, más bajos
    [-9.6, 41.4, -8, 6.2, 3.2, 5.4], [88, 38.8, -5.4, 6.4, 2.8, 5],
  ], libre);
  const madera = (x, y, z) => { let d = cuerpoT(x, y, z); if (d < 34) for (const g of G) d = une(d, g(x, y, z), 2.6); for (const r of RAMAS) d = une(d, r(x, y, z), 1.6); return resta(d + ruido3(x, y * 0.35, z, 0.5) * 0.5, hueco(x, y, z), 0.7); };
  const cuerpo = madera, hojas = () => 20;
  // El agua: nace en una taza hundida entre las raíces, dentro del hueco, y corre a la poza siempre de bajada. `OJO.y`, el nivel del agua.
  const OJO = { x: 28, z: 4.4, rx: 5.6, rz: 4, y: 13.2 }, orilla = (a) => 1 + 0.1 * Math.sin(a * 2 + 1.1) + 0.06 * Math.sin(a * 3 + 0.4), RIO = [[27.7, 5.6, 13.4], [27.8, 9.4, 13.47], [28.3, 14, 13.44], [27.2, 20, 13.41], [28, 27, 13.38], [26.6, 34, 13.34], [25.2, 41, 13.31], [25.7, 47, 13.28], [26.2, 52.1, 13.24]], cauce = tabla(RIO.map(([x, z]) => [z, x]));
  /** Las rampas del hueco van sobre vigas de madera, de pared a pared: [x, y, z]. Y sus puntales. */
  const VIGAS = [
    [[10.6, 16.9, 9.8], [14.2, 17.5, 10.7], [17.6, 18, 11], [21.4, 18.4, 10.6], [26.4, 19.1, 10.2], [31.2, 19.9, 9.4], [34.6, 20.6, 7.9], [37.6, 21, 5.2], [40.8, 21.2, 1.4]], [[40.6, 20.6, 0.4], [36.8, 21.3, 3.8], [33.6, 22.3, 3.8], [29.8, 23.2, 3.4], [26.4, 24.1, 3.2], [23.8, 25, 2], [16.6, 25.9, 0.2]],
    [[16.4, 25.5, -1.4], [23, 26.1, -1.5], [24.6, 26.7, -2.4], [27.4, 27.6, -3], [30.4, 28.6, -2.6], [33.8, 29.5, -0.8], [35.8, 30.4, 2.4], [37.3, 31, 4.6], [41, 31.4, 3.6]],
  ], PUNTALES = [[[39, 15.4, 6.6], [32.6, 19.6, 9]], [[11.6, 13.2, 10.4], [19, 17.7, 11]], [[39.4, 16.4, 2], [32.6, 22, 3.6]], [[17.4, 20.6, 0.2], [23.4, 24.6, 1.8]], [[27.6, 22.6, -11.4], [28.4, 27.3, -2.9]], [[36.4, 24.4, -8], [34, 29, -0.8]]];
  void pico; void pegados; void frenteDe;
  return {
    losas: [], alza: 0.12, talud: 1.5, suyo: { cuerpo, madera, hojas, hueco, COPA, VENTANA, G, CX, CZ, eje, OJO: { ...OJO, orilla }, VIGAS, PUNTALES },
    claros: [[26, 16, 33, 1.5], [-13, 13, 12.5], [24, 50, 11, 1.4]],
    suelo(x, z, hoy) {
      let h = -suave(-hoy, -12.8 - (fbm(x * 0.06, z * 0.06, 2) - 0.5) * 2, 2.4); if (x < 8 || x > 46 || z < -12 || z > 56) return h;
      h = mezcla(h, 13.46, paso(1.2, 0.8, Math.hypot((x - 27) / 14, (z - 5) / 12))); // el piso del hueco, parejo
      const u = tope((z - 8) / 42); h = mezcla(h, mezcla(13.5, 13.34, u) + 0.1 * Math.sin(z * 0.3 + x * 0.2), paso(9.5, 3, Math.abs(x - cauce(z))) * paso(4, 9, z) * paso(55.6, 52, z)); // el prado baja hacia el cauce, y no al revés
      const a = Math.atan2(z - OJO.z, x - OJO.x), e = Math.hypot((x - OJO.x) / OJO.rx, (z - OJO.z) / OJO.rz) / orilla(a); return mezcla(h, 12.5, paso(1.06, 0.7, e));
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.6, 62.6], [-13.4, 55], [-13.4, 48], [-12.6, 41.4], [-11.4, 35.4], ...ARRIBA.map((q) => [...q, 'rama'])],
    rellanos: { cabana: [-13.4, 9.6, 3.4, 0.8, 1.3], torre: [59.6, 0, 2.6, 0.8, 1.3], cumbre: [25, -3.6, 3.2, 0.8, 1.3], osos: [-3.4, 1.4, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { cabana: 21.9, torre: 38.9, cumbre: 53.9, osos: 45, poza: 10.5 }, sueltos: ['cabana', 'torre', 'cumbre', 'osos'],
    rioAlto: RIO,
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
