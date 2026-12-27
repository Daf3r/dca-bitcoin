// ── La gente de los pinares (boceto 56). Este texto entra en osos.js. Viven solo aquí, cada quien con su oficio de la peña, y se turnan con los vecinos: no se suman.
// Los mismos osos blancos, un solo sombrero cada quien, sin nombres ni emblemas. ──
const GP = { indigo: '#33507a', indigo2: '#22375a', jade: '#2f8f7e', jade2: '#1f655c', ciruela: '#7c5480', ciruela2: '#573a5c', laca: '#cf4d30', laca2: '#97341f', paja: '#e8bd66', paja2: '#c9943f', crema: '#fff3dc', musgo: '#7c9a48', cuero: '#8a5a34', cuero2: '#5c3a22', papel: '#ffe3a0', papel2: '#ffc65c', soga: '#d8b377', soga2: '#b98f52', pina: '#8c5a36', pina2: '#c58c52', madera: '#a8703f' };
/** La chaqueta cruzada de la peña: un delantero sobre el otro, con su orilla, y la faja ancha con el nudo a un lado. */
function chaqueta(m, tela_, orilla, faja, y0 = 12.4) {
  prenda(m, tela_, y0, { borde: orilla });
  m.sin(() => { m.tubo([enRopa(0.62, 48, 0.6), enRopa(0.3, 42, 0.8), enRopa(-0.08, 34, 0.8), enRopa(-0.4, 26, 0.7)], 1.9, orilla, { n: 6, tramos: 18 }).tubo([enRopa(-0.62, 48, 0.6), enRopa(-0.32, 43, 0.7), enRopa(-0.06, 37, 0.7)], 1.9, orilla, { n: 6, tramos: 12 }); });
  m.torno([[21, 19.4], [26, 19.8], [26.4, 26.6], [21, 27]], faja, { sz: 0.98, n: 32 });
  m.en({ x: 13, y: 23, z: 22.4, ry: 0.5 }, () => { m.esfera(3.2, faja, { sz: 0.8, n: 12 }); for (const l of [-1, 1]) m.esfera(1, faja, { x: 2.2 * l, y: -6.4, z: -0.2, sx: 2.2, sy: 6.6, sz: 1.2, rz: 0.24 * l, n: 10 }); });
}
/** Las polainas: vendas cruzadas en cada pata, para subir gradas todo el día. */
const polainas = (m, c) => { for (const l of [-1, 1]) for (const y of [7.4, 10.2]) m.torno([[8.6, -1.3], [9.9, 0], [8.6, 1.3]], c, { x: 11.4 * l, y, n: 18 }); };
/** Una piña de pino: escamas en espiral. */
const pina_ = (m, x, y, z, r, rz = 0) => m.en({ x, y, z, rz }, () => { m.esfera(1, GP.pina, { sx: r * 0.8, sy: r * 1.15, sz: r * 0.8, n: 10 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = -0.8 + i * 0.21, q = r * 0.86 * Math.sqrt(1 - Math.min(0.94, (h * 0.82) ** 2)); m.esfera(1, GP.pina2, { x: Math.cos(a) * q, y: h * r, z: Math.sin(a) * q, sx: r * 0.32, sy: r * 0.2, sz: r * 0.32, n: 6 }); } });
/** Un farol de papel: gajos, sus dos tapas de laca y la borla. */
const farolDePapel = (m, r, c = '#ffdc8a') => { m.torno([[0, -0.95], [0.42, -0.94], [0.72, -0.74], [0.95, -0.34], [1, 0], [0.95, 0.34], [0.72, 0.74], [0.42, 0.94], [0, 0.95]].map(([a, b]) => [a * r, b * r]), c, { n: 20 }); m.sin(() => { for (const h of [-0.62, -0.32, 0, 0.32, 0.62]) { const q = r * Math.sqrt(1 - h * h) * 1.005; m.torno([[q - 0.2, h * r - 0.35], [q + 0.35, h * r], [q - 0.2, h * r + 0.35]], GP.papel2, { n: 20 }); } }); m.cil(r * 0.44, r * 0.44, r * 0.2, GP.laca, { y: r * 0.98, n: 14 }).cil(r * 0.44, r * 0.44, r * 0.2, GP.laca, { y: -r * 0.98, n: 14 }).cil(0.7, 1.9, r * 0.8, GP.laca, { y: -r * 1.46, n: 8 }); };
Object.assign(VESTIR, {
  /** Quien hace los faroles de papel: bata ciruela, delantal de engrudo, el pañuelo atado arriba y un farol recién hecho en su varita. */
  farolera(m) {
    const B = { manga: GP.ciruela, puno: GP.papel };
    base(m, { orejas: 'lado', pestanas: true, boca: 'abierta', cejas: '#d2ab8c', pantalon: GP.ciruela2, bota: GP.laca2, brazos: [B, { ...B, codo: [28, 36, 6], agarra: { p: [29, 41, 25], eje: [0.1, 0.86, 0.5] } }] }, () => {
      chaqueta(m, GP.ciruela, GP.papel, GP.laca);
      m.hueso = enManoP(MANO_D); m.tubo([[27.6, 30, 18.6], [29, 41, 25], [33, 56, 32], [36, 62, 37], [38, 62.6, 41]], 1.25, GP.madera, { n: 7, tramos: 20 });
      m.sin(() => m.tubo([[38, 62.4, 41], [38, 55, 41]], 0.4, GP.cuero2, { n: 4, tramos: 2 })); m.en({ x: 38, y: 43.6, z: 41 }, () => farolDePapel(m, 10.6)); m.hueso = CUERPO;
    });
    // El pañuelo, atado arriba con dos puntas, y el pincel del engrudo metido en el nudo.
    m.hueso = CABEZA;
    m.en({ y: 83, z: -1, rx: -0.12 }, () => { m.torno([[27.4, -1.6], [29.4, 0], [29.2, 5], [27.6, 11], [23, 16.4], [14, 20], [0, 21]], GP.laca, { sz: 0.93, n: 36 }).torno([[29, -1.6], [30.6, -0.4], [30.4, 3], [29, 4]], GP.papel, { sz: 0.93, n: 34 });
      m.esfera(4.2, GP.laca, { y: 21.4, z: 5, n: 12 }); for (const l of [-1, 1]) m.esfera(1, GP.laca, { x: 7.4 * l, y: 25.4, z: 5, sx: 7.4, sy: 3.7, sz: 2.4, rz: 0.55 * l, n: 14 }); });
  },
  /** Quien junta las piñas y tuesta los piñones: sombrero ancho de paja, canasto a la espalda y el cernidor lleno entre las manos. */
  pinonero(m) {
    base(m, { orejas: 'ala', cejas: '#a9a2b4', bigote: true, pantalon: GP.cuero2, bota: GP.cuero, brazos: [-1, 1].map((l) => ({ manga: GP.musgo, puno: GP.crema, codo: [28 * l, 32, 8], mano: [24.5 * l, 25.5, 16], dedos: [-0.35 * l, -0.1, 0.93], palma: [-0.9 * l, 0.45, 0], cierra: 0.42 })) }, () => {
      chaqueta(m, GP.musgo, GP.crema, GP.cuero2);
      for (const l of [-1, 1]) m.tubo([[14 * l, 47, -13], [16.6 * l, 49.4, 0], [16.4 * l, 43, 15], [18 * l, 33, 18], [21 * l, 25, 8]], 1.7, GP.soga2, { n: 7, tramos: 24 });
      // El canasto de la espalda, tejido, con las piñas asomadas.
      m.en({ y: 14, z: -31 }, () => { m.torno([[0, 0], [11, 0], [14.6, 14], [17, 29], [18.4, 30.6], [16.6, 31.6], [14, 28], [0, 26]], (x, y, z) => ((Math.floor(Math.atan2(z, x) * 4.5) + Math.floor(y / 3.4)) % 2 ? GP.paja : GP.paja2), { sz: 0.78, n: 34 }); for (const [x, z, r] of [[-8, 1, 6.4], [6, 3, 6.8], [0, -5, 6.2], [11, -4, 5], [-1, 6, 5.4]]) pina_(m, x, 31.4, z, r, x * 0.05); });
      // El cernidor, con los piñones y dos piñas encima.
      m.hueso = SUELTO; m.torno([[0, 22.6], [18.6, 22.6], [21.2, 24], [21.6, 29], [20, 29.6], [19.4, 26], [0, 25.6]], (x, y, z) => ((Math.floor(Math.atan2(z, x) * 6) + (y > 26 ? 1 : 0)) % 2 ? GP.paja : GP.paja2), { z: 27, sz: 0.66, n: 40 });
      m.sin(() => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 15.6 * Math.sqrt((i + 0.5) / 26); m.esfera(1, i % 3 ? '#f3dcae' : '#dba866', { x: Math.cos(a) * r, y: 26.6 + (i % 3) * 0.5, z: 27 + Math.sin(a) * r * 0.66, sx: 1.9, sy: 1.3, sz: 1.3, ry: a, n: 6 }); } }); pina_(m, -9, 30, 26, 4.8, 0.9); pina_(m, 8.4, 30, 28, 4.6, -0.8); m.hueso = CUERPO;
    });
    m.hueso = CABEZA; bigote(m, '#e2dce6', 0.86);
    m.en({ y: 84, z: -1, rx: -0.09 }, () => m.torno([[0, 9], [12, 8], [26, 2.6], [41.6, -3.6], [43.4, -3], [42, -1.8], [27, 5.4], [13, 14.4], [3, 22], [0, 22.6]], (x, y, z) => (Math.floor(Math.hypot(x, z) / 5.4) % 2 ? GP.paja : '#f2d08a'), { sz: 0.95, n: 44 }).torno([[23, 6.4], [24.6, 8], [21, 10.4], [19.6, 9.4]], GP.jade, { sz: 0.95, n: 36 }));
  },
  /** Quien sube la carga por las gradas: el armazón de madera a la espalda, más alto que quien lo lleva, cinta en la frente y bastón. */
  porteador(m) {
    const B = { manga: GP.indigo, puno: GP.crema };
    base(m, { orejas: 'lado', cejas: '#6b4a3a', boca: 'abierta', pantalon: GP.indigo2, bota: GP.cuero, brazos: [B, { ...B, codo: [28, 36, 6], agarra: { p: [29, 41, 25], eje: [0, 1, 0.05] }, fija: true }] }, () => {
      chaqueta(m, GP.indigo, GP.crema, GP.paja2);
      for (const l of [-1, 1]) m.tubo([[13 * l, 48, -14], [16 * l, 50, 0], [16 * l, 43, 15], [17.6 * l, 32, 18.4], [21 * l, 24, 8]], 2.1, GP.cuero, { n: 7, tramos: 24 });
      // El armazón, con lo que hoy va para arriba: un fardo de lona, una caja, un cajón de té y una olla.
      m.en({ z: -30 }, () => {
        for (const l of [-1, 1]) m.cil(1.7, 1.9, 92, GP.madera, { x: 15 * l, y: 60, z: 4, n: 8 }); for (const y of [20, 44, 68, 92]) m.cil(1.4, 1.4, 31, GP.cuero2, { y, z: 4, rz: Math.PI / 2, n: 7 }); m.bloque(33, 2.6, 19, GP.madera, { y: 17, z: -6, r: 0.8 });
        m.bloque(30, 20, 18, GP.laca, { y: 29, z: -6.4, r: 1.8 }).bloque(31, 3, 19, GP.cuero2, { y: 29, z: -6.4, r: 0.8 }).bloque(5, 5, 2, ORO, { y: 29, z: -16.4, r: 0.8 });
        m.esfera(1, GP.crema, { y: 50, z: -6, sx: 17.4, sy: 11, sz: 11, n: 20 }); for (const x of [-7, 7]) m.torno([[11.2, -1.1], [12.2, 0], [11.2, 1.1]], GP.soga2, { x, y: 50, z: -6, rz: Math.PI / 2, n: 22 });
        m.bloque(26, 18, 16, GP.jade, { y: 71.4, z: -6, r: 1.6 }).bloque(27, 2.6, 17, GP.jade2, { y: 76, z: -6, r: 0.8 }); m.sin(() => m.bloque(9, 7, 0.8, GP.crema, { y: 69, z: -14.3, r: 0.3 }));
        m.torno([[0, 81], [8, 81], [12, 85], [12.4, 90], [9.6, 94.6], [0, 96]], '#4a4f58', { z: -5, n: 22 }).esfera(1.9, ORO, { y: 97.4, z: -5, n: 10 });
        m.cil(8.4, 8.4, 50, GP.papel2, { y: 109, z: 1, rz: Math.PI / 2, n: 20 }); for (const x of [-15, 15]) m.cil(8.9, 8.9, 3, GP.laca, { x, y: 109, z: 1, rz: Math.PI / 2, n: 20 }); for (const l of [-1, 1]) for (const r of [6, 3.2]) m.sin(() => m.torno([[r - 0.5, 0], [r, 0.5], [r + 0.5, 0]], GP.madera, { x: 25.2 * l, y: 109, z: 1, rz: Math.PI / 2, n: 16 }));
        for (const l of [-1, 1]) m.tubo([[15 * l, 100, 4], [12 * l, 97, -8], [10 * l, 84, -15.4], [12 * l, 62, -17.4], [15 * l, 36, -16], [15 * l, 18, 2]], 0.9, GP.soga, { n: 5, tramos: 26 });
      });
      m.hueso = enManoP(MANO_D); m.tubo([[29.6, -1, 25], [29, 41, 25], [28.4, 70, 27], [30, 76, 27.4]], (t) => 1.9 - 0.3 * t, GP.cuero, { n: 8, tramos: 18 }).torno([[1.9, -3], [2.7, -2], [2.7, 2], [1.9, 3]], GP.soga, { x: 28.6, y: 60, z: 26.2, n: 12 }); m.hueso = CUERPO;
    });
    polainas(m, GP.crema);
    // La cinta de la frente, con el nudo atrás.
    m.hueso = CABEZA; m.en({ y: 80.6, z: -1, rx: -0.12 }, () => m.torno([[29.6, -3.4], [31.8, -2], [31.4, 4], [29, 5.4]], GP.laca, { sz: 0.93, n: 36 }).torno([[30.6, -0.2], [32.1, 0.4], [31.8, 1.8], [30.4, 2.4]], GP.papel, { sz: 0.93, n: 36 }));
    m.en({ y: 76.6, z: -30 }, () => { m.esfera(3.2, GP.laca, { n: 10 }); for (const l of [-1, 1]) m.esfera(1, GP.laca, { x: 5 * l, y: -7, z: 0.6, sx: 2.8, sy: 8.4, sz: 1.5, rz: 0.42 * l, n: 12 }); });
  },
  /** Quien cuida los puentes: chaleco jade, un rollo grande de soga al hombro, el mazo en la faja y el gorro de punta caída. */
  puentera(m) {
    const B = { rayas: [GP.crema, GP.jade2], vueltas: 3, manga: GP.crema };
    base(m, { orejas: 'lado', pestanas: true, cejas: '#d2ab8c', pantalon: GP.cuero2, bota: GP.jade2, brazos: [B, B] }, () => {
      rayada(m, [GP.crema, GP.jade2], 4.4); saco(m, GP.jade, { abre: 0.42, y0: 14, escote: 36, filo: GP.papel2 }); m.torno([[21, 18.6], [25.4, 19], [25.8, 24], [21, 24.4]], GP.laca, { sz: 0.99, n: 32 });
      // El rollo de soga, cruzado del hombro a la cadera.
      for (let k = 0; k < 5; k++) m.tubo(Array.from({ length: 29 }, (_, i) => { const a = (i / 28) * 6.2832, y = 33 + (12.4 + (k % 2) * 0.8) * Math.cos(a - 2) + (k - 2) * 2.1; return enRopa(a, y, 2 + (k % 2) * 1.5); }), 1.7, k % 2 ? GP.soga2 : GP.soga, { n: 6, tramos: 52 });
      // El mazo, colgado de la faja.
      m.en({ x: -9, y: 20, z: -25.4, rz: 0.5 }, () => m.cil(1.5, 1.7, 22, GP.madera, { y: -2, n: 8 }).cil(4.6, 4.6, 11, GP.cuero, { y: 10, rx: Math.PI / 2, n: 14 }).cil(4.9, 4.9, 1.6, ORO, { y: 10, z: 4.4, rx: Math.PI / 2, n: 14 }).cil(4.9, 4.9, 1.6, ORO, { y: 10, z: -4.4, rx: Math.PI / 2, n: 14 }));
    });
    polainas(m, GP.papel2);
    m.hueso = CABEZA;
    m.en({ y: 82.6, z: -1, rx: -0.13 }, () => { m.torno([[27, -2], [30, -1], [30.4, 4], [28.6, 9.6], [24, 15], [15, 19], [0, 20.4]], GP.indigo, { sz: 0.93, n: 36 }).torno([[28.8, -2.4], [31.2, -1.4], [31.4, 3], [29.8, 4.2]], GP.papel2, { sz: 0.93, n: 34 }); m.tubo([[0, 17, -1], [5, 25, -3], [14, 27.6, -4], [22, 23, -4], [25.4, 15.6, -3]], (t) => 11 - 8.6 * t, GP.indigo, { n: 12, tramos: 20 }).esfera(4.4, GP.papel2, { x: 25.8, y: 12.4, z: -2.8, n: 12 }); });
  },
});
