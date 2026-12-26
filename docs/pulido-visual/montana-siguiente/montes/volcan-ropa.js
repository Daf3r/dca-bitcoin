// ── Quien rastrilla el café. Este texto entra en osos.js. Vive solo en el pueblo del volcán: oso blanco, camisa de manta, pañuelo, delantal corto y un solo sombrero, de palma. ──
Object.assign(VESTIR, {
  rastrilla(m) {
    const B = { manga: '#fff6e6', puno: '#e8d8b4' };
    base(m, { orejas: 'ala', cejas: '#a9785a', pantalon: '#8a6a45', bota: '#6b4028', brazos: [B, { ...B }] }, () => {
      prenda(m, '#fff6e6', 14); m.torno([[24.8, 20.4], [25.6, 21], [25.4, 24.4], [24.4, 25]], '#c8442c', { sz: FONDO + 0.04, n: 30 });
      m.torno([[13, 44], [20.5, 43.5], [20.8, 46.5], [16, 51], [12, 52]], '#c8442c', { sz: 0.95, n: 26 }); m.esfera(1, '#c8442c', { x: 0, y: 42.5, z: 19, sx: 4.4, sy: 5.6, sz: 2, n: 12 });
    });
    m.hueso = CABEZA;
    sombrero(m, { ala: '#edd08a', copa: '#f3dca0', cinta: '#2f7a6a', r1: 45, alto: 20, alza: (a, v) => -v * v * 2 + Math.sin(a * 2 + 0.4) * 1.4 * v });
  },
});
