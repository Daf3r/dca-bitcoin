// ── El organillo del puerto, en el sitio y con la función de la rockola: una caja de música de disco, de las de barco. Este texto toma el lugar de `mueble` en rockola.js. ──
/** Mueble de caoba y laca con cantos de latón, un ojo de buey por donde se ve girar el disco agujereado, su manivela y la bocina grande arriba. Lo que alumbra son los foquitos del ojo de buey. */
const OJO = [1.16, 0.47];
function mueble() {
  const m = new Modelo(), v = new Modelo(), LACA = '#1f6f78', LACA2 = '#185a63', CAOBA = '#7d3a22', LATON = '#e6b04a', LATON2 = '#b9822f', ROJA = '#c4392c', [Y, R] = OJO, F = 0.42;
  // El zócalo, atado a la cubierta con un cabo, y la caja.
  m.bloque(1.86, 0.2, 1.06, CAOBA, { y: 0.14, r: 0.05 }).bloque(1.7, 0.1, 0.94, LATON2, { y: 0.27, r: 0.03 });
  for (const x of [-0.8, 0.8]) for (const z of [-0.42, 0.42]) m.cil(0.1, 0.08, 0.1, '#2c1712', { x, y: 0.05, z, n: 9 });
  m.bloque(1.56, 1.5, 0.8, LACA, { y: 1.06, r: 0.05 }).bloque(1.74, 0.14, 0.98, CAOBA, { y: 1.86, r: 0.05 }).bloque(1.3, 0.12, 0.74, LACA2, { y: 1.98, r: 0.04 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.cil(0.075, 0.075, 1.5, CAOBA, { x: 0.76 * x, y: 1.06, z: 0.38 * z, n: 8 }).esfera(0.095, LATON, { x: 0.76 * x, y: 0.4, z: 0.38 * z, n: 8 }).esfera(0.095, LATON, { x: 0.76 * x, y: 1.72, z: 0.38 * z, n: 8 });
  // El frente: filete de latón, el ojo de buey con sus pernos, y a los lados dos hileras de lengüetas.
  for (const y of [0.42, 1.72]) m.bloque(1.3, 0.05, 0.05, LATON, { y, z: F, r: 0.02 });
  m.pon(new T.TorusGeometry(R + 0.05, 0.075, 8, 30), LATON, { y: Y, z: F + 0.02 });
  for (let i = 0; i < 4; i++) { const a = 0.785 + i * 1.571; m.cil(0.075, 0.06, 0.09, LATON2, { x: cos(a) * (R + 0.17), y: Y + sin(a) * (R + 0.17), z: F + 0.02, rx: PI / 2, n: 8 }); }
  // Atrás, la tapa con sus tablillas.
  m.bloque(1.2, 1.2, 0.04, CAOBA, { y: 1.06, z: -F + 0.01, r: 0.02 }); for (let i = 0; i < 5; i++) m.bloque(0.94, 0.07, 0.05, '#4c2114', { y: 0.68 + i * 0.19, z: -F - 0.01, r: 0.02 });
  // La manivela, a la derecha.
  m.cil(0.1, 0.1, 0.12, LATON, { x: 0.88, y: 1.02, rz: PI / 2, n: 10 }).cil(0.035, 0.035, 0.3, LATON2, { x: 1, y: 1.02, rz: PI / 2, n: 7 }).bloque(0.06, 0.46, 0.08, LATON2, { x: 1.13, y: 1.2, r: 0.02 }).cil(0.06, 0.07, 0.2, ROJA, { x: 1.25, y: 1.4, rz: PI / 2, n: 8 });
  // La bocina: sale del mueble, se dobla y se abre hacia la plaza, en gajos de dos colores.
  m.cil(0.2, 0.14, 0.12, LATON, { x: 0.3, y: 2.08, z: -0.12, n: 12 }).tubo([[0.3, 2.1, -0.12], [0.32, 2.42, -0.2], [0.2, 2.62, -0.16], [0.06, 2.64, 0.02]], 0.075, LATON2, { n: 8, tramos: 12 });
  m.en({ x: 0.04, y: 2.64, z: 0.02, ry: -0.22, rx: 1.42 }, () => {
    const P = [[0.08, 0], [0.13, 0.22], [0.23, 0.42], [0.4, 0.58], [0.62, 0.68], [0.7, 0.69]];
    for (let g = 0; g < 10; g++) { const c = g % 2 ? ROJA : '#fbeed3', a0 = (g / 10) * 2 * PI, L = new T.LatheGeometry(P.map(([r, y]) => new T.Vector2(r, y)), 3, a0, PI / 5), D2 = new T.LatheGeometry(P.map(([r, y]) => new T.Vector2(r - 0.018, y - 0.004)).reverse(), 3, a0, PI / 5); m.pon(L, g % 2 ? '#a02c22' : '#e4d2ab').pon(D2, c); }
    m.pon(new T.TorusGeometry(0.7, 0.035, 6, 30), LATON, { y: 0.69, rx: PI / 2 });
  });
  // Lo que alumbra: doce foquitos alrededor del ojo de buey, y el disco. En `hueso` va su lugar en la vuelta, de 0 a 1; −1, el disco.
  for (let i = 0; i < 12; i++) { const a = PI / 2 - (i / 12) * 2 * PI; v.hueso = i / 12; v.esfera(0.052, ['#ffc765', '#ffe2a0', '#ff9d4a'][i % 3], { x: cos(a) * (R + 0.05), y: Y + sin(a) * (R + 0.05), z: F + 0.09, n: 7 }); }
  v.hueso = -1;
  v.pon(new T.CircleGeometry(R, 32), '#ffffff', { y: Y, z: F + 0.015 });
  return [m, v];
}
