// «La ola», la mezcla (boceto 56): la flota de la A en el lomo y el puerto de la B bajo el labio. Se cose detrás de las piezas de las dos.
/** Un camarote pegado a la pared de hielo: cuarto de tablas, bote volteado por techo, balcón y dos tornapuntas que lo agarran de la pared (que le queda a la izquierda). */
function camarote(m, v, ha, x, y, z, { ry = 0.16, w = 4, d = 2.9, h = 2.1, cual = 'roja', techo = [ALQ, VERDE, VERDE, CAL], ropaA = 0 } = {}) {
  const [pared, filo] = PINTA[cual], X = w / 2 + 0.4, Z = d / 2 + 0.95;
  ambos(m, v, { x, y, z, ry }, () => {
    for (let i = 0; i < 6; i++) m.caja(X * 2, 0.15, (Z + d / 2 + 0.2) / 6 - 0.05, TABLA_M[i % 3], { z: -d / 2 - 0.2 + ((i + 0.5) * (Z + d / 2 + 0.2)) / 6 }); m.caja(X * 2 + 0.1, 0.26, 0.18, PALO[0], { y: -0.06, z: Z });
    m.caja(w, h, d, pared, { y: h / 2 + 0.05 }); for (let i = 1; i < 5; i++) m.caja(w + 0.04, 0.035, d + 0.04, mezclaTono(pared), { y: (i * h) / 5 + 0.05 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(0.16, h, 0.16, filo, { x: (a * w) / 2, y: h / 2 + 0.05, z: (b * d) / 2 });
    // El bote de siempre, boca abajo: la quilla arriba y la borda de alero.
    m.en({ y: h + 0.42, x: 0.25, rx: Math.PI }, () => casco(m, { L: w + 2, B: d / 2 + 0.42, H: 1.45, sube: 0.42, C: techo, n: 14, k: 5 })); m.tubo([[-w / 2 - 0.7, h + 1.86, 0], [0, h + 1.96, 0], [w / 2 + 0.9, h + 1.62, 0]], 0.1, LATON, { n: 5, tramos: 7 });
    ojoDeBuey(m, v, -w * 0.12, h + 0.98, d / 2 + 0.05, 0.3);
    for (const s of [-1, 1]) { m.caja(0.84, 0.84, 0.08, filo, { x: s * w * 0.28, y: h * 0.56, z: d / 2 + 0.03 }); v.caja(0.62, 0.62, 0.1, LUMBRE, { x: s * w * 0.28, y: h * 0.56, z: d / 2 + 0.05 }); m.caja(0.06, 0.62, 0.04, filo, { x: s * w * 0.28, y: h * 0.56, z: d / 2 + 0.11 }); }
    m.caja(0.68, 1.42, 0.09, mezclaTono(filo), { y: 0.78, z: d / 2 + 0.03 }); v.caja(0.1, 0.62, 0.7, LUMBRE, { x: w / 2 + 0.03, y: h * 0.56 }); m.caja(0.06, 0.8, 0.9, filo, { x: w / 2 + 0.01, y: h * 0.56 });
    for (let i = 0; i <= 5; i++) m.caja(0.08, 0.72, 0.08, CAL[0], { x: -X + (i * X * 2) / 5, y: 0.42, z: Z - 0.05 }); m.tubo([[-X, 0.8, Z - 0.05], [X, 0.8, Z - 0.05]], 0.055, SOGA, { n: 4, tramos: 1 });
    for (const q of [-d * 0.36, Z - 0.45]) m.tubo([[X - 0.25, -0.2, q], [-X + 0.35, -2.5, q]], 0.16, PALO[0], { n: 5, tramos: 1 }).tubo([[0.1, -0.2, q], [-X + 0.1, -1.6, q]], 0.12, PALO[1], { n: 5, tramos: 1 });
    farolDeBarco(m, v, ha, X - 0.1, 0.85, Z - 0.1, 0.8, 1.3); ha.push([...enMundo(m, 0, h * 0.6, d / 2 + 0.5), 3.4]);
    if (ropaA) ropa(m, [-X * 0.9, h * 0.98, Z - 0.3], [X * 0.9, h * 0.98, Z - 0.3], { n: 3, cae: 0.16, s: 0.7, de: ropaA });
  });
}
/** Dónde va un camarote de ancho `w` con el piso a la altura `y`: pegado a la pared de la ola y girado con ella. Sale de la misma curva que la dibuja. */
function enLaPared(y, z, w) {
  const x = (h) => { const k = tallaDe(h), Y = 12 + (y - 12) / k; let q = PARED.getPoint(0), mejor = 99; for (let i = 0; i <= 120; i++) { const p = PARED.getPoint(i / 120); if (Math.abs(p.y - Y) < mejor) { mejor = Math.abs(p.y - Y); q = p; } } return 6 + (q.x - 6) * k; };
  const a = Math.atan2(x(z - 1.2) - x(z + 1.2), 2.4), r = w / 2 + 0.3;
  return { x: x(z) + Math.cos(a) * r, y, z: z + Math.sin(a) * r, ry: -a };
}
/** Un punto de un camarote, en el mundo. */
const deCamarote = (c, x, y, z) => [c.x + x * Math.cos(c.ry) + z * Math.sin(c.ry), c.y + y, c.z - x * Math.sin(c.ry) + z * Math.cos(c.ry)];
/** Una escala de cuerda entre dos puntos. */
const escala = (m, a, b, n = 8) => { for (const l of [-0.32, 0.32]) m.tubo([[a[0] + l, a[1], a[2]], [b[0] + l, b[1], b[2]]], 0.045, SOGA, { n: 4, tramos: 1 }); for (let i = 1; i < n; i++) { const t = i / n; m.caja(0.7, 0.07, 0.09, PALO[1], { x: mezcla(a[0], b[0], t), y: mezcla(a[1], b[1], t), z: mezcla(a[2], b[2], t) }); } };
/** La cubierta del barco grande, en el mundo: `X`, a lo largo; `Z`, de lado. La misma cuenta que `navio` y `casco`. */
const enCubierta = (x, z, X, Z = 0, { ry = -0.1, s = 0.9 } = {}) => { const u = X / 25 + 0.5, h = 2 * (3.2 * Math.max(0, u - 0.52) ** 1.75 + 1.6 * Math.max(0, 0.34 - u) ** 1.5) - 0.27 + 0.02 * X; return [x + s * (X * Math.cos(ry) + Z * Math.sin(ry)), altura(x, z) + 5 * s + 2.2 + s * h, z + s * (Z * Math.cos(ry) - X * Math.sin(ry))]; };
/** La rueda del timón, en la cubierta: su pie, el aro y ocho cabillas. */
function rueda(m, x, z) { const [a, b, c] = enCubierta(x, z, -0.95, 0.72); m.en({ x: a, y: b, z: c, ry: -0.84 }, () => { m.caja(0.42, 0.94, 0.42, PALO[0], { x: 0.34, y: 0.47 }).caja(0.58, 0.12, 0.58, LATON, { x: 0.34, y: 0.98 }); m.en({ y: 1.12, ry: Math.PI / 2 }, () => { m.pon(new T.TorusGeometry(0.6, 0.075, 6, 20), PALO[1]).cil(0.16, 0.16, 0.2, LATON, { rx: Math.PI / 2, n: 10 }); for (let i = 0; i < 4; i++) m.cil(0.045, 0.045, 1.72, PALO[1], { rz: (i * Math.PI) / 4, n: 5 }); }); }); }
/** La caseta de pescar en el hielo: va sobre patines, con su hoyo delante, la caña puesta y el banquito. */
function casetaDePesca(m, v, ha, x, z, o = {}) {
  varado(m, v, [x, z], { ry: o.ry ?? 0, y: 0.05, s: o.s ?? 1 }, () => {
    for (const l of [-1, 1]) m.caja(3.4, 0.16, 0.18, PALO[0], { y: 0.14, z: l * 0.8 });
    m.en({ y: 0.26 }, () => v.en({ y: 0.26 }, () => caseta(m, v, ha, { x: 0, y: 0, w: 2.7, d: 2, h: 1.7, pared: o.pared ?? MOST[0], filo: CAL[0], techo: o.techo ?? VERDE, halo: 2.4 })));
    if (o.puerta) m.caja(0.1, 1.25, 0.74, ROJA[0], { x: 1.38, y: 0.95, z: 0.1 }).esfera(0.06, LATON, { x: 1.46, y: 0.95, z: 0.36, n: 6 });
    if (!o.sola) m.cil(0.78, 0.86, 0.1, '#ffffff', { x: 2.7, y: 0.03, z: 1.5, n: 14 }).cil(0.58, 0.58, 0.12, '#0d4a5c', { x: 2.7, y: 0.035, z: 1.5, n: 14 });
    if (!o.sola) m.tubo([[1.5, 0.05, 1.7], [1.75, 1.15, 1.65], [2.6, 1.75, 1.52]], 0.045, PALO[1], { n: 5, tramos: 5 }).tubo([[2.6, 1.75, 1.52], [2.7, 0.05, 1.5]], 0.018, '#fff4de', { n: 3, tramos: 1 });
    if (!o.sola) m.cil(0.34, 0.3, 0.42, ROJA[0], { x: 1.2, y: 0.24, z: 2.3, n: 9 }).cil(0.26, 0.2, 0.4, '#6d8894', { x: 3.8, y: 0.22, z: 1.9, n: 9 });
  });
}
/** El hoyo de pescar, con su orilla de escarcha, el banquito a un lado y el balde al otro. `banco` y `balde`: dónde, desde el hoyo. */
function hoyo(m, x, z, banco, balde) {
  const y = altura(x, z); m.cil(0.8, 0.9, 0.12, '#ffffff', { x, y: y + 0.04, z, n: 18 }).cil(0.6, 0.6, 0.14, '#0b3f50', { x, y: y + 0.045, z, n: 18 });
  m.cil(0.36, 0.32, 0.46, ROJA[0], { x: x + banco[0], y: y + 0.24, z: z + banco[1], n: 12 }).cil(0.38, 0.38, 0.07, CAL[0], { x: x + banco[0], y: y + 0.48, z: z + banco[1], n: 12 });
  m.cil(0.3, 0.23, 0.44, '#6d8894', { x: x + balde[0], y: y + 0.23, z: z + balde[1], n: 12 }).cil(0.31, 0.31, 0.05, LATON, { x: x + balde[0], y: y + 0.44, z: z + balde[1], n: 12 });
}
/** El trineo de reparto, con sus cajas. */
function trineo(m, v, ha, x, z, o = {}) {
  varado(m, v, [x, z], { ry: o.ry ?? 0, y: 0.05, s: o.s ?? 1 }, () => { for (const l of [-0.5, 0.5]) m.tubo([[-1.5, 0.1, l], [1.1, 0.1, l], [1.7, 0.4, l], [1.75, 0.85, l]], 0.07, ROJA[0], { n: 5, tramos: 9 }); for (let i = 0; i < 4; i++) m.caja(0.6, 0.09, 1.2, TABLA_M[i % 3], { x: -1.1 + i * 0.66, y: 0.42 }); for (const X of [-1, 0.6]) for (const l of [-0.5, 0.5]) m.caja(0.08, 0.34, 0.08, PALO[0], { x: X, y: 0.26, z: l });
    m.caja(0.9, 0.62, 0.8, MOST[0], { x: -0.8, y: 0.78 }).caja(0.94, 0.1, 0.84, PALO[0], { x: -0.8, y: 0.8 }).caja(0.7, 0.5, 0.7, VERDE[0], { x: 0.25, y: 0.72, ry: 0.2 }).cil(0.24, 0.24, 0.6, CAL[1], { x: -0.7, y: 1.3, rz: 1.57, n: 8 }); m.tubo([[1.75, 0.8, 0], [2.5, 0.42, 0.14], [3.3, 0.6, 0.2]], 0.045, SOGA, { n: 4, tramos: 7 }); });
}
/** Lo que quedó metido en el hielo del suelo, a ras: peces acostados y faroles que siguen encendidos. `P`: [x, z, giro, largo, color]. */
function bajoElHielo(m, v, ha) {
  const hondo = (c) => '#' + new T.Color(c).lerp(new T.Color('#1d7f92'), 0.42).getHexString(), llano = (x, z) => { const e = 0.6; return { y: altura(x, z) + 0.035, rx: Math.atan2(altura(x, z + e) - altura(x, z - e), 2 * e) * -1, rz: Math.atan2(altura(x + e, z) - altura(x - e, z), 2 * e) }; };
  for (const [x, z, ry, L, c, o = 0.62] of [[4.4, 107.4, 0.25, 2.7, '#e8604a'], [-2.2, 111.4, -0.1, 2.5, '#f0b544'], [-7.6, 114.4, -0.2, 2.9, '#e8604a'], [-10.4, 86.4, 0.3, 2.6, '#f0b544']]) {
    const q = llano(x, z), s = new T.Shape(), A = L * o; s.moveTo(L * 0.5, 0).quadraticCurveTo(L * 0.2, A * 1.2, -L * 0.28, A * 0.16).lineTo(-L * 0.54, A * 0.7).lineTo(-L * 0.42, 0).lineTo(-L * 0.54, -A * 0.7).lineTo(-L * 0.28, -A * 0.16).quadraticCurveTo(L * 0.2, -A * 1.2, L * 0.5, 0);
    m.en({ x, z, ...q }, () => m.en({ ry }, () => m.pon(new T.ShapeGeometry(s, 5), hondo(c), { rx: -Math.PI / 2 }).cil(L * 0.035, L * 0.035, 0.02, '#17323c', { x: L * 0.32, y: 0.01, z: -L * 0.04, n: 7 })));
  }
  // Un farol acostado: el sombrerete, el vidrio encendido, la base y su asa.
  for (const [x, z, ry, r] of [[-1.4, 107.6, 0.3, 1], [-13.6, 104.8, -0.3, 0.9], [0.4, 90.6, 0.5, 0.9], [-14, 79, 0.2, 1], [-3.4, 60.4, -0.4, 0.95], [-20, 66, 0.3, 1]]) {
    const q = llano(x, z), plano = (g) => new T.ShapeGeometry(new T.Shape(g.map(([a, b]) => new T.Vector2(a * r, b * r)))).rotateX(-Math.PI / 2);
    m.en({ x, z, ...q }, () => m.en({ ry }, () => m.pon(plano([[-0.5, 0.62], [0.5, 0.62], [0.2, 1.02], [-0.2, 1.02]]), '#1c5f6e').pon(plano([[-0.46, -0.78], [0.46, -0.78], [0.38, -0.56], [-0.38, -0.56]]), '#1c5f6e').pon(new T.TorusGeometry(0.24 * r, 0.045, 4, 12).rotateX(Math.PI / 2), '#1c5f6e', { z: -1.18 * r })));
    v.en({ x, z, ...q }, () => v.en({ ry }, () => v.pon(plano([[-0.38, -0.56], [0.38, -0.56], [0.46, 0.62], [-0.46, 0.62]]), '#ffd287'))); ha.push([x, q.y + 0.35, z, 3.2]);
  }
}
/** La llegada: el galeón de la cresta, los dos campamentos, la flota del lomo y el puerto bajo el labio. */
function llegada(m, v, ha, b, o) {
  llegadaDeOla(m, v, ha, b, o);
  { const c = rellanos.cabana; popa(m, v, ha, { ...c, x: c.x + 1.3 }); } // corrida, para que su rótulo no le caiga encima
  { const c = rellanos.cabana; m.en({ x: c.x + 0.9, y: c.y + 0.3, z: c.z - 1.3, ry: 0.12, rz: -0.035, s: 1.06 }, () => { m.cil(0.13, 0.08, 7.2, PALO, { y: 10.3, z: 1.1, n: 8 }).esfera(0.17, LATON, { y: 14, z: 1.1, n: 8 }); for (const l of [-1, 1]) m.tubo([[0, 13.6, 1.2], [2.7 * l, 8.86, 2.25], [5.4 * l, 4.9, 3.2]], 0.035, SOGA, { n: 4, tramos: 8 }); }); }
  cofa(m, v, ha, rellanos.torre);
  remolcador(m, v, ha, [7.6, 25.4], { y: 0.5, ry: 0.42, rz: 0.42, rx: 0.1, s: 1.1 });
  velero(m, v, ha, [17.6, 9.6], { y: 0.35, ry: 0.34, rz: 0.3, rx: 0.04, s: 1 }, [ALQ, ROJA, ROJA, CAL], [ROJA[0], ROJA[2]]);
  velero(m, v, ha, [-0.6, 17.4], { y: 0.3, ry: 0.5, rz: 0.36, s: 0.95 }, [ALQ, VERDE, VERDE, CAL], [MOST[0], MOST[2]]);
  bote(m, v, [21.2, -1.4], { y: 0.3, ry: 0.4, rz: 0.36, s: 1.05 }, [MOST, CAL, MOST, CAL]); bote(m, v, [13.4, 27.6], { y: 0.25, ry: -0.3, rz: 0.2, rx: 0.3 }, [ROJA, CAL, ROJA, CAL]);
  for (const [x, z, s, rz] of [[11.6, 21.4, 0.92, -0.35], [-13.4, 14.6, 1.05, 0.24], [24.4, 1.6, 0.6, -0.3]]) varado(m, v, [x, z], { y: 0.5 * s, rz, rx: 0.14 }, () => boya(m, v, ha, s));
  varado(m, v, [-0.4, 33.6], { y: -0.3, rz: 0.5, ry: 0.4 }, () => ancla(m, 1.5));
  // Bajo el labio: el barco en su cuna, el muelle y los camarotes trepados a la pared.
  navio(m, v, ha, 53, 12, { ry: -0.1, s: 0.9, tiende: 6.6 }); rueda(m, 53, 12); muelle(m, 53, altura(53, 21) + 1.1, 19.4, 13, 2.6);
  const uno = enLaPared(17.4, 7, 4.2), dos = enLaPared(22.2, 2.4, 3.8), tres = enLaPared(27, -2.6, 4.1);
  camarote(m, v, ha, uno.x, uno.y, uno.z, { ry: uno.ry, cual: 'mostaza', w: 4.2, techo: [ALQ, ALQ, ALQ, CAL], ropaA: 1 }); camarote(m, v, ha, dos.x, dos.y, dos.z, { ry: dos.ry, cual: 'crema', w: 3.8, techo: [ALQ, ROJA, ROJA, CAL] }); camarote(m, v, ha, tres.x, tres.y, tres.z, { ry: tres.ry, cual: 'roja', w: 4.1, techo: [ALQ, VERDE, VERDE, CAL], ropaA: 3 });
  escala(m, deCamarote(uno, 1.6, 0.1, 2.2), deCamarote(dos, 0.4, 0, 2.5)); escala(m, deCamarote(dos, 1.5, 0.1, 2.2), deCamarote(tres, 0.4, 0, 2.5));
  // La cala: donde la bahía entra entre el pueblo y la escuela.
  casetaDePesca(m, v, ha, -8.6, 100.4, { ry: 0.3, s: 0.95, sola: true, puerta: true }); hoyo(m, -4.94, 111.1, [2.5, -0.9], [-1.5, 0.35]); hoyo(m, -29.6, 115.2, [2.3, 0.4], [-1.5, 0.4]); casetaDePesca(m, v, ha, -18.6, 73, { ry: -0.2, s: 1.05, pared: ROJA[0], techo: ALQ }); trineo(m, v, ha, -13.2, 111.6, { ry: 0.5, s: 1.25 }); bajoElHielo(m, v, ha);
}
/** Lo que se iza cuando «Tú» llega: en la popa (100k), el empavesado; en la cofa (1M), la vela roja con la montaña; en el galeón de la cima (10M), todas las velas. Sale de los metros que lleva andados (`uTu`), no de la compra. Una sola malla: cada punto sabe dónde está plegado y dónde queda. */
function izadas() {
  const P = [], C = [], Q = [], D = [], L = [], I = []; let luz = 0; const col = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), q = new Modelo(), sDe = (r) => camino.reduce((m, c, i) => { if (i) m.s += Math.hypot(c.p.x - camino[i - 1].p.x, c.p.y - camino[i - 1].p.y, c.p.z - camino[i - 1].p.z); const d = Math.hypot(c.p.x - r.x, c.p.z - r.z) + Math.abs(c.p.y - r.y) * 1.5; if (d < m.d) { m.d = d; m.en = m.s; } return m; }, { d: 1e9, s: 0, en: 0 }).en;
  /** `f`: el punto izado; `g`: el mismo, recogido. `dato`: a los cuántos metros llega, su turno, cuánto lo mueve el aire. */
  const tela = (nx, ny, f, g, tono, s, turno = 0, aire = 0.06) => { const o = P.length / 3; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, t = j / ny; a.set(...f(u, t)).applyMatrix4(q.m); b.set(...g(u, t)).applyMatrix4(q.m).sub(a); P.push(a.x, a.y, a.z); Q.push(b.x, b.y, b.z); D.push(s, turno, aire * Math.sin(Math.PI * Math.min(1, 0.15 + t)), u * 4 + t * 3); L.push(luz); col.set(tono(u, t)).toArray(C, C.length); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = o + j * (nx + 1) + i; I.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); } };
  const vela = (y, w, alto, hondo, tono, s, turno, x0 = 0.1) => tela(16, 12, (u, t) => [x0 + hondo * Math.sin(Math.PI * Math.min(1, 0.1 + t * 0.8)) * (1 - (u * 2 - 1) ** 2 * 0.5), y - alto * t - 0.22 * t * Math.sin(Math.PI * u) * -1, (u - 0.5) * w * mezcla(0.92, 1.04, t)], (u, t) => [x0 + 0.02 + 0.07 * Math.cos(t * 6), y - 0.13 - 0.07 * Math.sin(t * 6), (u - 0.5) * w * 0.88], tono, s, turno);
  // 100k. El asta nueva detrás del sol de latón y dos cuerdas de banderas de señales, de la punta a las esquinas del balcón.
  { const c = rellanos.cabana, s = sDe(c), T0 = ['#e8604a', '#fff1d8', '#f0b544', '#2f8f88', '#fff1d8', '#3d6fa8', '#ef7d3c']; q.en({ x: c.x + 1.3 - 0.4, y: c.y + 0.3, z: c.z - 1.3, ry: 0.12, rz: -0.035, s: 1.06 }, () => { for (const l of [-1, 1]) for (let i = 0; i < 9; i++) { const u0 = (i + 0.75) / 9.6, A = [0, 13.6, 1.3], B = [5.4 * l, 4.9, 3.3], en = (k) => [mezcla(A[0], B[0], k), mezcla(A[1], B[1], k) - 1.1 * 4 * k * (1 - k) * 0.35, mezcla(A[2], B[2], k)], [x, y, z] = en(u0), c1 = T0[(i + (l > 0 ? 3 : 0)) % 7], c2 = T0[(i + (l > 0 ? 5 : 2)) % 7], cual = i % 3; tela(4, 4, (u, t) => [x + (u - 0.5) * 0.86, y - 0.06 - t * 0.92, z + 0.05], (u, t) => [B[0] + (u - 0.5) * 0.16, B[1] + 0.15 - t * 0.2, B[2] + 0.1], (u, t) => (cual === 0 ? (u > 0.5 ? c1 : c2) : cual === 1 ? (Math.abs(u - 0.5) < 0.2 && Math.abs(t - 0.5) < 0.2 ? c1 : c2) : t > 0.5 ? c1 : c2), s, (1 - u0) * 1.6, 0.09); } }); }
  // 1M. La mayor de la cofa, roja, con la montaña en crema; y la de arriba.
  { const t9 = rellanos.torre, s = sDe(t9); q.en({ x: t9.x + 0.6, y: t9.y - 0.4, z: t9.z - 1, rz: 0.05, ry: 0.2 }, () => q.en({ ry: -Math.PI / 2, z: 0.62 }, () => { const W = 7.6, AL = 3.5, HO = 0.95, Y = 6.1, en = (u, h, x0) => { const z = 1 - h; return [x0 + HO * Math.sin(Math.PI * Math.min(1, 0.1 + z * 0.8)) * (1 - (u * 2 - 1) ** 2 * 0.5), Y - AL * z + 0.22 * z * Math.sin(Math.PI * u), (u - 0.5) * W * mezcla(0.92, 1.04, z)]; }, cumbre = (u) => Math.max(0.86 - Math.abs(u - 0.41) * 2.5, 0.68 - Math.abs(u - 0.68) * 2.2, 0.17), recogido = (u) => [0.24, Y - 0.2, (u - 0.5) * W * 0.92]; vela(Y, W, AL, HO, (_u, q) => (q < 0.05 || q > 0.92 ? '#f3dfb6' : q < 0.13 ? '#a5301f' : '#c23f2f'), s, 0);
    // La montaña va cosida encima, con su propio borde: la ladera en mostaza y la nieve en blanco.
    const EJE = [0.14, 0.2, 0.26, 0.31, 0.35, 0.38, 0.41, 0.44, 0.48, 0.52, 0.555, 0.59, 0.63, 0.66, 0.68, 0.7, 0.74, 0.79, 0.84, 0.88], deU = (k) => EJE[Math.round(k * (EJE.length - 1))], nieve = (u) => Math.max(0.17, Math.min(cumbre(u), 0.5 + 0.055 * Math.cos(u * 74)));
    tela(EJE.length - 1, 5, (k, q) => en(deU(k), mezcla(nieve(deU(k)), 0.17, q), 0.15), (k) => recogido(deU(k)), () => '#f0b544', s, 0); tela(EJE.length - 1, 4, (k, q) => en(deU(k), mezcla(cumbre(deU(k)), nieve(deU(k)), q), 0.152), (k) => recogido(deU(k)), () => '#ffffff', s, 0); vela(13.2, 4.8, 1.25, 0.35, (_u, t) => (t > 0.85 ? '#f3dfb6' : '#c23f2f'), s, 1.2); })); }
  // 10M. El galeón larga todo: las dos bajas, el velacho y el foque.
  { const s = sDe(camino.at(-1).p), raya = (_u, t) => (t > 0.86 ? '#dff0f8' : t > 0.36 && t < 0.56 ? '#e0683a' : '#fbf0d6'); q.en({ x: 41.6, y: 60.2, z: -8.4, ry: -0.36, rz: 0.12, rx: 0.17, s: 1.26 }, () => { luz = 0.42; for (const [x, y, w, al, turno] of [[-0.9, 3.4, 5.1, 1.95, 0], [3.1, 4.58, 3.3, 1.3, 0.7], [3.1, 2.92, 4.2, 1.5, 0.3]]) q.en({ x, ry: 1.02 }, () => vela(y, w, al, 0.95, raya, s, turno, 0.14)); tela(10, 10, (u, t) => { const X = mezcla(mezcla(9.0, 3.5, t), 4.6, u), Y = mezcla(mezcla(3.72, 5.25, t), 2.5, u); return [X, Y, 0.42 * Math.sin(Math.PI * u) * Math.sin(Math.PI * t)]; }, (u, t) => { const X = 8.75 - 1.9 * t, r = 0.17 + 0.03 * Math.sin(t * 19); return [X, 2.42 + (X - 6.2) * 0.4375 + r * Math.cos(u * 6.28), r * Math.sin(u * 6.28)]; }, (u, _t) => (u > 0.4 && u < 0.6 ? '#e0683a' : '#fbf0d6'), s, 1.1); luz = 0; }); }
  // Y la guirnalda: de la popa al bauprés, por la punta de los dos palos. Cada farolito nace de su cuerda.
  { const s = sDe(camino.at(-1).p); q.en({ x: 41.6, y: 60.2, z: -8.4, ry: -0.36, rz: 0.12, rx: 0.17, s: 1.26 }, () => { const ANDA = [[-6.6, 3.2, 0], [-0.9, 7.15, 0], [3.1, 6.15, 0], [9.3, 3.75, 0]]; luz = 1; let n = 0; for (let k = 0; k < 3; k++) { const A = ANDA[k], B = ANDA[k + 1], N = [8, 5, 7][k]; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, x = mezcla(A[0], B[0], u), y = mezcla(A[1], B[1], u) - 0.9 * u * (1 - u) * 2 - 0.12; tela(6, 4, (a1, b1) => [x + 0.17 * Math.sin(b1 * Math.PI) * Math.cos(a1 * 6.2832), y + 0.2 * Math.cos(b1 * Math.PI), 0.17 * Math.sin(b1 * Math.PI) * Math.sin(a1 * 6.2832)], () => [x, y + 0.2, 0], () => '#ffd27a', s, 0.4 + n++ * 0.09, 0); } } luz = 0; }); }
  const g = new T.BufferGeometry(); g.setAttribute('luz', new T.Float32BufferAttribute(L, 1)); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('quita', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('dato', new T.Float32BufferAttribute(D, 4)); g.setIndex(I); g.computeVertexNormals();
  const o = new T.Mesh(g, mate({ side: T.DoubleSide }, { cabezaV: 'attribute vec3 quita; attribute vec4 dato; attribute float luz; varying float vLuz; uniform float uTu, uReloj;', cabeza: 'varying float vLuz;', brillo: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1.,.80,.50)*1.35, vLuz*uNoche);', vertice: 'float izA = smoothstep(dato.x - 2.4 + dato.y, dato.x - .4 + dato.y, uTu + 1.6); vLuz = luz*izA; transformed += quita*(1. - izA) + normal*dato.z*izA*sin(uReloj*1.47 + dato.w);' })); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o;
}
const ESPALDA = [];
/** La banquisa del borde del lago, la que se ve enfrente desde las paradas: placas montadas unas sobre otras, y cada tanto un bloque que quedó de pie. */
function banquisa(m) {
  const az = semilla(191), C = [['#6fc0cf', '#f4fbfb'], ['#8fd0da', '#ffffff'], ['#57b3c6', '#e6f4f5']], losa_ = (x, y, z, r, h, o = {}) => { const g = new T.CylinderGeometry(r * (h > 1.4 ? 0.62 : 0.92), r, h, h > 1.4 ? 5 : 6 + ((az() * 3) | 0), 1).toNonIndexed(), p = g.attributes.position; if (h > 1.4) for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + 0.55 * p.getX(i) - 0.2 * p.getZ(i)); g.computeVertexNormals(); m.pon(g, C[(az() * 3) | 0], { x, y, z, ry: az() * 6, ...o }); };
  for (let x = -74; x < 96; x += 3.1 + az() * 2.6) {
    const g = az(), r = 1.3 + az() * 1.5; losa_(x, 0.12, 190.7 - az() * 0.9, r, 0.75 + az() * 0.3, { sx: 1.35, rx: (az() - 0.5) * 0.12 }); if (g > 0.45) losa_(x + 1.2, 0.72, 188.6 - az() * 1.6, r * 0.8, 0.42, { sx: 1.3, rx: -0.1 - az() * 0.2, rz: (az() - 0.5) * 0.3 });
    if (g > 0.8) { losa_(x + 0.6, 1.2, 186.6, 1.15, 2.6 + az() * 1.4, { rz: (az() - 0.5) * 0.24, sx: 0.8 }); losa_(x + 2, 0.8, 187.4, 0.8, 1.6, { rz: 0.2, sx: 0.8 }); } else if (g < 0.3) losa_(x + 2, 0.36, 176 - az() * 16, 1.7, 0.3, { sx: 1.5 });
  }
}
function propio(m) { propioDeOla(m); banquisa(m); pasarela(m, { abre: (x, z) => z > 90 && Math.hypot(x + 11.2, z - 94.2) < 1.95 }); void A_; }
function agüita(G) {
  G.add(laOla(), aurora(), izadas());
  const d = new Modelo(); ballena(d);
  cardumen(d, [[0.40, 14, 1, '#e8604a'], [0.34, 11, 1.05, '#f0b544'], [0.29, 8, 1, '#e8604a'], [0.24, 10.4, 0.9, '#fff1d8'], [0.46, 11.6, 0.95, '#fff1d8'], [0.45, 16.4, 0.85, '#f0b544']]);
  const o = new T.Mesh(d.geometria(), mate({ side: T.DoubleSide }, POR_DENTRO)); o.castShadow = false; o.receiveShadow = true; G.add(o);
}
