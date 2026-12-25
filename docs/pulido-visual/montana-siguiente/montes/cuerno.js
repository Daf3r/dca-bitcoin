// El gran cuerno (borrador): un solo pico, enorme, que se inclina hacia el pueblo; una arista que manda, un glaciar colgado de su cara y el hilo de agua que suelta.
const FORMA = (() => {
  const { abs } = Math;
  /** Cuánto se ladea a cada altura. */
  const ladea = (y) => -20 * tope((y - 11) / 48, 0, 1.3) ** 2.1, EJE = 33.4;
  const lados = pico(0, 0, 63, [[-10, 1.36], [38, 1.3], [112, 1.6], [172, 2.3], [232, 1.8], [300, 1.5]]);
  const PIES = [pico(3.4, 4, 33.5, [[30, 1.7], [88, 1.15], [146, 1], [205, 1.05], [275, 1.2]]), pico(-9, 0, 22.5, [[10, 1], [80, 1.1], [150, 1], [215, 1.1], [280, 1]]), pico(56, -2, 39.5, [[-6, 1.3], [52, 1.25], [112, 1.5], [176, 1.5], [270, 1.3]]), pico(69, -2, 23, [[0, 1], [60, 1], [120, 1.1], [190, 1.1], [270, 1]]), pico(20, -16, 38, [[0, 1.2], [90, 1.3], [170, 1.3], [270, 1.3]])];
  const pies = (x, z) => { let h = -99; for (const p of PIES) h = Math.max(h, p(x, z)); return h; };
  const cuerno = (x, y, z) => (y - lados(x - EJE - ladea(y), z + 5 + (y - 12) * 0.02)) * 0.5;
  const roca = (x, y, z) => Math.min(cuerno(x, y, z), (y - pies(x, z)) * 0.62) + ruido3(x, y, z, 0.11) * 2.1 + ruido3(x, y, z, 0.42) * 0.7;
  /** El glaciar: por dónde baja y lo ancho que es; -1, en su medio; 0, en la orilla. Termina en un corte. */
  const lengua = tabla([[35, 26], [39, 24.8], [44, 22.6], [49, 19.8], [54, 17]]), ancho = tabla([[35, 6], [39, 5.6], [44, 4.5], [49, 2.9], [54, 1.2]]);
  const hielo = (x, y) => (y < 35.4 || y > 54 ? 1 : abs(x - lengua(y)) / ancho(y) - 1 + (ruido(y * 0.5, 4) - 0.5) * 0.3);
  // La canal que abrió el agua: el hilo cae libre hasta abajo.
  const canal = (x, y, z) => Math.max(abs(x - 26) - 3.1 - (28 - y) * 0.06 + (ruido(y * 0.4, x > 26 ? 2 : 9) - 0.5) * 1.6, 12.4 - z, y - 27.4, 11.6 - y);
  const cuerpo = (x, y, z) => { const e = roca(x, y, z), d = y < 34 ? resta(e, canal(x, y, z), 0.5) : e; if (d > 6 || z < -12) return d; const k = tope(-hielo(x, y) * 2.6), b = tope((40.5 - y) / 5); return k > 0 ? d - (1.5 + b * 2.2 + (ruido(x * 0.7, y * 1.1) - 0.5) * 0.9) * k * tope((z + 14) / 6) * 0.72 : d; };
  const P = pegados(cuerpo, [
    [9, 14.4], [5, 16.4], [0.6, 18.8], [-3.4, 21], [-6, 22.6], [-5.2, 24], [-1, 25.4], [4, 26.8], [7, 27.6, 'puente'], [21.4, 29.2, 'rama'], [26, 29.8], [31.6, 30.6], [36, 31.6], [40, 33], [42.6, 34.8], [42.6, 36.4], [40.4, 38.2], [37.2, 40.6], [32.6, 42.8], [30.6, 44.2], [30.8, 45.6], [29.4, 47.4], [27, 49.2], [24.4, 50.8],
  ]);
  void une; void huevo; void hueso; void frenteDe;
  return {
    losas: [], alza: 0.12, talud: 1.5, suyo: { cuerpo, hielo, lengua, ancho },
    claros: [[26, 26, 18, 1.5], [26, 42, 9, 1]],
    suelo(x, z, hoy) { return Math.max(-suave(-hoy, -13.2, 2.4), Math.min(12.4, Math.max(pies(x, z), lados(x - EJE, z + 5)) - 3)); },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-8.4, 70.6], [-12.4, 62.6], [-11.4, 55.4], [-5, 50.6], [1.4, 47], [5.4, 43], ...P],
    rellanos: { cabana: [-5.4, 42, 4, 2.2, 1.4], torre: [2.6, 6.6, 2.6, 0.8, 1.3], cumbre: [22.6, -3, 3.2, 0.8, 1.3], osos: [56.4, 2, 3, 0.8, 1.4], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    piso: { torre: 28.6, cumbre: 51.8, osos: 36.6 }, sueltos: ['torre', 'cumbre', 'osos'],
    rioAlto: [[25.8, 30], [25.8, 34], [26, 38], [26, 42], [26.2, 46], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
