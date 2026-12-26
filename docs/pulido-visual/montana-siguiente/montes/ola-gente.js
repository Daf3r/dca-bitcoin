// ── La gente del puerto helado (boceto 56). Este texto entra en osos.js. Viven solo aquí, cada quien con su oficio del hielo, y se turnan con los vecinos: no se suman.
// Los mismos osos blancos, un solo gorro cada quien, sin nombres ni emblemas. ──
const GH = { noche: '#22384f', noche2: '#182a3d', crema: '#fff1d8', teja: '#c4482f', teja2: '#98331f', mostaza: '#e6ad3c', mostaza2: '#bd8424', mar: '#2b8a8a', mar2: '#1c6467', cuero: '#8a5532', cuero2: '#603820', borra: '#f3e4c4', hule: '#d9543a', hule2: '#b03e28', hielo: '#a9e4e6', soga: '#e3c48c' };
/** La orilla de borra: motas alrededor de un aro, para que no parezca un tubo. `en(a)`: el punto a cada vuelta. */
const borra = (m, n, r, en, c = GH.borra) => m.sin(() => { for (let i = 0; i < n; i++) { const [x, y, z] = en((i / n) * 6.2832); m.esfera(r * (0.9 + 0.2 * ((i * 7) % 3) / 2), c, { x, y, z, n: 8 }); } });
/** El gorro de orejeras: copa de paño, la solapa de borra levantada al frente y las orejeras sueltas, que caen por fuera de los cachetes. */
function gorroDeHielo(m, pano_, forro) {
  m.hueso = CABEZA;
  m.en({ y: 82, z: -1.2, rx: -0.12 }, () => {
    m.torno([[26, -2.4], [29.6, -1.4], [30.2, 4], [29.4, 10], [26.6, 15.4], [20.4, 19.8], [11, 22.2], [0, 22.8]], pano_, { sz: 0.93, n: 36 });
    m.torno([[27, -3.4], [31.4, -2.6], [32.4, 1.4], [31, 5], [29.4, 5.4]], forro, { sz: 0.93, n: 34 });
    const f = new T.Shape(); f.moveTo(-15, 0); f.lineTo(15, 0); f.bezierCurveTo(16, 7, 13, 13, 0, 13.6); f.bezierCurveTo(-13, 13, -16, 7, -15, 0);
    m.en({ y: -0.6, z: 28.6, rx: -0.16 }, () => m.placa(f, 2.6, forro, { bisel: 1.1, curva: 8 }));
  });
  for (const l of [-1, 1]) m.en({ x: 31.6 * l, y: 80, z: -2, rz: 0.2 * l }, () => { m.esfera(1, pano_, { y: -7, sx: 2.6, sy: 14, sz: 10, n: 16 }).esfera(1, forro, { x: -1.4 * l, y: -7.4, sx: 2.4, sy: 12.6, sz: 9, n: 14 }); m.tubo([[0, -19, 0], [1.6 * l, -26, 1], [0.6 * l, -32, 2]], 0.9, GH.cuero2, { n: 6, tramos: 8 }); });
}
/** La gorra de plato, con su banda, su visera de charol y un cordón de latón. */
function gorraDePlato(m, copa, banda) {
  m.hueso = CABEZA;
  m.en({ y: 83.6, z: -0.8, rx: -0.1 }, () => { m.torno([[26, -1.4], [28.4, -0.4], [28.6, 5.8], [27, 6.4]], banda, { sz: 0.92, n: 34 }).torno([[27, 5.4], [31, 8], [35, 11.8], [34.8, 14], [30, 16.4], [16, 18.2], [0, 18.6]], copa, { sz: 0.92, n: 36 }).torno([[28.6, 4.4], [29.7, 5.2], [28.7, 6]], ORO, { sz: 0.92, n: 34 }); visera(m, '#1b2430', 0.4, 28.4, 9.5, 0.92, ORO); });
}
/** La trenza: gajos que se cruzan, con su atadura de latón en la punta. */
const trenza = (m, l, c, n, atadura) => { l.forEach(([x, y, z, r], i) => m.esfera(1, c, { x: x + (i % 2 ? 0.9 : -0.9), y, z, sx: r, sy: r * 0.86, sz: r * 0.8, rz: i % 2 ? 0.5 : -0.5, n: 14 })); const [x, y, z, r] = l.at(-1); m.cil(r * 0.72, r * 0.72, 2.6, atadura, { x, y: y - r * 0.9, z, n: 12 }).esfera(1, c, { x, y: y - r * 1.7, z, sx: r * 0.7, sy: r * 0.95, sz: r * 0.6, n: 12 }); void n; };
/** Una bufanda gorda de dos vueltas, con una punta que cuelga por delante, rayada y con flecos. */
function bufandaDeLana(m, a, b, l = 1) {
  m.torno([[13, 43.6], [20, 43.4], [22.6, 46], [20.8, 48.6], [14, 49]], a, { sz: 0.96, n: 30 }).torno([[12, 47.4], [18.8, 48], [20.4, 50.2], [17.4, 52.6], [11, 53]], b, { sz: 0.95, n: 28 });
  const c = 0.42 * l, w = 0.2; pano(m, c - w, c + w, () => 45, () => 24, 3, a, 7, 7); for (const y of [27.4, 33.4]) pano(m, c - w, c + w, () => y + 2.6, () => y, 3.4, b, 7, 2); for (let i = 0; i < 5; i++) { const g = c - w + ((i + 0.5) / 5) * 2 * w; m.tubo([enRopa(g, 24, 3.1), enRopa(g, 21, 3.6)], 0.75, b, { n: 5, tramos: 2 }); }
}
Object.assign(VESTIR, {
  /** Quien lleva el timón de un barco que ya no navega: chaquetón cruzado, gorra de plato y la barba en dos trenzas. No quiso bajarse. */
  timonel(m) {
    const B = { manga: GH.noche, puno: ORO };
    base(m, { orejas: 'lado', bigote: true, cejas: '#b8652c', pantalon: GH.noche2, bota: GH.cuero2, brazos: [B, B] }, () => {
      prenda(m, GH.noche, 12.4, { borde: GH.noche2 });
      // El cruce del chaquetón, con sus dos filas de botones, y el cuello subido.
      m.sin(() => m.tubo([enRopa(-0.16, 13.6, 0.5), enRopa(-0.2, 28, 0.5), enRopa(-0.34, 41, 0.5), enRopa(-0.7, 48, 0.3)], 0.7, GH.noche2, { n: 5, tramos: 14 }));
      for (const y of [18, 25, 32]) for (const a of [-0.34, 0.3]) { const p = enRopa(a, y, 0.8); m.esfera(1.7, ORO, { x: p[0], y: p[1], z: p[2], sz: 0.5, n: 10 }); }
      m.torno([[13, 45], [21, 44.6], [23.4, 48.4], [22, 51.4], [17, 51.6]], GH.noche, { sz: 0.96, n: 30 });
    });
    m.hueso = CABEZA;
    for (const [x, y, z, a, b, c] of [[0, 47, 18, 12, 9, 8], [-13, 52, 15, 10, 10, 8.6], [13, 52, 15, 10, 10, 8.6], [-22, 59, 8.4, 7.4, 11, 8.6], [22, 59, 8.4, 7.4, 11, 8.6]]) m.esfera(1, '#c9733a', { x, y, z, sx: a, sy: b, sz: c, n: 14 });
    for (const l of [-1, 1]) trenza(m, [[7 * l, 42, 23, 5.4], [7.6 * l, 37, 24.4, 4.8], [8 * l, 32.4, 25, 4.3], [8.2 * l, 28.4, 25.2, 3.8]], l > 0 ? '#d58348' : '#cf7a40', 4, ORO);
    bigote(m, '#e09a5c', 1.05);
    gorraDePlato(m, GH.crema, GH.noche);
  },
  /** Quien vive trepada en las vergas: camiseta de rayas, pantalón remangado, pañoleta de nudo atrás y un cabo cruzado al pecho. */
  gaviera(m) {
    const B = { rayas: [GH.crema, GH.teja], vueltas: 4, manga: GH.crema };
    base(m, { orejas: 'lado', pestanas: true, boca: 'abierta', cejas: '#d2ab8c', pantalon: GH.mar2, bota: GH.cuero, brazos: [B, B] }, () => {
      rayada(m, [GH.crema, GH.teja], 4.4);
      m.torno([[17, 13.4], [24.2, 13.6], [24.6, 17.6], [18, 18]], GH.cuero, { sz: 0.98, n: 30 }).bloque(5.4, 4.6, 2, ORO, { y: 15.6, z: 24.4, r: 1 });
      // El cabo, de un hombro a la cadera, en tres vueltas.
      for (let k = 0; k < 3; k++) m.tubo(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.2832, y = 34.4 + 9.6 * Math.cos(a - 1.9) + (k - 1) * 0.6; return enRopa(a, y, 1.3 + k * 0.6); }), 1.35, k % 2 ? GH.soga : '#cfa968', { n: 6, tramos: 48 });
    });
    m.hueso = CABEZA;
    m.en({ y: 82.4, z: -0.8, rx: -0.16 }, () => m.torno([[27, -1.4], [28.8, 0], [28.6, 6], [26.4, 12.4], [21.4, 17.6], [12, 21.2], [0, 22.2]], GH.mar, { sz: 0.93, n: 34 }).torno([[28.4, -1.2], [29.7, 0], [29.5, 3.2], [28.4, 4]], GH.crema, { sz: 0.93, n: 34 }));
    m.en({ y: 78, z: -28 }, () => { m.esfera(3.4, GH.mar, { n: 12 }); for (const l of [-1, 1]) m.esfera(1, GH.mar, { x: 6 * l, y: -6, z: -2, sx: 3.6, sy: 9.4, sz: 1.8, rz: 0.5 * l, n: 12 }); });
  },
  /** Quien pesca por el hoyo: chaquetón de hule con capuchón echado atrás, botas altas, gorro de orejeras y una caña corta, de las de hielo. */
  hoyero(m) {
    const B = { manga: GH.hule, puno: GH.borra };
    base(m, { orejas: 'ala', cejas: '#a9a2b4', bigote: true, pantalon: GH.noche, bota: GH.mar2, suela: '#12484b', brazos: [{ ...B, codo: [-28, 32, 6], mano: [-13, 27, 27], dedos: [0.7, 0.1, 0.7], palma: [0, 1, 0.1], cierra: 0.35 }, { ...B, codo: [28, 33, 8], agarra: { p: [21, 32, 26], eje: [-0.22, 0.42, 0.88] } }] }, () => {
      prenda(m, GH.hule, 11.6); borra(m, 26, 2.9, (a) => enRopa(a, 12.4, 0.6));
      m.sin(() => m.tubo([enRopa(0, 14, 0.4), enRopa(0, 30, 0.4), enRopa(0, 46, 0.3)], 0.9, GH.hule2, { n: 5, tramos: 10 })); for (const y of [20, 28, 36]) { const p = enRopa(0, y, 1); m.bloque(8, 2.6, 2.2, GH.cuero2, { y, z: p[2], r: 1 }).esfera(1.5, ORO, { x: -4.4, y, z: p[2] + 0.6, n: 9 }); }
      borra(m, 20, 3.6, (a) => [Math.sin(a) * 19.6, 47 + 2.4 * Math.cos(a) * -1, Math.cos(a) * 18.4]);
      // La caña de hielo: corta, con carrete, y el sedal que cae a plomo hasta el hoyo.
      m.hueso = MANO_D; m.tubo([[23.4, 27.4, 16.4], [21, 32, 26], [17.8, 39.6, 44], [15.4, 43.4, 62]], (t) => 1.7 - 1.15 * t, GH.cuero, { n: 7, tramos: 14 }).cil(3.4, 3.4, 3.4, ORO, { x: 24.6, y: 33.4, z: 30.5, rz: Math.PI / 2, n: 14 }); m.sin(() => m.tubo([[15.4, 43.4, 62], [15.4, 20, 62.3], [15.4, -1, 62.4]], 0.32, '#fff8ea', { n: 4, tramos: 3 }).esfera(1.9, GH.teja, { x: 15.4, y: 4, z: 62.4, n: 10 })); m.hueso = CUERPO;
    });
    gorroDeHielo(m, GH.mostaza, GH.borra);
  },
  /** Quien reparte en trineo: abrigo corto de paño, bufanda larga, gorro con dos trenzas de lana y el morral de las entregas. */
  trineera(m) {
    base(m, { orejas: 'lado', pestanas: true, cejas: '#d2ab8c', pantalon: '#6b5f86', bota: GH.teja2, brazos: [{ manga: GH.mar, puno: GH.crema }, { manga: GH.mar, puno: GH.crema }] }, () => {
      prenda(m, GH.mar, 14, { borde: GH.crema }); for (const y of [20, 27, 34]) boton(m, 0, y, 1.8, GH.mostaza, 0.4);
      m.tubo(Array.from({ length: 25 }, (_, i) => { const a = (i / 24) * 6.2832; return enRopa(a, 31 + 13 * Math.cos(a + 1.9), 1.6); }), 1.5, GH.cuero, { n: 6, tramos: 44 });
      m.en({ x: -25, y: 19.6, z: 3, ry: -0.3 }, () => m.bloque(7, 14, 17, GH.mostaza, { r: 2.4 }).bloque(7.6, 7, 17.6, GH.mostaza2, { y: 4, r: 2.4 }).bloque(1.4, 3.4, 3.4, ORO, { x: -4, y: 0.6, r: 0.6 }));
      bufandaDeLana(m, GH.teja, GH.crema, 1);
    });
    m.hueso = CABEZA;
    m.en({ y: 82.2, z: -1, rx: -0.13 }, () => m.torno([[26, -2], [29.4, -1], [30, 3], [29, 9], [25.4, 15.6], [18.6, 21], [9, 24.6], [0, 25.6]], GH.crema, { sz: 0.93, n: 36 }).torno([[29.8, 5], [30.4, 6], [29.4, 9.4], [28.4, 10]], GH.teja, { sz: 0.93, n: 34 }).torno([[28.6, -2.8], [31.2, -1.8], [31.4, 2.2], [29.6, 3.2]], GH.teja, { sz: 0.93, n: 34 }).esfera(5, GH.mostaza, { y: 28, n: 12 }));
    for (const l of [-1, 1]) trenza(m, [[31 * l, 72, 6, 4.8], [32 * l, 66, 7.6, 4.6], [32 * l, 60, 9, 4.3], [31.4 * l, 54.4, 10.4, 4]], GH.mostaza, 4, GH.teja);
  },
});
