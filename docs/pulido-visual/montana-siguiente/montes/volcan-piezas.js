// Lo que comparten las piezas de los dos volcanes: teja, cal y madera; el portal del beneficio y su patio; la boca del tubo de lava.
let CON_CAFE = false;
const CAL = '#f7ecd9', ZOCALO = '#c4573a', MADERA = '#7a4a2e', TOLDO = ['#e2735a', '#fff1d6'];
/** Un techo de teja para verse de lejos: dos aguas acanaladas y su cumbrera. */
function techito(m, w, d, alto) {
  const T1 = ['#d2512f', '#e0653c', '#c44829', '#e97848'], n = Math.round(w / 0.42), a = 0.4, D = d / 2 + a, W = w + a, baja = (alto * a) / D;
  for (const s of [1, -1]) m.pon(...manta(4, n, (i, j) => [((0.5 - i / n) * W) * s, alto - (j / 3) * (alto + baja * 0.6) + (i % 2 ? 0.09 : -0.03), (j / 3) * D * s, T1[(i * 3 + j) % 4]]));
  for (const s of [1, -1]) m.pon(...manta(2, 1, (i, j) => [((i - 0.5) * W) * s, alto - 0.12 - j * (alto + baja * 0.6), j * D * s, '#8c4a33'])); // por debajo, su tabla
  for (const x of [-W / 2 + 0.05, W / 2 - 0.05]) { const f = new T.Shape(); f.moveTo(-D * 0.86, 0).lineTo(D * 0.86, 0).lineTo(0, alto * 0.94); m.pon(new T.ShapeGeometry(f), CAL, { x: x * 0.96, ry: x > 0 ? Math.PI / 2 : -Math.PI / 2 }); }
  m.cil(0.16, 0.16, W, '#b9432a', { y: alto + 0.06, rz: Math.PI / 2, n: 6 });
}
/** Una casa baja de cal con su zócalo, su tejado y, al frente, un corredor de columnas. */
function corredor(m, v, donde, { w = 9.6, d = 3, h = 3, sale = 2.2, columnas = 5, techo = 1.9 } = {}) {
  m.en(donde, () => {
    m.bloque(w, h, d, CAL, { y: h / 2, z: -d / 2, r: 0.06 }).bloque(w + 0.06, 0.6, d + 0.06, ZOCALO, { y: 0.3, z: -d / 2, r: 0.04 }).bloque(w + 0.5, 0.24, d + sale + 0.4, '#d99a70', { y: 0.06, z: (sale - d) / 2, r: 0.05 });
    for (let i = 0; i < columnas; i++) { const x = mezcla(-w / 2 + 0.3, w / 2 - 0.3, i / (columnas - 1)); m.cil(0.17, 0.2, h - 0.3, CAL, { x, y: h / 2, z: sale - 0.3, n: 9 }).bloque(0.52, 0.34, 0.52, ZOCALO, { x, y: 0.3, z: sale - 0.3, r: 0.04 }).bloque(0.5, 0.16, 0.5, MADERA, { x, y: h - 0.16, z: sale - 0.3, r: 0.03 }); }
    m.bloque(w, 0.2, 0.24, MADERA, { y: h + 0.02, z: sale - 0.3, r: 0.03 });
    for (const [x, k] of [[-w * 0.3, 1], [0, 0], [w * 0.3, 1]]) k ? m.bloque(1.2, 1.2, 0.12, MADERA, { x, y: h * 0.56, z: 0.02, r: 0.04 }) : m.bloque(1.5, 2.2, 0.12, '#2f7a6a', { x, y: 1.2, z: 0.02, r: 0.05 });
    m.en({ y: h + 0.1, z: (sale - d) / 2 }, () => techito(m, w + 0.8, d + sale + 0.7, techo, { semi: 9 }));
  });
  v.en(donde, () => { for (const x of [-w * 0.3, w * 0.3]) v.bloque(0.9, 0.9, 0.08, '#4c7f8a', { x, y: h * 0.56, z: 0.09, r: 0.03 }); });
}
/** El patio de secado: el embaldosado y el café tendido en eras, de más verde a más dorado. */
function patioDeSecado(m, x, y, z, w = 7, d = 3.6, ry = 0) {
  m.en({ x, y, z, ry, rx: 0.13 }, () => {
    m.bloque(w, 3, d, '#cfa27c', { y: -1.3, r: 0.05 }).bloque(w + 0.3, 0.2, 0.22, CAL, { y: 0.2, z: d / 2, r: 0.04 });
    // El café lo pone el pueblo (montes/volcan-pueblo.js: cafe), para que de noche y con lluvia también se tape; sin él, cuatro cuadros lisos.
    const n = 4, E = ['#b5342a', '#c98446', '#dfb668', '#f1e2b6']; for (let i = 0; i < n; i++) CON_CAFE ? m.bloque(w / n - 0.12, 0.04, d - 0.5, '#d8a97c', { x: ((i + 0.5) / n - 0.5) * w, y: 0.2, r: 0.02 }) : m.bloque(w / n - 0.4, 0.12, d - 0.7, E[i], { x: ((i + 0.5) / n - 0.5) * w, y: 0.25, r: 0.05 });
  });
}
/** La boca de un tubo de lava: el arco de la colada que se enfrió, con su labio, y adentro una luz tibia. */
function bocaDeLava(m, ha, c, ry, R = 2.6, tonos = ['#4a3f44', '#7d6a68']) {
  m.en({ x: c[0], y: c[1], z: c[2], ry }, () => {
    for (const [r, g, z, k] of [[R * 1.12, R * 0.34, -0.5, 0], [R * 0.9, R * 0.22, 0.1, 1]]) { const q = new T.TorusGeometry(r, g, 8, 26, Math.PI + 0.7), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)), f = 1 + (ruido(a * 2.3 + k * 5, p.getZ(i) * 1.6 + 3) - 0.5) * 0.24; p.setXY(i, p.getX(i) * f, p.getY(i) * f * 1.1); } m.pon(tallada(q), k ? [tonos[1], '#a08a82'] : tonos, { y: R * 0.42, z, rz: -0.35 }); }
    m.pon(new T.CylinderGeometry(R * 0.86, R * 0.8, 2.6, 22, 4, true).rotateX(Math.PI / 2).scale(-1, 1, 1), '#2c2024', { y: R * 0.46, z: -0.4 }).pon(new T.CircleGeometry(R * 0.9, 22), ['#a85c30', '#2a1a1e'], { y: R * 0.46, z: -0.3 });
  });
  ha.push([c[0] + Math.sin(ry) * 0.5, c[1] + R * 0.5, c[2] + Math.cos(ry) * 0.5, R * 1.5]);
}
