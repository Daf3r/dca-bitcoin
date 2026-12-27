// ── Los vecinos de oficio, vestidos del puerto helado (boceto 56). Este texto entra en osos.js, detrás de ola-gente-2.js. Hacen lo de siempre (hornear, repartir cartas, tocar, enseñar) con ropa y cosas de aquí; las manos no cambian de sitio, para que sus gestos sigan valiendo. Los tres hermanos no se tocan. ──
const GV = { abeto: '#2f6b52', abeto2: '#1f4a39', tinta: '#23506b', tinta2: '#183a50', hule: '#2a2f3a', hule2: '#3b4553', coral: '#e2725b', coral2: '#b54f3c', pan: '#c97b35', pan2: '#f0b566' };
/** El cuello alto de un suéter, vuelto. */
const cuelloAlto = (m, c) => m.torno([[13, 45], [20.6, 44.8], [23, 47.4], [22, 50.6], [16, 51.4]], c, { sz: 0.96, n: 30 });
/** Los ochos de un suéter grueso: dos cordones que se cruzan. */
const ochos = (m, a, c, y0 = 18, y1 = 44) => m.sin(() => { for (const s of [-1, 1]) m.tubo(Array.from({ length: 25 }, (_, i) => enRopa(a + s * 0.075 * Math.sin(i * 0.9), mezcla(y0, y1, i / 24), 0.3)), 1.05, c, { n: 6, tramos: 48 }); });
/** Lo que vista `f`, con unos tonos en vez de otros. Se suma a la ropa que ya traiga puesta (574). */
const conTonos = (m, M, f) => { const antes = m.tinte, de = (c) => (antes ? antes(M[c] ?? c) : M[c] ?? c); m.tinte = (c) => (typeof c === 'string' ? de(c) : Array.isArray(c) ? c.map(de) : typeof c === 'function' ? (...q) => de(c(...q)) : c); f(m); m.tinte = antes; };
const ABUELA_DE_ANTES = VESTIR.abuela;
Object.assign(TELA, { panadera: [GH.mostaza, GH.mostaza2], abuela: [GH.mar, GH.mar2], maestra: [GV.tinta], osezna: [GV.coral, GV.coral2], osezno: [GH.mostaza, GH.mostaza2], cartero: [GV.abeto, GV.abeto2, '#3f8468'], musico: [GI.vino], globero: [GH.mar, GH.mar2], pescador: [GH.mar, GH.mar2] });
Object.assign(VESTIR, {
  /** Quien hornea: suéter mostaza, delantal de lona, gorra de lona inflada con su banda, y un canasto de soga con panes redondos. */
  panadera(m) {
    base(m, { orejas: 'lado', cejas: false, pestanas: true, boca: 'abierta', pantalon: GH.noche, bota: GH.cuero2, brazos: [-1, 1].map((l) => ({ manga: GH.mostaza, largo: 0.45, codo: [28 * l, 32, 8], mano: [24.5 * l, 21.5, 16], dedos: [-0.35 * l, -0.1, 0.93], palma: [-0.9 * l, 0.45, 0], cierra: 0.42 })) }, () => {
      prenda(m, GH.mostaza, 15); cuelloAlto(m, GH.mostaza2);
      pano(m, -1.25, 1.25, (a) => mezcla(44, 29.6, paso(0.5, 0.74, Math.abs(a))), (a) => 11.4 + 5 * tope((Math.abs(a) - 0.8) / 0.5) ** 2, 1.4, GH.crema, 40, 9);
      cinta_(m, 29, 3, GH.teja, 1.6); for (const l of [-1, 1]) correa(m, [[0.5 * l, 43], [0.66 * l, 47.6], [1.4 * l, 50.8], [2.4 * l, 50.6]], 1.4, GH.teja, 0.8);
      m.hueso = SUELTO; // el canasto se mueve con las dos manos
      m.torno([[12, 23], [18, 24], [20.4, 32]], (_x, y) => (Math.floor(y / 2.3) % 2 ? GH.soga : '#c39d62'), { y: -8, z: 23, sz: 0.62, n: 40 });
      for (let i = 0; i < 4; i++) m.torno([[17 + i * 1.1, 16.4 + i * 2.2], [19.4 + i * 1.1, 17.4 + i * 2.2], [17 + i * 1.1, 18.6 + i * 2.2]], i % 2 ? '#c39d62' : GH.soga, { z: 23, sz: 0.62, n: 36 });
      for (const [x, y, z, k] of [[-11.4, 28.4, 21.6, 7.6], [11, 28.2, 21.4, 7.6], [0, 29.4, 19.4, 8], [-5.4, 30.6, 26, 7.2], [6.2, 30.4, 26, 7.2]]) { m.esfera(1, [GV.pan, GV.pan2], { x, y, z, sx: k, sy: k * 0.66, sz: k * 0.86, n: 16 }); m.sin(() => { for (const g of [0.7, -0.7]) m.tubo([-1, 0, 1].map((u) => [x + Math.cos(g) * u * k * 0.6, y + k * 0.68 - Math.abs(u) * k * 0.2, z + Math.sin(g) * u * k * 0.5]), 0.6, '#fff3da', { n: 5, tramos: 6 }); }); }
      m.hueso = CUERPO;
    });
    m.hueso = CABEZA;
    m.en({ y: 82.4, z: -1, rx: -0.1 }, () => m.torno([[26, -1.4], [28.8, 0], [29, 6.4], [27.6, 7.6]], GH.teja, { sz: 0.93, n: 38 }).torno([[27.8, 6.6], [32, 9.4], [34.4, 14], [33.6, 19], [29, 23], [19, 25.6], [8, 26.6], [0, 26.8]], '#fffaf0', { sz: 0.94, n: 44 }).sin(() => { for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832; m.tubo([[Math.sin(a) * 28.6, 7.4, Math.cos(a) * 26.8], [Math.sin(a) * 34.4, 14.4, Math.cos(a) * 32.4], [Math.sin(a) * 27, 23.8, Math.cos(a) * 25.4]], 0.5, '#dccfb8', { n: 5, tramos: 8 }); } }));
  },
  /** La mayor del puerto: el mismo pelo y los mismos ojos; vestido verde mar, falda vino y un mantón mostaza con flecos, prendido con un broche de latón. */
  abuela(m) {
    conTonos(m, { '#8f2f4b': GH.mar2, '#b04263': GH.mar, '#2d3163': GI.vino, '#e06a86': GH.crema, '#c74f6e': GH.mar, '#9e3655': GH.mostaza2, '#5a2a35': GH.cuero2 }, ABUELA_DE_ANTES);
    m.hueso = CUERPO;
    // El mantón: tapa los hombros, más largo por la espalda, con su orilla y sus flecos.
    const baja = (a) => 38.6 - 7.6 * (0.5 - 0.5 * Math.cos(a)) ** 1.6 - 3.4 * Math.exp(-((Math.min(a, 6.2832 - a) / 0.5) ** 2)), en = (a, v) => { const y = mezcla(51.6, baja(a), v), r = mezcla(12.4, 27, v ** 0.62) + 1.6 * Math.exp(-((Math.abs(Math.sin(a)) - 1) ** 2) / 0.08) * v; return [Math.sin(a) * r, y, Math.cos(a) * r * 0.9]; };
    m.pon(sabana(56, 10, (u, v) => en(u * 6.2832, v)), GH.mostaza).pon(sabana(56, 6, (u, v) => { const [x, y, z] = en((1 - u) * 6.2832, v); return [x * 0.985, y - 0.2, z * 0.985]; }), GH.mostaza2);
    m.tubo(Array.from({ length: 57 }, (_, i) => en((i / 56) * 6.2832, 1)), 0.95, GH.crema, { n: 6, tramos: 90 }).tubo(Array.from({ length: 57 }, (_, i) => { const [x, y, z] = en((i / 56) * 6.2832, 0.78); return [x * 1.012, y, z * 1.012]; }), 0.6, GH.teja, { n: 5, tramos: 90 });
    m.sin(() => { for (let i = 0; i < 44; i++) { const [x, y, z] = en((i / 44) * 6.2832, 1); m.tubo([[x, y, z], [x * 1.02, y - 3.4, z * 1.02]], 0.62, GH.crema, { n: 5, tramos: 2 }); } });
    m.esfera(1, ORO, { x: 0, y: 44, z: en(0, 0.5)[2] + 0.8, sx: 3.2, sy: 3.2, sz: 1.6, n: 16 });
  },
  /** Quien vende globos: aquí son peces. Bombín de hule, saco verde mar y chaleco crema. */
  globero(m) {
    base(m, { orejas: 'ala', bigote: true, pantalon: GH.cuero2, bota: GV.hule, brazos: [{ manga: GH.mar, puno: GH.crema }, { manga: GH.mar, puno: GH.crema, codo: [28, 38, 5], agarra: { p: [33, 52, 14], eje: [0.15, 1, 0.05] }, dedos: [0.2, 0.5, 1] }] }, () => {
      prenda(m, GH.crema, 15); saco(m, GH.mar, { abre: 0.42, y0: 11.4, escote: 34, filo: GH.mar2 });
      for (const y of [19, 26, 33]) boton(m, 0, y, 1.6, ORO, 0.3);
      for (const l of [-1, 1]) m.esfera(1, GH.teja, { x: 4.4 * l, y: 47.4, z: 16.8, sx: 4.8, sy: 3.2, sz: 2, rz: 0.2 * l, n: 12 }); m.esfera(1.8, GH.teja2, { y: 47.4, z: 18, n: 10 });
    });
    bigote(m, '#7a4526', 1); m.hueso = CABEZA;
    m.en({ y: 85, z: -1, rx: -0.09 }, () => { ala(m, GV.hule, { r0: 14, r1: 35, sz: 0.94, grueso: 2.6, alza: (_a, v) => 4.4 * v ** 3 }); m.torno([[24.6, 0], [25.6, 2], [25.8, 9], [23.6, 15.4], [18, 20.4], [10, 22.8], [0, 23.4]], GV.hule2, { sz: 0.94, n: 38 }).torno([[25.6, 1.4], [26.7, 2], [26.7, 7], [25.8, 7.6]], GH.teja, { sz: 0.94, n: 38 }); });
    m.hueso = SUELTO;
    const PEZ = [[24, 126, 0, '#2f8fd0', 1, 1], [55, 131, -4, GH.mostaza, 1.02, -1], [40, 107, 15, '#f58aa2', 1, 1], [70, 108, 4, GH.mar, 0.96, -1], [57, 87, 17, GH.teja, 0.9, 1]];
    for (const [x, y, z, c, k, l] of PEZ) {
      m.en({ x, y, z, s: k, ry: -0.35 * l, rz: 0.16 * l }, () => {
        m.torno([[0, -15], [4.4, -13.6], [8.6, -9.4], [11, -3.4], [11, 2.6], [8.4, 9], [4.6, 14], [2.4, 17], [0, 17.4]], c, { rz: (Math.PI / 2) * l, sz: 0.72, n: 26 });
        for (const s of [-1, 1]) m.esfera(1, c, { x: -20.4 * l, y: 5 * s, sx: 6.6, sy: 3.6, sz: 1.8, rz: 0.75 * s * l, n: 12 });
        m.esfera(1, c, { x: 0, y: 11, sx: 6.4, sy: 3.4, sz: 1.4, rz: 0.24 * l, n: 12 });
        m.sin(() => { for (const s of [-1, 1]) { m.esfera(1, '#ffffff', { x: 7.6 * l, y: 2.6, z: 5.6 * s, sx: 2.9, sy: 2.9, sz: 1.2, n: 12 }).esfera(1, '#22304a', { x: 8.4 * l, y: 2.6, z: 6.5 * s, sx: 1.5, sy: 1.6, sz: 0.7, n: 10 }); for (const [a, b] of [[0, 3.6], [0, -3.4], [-5.4, 0.2]]) m.esfera(1, '#ffffff', { x: a * l, y: b, z: 7.2 * s * (a ? 0.93 : 0.95), sx: 1.5, sy: 1.5, sz: 0.4, n: 8 }); } });
      });
      m.sin(() => m.tubo([[33, 52, 14], [mezcla(33, x, 0.45), mezcla(52, y - 12, 0.55), mezcla(14, z, 0.5)], [x, y - 9.4 * k, z]], 0.42, '#5a3320', { n: 5, tramos: 10 }));
    }
  },
  /** Quien enseña: vestido azul de tinta con botones de latón, cuello de encaje, una ramita de brezo en el pelo y el cuaderno de bitácora. */
  maestra(m) {
    base(m, { cola: false, pestanas: true, bota: GH.cuero2, copete: true, brazos: [-1, 1].map((l) => ({ manga: GV.tinta, puno: GH.crema, codo: [27 * l, 31, 7], mano: [15.5 * l, 22.5, 19.5], dedos: [-0.42 * l, 0.88, 0.2], palma: [0, 0.1, 1], cierra: 0.2 })) }, () => {
      prenda(m, GV.tinta, 26); falda(m, GV.tinta, { r: 30, capas: [[8.4, 2.4, GH.mostaza], [12, 1.4, GH.crema], [29.5, 2.4, GH.teja]] });
      m.torno([[13, 43.4], [22.4, 42.6], [23.4, 44.2], [20, 48], [12, 52]], GH.crema, { sz: 0.95, n: 30 }); borra(m, 22, 1.7, (a) => [Math.sin(a) * 23, 43, Math.cos(a) * 21.6], '#fffaf0');
      m.sin(() => [32.6, 38.6].forEach((y) => boton(m, 0, y, 1.6, ORO, 0.4)));
      m.hueso = SUELTO; // lo guarda cuando toca otra cosa
      m.en({ x: 0, y: 33, z: 26.5, rx: -0.35 }, () => { for (const l of [-1, 1]) { m.bloque(12.4, 16, 1.4, GH.teja2, { x: 6 * l, rz: 0.03 * l, ry: -0.3 * l, r: 0.5 }).bloque(10.8, 14, 1.5, '#fff8e6', { x: 5.6 * l, z: 1, ry: -0.3 * l, r: 0.5 }); for (const s of [-1, 1]) m.esfera(1, ORO, { x: 11.6 * l, y: 7.4 * s, z: 1.2, sx: 1.6, sy: 1.6, sz: 1, n: 8 }); } });
    });
    lentes(m, '#b98a35', 7); m.hueso = CABEZA;
    m.en({ x: -19, y: 91, z: 14, rz: 0.5, ry: -0.5, rx: -0.3 }, () => { for (const [g, h] of [[-0.42, 15], [0, 19], [0.4, 14]]) m.en({ rz: g }, () => { m.tubo([[0, -3, 0], [0, h, 0]], 0.7, GV.abeto, { n: 5, tramos: 3 }); m.sin(() => { for (let i = 0; i < 7; i++) m.esfera(2.1 - i * 0.12, i % 2 ? '#b06fc4' : '#cf97dd', { x: i % 2 ? 1.5 : -1.5, y: 4 + (i / 7) * (h - 3), z: 0.8, n: 8 }); }); }); });
  },
  /** Quien toca: suéter crema de ochos, saco corto vino, pañuelo mostaza y sombrero de hule; la bandurria es redonda. */
  musico(m) {
    base(m, { orejas: 'ala', bigote: true, ojos: 'felices', pantalon: GH.noche, bota: GV.hule, brazos: [{ manga: GI.vino, puno: ORO, codo: [-29, 32, 12], mano: [-11, 31, 31.5], dedos: [0.86, -0.5, -0.06], palma: [0, -0.1, -1], cierra: 0.4 }, { manga: GI.vino, puno: ORO, codo: [29, 32, 6], agarra: { p: [28.5, 37, 25.4], eje: [0.932, 0.362, 0.02] }, dedos: [0, 0, 1], palma: [-0.3, 1, 0] }] }, () => {
      prenda(m, GH.crema, 15); saco(m, GI.vino, { abre: 0.34, y0: 20, escote: 28, filo: ORO }); bufanda(m, GH.mostaza);
      m.en({ x: -4, y: 24.5, z: 24, rz: -1.2, rx: -0.12 }, () => {
        const f = new T.Shape(); f.absarc(0, -1.5, 16, 0, Math.PI * 2);
        m.placa(f, 4.5, '#d9822f', { z: -2.5, bisel: 0.9, curva: 26 }); m.sin(() => m.torno([[13.6, -0.6], [14.6, 0.4], [13.6, 1]], GH.crema, { y: -1.5, z: 3, rx: Math.PI / 2, n: 34 }).cil(4, 4, 0.6, '#3a1c14', { y: 3, z: 3.1, rx: Math.PI / 2, n: 18 }).bloque(10, 1.8, 1, '#6b3a20', { y: -9, z: 3.2, r: 0.3 }));
        m.bloque(4, 34, 2.4, '#6b3a20', { y: 31, z: 1.8, r: 0.6 }).bloque(8.6, 10, 2.2, GH.mar2, { y: 51, z: 1.4, r: 2.4 });
        m.sin(() => [-1, 0, 1].forEach((x) => m.cil(0.28, 0.28, 56, '#fff1cf', { x: x * 1.1, y: 19, z: 3.6, n: 4 }))); for (const l of [-1, 1]) for (const y of [48.5, 53]) m.esfera(1.4, ORO, { x: 5.2 * l, y, z: 1.4, n: 8 });
      });
    });
    bigote(m, '#4a2618', 1.1);
    sombrero(m, { ala: GV.hule, copa: GV.hule2, cinta: GH.teja, r1: 42, alto: 17, punta: 0.98, alza: (a, v) => v * v * (1 + 2.4 * Math.sin(a) ** 2) });
    m.hueso = CABEZA; m.sin(() => { for (const s of [-0.12, 0.16]) m.tubo([[25 * Math.sin(2.4), 90, 25 * Math.cos(2.4)], [30 * Math.sin(2.4 + s), 85, 30 * Math.cos(2.4 + s)], [31 * Math.sin(2.4 + s), 76, 33 * Math.cos(2.4 + s)]], 1.3, GH.teja, { n: 6, tramos: 8 }); });
  },
  /** Quien pesca en la laguna: su barba de siempre, gorro de lana vino, suéter crema y overol de hule verde mar. */
  pescador(m) {
    const R = { manga: '#f4f1e6', puno: GH.crema };
    base(m, { orejas: 'lado', cejas: '#a9a2b4', pantalon: GH.mar, bota: GH.mostaza2, suela: GH.cuero2, canaMas: 7, bigote: true, brazos: [{ ...R, codo: [-27, 33, 4], mano: [-20.5, 25, 13.5], dedos: [0.75, -0.55, 0.36], palma: [0.4, 0, -0.9], cierra: 0.3 }, { ...R, codo: [27, 34, 6], agarra: { p: [23.8, 28.8, 20.6], eje: [4, 11, 10] }, dedos: [-0.35, -0.5, 0.6] }] }, () => {
      prenda(m, '#f4f1e6', 22); peto(m, GH.mar, { alto: 41, hebilla: ORO }); m.sin(() => tela(m, reparte(-8, 8, 6), () => 27, (x) => 17.5 + 0.03 * x * x, enTorso(), 1.2, GH.mar2));
    });
    m.hueso = CABEZA;
    for (const [x, y, z, a, b, c] of [[0, 45, 18, 14, 13, 9], [-13, 51, 15, 11, 12, 9], [13, 51, 15, 11, 12, 9], [-21, 58, 9, 8, 12, 9], [21, 58, 9, 8, 12, 9]]) m.esfera(1, '#c9c2d0', { x, y, z, sx: a, sy: b, sz: c, n: 16 });
    bigote(m, '#e2dce6', 0.9); m.hueso = CABEZA;
    m.en({ y: 83, z: -1, rx: -0.12 }, () => { m.torno([[27, 4], [28.4, 6], [27.6, 13], [23.4, 19.6], [15, 24.4], [6, 26.4], [0, 26.8]], GI.vino, { sz: 0.93, n: 40 }).torno([[26.6, -2.4], [30, -1.4], [31, 2.4], [30, 6.4], [27, 7.4]], GI.vino2, { sz: 0.93, n: 40 }); m.sin(() => { for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.2832; m.tubo([[Math.sin(a) * 30.2, -1, Math.cos(a) * 28.2], [Math.sin(a) * 31.2, 2.4, Math.cos(a) * 29], [Math.sin(a) * 30.2, 6, Math.cos(a) * 28.2]], 0.7, GI.vino, { n: 5, tramos: 5 }); } }); });
  },
  /** Quien reparte las cartas del puerto: abrigo de paño verde con botones de latón, bufanda crema, gorra y valija de cuero. */
  cartero(m) {
    base(m, { orejas: 'lado', cejas: false, pantalon: GH.noche, bota: GH.cuero2, brazos: [{ manga: GV.abeto, puno: ORO }, { manga: GV.abeto, puno: ORO, codo: [28, 32, 8], mano: [25, 28, 21], dedos: [-0.3, 0.94, 0.1], palma: [-0.15, 0, 1], cierra: 0.12 }] }, () => {
      prenda(m, GV.abeto, 10.6, { borde: GV.abeto2 }); m.sin(() => [17, 25, 33].forEach((y) => { for (const l of [-1, 1]) boton(m, 5.4 * l, y, 1.6, ORO, 0.4); }));
      correa(m, [[-1.1, 50.2], [-0.65, 47.4], [0, 38], [0.45, 30], [0.95, 23], [1.5, 20.5], [2.1, 24], [2.9, 33.5], [3.6, 43], [4.4, 49.6], [5.18, 50.2]], 1.8, GH.cuero2, 0.8);
      m.bloque(8, 18, 20, GH.cuero, { x: 29, y: 15, z: 1, r: 2 }).bloque(8.8, 9, 21, GH.mostaza, { x: 29.1, y: 20.5, z: 1, r: 2 }).esfera(1, ORO, { x: 33.8, y: 16.6, z: 1, sx: 1, sy: 1.8, sz: 1.8, n: 10 });
      bufanda(m, GH.crema);
    });
    gorra(m, { copa: '#3f8468', banda: GV.abeto2, vis: GV.hule, filo: ORO, alto: 24 });
    m.en({ y: 95.5, z: 25.6, rx: -0.3 }, () => m.bloque(11, 7.6, 1.4, '#ffe9b0', { r: 0.6 }).sin(() => m.tubo([[-4.6, 2.9, 1], [0, -0.6, 1], [4.6, 2.9, 1]], 0.5, '#b5742a', { n: 5, tramos: 8 })));
    m.hueso = SUELTO;
    m.en({ x: 22.5, y: 37.4, z: 27.4, rx: -0.2, ry: -0.2, rz: -0.12 }, () => m.bloque(17, 11.5, 1, '#fffaf0', { r: 0.4 }).sin(() => m.tubo([[-7.6, 5, 0.6], [0, -1.4, 0.6], [7.6, 5, 0.6]], 0.45, '#c9ab8a', { n: 5, tramos: 8 }).esfera(1, ROJO, { y: -1.4, z: 0.8, sx: 1.9, sy: 1.9, sz: 0.5, n: 10 })));
  },
  /** La niña: abrigo coral con orillas de borra y lazo mostaza. */
  osezna(m) {
    base(m, { cola: false, pestanas: true, bota: GH.cuero, cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ manga: GV.coral, puno: GH.borra, codo: [26 * l, 33, 2], mano: [27.6 * l, 22, 7], dedos: [0.3 * l, -0.9, 0.3], palma: [-0.35 * l, -0.2, -0.9], cierra: 0.42 })) }, () => {
      prenda(m, GV.coral, 26); falda(m, GV.coral, { r: 28, capas: [[13, 1.4, GV.coral2]] });
      borra(m, 34, 2.7, (a) => [Math.sin(a) * 28.4, 8, Math.cos(a) * 28.4 * 0.94], '#fffaf0'); borra(m, 20, 2.9, (a) => [Math.sin(a) * 19.4, 47.4, Math.cos(a) * 18], '#fffaf0');
      m.sin(() => [22, 29.6, 37.2].forEach((y) => m.esfera(1, ORO, { x: 0, y, z: (y < 26 ? 0.93 * (30 - (y - 7) * 0.42) : enTorso(0.6)(0, y) + 0.6), sx: 1.9, sy: 1.9, sz: 1, n: 10 })));
    });
    m.hueso = CABEZA;
    m.en({ x: -13, y: 97, z: 8, rz: 0.32, rx: -0.2, s: 1.15 }, () => {
      for (const l of [-1, 1]) m.esfera(1, GH.mostaza, { x: 8 * l, y: 1, sx: 8, sy: 6, sz: 3.6, rz: 0.35 * l, n: 14 }).esfera(1, GH.mostaza2, { x: 4 * l, y: -6, sx: 2.4, sy: 5, sz: 1.8, rz: 0.4 * l, n: 10 });
      m.esfera(3.4, GH.teja, { z: 2.4, n: 12 });
    });
  },
  /** El niño: suéter de rayas azules, overol mostaza y su rehilete. */
  osezno(m) {
    const R = { rayas: ['#fff6e6', GI.petroleo], vueltas: 3, manga: '#fff6e6', largo: 0.62 };
    base(m, { boca: 'diente', copete: true, pantalon: GH.mostaza, bota: GH.mar2, suela: '#fff1d8', cejas: '#d2ab8c', brazos: [R, { ...R, codo: [28, 35, 7], agarra: { p: [31, 43, 19], eje: [0, 1, 0] } }] }, () => {
      rayada(m, ['#fff6e6', GI.petroleo], 4); peto(m, GH.mostaza); m.sin(() => tela(m, reparte(-6, 6, 6), () => 36, (x) => 29.5 + 0.03 * x * x, enTorso(), 1.5, GH.mostaza2));
    });
    m.hueso = SUELTO;
    for (let i = 0; i < 8; i++) m.en({ x: 31, y: 74, z: 21, rz: (i * Math.PI) / 4 }, () => m.pon(new T.ConeGeometry(3.6, 13, 4, 1), [GH.teja, GH.mostaza, GH.mar, '#f7f1e3'][i % 4], { y: 7.4, sz: 0.36 }));
    m.esfera(2.2, ORO, { x: 31, y: 74, z: 22.4, n: 10 });
  },
});
