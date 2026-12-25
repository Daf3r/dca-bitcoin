// ── La ropa del puerto del cielo. Este texto entra en osos.js: los mismos osos blancos, los mismos gestos y un solo gorro cada quien. Sin capas ni emblemas. ──
const KC = '#e2735a', KCO = '#b9503c', KT = '#3fa9a5', KTO = '#2a7f80', KS = '#f7c65b', KSO = '#d99a2e', KL = '#fff1da', KU = '#a8673c', KUO = '#7a4528', KZ = '#31618a', KZO = '#234a6c';
/** Las antiparras subidas a la frente: dos cristales con su aro y la correa por detrás. Van dentro del sitio de un gorro. */
function antiparras(m, correa_, aro, { y = 8.4, z = 26.6, r = 29.4 } = {}) {
  m.torno([[r, y - 4], [r + 1.5, y - 3.4], [r + 1.1, y - 0.6], [r - 0.8, y]], correa_, { sz: 0.93, n: 40 });
  for (const s of [-1, 1]) m.en({ x: s * 9.2, y, z, rx: -0.3, ry: s * 0.34 }, () => m.cil(7.2, 6.8, 3.2, KUO, { rx: Math.PI / 2, n: 24 }).pon(new T.TorusGeometry(6.4, 1.4, 9, 28), aro, { z: 1.6 }).pon(new T.SphereGeometry(5.9, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#9fdfe4', { rx: Math.PI / 2, z: 1.2, sy: 0.34 }).sin(() => m.esfera(1, '#ffffff', { x: -2.1, y: 2.1, z: 2.9, sx: 1.4, sy: 1, sz: 0.4, n: 9 })));
  m.bloque(3.6, 2.1, 2, KUO, { y: y + 0.2, z: z + 2, r: 0.8 });
}
/** El gorro de aviador: tela ceñida, orejeras que cuelgan a los lados de la cara y borra en la orilla. */
function gorroDeAire(m, tela_, borra, aro = KS, correa_ = KUO) {
  m.hueso = CABEZA;
  // Las orejeras, primero: bajan por fuera de los mofletes, un poco abiertas, con su cinta suelta.
  for (const l of [-1, 1]) m.en({ x: 31.4 * l, y: 80, z: -3, rz: 0.13 * l, ry: 0.08 * l }, () => {
    const f = new T.Shape(); f.moveTo(-10.5, 3); f.lineTo(10.5, 3); f.bezierCurveTo(10.8, -9, 8.6, -20, 0, -22.5); f.bezierCurveTo(-8.6, -20, -10.8, -9, -10.5, 3);
    m.en({ ry: Math.PI / 2 }, () => m.placa(f, 2.4, tela_, { z: -1.2, bisel: 0.8, curva: 9 }).tubo([[-10.6, 0, 0], [-9.8, -10, 0], [-6.6, -18.6, 0], [0, -22.8, 0], [6.6, -18.6, 0], [9.8, -10, 0], [10.6, 0, 0]], 1.9, borra, { n: 7, tramos: 24 }));
    m.tubo([[0.4 * l, -23, 0], [1.6 * l, -29, 1.6], [0.6 * l, -34.5, 2.4]], 0.9, correa_, { n: 6, tramos: 8 }).bloque(1.6, 3, 2.6, ORO, { x: 0.8 * l, y: -33.6, z: 2.2, r: 0.5 });
  });
  m.en({ y: 81.5, z: -1.4, rx: -0.2 }, () => {
    m.torno([[26, -2.6], [29.4, -1.8], [30, 1], [29.6, 6], [28.2, 11], [25.4, 15.6], [20.6, 19.6], [14, 22.4], [7, 23.8], [0, 24.2]], tela_, { sz: 0.93, n: 40 }).torno([[28.6, -3.4], [30.9, -2.4], [31.1, -0.2], [29.6, 0.6]], borra, { sz: 0.93, n: 40 });
    m.tubo(Array.from({ length: 17 }, (_, i) => { const a = -1.36 + (i * 2.72) / 16; return [0, 24.6 * Math.cos(a) ** 0.72, 28.4 * 0.93 * Math.sin(a)]; }), 0.9, correa_, { n: 7, tramos: 40 });
    antiparras(m, correa_, aro);
  });
}
/** El gorro de lana con orejeras, trenzas y borla: el de quien todavía no vuela. */
function gorroDeLana(m, a, b, borla = KS) {
  m.hueso = CABEZA;
  m.en({ y: 81.5, z: -1.2, rx: -0.12 }, () => m.torno([[26, -2.4], [29.8, -1.4], [30.4, 1.6], [30, 6.4], [28.6, 11.4], [25.6, 16.2], [20.6, 20.4], [13.6, 23.4], [6.6, 24.8], [0, 25.2]], a, { sz: 0.93, n: 38 }).torno([[30.2, 7], [30.9, 8], [30, 11], [28.6, 11.6]], b, { sz: 0.93, n: 38 }).torno([[25.8, 16.4], [25.4, 17.6], [21.6, 20.8], [20, 20.8]], b, { sz: 0.93, n: 34 }).torno([[28.8, -3], [31.6, -2], [31.9, 2.4], [30, 3.6]], b, { sz: 0.93, n: 38 }).esfera(5.4, borla, { y: 28.4, n: 14 }).esfera(1, a, { x: 2.4, y: 31, z: 2.2, sx: 2.2, sy: 1.8, sz: 2.2, n: 9 }));
  for (const l of [-1, 1]) m.en({ x: 31 * l, y: 80, z: -3, rz: 0.12 * l }, () => { m.esfera(1, a, { y: -5, sx: 2.6, sy: 11.6, sz: 9.4, n: 16 }); m.tubo([[0, -15, 0], [1.4 * l, -22, 1.4], [0.8 * l, -30, 2.4]], (t) => 1.5 - 0.3 * t, b, { n: 7, tramos: 10 }).esfera(2.5, a, { x: 0.8 * l, y: -31.6, z: 2.5, n: 10 }); });
}
/** El gorro de mar: la banda, la copa blanda y su borla, echado a un lado. La borla nunca es blanca: entre las orejas parecía otra. */
function gorroDeMar(m, copa, banda, borla, l = 1) {
  m.hueso = CABEZA;
  m.en({ y: 85, z: -1, rx: -0.08, rz: -0.07 * l }, () => m.torno([[25.4, -1.6], [28.2, -0.8], [28.4, 5], [26.6, 6.2]], banda, { sz: 0.92, n: 36 }).torno([[28.2, 1.2], [29, 1.6], [29, 3], [28.2, 3.4]], KL, { sz: 0.92, n: 36 }).torno([[26, 4], [31.6, 6.6], [33, 10], [29.6, 13.4], [18.6, 16], [0, 16.8]], copa, { sz: 0.93, n: 38 }).esfera(4.4, borla, { y: 18.6, sy: 0.86, n: 14 }));
}
/** La bufanda: dos vueltas al cuello y las puntas, una delante y otra que el aire se lleva por detrás. */
function bufandaAlAire(m, a, b, { l = 1, delante = true, vuela = true } = {}) {
  m.torno([[13, 43.4], [19.4, 43.2], [21.4, 45], [20.4, 47], [17, 47.8]], a, { sz: 0.96, n: 30 }).torno([[13, 46.6], [18.8, 47], [20, 49], [17.8, 51.2], [12, 52.6]], a, { sz: 0.95, n: 30 });
  if (delante) { const c = 0.5 * l, w = 0.2; pano(m, c - w, c + w, () => 45, () => 25.5, 2.7, a, 8, 8); for (const y of [28.4, 32.6]) pano(m, c - w, c + w, () => y + 1.9, () => y, 3.05, b, 8, 2); for (let i = 0; i < 5; i++) { const g = c - w + ((i + 0.5) / 5) * 2 * w, p = enRopa(g, 25.6, 2.8), q = enRopa(g, 23.2, 3.2); m.tubo([p, q], 0.62, b, { n: 5, tramos: 2 }); } }
  if (vuela) { // la tela por sus dos caras, en franjas; termina en flecos
    const en = (u, v) => [mezcla(5, 42, u) * l, 45 + 9 * u * u + 3.4 * Math.sin(u * 6.6) * u + (v - 0.5) * (7.5 + 3.5 * u), -14.6 - 9 * u + 2.6 * Math.sin(u * 5.2 + 0.6) * u];
    for (const [u0, u1, c, n] of [[0, 0.62, a, 16], [0.62, 0.72, b, 3], [0.72, 0.82, a, 3], [0.82, 0.92, b, 3], [0.92, 1, a, 3]]) { m.sin(() => { for (const s of [0, 1]) m.pon(sabana(n, 3, (u, v) => en(mezcla(u0, u1, s ? 1 - u : u), v)), c); }); for (const v of [0, 1]) m.tubo([0, 0.33, 0.66, 1].map((u) => en(mezcla(u0, u1, u), v)), 0.85, c, { n: 5, tramos: n }); }
    for (let i = 0; i < 5; i++) { const p = en(1, 0.06 + i * 0.22), q = en(1.09, i * 0.25); m.tubo([p, q], 0.75, b, { n: 5, tramos: 2 }); }
  }
}
/** El chaleco de borra: abierto, sin mangas, con la orilla gruesa y clara. `acolchado`, el de costuras. */
function chaleco(m, color, borra, { abre = 0.36, y0 = 16, escote = 33, cuello = true, acolchado = false } = {}) {
  const sube = (a) => mezcla(escote, 50.6, paso(abre, abre + 0.75, a > Math.PI ? 6.2832 - a : a) ** 0.8), G = 1.6;
  pano(m, abre, 6.2832 - abre, sube, () => y0, G, color, 64, 9);
  for (const s of [-1, 1]) m.tubo([...Array.from({ length: 8 }, (_, i) => enRopa(s * abre, mezcla(y0, escote, i / 7), G)), ...Array.from({ length: 9 }, (_, i) => { const a = abre + ((i + 1) / 9) * 0.75; return enRopa(s * a, sube(a), G); })], 1.9, borra, { n: 7, tramos: 40 });
  m.tubo(Array.from({ length: 41 }, (_, i) => enRopa(mezcla(abre, 6.2832 - abre, i / 40), y0, G)), 1.7, borra, { n: 7, tramos: 80 });
  if (acolchado) for (const y of [21.4, 26.8, 32.2, 37.6]) m.sin(() => m.tubo(Array.from({ length: 33 }, (_, i) => enRopa(mezcla(abre + 0.05, 6.2332 - abre, i / 32), y, G)), 0.6, acolchado, { n: 5, tramos: 64 }));
  if (cuello) m.torno([[12, 44.6], [20.6, 44.4], [22.4, 46.8], [20.6, 49.4], [14, 51]], borra, { sz: 0.96, n: 30 });
}
/** La gorra de capitán: la banda, la copa ancha y plana, y la visera corta. */
function gorraDeCapitan(m, copa, banda, vis) {
  m.hueso = CABEZA;
  m.en({ y: 83.4, z: -0.8, rx: -0.09 }, () => { m.torno([[26, -1.2], [28.4, -0.2], [28.8, 6.4], [27, 7]], banda, { sz: 0.92, n: 36 }).torno([[27, 5.8], [30.4, 8], [34.4, 12.4], [34.6, 14.4], [31.6, 16.6], [17, 18.4], [0, 19]], copa, { sz: 0.92, n: 40 }).torno([[28.8, 5.2], [29.7, 5.8], [28.9, 6.6]], ORO, { sz: 0.92, n: 36 }); visera(m, vis, 0.4, 28.4, 9.5, 0.92, ORO); for (const l of [-1, 1]) m.esfera(1.6, ORO, { x: 26.4 * l, y: 2.6, z: 10.6, n: 9 }); });
}
/** Un rollo de cabo, para llevar en la mano o al hombro. */
function rollo(m, r, o, n = 4) { m.en(o, () => { for (let i = 0; i < n; i++) m.pon(new T.TorusGeometry(r - (i % 2) * 0.9, 1.35, 7, 26), i % 2 ? '#d9b27a' : '#ecca92', { z: (i - (n - 1) / 2) * 2.2 }); m.bloque(3.4, 3.4, n * 2.4, KC, { y: r, r: 0.8 }); }); }
Object.assign(VESTIR, {
  /** Quien cala los cascos en la primera isla: camiseta de rayas, mandil de cuero, gorro de lana y mazo. Vive solo aquí. */
  calafate(m) {
    const B = { rayas: [KL, KZ], vueltas: 3, manga: KL, largo: 0.62 };
    base(m, { orejas: 'ala', bigote: true, cejas: '#a9a2b4', pantalon: '#4a5b74', bota: '#6b4028', brazos: [{ ...B, codo: [-28, 32, 4], mano: [-25, 22, 11], cierra: 0.42 }, { ...B, codo: [30, 34, 5], agarra: { p: [36, 41, 18], eje: [0.26, 1, 0] } }] }, () => {
      rayada(m, [KL, KZ], 4);
      pano(m, -1.2, 1.2, (a) => mezcla(43.5, 29.6, paso(0.46, 0.76, Math.abs(a))), (a) => 12.4 + 5 * tope((Math.abs(a) - 0.7) / 0.5) ** 2, 1.8, KU, 40, 9);
      correa(m, [[-3.05, 29.4], [-2, 29.2], [-1, 29.2], [0, 29], [1, 29.2], [2, 29.2], [3.05, 29.4]], 1.6, KUO, 1.8); for (const l of [-1, 1]) correa(m, [[0.46 * l, 42.8], [0.62 * l, 47.4], [1.4 * l, 50.8], [2.4 * l, 50.6]], 1.4, KUO, 1);
      m.hueso = MANO_D; m.en({ x: 36, y: 41, z: 18, rz: -0.254 }, () => { m.cil(1.7, 1.9, 32, '#c98a45', { y: 4, n: 12 }).cil(6, 6, 15, '#a8622e', { y: 20, rz: Math.PI / 2, n: 20 }); for (const l of [-1, 1]) m.cil(6.3, 6.3, 1.6, KS, { x: 6.2 * l, y: 20, rz: Math.PI / 2, n: 20 }); }); m.hueso = CUERPO;
    });
    bigote(m, '#cfc8d6', 1); gorroDeLana(m, KC, KL);
  },
  /** Quien otea desde el balcón del millón: chaquetón, bufanda, gorro de aviador y su catalejo. Vive solo aquí. */
  vigia(m) {
    const B = { manga: KZ, puno: KL };
    base(m, { orejas: 'lado', pestanas: true, boca: 'abierta', cejas: false, pantalon: '#6b5138', bota: KUO, brazos: [B, { ...B, codo: [29, 36, 7], agarra: { p: [31, 43, 20], eje: [0.55, 1, 0.12] } }] }, () => {
      prenda(m, KZ, 13, { borde: KL }); for (const y of [20, 27, 34]) for (const l of [-1, 1]) boton(m, 5 * l, y, 1.5, ORO, 0.3); bufandaAlAire(m, KS, KL, { delante: true });
      m.hueso = MANO_D; m.en({ x: 31, y: 43, z: 20, rz: -0.5, rx: 0.12 }, () => { m.cil(2.6, 2.9, 13, KUO, { y: -3, n: 16 }).cil(3.4, 3.4, 2, ORO, { y: -10, n: 16 }).cil(3.3, 3.3, 11, KU, { y: 8, n: 16 }).cil(3.7, 3.7, 1.8, ORO, { y: 3, n: 16 }).cil(4.2, 4.2, 9, KUO, { y: 17.6, n: 16 }).cil(4.8, 4.8, 2.2, ORO, { y: 22.6, n: 16 }).cil(4, 4, 0.6, '#9fdfe4', { y: 23.8, n: 16 }); }); m.hueso = CUERPO;
    });
    gorroDeAire(m, KU, KL);
  },
  /** Quien cose las velas, junto a las casas de arriba: vestido, chaleco de costuras y la lona doblada en los brazos. Vive solo aquí. */
  velera(m) {
    base(m, { orejas: 'arriba', cola: false, pestanas: true, bota: KCO, cejas: '#d2ab8c', brazos: [-1, 1].map((l) => ({ manga: KT, puno: KL, codo: [28 * l, 31, 9], mano: [18 * l, 21, 24], dedos: [-0.6 * l, -0.1, 0.8], palma: [0, 1, 0], cierra: 0.3 })) }, () => {
      prenda(m, KT, 24); falda(m, KT, { r: 29, capas: [[8.4, 2.4, KL], [13, 1.4, KS]] }); chaleco(m, KS, KL, { y0: 27, escote: 36, acolchado: KSO });
      m.hueso = SUELTO; [[KL, 30, 0.03], [KC, 28.6, -0.04], [KL, 29.4, 0.05], [KC, 27.6, -0.02]].forEach(([c, w, g], i) => m.en({ y: 23.6 + i * 3.5, z: 26, ry: g }, () => m.bloque(w, 3.7, 15, c, { r: 1.6 }))); m.bloque(3, 15, 15.8, KUO, { x: -7, y: 28.8, z: 26, r: 1 });
      m.hueso = CUERPO;
    });
    m.hueso = CABEZA; m.en({ y: 82.6, z: -0.8, rx: -0.12 }, () => m.torno([[27, -1], [28.8, 0.4], [28.4, 7], [26.2, 12.8], [21.2, 17.8], [12, 21.4], [0, 22.4]], KC, { sz: 0.93, n: 34 }).torno([[28.6, -0.8], [29.8, 0.4], [29.6, 3.6], [28.4, 4.6]], KL, { sz: 0.93, n: 34 })); for (const g of [-0.9, 0.35]) m.esfera(1, KL, { x: 26 + 5 * Math.cos(g), y: 80 + 7 * Math.sin(g), z: -13, sx: 7, sy: 2.8, sz: 2, rz: g, n: 12 }); // el nudo, a un lado
  },
  /** Quien amarra y suelta los puentes, en la pasarela: camisa clara, chaleco, gorro de mar y un rollo de cabo. Vive solo aquí. */
  contramaestra(m) {
    base(m, { orejas: 'ala', pestanas: true, pantalon: KZ, bota: KUO, cejas: false, brazos: [{ manga: KL, puno: KT, codo: [-31, 41, 6], mano: [-35, 57, 12], dedos: [-0.12, 1, 0.1], palma: [0.1, 0, 1], cierra: 0.12 }, { manga: KL, puno: KT, codo: [27.5, 32, 2], agarra: { p: [31, 18, 8], eje: [0, 0.05, 1] }, dedos: [0.05, -1, 0], palma: [-1, 0, 0] }] }, () => {
      prenda(m, KL, 15); chaleco(m, KC, KL, { cuello: false }); m.torno([[13, 44.6], [19.4, 45.4], [18.8, 48.6], [12, 52]], KT, { sz: 0.95, n: 28 });
      m.hueso = MANO_D; rollo(m, 10, { x: 31, y: 8, z: 8 }, 3); m.hueso = CUERPO;
    });
    gorroDeMar(m, KL, KZ, KC, -1);
  },
});
