// La caminante (boceto 56, la tortuga A): una tortuga de tierra con el monte a cuestas. Cada placa es una loma en punta, con sus anillos; el camino sube cruzándolas. Está de pie: debajo del ala se le ven las patas.
const FORMA = (() => {
  const { abs, asin, cos, hypot, max, min, sign, sin, sqrt, PI } = Math, R = PI / 180;
  const CX = 11, CZ = -4, LI = 45, LD = 33, LZ = 33, Y0 = 20, H = 32.5, KY = 1.2, KZ = 0.9, KW = 0.8, KH = 0.72;
  /** Un punto del caparazón: `s`, a lo largo (−90 la cola, 90 el cuello); `f`, del lomo (0) al borde (90, y −90 por detrás). */
  const en = (s, f) => { const c = max(0.0001, cos(s * R)), q = sin(f * R); return [CX + (s < 0 ? LI : LD) * sin(s * R), Y0 + H * c ** KH * max(0, cos(f * R)) ** KY, CZ + LZ * c ** KW * sign(q) * abs(q) ** KZ]; };
  const alto = (x, z) => {
    const u = (x - CX) / (x < CX ? LI : LD); if (abs(u) >= 0.9995) return [-99, 9];
    const c = sqrt(1 - u * u), v = abs(z - CZ) / (LZ * c ** KW); if (v >= 1) return [-99, v];
    const q = v ** (1 / KZ); return [Y0 + H * c ** KH * sqrt(1 - q * q) ** KY, v];
  };
  // Las cinco del lomo son lomas de verdad: la del medio es la cumbre.
  const LOMAS = [[-58, 4.4, 5], [-29, 5.6, 5.4], [0, 5.1, 6.2], [30, 5.4, 5.2], [58, 4.2, 4.6]].map(([s, a, r]) => { const [x, y, z] = en(s, 0); return { x, z, y: y + a, r, s }; });
  const hexa = ({ x, z, r }, g = 0) => Array.from({ length: 6 }, (_, i) => [x + cos(g + (i * PI) / 3) * r, z + sin(g + (i * PI) / 3) * r]);
  const q = (s, f, dy = 0) => { const [x, y, z] = en(s, f); return [x, z, y + dy]; };
  const loma = (x, z, cx, cz, rx, rz, y) => y * paso(1, 0.15, hypot((x - cx) / rx, (z - cz) / rz));
  return {
    suyo: { en, LOMAS, CX, CZ, LI, LD, LZ, Y0 },
    losas: LOMAS.map((l) => ({ ...planta(hexa({ ...l, r: l.r * 0.52 }), l.y, 0.92), b: 0.1, c: [l.x, l.z] })), talud: 0.6,
    claros: [[-20, 22, 9], [40, 27, 8], [50, 22, 11], [-3, -4, 40, 1.15]],
    suelo(x, z, hoy) {
      const h = max(-suave(-hoy, -12.2, 2.4), 6.5 * paso(34, -10, z) * paso(-66, -34, x)) + loma(x, z, -31, 25, 15, 15, 4.5);
      return max(h, alto(x, z)[0] - 0.5);
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-11, 54], [-7, 48.4], [-10, 43.4, 12.8], [-19, 39.4, 14.2], [-28.4, 34, 16.2], [-35.4, 26.4, 18.2], [-36, 18.6, 20.2], [-30, 15.4, 21.6], q(-54, 80, 0.4), q(-40, 77.5), q(-26, 74.5), q(-12, 71.5), q(2, 68.5), q(16, 65.5), q(30, 62.5), q(43, 59.5), q(54, 55), q(58, 47.5), q(50, 43), q(38, 43), q(24, 44), q(10, 44), q(-4, 42.6), q(-18, 40), q(-31, 35.6), q(-40, 28), q(-40, 20), q(-31, 18), q(-20, 19.4), [2, 7.6, 53.4], [9, 6.8, 55.4], [14, 3.4, 57], [13.4, -1.4]],
    rellanos: { cabana: [1.6, 45, 4.4, 2.2, 1.4], torre: [35.4, 15.6, 3, 1, 1.2], cumbre: [11, -3.6, 3.2, 1, 1.3], osos: [LOMAS[1].x, LOMAS[1].z + 0.6, 3, 1, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    rioAlto: [[21.4, 36.4], [22.2, 40], [23.6, 44], [25, 47.4], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
