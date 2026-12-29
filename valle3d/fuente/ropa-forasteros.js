// (543) La ropa de quienes llegan en el tren: la maestra de otro pueblo y el abuelo que vende sombreros. `osos.js` presta sus herramientas,
// y aquí solo se cose.
export const vistenForasteros = ({ base, prenda, falda, tela, saco, sombrero, bigote, boton, enRopa, enTorso, anchoTorso, FONDO, CABEZA }) => ({
  /** Vestido verde agua con cuello de encaje, chal ciruela prendido con un broche y boina. */
  forastera(m) {
    const V = '#2f9088', C = '#fff3df', P = '#7d4170', O = '#ffce5a';
    base(m, { cola: false, pestanas: true, orejas: 'lado', bota: '#5b3046', brazos: [-1, 1].map((l) => ({ manga: V, puno: C, codo: [27 * l, 32, 6], mano: [23 * l, 23, 14] })) }, () => {
      prenda(m, V, 26);
      falda(m, V, { r: 30.5, y: 5.5, capas: [[7.6, 2, C], [12, 1.4, '#7cc4b6'], [29.4, 2.4, P]] });
      m.torno([[13, 44.5], [19.4, 45], [19, 48], [12, 52]], C, { sz: 0.95, n: 26 });
      // El chal: da la vuelta a los hombros y cae en punta por delante, prendido al medio.
      m.torno([[21.4, 38.6], [21.2, 40.4], [19.6, 44], [16.4, 48], [13, 50]], P, { sz: 0.98, n: 34 });
      m.torno([[21.2, 37.4], [22.6, 38], [22.4, 39.6], [21, 40]], '#a4628f', { sz: 0.98, n: 34 });
      tela(m, [-8, -5, 0, 5, 8], () => 40.4, (x) => 31 + Math.abs(x) * 1.05, enTorso(), 1.9, P);
      m.sin(() => { m.esfera(1, O, { y: 40, z: 21.6, sx: 2.7, sy: 2.7, sz: 1.1, n: 14 }).esfera(1, '#e0503a', { y: 40, z: 22.4, sx: 1.4, sy: 1.4, sz: 0.8, n: 10 }); });
    });
    // La boina, ladeada, con su rabito.
    m.hueso = CABEZA;
    m.en({ x: 1.6, y: 90.5, z: -1.5, rx: -0.13, rz: -0.12 }, () => {
      m.torno([[19, -2.6], [21.4, -2], [21.6, 0.6], [19.4, 1.4]], '#643159', { sz: 0.94, n: 34 });
      m.torno([[19, 0.2], [25.4, 1.4], [28.4, 4.2], [27.8, 7.4], [23, 10.4], [14, 12.4], [5, 13], [0, 13.1]], P, { sz: 0.94, n: 36 });
      m.cil(0.9, 1.3, 4, '#643159', { y: 14.4, z: 0, rz: 0.25, n: 8 });
    });
  },
  /** Guayabera de alforzas, pantalón café, cejas y bigote canos y el mejor sombrero de los que trae. */
  sombrerero(m) {
    const G = '#b9dde6', S = '#86b9c9';
    base(m, { orejas: 'ala', bigote: true, pantalon: '#7b5136', bota: '#4a2d1f', cejas: '#a9a2b4', canaMas: 5, brazos: [-1, 1].map((l) => ({ manga: G, puno: S, codo: [27 * l, 32, 6], mano: [23 * l, 23, 14] })) }, () => {
      prenda(m, G, 13.4);
      saco(m, G, { abre: 0.02, y0: 12.6, escote: 40, filo: S });
      m.sin(() => {
        // Las alforzas: dos hileras finas a cada lado de los botones, y las cuatro bolsas.
        for (const a of [-0.5, -0.38, 0.38, 0.5]) m.tubo(Array.from({ length: 8 }, (_, i) => enRopa(a, 14.4 + i * 4.4, 1.15)), 0.42, S, { n: 5, tramos: 18 });
        for (const s of [-1, 1]) for (const [y, w, h] of [[34, 5.2, 4.6], [18.6, 6, 5.4]]) { const [x, , z] = enRopa(s * 0.78, y, 1.5); m.en({ x, y, z, ry: s * 0.82 }, () => m.bloque(w * 1.5, h * 1.35, 0.8, G, { r: 0.35 }).bloque(w * 1.56, 1.5, 1.1, S, { y: h * 0.6, r: 0.3 }).esfera(0.7, '#8a5a34', { y: h * 0.32, z: 0.6, n: 8 })); }
        for (const y of [18, 23.5, 29, 34.5]) boton(m, 0, y, 1.1, '#8a5a34', 1.3);
      });
      m.torno([[13, 45.4], [18.6, 46.2], [17.8, 49], [12, 51.6]], G, { sz: 0.95, n: 26 });
      m.torno([[anchoTorso(14) + 3, 12.4], [anchoTorso(14) + 4, 13.2], [anchoTorso(14) + 3, 14.2]], S, { sz: FONDO + 0.02, n: 30 });
    });
    bigote(m, '#e2dce6', 1);
    sombrero(m, { ala: '#ecd7a4', copa: '#f4e3b8', cinta: '#2b2530', de: 'paja', r1: 43, alto: 20, alza: (a, v) => v * v * (2.6 * Math.abs(Math.sin(a)) - 2.4 * Math.max(0, Math.cos(a))) });
  },
});
