// ── El mueble de música de los pinares, en el sitio y con la función de la rockola: un armario de laca con una linterna de papel que gira y echa sombras de flor. Este texto toma el lugar de `mueble` en rockola.js. ──
/** Laca roja con herrajes dorados, techito de alero levantado, una luna de papel al frente, campanitas de caña debajo y dos puertas abiertas a los lados. */
const LUNA = [1.42, 0.5];
function mueble() {
  const m = new Modelo(), v = new Modelo(), LACA = '#b5382a', LACA2 = '#8b271d', NEGRA = '#2f2027', ORO2 = '#dca544', PAPEL = '#fbeccb', [Y, R] = LUNA, F = 0.4;
  m.bloque(1.84, 0.16, 1, NEGRA, { y: 0.1, r: 0.05 }).bloque(1.66, 0.14, 0.88, LACA2, { y: 0.24, r: 0.04 });
  m.bloque(1.5, 1.76, 0.74, LACA, { y: 1.18, r: 0.05 });
  // Las cuatro esquinas, con sus cantoneras.
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.bloque(0.13, 1.8, 0.13, NEGRA, { x: 0.74 * x, y: 1.18, z: 0.36 * z, r: 0.03 });
  for (const x of [-1, 1]) for (const y of [0.42, 1.98]) m.bloque(0.2, 0.18, 0.05, ORO2, { x: 0.7 * x, y, z: F + 0.04, r: 0.02 });
  // El techito: dos aguas curvas de pizarra, con la orilla dorada y las puntas arriba.
  for (const l of [-1, 1]) for (const [x0, y0, x1, y1] of [[0, 2.5, 0.5, 2.3], [0.48, 2.31, 0.92, 2.2], [0.9, 2.2, 1.14, 2.26]]) { const L = Math.hypot(x1 - x0, y1 - y0); m.bloque(L + 0.05, 0.09, 1.2, '#46536b', { x: (l * (x0 + x1)) / 2, y: (y0 + y1) / 2, rz: l * Math.atan2(y1 - y0, x1 - x0), r: 0.03 }); }
  m.cil(0.075, 0.075, 1.26, ORO2, { y: 2.54, rx: PI / 2, n: 10 }); for (const l of [-1, 1]) m.esfera(0.085, ORO2, { x: 1.17 * l, y: 2.29, z: 0.52, n: 9 });
  m.bloque(1.34, 0.12, 0.8, NEGRA, { y: 2.1, r: 0.03 });
  // La luna de papel, en su aro, con ocho varillas finas por encima.
  m.pon(new T.TorusGeometry(R + 0.06, 0.07, 8, 34), NEGRA, { y: Y, z: F + 0.02 }); m.pon(new T.TorusGeometry(R + 0.13, 0.025, 6, 34), ORO2, { y: Y, z: F + 0.02 });
  // Debajo, siete láminas de caña que suenan, de larga a corta, y su palito.
  m.bloque(1.24, 0.42, 0.06, NEGRA, { y: 0.58, z: F, r: 0.02 }); for (let i = 0; i < 7; i++) m.cil(0.05, 0.05, 0.36 - i * 0.026, i % 2 ? '#d9c06a' : '#c2a64e', { x: -0.48 + i * 0.16, y: 0.58, z: F + 0.06, n: 8 });
  // Las puertas, abiertas hacia atrás, con su papel.
  for (const l of [-1, 1]) m.en({ x: 0.8 * l, y: 1.22, z: F - 0.02, ry: -1.02 * l }, () => { m.bloque(0.62, 1.5, 0.05, NEGRA, { x: 0.31 * l, r: 0.02 }); for (const y of [-0.46, 0, 0.46]) m.bloque(0.48, 0.4, 0.07, PAPEL, { x: 0.31 * l, y, r: 0.02 }); });
  // Atrás, la tapa.
  m.bloque(1.2, 1.4, 0.04, LACA2, { y: 1.18, z: -F + 0.01, r: 0.02 });
  // Lo que alumbra: doce lucecitas alrededor de la luna, y la luna. En `hueso` va su lugar en la vuelta, de 0 a 1; −1, la luna.
  for (let i = 0; i < 12; i++) { const a = PI / 2 - (i / 12) * 2 * PI; v.hueso = i / 12; v.esfera(0.05, ['#ffd27a', '#ffb256', '#fff0c4'][i % 3], { x: cos(a) * (R + 0.05), y: Y + sin(a) * (R + 0.05), z: F + 0.1, n: 7 }); }
  v.hueso = -1;
  v.pon(new T.CircleGeometry(R, 32), '#ffffff', { y: Y, z: F + 0.015 });
  return [m, v];
}
