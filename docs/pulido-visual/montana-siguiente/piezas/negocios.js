// ── Los negocios y las casas que llegan con cada etapa. Este texto entra en calles.js; medidas del valle (un oso, 3.5). ──
const TEJAS_DE = { barro: [undefined, '#a83c2a'], lila: [['#7a5aa0', '#6c4e92', '#8a6ab0', '#614585', '#9a7ac0'], '#4e3770'], cafe: [TEJAS.cafe, ORILLAS.cafe], pino: [TEJAS.pino, ORILLAS.pino], azul: [['#3f6fa0', '#376291', '#4a7db0', '#2f5682', '#5a8cbd'], '#27486d'] };
function local(m, { w = 5.2, h = 3, d = 4.2, alto = 1.9, color, zoc, tejas = 'barro', semi = 1 }) {
  cuerpo(m, w, h, d, alto, color, zoc);
  m.caja(w + 0.1, 3, d + 0.1, '#a89f8d', { y: -1.5 });
  const [tonos, orilla] = TEJAS_DE[tejas];
  m.en({ y: h - 0.02 }, () => tejado(m, w, d, alto, { semi, tonos, orilla }));
}
/** Un letrero redondo colgado de su brazo de hierro, delante de la fachada. */
function redondel(m, x, y, z, r, fondo, dentro) {
  m.cil(r, r, 0.16, MADC, { x, y, z, rx: PI / 2, n: 34 }).cil(r * 0.86, r * 0.86, 0.2, fondo, { x, y, z, rx: PI / 2, n: 34 });
  m.en({ x, y, z: z + 0.12 }, () => dentro(r));
}
const NEGOCIO = {
  costura(m, v, h, hal, az) {
    const F = 2.1;
    local(m, { color: '#c9addf', zoc: '#6c4a94', tejas: 'lila', semi: 4 });
    puerta(m, -1.5, F, 1.05, 2, '#8a5230', { enArco: true });
    ventana(m, v, 1.1, 1.75, F + 0.01, 2.1, 1.5, CREMA);
    toldo(m, 1.1, 3.0, F, 2.7, 0.95, ['#8f6bb8', CREMA]);
    // El maniquí con su vestido, afuera, y dos rollos de tela.
    m.en({ x: 3.0, z: F + 0.9 }, () => m.cil(0.06, 0.06, 0.8, MADO, { y: 0.4, n: 8 }).cil(0.34, 0.4, 0.08, MADO, { y: 0.04, n: 16 }).torno([[0, 0.7], [0.62, 0.72], [0.4, 1.3], [0.27, 1.55], [0.38, 1.95], [0.3, 2.2], [0.1, 2.3], [0, 2.3]], '#f58aa2', { n: 24 }).torno([[0.62, 0.72], [0.66, 0.78], [0.6, 0.86]], CREMA, { n: 24 }).esfera(0.1, MADO, { y: 2.38, n: 10 }));
    for (const [x, c, r] of [[-3.0, '#ffcf4d', 0.12], [-3.45, '#5fa8dc', -0.06]]) m.cil(0.2, 0.2, 1.7, c, { x, y: 0.86, z: F + 0.2, rz: r, n: 16 });
    redondel(m, -1.5, 3.2, F + 0.5, 0.62, '#f58aa2', () => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.esfera(0.09, '#7a3b4b', { x: a * 0.16, y: b * 0.16, sz: 0.5, n: 10 }); });
    hal.push([1.1, 1.8, F + 1, 2.6]);
  },
  relojeria(m, v, h, hal) {
    const F = 1.9;
    local(m, { w: 4, h: 5.4, d: 3.8, alto: 1.7, color: '#f0dfb8', zoc: '#6b4a34', tejas: 'cafe', semi: 7 });
    puerta(m, 0, F, 1.1, 2.05, '#5b2a22', { enArco: true });
    for (const s of [-1, 1]) ventana(m, v, s * 1.35, 1.6, F + 0.01, 0.75, 1.05, CREMA);
    m.bloque(4.2, 0.22, 0.5, '#6b4a34', { y: 2.75, z: F + 0.1, r: 0.05 });
    m.cil(1.16, 1.16, 0.2, '#6b4a34', { y: 4.1, z: F + 0.06, rx: PI / 2, n: 40 }).cil(1.02, 1.02, 0.1, ORO, { y: 4.1, z: F + 0.15, rx: PI / 2, n: 40 });
    v.cil(0.93, 0.93, 0.06, '#fff6df', { y: 4.1, z: F + 0.2, rx: PI / 2, n: 40 });
    for (let i = 0; i < 12; i++) m.bloque(0.06, i % 3 ? 0.12 : 0.22, 0.05, '#3a2430', { x: Math.sin(i * 0.5236) * 0.76, y: 4.1 + cos(i * 0.5236) * 0.76, z: F + 0.25, rz: -i * 0.5236, r: 0.01 });
    m.bloque(0.09, 0.5, 0.05, '#3a2430', { x: -0.17, y: 4.26, z: F + 0.27, rz: 0.9, r: 0.02 }).bloque(0.07, 0.72, 0.05, '#3a2430', { x: 0.24, y: 4.34, z: F + 0.29, rz: -0.75, r: 0.02 }).esfera(0.09, ROJO, { y: 4.1, z: F + 0.3, n: 10 });
    hal.push([0, 4.1, F + 0.8, 3]);
  },
  carpinteria(m, v, h, hal, az) {
    const F = 2.3, W = 6;
    m.caja(W + 0.1, 3, 4.7, '#a89f8d', { y: -1.5 }).bloque(W, 0.16, 4.6, '#b98a54', { y: 0.06, r: 0.03 });
    for (let i = 0; i < 16; i++) m.bloque(W / 16 - 0.03, 3.1, 0.14, ['#c98a4a', '#b97b3e', '#d39a5b'][i % 3], { x: -W / 2 + ((i + 0.5) * W) / 16, y: 1.55, z: -2.2, r: 0.02 });
    for (const s of [-1, 1]) for (let i = 0; i < 11; i++) m.bloque(0.14, 3.1, 0.39, ['#b97b3e', '#c98a4a'][i % 2], { x: (s * W) / 2, y: 1.55, z: -2.05 + i * 0.41, r: 0.02 });
    for (const x of [-W / 2, W / 2]) m.bloque(0.34, 3.1, 0.34, MADO, { x, y: 1.55, z: F, r: 0.05 });
    m.bloque(W + 0.5, 0.36, 0.36, MADO, { y: 3.05, z: F, r: 0.05 });
    m.en({ y: 3.08 }, () => tejado(m, W, 4.6, 1.9, { semi: 9 }));
    // Adentro: el banco, tablas en pie y una silla a medio hacer. Afuera, la pila de tablas.
    m.bloque(3, 0.18, 1.1, '#d39a5b', { x: -0.9, y: 1.15, z: -0.4, r: 0.04 });
    for (const a of [-2.2, 0.4]) for (const b of [-0.8, 0]) m.bloque(0.18, 1.1, 0.18, '#8a5a34', { x: a, y: 0.6, z: b, r: 0.03 });
    m.bloque(0.7, 0.3, 0.3, '#5f7f95', { x: -1.7, y: 1.4, z: -0.3, r: 0.05 }).bloque(1.7, 0.08, 0.32, '#f0cf96', { x: -0.4, y: 1.29, z: -0.4, ry: 0.2, r: 0.02 });
    for (let i = 0; i < 5; i++) m.bloque(0.34, 2.5 - (i % 2) * 0.4, 0.09, i % 2 ? '#e0b070' : '#d39a5b', { x: 1.5 + i * 0.36, y: 1.3 - (i % 2) * 0.2, z: -1.8, rx: -0.1, r: 0.02 });
    m.en({ x: 1.9, y: 0.14, z: 1 }, () => { m.bloque(0.8, 0.1, 0.8, '#e0b070', { y: 0.72, r: 0.03 }).bloque(0.8, 0.5, 0.09, '#e0b070', { y: 1.3, z: -0.36, r: 0.03 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.1, b < 0 ? 1.5 : 0.7, 0.1, '#c98a4a', { x: a * 0.34, y: b < 0 ? 0.76 : 0.35, z: b * 0.34, r: 0.02 }); });
    for (let f = 0; f < 4; f++) for (let i = 0; i < 3 - (f > 2); i++) m.bloque(0.3, 0.14, 2.4, ['#d9a561', '#c98a4a', '#e6bb7c'][(i + f) % 3], { x: 3.65 + i * 0.33 + (f % 2) * 0.05, y: 0.08 + f * 0.15, z: 1.2 + (f % 2) * 0.1, r: 0.02 });
    redondel(m, 0, 4.05, F + 0.72, 0.74, '#3f6d8f', () => m.cil(0.07, 0.07, 0.86, '#f0cf96', { y: -0.08, rz: 0.6, n: 10 }).bloque(0.6, 0.27, 0.12, '#dfe6ea', { x: -0.2, y: 0.24, rz: 0.6, r: 0.04 }));
    m.bloque(0.12, 0.5, 0.12, MADO, { y: 3.3, z: F + 0.6, r: 0.02 });
    hal.push([0, 2.2, 0.8, 3.4]);
  },
  heladeria(m, v, h, hal) {
    const F = 1.6;
    m.caja(4.2, 3, 3.3, '#a89f8d', { y: -1.5 }).bloque(4.1, 1.35, 3.2, '#8fd9c8', { y: 0.68, r: 0.12 }).bloque(4.3, 0.18, 3.5, CREMA, { y: 1.42, r: 0.06 });
    for (let i = 0; i < 9; i++) if (i % 2) m.bloque(0.42, 1.2, 0.06, CREMA, { x: -1.76 + i * 0.44, y: 0.68, z: F + 0.02, r: 0.02 });
    for (const x of [-1.85, 1.85]) for (const z of [-1.4, 1.4]) m.cil(0.09, 0.09, 2.1, CREMA, { x, y: 2.4, z, n: 12 });
    m.bloque(3.8, 2, 0.14, '#ffd1dc', { y: 2.4, z: -1.45, r: 0.04 });
    v.bloque(3.2, 0.12, 0.12, '#fff0cc', { y: 3.2, z: 1.2, r: 0.04 });
    // Las cubetas de colores en el mostrador.
    ['#ffb3c7', '#fff3d6', '#8a5a3c', '#bfe6a0', '#ffd23d'].forEach((c, i) => m.cil(0.3, 0.26, 0.24, '#dfe6ea', { x: -1.4 + i * 0.7, y: 1.6, z: 0.9, n: 20 }).esfera(0.27, c, { x: -1.4 + i * 0.7, y: 1.72, z: 0.9, sy: 0.5, n: 18 }));
    m.bloque(4.5, 0.34, 3.7, '#e9738c', { y: 3.5, r: 0.12 });
    toldo(m, 0, 3.5, F + 0.2, 4.3, 1.05, ['#e9738c', CREMA]);
    // El cono grande del techo.
    m.torno([[0, 3.62], [0.16, 3.66], [0.86, 5.6], [0.92, 5.74], [0, 5.74]], (x, y, z) => ((Math.floor(Math.atan2(z, x) * 3.2 + y * 3.4) + Math.floor(Math.atan2(z, x) * 3.2 - y * 3.4)) % 2 ? '#e0a457' : '#c98538'), { n: 40 });
    m.esfera(1.02, '#ffb3c7', { y: 6.2, sy: 0.92, n: 30 }).esfera(0.88, '#fff3d6', { x: -0.06, y: 7.4, n: 28 }).esfera(0.26, ROJO, { x: 0.05, y: 8.35, n: 16 });
    for (let i = 0; i < 7; i++) m.esfera(0.24, '#ffb3c7', { x: cos(i * 0.9) * 0.86, y: 5.66 - (i % 2) * 0.12, z: sin(i * 0.9) * 0.86, sy: 1.3, n: 12 });
    hal.push([0, 2.6, F + 0.8, 3.2]);
  },
  floristeria(m, v, h, hal, az) {
    const F = 2.1;
    local(m, { color: '#fbeedb', zoc: '#3f8f5a', tejas: 'pino', semi: 5 });
    puerta(m, 1.6, F, 1.05, 2, '#3f8f5a', { enArco: true });
    ventana(m, v, -0.9, 1.75, F + 0.01, 2.6, 1.5, CREMA);
    toldo(m, -0.9, 3.0, F, 3.2, 1, ['#3f8f5a', CREMA]);
    m.bloque(3.4, 0.16, 0.7, MADC, { x: -0.9, y: 0.72, z: F + 0.75, r: 0.04 }).bloque(3.4, 0.16, 0.7, MADC, { x: -0.9, y: 0.24, z: F + 1.35, r: 0.04 });
    for (const x of [-2.4, 0.6]) m.bloque(0.12, 0.7, 0.5, MADO, { x, y: 0.35, z: F + 0.75, r: 0.02 });
    const P = [['#ff93c4', '#ffd86b', '#ffffff'], ['#f0574a', '#ffb35c', '#ffd86b'], ['#b98ae0', '#f7a6c8', '#ffffff'], ['#ffd86b', '#ffffff', '#ff8f7a']];
    for (let f = 0; f < 2; f++) for (let i = 0; i < 5; i++) { const x = -2.2 + i * 0.65, y = f ? 0.32 : 0.8, z = F + (f ? 1.35 : 0.75); m.torno([[0, 0], [0.19, 0], [0.25, 0.34], [0.2, 0.36], [0, 0.32]], '#c9673a', { x, y, z, n: 16 }); mata(m, x, y + 0.34, z, 0.62, az, P[(i + f) % 4], 7); }
    for (const x of [2.9, -3.1]) maceta(m, x, 0, F + 0.8, 1.3, az);
    redondel(m, 1.6, 3.2, F + 0.5, 0.6, '#ffd1dc', () => { for (let i = 0; i < 5; i++) m.esfera(0.17, '#ef5a7a', { x: Math.sin(i * 1.257) * 0.23, y: cos(i * 1.257) * 0.23, sz: 0.5, n: 12 }); m.esfera(0.13, ORO, { z: 0.06, n: 12 }); });
    hal.push([-0.9, 1.9, F + 1, 2.8]);
  },
  clinica(m, v, h, hal, az) {
    const F = 2.1;
    local(m, { w: 6, color: '#f4f8f6', zoc: '#1f8f8c', tejas: 'pino', semi: 6 });
    puerta(m, 0, F, 1.5, 2.1, '#1f8f8c', {});
    for (const s of [-1, 1]) { ventana(m, v, s * 2, 1.7, F + 0.01, 1.1, 1.1, CREMA); maceta(m, s * 1.15, 0, F + 0.5, 0.95, az); }
    m.bloque(2.4, 0.16, 1.2, '#dfe9e6', { y: 2.5, z: F + 0.55, r: 0.05 });
    for (const s of [-1, 1]) m.cil(0.07, 0.07, 2.5, '#dfe9e6', { x: s * 1.05, y: 1.25, z: F + 1.05, n: 10 });
    redondel(m, 0, 3.45, F + 0.62, 0.72, '#ffffff', () => m.bloque(0.84, 0.28, 0.1, '#2fa36b', { r: 0.03 }).bloque(0.28, 0.84, 0.1, '#2fa36b', { r: 0.03 }));
    hal.push([0, 2, F + 1, 2.8]);
  },
  bomberos(m, v, h, hal) {
    const F = 2.2;
    local(m, { w: 5.6, h: 3.4, d: 4.4, color: '#d9573f', zoc: '#7d2c20', tejas: 'cafe', semi: 8 });
    // El portón, con el camioncito asomado.
    m.bloque(3.5, 2.7, 0.18, CREMA, { x: 0.5, y: 1.4, z: F, r: 0.05 }).caja(3.1, 2.5, 0.14, '#2a1c1e', { x: 0.5, y: 1.26, z: F + 0.06 });
    const los2 = (q, f) => m.en(q, () => v.en(q, f));
    los2({ x: 0.5, z: F + 0.5 }, () => {
      m.bloque(2.3, 1.05, 2.2, '#e8452f', { y: 0.95, r: 0.16 }).bloque(2.1, 0.8, 1.2, '#e8452f', { y: 1.75, z: 0.2, r: 0.14 }).bloque(1.8, 0.56, 0.1, '#bfe3ee', { y: 1.8, z: 0.82, r: 0.05 }).bloque(2.4, 0.24, 0.16, CREMA, { y: 0.62, z: 1.1, r: 0.05 });
      for (const s of [-1, 1]) { m.cil(0.42, 0.42, 0.34, '#23262e', { x: s * 0.95, y: 0.42, z: 0.6, rz: PI / 2, n: 22 }).cil(0.2, 0.2, 0.38, CREMA, { x: s * 0.95, y: 0.42, z: 0.6, rz: PI / 2, n: 16 }); v.esfera(0.16, '#fff0b8', { x: s * 0.78, y: 1.02, z: 1.1, n: 14 }); }
      v.bloque(0.5, 0.2, 0.3, '#ffb03a', { y: 2.26, z: 0.2, r: 0.06 });
    });
    // La torre con su campana.
    los2({ x: -3.4, z: 0.6 }, () => {
      m.caja(2.1, 9.6, 2.1, '#c94a34', { y: 3.3 }).bloque(2.4, 0.3, 2.4, CREMA, { y: 8.1, r: 0.06 }).bloque(2.3, 0.26, 2.3, CREMA, { y: 5.7, r: 0.06 });
      for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.24, 1.6, 0.24, CREMA, { x: a * 0.9, y: 9, z: b * 0.9, r: 0.04 });
      m.pon(new T.ConeGeometry(1.9, 1.5, 4, 1), '#7a3d33', { y: 10.5, ry: PI / 4 }).torno([[0, 0.72], [0.14, 0.7], [0.3, 0.4], [0.36, 0.12], [0.5, 0], [0.42, 0], [0, 0.1]], ORO, { y: 8.7, n: 22 });
      ventana(m, v, 0, 6.9, 1.06, 0.8, 1.05, CREMA);
      ventana(m, v, 0, 3.9, 1.06, 0.8, 1.05, CREMA);
    });
    hal.push([0.5, 1.6, F + 1.6, 3], [-3.4, 9, 1.4, 2.6]);
  },
  radio(m, v, h, hal) {
    const F = 1.9;
    local(m, { w: 4.6, h: 2.9, d: 3.8, color: '#8a84dc', zoc: '#3d3a7a', tejas: 'azul', semi: 3 });
    puerta(m, -1.1, F, 1, 1.95, '#ff8f5a', { enArco: true });
    ventana(m, v, 0.95, 1.65, F + 0.01, 1.5, 1.15, CREMA);
    // La antena, con sus anillos.
    const P = (a, y) => [2.9 + cos(a) * mezcla(0.85, 0.08, y / 10), y, -0.6 + sin(a) * mezcla(0.85, 0.08, y / 10)];
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.4; m.tubo([P(a, -0.5), P(a, 10)], 0.07, '#e8e2d2', { n: 7, tramos: 2 }); for (let i = 0; i < 9; i++) m.tubo([P(a, i * 1.1), P(a + 2.094, (i + 1) * 1.1)], 0.035, i % 2 ? ROJO : '#e8e2d2', { n: 5, tramos: 1 }).tubo([P(a, i * 1.1), P(a + 2.094, i * 1.1)], 0.03, '#e8e2d2', { n: 5, tramos: 1 }); }
    m.cil(0.05, 0.05, 1.4, '#e8e2d2', { x: 2.9, y: 10.6, z: -0.6, n: 8 });
    v.esfera(0.2, '#ff6a4a', { x: 2.9, y: 11.4, z: -0.6, n: 14 });
    for (const [r, y] of [[0.62, 9.3], [0.9, 8.3]]) m.pon(new T.TorusGeometry(r, 0.05, 8, 34), ORO, { x: 2.9, y, z: -0.6, rx: PI / 2 });
    redondel(m, 0.95, 3.2, F + 0.5, 0.58, '#ff8f5a', () => { m.esfera(0.16, CREMA, { y: 0.12, sz: 0.6, n: 14 }).bloque(0.1, 0.34, 0.08, CREMA, { y: -0.16, r: 0.03 }); });
    hal.push([2.9, 11.4, -0.4, 3.2], [0.95, 1.7, F + 0.9, 2.2]);
  },
  familia(m, v, h, hal, az) {
    const F = 2.1;
    local(m, { color: '#8fd6cf', zoc: '#2f8f9a', semi: 2 });
    puerta(m, 0, F, 1.05, 2, '#e85d75', { enArco: true });
    for (const s of [-1, 1]) balcon(m, v, s * 1.65, 1.75, F + 0.01, 0.95, 0.95, CREMA, az);
    // El tendedero con la ropita del bebé.
    for (const x of [3.2, 6.2]) m.bloque(0.16, 2.7, 0.16, MADC, { x, y: 1.35, z: F - 0.2, r: 0.03 });
    m.tubo([[3.2, 2.55, F - 0.2], [4.7, 2.32, F - 0.2], [6.2, 2.55, F - 0.2]], 0.025, CREMA, { n: 5, tramos: 12 });
    [['#ffd86b', 3.75], ['#e85d75', 4.5], ['#5fa8dc', 5.2]].forEach(([c, x]) => m.bloque(0.42, 0.5, 0.07, c, { x, y: 2.08, z: F - 0.2, r: 0.04 }).bloque(0.2, 0.2, 0.07, c, { x: x - 0.28, y: 2.2, z: F - 0.2, rz: 0.4, r: 0.04 }).bloque(0.2, 0.2, 0.07, c, { x: x + 0.28, y: 2.2, z: F - 0.2, rz: -0.4, r: 0.04 }));
    for (const s of [-1, 1]) maceta(m, s * 1, 0, F + 0.5, 0.9, az);
    hal.push([0, 1.9, F + 0.9, 2.6]);
  },
  /** Una casa cualquiera, de su color. */
  casa(m, v, h, hal, az, color = '#f2bd4c', zoc = '#b0683a', tejas = 'barro', semi = 2) {
    const F = 2.1;
    local(m, { color, zoc, tejas, semi });
    puerta(m, semi % 2 ? 0 : -1.4, F, 1, 1.9, semi % 3 ? '#8a5230' : TEAL, { enArco: semi % 2 === 0 });
    for (const x of semi % 2 ? [-1.65, 1.65] : [0.2, 1.7]) ventana(m, v, x, 1.7, F + 0.01, 0.95, 0.95, CREMA);
    hal.push([0, 1.8, F + 0.9, 2.4]);
  },
};
export function negocio(cual, ...mas) {
  const m = new Modelo(), v = new Modelo(), h = new Modelo(), hal = [], G = new T.Group();
  NEGOCIO[cual](m, v, h, hal, semilla(cual.length * 7), ...mas);
  G.add(arma(m, v), halos(hal, '#ffb04a', 0.7));
  return G;
}
/** Todo el barrio en una sola pieza: por muchas casas que lleve, son tres llamadas de dibujo. Cada casa: [cuál, x, z, giro, ...lo suyo]. */
export function barrio(...casas) {
  const m = new Modelo(), v = new Modelo(), h = new Modelo(), hal = [], G = new T.Group();
  for (const [cual, x, z, ry, ...mas] of casas) {
    const y = altura(x, z), mios = [], q = { x, y, z, ry };
    m.en(q, () => v.en(q, () => NEGOCIO[cual](m, v, h, mios, semilla(cual.length * 7), ...mas)));
    for (const [a, b, c, r] of mios) hal.push([x + a * cos(ry) + c * sin(ry), y + b, z - a * sin(ry) + c * cos(ry), r]);
  }
  G.add(arma(m, v), halos(hal, '#ffb04a', 0.7));
  return G;
}
/** Un ramal de escalones de piedra que sube por la ladera entre dos puntos del valle. */
export function gradas(puntos) {
  const m = new Modelo(), c = new T.CatmullRomCurve3(puntos.map(([x, z]) => new T.Vector3(x, 0, z))), n = Math.round(c.getLength() / 0.8), G = new T.Group();
  for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n); m.bloque(1.7, 0.36, 0.72, i % 2 ? '#e3d3ad' : '#d3c19a', { x: p.x, y: altura(p.x, p.z) - 0.02, z: p.z, ry: Math.atan2(t.x, t.z), r: 0.07 }); }
  G.add(arma(m, new Modelo()));
  return G;
}
/** La tarima de la foto de todos: tres escalones de madera de `w` metros. */
export function tarima(w = 30) {
  const m = new Modelo(), y = altura(-30, 116);
  [[0, 1.45], [1, 3]].forEach(([i, h]) => {
    m.bloque(w, h + 3, 3.4, i ? '#b98a56' : '#c79a64', { y: h / 2 - 1.5, z: -3.4 - i * 3.4, r: 0.08 });
    for (let k = 0; k < 4; k++) m.bloque(w + 0.1, 0.12, 0.72, k % 2 ? '#d3aa74' : '#c99c64', { y: h + 0.02, z: -2.1 - i * 3.4 - k * 0.84, r: 0.05 });
  });
  return arma(m, new Modelo());
}
/** El árbol del libro: se siembra en el primer aniversario y crece con los años. `k`: su talla. */
export function arbolLibro(k = 1, banca = false) {
  const G = new T.Group(), a = new T.Mesh(florido(), mate({ color: '#ffa8d2' })), m = new Modelo();
  a.scale.setScalar(k); a.castShadow = true;
  // Su corralito de piedras y la placa.
  for (let i = 0; i < 16; i++) { const g = (i / 16) * PI * 2, r = 0.9 + k * 0.35; m.esfera(0.24, i % 2 ? '#cfc4ae' : '#b9ad96', { x: Math.cos(g) * r, y: 0.08, z: Math.sin(g) * r, sy: 0.7, n: 8 }); }
  m.en({ x: 0, z: 1.5 + k * 0.35 }, () => { m.cil(0.06, 0.06, 0.7, MADO, { y: 0.35, n: 8 }); m.bloque(1.1, 0.62, 0.1, '#e7b04a', { y: 0.95, rx: -0.25, r: 0.05 }); });
  if (k < 1.2) m.cil(0.05, 0.05, 2.2, MADC, { x: 0.42, y: 1.1, n: 8 });
  if (banca) m.en({ x: 4.4, z: 0.7 }, () => { m.bloque(3, 0.16, 0.95, '#b7793f', { y: 0.8, r: 0.05 }).bloque(3, 0.7, 0.14, '#b7793f', { y: 1.4, z: -0.45, rx: -0.12, r: 0.05 }); for (const x of [-1.2, 1.2]) m.bloque(0.16, 0.8, 0.8, '#26364a', { x, y: 0.4, r: 0.04 }); });
  G.add(a, arma(m, new Modelo()));
  return G;
}
/** Matas y arbolitos que cierran la punta de la plaza: cada uno, [x, z, tamaño]. */
export function setos(...l) {
  const m = new Modelo(), G = new T.Group(), V = [['#3f6d45', '#74a355'], ['#4a7a42', '#86b05c'], ['#2f6a44', '#5f9a55']];
  l.forEach(([x, z, k], i) => { const y = altura(x, z); [[0, 0.9, 0, 1.2], [-1.1, 0.6, 0.3, 0.9], [1.1, 0.65, 0.1, 0.95], [0.3, 0.5, 0.9, 0.8]].forEach(([a, b, c, r], j) => follaje(m, x + a * k, y + b * k, z + c * k, r * k, V[(i + j) % 3], i + j)); });
  const g = new T.Mesh(m.geometria(), hojasMate({ seco: 0.4 }));
  g.castShadow = g.receiveShadow = true;
  G.add(g);
  return G;
}
