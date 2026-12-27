// La caminante (boceto 56, la tortuga A): una tortuga de tierra, de pie, con el monte a cuestas. Cada placa es una loma en punta, con sus anillos. Se sube por la cola y el camino da dos vueltas entre las hileras de placas.
const FORMA = (() => {
  const { abs, asin, cos, hypot, max, min, sign, sin, sqrt, PI } = Math, R = PI / 180;
  const CX = 9, CZ = -4, LI = 43, LD = 27, LZ = 33, Y0 = 20, H = 32.5, KY = 1.2, KZ = 0.9, KW = 0.8, KH = 0.72;
  /** Un punto del caparazón: `s`, a lo largo (−90 la cola, 90 el cuello); `f`, del lomo (0) al borde (90, y −90 por detrás). */
  const en = (s, f) => { const c = max(0.0001, cos(s * R)), q = sin(f * R); return [CX + (s < 0 ? LI : LD) * sin(s * R), Y0 + H * c ** KH * max(0, cos(f * R)) ** KY, CZ + LZ * c ** KW * sign(q) * abs(q) ** KZ]; };
  const alto = (x, z) => {
    const u = (x - CX) / (x < CX ? LI : LD); if (abs(u) >= 0.9995) return -99;
    const c = sqrt(1 - u * u), v = abs(z - CZ) / (LZ * c ** KW); if (v >= 1) return -99;
    const q = v ** (1 / KZ); return Y0 + H * c ** KH * sqrt(1 - q * q) ** KY;
  };
  // Las cinco del lomo son lomas de verdad: la del medio es la cumbre.
  const LOMAS = [[-57, 4.4, 5], [-26, 5.4, 5.4], [0, 5.1, 6], [34, 5.6, 4.8], [64, 4.4, 4]].map(([s, a, r]) => { const [x, y, z] = en(s, 0); return { x, z, y: y + a, r, s }; });
  const hexa = ({ x, z, r }) => Array.from({ length: 6 }, (_, i) => [x + cos((i * PI) / 3) * r, z + sin((i * PI) / 3) * r]);
  const q = (s, f, dy = 0) => { const [x, y, z] = en(s, f); return [x, z, y + dy]; };
  /** Las dos vueltas del camino por delante, en grados desde el lomo: las placas se acomodan a sus lados. */
  const S1 = (s) => 80 - ((s + 54) / 107) * 26, S2 = (s) => 44.4 - ((52 - s) / 92) * 14;
  // La cola: baja del caparazón hacia el pueblo y descansa en el prado. Por su lomo empieza la subida. [x, z, lo alto, medio ancho]
  const COLA = [[-15, 42.4, 8.8, 1.6], [-23, 38.6, 9.8, 3], [-31, 32.4, 12.2, 4], [-36, 24, 15.4, 4.8], [-36, 15.6, 18.6, 5.6], [-30, 9, 21, 6.4]];
  const cola = (x, z) => {
    let h = -99; for (let i = 0; i < COLA.length - 1; i++) { const [ax, az, ay, ar] = COLA[i], [bx, bz, by, br] = COLA[i + 1], ex = bx - ax, ez = bz - az, t = tope(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez)), d = hypot(ax + ex * t - x, az + ez * t - z), r = mezcla(ar, br, t), y = mezcla(ay, by, t); h = max(h, d < r ? y - r * 0.62 * (1 - sqrt(1 - (d / r) ** 2)) : y - r * 0.62 - (d - r) * 5); }
    return h;
  };
  return {
    suyo: { en, S1, S2, LOMAS, COLA, CX, CZ, LI, LD, LZ, Y0 },
    losas: LOMAS.map((l) => ({ ...planta(hexa({ ...l, r: l.r * 0.5 }), l.y, 1.5), b: 0.1, c: [l.x, l.z] })), talud: 0.6,
    claros: [[6, 24, 17, 2.7], [38, 42, 16], [55, 38, 13], [-30, 26, 15], [-3, -4, 40, 1.15]],
    suelo(x, z, hoy) {
      // El prado de adelante baja hacia ella: así se le ven las patas enteras.
      const prado = -suave(-hoy, -mezcla(8, 12.2, paso(41, 56, z)), 2.4), h = max(prado, 6.5 * paso(34, -10, z) * paso(-60, -30, x));
      return max(h, alto(x, z) - 0.5, cola(x, z));
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-11, 54], [-8, 47.6], [-14.6, 42.8, 9], [-23, 38.6, 9.9], [-31, 32.4, 12.3], [-35.8, 24, 15.5], [-35, 16.4, 18.8], q(-62, 80, 0.2), ...[-52, -42, -30, -18, -6, 6, 18, 30, 42].map((s) => q(s, S1(s))), q(53, 53), q(57, 47.5), q(52, 43.6), ...[42, 30, 18, 6, -6, -18, -28].map((s) => q(s, S2(s))), q(-37, 26), q(-37, 19.6), q(-29, 17.4), q(-19, 19), [0.4, 7.4, 53.4], [7, 6.6, 55.4], [12, 3.2, 57], [11.4, -1.6]],
    rellanos: { cabana: [2, 45.6, 4.4, 2.2, 1.4], torre: [30.6, 14.6, 2.8, 1, 1.2], cumbre: [9, -3.8, 3.2, 1, 1.3], osos: [LOMAS[1].x, LOMAS[1].z + 0.6, 3, 1, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    rioAlto: [[25.4, 40.6], [25, 43], [25, 45.6], [25.4, 48], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
