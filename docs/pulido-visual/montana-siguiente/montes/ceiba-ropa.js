// ── Quien hila el algodón de la ceiba. Este texto entra en osos.js. Vive en la ventana grande del tronco: blusa de manta con canesú bordado, falda de hilo teñido, delantal con carretes y una cinta con la flor del árbol. Sin sombrero. ──
Object.assign(VESTIR, {
  hila(m) {
    const B = { manga: '#fff6e6', puno: '#e8593f' };
    base(m, { orejas: 'lado', pestanas: true, cejas: '#a9785a', bota: '#7a4a2a', brazos: [B, { ...B }] }, () => {
      prenda(m, '#fff6e6', 22); falda(m, '#2f8a72', { r: 27, capas: [[9, 2, '#f2b63a'], [14, 1.6, '#e8593f'], [18, 1.4, '#fff1df']] });
      m.torno([[anchoTorso(40) + 2.3, 40], [anchoTorso(43) + 2.7, 43], [20.4, 46.6], [15, 51.4], [12, 52]], '#e8593f', { sz: FONDO + 0.05, n: 30 }); // el canesú
      m.sin(() => { for (let i = -3; i <= 3; i++) { const [x, y, z] = enRopa(i * 0.3, 44.4, 1.6); m.esfera(1.35, i % 2 ? '#fff1df' : '#f2b63a', { x, y, z, sz: 0.5, n: 8 }); } });
      pano(m, -0.62, 0.62, () => 36, () => 13, 3.4, '#f2b63a', 14, 6); for (const [a, c] of [[-0.3, '#e8593f'], [0, '#2f8fb0'], [0.3, '#8a5fb0']]) { const [x, y, z] = enRopa(a, 25, 4.6); m.cil(2, 2, 1, '#fff1df', { x, y: y - 2.4, z, n: 10 }).cil(2, 2, 1, '#fff1df', { x, y: y + 2.4, z, n: 10 }).cil(1.7, 1.7, 4, c, { x, y, z, n: 10 }); }
    });
    m.hueso = CABEZA;
    m.tubo(Array.from({ length: 19 }, (_, i) => { const a = mezcla(-1.62, 1.62, i / 18); return [Math.sin(a) * 33, 71 + Math.cos(a) * 29.4, 3]; }), 2.5, '#e8593f', { n: 8, tramos: 40 });
    m.en({ x: -20.5, y: 95.4, z: 7, rz: 0.62, rx: -0.2 }, () => flor(m, 7, '#ff9fca', '#ffd35a'));
  },
});
