// ── El pueblo cafetalero de montaña (se cose en pueblo.js, solo en la C): teja vieja con musgo, fachadas pintadas con flores y pájaros, balcón y horcones de madera,
// la iglesia encalada sobre columnas de basalto y el beneficio de café con su chimenea de ladrillo. Las casas, los oficios y las puertas son los de siempre, en su sitio. ──
const PALO = ['#6e4128', '#7f4d30', '#5f3722'], ENCALADO = '#fffaf0', MUSGO = [new T.Color('#5a7d38'), new T.Color('#7f9a4a')], BASALTO = ['#5b5058', '#6d6067', '#4d444c', '#7a6d73', '#665a61'], CAFE = [['#a52a1d', '#c93a26'], ['#a05c22', '#c4792f'], ['#c99a3e', '#e2b75a'], ['#d8bf86', '#efdcab']], LADRILLO = ['#b5563c', '#a64a34', '#c2664a', '#94412f'];
/** El musgo de la teja: manchas, más tupidas hacia el alero, que es donde se queda el agua. No gasta el azar de la teja. */
const conMusgo = (c, k, f, filas, w) => { const q = ruido(k * 0.31 + w * 7.3, f * 0.55 + w * 3.1) * 0.8 + (f / filas) * 0.34; if (q > 0.64) c.lerp(MUSGO[(k * 7 + f * 3) % 2], Math.min(0.74, (q - 0.64) * 3.2)); return c; };

