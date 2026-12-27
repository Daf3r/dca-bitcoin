// ── Los otros seis de los pinares (boceto 56). Este texto entra en osos.js, detrás de pinares-gente.js, y usa sus mismos paños y colores. ──
const GQ = { te: '#5f8f4a', te2: '#3f6a35', cal: '#e9dcc0', barro: '#7a5636', hierro: '#4a4f58', hierro2: '#6b727d', azul: '#4f7fae', azul2: '#345c86', madera: '#c08a52', madera2: '#8f5f35', cuerda: '#efe0ba', brote: '#7fc04a' };
/** Lo que se lleva en la mano. En una fiesta (`tetera~libre`) va al hueso que se guarda, para que las manos queden libres. */
const LIBRE_P = { si: false }, enManoP = (h) => (LIBRE_P.si ? SUELTO : h);
/** Una cinta que abraza el cuerpo a la altura `y`. */
const cintaP = (m, y, h, c, mas) => m.torno([[anchoTorso(y) - 1, y - h / 2 - 0.3], [anchoTorso(y - h / 2) + mas, y - h / 2], [anchoTorso(y) + mas + 0.8, y], [anchoTorso(y + h / 2) + mas, y + h / 2], [anchoTorso(y) - 1, y + h / 2 + 0.3]], c, { sz: FONDO + 0.02, n: 34 });
/** Un delantal de trabajo: pechero, falda y su cinta. */
const delantalP = (m, c, canto, { alto = 40, bajo = 9, w = 0.9 } = {}) => { pano(m, -w, w, () => 28, () => bajo, 2.7, c, 26, 8); pano(m, -0.46, 0.46, () => alto, () => 26, 1.9, c, 16, 5); cintaP(m, 28, 3.4, canto, 3); for (const s of [-1, 1]) correa(m, [[s * 0.4, alto - 1.4], [s * 0.6, 46], [s * 1.3, 50.4], [s * 2.2, 48]], 1.3, canto, 0.7); };
/** Un cordón torcido de dos colores que rodea la cabeza, con su nudo a un lado. */
const cordon = (m, a, b) => { for (const k of [0, 1]) m.tubo(Array.from({ length: 49 }, (_, i) => { const u = (i / 48) * 6.2832, g = u * 9 + k * Math.PI; return [Math.sin(u) * (30.2 + 1.5 * Math.cos(g)), 1.6 + 1.6 * Math.sin(g), Math.cos(u) * (30.2 + 1.5 * Math.cos(g)) * 0.93]; }), 1.9, k ? a : b, { n: 6, tramos: 110 }); m.en({ x: 17, y: 3, z: 24.4, ry: 0.6 }, () => { m.esfera(4, a, { n: 12 }); for (const l of [-1, 1]) m.esfera(1, l > 0 ? b : a, { x: 5.4 * l, y: 4.6, sx: 2.2, sy: 6, sz: 1.8, rz: -0.7 * l, n: 10 }); }); };
Object.assign(VESTIR, {
  /** Quien cuida el arroz: calzón remangado, las patas llenas de lodo, sombrero de tule en punta, el azadón y un manojo de almácigo. */
  arrocero(m) {
    const B = { manga: GP.crema, puno: GQ.azul2, largo: 0.72 };
    base(m, { orejas: 'ala', cejas: '#6b4a3a', pantalon: GQ.azul2, bota: GQ.barro, suela: '#5c3f26', brazos: [{ ...B, codo: [-29, 31, 8], mano: [-20, 27, 26], dedos: [0.5, 0.2, 0.8], palma: [0.4, 0.9, 0], cierra: 0.62 }, { ...B, codo: [28, 36, 6], agarra: { p: [30, 41, 25], eje: [0, 1, 0.05] }, fija: true }] }, () => {
      prenda(m, GP.crema, 20); saco(m, GQ.azul, { abre: 0.46, y0: 14, escote: 37, filo: GP.crema }); m.sin(() => { for (const [a, y] of [[-1.4, 24], [-1.9, 33], [1.5, 22], [2.1, 32], [2.8, 24], [-2.7, 27], [3.3, 38], [-0.8, 19], [0.85, 21]]) { const p = enRopa(a, y, 1.3); for (let k = 0; k < 4; k++) m.esfera(0.75, GP.crema, { x: p[0] + (k % 2) * 2.4 * Math.cos(a), y: p[1] + (k > 1 ? 2.4 : 0), z: p[2] - (k % 2) * 2.4 * Math.sin(a), n: 5 }); } }); cintaP(m, 21, 4.6, GP.laca, 3);
      // El azadón: el palo de pie y, abajo, la hoja ancha hacia adelante, con lodo en el filo.
      m.hueso = enManoP(MANO_D); m.tubo([[30.4, 4, 25], [30, 41, 25], [29.6, 84, 26.6]], 1.7, GQ.madera, { n: 8, tramos: 6 }); m.en({ x: 30.4, y: 4.4, z: 25, rx: 0.5 }, () => { m.bloque(5, 5.4, 5.6, GQ.hierro, { r: 1 }).bloque(12.6, 1.5, 15, GQ.hierro2, { y: -1.2, z: 9.4, r: 0.5 }).bloque(12.8, 1.7, 4.4, GQ.barro, { y: -1.2, z: 15.6, r: 0.6 }); });
      // El manojo de almácigo, amarrado con una tirita.
      m.hueso = enManoP(MANO_I); m.en({ x: -15.6, y: 30, z: 31, rz: 0.42, rx: 0.2 }, () => { for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.9 + (i % 4) * 0.6; m.tubo([[Math.cos(a) * r * 0.9, -10, Math.sin(a) * r * 0.9], [Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r * 2.6, 12, Math.sin(a) * r * 2.6], [Math.cos(a) * r * 4.4, 17 + (i % 3) * 1.6, Math.sin(a) * r * 4.4]], (t) => 1.15 - 0.95 * t, i % 3 ? GQ.brote : '#5a9a35', { n: 5, tramos: 9 }); } m.torno([[2.6, -1.3], [3.8, 0], [2.6, 1.3]], GP.papel2, { y: -1.4, n: 14 }); }); m.hueso = CUERPO;
    });
    // El lodo, en las dos patas: unas salpicaduras por encima de la bota.
    for (const l of [-1, 1]) { m.hueso = l < 0 ? PIE_I : PIE_D; m.sin(() => { for (const [a, y, r] of [[0.3, 9.4, 1.6], [-0.7, 10.6, 1.1], [1.3, 10, 1.3], [2.6, 9.6, 1.4], [-1.9, 10.2, 1.2]]) m.esfera(1, GQ.barro, { x: 11.4 * l + Math.sin(a) * 8.9, y, z: Math.cos(a) * 8.9, sx: r, sy: r * 1.2, sz: r, n: 6 }); }); }
    m.hueso = CABEZA; m.en({ y: 82, z: -1.4, rx: -0.1 }, () => { m.torno([[0, 6], [26, 3], [38.6, -5.6], [40, -5], [38.8, -3.6], [30, 3.6], [19, 14], [8, 26.4], [1.6, 32], [0, 32.4]], (x, y, z) => (Math.floor(Math.atan2(z, x) * 7) % 2 ? '#dcc07c' : '#f0dba2'), { sz: 0.95, n: 44 }); for (const [r, y] of [[37.6, -2.9], [28.4, 5.2], [17.4, 15.9]]) m.torno([[r - 1, y - 0.5], [r + 0.5, y + 0.6], [r - 0.8, y + 1.3]], GP.paja2, { sz: 0.95, n: 40 }); m.esfera(2.2, GP.laca, { y: 32.4, n: 10 }); });
  },
  /** Quien tuesta el té y lo sirve: bata verde, delantal crema, la tetera de hierro colgando de su asa y una charolita con dos tazas. */
  tetera(m) {
    const B = { manga: GQ.te, puno: GP.crema };
    base(m, { orejas: 'lado', pestanas: true, cejas: '#a9a2b4', pantalon: GQ.te2, bota: GP.laca2, brazos: [{ ...B, codo: [-29, 31, 8], mano: [-18, 26.4, 27], dedos: [0.75, 0.1, 0.6], palma: [0.2, 0.96, 0], cierra: 0.2 }, { ...B, codo: [29, 35, 7], agarra: { p: [29.6, 38, 24], eje: [0.95, 0.05, 0.3] } }] }, () => {
      chaqueta(m, GQ.te, GP.crema, GP.laca, 11.4); delantalP(m, GP.crema, GP.laca, { alto: 30, bajo: 10, w: 0.8 });
      m.sin(() => { for (const s of [-1, 1]) { const p = enRopa(0.12 * s, 19, 3.5); m.esfera(1, GQ.te, { x: p[0], y: p[1], z: p[2], sx: 1.7, sy: 4, sz: 0.7, rz: -0.5 * s, n: 8 }); } });
      // La tetera: panza de hierro, su pico, la tapa con botón y el asa por donde la agarra.
      m.hueso = enManoP(MANO_D); m.en({ x: 30, y: 38, z: 25, ry: 0.5 }, () => { m.tubo([[-9.6, -11, 0], [-10, -3, 0], [-5, 0.6, 0], [5, 0.6, 0], [10, -3, 0], [9.6, -11, 0]], 1.5, GP.madera, { n: 8, tramos: 26 }); m.torno([[0, -27], [7.4, -27], [11.6, -23.6], [12.6, -18.6], [10.6, -13.4], [6.6, -11], [0, -10.8]], GQ.hierro, { n: 28 }).torno([[0, -11.4], [6.4, -11.4], [6.6, -9.8], [3, -8.4], [0, -8.2]], GQ.hierro2, { n: 22 }).esfera(1.9, ORO, { y: -7, n: 10 }).tubo([[10.4, -20.6, 0], [16, -18.6, 0], [18.8, -12.4, 0], [21.4, -10.4, 0]], (t) => 2.6 - 1.1 * t, GQ.hierro, { n: 9, tramos: 12 }); m.sin(() => { for (let k = 0; k < 2; k++) for (let i = 0; i < 16; i++) { const a = (i + k * 0.5) * 0.3927, r = k ? 12.4 : 12.5; m.esfera(0.85, GQ.hierro2, { x: Math.cos(a) * r, y: -17.4 - k * 3.2, z: Math.sin(a) * r, n: 5 }); } }); });
      // La charolita de laca, con dos tazas de té verde.
      m.hueso = enManoP(MANO_I); m.torno([[0, 29.4], [12.4, 29.4], [13.8, 31.4], [12.8, 31.8], [11.8, 30.6], [0, 30.6]], GP.laca, { x: -11, z: 31, n: 30 }); for (const [x, z, c] of [[-15.4, 32.6, GP.papel], [-6.8, 30, GQ.azul]]) m.torno([[0, 30.6], [2.6, 30.6], [4.2, 33.4], [4.4, 36.6], [3.7, 36.6], [3.4, 34.4], [0, 34.2]], c, { x, z, n: 18 }).cil(3.7, 3.7, 0.6, '#a9c95a', { x, y: 35.6, z, n: 16 }); m.hueso = CUERPO;
    });
    // La cofia de tela, doblada en pico al frente, con su cinta verde.
    m.hueso = CABEZA; m.en({ y: 82.4, z: -1, rx: -0.13 }, () => m.torno([[27, -2], [29.4, -0.8], [30.2, 5], [29, 12], [24.6, 17.4], [16, 20.4], [0, 21.2]], GP.crema, { sz: 0.94, n: 42 }).torno([[28.6, -2.6], [31.2, -1.6], [31.6, 2.6], [30, 3.6]], GQ.te, { sz: 0.94, n: 40 }).en({ y: 2, z: 27.6 }, () => { for (const l of [-1, 1]) m.esfera(1, l > 0 ? GQ.te : '#78ab5a', { x: 4.6 * l, y: 3.4, z: 1.4, sx: 2.6, sy: 7, sz: 1.6, rz: -0.62 * l, n: 12 }); m.esfera(2.5, ORO, { y: 0.6, z: 2.6, n: 10 }); }));
  },
  /** Quien hace el papel de las ventanas y de los faroles: camisa azul con las mangas amarradas, delantal de hule, gorro doblado de papel y el bastidor con la hoja recién sacada. */
  papelera(m) {
    base(m, { orejas: 'lado', pestanas: true, boca: 'abierta', cejas: '#d2ab8c', pantalon: GP.indigo2, bota: GQ.azul2, brazos: [-1, 1].map((l) => ({ manga: GQ.azul, puno: GP.crema, largo: 0.62, codo: [30 * l, 33, 6], agarra: { p: [26.4 * l, 33, 25], eje: [0, 0.94, 0.34] } })) }, () => {
      prenda(m, GQ.azul, 12.4, { borde: GP.indigo2 }); delantalP(m, '#efe3c6', GP.indigo2, { alto: 41, bajo: 8.6 });
      // La cinta que le recoge las mangas, cruzada en la espalda.
      for (const s of [-1, 1]) correa(m, [[s * 0.7, 45], [s * 1.5, 48], [s * 2.6, 40], [s * 3.6, 32], [s * 4.7, 41]], 1.2, GP.laca, 1.4);
      // El bastidor: marco de madera, la malla y, encima, la hoja húmeda, con dos hojitas de arce prensadas.
      m.hueso = LIBRE_P.si ? SUELTO : SUELTO; m.en({ y: 33, z: 30, rx: -0.34 }, () => { for (const s of [-1, 1]) m.bloque(56, 3, 3, GQ.madera, { y: 16.4 * s, r: 0.8 }).bloque(3, 35.8, 3, GQ.madera, { x: 26.6 * s, r: 0.8 }); m.bloque(51, 31, 0.9, '#fbf4e2', { z: -0.2, r: 0.3 }); m.sin(() => { for (const x of [-16.6, -5.6, 5.6, 16.6]) m.bloque(0.7, 31, 0.5, '#e6d8b6', { x, z: 0.5, r: 0.2 }); for (const [x, y, c, g] of [[-9, 4, GP.laca, 0.3], [11, -5, GP.papel2, -0.5]]) for (let i = 0; i < 5; i++) { const a = g + (i - 2) * 0.62; m.esfera(1, c, { x: x + Math.sin(a) * 3, y: y + Math.cos(a) * 3, z: 0.7, sx: 1.3, sy: 3.4, sz: 0.5, rz: -a, n: 7 }); } }); }); m.hueso = CUERPO;
    });
    // El gorro de papel: un barco doblado, con su pliegue y una orilla azul.
    m.hueso = CABEZA; m.en({ y: 82, z: -1, rx: -0.1 }, () => { const p = (u, v, s) => { const a = u * 6.2832, at = Math.cos(a), x = Math.sin(a), pico = 1 - Math.abs(x); return [x * mezcla(31.4, 25 + 8 * Math.abs(x), v), mezcla(-1.6, 7 + 23 * pico ** 0.9, v) + (Math.abs(x) ** 8) * 5 * v, at * mezcla(29, 2.2, v ** 1.2) + s]; }; m.pon(sabana(48, 8, (u, v) => p(u, v, 0)), '#fbf6e8').pon(sabana(48, 8, (u, v) => p(1 - u, v, 0)), '#e9e0c8'); m.torno([[30, -2.4], [32.2, -1.2], [32.4, 3], [31, 3.8]], GQ.azul, { sz: 0.94, n: 44 }); m.sin(() => m.torno([[0, 0], [3.4, 0], [3.4, 0.8], [0, 0.8]], GP.laca, { y: 11, z: 23.6, rx: 1.0, n: 16 })); });
  },
  /** Quien labra la madera de las casas: chaleco de cuero con bolsas, camisa mostaza, pañoleta azul, la sierra de jalar y una ménsula a medio hacer. */
  carpintera(m) {
    const B = { manga: '#dca03c', puno: GP.cuero2 };
    base(m, { orejas: 'lado', pestanas: true, cejas: '#6b4a3a', pantalon: GP.cuero2, bota: GP.cuero, brazos: [{ ...B, codo: [-29, 32, 8], mano: [-18.4, 28, 27], dedos: [0.7, 0.2, 0.68], palma: [0.3, 0.92, 0], cierra: 0.5 }, { ...B, codo: [30, 37, 5], agarra: { p: [32, 41, 22], eje: [0.12, 0.94, 0.3] } }] }, () => {
      prenda(m, '#dca03c', 15); saco(m, GP.cuero, { abre: 0.5, y0: 13.4, escote: 36, filo: GP.soga }); cintaP(m, 19, 4.6, GP.cuero2, 3.2);
      for (const s of [-1, 1]) { pano(m, s * 0.95 - 0.34, s * 0.95 + 0.34, () => 27, () => 17, 2.4, GP.cuero2, 10, 4); const p = enRopa(s * 0.95, 28, 3.2); if (s > 0) m.cil(0.9, 0.9, 9, GQ.madera, { x: p[0], y: p[1], z: p[2], n: 7 }).cil(1.3, 1.3, 4, GQ.hierro2, { x: p[0], y: p[1] + 5, z: p[2], n: 8 }); else m.bloque(4.6, 9, 1.2, ORO, { x: p[0], y: p[1] + 1, z: p[2], ry: -0.95, r: 0.3 }); }
      // La sierra: mango largo con su cordón y la hoja ancha, con los dientes de un lado.
      m.hueso = enManoP(MANO_D); m.tubo([[30.4, 28, 17.8], [32, 41, 22], [33.6, 54, 26.2]], 2, GQ.madera, { n: 8, tramos: 6 }); m.en({ x: 34.2, y: 59, z: 27.8, rx: 0.31, rz: -0.12 }, () => { const s = new T.Shape(); s.moveTo(-3, -4); s.lineTo(3, -4); s.lineTo(8.4, 6); for (let i = 0; i < 9; i++) { s.lineTo(8.6 + i * 0.12, 7.4 + i * 2.9); s.lineTo(10 + i * 0.12, 8.9 + i * 2.9); } s.lineTo(8.6, 35); s.lineTo(-5.4, 33); s.lineTo(-4.4, 6); s.closePath(); m.placa(s, 0.9, '#c3cdd4', { bisel: 0.2, curva: 2 }); m.torno([[2.2, -5.4], [3.2, -4], [2.2, -2.6]], GP.laca, { n: 12 }); });
      // La ménsula: un bloque tallado en curva, con su ensamble.
      m.hueso = enManoP(MANO_I); m.en({ x: -12.4, y: 34, z: 31, ry: 0.35, rz: 0.08 }, () => { const s = new T.Shape(); s.moveTo(-12, 6); s.lineTo(12, 6); s.lineTo(12, 1); s.quadraticCurveTo(7, 0.6, 5.6, -5); s.lineTo(-5.6, -5); s.quadraticCurveTo(-7, 0.6, -12, 1); s.closePath(); m.placa(s, 7, GQ.madera, { bisel: 0.6, curva: 8 }).bloque(5, 3.4, 5, GQ.madera2, { y: 7.4, r: 0.4 }); }); m.hueso = CUERPO;
    });
    polainas(m, GQ.cal);
    m.hueso = CABEZA; m.en({ y: 82.4, z: -1, rx: -0.13 }, () => { m.torno([[27, -2], [29.4, -0.8], [29.2, 5], [27, 11], [22.6, 16], [14, 19.8], [0, 21]], GQ.azul2, { sz: 0.93, n: 42 }).torno([[28.4, -2.8], [31, -1.6], [31, 2.4], [29.4, 3.6]], GP.crema, { sz: 0.93, n: 40 }); m.en({ y: 1.6, z: 29 }, () => { m.esfera(3.4, GQ.azul2, { n: 12 }); for (const l of [-1, 1]) m.esfera(1, GQ.azul2, { x: 7 * l, y: 3.4, sx: 6.4, sy: 3, sz: 2, rz: 0.5 * l, n: 12 }); }); });
    // El lápiz de carpintero, detrás de la oreja.
    m.en({ x: 27.6, y: 79, z: 12, rx: 1.2, rz: -0.2 }, () => m.cil(1.5, 1.5, 17, GP.laca, { n: 6 }).cil(1.5, 0.3, 3.4, GP.papel, { y: 10.2, n: 6 }));
  },
  /** Quien toca el tambor que marca las horas del pueblo: chaqueta de laca, cordón torcido en la cabeza y el tambor de barril al frente, con sus dos baquetas. */
  tamborero(m) {
    base(m, { orejas: 'lado', cejas: '#a9a2b4', bigote: true, pantalon: GP.crema, bota: GP.indigo2, brazos: [-1, 1].map((l) => ({ manga: GP.laca, puno: GP.crema, largo: 0.74, codo: [30 * l, 35, 8], agarra: { p: [23.6 * l, 38, 28], eje: [-0.8 * l, 0.1, 0.58] } })) }, () => {
      chaqueta(m, GP.laca, GP.crema, GP.indigo);
      for (const l of [-1, 1]) m.tubo([[15 * l, 22, 24], [17.6 * l, 36, 17.6], [15.4 * l, 47.6, 9], [12.6 * l, 51, -6], [4 * l, 48, -15]], 1.7, GP.cuero2, { n: 7, tramos: 26 });
      // El tambor: barril de duelas, dos parches de cuero con sus clavos dorados y la cuerda que lo ciñe.
      m.hueso = LIBRE_P.si ? SUELTO : CUERPO; m.en({ y: 21, z: 36, rx: 0.42 }, () => { m.torno([[0, -11], [12.6, -11], [16.4, -5], [17.4, 0], [16.4, 5], [12.6, 11], [0, 11]], (x, y, z) => (Math.floor(Math.atan2(z, x) * 3.5) % 2 ? '#a5432c' : '#8f3622'), { n: 36 }); for (const s of [-1, 1]) m.torno([[0, 11.2], [12.4, 11.2], [13.6, 10.4], [13.8, 8.6], [13.2, 8.4]].map(([a, b]) => [a, b * s])[s > 0 ? 'reverse' : 'slice'](), '#fff0cf', { n: 32 }); m.sin(() => { for (let i = 0; i < 14; i++) { const a = i * 0.4488; m.esfera(1.15, ORO, { x: Math.cos(a) * 14.1, y: 8.4, z: Math.sin(a) * 14.1, n: 7 }); } for (let k = 0; k < 3; k++) { const a = k * 2.0944 + 0.5; m.esfera(1, GP.laca, { x: Math.cos(a) * 3.2, y: 11.6, z: Math.sin(a) * 3.2, sx: 2.9, sy: 0.4, sz: 2.9, n: 10 }); } }); m.torno([[17, -1.4], [18.4, 0], [17, 1.4]], GP.soga, { n: 34 }); });
      for (const l of [-1, 1]) { m.hueso = enManoP(l < 0 ? MANO_I : MANO_D); m.tubo([[31 * l, 37, 22.6], [23.6 * l, 38, 28], [9 * l, 39.6, 38.4]], 1.5, GQ.madera, { n: 8, tramos: 6 }).esfera(2.7, GP.papel, { x: 7.8 * l, y: 39.8, z: 39.2, n: 12 }); } m.hueso = CUERPO;
    });
    polainas(m, GP.indigo2);
    m.hueso = CABEZA; bigote(m, '#e2dce6', 1.0); m.en({ y: 82.6, z: -1, rx: -0.12 }, () => cordon(m, GP.indigo, GP.crema));
  },
  /** La cría del pueblo: chalequito verde, gorro de lana con su pompón y un papalote de papel en forma de pájaro, que lleva en alto. */
  papalote(m) {
    const R = { manga: GP.papel2, puno: GP.crema, largo: 0.66 };
    base(m, { boca: 'diente', orejas: 'lado', pantalon: GP.indigo, bota: GP.laca, suela: GP.crema, cejas: '#d2ab8c', brazos: [{ ...R, codo: [-28, 32, 8], agarra: { p: [-20, 27, 25], eje: [0.95, 0.1, 0.25] } }, { ...R, codo: [31, 42, 5], agarra: { p: [35, 54, 18], eje: [0.05, 0.96, 0.26] } }] }, () => {
      prenda(m, GP.papel2, 16); saco(m, GP.jade, { abre: 0.5, y0: 14, escote: 37, filo: GP.crema }); cintaP(m, 17.4, 4, GP.laca, 3);
      // El carrete del hilo, en la izquierda.
      m.hueso = enManoP(MANO_I); m.en({ x: -20, y: 27, z: 25, ry: -0.24, rz: 0.1 }, () => { m.cil(1.5, 1.5, 30, GQ.madera2, { x: 6, rz: Math.PI / 2, n: 8 }).cil(5.4, 5.4, 9, GP.laca, { x: 12.6, rz: Math.PI / 2, n: 16 }); for (const x of [7.6, 17.6]) m.cil(7.4, 7.4, 1.5, GQ.madera, { x, rz: Math.PI / 2, n: 18 }); m.sin(() => { for (let i = 0; i < 4; i++) m.torno([[5.2, -0.5], [5.9, 0], [5.2, 0.5]], '#e8745a', { x: 9.6 + i * 2, rz: Math.PI / 2, n: 14 }); }); });
      // El papalote: un pájaro de papel sobre su varita, con las alas pintadas y la cola de listones.
      m.hueso = enManoP(MANO_D); m.tubo([[34.6, 44, 15.4], [35, 54, 18], [36, 92, 28]], 1.1, GQ.madera2, { n: 7, tramos: 6 }); m.en({ x: 36.4, y: 98, z: 29.6, rx: 0.2, rz: -0.12 }, () => {
        const ala = (l, k, c, z) => { const s = new T.Shape(); s.moveTo(0, 9 * k); s.quadraticCurveTo(14 * l * k, 17 * k, 33 * l * k, 9 * k); s.quadraticCurveTo(29 * l * k, 1 * k, 23 * l * k, -1 * k); s.quadraticCurveTo(17 * l * k, -5 * k, 11 * l * k, -5 * k); s.quadraticCurveTo(5 * l * k, -8 * k, 0, -8 * k); s.closePath(); m.placa(s, 0.7, c, { z, bisel: 0.15, curva: 8 }); };
        for (const l of [-1, 1]) { ala(l, 1, GP.laca, 0); m.sin(() => { m.en({ x: 3 * l, y: 1 }, () => ala(l, 0.72, GP.papel, 0.7)); m.en({ x: 6 * l, y: 2 }, () => ala(l, 0.42, GP.jade, 1.3)); }); }
        m.esfera(1, GP.papel, { y: 3, z: 1.4, sx: 4.6, sy: 11, sz: 2, n: 14 }).esfera(4.6, GP.papel, { y: 15, z: 1.4, sz: 0.6, n: 14 }).cil(1.8, 0.2, 5, GP.papel2, { y: 21, z: 1.4, n: 8 }); m.sin(() => { for (const l of [-1, 1]) m.esfera(0.9, '#3a2a28', { x: 1.9 * l, y: 16, z: 4, n: 7 }); });
        for (const [x, c, L] of [[-3.4, GP.jade, 20], [0, GP.papel2, 25], [3.4, GP.laca, 21]]) m.pon(sabana(3, 10, (u, v) => [x + (u - 0.5) * 2.6 + 2.6 * Math.sin(v * 5 + x), -7 - L * v, 1 - 4 * v + 1.6 * Math.cos(v * 6 + x)]), c).pon(sabana(3, 10, (u, v) => [x + (0.5 - u) * 2.6 + 2.6 * Math.sin(v * 5 + x), -7 - L * v, 0.6 - 4 * v + 1.6 * Math.cos(v * 6 + x)]), c);
      }); m.hueso = CUERPO;
    });
    m.hueso = CABEZA; m.en({ y: 82.4, z: -1, rx: -0.12 }, () => { m.torno([[27, -2.4], [30.4, -1.2], [30.6, 3.6], [28.8, 4.8]], GP.crema, { sz: 0.93, n: 36 }).torno([[28.8, 3.6], [28.6, 8], [25, 14.6], [17, 19.6], [0, 21.6]], GP.jade, { sz: 0.93, n: 36 }); m.sin(() => { for (let k = 0; k < 8; k++) { const a = k * 0.7854 + 0.39; m.esfera(1, k % 2 ? GP.papel2 : GP.laca, { x: Math.sin(a) * 28.6, y: 9.4, z: Math.cos(a) * 26.6, sx: 2.3, sy: 2.3, sz: 2.3, n: 8 }); } }); m.esfera(7.4, GP.laca, { y: 25, n: 16 }); });
  },
});
