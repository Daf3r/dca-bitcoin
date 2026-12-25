// Dos vecinos por valle, cada uno en su gesto. Entra en osos.js, detrás de vecinos.js. Lo que tocan con la mano (el cafeto, el tostador) está en puestos.js, en las medidas del oso.
/** Algo largo que va de un punto a otro. */
const vara = (m, a, b, r, color, n = 10) => m.tubo([a, a.map((v, i) => mezcla(v, b[i], 0.5)), b], r, color, { n, tramos: 2 });
/** Un gorro tejido, con su doblez y su pompón. */
const gorroTejido = (m, a, b, pompon) => {
  m.hueso = CABEZA;
  m.en({ y: 83.5, z: -1.5, rx: -0.1 }, () => {
    m.torno([[26, 0], [28.6, 1.4], [28.8, 7], [27, 9]], b, { sz: 0.93, n: 34 }).torno([[27, 6], [26.6, 12], [23.4, 18.4], [17, 23.4], [8, 26], [0, 26.6]], a, { sz: 0.93, n: 34 });
    m.sin(() => { for (let i = 0; i < 22; i++) { const g = (i / 22) * 6.283; m.bloque(1, 6.6, 0.8, a, { x: Math.sin(g) * 28.6, y: 4.4, z: Math.cos(g) * 28.6 * 0.93, ry: g, r: 0.3 }); } });
    if (pompon) m.esfera(6.4, pompon, { y: 29, n: 16 });
  });
};
const chaqueta = (m, color, vivo) => {
  prenda(m, color, 13);
  m.torno([[anchoTorso(16) + 1.8, 16], [anchoTorso(18) + 2.7, 16.8], [anchoTorso(20) + 2.7, 20], [anchoTorso(21) + 1.8, 20.8]], vivo, { sz: FONDO + 0.02, n: 34 });
  m.bloque(1.8, 25, 1, '#eef2f5', { y: 28, z: enTorso()(0, 28) + 1.1, rx: 0.02, r: 0.3 });
};
Object.assign(VESTIR, {
  /** El guardabosques, con los binoculares en los ojos. */
  vigia(m) {
    const A = '#b93a2c', B = '#5c2420', N = '#2f3440';
    base(m, { orejas: 'ala', cejas: '#8f6a4c', pantalon: '#6d5b3c', bota: '#4a2d1f', canaMas: 6, brazos: [-1, 1].map((l) => ({ manga: A, puno: B, codo: [31 * l, 47, 14], mano: [17.6 * l, 63.5, 35], dedos: [-0.35 * l, 0.75, 0.5], palma: [-0.95 * l, -0.15, 0], cierra: 0.6 })) }, () => {
      rayada(m, [A, B], 3);
      saco(m, '#4f7a4a', { abre: 0.42, y0: 14.6, escote: 36, filo: '#365a35' });
      m.torno([[21.6, 15], [25, 15.6], [25.2, 19], [23, 19.8]], CUERO, { sz: FONDO + 0.02, n: 30 }).bloque(6, 5.4, 1.6, ORO, { y: 17.4, z: enTorso()(0, 17.4) + 1.6, r: 0.6 });
    });
    m.hueso = CABEZA;
    m.en({ y: 72.2, z: 30, rx: -0.03 }, () => {
      for (const l of [-1, 1]) m.torno([[0, 0], [5.8, 0], [6.2, 1.4], [5, 2.6], [4.8, 7], [7.2, 11.5], [7.4, 19], [6.4, 19.6], [0, 18.8]], N, { x: 9.4 * l, rx: Math.PI / 2, n: 24 }).cil(5.8, 5.8, 0.8, '#7fc4e0', { x: 9.4 * l, z: 19.4, rx: Math.PI / 2, n: 22 }).cil(7.7, 7.7, 1.8, '#566070', { x: 9.4 * l, z: 17, rx: Math.PI / 2, n: 24 });
      m.bloque(9, 4, 6, '#566070', { y: 1, z: 7, r: 1 }).cil(1.7, 1.7, 6.4, '#c98a45', { y: 1.4, z: 7, rx: Math.PI / 2, n: 12 });
    });
    m.en({ y: 86, z: -1, rx: -0.07 }, () => {
      ala(m, '#a5814e', { r0: 14, r1: 41, sz: 0.94, grueso: 2.2, alza: (a, v) => 0.6 * v });
      for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; m.esfera(1, '#b9935c', { x: Math.sin(a) * 9, y: 17, z: Math.cos(a) * 8.6, sx: 11.6, sy: 9, sz: 11, n: 18 }); }
      m.torno([[24.2, -0.4], [24.6, 1], [23.4, 10], [20.4, 18], [0, 19]], '#b9935c', { sz: 0.94, n: 32 }).torno([[24.6, 0.6], [25.6, 1.4], [25, 6.4], [24, 7]], '#4b3420', { sz: 0.94, n: 32 });
    });
  },
  /** La talladora: un osito de madera en una mano y la gubia en la otra. */
  talladora(m) {
    const CAM = '#f0c05a', P = '#3f7a5c', MA = '#d9a35c', MO = '#b97c3e';
    base(m, { orejas: 'lado', pestanas: true, pantalon: P, bota: '#7a4526', cola: false, brazos: [{ manga: CAM, puno: '#d99a35', largo: 0.6, codo: [-28, 32, 8], agarra: { p: [-9, 34, 34], eje: [0.05, 1, 0] } }, { manga: CAM, puno: '#d99a35', largo: 0.6, codo: [30, 38, 10], agarra: { p: [15, 49, 35], eje: [-0.93, -0.2, 0.05] } }] }, () => {
      rayada(m, [CAM, '#e29a3c'], 4);
      peto(m, P);
      // El osito a medio tallar: liso arriba y todavía tronco abajo.
      m.hueso = MANO_I;
      m.en({ x: -9, y: 25, z: 34 }, () => {
        m.cil(6.4, 6, 11, MO, { y: 4, n: 9 }).cil(5.6, 5.6, 0.7, '#f0cf96', { y: -1.6, n: 9 });
        m.esfera(1, MA, { y: 15.4, sx: 6.6, sy: 8.4, sz: 6, n: 18 }).esfera(6.4, MA, { y: 26.6, n: 18 }).esfera(1, '#f0cf96', { y: 25.4, z: 5.2, sx: 2.8, sy: 2.2, sz: 2.2, n: 12 });
        for (const l of [-1, 1]) m.esfera(2.3, MA, { x: 4.7 * l, y: 31.8, n: 12 }).esfera(1, MA, { x: 5.8 * l, y: 16.4, z: 2, sx: 2, sy: 4.4, sz: 2.2, rz: 0.35 * l, n: 12 });
        m.sin(() => { m.esfera(0.9, '#5a3418', { y: 26.3, z: 7.3, n: 8 }); for (const l of [-1, 1]) m.esfera(0.75, '#5a3418', { x: 2.5 * l, y: 28.6, z: 5.8, n: 8 }); });
      });
      m.hueso = MANO_D;
      vara(m, [23, 50.7, 34.6], [9, 47.7, 35.3], 1.9, '#b5402f');
      vara(m, [9, 47.7, 35.3], [-1.2, 45.5, 35.8], 1, '#e3e9ee', 8);
      m.hueso = CUERPO;
    });
    paliacate(m, '#3f8f6d', '#ffd86b');
  },
  /** La cafetalera, cortando: la canasta colgada a la cintura y la mano en la rama. */
  cortadora(m) {
    const V = '#f2e3c6', az = semilla(12), C = ['#c92f26', '#e0452f', '#a8221e', '#e0452f', '#d98a2b'];
    base(m, { orejas: 'lado', cola: false, pestanas: true, bota: '#5a3423', brazos: [LLEVA(-1, { manga: V, puno: '#d9402f', largo: 0.5 }), { manga: V, puno: '#d9402f', largo: 0.5, codo: [32, 41, 12], mano: [40.5, 52.5, 25], dedos: [0.72, 0.42, 0.45], palma: [-0.2, -0.75, 0.5], cierra: 0.75 }] }, () => {
      prenda(m, V, 26);
      falda(m, '#3d6b4a', { r: 28.5, capas: [[8.6, 1.8, '#ffd86b'], [12.4, 1.8, '#d9402f']] });
      delantal(m, '#fff6e6', '#d9402f', 16);
      for (const l of [-1, 1]) correa(m, [[0.75 * l, 32], [0.9 * l, 40], [1.25 * l, 48], [2 * l, 50.8]], 1.5, '#a86a2f', 0.9);
      m.hueso = SUELTO;
      canasta(m);
      for (let i = 0; i < 46; i++) { const a = az() * 6.283, r = Math.sqrt(az()) * 17.4, y = 27 + (1 - (r / 18) ** 2) * 5.4 + az() * 1.4; m.esfera(2.5, C[i % 5], { x: Math.sin(a) * r, y, z: 23 + Math.cos(a) * r * 0.6, sy: 0.9, n: 9 }); }
      m.hueso = CUERPO;
    });
    paliacate(m, '#d9402f', '#ffd86b');
  },
  /** El tostador: delantal de cuero, boina y la mano en la manivela. */
  tostador(m) {
    const CAM = '#f7efe0', D = '#8a5230';
    base(m, { orejas: 'lado', bigote: false, cejas: '#6d4a34', pantalon: '#4a5568', bota: '#33261f', boca: 'abierta', brazos: [{ manga: CAM, puno: '#d9ccb2', largo: 0.55, codo: [-28, 32, 4], mano: [-23, 23, 13], cierra: 0.42 }, { manga: CAM, puno: '#d9ccb2', largo: 0.55, codo: [32, 41, 10], agarra: { p: [43, 56, 22], eje: [1, 0, 0] }, dedos: [0.05, 0.5, 0.8] }] }, () => {
      prenda(m, CAM, 15);
      delantal(m, D, '#5f3517', 11);
      m.esfera(1, '#c4392e', { x: -4, y: 47.6, z: 17, sx: 4.4, sy: 3, sz: 1.8, n: 12 }).esfera(1, '#c4392e', { x: 4, y: 47.6, z: 17, sx: 4.4, sy: 3, sz: 1.8, n: 12 }).esfera(1.6, '#8f2620', { y: 47.6, z: 18.4, n: 10 });
    });
    m.hueso = CABEZA;
    m.en({ y: 86, z: -1, rx: -0.1, rz: 0.07 }, () => {
      m.torno([[24, -1], [27.4, 0], [30.6, 4], [30.4, 8], [26, 12.4], [16, 15.6], [0, 16.6]], '#6b4a34', { sz: 0.95, n: 36 }).esfera(2.2, '#4d3323', { y: 16.8, n: 12 });
      m.sin(() => { for (let i = 0; i < 8; i++) { const a = i * 0.785; m.tubo([[0, 16.8, 0], [Math.sin(a) * 16, 15.9, Math.cos(a) * 15.2], [Math.sin(a) * 30.2, 7, Math.cos(a) * 28.6]], 0.45, '#4d3323', { n: 5, tramos: 10 }); } });
    });
    visera(m, '#4d3323', 86.4, 26, 10, 0.95);
  },
  /** La salinera, arrimando la sal con su rastrillo de madera. */
  rastrilla(m) {
    const R = { rayas: ['#fffaf0', '#2f6f9a'], vueltas: 3, manga: '#fffaf0', largo: 0.5 }, A = [19, 47, 27], B = [-11, 32, 31], eje = [-0.88, -0.44, 0.12], sigue = (k) => A.map((v, i) => v + (B[i] - v) * k);
    base(m, { orejas: 'ala', cola: false, pestanas: true, pantalon: '#e9c98f', bota: null, brazos: [{ ...R, codo: [-29, 31, 8], agarra: { p: B, eje } }, { ...R, codo: [31, 40, 10], agarra: { p: A, eje } }] }, () => {
      rayada(m, ['#fffaf0', '#2f6f9a'], 3.4);
      m.torno([[23.4, 22.4], [25.4, 23], [25.2, 27], [23.4, 27.6]], '#ff8f5a', { sz: FONDO + 0.02, n: 34 });
      m.hueso = CUERPO;
      const f = sigue(2.98); // hasta el suelo
      vara(m, sigue(-0.55), f, 1.5, '#c98d4b');
      m.en({ x: f[0], y: f[1], z: f[2], ry: 0.13 }, () => { m.bloque(3.6, 3.4, 34, '#a8622e', { r: 0.8 }); for (let i = 0; i < 9; i++) m.bloque(1.4, 6, 1.7, '#c98d4b', { x: 1.4, y: -3, z: -15 + i * 3.75, rz: 0.2, r: 0.4 }); });
    });
    sombrero(m, { ala: '#f3dfa6', copa: '#f9ebc0', cinta: '#ff8f5a', r1: 49, alto: 17, alza: (a, v) => -v * v * 5 + Math.sin(a * 5) * 0.8 * v });
  },
  /** El surfista: la tabla parada a su lado y la mano de visera, mirando las olas. */
  surfista(m) {
    const C = '#ff8f5a', F = ['#fff1d6', '#ffd24a', '#1fa6b8'];
    base(m, { boca: 'abierta', orejas: 'lado', copete: true, pantalon: '#1f7f9c', bota: null, brazos: [{ manga: C, largo: 0.44, codo: [-34, 60, 12], mano: [-26, 84.5, 25], dedos: [0.86, 0.1, 0.5], palma: [0, -1, 0.15], cierra: 0.2 }, { manga: C, largo: 0.44, codo: [32, 38, 6], mano: [35, 47, 20.4], dedos: [0.72, 0.62, 0.05], palma: [0, 0.05, -1], cierra: 0.15 }] }, () => {
      prenda(m, C, 15);
      // Las flores de la camisa.
      m.sin(() => { const az = semilla(5); for (let i = 0; i < 20; i++) { const [x, y, z] = enRopa((i / 20) * 6.283 + az() * 0.2, 19 + ((i * 7) % 5) * 5.8, 0.6), g = Math.atan2(x, z); m.en({ x, y, z, ry: g }, () => { for (let k = 0; k < 5; k++) m.esfera(1, F[i % 3], { x: Math.cos(k * 1.257) * 1.7, y: Math.sin(k * 1.257) * 1.7, sx: 1.3, sy: 1.3, sz: 0.5, n: 7 }); m.esfera(1, '#c4392e', { z: 0.2, sx: 0.9, sy: 0.9, sz: 0.6, n: 7 }); }); } });
      m.tubo(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.283; return [Math.sin(a) * 17, 47.4 - 3.4 * Math.max(0, Math.cos(a)), Math.cos(a) * 16.4]; }), 0.8, '#fff6e6', { n: 6, tramos: 60 });
      for (const a of [-0.35, 0, 0.35]) m.esfera(1, a ? '#fff6e6' : '#1fa6b8', { x: Math.sin(a) * 18, y: 43.4, z: Math.cos(a) * 17.4 + 0.6, sx: 1.9, sy: 2.4, sz: 1.3, n: 9 });
    });
  },
  /** Quien rescata en la nieve: la cuerda cruzada, las gafas en el gorro y el farol en alto. */
  rescatista(m) {
    const J = '#d8432f', N = '#26364a';
    base(m, { orejas: 'lado', cejas: '#8f6a4c', pantalon: N, bota: '#3a2a22', suela: '#c98a45', canaMas: 6, brazos: [{ manga: J, puno: N, codo: [-28, 34, 5], mano: [-22, 27, 16], dedos: [0.5, -0.4, 0.6], palma: [0.6, 0, -0.8], cierra: 0.5 }, { manga: J, puno: N, codo: [35, 51, 9], agarra: { p: [38, 73, 21], eje: [0, 0.1, 1] }, dedos: [0.05, 1, 0] }] }, () => {
      chaqueta(m, J, '#ffd24a');
      // La cuerda, tres vueltas cruzadas del hombro a la cadera.
      for (const k of [0, 1, 2]) correa(m, [[-0.35 - k * 0.09, 50.8], [-0.2, 45 - k * 2.4], [0.3, 36.4 - k * 2.6], [1, 26.6 - k * 2.4], [1.9, 24 - k * 2.2], [2.8, 32 - k * 2.4], [3.5, 42 - k * 2], [4.4, 50.4]], 1.45, k === 1 ? '#f2b63c' : '#e8a12c', 0.9);
      m.hueso = MANO_D;
      // El farol: el asa en la mano y la luz debajo.
      m.en({ x: 38, y: 73, z: 21 }, () => {
        m.tubo([[0, -13, -5.6], [0, -4, -5.2], [0, 0, 0], [0, -4, 5.2], [0, -13, 5.6]], 0.8, '#2b3344', { n: 7, tramos: 24 });
        m.torno([[0, -10], [2.6, -10.6], [7.6, -14], [7.8, -15.4], [0, -15.4]], '#c0392b', { n: 22 }).torno([[0, -30], [8, -30], [8.4, -28.4], [7, -27], [0, -27]], '#c0392b', { n: 22 });
        m.sin(() => m.cil(5.4, 5.4, 11.8, ['#ffc65a', '#fff3c4'], { y: -21.2, n: 22 }));
        for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.5708; m.cil(0.7, 0.7, 12, '#2b3344', { x: Math.sin(a) * 6.6, y: -21.2, z: Math.cos(a) * 6.6, n: 6 }); }
      });
      m.hueso = CUERPO;
    });
    gorroTejido(m, '#2f6f9a', '#f4f8fa', '#f4f8fa');
    m.en({ y: 88, z: -1.5, rx: -0.1 }, () => m.sin(() => {
      m.tubo(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * 6.283; return [Math.sin(a) * 28.4, 7.4, Math.cos(a) * 26.6]; }), 1.7, '#26364a', { n: 8, tramos: 60 });
      for (const l of [-1, 1]) m.esfera(1, '#26364a', { x: 8.2 * l, y: 7.6, z: 25.8, sx: 8.8, sy: 6.6, sz: 3, ry: 0.3 * l, n: 20 }).esfera(1, '#ff9f4a', { x: 8.6 * l, y: 7.8, z: 27.2, sx: 6.8, sy: 4.7, sz: 2.4, ry: 0.3 * l, n: 20 });
    }));
  },
  /** Quien esculpe el hielo: cincel en una mano y mazo en la otra. */
  escultor(m) {
    const J = '#3f6fae', B = '#f4f8fa';
    base(m, { orejas: 'lado', cejas: '#a9a2b4', pantalon: '#4a3f5c', bota: '#5b3a2b', canaMas: 6, brazos: [{ manga: J, puno: B, codo: [-30, 37, 12], agarra: { p: [-15, 49, 33], eje: [-1, 0.05, -0.12] }, dedos: [0.1, 0.4, 0.9] }, { manga: J, puno: B, codo: [36, 38, 6], agarra: { p: [31.6, 51, 30], eje: [-0.2, 0.98, 0] } }] }, () => {
      prenda(m, J, 12, { borde: B });
      for (const y of [22, 29, 36]) m.bloque(8, 2, 1.6, '#e8c07a', { y, z: enTorso()(0, y) + 1, r: 0.7 });
      m.hueso = MANO_I;
      vara(m, [-4.5, 48.5, 34.2], [-21, 49.3, 32.3], 1.7, '#c98a45');
      vara(m, [-21, 49.3, 32.3], [-29.5, 49.7, 31.3], 1.2, '#e3e9ee', 8);
      m.hueso = MANO_D;
      vara(m, [33.1, 43.6, 30], [27, 73.6, 30], 1.6, '#c98a45');
      m.en({ x: 26.7, y: 75.2, z: 30, rz: 0.2 }, () => m.cil(5.6, 5.6, 15, '#a8622e', { rz: Math.PI / 2, n: 20 }).cil(5.9, 5.9, 1.6, '#7a4322', { x: -6.6, rz: Math.PI / 2, n: 20 }).cil(5.9, 5.9, 1.6, '#7a4322', { x: 6.6, rz: Math.PI / 2, n: 20 }));
      m.hueso = CUERPO;
    });
    bufanda(m, '#e8604f');
    gorroTejido(m, '#e8604f', '#f7d774', '#f7d774');
  },
});
