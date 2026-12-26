// Las piezas de la ceiba hueca: la casa del tronco caído, el corazón hueco con su ojo de agua, los nidos y la flor.
const { hueco, COPA, VENTANA, G: GAMBAS } = SUYO;
/** Una mota de algodón: un puñado de copos de tamaños distintos, no una bola. */
const mota = (m, x, y, z, s, k = 0) => { for (const [a, b, c, r] of [[0, 0, 0, 0.5], [0.42, -0.06, 0.12, 0.36], [-0.4, -0.04, 0.16, 0.38], [0.1, 0.26, 0.16, 0.34], [-0.14, 0.1, 0.42, 0.33], [0.24, -0.14, 0.4, 0.27]]) m.pon(new T.IcosahedronGeometry(1, 1), ['#efe4d6', '#ffffff'], { x: x + (k % 2 ? -a : a) * s, y: y + b * s, z: z + c * s, sx: r * s, sy: r * s * 0.86, sz: r * s }); };
/** Un capullo abierto: cinco gajos de cáscara y el algodón saliéndose. */
const capullo = (m, x, y, z, s, ry = 0) => m.en({ x, y, z, s, ry }, () => { for (let i = 0; i < 5; i++) { const a = (i / 5) * ARO; m.pon(new T.SphereGeometry(1, 7, 5), ['#7a4a26', '#b98246'], { x: Math.cos(a) * 0.46, y: -0.22, z: Math.sin(a) * 0.46, sx: 0.3, sy: 0.46, sz: 0.16, ry: -a + Math.PI / 2, rz: 0 }); } mota(m, 0, 0.12, 0, 1, 1); });
const canasto = (m, x, y, z, s, k) => { m.torno([[0, 0], [0.5, 0], [0.62, 0.34], [0.7, 0.74], [0.76, 0.8], [0.68, 0.84], [0.6, 0.7]], ['#9a6632', '#dcb26c'], { x, y, z, s, n: 14 }); for (const h of [0.24, 0.5]) m.pon(new T.TorusGeometry((0.58 + h * 0.16) * s, 0.035 * s, 4, 16), '#f0d193', { x, y: y + h * s, z, rx: Math.PI / 2 }); mota(m, x, y + 0.98 * s, z, 1.06 * s, k); };
/** 100 mil: donde se guarda el algodón de la ceiba. Va parada en el lomo de la raíz en arco, con sus canastos y sus madejas teñidas al sol, y se sube por una escalera colgada desde el camino. */
function casaDelAlgodon(m, v, ha, b, o) {
  tablado(m, { ...o, x: o.x + 0.2, z: o.z + 0.4 }, 5.4, { abre: 0.1 });
  for (const [x, z] of [[-4, 2.6], [4, 2.8], [-1.4, 4.2]]) m.tubo([[o.x + x, o.y - 0.4, o.z + z], [o.x + x * 0.5, o.y - 2.4, o.z + z * 0.45]], 0.2, CASTANO[2], { n: 6, tramos: 1 }); // los puntales
  const E = { x: o.x - 0.7, y: o.y + 0.1, z: o.z - 1.1, ry: 0.16, s: 1.36 };
  m.en(E, () => {
    for (let i = 0; i < 9; i++) m.caja(0.5, 2.9 + (i % 3) * 0.05, 0.24, ['#d9a768', '#c98f52', '#e3b878'][(i * 2) % 3], { x: -2.16 + i * 0.54, y: 1.46, z: 1.72 }); m.bloque(4.8, 2.9, 3.3, ['#a8733f', '#c98f52'], { y: 1.45, r: 0.05 }); for (const x of [-2.5, 2.5]) m.cil(0.2, 0.25, 3.3, CASTANO[2], { x, y: 1.6, z: 1.84, n: 8 });
    // El frontón, de tablas, con su ventana redonda; y el techo de tejamanil, a dos aguas hacia quien mira.
    for (let i = -3; i <= 3; i++) { const f = new T.Shape(), a = i * 0.6 - 0.3, b = a + 0.6, q = (x) => 2.18 - Math.abs(x) * 1.07, p = [[a, 0], [b, 0], [b, Math.max(0, q(b))], ...(i ? [] : [[0, q(0)]]), [a, Math.max(0, q(a))]]; f.setFromPoints(p.map((o) => new T.Vector2(...o))); m.pon(new T.ExtrudeGeometry(f, { depth: 0.2, bevelEnabled: false }), ['#e3b878', '#d2a05e'][(i + 8) & 1], { y: 2.88, z: 1.6 }); }
    for (const l of [-1, 1]) for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { const u = j * 0.6, x = l * (0.3 + u * 0.68), y = 5.24 - u * 0.74; m.en({ x, y, z: 1.95 - i * 0.78 - (j % 2) * 0.2, rz: -l * 0.82 }, () => m.caja(0.86, 0.15, 0.76, ['#5f8f3f', '#77a64a', '#4f7f3a', '#8ab552'][(i * 3 + j * 2 + (l > 0 ? 1 : 0)) & 3])); m.en({ x: l * 1.12, y: 4.27, z: 0, rz: -l * 0.827 }, () => m.caja(3.2, 0.16, 3.9, '#4b6f34')); }
    m.bloque(0.36, 0.2, 4.6, CASTANO[2], { y: 5.42, z: 0.1, r: 0.06 });
    m.pon(new T.TorusGeometry(0.46, 0.11, 7, 20), '#f3dcae', { y: 3.72, z: 1.84 });
    // La puerta, redonda por arriba, y la ventana con su maceta.
    m.pon(new T.CylinderGeometry(0.86, 0.86, 0.16, 20, 1, false, Math.PI / 2, Math.PI), '#f3dcae', { x: -1.05, y: 1.5, z: 1.86, rx: Math.PI / 2, ry: 0 }).bloque(1.72, 1.6, 0.16, '#f3dcae', { x: -1.05, y: 0.74, z: 1.86, r: 0.03 }).pon(new T.CylinderGeometry(0.66, 0.66, 0.2, 20), '#d9553b', { x: -1.05, y: 1.46, z: 1.9, rx: Math.PI / 2 }).bloque(1.32, 1.46, 0.2, '#d9553b', { x: -1.05, y: 0.74, z: 1.9, r: 0.03 }).esfera(0.1, '#ffce5a', { x: -0.62, y: 1.05, z: 2.06, n: 8 }); for (const x of [-0.3, 0, 0.3]) m.caja(0.04, 1.9, 0.02, '#b8402c', { x: -1.05 + x, y: 1.0, z: 2.01 });
    m.bloque(1.56, 1.24, 0.14, '#f3dcae', { x: 1.2, y: 1.72, z: 1.86, r: 0.04 }).bloque(1.7, 0.34, 0.4, '#a8623f', { x: 1.2, y: 0.98, z: 2.06, r: 0.05 }); for (let i = 0; i < 6; i++) m.esfera(0.17, i % 2 ? ['#4f9a48', '#ff9fca'] : ['#4f9a48', '#fff1df'], { x: 0.55 + i * 0.26, y: 1.24 + (i % 2) * 0.07, z: 2.1, n: 7 });
    // El tendedero de madejas: añil, coral, mostaza y natural.
    m.cil(0.08, 0.1, 2.9, CASTANO[1], { x: 4.0, y: 1.4, z: 2.0, n: 7 }).tubo([[2.5, 2.86, 1.95], [3.2, 2.66, 2.0], [4.0, 2.72, 2.0]], 0.05, '#f3e3b8', { n: 5, tramos: 6 }); ['#2f6fb0', '#e8593f', '#f2b63a'].forEach((q, i) => { const x = 2.82 + i * 0.42; for (const d of [-0.09, 0.09]) m.tubo([[x + d, 2.68, 2.0], [x + d * 1.7, 2.1, 2.04], [x + d * 1.2, 1.66, 2.02]], 0.085, q, { n: 6, tramos: 5 }); m.pon(new T.TorusGeometry(0.13, 0.05, 5, 10), '#fff1da', { x, y: 2.3, z: 2.04, rx: Math.PI / 2, sx: 1.4 }); });
  });
  v.en(E, () => { v.caja(1.26, 0.94, 0.1, '#ffd890', { x: 1.2, y: 1.74, z: 1.92 }); v.pon(new T.CylinderGeometry(0.4, 0.4, 0.1, 18), '#ffd890', { y: 3.72, z: 1.84, rx: Math.PI / 2 }); }); m.en(E, () => { m.caja(0.07, 1.0, 0.06, '#f3dcae', { x: 1.2, y: 1.74, z: 1.98 }).caja(1.3, 0.07, 0.06, '#f3dcae', { x: 1.2, y: 1.74, z: 1.98 }); });
  // Afuera, lo cosechado: tres canastos colmados, un saco abierto y una mata con sus capullos.
  canasto(m, o.x + 2.3, o.y + 0.16, o.z + 3.3, 1.5, 0); canasto(m, o.x + 0.5, o.y + 0.16, o.z + 3.9, 1.16, 1); canasto(m, o.x - 3.9, o.y + 0.16, o.z + 2.5, 1.3, 1);
  for (const [x, y, z, s, r] of [[-5.5, 1.5, -0.4, 0.86, 0.4], [-5.1, 2.7, -0.9, 0.96, -0.3], [-6.0, 3.6, -1.0, 0.8, 0.2]]) { m.tubo([[o.x - 5.5, o.y - 0.6, o.z - 1], [o.x + x * 0.98, o.y + y * 0.5, o.z + z - 0.3], [o.x + x, o.y + y - 0.3, o.z + z]], 0.09, '#7a5a34', { n: 5, tramos: 4 }); capullo(m, o.x + x, o.y + y, o.z + z, s, r); }
  for (const [y, k] of [[-0.25, 0], [-2.2, 1]]) m.tubo([[o.x - 3.6 + k * 1.8, o.y + y, o.z + 1.5], [o.x - 6.75, o.y - 0.4, o.z + 1.62]], 0.15, CASTANO[2], { n: 6, tramos: 1 }); m.cil(0.26, 0.26, 0.5, CASTANO[1], { x: o.x - 6.6, y: o.y - 0.4, z: o.z + 1.6, n: 8 }); // el asta va en el tablado: de ahí sale la cuerda del algodón
  ha.push([o.x + 1.2, o.y + 2.4, o.z + 2.4, 4.8]); b.push([o.x - 6.6, o.y - 1.2, o.z + 1.6, 11.4, 1.25, '#f7931a']);
}
/** La escalera colgada: tablas entre dos cuerdas, de un punto del camino al tablado. */
function escalera(m, A, B, w = 1.5) {
  const a = new T.Vector3(...A), d = new T.Vector3(...B).sub(a), n = Math.round(Math.hypot(d.x, d.y, d.z) / 0.62), ry = Math.atan2(d.x, d.z), lx = Math.cos(ry), lz = -Math.sin(ry), en = (u) => [a.x + d.x * u, a.y + d.y * u - Math.sin(Math.PI * u) * 0.7, a.z + d.z * u];
  for (let i = 0; i <= n; i++) { const [x, y, z] = en(i / n); m.bloque(w, 0.13, 0.46, TABLON.losa[i & 3], { x, y, z, ry, r: 0.04 }); }
  for (const l of [-1, 1]) { const c = (h, e = 0) => Array.from({ length: 9 }, (_, i) => { const [x, y, z] = en(i / 8); return [x + lx * l * (w / 2 + e), y + h, z + lz * l * (w / 2 + e)]; }); m.tubo(c(-0.1), 0.07, CASTANO[2], { n: 5, tramos: 16 }).tubo(c(1.15, 0.04), 0.055, TABLON.cuerda, { n: 5, tramos: 16 }); for (let i = 0; i <= 8; i += 2) { const [x, y, z] = c(0)[i]; m.cil(0.06, 0.06, 1.3, TABLON.poste, { x, y: y + 0.55, z, n: 5 }); } }
}
// ── El hueco, habitado: puertas y ventanas redondas talladas en la madera, una escalera de caracol, las repisas de los hilos y el torno del algodón. Todo va pegado a la pared: el camino queda libre. ──
/** Dónde empieza la madera al avanzar desde `z0` hacia el fondo, a esa altura; y hacia dónde mira la pared. */
function pared(x, y, z0, hasta = -24) { const f = (a, b, c) => cuerpo(a, b, c); let z = z0; while (z > hasta && f(x, y, z) > 0.02) z -= Math.max(0.05, f(x, y, z) * 0.6); const e = 0.4, nx = f(x + e, y, z) - f(x - e, y, z), nz = f(x, y, z + e) - f(x, y, z - e); return { x, y, z, ry: Math.atan2(nx, Math.max(0.2, nz)) }; }
/** Una florecita redonda de cinco pétalos, para las macetas. */
const florcita = (m, x, y, z, r, c) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; m.esfera(r * 0.5, c, { x: x + Math.sin(a) * r * 0.5, y: y + Math.cos(a) * r * 0.5, z, sz: 0.5, n: 6 }); } m.esfera(r * 0.36, '#ffce5a', { x, y, z: z + r * 0.2, n: 6 }); };
const CREMA = '#f3dcae', FLORES = ['#ff9fca', '#ffd35a', '#fff1df', '#f2774f'];
/** Una ventana redonda: su marco, su vidrio con luz, la repisa con flores y un alero de tejamanil. */
function ojoDeBuey(m, v, p, r, { alero = true, flores = true, gira = 0, k = 0 } = {}) {
  const E = { x: p.x, y: p.y, z: p.z, ry: p.ry * 0.7 + gira };
  m.en(E, () => {
    m.pon(new T.CylinderGeometry(r * 1.16, r * 1.24, 0.7, 22), '#8a5230', { z: 0.06, rx: Math.PI / 2 }).pon(new T.TorusGeometry(r, r * 0.17, 7, 24), CREMA, { z: 0.44 });
    if (alero) for (let i = -3; i <= 3; i++) { const a = i * 0.36; m.en({ x: Math.sin(a) * r * 1.34, y: Math.cos(a) * r * 1.34, z: 0.62, rz: -a }, () => m.caja(r * 0.52, 0.16, 1.1, ['#5f8f3f', '#8ab552', '#77a64a'][(i + 6 + k) % 3], { rx: 0.3 })); }
    if (flores) { m.bloque(r * 2, r * 0.34, r * 0.5, '#a8623f', { y: -r * 1.16, z: 0.8, r: 0.06 }); for (let i = 0; i < 3; i++) { m.esfera(r * 0.36, ['#4f9a48', '#86c25a'], { x: (i - 1) * r * 0.66, y: -r * 0.98, z: 0.8, sy: 0.7, n: 7 }); florcita(m, (i - 1) * r * 0.66, -r * 0.84, 0.8 + r * 0.26, r * 0.23, FLORES[(i + k) % 4]); } }
  });
  v.en(E, () => v.pon(new T.CylinderGeometry(r * 0.94, r * 0.94, 0.1, 22), '#ffd890', { z: 0.4, rx: Math.PI / 2 }));
  m.en(E, () => m.caja(r * 0.1, r * 1.8, 0.1, CREMA, { z: 0.5 }).caja(r * 1.8, r * 0.1, 0.1, CREMA, { z: 0.5 }));
}
/** Una puerta redonda, con sus tablas, su perilla y su farolito. */
function puerta(m, v, ha, p, r, c, { luz = true, gira = 0, sale = 0 } = {}) {
  const E = { x: p.x, y: p.y, z: p.z + sale, ry: p.ry * 0.7 + gira }; m.en(E, () => {
    m.pon(new T.CylinderGeometry(r * 1.2, r * 1.28, 0.7, 24), '#8a5230', { z: 0.04, rx: Math.PI / 2 }).pon(new T.TorusGeometry(r * 1.04, r * 0.15, 7, 26), CREMA, { z: 0.42 }).pon(new T.CylinderGeometry(r, r, 0.3, 24), c[0], { z: 0.36, rx: Math.PI / 2 });
    for (let i = -2; i <= 2; i++) { const x = i * r * 0.36, h = Math.sqrt(1 - (x / r) ** 2) * r * 1.86; m.caja(0.06, h, 0.06, c[1], { x, z: 0.52 }); } m.esfera(r * 0.1, '#ffce5a', { x: r * 0.56, z: 0.62, n: 8 }).bloque(r * 2.1, 0.24, 1.3, '#d9b98a', { y: -r * 1.12, z: 0.7, r: 0.08 });
  });
  v.en(E, () => v.pon(new T.CylinderGeometry(r * 0.3, r * 0.3, 0.1, 16), '#ffd890', { y: r * 0.42, z: 0.52, rx: Math.PI / 2 })); if (luz) farolito(m, v, ha, p.x + r * 1.7, p.y + r * 0.5, p.z + 1.2, 1.1);
}
/** La escalera de caracol, alrededor de una raíz delgada: gradas de tabla, baranda y pasamano. */
function caracol(m, x, z, y0, y1, R, a0) {
  const n = Math.round((y1 - y0) / 0.46), G = 0.44, P = [], Q = [], w = (i) => a0 + i * G, h = (i) => y0 + ((i + 1) / n) * (y1 - y0);
  m.tubo([[x + 0.2, y0 - 0.4, z], [x - 0.15, mezcla(y0, y1, 0.35), z + 0.1], [x + 0.15, mezcla(y0, y1, 0.7), z - 0.1], [x, y1 + 1.6, z]], 0.42, '#b98d5c', { n: 8, tramos: 14 });
  for (let i = 0; i < n; i++) { const a = w(i), s = Math.sin(a), c = Math.cos(a); m.en({ x: x + s * R * 0.56, y: h(i), z: z + c * R * 0.56, ry: a }, () => m.pon(new T.CylinderGeometry(1, 1, 0.16, 4, 1, false, Math.PI / 4), TABLON.losa[i & 3], { sx: 0.86, sz: R * 0.7 })); P.push([x + s * R, h(i) + 1.25, z + c * R]); Q.push([x + s * R, h(i) - 0.02, z + c * R]); if (i % 2) m.cil(0.055, 0.055, 1.3, TABLON.poste, { x: x + s * R, y: h(i) + 0.6, z: z + c * R, n: 5, abierto: true }); }
  m.tubo(P, 0.075, TABLON.cuerda, { n: 5, tramos: n * 2 }).tubo(Q, 0.1, CASTANO[2], { n: 5, tramos: n * 2 }); return [x + Math.sin(w(n - 1)) * R, y1, z + Math.cos(w(n - 1)) * R];
}
/** Por dónde se pisa: lajas hundidas en la grama, de la puerta roja a la vuelta de la pila, por su orilla derecha. Asoman seis centímetros: nadie tropieza. */
function lajasDeLaPuerta(m) {
  const az = semilla(83); [[32.1, -5.25, 1.15], [30.9, -3.5, 0.95], [33.1, -3.1, 0.9], [34.5, -1.2, 0.95], [35.1, 1.0, 0.85], [35.3, 3.2, 0.9], [35.1, 5.4, 0.85], [34.4, 7.5, 1]].forEach(([x, z, r], i) => { const g = new T.CylinderGeometry(r * 0.94, r, 0.3, 9), q = g.attributes.position, o = Array.from({ length: 9 }, () => 0.86 + az() * 0.26); for (let k = 0; k < q.count; k++) { const a = Math.atan2(q.getX(k), q.getZ(k)), e = o[((Math.round((a / ARO) * 9) % 9) + 9) % 9]; q.setX(k, q.getX(k) * e); q.setZ(k, q.getZ(k) * e * 0.86); } g.computeVertexNormals(); m.pon(g, ['#cfc3a8', '#bdb094', '#d9cfb6'][i % 3], { x, y: altura(x, z) - 0.09, z, ry: az() * 3 }); });
}
/** Las repisas de los hilos: carretes de colores, frascos y un par de libros. */
function repisas(m, p, w, filas) { m.en({ x: p.x, y: p.y, z: p.z + 0.5, ry: p.ry * 0.6 }, () => filas.forEach((l, j) => { const y = -j * 2.5; m.bloque(w, 0.22, 1.2, '#c98f52', { y, r: 0.06 }); for (const s of [-1, 1]) m.bloque(0.18, 0.7, 0.9, '#8a5230', { x: s * (w / 2 - 0.5), y: y - 0.42, r: 0.05 }); l.forEach((c, i) => { const x = (i - (l.length - 1) / 2) * (w / l.length); if (!c) return; m.cil(0.46, 0.46, 0.16, CREMA, { x, y: y + 0.2, n: 12 }).cil(0.46, 0.46, 0.16, CREMA, { x, y: y + 1.42, n: 12 }).torno([[0.3, 0.28], [0.5, 0.42], [0.54, 0.8], [0.5, 1.2], [0.3, 1.34]], c, { x, y, n: 12 }); }); })); }
function vivienda(m, v, ha) {
  // Afuera, en los dos pilares: la ventana grande, abierta, y otras tres que alumbran de noche.
  const [vx, vy] = VENTANA, z0 = pared(vx - 3.2, vy, 20).z, V = { x: vx, y: vy, z: Math.max(z0, 6.2) + 0.22, ry: 0.08 }; m.en(V, () => { m.pon(new T.TorusGeometry(2.74, 0.34, 8, 32), CREMA, { z: 0.5 }).pon(new T.TorusGeometry(3.08, 0.26, 6, 32), '#8a5230', { z: 0.2 }); for (let i = -4; i <= 4; i++) { const a = i * 0.3; m.en({ x: Math.sin(a) * 3.42, y: Math.cos(a) * 3.42, z: 0.8, rz: -a }, () => m.bloque(1.09, 0.18, 1.7, ['#5f8f3f', '#8ab552', '#77a64a'][(i + 6) % 3], { rx: 0.26, r: 0.06 })); }
    m.bloque(5.0, 0.5, 1.5, '#d9a768', { y: -2.6, z: 1.0, r: 0.1 }).bloque(4.6, 0.7, 0.8, '#a8623f', { y: -3.12, z: 1.5, r: 0.1 }); for (let i = 0; i < 6; i++) { m.esfera(0.54, ['#4f9a48', '#86c25a'], { x: (i - 2.5) * 0.8, y: -2.88, z: 1.62, sy: 0.7, n: 8 }); florcita(m, (i - 2.5) * 0.8, -2.66 + (i % 2) * 0.12, 1.96, 0.32, FLORES[i % 4]); }
    m.pon(new T.SphereGeometry(1, 16, 6, 0, ARO, Math.PI / 2, Math.PI / 2), ['#b85f34', '#f0b069'], { y: -3.36, z: 0.5, sx: 2.4, sy: 1.5, sz: 1.5 }); });
  m.en(V, () => m.cil(0.03, 0.03, 1, '#6e4a2e', { x: 0.5, y: 2.1, z: -1.5, n: 4 }).cil(0.12, 0.42, 0.3, '#8a5230', { x: 0.5, y: 1.62, z: -1.5, n: 10 })); v.en(V, () => v.esfera(0.36, '#ffd890', { x: 0.5, y: 1.3, z: -1.5, n: 10 })); ha.push([vx + 0.5, vy + 0.9, V.z - 1.0, 9]); // de noche queda encendido su farol
  ojoDeBuey(m, v, pared(40.4, 24.6, 20), 1.35, { k: 1 }); ojoDeBuey(m, v, pared(41.6, 18.4, 20), 1.0, { k: 2 }); ojoDeBuey(m, v, pared(13.6, 21.6, 24), 1.05, { k: 3 });
  // Adentro. A la izquierda, la escalera de caracol sube del manantial al descanso, y de ahí a una puerta.
  caracol(m, 18.6, 4.4, 12.9, 30.2, 2.05, 0.6); { const q = pared(20.2, 32.2, 1); m.bloque(4.4, 0.36, 7.6, '#b98246', { x: 19.9, y: 30.2, z: q.z + 4.2, r: 0.1 }); for (let i = 0; i < 8; i++) m.bloque(4.3, 0.16, 0.86, TABLON.losa[i & 3], { x: 19.9, y: 30.44, z: q.z + 0.9 + i * 0.95, r: 0.04 }); puerta(m, v, ha, { ...q, y: 32.4 }, 1.7, ['#2f8a72', '#24705c']); }
  // Al fondo: la puerta de abajo, junto al manantial, y ventanitas por la bóveda.
  puerta(m, v, ha, { ...pared(33.4, 15.4, 2), y: 15.2 }, 1.9, ['#d9553b', '#b8402c'], { luz: false, sale: 0.62, gira: -0.237 }); lajasDeLaPuerta(m); ojoDeBuey(m, v, pared(26.4, 15.8, 2), 0.95, { alero: false, k: 1 }); ojoDeBuey(m, v, pared(26.8, 36.2, 1), 0.95, { flores: false }); ojoDeBuey(m, v, pared(33.2, 34.6, 1), 0.85, { flores: false, k: 1 });
  repisas(m, pared(29.6, 32.6, 1), 5.2, [['#e8593f', '#f2b63a', '#2f8fb0', '#fff1df', '#4f9a48'], ['#8a5fb0', '#fff1df', '#f2774f', '#2f8a72']]);
  // El torno: una cuerda que baja de la bóveda con un canasto de algodón.
  m.tubo([[24.2, 40, 3.4], [24.2, 31, 3.4]], 0.06, TABLON.cuerda, { n: 4, tramos: 1 }); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.78; m.tubo([[24.2, 31.2, 3.4], [24.2 + Math.cos(a) * 0.9, 29.4, 3.4 + Math.sin(a) * 0.9]], 0.045, TABLON.cuerda, { n: 4, tramos: 1 }); } canasto(m, 24.2, 28.3, 3.4, 1.3, 1);
}
function llegada(m, v, ha, b, o) {
  tablado(m, o, 3.4); b.push([o.x + 6.4, o.y - 0.4, o.z - 1.6, 9.8, 1.35, '#ffb43c']); m.tubo([[o.x + 1, o.y - 2.4, o.z - 1.6], [o.x + 4.6, o.y - 1.6, o.z - 1.6], [o.x + 6.4, o.y - 0.2, o.z - 1.6]], 0.3, CASTANO[0], { n: 7, tramos: 2 });
  m.pon(new T.CylinderGeometry(0.9, 1.3, 0.9, 12), ['#4f8a3c', '#86b955'], { x: o.x + 1.2, y: o.y + 0.5, z: o.z - 0.8 }); for (let i = 0; i < 5; i++) { const a = (i / 5) * ARO + 0.9; m.pon(CANTO[i % 4], '#6fa648', { x: o.x + 1.2 + Math.cos(a) * 1.2, y: o.y + 0.7, z: o.z - 0.8 + Math.sin(a) * 1.1, sx: 0.8, sy: 0.24, sz: 0.5, ry: -a }); }
  ha.push([o.x + 1.2, o.y + 3, o.z + 0.4, 8]);
}
// ── La espalda: lo que se ve al dar la vuelta. El árbol también se vive por atrás: una puerta, ventanas, una hamaca, telas al viento y un muelle por donde sale el algodón. ──
/** Lo que solo se ve desde atrás: se enciende cuando la cámara queda del otro lado, así la portada no lo paga. */
export const ESPALDA = [], HALOS_A = [];
/** Por dónde baja la vereda, de la puerta al muelle: [x, z]. */
const VEREDA = [[24.3, -28.6], [23.2, -34.6], [26.4, -41], [30, -46.8], [28.4, -53], [30.6, -59], [33.2, -64.2], [33.6, -68.4]], MUELLE_A = { x: 33.6, z: -68.6, y: 0.95, L: 9.6 };
/** Dónde se topa quien viene por atrás con el tronco, y hacia dónde mira ahí la corteza. */
function contra(x, y) { let z = -62; for (let i = 0; i < 400 && z < 10 && cuerpo(x, y, z) > 0.03; i++) z += Math.max(0.05, cuerpo(x, y, z) * 0.5); const e = 0.5, nx = cuerpo(x + e, y, z) - cuerpo(x - e, y, z), nz = cuerpo(x, y, z + e) - cuerpo(x, y, z - e), ry = Math.atan2(nx, Math.min(-0.2, nz)); return { x, y, z, ry, gira: ry * 0.3 }; }
/** Una tela o una hamaca: `p(u, v)` dice por dónde va y `c(u, v)`, su color. Se ve por los dos lados. */
function pano(m, nu, nv, p, c) { const P = [], K = [], ix = [], q = new T.Color(); for (const d of [0, 1]) for (let j = 0; j < nv; j++) for (const e of [0, 1]) for (let i = 0; i <= nu; i++) { P.push(...p(i / nu, (j + e) / nv)); q.set(c(i / nu, (j + 0.5) / nv)).multiplyScalar(d ? 0.86 : 1).toArray(K, K.length); }
  for (const d of [0, 1]) for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const o = ((d * nv + j) * 2) * (nu + 1) + i, b = o + nu + 1; if (d) ix.push(o, o + 1, b, o + 1, b + 1, b); else ix.push(o, b, o + 1, o + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, new Float32Array(K)); }
