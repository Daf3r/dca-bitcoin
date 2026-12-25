// El suelo de los contornos: el valle con la ladera recortada a media altura, para poner encima un recorte plano de cada idea.
const FORMA = (() => {
  const BAHIA = /*BAHIA*/false, mar = [[34, 48], [36, 57], [41, 63], [49, 67], [58, 69.5], [74, 72], [120, 77], [120, -90], [20, -90], [26, -20], [30, 20], [33, 38]];
  return {
    losas: [],
    suelo(x, z, hoy) {
      const h = Math.max(-suave(-hoy, -12.4, 2.4), 7 * paso(30, -10, z) * paso(-62, -30, x));
      if (!BAHIA) return h;
      const d = -dentroDe(mar, x, z); // más que 0, dentro del agua
      return d > 0 ? Math.max(-5, mezcla(h, -0.6, tope(d / 2.4)) - d * 0.5) : Math.min(h, 0.4 - d * (z > 61 ? 0.42 : 1.5));
    },
    ruta: [[-17.8, 102.9], [-9.6, 95.6], [-3.4, 87], [-3.4, 78.4], [-9, 70], [-13, 61], [-10, 52.6], [-2, 47.6], [6, 43], [11, 36], [13, 28], [13.6, 18]],
    rellanos: { cabana: [-6, 38, 4, 2.2, 1.4], torre: [60, -60, 0.1, 0.1, 1], cumbre: [40, -60, 0.1, 0.1, 1], osos: [20, -60, 0.1, 0.1, 1], poza: [26.2, 55.8, 3.2, 1.6, 1.2] },
    rioAlto: [[25, 34], [25, 38], [25.2, 44], [25.8, 47.4], [26.4, 50.4]],
    rioBajo: [[26.5, 58.4], [27.4, 60.6], [29.2, 62.6], [29.9, 67], [30.7, 71.1], [31.8, 75.4], [32.8, 80.4], [32.2, 85.8], [31.9, 91.1], [32.4, 93.7]],
  };
})();
