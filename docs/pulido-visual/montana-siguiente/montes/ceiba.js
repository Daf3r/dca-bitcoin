// La ceiba: un árbol tan grande que es la montaña. El cerro es terreno; el tronco, las ramas y la copa son mallas (ceiba-piezas.js). Se sube por una raíz, se rodea el tronco y se anda sobre la copa.
const FORMA = (() => {
  const { hypot, exp, sin, cos } = Math, CX = 26, CZ = -4;
  /** Los bultos de la copa: centro y medio ancho, alto y hondo. La cumbre es el del medio; los de abajo se abren como sombrilla. */
  const LOBOS = [[25, 45, -4, 18, 11.5, 14], [8, 40.5, -5, 15, 7.6, 11.5], [49, 42, -4, 15, 8, 11.5], [-8, 35.6, 2, 10.5, 4.5, 8.6], [65.4, 38.6, -1, 10.4, 5.4, 8.4]];
  const encima = (x, z) => LOBOS.reduce((h, [a, b, c, rx, ry, rz]) => { const q = 1 - ((x - a) / rx) ** 2 - ((z - c) / rz) ** 2; return q > 0 ? Math.max(h, b + ry * Math.sqrt(q)) : h; }, -99);
  /** En qué punto de la cara de adelante la copa llega a esa altura. */
  const frente = (x, y) => { for (let z = 20; z > -12; z -= 0.1) if (encima(x, z) >= y) return z; return -12; };
  /** El tronco: angosto en medio, y abajo se abre en contrafuertes. [hacia dónde, cuánto]. El ángulo, desde el frente hacia la derecha. */
  const RAICES = [[1, 1.25], [0.36, 0.75], [-0.6, 1.05], [-1.2, 0.85], [1.62, 0.8], [2.3, 0.9], [3, 0.8], [-1.9, 1], [-2.55, 0.8]];
  const PERFIL = [[8, 14.5], [15, 13], [21, 11], [28, 10], [35, 10.2], [40, 11.6], [46, 13]];
  const tronco = (y, a) => {
    let i = 0; while (i < PERFIL.length - 2 && y > PERFIL[i + 1][0]) i++;
    const [y0, r0] = PERFIL[i], [y1, r1] = PERFIL[i + 1], abre = 15 * exp(-Math.max(0, y - 14) / 4.4); let r = mezcla(r0, r1, tope((y - y0) / (y1 - y0)));
    for (const [b, s] of RAICES) { const d = Math.atan2(sin(a - b), cos(a - b)); r += s * (abre * exp(-((d / 0.17) ** 2)) + 0.9 * exp(-((d / 0.2) ** 2))); }
    return r;
  };
  const enTronco = (y, a, sale = 0) => { const r = tronco(y, a) + sale; return [CX + sin(a) * r, y, CZ + cos(a) * r]; };
  const c = (x, y, que = 'rama') => [x, frente(x, y) + 0.25, y + 0.5, que];
  return {
    losas: [], alza: 0.1, talud: 1.4, suyo: { LOBOS, encima, frente, tronco, enTronco, RAICES, CX, CZ },
    claros: [[26, 12, 30, 1.25]],
    suelo(x, z, hoy) {
      const tapa = 14.4 + (fbm(x * 0.05 + 2, z * 0.05, 2) - 0.5) * 3, q = Math.max(0, 1 - ((x - CX) / 58) ** 2 - ((z - CZ) / 42) ** 2);
      return suave(-suave(-hoy, -tapa, 2.4), 19.5 * q ** 1.1 + (fbm(x * 0.08, z * 0.08, 2) - 0.5) * 2 - 1, 2.6);
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-10.4, 54.6], [-3, 50.4], [6, 48.6], [14, 46.8], [22, 44.8, undefined, 'puente'], [28.8, 43], [37, 39.6], [45.6, 34], [51.8, 27.4], [53.4, 21, undefined, 'rama'],
      [52.8, 14.6, 17.4, 'rama'], [49.4, 10, 19.2, 'rama'], [44.6, 7.6, 21, 'rama'], [39.8, 7.4, 22.8, 'rama'], [35, 8.6, 24.7, 'rama'], [30, 9.2, 26.7, 'rama'], [25, 9.2, 28.6, 'rama'], [20, 8.8, 30.5, 'rama'], [15.4, 9, 32, 'puente'],
      c(-1.6, 37), c(-4.8, 38.4), [-5.6, 3.6, 39.9, 'rama'], [-2.8, 2.9, 41.2, 'rama'], c(2, 42.4), c(8, 43.9), c(14, 45.4), c(20, 47), c(26, 48.7), c(31.6, 50.2), c(35.8, 51.5), [36.8, 1.4, 52.7, 'rama'], [34.2, 0.8, 53.9, 'rama'], [30.8, 1, 55.1, 'rama'], [27.6, -0.4, 56.1]],
    rellanos: { cabana: [4.6, 41, 4, 2.2, 1.4], torre: [-10.4, 1.8, 2.6, 0.8, 1.3], cumbre: [24.2, -3.6, 3.2, 0.8, 1.3], osos: [49.8, -1.6, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 39.4, cumbre: 56.2, osos: 49.7 }, sueltos: ['torre', 'cumbre', 'osos'],
    rioAlto: [[38.8, 22], [37.6, 26], [35, 31], [30.6, 37], [27, 43], [25.6, 47.4], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
