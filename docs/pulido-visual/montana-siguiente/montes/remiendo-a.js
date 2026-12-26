// «La capa»: el rey de piedra, sentado en su trono. Su capa baja hasta el valle y es una colcha: cada remiendo es un mundo. Se sube por los pliegues.
const FORMA = (() => {
  const { abs, hypot, sin, cos, atan2, max, min } = Math, CX = 27, CZ = -5;
  /** La caída de la capa: de los hombros al prado. `r`, metros desde el eje. */
  const caida = tabla([[0, 36], [9, 35], [14, 30.4], [20, 25.6], [28, 20.6], [36, 17.4], [46, 14.9], [53, 13.8], [59, 12.9], [65, 11.3], [71, 9], [76, 6.9], [79, 5.2], [80.5, 1], [82, -8]]);
  /** Los pliegues: nacen en los hombros y se abren hasta la orilla. De filo vivo, como tallados. */
  const pliegue = (x, z) => { const a = atan2(x - CX, z - CZ), r = hypot(x - CX, z - CZ), u = a * 1.75 + sin(a * 2.3 + 1) * 0.42 + (r - 30) * 0.004, f = abs(u - Math.round(u)) * 2; return (0.5 - f) * mezcla(0.6, 5, paso(12, 34, r)) * mezcla(1, 0.42, paso(40, 74, r)); };
  /** Hasta dónde llega la orilla en cada dirección (0, a quien mira; en radianes), con su ondulado. */
  const orilla = tabla([[-3.15, 50], [-2, 52], [-1.57, 56], [-1.05, 66], [-0.7, 76], [-0.3, 80], [0, 77], [0.3, 73], [0.62, 66], [1.05, 58], [1.57, 54], [2, 52], [3.15, 50]]);
  const radio = (x, z) => { const a = atan2(x - CX, z - CZ); return (hypot(x - CX, z - CZ) * 79) / (orilla(a) + sin(a * 11 + 1) * 1.6); };
  const capa = (x, z) => caida(radio(x, z)) + pliegue(x, z);
  // Las rodillas, debajo de la colcha, y el regazo en medio.
  const PIERNAS = [[hueso([20, 19, 0], [12.4, 18.4, 19.6], 7, 5), hueso([12.4, 18.4, 19.6], [9.6, 8, 25], 5, 6.6)], [hueso([34, 19, 0], [41.6, 18.4, 19.6], 7, 5), hueso([41.6, 18.4, 19.6], [44.4, 8, 25], 5, 6.6)]].flat();
  // El regazo: la tela tensa de rodilla a rodilla, un poco hundida en medio.
  const REGAZO = huevo(CX, 17.4, 9, 15, 5.4, 13);
  const TORSO0 = huevo(CX, 29.4, -5, 13.6, 14.6, 9.8), TORSO = (x, y, z) => { const a = atan2(x - CX, z - CZ + 3); return TORSO0(x, y, z) - (abs(sin(a * 4.4)) - 0.5) * mezcla(2, 0.5, paso(20, 36, y)); };
  /** Una manga: de `a` a `b`, se abre hacia el puño y lleva sus pliegues a lo largo. */
  const manga = (a, b, ra, rb, n) => { const h = hueso(a, b, ra, rb), L = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), e = b.map((q, i) => (q - a[i]) / L); return (x, y, z) => { const q = [x - a[0], y - a[1], z - a[2]], s = q[0] * e[0] + q[1] * e[1] + q[2] * e[2], g = atan2(q[1] - e[1] * s, q[2] - e[2] * s + (q[0] - e[0] * s) * 0.6); return h(x, y, z) - (abs(sin(g * n + s * 0.05)) - 0.5) * 1.1 * paso(0, L * 0.5, s); }; };
  const BRAZO = [manga([11.4, 36.4, -4], [-1.6, 28.6, 0], 7.4, 6.6, 2.5), manga([-1.6, 28.6, 0], [2.4, 28, 12.6], 6.2, 6.8, 2.5)], ALZADO = [manga([42, 36.4, -4], [51.6, 36.4, -3.4], 7.4, 6, 2.5), manga([51.6, 36.4, -3.4], [59.6, 44.6, 0.6], 5.8, 6.4, 2.5)];
  /** El vuelo de la capa que cuelga del brazo alzado: una tela con sus ondas. */
  const vuelo = (x, y, z) => { if (x < 37 || x > 78) return 20; const arriba = x < 52 ? 37 : mezcla(37, 44.6, tope((x - 52) / 8)), u = x * 0.21 - (38 - y) * 0.012, f = abs(u - Math.round(u)) * 2, zf = -4 + (0.5 - f) * 4.4 * paso(38, 26, y) - (38 - y) * 0.06; return max((abs(z - zf) - 1.6) * 0.62, (y - arriba) * 0.8, (x - 60 - (44.6 - y) * 0.36) * 0.8); };
  const PALMA = huevo(63.6, 48.6, 2, 6.8, 2.6, 6, 0.12), DEDOS = [[69.6, 49.2, 4.2], [67.6, 48.8, 6.6], [64.2, 48.4, 7.6], [60, 48.2, 6.4]].map(([x, y, z], i) => hueso([x, y, z], [x + [1.7, 1.2, 0.1, -1][i], y + 2.8, z + [0.7, 1.2, 1.5, 1.2][i]], 2, 1.6));
  // La cabeza, vuelta hacia el pueblo y un poco inclinada: la capucha con sus dos orejas, abierta en ojiva; adentro, la máscara.
  const HX = 27, HY = 47, HZ = -3, GIRA = -0.34, BAJA = 0.13, LADEA = 0.05, cg = cos(GIRA), sg = sin(GIRA), cb = cos(BAJA), sb = sin(BAJA), cl = cos(LADEA), sl = sin(LADEA);
  /** De un punto del valle a la cabeza: x hacia su izquierda, y hacia arriba, z hacia donde mira. */
  const enCabeza = (x, y, z) => { const a = x - HX, b = y - HY, c = z - HZ, u = a * cg - c * sg, w = a * sg + c * cg, v = b * cb + w * sb, q = w * cb - b * sb; return [u * cl + v * sl, v * cl - u * sl, q]; };
  /** Y de la cabeza al valle. */
  const alMundo = (U0, V0, q) => { const u = U0 * cl - V0 * sl, v = U0 * sl + V0 * cl, w = v * sb + q * cb; return [HX + u * cg + w * sg, HY + v * cb - q * sb, HZ - u * sg + w * cg]; };
  const G0 = huevo(0, -0.4, -1.6, 12.8, 10.6, 11.4), PUNTA = huevo(0, 7.4, -1.4, 7, 5.4, 8.4), CAE = huevo(0, -8, -3.4, 15.4, 8.4, 10), OREJAS = [-1, 1].map((l) => huevo(l * 9.6, 9.2, -2, 4.9, 5.2, 2.7, -l * 0.5)), HONDO = [-1, 1].map((l) => huevo(l * 9.5, 9.2, 1.6, 3, 3.3, 2.6, -l * 0.5));
  /** La boca de la capucha: una ojiva. */
  const ojiva = (x, y, z) => { const w = y > -3 ? 9.2 * Math.sqrt(tope(1 - ((y + 3) / 11.2) ** 1.7)) : 9.2 - 0.05 * (y + 3) ** 2; return max(abs(x) - w * 1.04, 1.2 - z, y - 8.2, -12.6 - y) * 0.75; };
  const capuchaDe = (u, v, w) => { let d = une(une(G0(u, v, w), PUNTA(u, v, w), 3), CAE(u, v, w), 3); for (const o of OREJAS) d = une(d, o(u, v, w), 0.7); for (const o of HONDO) d = resta(d, o(u, v, w), 0.4); return resta(d, ojiva(u, v, w), 0.9); };
  // La máscara: placa de hierro con quijada, hocico y ceja; los ojos, dos ranuras hondas y algo caídas, y tres rejillas en la boca.
  const M0 = huevo(0, -1, 2.6, 9.4, 9.8, 7.8), QUIJADA = huevo(0, -6.2, 5.4, 6.6, 4.6, 5), HOCICO = huevo(0, -3.8, 10, 4, 3.1, 3.4), NARIZ = huevo(0, -2, 13, 1.7, 1.1, 1), CEJAS = [-1, 1].map((l) => hueso([l * 0.8, 2.2, 10.1], [l * 7, 2.7, 7.6], 1.3, 0.9)), OJOS = [-1, 1].map((l) => huevo(l * 4.3, 0.3, 9.7, 2.3, 1.15, 2.6, -l * 0.16));
  const mascaraDe = (u, v, w) => { let d = une(une(M0(u, v, w), QUIJADA(u, v, w), 1.4), HOCICO(u, v, w), 0.7); for (const o of CEJAS) d = une(d, o(u, v, w), 0.5); for (const o of OJOS) d = resta(d, o(u, v, w), 0.3); d = min(d, NARIZ(u, v, w)); return max(d, -(max(abs(abs(u) - 1.5) - 0.32, abs(v + 7.4) - 1.7, 5 - w))); };
  const ESCLAVINA = huevo(CX, 36.6, -3, 21, 5, 11.4);
  const capucha = (x, y, z) => { const q = enCabeza(x, y, z), d = q[0] ** 2 + q[1] ** 2 + q[2] ** 2 > 700 ? 9 : capuchaDe(...q); return une(d, ESCLAVINA(x, y + max(0, 5.4 - abs(x - CX) * 0.42) * paso(2, 7, z) * 0.9, z) + (abs(sin(atan2(x - CX, z - CZ) * 3.5 + 0.6)) - 0.6) * 1.1, 4.5); };
  const cara = (x, y, z) => { const q = enCabeza(x, y, z); return q[0] ** 2 + q[1] ** 2 + q[2] ** 2 > 500 ? 9 : mascaraDe(...q); };
  const tela = (x, y, z) => {
    let d = (y - capa(x, z)) * 0.5; for (const p of PIERNAS) d = une(d, p(x, y, z), 4.5); d = une(d, REGAZO(x, y, z), 4); d = une(d, TORSO(x, y, z), 3.4); for (const b of BRAZO) d = une(d, b(x, y, z), 2.4); for (const b of ALZADO) d = une(d, b(x, y, z), 2.4);
    return une(d, vuelo(x, y, z), 1.4);
  };
  const GARRA = huevo(3, 27.4, 19.4, 5.4, 3.6, 5), UNAS = [-3.6, -1.2, 1.2, 3.6].map((q) => hueso([3 + q, 27.4, 23], [3.1 + q * 1.1, 24, 25.6], 1.6, 1.3));
  const mano = (x, y, z) => { let d = PALMA(x, y, z); for (const e of DEDOS) d = une(d, e(x, y, z), 0.5); let g = GARRA(x, y, z); for (const e of UNAS) g = une(g, e(x, y, z), 0.5); return min(d, g); };
  const hierro = (x, y, z) => min(cara(x, y, z), mano(x, y, z));
  const cuerpo = (x, y, z) => min(tela(x, y, z), capucha(x, y, z), hierro(x, y, z)) + ruido3(x, y, z, 0.16) * 0.5;
  // El trono: un respaldo de hierro con sus agujas. [x, z, grueso, hasta dónde llega el muro, hasta dónde la punta]
  const AGUJAS = [[-1.6, -13, 1.7, 40, 48], [4.6, -14.4, 2, 46, 56], [11.6, -15.6, 2.2, 52, 64], [42.4, -15.6, 2.2, 52, 64], [49.4, -14.4, 2, 46, 56], [55.6, -13, 1.7, 40, 48]];
  const trono = (x, y, z) => { let d = max(abs(x - CX) - 29, abs(z + 15.4) - 1.6, y - (52 - abs(x - CX) * 0.46), 8 - y); d = min(d, max(abs(x - 3) - 4.6, abs(z - 5) - 17.6, abs(y - 15) - 9.4), max(abs(x - 3) - 5.4, abs(z - 5) - 18.4, abs(y - 23.4) - 1.2)); for (const [a, c, g, h, p] of AGUJAS) d = min(d, max(max(abs(x - a), abs(z - c)) * 0.92 - g * (1 - tope((y - h) / (p - h))), y - p)); return d * 0.8; };
  /** Un punto de la frente de la capucha, por su sitio en la cabeza. */
  const enCapucha = (u, v, w0 = 16, sube = 0) => { let w = w0; for (let i = 0; i < 300 && capuchaDe(u, v, w) > 0.03; i++) w -= max(0.05, capuchaDe(u, v, w) * 0.6); const [x, y, z] = alMundo(u, v, w - 0.6); return [x, z, y + sube, 'rama']; };
  const SUBE = [
    [-8, 38.6, 13.2, 'rama'], [-2, 37.4, 13.6, 'rama'], [5, 36.8, 14, 'rama'], [12, 36.6, 14.4, 'rama'], [19, 36.6, 14.8, 'rama'], [26, 36.6, 15.2, 'rama'], [33, 36.2, 15.6, 'rama'], [40, 35, 16, 'rama'], [46, 32.4, 16.5, 'rama'], [51, 28.4, 17.2, 'rama'], [53.4, 23.6, 18.2, 'rama'], [51.6, 19.8, 19.5, 'rama'], [47.6, 20.6, 20.8, 'rama'],
    ...pegados(cuerpo, [[43.6, 21.8], [40, 22.6], [36, 23], [31, 24], [26, 25], [21, 26], [16.6, 27.2], [14.6, 28.6], [16.4, 30], [20, 31], [25, 31.6], [30, 32.2], [35, 33], [40, 34], [45, 35.6], [49, 38], [53, 41.4], [56.6, 45]]),
    [59.6, 5.4, 49.4, 'rama'], [63, 3.6, 51, 'rama'], [64.2, 0.6, 51.2, 'rama'], [61.6, -1.6, 51.4, 'rama'],
    [56, -0.6, 51.5, 'puente'], [50, 0.8, 52.4, 'puente'], [44.6, 2, 53.8, 'puente'],
    enCapucha(8.6, 8.2, 16, 0.4), enCapucha(4.6, 10.4), enCapucha(1, 11.6),
  ];
  return {
    losas: [], alza: 0.12, talud: 1.5, suyo: { cuerpo, tela, capucha, cara, mano, hierro, trono, capa, radio, enCabeza, alMundo, AGUJAS, CX, CZ },
    claros: [[27, 24, 24, 1.5], [27, 42, 9, 1]],
    suelo(x, z, hoy) { const r = radio(x, z), c = z > CZ - 14 && r < 82 ? capa(x, z) - 3.4 * paso(56, 50, r) : -9; return max(-suave(-hoy, -9, 2.4), c < 14 ? c : 11); },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-13.4, 62.6], [-15.4, 55.4], [-14.6, 48], [-12, 41], ...SUBE],
    rellanos: { cabana: [-17, 41, 4, 2.2, 1.4], torre: [64.4, 1.6, 3.2, 1, 1.3], cumbre: [25.6, -1, 3.2, 0.8, 1.3], osos: [7.6, 0, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 51, cumbre: 59, osos: 41.6 }, sueltos: ['torre', 'cumbre', 'osos'],
    rioAlto: [[27, 20], [27, 26], [26.8, 32], [26.6, 38], [26.2, 45], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
