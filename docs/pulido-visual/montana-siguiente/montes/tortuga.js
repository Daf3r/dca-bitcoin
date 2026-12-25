// La tortuga dormida: el caparazón es la montaña. Una bóveda ancha de placas, con la bahía a la derecha, donde saca la cabeza.
const FORMA = (() => {
  const { hypot, atan2, asin, cos, sin, PI } = Math, CX = 14, CZ = -4, Y0 = 8.5, H = 42, RD = 32; // RD: lo que mide el caparazón hacia la cabeza, más corto para que la cara quepa en el teléfono
  const mar = [[31, 50], [36, 57], [41, 63], [49, 67], [58, 69.5], [74, 72], [120, 77], [120, -90], [-90, -90], [-60, -38], [-30, -40], [20, -46], [48, -32], [47, 0], [42, 22], [34, 38]];
  const PLACAS = [[-0.619, 0.0], [-0.31, 0.0], [0.0, 0.0], [0.31, 0.0], [0.619, 0.0], [-0.464, 0.267], [-0.155, 0.267], [0.155, 0.267], [0.464, 0.267], [-0.464, -0.267], [-0.155, -0.267], [0.155, -0.267], [0.464, -0.267], [-0.31, 0.533], [0.0, 0.533], [0.31, 0.533], [-0.31, -0.533], [0.0, -0.533], [0.31, -0.533]], ORLA = 0.76;
  const concha = (x, z) => {
    const u = (x - CX) / (x < CX ? 56 : RD), v = (z - CZ) / 40, q = hypot(u, v);
    if (q >= 1) return Y0 - (q - 1) * 90;
    const e = mezcla(0.72, 0.95, paso(0, 1, -u / (q || 1))), f = asin(q) / (PI / 2), U = (u / (q || 1)) * f, V = (v / (q || 1)) * f;
    let a = 9, b = 9, y = Y0 + H * (1 - q * q) ** e;
    for (const [pu, pv] of PLACAS) { const d = hypot(U - pu, V - pv); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    // Las del borde, una junto a otra, un poco salidas.
    const orla = f - ORLA, g = (((atan2(V, U) / PI) * 13) % 1 + 1) % 1, k = orla > 0 ? Math.min(orla, Math.min(g, 1 - g) * 0.22) : Math.min(b - a, -orla);
    // El bulto de cada placa es suave: la junta la pinta el color, que sale limpia; un escalón saldría a mordiscos.
    return y + paso(0, 0.15, k) * 1.25;
  };
  // El reborde: las placas de abajo salen hacia afuera como el ala de un sombrero, cada una con su panza. Es lo que dice «caparazón».
  const N = 26, filo = Array.from({ length: N * 5 }, (_, i) => { const a = (i / (N * 5)) * PI * 2, g = (i % 5) / 5, r = 1.035 + 0.022 * sin(PI * g); return [CX + cos(a) * r * (cos(a) < 0 ? 56 : RD), CZ + sin(a) * r * 40]; });
  const ala = (x, z) => { const u = (x - CX) / (x < CX ? 56 : RD), v = (z - CZ) / 40, q = hypot(u, v), g = (((atan2(v, u) / PI) * 13) % 1 + 1) % 1; return q < 0.9 ? -20 : mezcla(17.4, 13.7, paso(0.9, 1.05, q)) + 0.55 * sin(PI * g) ** 0.6; };
  return {
    losas: [{ ...planta(filo, ala, 7), b: 0.35, c: [CX, CZ + 39] }], alza: 1, talud: 0.5,
    claros: [[4, -4, 41, 1.24]],
    suelo(x, z, hoy) {
      // El cerro de adelante, el mismo de hoy hasta donde empieza la concha.
      const h = Math.max(-suave(-hoy, -12.4, 2.4), 7 * paso(30, -10, z) * paso(-62, -30, x)), d = -dentroDe(mar, x, z);
      const suelo1 = d > 0 ? Math.max(-5, mezcla(h, -0.6, tope(d / 2.4)) - d * 0.5) : Math.min(h, 0.4 - d * (z > 61 ? 0.42 : 1.5));
      return Math.max(suelo1, concha(x, z));
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-9, 70], [-13, 61], [-10, 52.6], [-1, 47], [8, 42.6], [12, 37, 13], [6, 31.4], [-4, 28.4], [-13, 25], [-20, 20.4], [-20.4, 16.4], [-13, 17.4], [-3, 20.6], [8, 22.2], [19, 20.4], [27.4, 16], [29.6, 11.6], [25, 10], [16, 12.4], [7, 11.4], [3.4, 8], [6.2, 3.4], [10.8, 1.4]],
    rellanos: { cabana: [-7, 42.6, 4, 2.2, 1.4], torre: [32, 13, 2.6, 1.2, 1.2], cumbre: [14, -1.4, 3.6, 1.6, 1.4], osos: [-4.6, -4.4, 3, 1, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    rioAlto: [[21, 36], [22, 39], [23.6, 43.6], [25, 47.4], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