/** Un gallito: la planta que vive prendida de la corteza. */
const gallito = (m, p, s, k) => m.en({ x: p.x, y: p.y, z: p.z, ry: p.ry, s }, () => { for (let i = 0; i < 9; i++) { const a = (i / 9) * ARO, u = i % 2 ? 0.9 : 0.62; m.pon(new T.ConeGeometry(0.16, 1.5, 4), ['#5f9a4a', '#a6d06a'], { x: Math.cos(a) * 0.5, y: 0.2 + Math.sin(a) * 0.5, z: 0.45, rz: a - Math.PI / 2, rx: 0.5 * u, sz: 0.4 }); } m.pon(new T.ConeGeometry(0.2, 1.3, 5), [['#e8464f', '#ff9a5a'], ['#e25f9f', '#ffc0dc']][k % 2], { y: 0.5, z: 0.9, rx: 0.9 }); });
function espalda(m, v, ha) {
  const az = semilla(83), alCamino = new T.CatmullRomCurve3(VEREDA.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), n = Math.round(alCamino.getLength() / 1.2);
  // La puerta de atrás, con su farol, y las ventanas de quienes viven arriba.
  { const p = { ...contra(24.3, 15.5), z: contra(24.3, 13.7).z + 0.3 }; m.en({ x: p.x, y: p.y, z: p.z, ry: p.ry }, () => { m.pon(new T.CylinderGeometry(2.62, 2.9, 3.6, 20, 1, false), ['#7a6248', '#b49a78'], { z: -1.9, rx: Math.PI / 2 }); for (let i = -4; i <= 4; i++) { const a = i * 0.3; m.en({ x: Math.sin(a) * 2.86, y: Math.cos(a) * 2.86, z: -0.7, rz: -a }, () => m.bloque(0.98, 0.22, 2.7, ['#5f8f3f', '#8ab552', '#77a64a'][(i + 6) % 3], { rx: 0.1, r: 0.07 })); } }); puerta(m, v, ha, p, 2.1, ['#2f56a8', '#213b78'], { luz: false, gira: p.gira }); farolito(m, v, ha, p.x - 3.3, 17, p.z - 1.3, 1.5); m.bloque(5.4, 0.3, 2.6, '#c98f52', { x: p.x, y: 13.05, z: p.z - 1.2, r: 0.1 }); }
  [[17.2, 21.6, 1.15], [31.6, 22.4, 1.4], [24.4, 27.6, 1.0], [34.2, 32.4, 1.05], [18.4, 34.2, 1.3], [28.6, 37.2, 0.85]].forEach(([x, y, r], k) => { const p = contra(x, y); ojoDeBuey(m, v, p, r, { k, gira: p.gira, flores: !k }); ha.push([p.x, p.y, p.z - 1.2, r * 2.2]); });
  [[12.8, 26, 1.2], [21.2, 24.2, 0.9], [28, 31.6, 1.25], [36.6, 26.4, 1.05], [14, 38, 1.1], [38.6, 37.4, 1.2], [22.6, 39.4, 0.95]].forEach(([x, y, s], k) => gallito(m, contra(x, y), s, k));
  // La vereda, de rodajas; en lo empinado hacen grada. A un lado, su mecate y sus faroles.
  const Q = []; for (let i = 0; i <= n; i++) { const p = alCamino.getPointAt(i / n), d = alCamino.getTangentAt(i / n), y = altura(p.x, p.z), a = 0.84 + az() * 0.14; m.cil(a, a * 1.04, 0.7, ['#8a6a48', '#9c7a54', '#7a5c40'][i % 3], { x: p.x, y: y - 0.2, z: p.z, n: 8 }).cil(a * 0.88, a * 0.88, 0.04, ['#dcb580', '#e4c190', '#d2a873'][i % 3], { x: p.x, y: y + 0.16, z: p.z, n: 8 });
    if (i > n * 0.34 && i % 3 === 0 && i < n) { const x = p.x - d.z * -1.5, z = p.z + d.x * -1.5, h = altura(x, z); m.cil(0.09, 0.11, 1.9, TABLON.poste, { x, y: h + 0.7, z, n: 6 }); Q.push([x, h + 1.5, z]); if (i % 6 === 0) farolito(m, v, ha, x, h + 2.0, z, 0.9); } }
  Q.push([MUELLE_A.x + 1.5, MUELLE_A.y + 1.5, MUELLE_A.z - 0.6]); m.tubo(Q, 0.06, TABLON.cuerda, { n: 5, tramos: Q.length * 3 });
  // El muelle y, amarrado, el cayuco con los canastos.
  { const { x, y, z, L } = MUELLE_A; for (let i = 0; i < 11; i++) m.caja(3.3, 0.18, L / 11 - 0.08, TABLON.losa[i & 3], { x, y: y + (az() - 0.5) * 0.05, z: z - (i + 0.5) * (L / 11) }); for (const s of [-1, 1]) { m.caja(0.24, 0.26, L, CASTANO[0], { x: x + s * 1.3, y: y - 0.2, z: z - L / 2 }); for (const k of [0.06, 0.5, 0.96]) m.cil(0.2, 0.24, 5.4, TABLON.poste, { x: x + s * 1.5, y: y - 1.8, z: z - L * k, n: 7 }).cil(0.24, 0.24, 0.12, '#dcb580', { x: x + s * 1.5, y: y + 0.96, z: z - L * k, n: 7 }); }
    farolito(m, v, ha, x + 1.5, y + 1.7, z - L * 0.96, 1.4); canasto(m, x - 0.8, y + 0.1, z - 5.4, 0.9, 1);
    m.en({ x: x - 4.1, y: -0.3, z: z - 6.4, ry: 0.14 }, () => { m.pon(new T.SphereGeometry(1, 18, 6, 0, ARO, Math.PI / 2, Math.PI / 2), ['#6e4a2e', '#b98246'], { y: 0.72, sx: 1.25, sy: 1.0, sz: 4.4 }).pon(new T.CylinderGeometry(1, 1, 0.02, 18), '#5a3b24', { y: 0.5, sx: 1.12, sz: 4.2 }).pon(new T.TorusGeometry(1, 0.075, 5, 26), '#dcb27c', { y: 0.72, rx: Math.PI / 2, sx: 1.22, sy: 4.36, sz: 1.3 }); for (const [a, s] of [[-2.1, 0.86], [-0.2, 1.0], [1.8, 0.86]]) canasto(m, 0, 0.42, a, s, 1); m.tubo([[0.5, 1.3, -3.4], [0.9, 1.1, 0], [1.2, 1.5, 3.3]], 0.06, '#dcb27c', { n: 5, tramos: 4 }); });
    m.tubo([[x - 1.5, y + 0.7, z - 4.8], [x - 2.4, 0.5, z - 4.2], [x - 3.6, 0.6, z - 3]], 0.05, TABLON.cuerda, { n: 4, tramos: 8 }); }
  // La hamaca, entre dos horcones, y las telas del añil al viento.
  { const A = [38.2, -34.4], B = [46.2, -37.6], y = 13.1, C = ['#fff4de', '#e8644a', '#f4b63e', '#2a9d9a', '#fff4de', '#2f56a8', '#e8644a', '#f4b63e'], w = [(B[1] - A[1]) / 8.62, -(B[0] - A[0]) / 8.62], cae = (u) => 3.5 - 4 * 2.0 * u * (1 - u);
    for (const [x, z] of [A, B]) m.tubo([[x, y - 0.8, z], [x + 0.1, y + 1.8, z], [x, y + 4, z]], (t) => 0.24 - 0.08 * t, CASTANO[1], { n: 7, tramos: 5 });
    pano(m, 12, 8, (u, k) => { const e = 0.14 + 0.72 * u, s = (k - 0.5) * 2, a = 1.15 * Math.sin(Math.PI * u) ** 0.4 + 0.06; return [mezcla(A[0], B[0], e) + w[0] * s * a, y + cae(e) + s * s * 0.62 * Math.sin(Math.PI * u), mezcla(A[1], B[1], e) + w[1] * s * a]; }, (_u, k) => C[Math.floor(k * 8) & 7]);
    for (const [p, e] of [[A, 0.14], [B, 0.86]]) for (const s of [-0.5, 0, 0.5]) m.tubo([[p[0], y + 3.5, p[1]], [mezcla(A[0], B[0], e) + w[0] * s * 0.3, y + cae(e), mezcla(A[1], B[1], e) + w[1] * s * 0.3]], 0.035, TABLON.cuerda, { n: 4, tramos: 1 }); farolito(m, v, ha, A[0], y + 4.6, A[1] - 0.4, 1.2); }
  { const A = [-3.4, -33.2], B = [15.6, -38.6], y = 12.9, L = 19.75, en = (t) => [mezcla(A[0], B[0], t), y + 4.2 - 4 * 0.7 * t * (1 - t), mezcla(A[1], B[1], t)]; for (const t of [0, 0.5, 1]) { const [x, , z] = en(t); m.tubo([[x, y - 0.9, z], [x + 0.12, y + 2, z], [x, y + (t === 0.5 ? 3.6 : 4.4), z]], (q) => 0.2 - 0.06 * q, CASTANO[1], { n: 6, tramos: 4 }); } m.tubo(Array.from({ length: 13 }, (_, i) => en(i / 12)), 0.05, TABLON.cuerda, { n: 4, tramos: 24 });
    [[0.13, '#2f56a8', '#fff4de'], [0.3, '#fff4de', '#4f7fd0'], [0.62, '#2f56a8', '#a9c4f0'], [0.78, '#e8644a', '#f4b63e'], [0.92, '#4f7fd0', '#fff4de']].forEach(([t, a, b], j) => { const W = 2.5, H = 2.7 + (j % 2) * 0.4; pano(m, 6, 7, (u, k) => { const [x, h, z] = en(t + ((u - 0.5) * W) / L), o = Math.sin(u * 7 + j) * 0.12 * (0.3 + k) - 0.5 * k * k; return [x + o * 0.27, h - k * H, z + o * 0.96]; }, (_u, k) => (Math.floor(k * 7) % 2 ? a : b)); }); }
  // Hongos al pie de las raíces.
  for (const [x, z, s, k] of [[8.4, -40.4, 0.9, 0], [10.2, -42, 0.6, 1], [41.4, -45.4, 1.0, 1], [43.2, -47, 0.62, 0], [20.6, -50.6, 0.8, 0], [51.6, -40, 0.9, 1], [-9, -30, 0.95, 0], [-10.8, -31.4, 0.55, 1]]) { const y = altura(x, z); m.cil(0.34 * s, 0.5 * s, 2 * s, '#fbe7c6', { x, y: y + 0.8 * s, z, n: 8 }).pon(new T.SphereGeometry(1, 14, 5, 0, ARO, 0, Math.PI / 2), [['#c2502c', '#f3a65c'], ['#d9822f', '#ffd38c']][k], { x, y: y + 1.6 * s, z, sx: 1.5 * s, sy: 0.95 * s, sz: 1.5 * s }).cil(1.44 * s, 0.5 * s, 0.24 * s, '#fbe7c6', { x, y: y + 1.5 * s, z, n: 14 }); }
}
function propio(m, v, ha, b) {
  const az = semilla(37), o = rellanos.torre;
  const cb = rellanos.cabana; casaDelAlgodon(m, v, ha, b, cb); { const [x, z, y] = GAMBAS[0].lomo(40, 1.6); escalera(m, [x, y + 0.1, z], [cb.x + 4.4, cb.y + 0.05, cb.z + 3.4]); } for (const t of tramosDe('rama')) pasarela(m, t); vigas(m, SUYO.VIGAS, SUYO.PUNTALES); brocal(m, SUYO.OJO, 1.6); labio(m);
  // Los hongos que sostienen el camino por fuera del tronco.
  let s = 0; camino.forEach((c, i) => { if (c.que !== 'rama' || i % 1) return; s += i ? c.p.distanceTo(camino[i - 1].p) : 0; if (s < 4.2 || c.p.y < 32 || c.p.x > 45 || c.p.x < 11 || c.p.z < 2) return; s = 0; const l = c.w.z >= 0 ? 1 : -1; repisaDeHongo(m, c.p.x + c.w.x * l * 0.4, c.p.y - 1.3, c.p.z + c.w.z * l * 0.4, Math.atan2(c.w.x * l, c.w.z * l), 0.95 + az() * 0.3, i); });
  vivienda(m, v, ha);
  // El corazón: farolitos que bajan de la bóveda y otros junto al camino.
  for (const [x, y, z, e] of [[24.6, 34.4, -5, 1.5], [32.2, 33.4, -5.4, 1.5], [28.4, 36.8, 5, 1.8]]) { m.cil(0.04, 0.04, 6, '#6e4a2e', { x, y: y + 4, z, n: 4, abierto: true }); farolito(m, v, ha, x, y, z, e); }
  // El millón: los nidos, colgados de la rama grande.
  tablado(m, o, 2.7); nido(m, v, ha, 62.6, 34.6, 1.6, 0.4, 1.3, { gira: -0.1 }); nido(m, v, ha, 69.6, 35.4, 0.6, 2.6, 1.16, { gira: -0.25, C: ['#8f6a3c', '#c99a58'] }); nido(m, v, ha, 75.6, 34.6, -1.4, 0.4, 0.98, { gira: -0.35 });
  b.push([o.x + 4, o.y - 0.8, o.z - 0.8, 11.8, 1.25, '#f7931a']); ha.push([o.x, o.y + 1.6, o.z + 1, 3]);
  asientoDeHongo(m, rellanos.osos);
  for (const [x, y, z, L] of [[-13, 37, -3, 6], [-9.4, 37.6, -1, 4.2], [-5, 38.2, 0, 7], [40.6, 37, 3, 3.4], [79.4, 33.4, -2.4, 6], [83, 33.6, -3, 4], [2, 37.4, 1, 5]]) bejuco(m, x, y, z, L, az);
}
/** El sitio de los tres: un hongo de repisa enorme, prendido de la rama. Por arriba es plano, a la altura de siempre, con sus anillos de crecer; el borde es crema y grueso; por debajo, laminillas que se cierran contra la corteza. Tres más chicos le crecen al lado. Caben sentados y de pie. */
function asientoDeHongo(m, o) {
  const N = 56, A = [['#8f3f26', '#b9542c'], ['#c8642f', '#d9793a'], ['#e58b3f', '#efa04f'], ['#f2b35f', '#f8c67a']].map((q) => q.map((t) => new T.Color(t))), CR = new T.Color('#fff1d4'), CS = new T.Color('#ecd0a0'), L0 = new T.Color('#f0d6a8'), L1 = new T.Color('#b98652'), MU = new T.Color('#7fa54a'), K = new T.Color();
  // [cuánto del borde, alto, hacia atrás, color(i)]: de en medio hacia el borde, y por debajo de vuelta hasta la rama.
  const banda = (k, u) => () => A[k][u], lam = (a, b) => (i) => (i % 2 ? a : b), R = [[0.3, 0, 0, banda(0, 0)], [0.44, 0, 0, banda(0, 1)], [0.46, 0, 0, banda(1, 0)], [0.6, 0, 0, banda(1, 1)], [0.615, 0, 0, banda(2, 0)], [0.74, 0, 0, banda(2, 1)], [0.755, 0, 0, banda(3, 0)], [0.875, -0.01, 0, banda(3, 1)], [0.89, -0.015, 0, () => CR], [0.955, -0.08, 0, () => CR], [0.995, -0.27, 0, () => CR], [1, -0.46, 0, () => CS], [0.965, -0.66, 0, () => CS], [0.93, -0.72, -0.02, lam(L0, L1)], [0.7, -1.02, -0.25, lam(L0, L1)], [0.46, -1.65, -0.7, lam(L0, L1)], [0.3, -2.5, -1.3, lam(L1, MU)], [0.26, -3.8, -2, () => MU]];
  // La planta: un abanico ancho con tres lóbulos, uno para cada quien.
  const borde = Array.from({ length: N }, (_, i) => { const a = (i / N) * ARO, c = Math.cos(a), s = Math.sin(a), on = 1 + 0.035 * Math.sin(a * 6 + 0.9) + 0.02 * Math.sin(a * 11 + 2); return [Math.sign(c) * Math.abs(c) ** 0.8 * 5.55 * on, (s > 0 ? Math.abs(s) ** 0.72 * 2.2 : -(Math.abs(s) ** 0.8) * 3.3) * on]; });
  const p = [o.x, o.y - 0.03, o.z - 0.3], c = [...A[0][0].toArray()], ix = [];
  R.forEach(([r, y, dz, col], j) => borde.forEach(([x, z], i) => { const w = j < 9 ? 1 + 0.045 * Math.sin(i * 0.56 + j * 0.15) + 0.03 * Math.sin(i * 1.23 + 1) : 1, q = j < 9 ? Math.min(r * w, j < 8 ? 0.885 : 0.93) : r; p.push(o.x + x * q, o.y - 0.03 + y + (j > 9 ? 0.05 * Math.sin(i * 1.4 + j) : 0), o.z - 0.3 * (1 - r) + z * q + dz); K.copy(col(i)).multiplyScalar(0.97 + 0.06 * ruido(i * 0.7, j * 2.1)).toArray(c, c.length); }));
  for (let i = 0; i < N; i++) { const a = 1 + i, b = 1 + ((i + 1) % N); ix.push(0, b, a); for (let j = 0; j < R.length - 1; j++) { const q = j * N; ix.push(a + q, b + q, a + q + N, b + q, b + q + N, a + q + N); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, new Float32Array(c));
  for (const [x, y, s, k] of [[-2.7, -2.5, 0.95, 0], [3.5, -2.1, 0.9, 1], [1.2, -3.5, 0.7, 0]]) { let z = 5; while (z > -4 && cuerpo(o.x + x, o.y + y, o.z + z) > -0.1) z -= 0.15; repisaDeHongo(m, o.x + x, o.y + y, o.z + z + 0.25, 0, s, k); } // cada uno, hasta tocar la corteza
}
// ── Las raíces que salen de la tierra: van en la misma malla del árbol, con su corteza. ──
/** Cada raíz: por dónde va [x, z], y su grueso al salir. Nacen de una gamba, corren por el prado, se meten bajo el camino y el río, y se parten en dos. */
const RAICES = [
  [[[2, 19], [4.6, 26], [1.4, 35], [3.6, 43], [-1.6, 51], [1.4, 60], [-1.2, 69]], 1.7], [[[1.8, 37], [7.6, 43], [8.4, 51], [6.4, 57]], 0.95],
  [[[8.2, 12.2], [13.6, 23], [12.6, 32], [17, 39], [14.6, 47], [15.8, 55], [9.6, 62], [7.4, 70]], 1.5],
  [[[40, 12], [37, 22], [40.4, 32], [36.8, 41], [42.4, 50], [40.4, 60], [45, 68], [43.4, 77]], 1.65], [[[37.6, 43], [46, 46], [50, 53], [49.6, 61]], 0.9],
  [[[45.6, 13], [50.6, 22], [58.4, 29], [57, 39], [64, 47], [63, 57], [67, 66]], 1.6], [[[54, 7], [65, 14], [73, 25], [84, 31], [89, 43]], 1.5],
  [[[-24, 12.6], [-32, 20], [-31.6, 30], [-37.6, 38], [-35.4, 48]], 1.6], [[[-13.8, 14.8], [-19.6, 23], [-19.4, 33], [-26, 41], [-24.6, 51]], 1.35],
  // Las de atrás bajan al lago y ahí se meten.
  [[[45.2, -24.2], [48.6, -35], [46.4, -43], [50.6, -50], [47.6, -57], [51, -64], [49, -71]], 1.75], [[[47.6, -46], [42.6, -52], [44, -59], [39.8, -66], [41, -72]], 0.95], [[[10, -26], [3.6, -31], [-0.6, -37], [3.4, -45], [-2.4, -52], [0.6, -59], [-4, -66], [-2.6, -72]], 1.75], [[[1.6, -47], [8.4, -52], [8, -59], [12.4, -66], [11, -73]], 1.0],
  [[[18.8, -27.2], [14, -37], [18.4, -45], [14.6, -52], [19, -58], [16.8, -65], [20.6, -73]], 1.35], [[[-11.4, -11.8], [-19.6, -20], [-17.6, -29], [-24, -36], [-21, -44], [-25, -52]], 1.5], [[[54, -9.4], [59.6, -20], [58, -29], [63.6, -37], [60.6, -46], [63, -54]], 1.5],
  // La ladera del túnel, que mira al lago (van al final: las de arriba se cuentan por su lugar).
  [[[-26, 5], [-31.6, 8.4], [-37, 7.4], [-41.6, 10.4], [-46.4, 9.4], [-50.6, 12]], 1.45], [[[-26, -4], [-32.4, -4.6], [-37.6, -1.8], [-43, -4.4], [-47.6, -2.6], [-52, -5]], 1.4],
  // Encima del túnel: bajan de la raíz de la casa y tapan el filo de la loma.
  [[[-24.6, 13.1], [-30.4, 15.4], [-34, 15], [-37.4, 17.8], [-41, 17.4], [-45, 19.4]], 1.5], [[[-32.4, 15.4], [-35.4, 12.2], [-39.4, 13.4], [-43, 12.4], [-47, 15]], 1.05],
];
export const PUNTOS_R = RAICES.map(([l, r]) => { const c = new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), n = Math.ceil(c.getLength() / 1.3); return Array.from({ length: n + 1 }, (_, i) => { const p = c.getPointAt(i / n), t = i / n; return [p.x + Math.sin(i * 0.9 + l[0][0]) * 0.22, p.z + Math.cos(i * 0.7 + l[0][1]) * 0.22, Math.max(0.16, r * (1 - t) ** 0.62)]; }); });
/** ¿Pasa una raíz por aquí? Ahí no va un árbol. */
export const enRaiz = (x, z, r) => PUNTOS_R.some((l) => l.some(([a, b, q]) => (a - x) ** 2 + (b - z) ** 2 < (r + q + 0.2) ** 2));
/** Alta y angosta al nacer, como la gamba de donde sale; luego se echa, con lomos y nudos, y se va metiendo. */
function raicesDelPrado() {
  return PUNTOS_R.map((l, j) => {
    // Nace de una gamba si ahí hay madera; si no, sale de la tierra poco a poco. Ninguna empieza con un corte: lo comprueba puntas.mjs.
    const N = 7, p = [], ix = [], n = l.length, [x0, z0, r0] = l[0], enMadera = cuerpo(x0, altura(x0, z0) + r0 * 0.7, z0) < -0.3;
    l.forEach(([x, z, r], i) => {
      const t = i / (n - 1), [ax, az] = l[Math.max(0, i - 1)], [bx, bz] = l[Math.min(n - 1, i + 1)], L = Math.hypot(bx - ax, bz - az) || 1, wx = (bz - az) / L, wz = -(bx - ax) / L, lib = Math.min(paso(1.4, 3.4, lejosDelCamino(x, z)), paso(1.2, 2.8, lejosDelRio(x, z))), nace = enMadera ? 1 : mezcla(-0.12, 1, paso(-0.5, 4.5, i));
      const alto = nace * r * mezcla(2.1, 1.15, paso(0, 0.4, t)) * (0.9 + 0.17 * Math.sin(i * 0.46 + j * 1.9) + 0.06 * Math.sin(i * 1.7 + j)) * lib - r * 1.1 * (1 - lib) - 0.44 * paso(0.8, 1, t), ancho = nace * r * (1.0 + 0.14 * Math.sin(i * 1.3 + j * 2)), y0 = altura(x, z);
      for (let k = 0; k <= N; k++) { const a = mezcla(-1.9, 1.9, k / N), u = Math.sin(a) * ancho * (Math.abs(a) > 1.57 ? 1.16 : 1), v = Math.cos(a), X = x + wx * u, Z = z + wz * u; p.push(X, v > 0 ? y0 + alto * v ** 0.8 : altura(X, Z) - 0.5, Z); }
      if (i) for (let k = 0; k < N; k++) { const a = (i - 1) * (N + 1) + k, b = a + N + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); }
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Array(p.length).fill(1), 3)); g.setIndex(ix); g.computeVertexNormals(); return [g, [0, 2, 0, 1]];
  });
}
function agüita(G, mr) {
  const quieta = [[rellanos.cabana, 3.2, 8, false], [rellanos.torre, 2.6, 7], [rellanos.cumbre, 3.4, 9], [rellanos.osos, 4.6, 8, false]];
  arbol(G, { echa: raicesDelPrado(), quieta, limpia: hueco, caja: [-36, 8.4, -44, 82, 57.6, 46], acostada: (x, y) => (y > 31 && Math.abs(x - 26) > 15 ? 1 : 0), esDentro: (x, y, z) => tope(0.5 + (0.75 - hueco(x, y, z)) * 0.5), luz: (x, y, z) => mezcla(1, mezcla(0.42, 1, paso(-10, 10, z)), paso(1.3, 0.3, hueco(x, y, z))) });
  copaEnCojines(G, COPA);
  { const m = new Modelo(), v = new Modelo(); espalda(m, v, HALOS_A); const o = new T.Mesh(m.geometria(), mate()), l = new T.Mesh(v.geometria(), brillo({ vertexColors: true })); o.receiveShadow = true; const g = new T.Group(); g.add(o, l, halos(HALOS_A, '#ffb04a', 0.6)); for (const q of g.children) q.layers.set(1); ESPALDA.push(g); G.add(g); }
  const o = rellanos.cumbre; G.add(flor(o.x + 1.6, o.y + 0.7, o.z - 1.4, 6.4)); G.add(new T.Mesh(espejo(SUYO.OJO), mr)); void GAMBAS;
}