// ── Lo pintado: una sola lámina, hecha con pincel al abrir. Cada figura va fileteada de cal, como en los pueblos del café. ──
const CELDAS = { aves: [0, 0, 512, 336], cafeto: [512, 0, 512, 176], torogoz: [512, 176, 256, 220], puerta: [768, 176, 256, 304], corona: [0, 336, 176, 176], cenefa: [176, 448, 592, 64] }, PINTADO = [];
/** Un mural sobre la pared: `x`, `y`, centro; `w` × `h`, tamaño; `ry`, hacia dónde mira. */
function mural(m, cual, { x = 0, y, z, w, h, ry = 0, voltea = false }) {
  const M = m.m.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x, y, z)), [cx, cy, cw, ch] = CELDAS[cual], u = [(cx + 1) / 1024, (cx + cw - 1) / 1024], v = [1 - (cy + ch - 1) / 512, 1 - (cy + 1) / 512]; if (voltea) u.reverse();
  PINTADO.push({ p: [[-w / 2, -h / 2], [w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2]].map(([a, b]) => new T.Vector3(a, b, 0).applyMatrix4(M).toArray()), n: new T.Vector3(0, 0, 1).transformDirection(M).toArray(), u: [[u[0], v[0]], [u[1], v[0]], [u[0], v[1]], [u[1], v[1]]] });
}
function lamina() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const k = c.getContext('2d'); k.lineJoin = k.lineCap = 'round';
  const FILO = '#fff6e0';
  const forma = (f, color, filo = 5) => { k.beginPath(); f(); if (filo) { k.strokeStyle = FILO; k.lineWidth = filo; k.stroke(); } k.fillStyle = color; k.fill(); };
  const aqui = (x, y, g, f, s = 1) => { k.save(); k.translate(x, y); k.rotate(g); k.scale(s, s); f(); k.restore(); };
  const hojaP = (x, y, g, l, color) => aqui(x, y, g, () => { forma(() => { k.moveTo(0, 0); k.quadraticCurveTo(l * 0.5, -l * 0.42, l, 0); k.quadraticCurveTo(l * 0.5, l * 0.42, 0, 0); }, color, 4); k.strokeStyle = 'rgba(255,246,224,.55)'; k.lineWidth = 2; k.beginPath(); k.moveTo(l * 0.12, 0); k.lineTo(l * 0.8, 0); k.stroke(); });
  const flor = (x, y, r, color, otro, n = 6, g = 0) => { for (let i = 0; i < n; i++) aqui(x, y, g + (i / n) * 6.283, () => forma(() => k.ellipse(r * 0.6, 0, r * 0.44, r * 0.34, 0, 0, 6.283), color, 4)); for (let i = 0; i < n; i++) aqui(x, y, g + (i / n) * 6.283, () => forma(() => k.ellipse(r * 0.56, 0, r * 0.26, r * 0.13, 0, 0, 6.283), otro, 0)); forma(() => k.arc(x, y, r * 0.27, 0, 6.283), '#ffc93c', 3); };
  const granos = (x, y, r) => { for (const [a, b, q] of [[-0.7, 0.1, '#d62b26'], [0.6, -0.1, '#f0482f'], [0, 0.8, '#b81f22']]) forma(() => k.arc(x + a * r, y + b * r, r * 0.62, 0, 6.283), q, 3); };
  const tallo = (pts, color = '#2f7a45', w = 6) => { k.strokeStyle = FILO; k.lineWidth = w + 5; for (let i = 0; i < 2; i++) { k.beginPath(); k.moveTo(...pts[0]); for (let j = 1; j < pts.length - 1; j++) { const a = pts[j], b = pts[j + 1]; k.quadraticCurveTo(a[0], a[1], j === pts.length - 2 ? b[0] : (a[0] + b[0]) / 2, j === pts.length - 2 ? b[1] : (a[1] + b[1]) / 2); } k.stroke(); k.strokeStyle = color; k.lineWidth = w; } };
  const VERDE = ['#2f8f4e', '#58ad52', '#1f7a4a'], ROSA = ['#ee5a9c', '#ffb1d2'], NARA = ['#ff8a2f', '#ffd08a'], AZUL = ['#2f7fd0', '#a4d4ff'], BLANCO = ['#fffaf0', '#ffd9e6'];
  /** El torogoz, de perfil: turquesa, pecho canela y las dos plumas de la cola con su paleta. */
  const torogoz = (x, y, s, g = 0) => aqui(x, y, g, () => {
    for (const a of [0.1, 0.32]) aqui(-30, 12, a, () => { forma(() => k.rect(-86, -3, 86, 6), '#1c7f98', 4); forma(() => k.ellipse(-92, 0, 13, 8, 0, 0, 6.283), '#1fb5ac', 4); });
    forma(() => k.ellipse(0, 0, 46, 27, 0.25, 0, 6.283), '#22a99f'); forma(() => k.ellipse(14, 8, 26, 17, 0.35, 0, 6.283), '#e0904a', 0);
    forma(() => k.arc(44, -22, 21, 0, 6.283), '#1c8fb0'); forma(() => k.ellipse(40, -32, 17, 8, -0.2, 0, 6.283), '#43d3cf', 0); forma(() => { k.moveTo(61, -28); k.lineTo(92, -17); k.lineTo(60, -14); k.closePath(); }, '#33303c', 4);
    forma(() => k.ellipse(-8, -6, 32, 14, 0.42, 0, 6.283), '#1b8f7e', 4); k.fillStyle = '#22202a'; k.fillRect(34, -26, 22, 7); forma(() => k.arc(49, -23, 4.4, 0, 6.283), '#fff', 0); forma(() => k.arc(50, -23, 2.4, 0, 6.283), '#1b1720', 0);
  }, s);
  /** El colibrí, parado en el aire. */
  const colibri = (x, y, s, cara) => { k.save(); k.translate(x, y); k.scale(cara * s, s); forma(() => { k.moveTo(-8, 4); k.quadraticCurveTo(-52, -70, -84, -66); k.quadraticCurveTo(-60, -20, 2, 14); k.closePath(); }, '#2f7fd0'); forma(() => { k.moveTo(-4, 6); k.quadraticCurveTo(-30, -84, -52, -92); k.quadraticCurveTo(-26, -26, 12, 10); k.closePath(); }, '#43b7e8'); forma(() => { k.moveTo(-28, 22); k.lineTo(-74, 58); k.lineTo(-52, 60); k.lineTo(-46, 74); k.lineTo(-16, 34); k.closePath(); }, '#1b8f7e'); forma(() => k.ellipse(-2, 16, 34, 17, -0.5, 0, 6.283), '#22a96a'); forma(() => k.ellipse(6, 20, 20, 10, -0.5, 0, 6.283), '#fff6e0', 0); forma(() => k.arc(28, -6, 16, 0, 6.283), '#22a96a'); forma(() => k.ellipse(24, 8, 12, 7, -0.5, 0, 6.283), '#e8408c', 0); k.strokeStyle = FILO; k.lineWidth = 8; for (let i = 0; i < 2; i++) { k.beginPath(); k.moveTo(42, -8); k.lineTo(82, -14); k.stroke(); k.strokeStyle = '#33303c'; k.lineWidth = 4; } forma(() => k.arc(32, -8, 3.4, 0, 6.283), '#1b1720', 2); k.restore(); };
  const celda = (n, f) => { const [x, y, w, h] = CELDAS[n]; k.save(); k.beginPath(); k.rect(x, y, w, h); k.clip(); k.translate(x, y); f(w, h); k.restore(); };
  // Librería: la enredadera sube por el filo del hastial hasta su flor, y los dos colibríes van abajo, a los lados. Nada se sale de la punta.
  celda('aves', (w, h) => {
    const filo = (b) => Math.min(238, 416 - 1.135 * b) - 40;
    for (const s of [-1, 1]) { const X = (v) => w / 2 + s * v; tallo([[X(226), h - 6], [X(214), h - 110], [X(filo(190)), h - 190], [X(filo(250)), h - 250], [X(20), h - 292]]);
      for (const [b, g, q] of [[20, -1.9, 0], [150, -2.5, 2], [172, -0.6, 0], [212, -2.7, 1], [232, -0.5, 2], [262, -2.8, 0]]) hojaP(X(filo(b) + (b < 120 ? 18 : 0)), h - b, s > 0 ? g : Math.PI - g, 34, VERDE[q]);
      flor(X(filo(160)), h - 162, 23, ...NARA, 5); flor(X(filo(206)), h - 206, 23, ...ROSA); flor(X(filo(250)), h - 248, 20, ...AZUL); granos(X(filo(228)), h - 226, 8); granos(X(filo(184)), h - 182, 8); flor(X(228), h - 16, 18, ...ROSA); colibri(X(178), h - 76, 0.74, -s); }
    flor(w / 2, h - 288, 32, ...ROSA, 8);
  });
  // La rama de café, larga: para el beneficio.
  celda('cafeto', (w, h) => { tallo([[10, h - 40], [150, h - 96], [300, h - 60], [w - 14, h - 116]], '#7a4a2c', 9); for (let i = 0; i < 11; i++) { const x = 34 + i * 43, y = h - 60 - 26 * Math.sin(i * 0.62 + 0.4) - i * 3; hojaP(x, y, -1.15 + (i % 2) * 0.3, 66, VERDE[i % 3]); hojaP(x + 12, y + 4, 0.85 + (i % 2) * 0.3, 62, VERDE[(i + 1) % 3]); if (i % 2) granos(x + 22, y - 8, 15); else flor(x + 24, y + 2, 17, ...BLANCO, 5); } });
  // El torogoz en su rama, para los lados del balcón.
  celda('torogoz', (w, h) => { tallo([[8, h - 34], [90, h - 62], [170, h - 44], [w - 12, h - 84]], '#7a4a2c', 8); for (const [x, y, g, l, q] of [[38, h - 46, 0.9, 48, 0], [84, h - 58, 1.4, 44, 1], [196, h - 58, 0.7, 48, 2], [226, h - 72, -0.8, 40, 0], [22, h - 40, -1.2, 44, 1]]) hojaP(x, y, g, l, VERDE[q]); flor(212, h - 116, 30, ...ROSA); flor(36, h - 96, 26, ...NARA, 5); granos(142, h - 26, 12); torogoz(128, h - 92, 0.92, -0.18); });
  // La guirnalda de la puerta: sube por los dos lados y se cierra arriba. En medio no lleva nada, que ahí está el marco.
  celda('puerta', (w, h) => { for (const s of [-1, 1]) { const X = (v) => w / 2 + s * v; tallo([[X(106), h - 6], [X(112), h - 110], [X(108), h - 190], [X(70), 52], [X(6), 26]]); for (let i = 0; i < 9; i++) { const t = i / 8, x = X(t < 0.6 ? 108 : 108 - (t - 0.6) * 240), y = h - 24 - t * (h - 66); hojaP(x, y, s > 0 ? -0.5 - t : Math.PI + 0.5 + t, 34, VERDE[i % 3]); hojaP(x, y, s > 0 ? -2.4 - t * 0.6 : Math.PI + 2.4 + t * 0.6, 28, VERDE[(i + 1) % 3]); } flor(X(104), h - 60, 21, ...ROSA); flor(X(108), h - 132, 19, ...NARA, 5); flor(X(98), h - 200, 21, ...AZUL); granos(X(112), h - 96, 9); granos(X(110), h - 168, 9); flor(X(56), 48, 19, ...BLANCO, 5); } flor(w / 2, 32, 29, ...ROSA, 8); });
  // La corona de pétalos que rodea una ventana redonda.
  celda('corona', (w) => { const q = w / 2; for (let i = 0; i < 12; i++) aqui(q, q, (i / 12) * 6.283, () => { forma(() => k.ellipse(64, 0, 20, 14, 0, 0, 6.283), ['#ee5a9c', '#ff8a2f', '#22a99f'][i % 3], 4); forma(() => k.ellipse(62, 0, 11, 5, 0, 0, 6.283), ['#ffb1d2', '#ffd08a', '#a9f0e4'][i % 3], 0); }); });
  // La cenefa: flores y hojas en fila, para las franjas.
  celda('cenefa', (w, h) => { tallo(Array.from({ length: 13 }, (_, i) => [4 + (i * (w - 8)) / 12, h / 2 + (i % 2 ? 11 : -11)]), '#2f7a45', 4); for (let i = 0; i < 12; i++) { const x = 26 + i * 49; hojaP(x + 24, h / 2, i % 2 ? -0.7 : 0.7, 27, VERDE[i % 3]); flor(x, h / 2 + (i % 2 ? 4 : -4), 21, ...[ROSA, NARA, AZUL][i % 3], 6); } });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function loPintado() {
  const P = [], N = [], uv = [], ix = []; PINTADO.forEach(({ p, n, u }, i) => { p.forEach((q) => P.push(...q)); for (let j = 0; j < 4; j++) N.push(...n); u.forEach((q) => uv.push(...q)); const a = i * 4; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }); PINTADO.length = 0;
  const g = new T.BufferGeometry(); for (const [k, l, n] of [['position', P, 3], ['normal', N, 3], ['uv', uv, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(l, n)); g.setIndex(ix);
  const o = new T.Mesh(g, mate({ vertexColors: false, map: lamina(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); o.receiveShadow = true; return o;
}

/** Un horcón de madera con su zapata, sobre una piedra de lava. `y`, hasta dónde llega. */
function horcon(m, x, y0, y1, z, az) { m.bloque(0.44, 0.32, 0.44, LAVA[Math.floor(az() * 3)], { x, y: y0 + 0.16, z, r: 0.06, ry: (az() - 0.5) * 0.12 }).cil(0.155, 0.13, y1 - y0 - 0.5, PALO[Math.floor(az() * 3)], { x, y: y0 + 0.3 + (y1 - y0 - 0.5) / 2, z, n: 8 }).cil(0.19, 0.19, 0.08, PALO[2], { x, y: y0 + 0.4, z, n: 8 }).bloque(0.84, 0.15, 0.24, PALO[1], { x, y: y1 - 0.13, z, r: 0.05 }).bloque(0.5, 0.12, 0.26, PALO[2], { x, y: y1 - 0.27, z, r: 0.05 }); }
/** El balcón volado: piso de tablas sobre canes, baranda torneada y las macetas colgadas por fuera. `y`, el piso; `z`, la pared. */
function balcon(m, { w, y, z, sale, az }) {
  const zf = z + sale;
  m.caja(w + 0.2, 0.12, sale + 0.14, PALO[1], { y: y - 0.06, z: z + sale / 2 }); for (let i = 0; i < 8; i++) m.caja(0.15, 0.2, sale + 0.34, PALO[2], { x: -w / 2 + 0.1 + (i * (w - 0.2)) / 7, y: y - 0.21, z: z + sale / 2 + 0.08 });
  for (const [h, a, b] of [[0.86, 0.1, 0.16], [0.12, 0.08, 0.1]]) { m.caja(w + 0.12, a, b, PALO[0], { y: y + h, z: zf }); for (const s of [-1, 1]) m.caja(b, a, sale, PALO[0], { x: s * (w / 2), y: y + h, z: z + sale / 2 }); }
  for (let i = 0; i < 22; i++) { const x = -w / 2 + (i * w) / 21; if (i % 7) m.cil(0.05, 0.032, 0.66, '#f6e6c6', { x, y: y + 0.49, z: zf, n: 6 }).esfera(0.062, '#1f9a96', { x, y: y + 0.5, z: zf, n: 6, m: 4 }); else m.bloque(0.16, 1.06, 0.16, PALO[0], { x, y: y + 0.5, z: zf, r: 0.03 }).esfera(0.1, PALO[1], { x, y: y + 1.08, z: zf, n: 8, m: 5 }); }
  for (const s of [-1, 1]) for (let i = 1; i < 4; i++) m.cil(0.05, 0.032, 0.66, '#f6e6c6', { x: s * (w / 2), y: y + 0.49, z: z + (i * sale) / 4, n: 6 });
  for (let i = 0; i < 6; i++) { const x = -w / 2 + ((i + 0.5) * w) / 6; m.cil(0.13, 0.17, 0.26, '#b9593a', { x, y: y + 0.72, z: zf + 0.2, n: 8 }).cil(0.2, 0.2, 0.06, '#cf6f4a', { x, y: y + 0.86, z: zf + 0.2, n: 8 }); mata(m, x, y + 0.84, zf + 0.22, 0.42, az, i % 2 ? ['#ff5f9e', '#ffd0e4', '#ff8fc0'] : ['#f2584e', '#ffb03c', '#ff8a6a'], 7); }
}
/** La librería, de dos pisos y de hastial a la plaza: el balcón con su puerta de dos hojas entre dos torogoces y, arriba, el rótulo con los colibríes pintados alrededor. */
function altosDeLaLibreria(m, v, { w, d, h, az }) {
  const y = 2.78, z = d / 2;
  balcon(m, { w: w - 0.3, y, z, sale: 0.9, az });
  m.bloque(1.3, 1.86, 0.1, '#1d7f80', { y: y + 0.92, z: z + 0.03, r: 0.03 }); for (const s of [-1, 1]) { m.bloque(0.54, 1.7, 0.09, '#1f9a96', { x: s * 0.29, y: y + 0.87, z: z + 0.08, r: 0.02 }); v.caja(0.36, 1.0, 0.03, '#3f7480', { x: s * 0.29, y: y + 1.1, z: z + 0.13 }); m.caja(0.03, 1.0, 0.03, '#fff4de', { x: s * 0.29, y: y + 1.1, z: z + 0.15 }).caja(0.36, 0.03, 0.03, '#fff4de', { x: s * 0.29, y: y + 1.1, z: z + 0.15 }); mural(m, 'torogoz', { x: s * (w / 4 + 0.33), y: y + 1.14, z: z + 0.03, w: 1.68, h: 1.44, voltea: s > 0 }); }
  mural(m, 'aves', { y: h + 0.52, z: z + 0.03, w: 4.3, h: 2.8 });
  // Por detrás: dos ventanas, la puerta del patio y la flor del hastial.
  for (const [x, yy] of [[-1.35, 1.6], [-1.35, 3.95], [1.35, 3.95]]) ventana(m, v, x, yy, -z - 0.01, 0.9, 1, '#1f9a96', { ry: Math.PI }); m.placa(arco(1.05, 1.95), 0.1, '#1f9a96', { x: 1.1, z: -z - 0.12 }); mural(m, 'corona', { y: h + 0.72, z: -z - 0.03, w: 1.7, h: 1.7, ry: Math.PI });
  for (const s of [-1, 1]) mural(m, 'cenefa', { x: s * (w / 2 + 0.03), y: 2.75, z: 0, w: 4.1, h: 0.44, ry: (s * Math.PI) / 2 });
}
/** El portalito de las casas de la ladera: dos horcones y su media agua de teja sobre la puerta. */
function portalito(m, { d, puertaEn, az }) {
  const y0 = 2.5, sale = 1.3, { g, col } = faldon(2.7, sale + 0.24, 0.42, TEJA, az), z = d / 2;
  m.en({ x: puertaEn, y: y0 - 0.42, z: z - 0.02 }, () => { m.pon(g, new Float32Array(col)); m.caja(2.66, 0.08, sale + 0.3, '#7d4030', { y: 0.16, z: sale / 2 + 0.06, rx: Math.atan2(0.42, sale + 0.24) }); m.caja(2.6, 0.14, 0.14, PALO[2], { y: -0.04, z: sale }); });
  for (const s of [-1, 1]) horcon(m, puertaEn + s * 1.12, -0.05, y0 - 0.46, z + sale - 0.02, az);
}

// ── La iglesia ──
/** Una columna de basalto: seis lados, cortada a nivel o quebrada, con la tapa más clara. */
const columnaB = (m, x, z, h, r, az, y0 = -0.3) => { const c = BASALTO[Math.floor(az() * 5)]; m.cil(r, r * 1.03, h - y0, c, { x, y: (h + y0) / 2, z, n: 6, ry: az() * 0.3 }).cil(r * 0.9, r * 0.9, 0.05, mezclaColor(c, '#c9bcb6', 0.45), { x, y: h + 0.02, z, n: 6, ry: 0.1 }); };
/** El basalto sobre el que se levantó: un haz de columnas a cada lado de la fachada y al pie de la torre, de más a menos. La grada y la puerta quedan libres. */
function pieDeBasalto(m, X, Z) {
  const az = semilla(411), y = PISO;
  m.en({ x: X, y, z: Z }, () => { for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const t = i / 8, x = s * (3.55 - t * 1.75 + (az() - 0.5) * 0.1), h = 1.55 * (1 - t) ** 1.2 + 0.34 + az() * 0.3; if (s < 0 && t < 0.3) continue; columnaB(m, x, 0.52 + (i % 2) * 0.24, h, 0.25, az); if (i % 2 === 0 && t < 0.8) columnaB(m, x + s * 0.06, 0.98, h * 0.45, 0.23, az); } for (let i = 0; i < 13; i++) for (const s of [-1, 1]) columnaB(m, s * 3.12, -0.9 - i * 0.64, 0.7 + az() * 0.9, 0.3, az); });
  m.en({ x: X - 5.1, y, z: Z - 1.2 }, () => { const R = 1.72; for (let i = 0; i < 9; i++) { const x = -R - 0.1 + (i * (2 * R + 0.2)) / 8, k = Math.abs(i - 4) / 4; columnaB(m, x, R + 0.02, 0.5 + 1.15 * k * k + az() * 0.35, 0.26, az); if (i % 2) columnaB(m, x, R + 0.44, 0.3 + 0.5 * k * k, 0.24, az); } for (let i = 0; i < 7; i++) columnaB(m, -R, R - 0.3 - i * 0.5, 1.7 - i * 0.1 + az() * 0.4, 0.27, az); });
}
/** El chapitel de la torre: cuatro aguas de teja vieja, con sus limatesas, en vez de la cúpula. */
function chapitel(m, R, y) {
  const az = semilla(83), H = 1.98, L = R + 0.42;
  for (let i = 0; i < 4; i++) m.en({ y, ry: (i * Math.PI) / 2 }, () => {
    const cols = 9, filas = 5, w = L * 2, pos = [], col = [], ix = [], c = new T.Color(), n = 4, D = Math.hypot(L, H), ny = L / D, nz = H / D;
    for (let f = 0; f < filas; f++) for (let k = 0; k < cols; k++) {
      const u0 = f / filas, u1 = (f + 1.12) / filas, x0 = -w / 2 + (k * w) / cols, x1 = x0 + w / cols, tope1 = (w / 2) * Math.min(1, u1); if (x0 > tope1 - 0.02 || x1 < -tope1 + 0.02) continue;
      conMusgo(c.set(TEJA[Math.floor(az() * TEJA.length)]).multiplyScalar(0.94 + az() * 0.12), k + i * 9, f, filas, 3.3 + i); const o = pos.length / 3;
      for (const [u, lev] of [[u0, 0], [u1, 0.085], [u1, 0]]) for (let j = 0; j < n; j++) { const t = j / (n - 1), lim = (w / 2) * u, x = Math.min(lim, Math.max(-lim, x0 + (x1 - x0) * t)), b = Math.sin(Math.PI * t) * 0.1 + lev; pos.push(x, H * (1 - u) + ny * b, L * u + nz * b); (lev === 0 && u !== u0 ? c.clone().multiplyScalar(0.5) : c).toArray(col, col.length); }
      for (let r = 0; r < 2; r++) for (let j = 0; j < n - 1; j++) { const a = o + r * n + j; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
    m.tubo([[L + 0.02, 0.02, L + 0.02], [L * 0.5, H * 0.5 + 0.06, L * 0.5], [0, H + 0.06, 0]], 0.12, '#8a3d2c', { n: 6, tramos: 3 });
  });
  m.caja(L * 2, 0.16, L * 2, '#7d4030', { y: y - 0.04 });
}

// ── El beneficio ──
/** El beneficio del pueblo: abajo, piedra de lava con tres arcos; arriba, el tapanco de madera donde se guarda el café; delante, las cuatro gavetas que se sacan al sol, y la chimenea del horno. */
export const BENEFICIO = { x: -26.9, z: 78.6, ry: -0.04, w: 7.8, d: 5 }, CHIMENEA = [5.5, -1.2];
function beneficioDeCafe(m, v, hal) {
  const { x, z, ry, w, d } = BENEFICIO, az = semilla(97), y = altura(x, z) - 0.1, H1 = 3.3, H2 = 5.9, zf = d / 2;
  m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, () => {
    m.caja(w, H1 + 1, d, '#5d5359', { y: (H1 - 1) / 2 });
    for (let f = 0; f < 9; f++) { hilera(m, w + 0.1, 0.18 + f * 0.36, zf + 0.04, 0.36, 0.14, az); m.en({ ry: Math.PI }, () => hilera(m, w + 0.1, 0.18 + f * 0.36, zf + 0.04, 0.36, 0.12, az)); for (const s of [-1, 1]) m.en({ x: s * (w / 2 + 0.04), ry: (s * Math.PI) / 2 }, () => hilera(m, d, 0.18 + f * 0.36, 0, 0.36, 0.12, az)); }
    // El piso de arriba, volado un palmo: tablas de color añil con junquillos de cal, y las ventanas con su celosía, siempre abiertas al aire.
    m.caja(w + 0.5, 0.2, d + 0.5, PALO[2], { y: H1 + 0.06 }).caja(w + 0.3, H2 - H1, d + 0.3, '#2a8f94', { y: (H1 + H2) / 2 + 0.1 });
    for (let i = 0; i < 22; i++) { const px = -w / 2 - 0.05 + (i * (w + 0.1)) / 21; for (const s of [-1, 1]) m.caja(0.05, H2 - H1, 0.04, '#227a80', { x: px, y: (H1 + H2) / 2 + 0.1, z: s * (zf + 0.17) }); }
    for (const s of [-1, 1]) for (let i = 0; i < 13; i++) m.caja(0.04, H2 - H1, 0.05, '#227a80', { x: s * (w / 2 + 0.17), y: (H1 + H2) / 2 + 0.1, z: -zf + (i * d) / 12 });
    for (const px of [-2.95, 2.95]) { m.bloque(1.5, 1.24, 0.1, '#fff4de', { x: px, y: 4.8, z: zf + 0.2, r: 0.03 }); v.caja(1.26, 1, 0.04, '#3f5f68', { x: px, y: 4.8, z: zf + 0.25 }); for (let i = 0; i < 5; i++) m.caja(1.26, 0.07, 0.09, '#fff4de', { x: px, y: 4.4 + i * 0.2, z: zf + 0.29, rx: 0.5 }); const p = new T.Vector3(px, 4.8, zf + 0.4).applyMatrix4(m.m); hal.push([p.x, p.y, p.z, 1.8]); }
    mural(m, 'cafeto', { y: 4.75, z: zf + 0.215, w: 4.2, h: 1.44 }); for (const q of [-2.6, 0, 2.6]) ventana(m, v, q, 4.8, -zf - 0.19, 1.05, 1.05, '#fff4de', { ry: Math.PI }); m.placa(arco(2.1, 2.5), 0.12, LAVA_CLARA, { x: -1.6, z: -zf - 0.24, bisel: 0.03 }).placa(arco(1.76, 2.3), 0.08, '#7a4a2c', { x: -1.6, z: -zf - 0.3 }); for (const s of [-1, 1]) mural(m, 'cafeto', { x: s * (w / 2 + 0.22), y: 4.75, z: 0, w: 4.2, h: 1.44, ry: (s * Math.PI) / 2 });
    // El techo, con su linternilla: por ahí respira el café.
    m.en({ y: H2 + 0.16 }, () => tejado(m, w + 0.3, d + 0.3, 1.75, { semi: 53, a: 0.5 }));
    m.caja(2.7, 0.75, 1.1, '#fff4de', { y: H2 + 2.05 }); for (let i = 0; i < 4; i++) m.caja(2.5, 0.06, 1.2, '#2a8f94', { y: H2 + 1.86 + i * 0.16 }); m.en({ y: H2 + 2.4 }, () => tejado(m, 2.9, 1.2, 0.5, { semi: 54, a: 0.24 }));
    // La puerta de en medio, y los dos arcos por donde salen las gavetas.
    m.placa(arco(1.5, 2.2), 0.12, LAVA_CLARA, { z: zf + 0.1, bisel: 0.03 }).placa(arco(1.14, 1.98), 0.08, '#7a4a2c', { z: zf + 0.2 }).caja(0.04, 1.8, 0.03, '#3a2015', { y: 0.95, z: zf + 0.3 });
    for (const s of [-1, 1]) { m.caja(3.0, 1.0, 0.1, '#2b2228', { x: s * 2.55, y: 0.86, z: zf + 0.1 }).caja(3.2, 0.2, 0.26, LAVA_CLARA, { x: s * 2.55, y: 1.46, z: zf + 0.08 }); for (const q of [0, 1]) { const px = s * 2.55 + (q - 0.5) * 1.5; for (const k of [-0.6, 0.6]) m.caja(0.09, 0.09, 2.5, PALO[2], { x: px + k, y: 0.62, z: zf + 1.2 }); m.caja(1.38, 0.2, 2.1, PALO[0], { x: px, y: 0.76, z: zf + 1.28 }).caja(1.2, 0.1, 1.92, CAFE[(s > 0 ? 2 : 0) + q][0], { x: px, y: 0.83, z: zf + 1.28 }); for (let i = 0; i < 6; i++) m.cil(0.075, 0.075, 1.86, CAFE[(s > 0 ? 2 : 0) + q][1], { x: px - 0.5 + i * 0.2, y: 0.865, z: zf + 1.28, rx: Math.PI / 2, n: 6 }); } for (const k of [-1.35, 0, 1.35]) m.caja(0.16, 0.7, 0.16, LAVA[0], { x: s * 2.55 + k, y: 0.28, z: zf + 2.2 }); }
    // El canal de madera que le trae agua de la acequia.
    { const l = 2.9; m.en({ x: w / 2 + l / 2 - 0.1, y: 1.9, z: 0.9, rz: 0.08 }, () => { m.caja(l, 0.07, 0.46, PALO[1]); for (const s of [-1, 1]) m.caja(l, 0.24, 0.06, PALO[0], { y: 0.12, z: s * 0.22 }); m.caja(l - 0.05, 0.05, 0.36, '#3fc6bf', { y: 0.1 }); for (const k of [-0.9, 0.9]) m.caja(0.12, 1.9, 0.12, PALO[2], { x: k, y: -0.95 }); }); }
  }));
  // La chimenea del horno de secar: basa de lava y ladrillo que se va adelgazando, con tres anillos. Sin humo.
  m.en({ x: x + CHIMENEA[0], y: altura(x + CHIMENEA[0], z + CHIMENEA[1]) - 0.1, z: z + CHIMENEA[1] }, () => {
    m.bloque(1.9, 1.9, 1.9, LAVA[1], { y: 0.9, r: 0.08 }); for (let f = 0; f < 5; f++) for (let q = 0; q < 4; q++) m.en({ ry: (q * Math.PI) / 2 }, () => hilera(m, 1.9, 0.2 + f * 0.36, 0.96, 0.36, 0.1, az)); m.bloque(2.1, 0.2, 2.1, LAVA_CLARA, { y: 1.95, r: 0.04 });
    const HC = 11.4, n = 23, r = (t) => 0.74 - 0.27 * t; for (let i = 0; i < n; i++) { const t = i / n, y0 = 2.05 + (HC - 2.05) * t, h = (HC - 2.05) / n; m.cil(r(t), r(t + 1 / n), h - 0.025, LADRILLO[Math.floor(az() * 4)], { y: y0 + h / 2, n: 12, ry: (i % 2) * 0.26 }); } m.cil(0.68, 0.42, HC - 2.1, '#e6c9a8', { y: 2.05 + (HC - 2.1) / 2, n: 12 });
    for (const [q, e] of [[0.34, 0.1], [0.68, 0.1]]) m.cil(r(q) + e, r(q) + e, 0.16, '#efd9b4', { y: 2.05 + (HC - 2.05) * q, n: 12 }); m.cil(0.5, 0.66, 0.34, '#94412f', { y: HC + 0.12, n: 12 }).cil(0.72, 0.72, 0.14, '#efd9b4', { y: HC + 0.34, n: 12 }).cil(0.38, 0.38, 0.05, '#2b2228', { y: HC + 0.4, n: 12 });
  });
}
