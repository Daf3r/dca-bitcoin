// Las piezas del reino (borrador): las murallas que nacen de la peña, las tres puertas, las casas, la capital, la torre de los libros y quienes viven ahí.
const { cuerpo, obra, monte, cerro, PENAS, en, PUERTAS } = SUYO, PIEDRAS = ['#efe2c6', '#e6d6b4', '#f4ead3'], ANIL = [['#22356f', '#4d6bb8'], ['#2b3f88', '#6081cc'], ['#1d3a6a', '#43699f']], BLANCA = '#fffaf0', REAL = ['#263f9e', '#6d92e4'];
/** Cada anillo, con lo suyo: abajo, las paredes de color y las tejas del pueblo; en medio, crema y pizarra lila; arriba, blanco y añil. */
const PAREDES_DE = [['#f7cd86', '#a6d6bd', '#f1ae9b', '#b2d0e2', '#f6e0b4'], ['#fbf1dc', '#f6e6c6', '#fff7e8', '#f3dcc0'], ['#fffaf0', '#f6f0e6']], TECHOS_DE = [[['#a03c28', '#e2805a'], ['#b1462e', '#ec9670'], ['#7c3f34', '#b87866']], [['#4b447c', '#8c80bf'], ['#2b3f88', '#6081cc'], ['#5a4a72', '#9c86b4']], [ANIL[0], ANIL[1]]];
const PORTON = ['#2f8a7c', '#b9482f', '#d08a2c', '#7a4526', '#8a3c62'];
/** La versión ligera, la del teléfono y la de la calidad automática: está todo, con menos vecinos, pinos y libros, y losas más largas. */
const LIGERA = () => new Modelo().detalle < 1;
/** Lo que se va juntando: `s`, de sillares; `p`, pintado; `t`, los techos. Las ventanas, las lámparas y los libros llevan lo suyo. */
const REJA = new Modelo(), FLOR = new Modelo(), FUEGOS = [];
const S = new Modelo(), MUROS = [0, 1, 2].map(() => new Modelo()), P = new Modelo(), TE = new Modelo(), VENTANAS = [], LAMPARAS = [], LIBROS = [];
// Los techos llevan cuánto falta para el alero (0) o la cumbrera (1): de ahí sale el borde del manto de nieve.
TE.pon = function (g, c, o) { Modelo.prototype.pon.call(this, g, c, o); const q = this.partes.at(-1).attributes, p = q.position.array, h = q.hueso.array; let a = 1e9, b = -1e9; for (let i = 1; i < p.length; i += 3) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); } for (let i = 0; i < h.length; i++) h[i] = (p[i * 3 + 1] - a) / (b - a || 1); return this; };
const ROCAS = new Modelo();
// Todo esto se ve de lejos: los bloques llevan bisel solo arriba (20 triángulos en vez de 108) y lo redondo, menos lados.
for (const q of [S, P, TE, ...MUROS]) { q.detalle = 0.8; q.bloque = function (w, h, d, c, o = {}) { return this.pon(piedra(w, h, d, Math.min(o.r ?? 0.05, w * 0.3, h * 0.3, d * 0.3), true, Math.max(w, h, d) < 1.3), c, o); }; }
const LIBRERIA = [53, -7.4], caraPlana = (r0, r1, h, n) => tallada(new T.CylinderGeometry(r0, r1, h, n, 1));
const todos = (donde, f) => { S.en(donde, () => P.en(donde, () => TE.en(donde, f))); };
/** Una ventana con su arco: [dónde, ancho, alto]. Se prende cuando «Tú» pasó por esa altura. */
const ventanita = (x, y, z, w = 0.8, h = 1.2, ry = 0) => VENTANAS.push([P.m.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x, y, z)), w, h]);
const farolon = (x, y, z, r = 0.24) => LAMPARAS.push([P.m.clone().multiply(new T.Matrix4().makeTranslation(x, y, z)), r]);
/** Una torre redonda, de diez caras: nace ancha, con su cornisa, sus almenas o su techo, y sus ventanas en caracol. */
function torre(x, z, y0, y1, r, { techo = 0, n = 10, almenas = !techo, luces = 3, mira = 0, tono = 0, bola = true, de = PIEDRAS[tono % 3], tejas = ANIL[tono % 3], ancha = 1.3 } = {}) {
  const c = de, H = y1 - y0;
  todos({ x, y: y0, z, ry: mira }, () => {
    S.pon(caraPlana(r * 1.02, r * ancha, H * 0.36, n), c, { y: H * 0.18 }).pon(caraPlana(r, r * 1.02, H * 0.64 + 0.02, n), c, { y: H * 0.68 });
    S.pon(caraPlana(r * 1.28, r * 1.02, 0.7, n), '#f6edd8', { y: H - 0.1 }).pon(caraPlana(r * 1.28, r * 1.28, 0.5, n), '#f6edd8', { y: H + 0.5 });
    if (almenas) for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * ARO; S.bloque(r * 0.42, 0.75, 0.42, '#f6edd8', { x: Math.sin(a) * r * 1.14, y: H + 1.05, z: Math.cos(a) * r * 1.14, ry: a, r: 0.06 }); }
    if (techo) { TE.pon(caraPlana(0.02, r * 1.5, techo, n), tejas, { y: H + 0.7 + techo / 2 }).pon(caraPlana(r * 1.5, r * 1.36, 0.22, n), '#1b2c5c', { y: H + 0.62 }); if (bola) P.cil(0.05, 0.05, 1, '#e8b64a', { y: H + techo + 1, n: 5 }).esfera(0.2, '#ffd873', { y: H + techo + 1.5, n: 8 }); }
    for (let i = 0; i < luces; i++) { const a = (i % 3 - 1) * 0.63, y = mezcla(H * 0.45, H - 1.4, luces > 1 ? i / (luces - 1) : 1), q = r * 1.0; P.en({ y, ry: a }, () => { S.bloque(0.98, 1.5, 0.16, '#fbf4e2', { z: q * Math.cos(Math.PI / n), r: 0.05 }); ventanita(0, 0, q * Math.cos(Math.PI / n) + 0.09, 0.56, 1.1); }); }
  });
}
/** La muralla del anillo `k`, de `g0` a `g1` grados: talud de piedra que sale de la peña, cordón, antepecho y almenas. */
function muralla(k, g0, g1, { baja = 3.6, sube = 1.25, entra = 0.5 } = {}) {
  const l = []; let ant = null; for (let g = g0; g >= g1; g -= 0.5) { const [x, z] = en(k, g, entra); if (ant && Math.hypot(x - ant[0], z - ant[1]) < 1.7 && g > g1) continue; ant = [x, z]; const [u, w] = en(k, g, entra - 1), L = Math.hypot(u - x, w - z); l.push([x, PENAS[k].piso(x), z, (u - x) / L, (w - z) / L]); }
  const PER = [[k ? -2 : -0.3, -baja], [0.5, -baja * 0.6], [0.1, -0.25], [0.34, -0.12], [0.34, 0.2], [0.1, 0.32], [0.1, sube], [-0.8, sube], [-0.8, -0.6]], p = [], az = semilla(k * 7 + g0);
  const v = (i, j) => { const [x, y, z, a, b] = l[i], [o, h] = PER[j]; return [x + a * o, y + h, z + b * o]; };
  for (let i = 0; i + 1 < l.length; i++) for (let j = 0; j + 1 < PER.length; j++) { const a = v(i, j), b = v(i + 1, j), c = v(i + 1, j + 1), d = v(i, j + 1); p.push(...a, ...b, ...c, ...a, ...c, ...d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); MUROS[k].pon(g, PIEDRAS[0]);
  l.forEach(([x, y, z, a, b], i) => { if (i % 1 || i === l.length - 1) return; const n = l[i + 1], ry = Math.atan2(a, b); S.bloque(0.95, 0.8, 0.86, PIEDRAS[i % 3], { x: (x + n[0]) / 2 - a * 0.35, y: (y + n[1]) / 2 + sube + 0.36, z: (z + n[2]) / 2 - b * 0.35, ry, r: 0.07 }); if (i % 4 === 2) farolon(x - a * 0.35, y + sube + 0.98, z - b * 0.35, 0.2); void az; });
}
/** Un contrafuerte que baja por la peña, y una saetera con luz a cada lado. */
function contrafuerte(k, g, baja = 5, luz = true) { const [x, z] = en(k, g, 0.1), [a, b] = en(k, g, -1), y = PENAS[k].piso(x), ry = Math.atan2(a - x, b - z); todos({ x, y, z, ry }, () => { S.pon(caraPlana(0.75, 1.75, baja + 0.6, 4), PIEDRAS[(g | 0) % 3], { y: -baja / 2 - 0.1, z: 0.35, ry: Math.PI / 4, sx: 1.05 }).bloque(1.5, 0.3, 1.5, '#f6edd8', { y: 0.24, z: 0.3, r: 0.06 }); if (luz) for (const l of [-1, 1]) { S.bloque(0.74, 1.5, 0.2, '#f6edd8', { x: l * 2.2, y: -1.5, z: 0.42, r: 0.05 }); ventanita(l * 2.2, -1.5, 0.54, 0.34, 1.1); } }); }
/** El muro con su arco, de `w` por `h`, y el hueco de `a` por `b`. */
const arco = (w, h, a, b, d) => { const s = new T.Shape([[-w / 2, -3], [w / 2, -3], [w / 2, h], [-w / 2, h]].map((q) => new T.Vector2(...q))), q = new T.Path(); q.moveTo(-a / 2, -2.9); q.lineTo(-a / 2, b - a / 2); q.absarc(0, b - a / 2, a / 2, Math.PI, 0, true); q.lineTo(a / 2, -2.9); q.lineTo(-a / 2, -2.9); s.holes.push(q); return tallada(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 9 }).translate(0, 0, -d / 2)); };
/** Las dovelas del arco. */
const dovelas = (a, b, z, c = '#fbf4e2') => { for (let i = 0; i < 11; i++) { const t = (i / 10) * Math.PI; S.bloque(0.72, 0.66, 0.3, i % 2 ? c : '#dcc79c', { x: -Math.cos(t) * (a / 2 + 0.3), y: b - a / 2 + Math.sin(t) * (a / 2 + 0.3), z, rz: Math.PI / 2 - t + Math.PI / 2, r: 0.05 }); } };
/** Los paños que cuelgan: añil liso, con su filo dorado. El único símbolo es la bandera. */
const pano = (x, y, z, w, h) => { P.bloque(w, h, 0.07, '#2c4796', { x, y: y - h / 2, z, r: 0.02 }).bloque(w + 0.2, 0.14, 0.16, '#e8b64a', { x, y, z, r: 0.04 }); for (const l of [-1, 1]) P.bloque(0.12, h, 0.09, '#e8b64a', { x: l * (w / 2 - 0.16), y: y - h / 2, z, r: 0.02 }); P.bloque(w, 0.14, 0.09, '#e8b64a', { x, y: y - h + 0.1, z, r: 0.02 }); };
// ── Las tres puertas: tres sitios distintos ──
function puertaUno([x, z, y, ry]) { // Dos torres redondas y gordas, con sus hojas abiertas: aquí se entra.
  todos({ x, y, z, ry }, () => {
    S.pon(arco(8.2, 9.6, 5.4, 8.4, 2.2), PIEDRAS[1]); dovelas(5.4, 8.4, 1.16); S.bloque(8.4, 0.5, 2.7, '#f6edd8', { y: 9.7, r: 0.08 }); for (let i = 0; i < 4; i++) S.bloque(1, 0.8, 0.5, '#f6edd8', { x: -2.4 + i * 1.6, y: 10.3, z: 1.1, r: 0.07 });
    // El rastrillo: se recoge en lo alto del arco cuando «Tú» llega.
    REJA.en({ x, y, z, ry }, () => { for (let i = 0; i < 7; i++) REJA.bloque(0.2, 8.2, 0.2, '#5a4a40', { x: -2.4 + i * 0.8, y: 4.2, z: -0.6, r: 0.03 }).pon(new T.ConeGeometry(0.17, 0.5, 5).rotateX(Math.PI), '#d9c79a', { x: -2.4 + i * 0.8, y: 0.05, z: -0.6 }); for (let i = 0; i < 8; i++) REJA.bloque(5.2, 0.18, 0.14, '#6d5a4c', { y: 0.9 + i, z: -0.6, r: 0.03 }); });
    for (const l of [-1, 1]) { S.pon(caraPlana(0.55, 0.8, 1.7, 8), PIEDRAS[1], { x: l * 4.4, y: 0.55, z: 4.4 }); P.torno([[0, 0], [0.5, 0.05], [0.95, 0.5], [1.02, 0.72], [0.9, 0.7], [0, 0.5]], '#5a4a40', { x: l * 4.4, y: 1.35, z: 4.4, n: 12 }); FUEGOS.push(new T.Vector3(l * 4.4, 1.95, 4.4).applyMatrix4(P.m)); }
    
  });
  const c = Math.cos(ry), s = Math.sin(ry); for (const l of [-1, 1]) torre(x + l * 4.75 * c, z - l * 4.75 * s, y - 3.4, y + 9.4, 1.8, { techo: 2, luces: 3, mira: ry, tono: l + 1, ancha: 1.42, bola: false, tejas: TECHOS_DE[0][0] });
  for (const l of [-1, 1]) farolon(x + l * 3.2 * c + 1.5 * s, y + 6.2, z - l * 3.2 * s + 1.5 * c, 0.34);
}
function puertaDos([x, z, y, ry]) { // Un maquilishuat viejo que creció encima del arco: sus raíces lo abrazan y de las ramas cuelgan faroles.
  const az = semilla(37), COPAS = [['#c9558c', '#ffb0d2'], ['#d9689b', '#ffc6df'], ['#b9467c', '#f79ac4']], PALO = ['#5d3f2c', '#86603f'];
  todos({ x, y, z, ry }, () => {
    S.pon(arco(9.8, 10.8, 6.6, 9.7, 2.2), PIEDRAS[2]); dovelas(6.6, 9.7, 1.16, '#e8c98c'); S.bloque(10.4, 0.42, 2.7, '#f6edd8', { y: 10.9, r: 0.08 });
    for (const l of [-1, 1]) S.bloque(1.4, 17.2, 2.8, PIEDRAS[0], { x: l * 4.6, y: 1.6, r: 0.1 });
    P.en({ y: 1.2, sx: 1.17 }, () => {
    P.tubo([[-2.7, 9.4, 0.2], [-1.7, 10.9, 0.1], [-0.3, 11.9, 0], [0.5, 13.4, -0.2]], (t) => mezcla(1.05, 0.5, t), PALO, { n: 9, tramos: 12 });
    for (const [g, l] of [[0.36, [[-2.4, 10, 0.5], [-3.5, 9.9, 1.3], [-3.9, 8.6, 1.56], [-3.5, 6.6, 1.56], [-3.8, 4.6, 1.52]]], [0.3, [[-1.6, 10.4, 0.6], [0.6, 9.95, 1.4], [2.4, 9.8, 1.5], [3.4, 8.7, 1.56], [3.2, 7.2, 1.54]]], [0.36, [[-2.9, 9.9, 0.3], [-4.5, 9.7, 0.7], [-4.75, 7.9, 0.9], [-4.7, 5.8, 0.8]]], [0.3, [[2, 9.9, 1.4], [4.3, 9.6, 1.2], [4.72, 8, 1], [4.7, 6.8, 0.9]]], [0.3, [[-2, 10.2, 0.8], [-2.5, 9.8, 1.36], [-2.7, 9, 1.3], [-2.9, 8.1, 1.24]]]]) P.tubo(l, (t) => mezcla(g, 0.05, t ** 1.3), PALO, { n: 7, tramos: 16 });
    for (const l of [[[0.2, 12.4, 0], [2.2, 13.2, 0.4], [3.8, 13.3, 0.6]], [[-0.8, 11.6, 0], [-2.6, 12.9, 0.4], [-4, 13.1, 0.3]], [[0.2, 12.8, 0], [0.4, 14.2, 0.8]]]) P.tubo(l, (t) => mezcla(0.4, 0.14, t), PALO, { n: 7, tramos: 8 });
    for (let i = 0; i < 40; i++) { const a = az() * ARO, r = Math.sqrt(az()), u = Math.cos(a) * r, w = Math.sin(a) * r, s = mezcla(1.25, 0.8, r) * mezcla(0.85, 1.2, az()); FLOR.m = P.m; FLOR.pon(caraBola(s, i), COPAS[i % 3], { x: 1.7 + u * 4.5, y: 13 + (1 - r * r) * 1.8 + (az() - 0.5) * 0.9, z: w * 2.5, sy: 0.78, ry: az() * 6 }); }
    for (const [u, h, w] of [[-3.7, 11, 1.7], [-1.9, 11.4, 2.1], [2, 11.3, 2.1], [3.8, 11.1, 1.7]]) { P.cil(0.03, 0.03, 1.3, '#5d3f2c', { x: u, y: h + 0.8, z: w, n: 4 }); farolon(u, h, w, 0.26); }
    });
  });
}
/** Una copa de caras, no de bola lisa. */
function caraBola(r, i) { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position, az = semilla(i + 3), v = new Map(); for (let k = 0; k < p.count; k++) { const q = `${p.getX(k).toFixed(2)},${p.getY(k).toFixed(2)},${p.getZ(k).toFixed(2)}`; if (!v.has(q)) v.set(q, 0.9 + az() * 0.2); const s = v.get(q); p.setXYZ(k, p.getX(k) * s, p.getY(k) * s, p.getZ(k) * s); } g.computeVertexNormals(); return g; }
function puertaTres([x, z, y, ry]) { // La capital: dos agujas delgadas y un arco dorado.
  todos({ x, y, z, ry }, () => { S.pon(arco(7.6, 9, 5.4, 8.2, 1.3), BLANCA); dovelas(5.4, 8.2, 0.7, '#f2c25a'); P.bloque(7.8, 0.36, 1.7, '#e8b64a', { y: 9.1, r: 0.08 }); });
  const c = Math.cos(ry), s = Math.sin(ry); for (const l of [-1, 1]) torre(x + l * 4.4 * c, z - l * 4.4 * s, y - (l < 0 ? 10 : 3), y + 8.6, 1.02, { techo: 3.4, luces: 2, mira: ry - 0.9, tono: 1, n: 8, de: BLANCA, tejas: REAL });
}
let CASAS = 0;
/** Una casa para un oso de aquí (3.4 m), con las paredes y las tejas de su anillo. `tipo`: 0, de entramado; 1, con torrecita; 2, con balcón y el techo de lado; 3, adosada, de una sola agua. `n`, pisos. */
function casa(x, y, z, ry, w, n, az, tipo = 0, anillo = 0) {
  const i = CASAS++, de = (l, k) => l[(i * k) % l.length], c = de(PAREDES_DE[anillo], 2), p = de(PORTON, 3), t = de(TECHOS_DE[anillo], 1), H = 4.5 + (n - 1) * 3.6, d = tipo === 3 ? 3.4 : 4.1, alto = tipo === 3 ? 2.2 : tipo === 2 ? 2.7 : w * 0.82, Z = d / 2;
  todos({ x, y, z, ry }, () => {
    P.bloque(w, H + 1.4, d, c, { y: H / 2 - 0.7, r: 0.1 }); S.bloque(w + 0.24, 1.5, d + 0.24, PIEDRAS[1], { y: 0.05, r: 0.08 });
    const lado = az() < 0.5 ? -1 : 1, X = tipo === 1 ? -(w * 0.5 - 1.6) : lado * (w * 0.5 - 1.6), viga = anillo ? '#6b4a33' : '#fff3dc';
    if (tipo < 2) { // el techo de dos aguas, de frente
      const k = Math.atan2(alto, w / 2), L = Math.hypot(alto, w / 2) + 0.75; P.pon(prisma(w, alto - 0.35, d), c, { y: H }); for (const l of [-1, 1]) TE.bloque(L, 0.3, d + 1.1, t, { x: l * (w / 4 + 0.14), y: H + alto / 2 - 0.1, z: 0.1, rz: -l * k, r: 0.06 });
      ventanita(0, H + alto * 0.34, Z + 0.06, 0.7, 0.9); P.bloque(0.95, 1.15, 0.1, p, { y: H + alto * 0.34, z: Z + 0.01, r: 0.04 });
      if (!tipo) { P.bloque(w + 0.1, 0.24, 0.12, viga, { y: H, z: Z + 0.03, r: 0.03 }); for (const l of [-1, 1]) P.bloque(0.2, alto * 0.62, 0.1, viga, { x: l * w * 0.17, y: H + alto * 0.3, z: Z + 0.03, r: 0.03 }).bloque(0.2, H, 0.1, viga, { x: l * (w / 2 - 0.12), y: H / 2, z: Z + 0.02, r: 0.03 }).bloque(0.17, 1.7, 0.08, viga, { x: l * w * 0.29, y: H + 0.75, z: Z + 0.02, rz: l * 0.75, r: 0.03 }); }
    } else if (tipo === 2) { // el techo de lado y un balcón corrido
      const k = Math.atan2(alto, d / 2), L = Math.hypot(alto, d / 2) + 0.7; P.pon(prisma(d, alto - 0.3, w), c, { y: H, ry: Math.PI / 2 }); for (const l of [-1, 1]) TE.bloque(w + 1, 0.3, L, t, { y: H + alto / 2 - 0.08, z: l * (d / 4 + 0.14), rx: l * k, r: 0.06 });
      const b = n > 1 ? 4 : 3.75; P.bloque(w * 0.8, 0.2, 1.3, '#8a5634', { y: b, z: Z + 0.6, r: 0.04 }).bloque(w * 0.8, 0.14, 0.14, '#8a5634', { y: b + 1, z: Z + 1.16, r: 0.03 }); for (let i = 0; i <= 6; i++) P.bloque(0.12, 1, 0.12, '#a8703f', { x: (i / 6 - 0.5) * w * 0.78, y: b + 0.5, z: Z + 1.16, r: 0.02 }); for (let i = 0; i < 5; i++) P.esfera(0.26, ['#e84d6f', '#ffd35a', '#f58ab0', '#4f9a48', '#e84d6f'][i], { x: (i / 4 - 0.5) * w * 0.6, y: b + 1.12, z: Z + 1.2, n: 6 });
    } else { TE.bloque(w + 0.9, 0.3, Math.hypot(alto, d) + 0.9, t, { y: H + alto / 2, z: 0.15, rx: Math.atan2(alto, d), r: 0.06 }); P.bloque(w, alto, 0.4, c, { y: H + alto / 2 - 0.2, z: -Z + 0.3, r: 0.05 }); for (const l of [-1, 1]) P.pon(prisma(d, alto - 0.2, 0.2), c, { x: l * (w / 2 - 0.12), y: H, z: 0, ry: Math.PI / 2, sx: 0.98 }); }
    if (tipo === 1) { const u = w / 2 - 0.1, h = H + 1.6; S.pon(caraPlana(1.12, 1.24, h, 8), PIEDRAS[2], { x: u, y: h / 2 - 0.5, z: Z - 0.2 }); TE.pon(caraPlana(0.02, 1.6, 3, 8), t, { x: u, y: h + 1, z: Z - 0.2 }); P.esfera(0.17, '#ffd873', { x: u, y: h + 2.6, z: Z - 0.2, n: 7 }); ventanita(u, H - 0.2, Z + 0.86, 0.5, 1); }
    P.bloque(2.1, 2.9, 0.16, '#fff7e8', { x: X, y: 1.45, z: Z + 0.03, r: 0.05 }).pon(new T.CylinderGeometry(1.05, 1.05, 0.16, 16), '#fff7e8', { x: X, y: 2.84, z: Z + 0.03, rx: Math.PI / 2 }); // el marco
    P.bloque(1.62, 2.8, 0.2, p, { x: X, y: 1.4, z: Z + 0.07, r: 0.04 }).pon(new T.CircleGeometry(0.81, 12, 0, Math.PI), p, { x: X, y: 2.78, z: Z + 0.18 }).esfera(0.1, '#ffce5a', { x: X + 0.5, y: 1.5, z: Z + 0.24, n: 6 });
    const v = (a, b, W = 1.15, A = 1.4) => { P.bloque(W + 0.34, A + 0.34, 0.15, p, { x: a, y: b, z: Z + 0.03, r: 0.04 }); ventanita(a, b, Z + 0.13, W, A); if (tipo !== 2 && az() < 0.7) for (let i = 0; i < 4; i++) P.esfera(0.2, ['#e84d6f', '#ffd35a', '#f58ab0', '#4f9a48'][i], { x: a - 0.45 + i * 0.3, y: b - A / 2 - 0.2, z: Z + 0.28, n: 6 }); };
    v(-Math.sign(X) * (w * 0.5 - (tipo === 1 ? 2 : 1.35)), 2.1); for (let i = 1; i < n; i++) { v(-w * 0.24, 5.9 + (i - 1) * 3.6); v(tipo === 1 ? w * 0.1 : w * 0.24, 5.9 + (i - 1) * 3.6); }
    if (tipo !== 1) S.bloque(0.8, 2.6, 0.8, PIEDRAS[1], { x: -lado * w * 0.28, y: H + alto * 0.8, z: -0.6, r: 0.06 });
    farolon(X - Math.sign(X) * -1.35, 2.9, Z + 0.4, 0.16);
  });
}
const lejosDe = (x, y, z, r, alto = 5) => !camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < r && Math.abs(c.p.y - y) < alto);
function caserio() {
  const az = semilla(23);
  // [anillo, grados, cuánto adentro, ancho, pisos, hechura]: en grupos, con su hueco de roca entre uno y otro.
  for (const [k, g, e, w, n, tipo] of [[0, 93.6, 8.2, 5, 1, 0], [0, 82.4, 8.4, 5.2, 1, 2], [0, 153, 6.6, 5.4, 2, 1], [0, 143, 6.8, 5.6, 1, 2], [0, 21, 8, 5.8, 2, 1], [0, 9, 7.4, 5.4, 1, 0], [0, -3, 7, 5.2, 1, 3], [1, 82, 8.8, 6, 2, 0], [1, 68.5, 8.4, 5.4, 1, 1], [1, 58, 8.2, 5.2, 1, 3], [2, 158, 5, 5, 1, 0], [2, 138, 4.6, 4.8, 1, 3]]) { const [x, z] = en(k, g, e), [xa, za] = en(k, g + 3, e), [xb, zb] = en(k, g - 3, e); casa(x, PENAS[k].piso(x) + 0.05, z, Math.atan2(-(zb - za), xb - xa) * 0.55, w, n, az, tipo, k); }
}
/** La primera cuadra, lo que se ve por la puerta grande: dos casas del pueblo, unas gradas que suben entre ellas y una puerta con luz al fondo. */
function cuadraUno() {
  const az = semilla(41), y = PENAS[0].piso(2) + 0.08; casa(0.7, y, 16, 0.16, 4.8, 1, az, 0, 0); casa(9.1, y + 0.4, 17, -0.3, 5, 1, az, 2, 0);
  todos({ x: 4.7, y, z: 17.6, ry: -0.04 }, () => {
    for (let i = 0; i < 7; i++) S.bloque(2.6, 0.5, 0.9, PIEDRAS[2], { y: 0.2 + i * 0.42, z: -i * 0.72, r: 0.05 });
    S.bloque(4.4, 8, 0.8, PIEDRAS[2], { y: 4, z: -5.5, r: 0.06 }).pon(new T.CylinderGeometry(1.42, 1.42, 0.5, 14), '#fbf4e2', { y: 5.4, z: -5.2, rx: Math.PI / 2 }).bloque(2.84, 2.6, 0.5, '#fbf4e2', { y: 4.1, z: -5.2, r: 0.05 }); ventanita(0, 4.6, -4.92, 2.1, 3.4);
    for (const l of [-1, 1]) farolon(l * 1.7, 5.4, -4.7, 0.26);
    // La fila de banderines que cruza la calle.
    for (let i = 1; i < 12; i++) { const t = i / 12; P.pon(new T.CircleGeometry(0.34, 3).rotateZ(-Math.PI / 2), ['#d9382f', '#fff3dc', '#2f8a7c', '#f0a216'][i % 4], { x: mezcla(-4.4, 4.4, t), y: 7.4 - 4 * t * (1 - t) * 1.5, z: 1.4, sy: 1.5 }); }
    P.tubo([[-4.4, 7.7, 1.4], [-2.2, 6.6, 1.4], [0, 6.25, 1.4], [2.2, 6.6, 1.4], [4.4, 7.7, 1.4]], 0.05, '#7a5a3c', { n: 4, tramos: 12 });
  });
}
/** El castillo: lo más alto y lo más claro. Nace de su peña, encima de la cascada: la fachada con su balcón entre dos agujas, la torre mayor atrás y las alas que bajan por la roca. */
function capital() {
  const X = 37.4, Z = -15, y = 42.6, f = { de: BLANCA, tejas: REAL };
  torre(X + 4.6, Z - 1.6, 36, 52.2, 3.1, { ...f, techo: 5.6, n: 12, luces: 0 }); for (const a of [-0.5, 0.05, 0.6]) todos({ x: X + 4.6, y: 48, z: Z - 1.6, ry: a }, () => { S.bloque(1.3, 4.4, 0.24, '#f2dfb4', { y: 0.6, z: 3.02, r: 0.05 }); ventanita(0, 0.6, 3.18, 0.86, 3.7); }); torre(X + 8, Z - 0.4, 45.6, 50.6, 1.05, { ...f, techo: 3, n: 8, luces: 1, ancha: 0.3 }); // la torre mayor y su hermana
  torre(X - 6.6, Z + 0.6, 33.6, 47.8, 1.95, { ...f, techo: 4.4, luces: 2, mira: -0.2 }); torre(X + 9, Z + 2.4, 31, 44.6, 1.6, { ...f, techo: 3.8, luces: 2, mira: 0.3 });
  todos({ x: X - 1.9, y: y - 0.6, z: Z }, () => {
    // Las alas, con almenas, y los contrafuertes que se agarran de la peña.
    for (const [a, w, h] of [[-4.6, 3.6, 3.4], [5.6, 4, 2]]) { S.bloque(w, h + 9, 3, BLANCA, { x: a, y: h / 2 - 4.5, z: 1.4, r: 0.1 }).bloque(w + 0.2, 0.4, 3.4, '#f3dfae', { x: a, y: h, z: 1.4, r: 0.06 }); for (let i = 0; i < 3; i++) S.bloque(0.75, 0.75, 0.5, BLANCA, { x: a + (i - 1) * 1.2, y: h + 0.55, z: 2.8, r: 0.06 }); ventanita(a, h - 1.9, 2.94, 0.7, 1.9); }
    // La fachada.
    S.bloque(6.2, 17.4, 6, BLANCA, { y: 0.1, z: 2.6, r: 0.12 }).pon(prisma(6.2, 4.4, 6), BLANCA, { y: 8.8, z: 2.6 }); for (const l of [-1, 1]) TE.bloque(Math.hypot(4.8, 3.1) + 0.6, 0.34, 7, REAL, { x: l * 1.72, y: 11.1, z: 2.7, rz: -l * Math.atan2(4.8, 3.1), r: 0.06 });
    P.bloque(6.5, 0.34, 6.3, '#e8b64a', { y: 8.7, z: 2.6, r: 0.06 }).cil(0.05, 0.05, 1.2, '#e8b64a', { y: 14, z: 5.7, n: 5 }).esfera(0.26, '#ffd873', { y: 14.6, z: 5.7, n: 8 });
    for (const a of [-1.8, 0, 1.8]) { const h = a ? 3.7 : 4.7; S.bloque(1.4, h + 0.7, 0.2, '#f2dfb4', { x: a, y: 3.6 + h / 2, z: 5.66, r: 0.05 }); ventanita(a, 3.6 + h / 2, 5.8, 0.94, h); } S.pon(new T.CylinderGeometry(1, 1, 0.24, 14), '#f2dfb4', { y: 10.4, z: 5.62, rx: Math.PI / 2 }); ventanita(0, 10.4, 5.78, 1.3, 1.3);
    // El balcón, con su baranda dorada y dos paños.
    S.bloque(6.6, 0.5, 2.2, '#f3dfae', { y: 2.7, z: 6.4, r: 0.08 }).bloque(4.4, 0.7, 1.4, BLANCA, { y: 2.1, z: 6.1, r: 0.1 }); for (let i = 0; i <= 10; i++) P.bloque(0.12, 0.95, 0.12, '#e8b64a', { x: (i / 10 - 0.5) * 6.3, y: 3.4, z: 7.36, r: 0.02 }); P.bloque(6.6, 0.16, 0.2, '#ffd873', { y: 3.94, z: 7.36, r: 0.03 });
    for (const l of [-1, 1]) { pano(l * 2.3, 1.7, 5.7, 0.9, 2.4); farolon(l * 1.75, 0.6, 6, 0.24); }
    // La puerta mayor, arriba de tres gradas.
    S.bloque(3, 3.6, 0.3, '#f3dfae', { y: -1.4, z: 5.64, r: 0.05 }).pon(new T.CylinderGeometry(1.5, 1.5, 0.3, 14), '#f3dfae', { y: 0.4, z: 5.64, rx: Math.PI / 2 }); P.bloque(2.2, 3.4, 0.3, '#7a4526', { y: -1.4, z: 5.74, r: 0.04 }).pon(new T.CylinderGeometry(1.1, 1.1, 0.3, 14), '#7a4526', { y: 0.3, z: 5.74, rx: Math.PI / 2 }); for (let i = 0; i < 3; i++) S.bloque(4.2 + i * 0.8, 0.5, 1, BLANCA, { y: -3.2 - i * 0.45, z: 6 + i * 0.6, r: 0.05 });
  });
  for (const l of [-1, 1]) torre(X - 1.9 + l * 3.7, Z + 5.2, 35, 48.6, 1, { ...f, techo: 3.6, n: 8, luces: 2 }); // las dos agujas de la fachada
  // En el recodo de la subida, la atalaya de siempre.
  torre(1.4, -8.4, 34, 43.4, 1.7, { techo: 4, luces: 2, mira: -0.4, de: BLANCA, tejas: ANIL[1] });
}
/** La torre de los libros: alta, sola en su risco, con sus ventanales, el balcón y los libros abiertos que le dan vueltas. */
function libreria() {
  const [x, z] = LIBRERIA, y = 34.4; torre(x, z, y - 3, y + 9.6, 2.5, { techo: 5, n: 12, luces: 0, tono: 1 });
  todos({ x, y, z }, () => {
    for (const a of [-1.05, -0.52, 0, 0.52, 1.05, 2.1, 3.14, 4.2]) P.en({ ry: a }, () => { S.en({ ry: a }, () => S.bloque(1, 4.6, 0.2, '#fbf4e2', { y: 6.2, z: 2.46, r: 0.06 })); ventanita(0, 6.2, 2.58, 0.64, 4); for (const h of [5.2, 6.2, 7.2]) P.bloque(0.7, 0.1, 0.1, '#e8d5a6', { y: h, z: 2.62, r: 0.02 }); });
    S.pon(caraPlana(3.5, 2.7, 0.6, 12), '#f6edd8', { y: 3 }); for (let i = 0; i < 16; i++) { const a = (i / 16) * ARO; P.cil(0.06, 0.06, 0.8, '#e8b64a', { x: Math.sin(a) * 3.3, y: 3.7, z: Math.cos(a) * 3.3, n: 4 }); } P.torno([[3.22, 4.06], [3.4, 4.06], [3.4, 4.2], [3.22, 4.2], [3.22, 4.06]], '#e8b64a', { n: 20 });
    P.bloque(1.8, 2.7, 0.3, '#fff7e8', { y: 1.3, z: 2.62, r: 0.05 }).bloque(1.3, 2.4, 0.4, '#7a4526', { y: 1.2, z: 2.66, r: 0.04 });
  });
  const TAPAS = ['#b9482f', '#2f8a7c', '#d08a2c', '#8a3c62', '#2c4796', '#4f7a3a'], az = semilla(61);
  const NL = LIGERA() ? 8 : 12; for (let i = 0; i < NL; i++) { const t = i / NL, a = i * 2.4, r = mezcla(5.9, 4.3, t) + (az() - 0.5) * 0.7, h = mezcla(6.4, 13.6, t), k = mezcla(1.45, 1.02, az());
    LIBROS.push([new T.Matrix4().compose(new T.Vector3(x + Math.sin(a) * r, y + h, z + Math.cos(a) * r), new T.Quaternion().setFromEuler(new T.Euler(1 + (az() - 0.5) * 0.5, a + (az() - 0.5) * 0.7, (az() - 0.5) * 0.5, 'YXZ')), new T.Vector3(k, k, k)), TAPAS[i % 6], i / NL]); }
}
/** El patio del segundo anillo: el pozo con su cubo y su puesto. */
function patio() {
  const y = 27.5; todos({ x: 4.4, y, z: 5, ry: 0.3 }, () => {
    S.pon(caraPlana(1.35, 1.5, 1.5, 12), PIEDRAS[1], { y: 0.7 }).pon(caraPlana(1.5, 1.4, 0.24, 12), '#f6edd8', { y: 1.5 }); P.pon(new T.CircleGeometry(1.16, 18), '#3f8fa8', { y: 1.64, rx: -Math.PI / 2 });
    for (const l of [-1, 1]) P.bloque(0.24, 3.4, 0.24, '#7a4f30', { x: l * 1.3, y: 3, r: 0.04 }); P.cil(0.16, 0.16, 2.7, '#a8703f', { y: 3.9, rz: Math.PI / 2, n: 8 }).cil(0.03, 0.03, 1.1, '#ecd9a8', { y: 3.3, n: 5 }).cil(0.34, 0.26, 0.5, '#b8814d', { y: 2.6, n: 10 }); TE.pon(prisma(2.6, 1.3, 3.2), ANIL[1], { y: 4.6, ry: Math.PI / 2 });
  });
  // El puesto del segundo anillo, pegado a la peña.
  puesto(9.2, 27.85, 3, 0.16, '#d9382f', 1);
}
function arbol(x, y, z, s, c, az) { P.cil(0.16 * s, 0.32 * s, 2.6 * s, '#6d4a30', { x, y: y + 1.1 * s, z, n: 7 }); for (let i = 0; i < 11; i++) { const a = az() * ARO, r = az() ** 0.6 * 1.5; P.esfera((0.75 + az() * 0.5) * s, c, { x: x + Math.cos(a) * r * s, y: y + (3 + (az() - 0.4) * 1.3) * s, z: z + Math.sin(a) * r * s, n: 9, sy: 0.8, ry: az() * 6 }); } }
/** Un puesto con su toldo de rayas y su fruta. */
function puesto(x, y, z, ry, c, d) {
  todos({ x, y, z, ry }, () => {
    for (const a of [-1.5, 1.5]) for (const b of [-0.9, 0.9]) P.cil(0.08, 0.08, 3.6 + (b < 0 ? 0.5 : 0), '#8a5634', { x: a, y: 1.8, z: b, n: 6 }); for (let i = 0; i < 6; i++) P.bloque(0.58, 0.1, 2.5, i % 2 ? '#fff7e8' : c, { x: -1.45 + i * 0.58, y: 3.75, z: 0.1, rx: 0.24, r: 0.03 });
    P.bloque(3, 1.1, 0.9, '#b8814d', { y: 0.55, z: 0.7, r: 0.06 }); for (let i = 0; i < 12; i++) P.esfera(0.2, [['#d9382f', '#ffd35a'], ['#4f9a48', '#ff9a3c'], ['#8a3c62', '#e8b64a']][d][i % 2], { x: -1.25 + (i % 6) * 0.5, y: 1.25, z: 0.5 + Math.floor(i / 6) * 0.4, n: 7 }); });
}
/** Donde la muralla toca el pasto: peñascos medio enterrados y maleza, para que no corte recto. */
function piedemuro() {
  const az = semilla(83); for (let g = 164; g > 18; g -= 2.3) { if (g < 122 && g > 107) continue; const [x, z] = en(0, g + az() * 1.6, -1.9 - az() * 2.4); if (Math.hypot(x - 26.6, z - 31) < 4.5 || !lejosDe(x, 12.6, z, 2.6)) continue; const s = mezcla(0.55, 1.7, az() ** 2), y = altura(x, z);
    if (az() < 0.6) ROCAS.pon(new T.IcosahedronGeometry(s, 0), '#ffffff', { x, y: y + s * 0.14, z, ry: az() * 6, sx: 1.3, sy: 0.8 }); else for (let i = 0; i < 2; i++) P.pon(new T.IcosahedronGeometry(mezcla(0.6, 1.05, az()), 1), ['#2c6a38', '#6faf4e'], { x: x + (az() - 0.5) * 1.6, y: y + 0.3, z: z + (az() - 0.5) * 1.2, sy: 0.75 }); }
}
/** El mercado del primer anillo: tres toldos. */
function mercado() { for (const [g, c, d] of [[44, '#d9382f', 0], [38, '#f0a216', 1], [32, '#2f8a7c', 2]]) { const [x, z] = en(0, g, 7.4); puesto(x, PENAS[0].piso(x) + 0.05, z, Math.atan2(PENAS[0].cx - x, PENAS[0].cz - z) + Math.PI, c, d); } }
/** Quienes viven aquí, quietos por ahora: [quién, anillo o sitio, grados, adentro, hacia dónde mira, alto]. */
const VECINOS = () => { const a = (k, g, e, r) => { const [x, z] = en(k, g, e); return [x, PENAS[k].piso(x) + 0.05, z, r]; }; return [['forastera', 13.6, null, 35.4, -0.75], ['guarda', 9.4, null, 31.4, 0], ['sombrerero', ...a(0, 47.5, 8.6, 0.5)], ['herrera', ...a(0, 69, 7.4, 0.3)], ['dama', ...a(1, 78, 6, 0.3)], ['galan', ...a(1, 70.6, 6, -0.15)], ['bibliotecaria', 27, 50.45, -8.7, -0.25], ['osezna', ...a(0, 74.4, 6.8, 0.5)]]; };
/** Quienes viven solo aquí; van también en la versión ligera. */
const PROPIOS = ['guarda', 'herrera', 'bibliotecaria', 'dama', 'galan'];
function vecinos() {
  const materiales = pielYLinea(), K = 0.034, G = new T.Group(), cocidos = cocidoDe(1) && (LIGERA() ? [cocidoDe(1)] : [cocidoDe(1), cocidoDe(2)]);
  const geos = cocidos ? cocidos.map(({ P, N, C, I }) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); if (C.length) g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; }) : (() => {
    const A = [], B = []; for (const [q, x, y, z, ry] of VECINOS().sort((a, b) => PROPIOS.includes(b[0]) - PROPIOS.includes(a[0]))) { const [p, c] = estatuaLigera(q), k = q === 'osezna' ? 0.72 : 1, M = new T.Matrix4().makeRotationY(ry).scale(new T.Vector3(k, k, k)).setPosition(x / K, (y ?? altura(x, z)) / K, z / K); A.push(p.applyMatrix4(M)); B.push(c.applyMatrix4(M)); }
    globalThis.VECINDAD?.([mergeGeometries(A.slice(0, PROPIOS.length)), mergeGeometries(A.slice(PROPIOS.length))]); return [mergeGeometries(A), mergeGeometries(B)]; })();
  // Cocidos, el contorno sale de la misma piel: se baja una sola malla.
  const pieles = cocidos ? [cocidos.length > 1 ? mergeGeometries(geos) : geos[0]] : geos;
  materiales.forEach((m, i) => { const o = new T.Mesh(pieles[i] ?? pieles[0], m); o.scale.setScalar(K); o.layers.set(1); G.add(o); });
  return G;
}
/** La casa de la guardia, en vez de la cabaña de troncos, y su banca. */
function guardia(c) { const az = semilla(5); casa(c.x + 0.1, c.y + 0.1, c.z - 0.9, 0.16, 5.6, 1, az, 0, 0); }
/** La cumbre: la terraza de la corona. Nueve puntas de piedra con su remate dorado, más altas atrás; adelante queda abierta. */
function llegada(m, v, ha, b, o) {
  todos({ x: o.x, y: o.y, z: o.z }, () => {
    S.pon(caraPlana(5.1, 4.7, 1.5, 18), PIEDRAS[2], { y: -0.72, sz: 0.86 }).pon(caraPlana(5.3, 5.1, 0.24, 18), '#fbf4e2', { y: 0.02, sz: 0.86 });
    const N = 9, en1 = (i) => mezcla(-0.32, Math.PI + 0.32, i / (N - 1)), R = 4.6;
    for (let i = 0; i < N; i++) { const a = en1(i), h = mezcla(2.4, 5, Math.sin(Math.max(0, Math.min(Math.PI, a))) ** 0.8), x = Math.cos(a) * R, z = -Math.sin(a) * R * 0.86; S.pon(caraPlana(0.4, 0.66, h, 6), '#fbf4e2', { x, y: h / 2, z }); P.pon(tallada(new T.ConeGeometry(0.56, 1.3, 6, 1)), ['#d99a2e', '#ffd873'], { x, y: h + 0.5, z }); farolon(x, h + 1.16, z, 0.19); }
    for (let i = 0; i + 1 < N; i++) { const a = (en1(i) + en1(i + 1)) / 2, x = Math.cos(a) * R, z = -Math.sin(a) * R * 0.86, ry = Math.atan2(-Math.cos(a), Math.sin(a)); S.bloque(1.62, 1.15, 0.42, PIEDRAS[0], { x, y: 0.6, z, ry, r: 0.06 }); P.bloque(1.66, 0.16, 0.5, '#e8b64a', { x, y: 1.24, z, ry, r: 0.04 }); }
    // El catalejo de quien mira las estrellas.
    P.en({ x: 2.4, z: 0.9 }, () => { for (const a of [0.4, 2.5, 4.6]) P.tubo([[0, 1.9, 0], [Math.cos(a) * 0.8, 0.1, Math.sin(a) * 0.8]], 0.07, '#7a4f30', { n: 5, tramos: 2 }); P.en({ y: 2.05, rz: 0.55, ry: -0.5 }, () => P.cil(0.2, 0.27, 1.9, '#e8b64a', { rz: -Math.PI / 2, n: 12 }).cil(0.31, 0.31, 0.24, '#2c4796', { x: 0.9, rz: -Math.PI / 2, n: 12 })); });
  });
  b.push([o.x - 2.9, o.y, o.z + 1.1, 7.4, 1.35, '#ffb43c']); ha.push([o.x, o.y + 1.6, o.z + 1, 4]);
}
function propio(m, v, ha) {
  const az = semilla(17); for (const t of tramosDe('rama')) andador(m, t, { losa: ['#d8cbb0', '#c7b897', '#e7dcc4'], borde: ['#f6edd8', '#e2d3b2', '#fbf4e4'], poste: null, medio: 1.78, canto: 0.12, alza: 0.24 });
  asiento(m, rellanos.osos, { arriba: '#efe2c6', tapa: ['#f6edd8', '#e2d3b2'], canto: ['#7e8590', '#9aa0a8', '#6a717d'], pie: ['#666d79', '#7d848f', '#565d69'], ancho: [5.1, 4.7] });
  guardia(rellanos.cabana); puertaUno(PUERTAS[0]); puertaDos(PUERTAS[1]); puertaTres(PUERTAS[2]);
  muralla(0, 163, 131, { baja: 4.4 }); muralla(0, 112, 81, { baja: 4.4 }); muralla(0, 74, 60, { baja: 4.4 }); muralla(0, 60, 47, { baja: 0.4 }); muralla(0, 47, 22, { baja: 4.8 }); muralla(0, 22, -8, { baja: 0.4 }); muralla(1, 166, 129); muralla(1, 108, 68); muralla(1, 68, 44, { baja: 0.4 }); muralla(1, 44, 20);
  // Donde la peña ya defiende, solo un antepecho. Y el arco por donde sale el agua del reino.
  { const [x, z] = en(0, 77.5, 0.2), y = PENAS[0].piso(x), [a, b] = en(0, 77.5, -1), ry = Math.atan2(a - x, b - z); todos({ x, y, z, ry }, () => { S.pon(arco(6.2, 1.5, 3, -0.7, 1.9), PIEDRAS[1]).bloque(6.6, 0.36, 2.2, '#f6edd8', { y: 1.5, r: 0.06 }).caja(3.2, 4.4, 0.1, '#232b38', { y: -2.6, z: -0.5 }); for (const l of [-1, 1]) S.bloque(1, 6.6, 2.4, PIEDRAS[0], { x: l * 2.9, y: -1.8, z: 0.2, r: 0.1 }); dovelas(3, -0.7, 0.98); }); } muralla(2, 176, 104, { baja: 3 });
  for (const [k, g, h, r] of [[0, 148, 5.4, 2], [0, 92, 1.7, 2.3], [0, 50, 1.7, 2.4], [0, 14, 5.4, 2.1], [1, 58, 1.6, 2.1]]) { const [x, z] = en(k, g, -0.5), y = PENAS[k].piso(x); torre(x, z, y - 5.4, y + h, r, { luces: h > 3 ? 1 : 0, tono: k + g, techo: g === 148 || g === 14 || g === 145 ? 3.8 : 0, mira: Math.atan2(x - PENAS[k].cx, z - PENAS[k].cz) }); }
  for (const [k, g, b] of [[0, 104, 4.6], [0, 98, 4.6], [0, 67.5, 4.6], [0, 41, 5], [0, 33, 5], [1, 100, 4.4], [1, 88, 5], [1, 76, 4.6], [1, 34, 4.4], [2, 128, 5], [2, 114, 5]]) contrafuerte(k, g, b);
  torre(-17.6, 9.2, 14, 30.2, 1.5, { luces: 1, tono: 2 }); // aquí va la bandera del millón, pegada a su puerta
  caserio(); cuadraUno(); capital(); libreria(); patio(); mercado(); piedemuro();
  arbol(-8.8, 27.3, 3.4, 1.3, ['#2f6f3a', '#7dbb55'], az); { const [x, z] = en(0, 28, 7); arbol(x, PENAS[0].piso(x), z, 1.1, ['#c9558c', '#ffb0d2'], az); } { const [x, z] = en(0, 115.5, 8); arbol(x, PENAS[0].piso(x), z, 1, ['#2f6f3a', '#7dbb55'], az); } { const [x, z] = en(1, 48, 7); arbol(x, PENAS[1].piso(x), z, 0.9, ['#2f6f3a', '#8cc45c'], az); }
  for (const [k, g, e, s] of [[0, 70, 8, 1.35], [0, 66, 9.4, 1.1], [0, 74, 9.8, 1.2], [0, 48, 9.6, 1.2], [1, 52, 7.4, 1.2], [1, 47.5, 8.6, 1.4], [1, 108, 7.6, 1.2], [1, 26, 7.4, 1], [2, 150, 2.6, 1]]) { const [x, z] = en(k, g, e); if (lejosDe(x, PENAS[k].piso(x), z, 2.6)) pinito(m, x, PENAS[k].piso(x) - 0.2, z, s, az, k === 2); }
  // El bosque de los riscos: ralo, y donde no estorba.
  for (let i = 0, N = LIGERA() ? 1000 : 1350; i < N; i++) { const x = mezcla(-30, 82, az()), z = mezcla(-46, 26, az()), y = cerro(x, z); if (y < 12.4 || az() < (y - 18) / 24 || obra(x, y, z) < 1.5 || !lejosDe(x, y, z, 3.2, 8) || PENAS.some((t) => { const p = t.piso(x); return Math.hypot((x - t.cx) / t.rx, (z - t.cz) / t.rz) < 1.02 && y < p + 2; }) || Object.values(rellanos).some((c) => Math.hypot(c.x - x, c.z - z) < 7 && Math.abs(c.y - y) < 9)) continue; const h = altoDe(x, z, y); if (h != null) pinito(m, x, h - 0.2, z, mezcla(1.25, 0.8, tope((h - 12) / 24)) * mezcla(0.8, 1.2, az()), az, h > 32); }
  void v; void ha;
}
/** La altura de la roca en (x, z), buscándola desde un poco más arriba de `y`. */
function altoDe(x, z, y) { for (let q = y + 5; q > y - 7; q -= 0.14) if (monte(x, q, z) < 0) return q; return null; }
/** Un libro abierto: dos tapas y sus hojas, que se levantan hacia el lomo. */
function libro(m, hojas, c) { for (const l of [-1, 1]) { if (hojas) for (let i = 0; i < 3; i++) m.caja(0.94 - i * 0.05, 0.09, 1.3, '#fff8e6', { x: l * 0.5, y: 0.1 + i * 0.075, rz: l * (0.2 + i * 0.05) }); else m.caja(1.06, 0.09, 1.5, c, { x: l * 0.53, y: 0.02, rz: l * 0.2 }); } if (!hojas) m.caja(0.22, 0.1, 1.5, c, { y: -0.08 }); }
function agüita(G, m) {
  const quieta = [[rellanos.torre, 3.4, 9], [rellanos.cumbre, 4, 9], [rellanos.osos, 4.8, 9]], q = cuaja(conRepisa(cuerpo, { medio: 2.5, alto: 9, grueso: 1.6, quieta }), [-40, 8, -52, 88, 57, 34], 0.8), echa = [];
  const deY = (x, y) => alturasDe(y);
  MUROS.forEach((w, k) => echa.push([w.geometria(), (x, y) => [0, deY(x, y), y - PENAS[k].piso(x) + 2.7, 1]]));
  echa.push([S.geometria(), (x, y, z) => [0, deY(x, y), monte(x, y, z), 1]], [P.geometria(), (x, y) => [3, deY(x, y), 0, 0]], [TE.geometria(), (x, y, z, h) => [3, deY(x, y), h, 1]], [ROCAS.geometria(), (x, y) => [0, deY(x, y), 0, 0]], [globalThis.MIDIENDO ? new Modelo().caja(0.01, 0.01, 0.01, '#fff').geometria() : REJA.geometria(), [7, PARADAS[1], 0, 0]], [FLOR.geometria(), [9, PARADAS[2], 0, 0]]);
  for (const p of FUEGOS) { const w = new Modelo(); w.m = new T.Matrix4().setPosition(p); for (const [r, h, u, z] of [[0.62, 1.9, 0, 0], [0.4, 1.3, 0.36, 0.16], [0.38, 1.2, -0.34, 0.1]]) w.pon(new T.ConeGeometry(r, h, 7, 4).translate(0, h / 2, 0), ['#ff7a1e', '#ffe07a'], { x: u, z }); echa.push([w.geometria(), (x, y) => [8, PARADAS[1], y - p.y, p.x]]); }
  { const w = new Modelo(); let i = 0; for (const [k, a, b] of VENTANAS) { if (!a) continue; w.m = k; if (b > 1) w.caja(a, b - a / 2, 0.08, '#6f9fb4', { y: -a / 4 }).pon(new T.CircleGeometry(a / 2, 12, 0, Math.PI), '#6f9fb4', { y: b / 2 - a / 2, z: 0.04 }); else w.caja(a, b, 0.08, '#6f9fb4'); const s = alturasDe(new T.Vector3().setFromMatrixPosition(k).y), r = (++i * 0.618) % 1; echa.push([w.geometria(), [2, s, r, 0]]); } }
  { const w = new Modelo(); for (const [k, r] of LAMPARAS) { w.m = k; w.esfera(r, '#ffe2a0', { n: 7 }).cil(r * 0.3, r * 0.9, r * 0.6, '#5a4632', { y: r * 1.2, n: 6 }); echa.push([w.geometria(), [6, alturasDe(new T.Vector3().setFromMatrixPosition(k).y), 0, 0]]); } }
  for (const [k, c, f] of LIBROS) for (const h of [0, 1]) { const w = new Modelo(); w.m = k; libro(w, h, c); echa.push([w.geometria(), [5, alturasDe(38), f, h]]); }
  G.add(mallaCon(q, (x, y, z) => { const o = obra(x, y, z), r = monte(x, y, z); return [0, alturasDe(y), r, o < 0.5 && o < r - 0.15 ? 1 : 0]; }, mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato; uniform float uReloj, uTu;',
    vertice: `vDato = dato; if (dato.x > 4.5 && dato.x < 5.5) { float a = uReloj*.0261799, c = cos(a), s = sin(a); vec2 q = transformed.xz - vec2(${LIBRERIA.map((q) => q.toFixed(2)).join(', ')}); transformed.xz = vec2(c*q.x + s*q.y, -s*q.x + c*q.y) + vec2(${LIBRERIA.map((q) => q.toFixed(2)).join(', ')}); transformed.y += .35*sin(uReloj*.5236 + dato.z*18.85); }
    if (dato.x > 6.5 && dato.x < 7.5) { float k = smoothstep(dato.y - 8., dato.y - 1., uTu), alto = ${(PUERTAS[0][2] + 8.5).toFixed(2)}; transformed.y = alto - (alto - transformed.y)*mix(1., .07, k); } // el rastrillo
    if (dato.x > 7.5 && dato.x < 8.5) { float k = smoothstep(dato.y - 4., dato.y, uTu); transformed.y -= dato.z*(1. - k*(.86 + .16*sin(uReloj*7.33 + dato.w + dato.z*2.))); transformed.x += dato.z*.10*sin(uReloj*5.24 + dato.z*3. + dato.w); }`,
    cabeza: `varying vec4 vDato; uniform float uReloj, uTu, uNevada; ${RUIDO}\n${PENASCO}\n${BULTO}`,
    color: `${CARA_VIVA} float ni = 0., mur = 0.;
    if (vDato.x < 1.) {
      vec3 fr = nm; vec3 b = penasco(P, fr, vec3(.10,.13,.20), vec3(.26,.31,.40), vec3(.50,.56,.63)); b *= .90 + .20*max(dot(fn, normalize(vec3(.62,.35,.70))), 0.); mur = smoothstep(.45, .55, vDato.w);
      b = mix(b, pasto, smoothstep(.50, .57, fr.y + (hn - .5)*.3 + (hf - .5)*.12)*smoothstep(36., 30., P.y + (hn - .5)*9.)); b = mix(b, b*vec3(.76,1.02,.82), smoothstep(30., 13., P.y)*.6);
      ni = smoothstep(.42, .46, fr.y + (hn - .5)*.22 + (hf - .5)*.08)*smoothstep(33., 37., P.y + (hn - .5)*9.); b = mix(b, mix(vec3(.74,.83,.95), vec3(.98,.99,1.), hf*.5 + .5*fr.y), ni); ni *= 1. - mur;
      if (mur > .01) { // Los sillares: a nivel y trabados; junto a la peña, gastados, manchados y con musgo.
        vec2 tg = normalize(vec2(-nm.z, nm.x) + 1e-4), uv = nm.y > .7 ? P.xz : vec2(dot(P.xz, tg) + floor(atan(nm.x, nm.z)*2.5)*.37, P.y); float fi = floor(uv.y/.66), u = uv.x/1.3 + .5*mod(fi, 2.), a1 = azar1(vec2(floor(u), fi)), fx = fract(u), fy = fract(uv.y/.66);
        float junta = smoothstep(.0, .05, fx)*smoothstep(1., .95, fx)*smoothstep(.0, .10, fy)*smoothstep(1., .90, fy), cerca = distance(cameraPosition, P);
        vec3 s = min(diffuseColor.r, diffuseColor.b) > .985 ? vec3(.80,.70,.52) : diffuseColor.rgb; s *= mix(.84, 1.06, a1)*mix(.74, 1., mix(junta, .8, smoothstep(120., 330., cerca)*.5)); s *= .90 + .18*ruido(vec2(uv.x*.35, uv.y*.16)); s *= mix(mix(vec3(.43,.46,.46), vec3(1.02,.87,.65), smoothstep(23.4, 26.6, P.y + (hn - .5)*2.)), vec3(1.14,1.14,1.15), smoothstep(34., 38., P.y + (hn - .5)*2.)); /* un valor por anillo: abajo, vieja y oscura; en medio, miel; arriba, casi blanca */ s *= mix(1., .82, smoothstep(.45, .75, ruido(vec2(uv.x*1.1, uv.y*.10)))*.6);
        float viejo = smoothstep(2.3, .1, vDato.z + (hn - .5)*2.4 + (a1 - .5)*1.1); s = mix(s, b*1.22, viejo*.78); s = mix(s, mix(vec3(.12,.25,.07), vec3(.29,.43,.12), hf), smoothstep(.50, .62, ruido(uv*vec2(.42, .26)) + viejo*.22 + (hf - .5)*.14)*(.25 + .75*viejo)*.85*(1. - .8*smoothstep(33., 40., P.y)));
        s = mix(s, vec3(.90,.94,.99), smoothstep(.62, .74, nm.y + (hf - .5)*.3)*smoothstep(39., 44., P.y + (hn - .5)*5.));
        b = mix(b, s, mur); }
      diffuseColor.rgb = b*mix(1., mix(.62, 1., max(ni, mur*.75)), uNoche);
    } else if (vDato.x > 8.5) { // El árbol: en hoja; cuando «Tú» llega, florece.
      diffuseColor.rgb = mix(mix(vec3(.07,.20,.08), vec3(.26,.44,.14), clamp(dot(diffuseColor.rgb, vec3(.6)), 0., 1.)), diffuseColor.rgb, smoothstep(vDato.y - 6., vDato.y, uTu))*(.90 + .18*hf);
    } else if (vDato.x > 2.5 && vDato.x < 3.5) {
      if (vDato.w > .5) { vec2 tg = normalize(vec2(-nm.z, nm.x) + 1e-4); float fi = floor(P.y/.42), u = dot(P.xz, tg)/.5 + .5*mod(fi, 2.); diffuseColor.rgb *= mix(.80, 1.14, azar1(vec2(floor(u), fi)))*mix(.78, 1., smoothstep(.0, .22, fract(P.y/.42))); float q = vDato.z + (ruido(vec2(P.x*.75 + P.z*.5, P.y*.22 + P.z*.4)) - .5)*.9 + (ruido(vec2(P.x*2.3 - P.z*1.7, P.y*.8)) - .5)*.24, u0 = mix(1.3, .34, smoothstep(37., 50., P.y)), man = smoothstep(u0, u0 + .05, q)*step(.1, nm.y); /* el manto: cubre desde la cumbrera y se acaba en un borde desigual */ diffuseColor.rgb *= 1. - .35*smoothstep(u0 - .12, u0, q)*(1. - man)*step(u0, 1.2); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.74,.83,.95), vec3(.97,.985,1.), smoothstep(u0, u0 + .3, q)), man); }
      diffuseColor.rgb *= .94 + .10*hf;
    }`,
    normal: 'if (vDato.x < 1.) nm = normalize(nm + bulto(vMundo, nm)*(ni > .5 ? .4 : .85)*(1. - mur)); else if (vDato.x > 4.5 && vDato.x < 5.5) nm = fn; else if (vDato.x > 6.5 && vDato.x < 8.5) nm = fn;',
    brillo: `${LUNA} { float on = smoothstep(-2., 4., uTu - vDato.y), va = .92 + .08*sin(uReloj*1.0472 + vDato.y);
      if (vDato.x > 1.5 && vDato.x < 2.5) { float a = smoothstep(vDato.z*.5, vDato.z*.5 + .3, uNoche)*on*step(.12, vDato.z); outgoingLight = mix(outgoingLight*mix(1., .5, uNoche), vec3(1.,.64,.24)*1.35, max(a, on*.16)); }
      else if (vDato.x > 8.5) outgoingLight += diffuseColor.rgb*vec3(1.,.62,.45)*uNoche*smoothstep(vDato.y - 6., vDato.y, uTu)*.55;
      else if (vDato.x > 7.5) outgoingLight = diffuseColor.rgb*mix(1.15, 1.7, uNoche);
      else if (vDato.x > 6.5) outgoingLight *= 1.;
      else if (vDato.x > 5.5) outgoingLight = mix(outgoingLight, vec3(1.,.72,.32)*1.7*va, on*uNoche);
      else if (vDato.x > 4.5) outgoingLight = mix(outgoingLight, diffuseColor.rgb*mix(vec3(.80), vec3(1.75,1.16,.52)*(.72 + .28*on), uNoche), mix(.35*vDato.w, .55 + .45*vDato.w, uNoche));
      else if (vDato.x < 1. && vDato.w > .5) outgoingLight += diffuseColor.rgb*vec3(1.,.66,.22)*uNoche*on*(.24 + 1.05*exp(-max(vDato.z, 0.)*.30)*va);
      else if (vDato.x > 2.5 && vDato.x < 3.5) outgoingLight += diffuseColor.rgb*vec3(1.,.62,.30)*uNoche*on*mix(.34, .10, vDato.w);
      else if (vDato.x < 1.) outgoingLight += diffuseColor.rgb*vec3(1.,.55,.25)*uNoche*on*.10;
      if (vDato.x < 1.5 || (vDato.x > 2.5 && vDato.x < 3.5)) { float alto = smoothstep(30., 44., P.y), te = step(2.5, vDato.x)*vDato.w; outgoingLight += diffuseColor.rgb*vec3(1.,.60,.24)*uNoche*.95*exp(-pow(max(distance(P.xz, vec2(${LIBRERIA.map((q) => q.toFixed(2)).join(", ")})) - 2.4, 0.)/2.6, 2.))*smoothstep(37.4, 40., P.y)*smoothstep(51., 45., P.y);
        outgoingLight += (diffuseColor.rgb*vec3(.22,.31,.56)*(.35 + .65*max(dot(fn, normalize(vec3(.8,.5,.3))), 0.)) + te*vec3(.10,.15,.30)*pow(1. - abs(dot(fn, normalize(cameraPosition - P))), 2.))*uNoche*alto*(1. - on); } }`,
  }), echa));
  G.add(new T.Mesh(juntas([cortina([42.2, 32.4, -4], [42.8, 18.8, 2.4], 1.5, 2.3, 0.6), cortina([30.7, 14.4, 28.2], [30.4, 11.9, 32], 1, 1.25, 0.4, { hebras: false })]), m), vecinos());
}
const nubesPropias = () => new T.Group();
