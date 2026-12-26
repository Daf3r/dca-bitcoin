// «La ciudadela»: un disco que flota, cosido con pedazos de los demás mapas, y en el centro un castillo de agujas de hierro.
const FORMA = (() => {
  const { abs, hypot, sin, cos, atan2, max, min, PI } = Math, CX = 27, CZ = -4, RX = 46, RZ = 34;
  /** Los pedazos del disco, por rumbo (0, a quien mira): dónde empieza cada uno y a qué altura va. */
  const RAJAS = [[-3.15, 21], [-2.2, 22.4], [-1.35, 20.2], [-0.62, 19], [0.02, 20], [0.72, 21.4], [1.4, 23], [2.2, 21.6], [3.15, 21]];
  const raja = (a) => { let k = 0; while (k < RAJAS.length - 2 && RAJAS[k + 1][0] <= a) k++; return k; };
  const lejos = (x, z) => hypot((x - CX) / RX, (z - CZ) / RZ);
  const alto = (x, z) => { const a = atan2((x - CX) / RX, (z - CZ) / RZ), k = raja(a), b = RAJAS[k][0], e = RAJAS[k + 1][0], q = lejos(x, z) * 38, d = min(a - b, e - a) * q; return RAJAS[k][1] - 1.5 * paso(0.9, 0.1, d) + (fbm(x * 0.09 + k * 7, z * 0.09, 2) - 0.5) * 2.2 * paso(1, 0.8, lejos(x, z)); };
  const disco = (x, y, z) => { const q = lejos(x, z), a = atan2(x - CX, z - CZ), borde = 1 + (ruido(sin(a) * 3 + 4, cos(a) * 3) - 0.5) * 0.16, h = alto(x, z), g = (q - borde) * 34, cae = max(0, h - 2.4 - y); return max((y - h) * 0.6, (g + cae * 1.5 + ruido3(x, y * 0.6, z, 0.16) * 7 * tope(cae / 3)) * 0.42, 6 - y); };
  // El castillo: ocho caras que se angostan, con sus contrafuertes.
  const ancho = tabla([[18, 17], [22, 15.4], [30, 12.6], [38, 9.8], [46, 7], [52, 5.2], [54.4, 4.6], [55, -2]]);
  const castillo = (x, y, z) => { const dx = x - CX + 1, dz = (z - CZ) * 1.12, r = hypot(dx, dz), a = atan2(dx, dz), c = cos(((((a + PI / 8) % (PI / 4)) + PI / 4) % (PI / 4)) - PI / 8), f = abs(((((a / (PI / 4)) % 1) + 1) % 1) - 0.5), fin = (0.5 - f) < 0.07 ? 2.6 * tope((50 - y) / 12) : 0; return (r * c - ancho(y) - fin) * 0.45; };
  const AGUJAS = [[8, 3, 2.6, 33, 46], [45, 3, 2.6, 33, 46], [12, -14, 2.4, 40, 55], [40, -14, 2.4, 40, 55], [18.6, -9, 1.8, 50, 64], [34.4, -9, 1.8, 50, 64], [2, -14, 2, 30, 42], [52, -14, 2, 30, 42], [26, -14, 2.2, 52, 71]];
  const trono = (x, y, z) => { let d = 99; for (const [a, c, g, h, p] of AGUJAS) d = min(d, max(max(abs(x - a), abs(z - c)) * 0.92 - g * (1 - tope((y - h) / (p - h))), y - p, 18 - y)); return d * 0.8; };
  const cuerpo = (x, y, z) => min(disco(x, y, z), castillo(x, y, z)) + ruido3(x, y, z, 0.2) * 0.4;
  const borde = (g, entra) => { const a = (g * PI) / 180; return [CX + sin(a) * (RX - entra), CZ + cos(a) * (RZ - entra)]; };
  const anillo = [-62, -50, -38, -26, -14, -2, 10, 22, 34, 46, 56].map((g) => { const [x, z] = borde(g, 5); return [x, z, alto(x, z) + 0.2, 'rama']; });
  const SUBE = [...anillo, [48, 8, 23.2, 'rama'], [42.6, 10.4, 24.2, 'rama'], ...pegados(cuerpo, [[37, 25.4], [32, 26.6], [27, 27.8], [22, 29], [17, 30.2], [14.6, 31.6], [16.4, 33], [20, 34.2], [24, 35.4], [28, 36.6], [32, 37.8], [34.6, 39.2], [33.2, 40.8], [30, 42.2], [26.6, 43.6], [23.2, 45], [20.8, 46.6], [22, 48.4], [24.4, 50.2], [27, 52]])];
  return {
    losas: [], alza: 0.12, talud: 1.5, suyo: { cuerpo, disco, castillo, trono, hierro: castillo, AGUJAS, CX, CZ, alto, lejos },
    claros: [[27, 10, 40, 1.4]],
    suelo(x, z, hoy) { return -suave(-hoy, -7 - (fbm(x * 0.06, z * 0.06, 2) - 0.5) * 2, 2.4); },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-13.4, 62.6], [-17.4, 55.4], [-20, 48, 6], [-21.4, 40, 9, 'puente'], [-21, 32, 12.4, 'puente'], [-18.4, 24, 16, 'puente'], ...SUBE],
    rellanos: { cabana: [-6, 20, 4, 2.2, 1.4], torre: [60, 6, 3.2, 1, 1.3], cumbre: [26.4, -4, 3.2, 0.8, 1.3], osos: [7.6, 8, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { cabana: 19.4, torre: 22, cumbre: 54.6, osos: 22 }, sueltos: ['torre', 'cumbre', 'osos'],
    rioAlto: [[27, 20], [27, 26], [26.8, 32], [26.6, 38], [26.2, 45], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
