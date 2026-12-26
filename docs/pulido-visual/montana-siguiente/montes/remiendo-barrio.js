// ── La calle nueva del mundo remendado (entra en barrio.js): cada quien que llega se trae la casa de su mundo. ──
// No cambian ni el sitio, ni la planta, ni la fachada (puerta, ventana, rótulo): ahí trabaja la gente y ahí van las luces de Navidad. Cambian las paredes, el techo y los costados.
/** De qué mundo es cada casa, en el orden de CASAS. La última es de todos. */
const MUNDO_DE = ['retazos', 'nieve', 'selva', 'mar', 'hierro', 'islas', 'nieve', 'ciudad', 'reino', 'adobe', 'islas', 'selva', 'adobe', 'mar', 'reino', 'nieve', 'ciudad', 'islas', 'todos'];
const mundoDe = (c) => MUNDO_DE[CASAS.findIndex((q) => q.x === c.x && q.z === c.z)] ?? 'todos';
const PIEDRA_R = ['#c9c2b0', '#b9b1a0', '#d6cfbd', '#aba392'], PIZARRA = ['#3f5f94', '#4a6da6', '#36527f', '#5479b2'], VERDE_H = '#2c5a48', VERDE_C = '#3d7a60', LATONES = '#e9b95a', PLATA_H = '#aeb9bf', ESPUMA = '#f3fbfb';
const COLCHA = ['#7a55b0', '#ef7f9c', '#fbf1d8', '#3fa9a5', '#e9b95a', '#5b8fd6', '#e2735a', '#8fbf6a'], MORADOS = ['#7a55b0', '#ef9fb8', '#fbf1d8', '#a884d4', '#e77f9c', '#5b4aa8', '#e9c46a', '#c9addf'];

/** Un techo de una pieza. `pt(u, v)`, por dónde va; `tono(i, j)`, de qué color es cada cuadro. Lleva su cara de abajo. */
function manto(m, nx, nz, pt, tono, { bajo = '#8c7a5c', canto = 0.14 } = {}) {
  const p = [], q = [], c = [], K = new T.Color(), a = new T.Vector3(), b = new T.Vector3(), E = 0.012;
  const nor = (u, v) => { const o = pt(tope(u), tope(v)), x = pt(tope(u + E), tope(v)), x0 = pt(tope(u - E), tope(v)), z = pt(tope(u), tope(v + E)), z0 = pt(tope(u), tope(v - E)); a.set(x[0] - x0[0], x[1] - x0[1], x[2] - x0[2]); b.set(z[0] - z0[0], z[1] - z0[1], z[2] - z0[2]); b.cross(a).normalize(); return [o, b.toArray()]; };
  const cara = (l, t, si) => { K.set(t); for (const k of si ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { const [o, n] = l[k]; p.push(o[0], o[1] - (si ? 0 : canto), o[2]); q.push(...(si ? n : n.map((w) => -w))); c.push(K.r, K.g, K.b); } };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const cu = (i + 0.5) / nx, cv = (j + 0.5) / nz, l = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].map(([x, y]) => { const u = x / nx, v = y / nz, n = nor(u + (cu - u) * 0.16, v + (cv - v) * 0.16); return [pt(u, v), n[1]]; });
    cara(l, tono(i, j), true);
    cara(l, bajo, false);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(q, 3));
  m.pon(g, new Float32Array(c));
}
/** Dos aguas, con su vuelo: de `v` 0, atrás, a 1, adelante. `mas(u, v)`: cuánto se levanta de esa línea. */
const aguas = ({ w, d, h, alto }, vuelo = 0.46, mas = () => 0) => (u, v) => { const z = (v - 0.5) * (d + vuelo * 2); return [(u - 0.5) * (w + vuelo * 2), h + alto * (1 - (2 * abs(z)) / d) + 0.06 + mas(u, v), z]; };
/** Las ventanas de los lados y la puerta de atrás, sin el ojo del hastial. */
function lados(m, v, { w, d, h }, marco = CREMA, pc = MAD) {
  for (const s of [-1, 1]) { ventana(m, v, s * (w / 2 + 0.02), min(1.6, h * 0.55), -0.1, 0.85, 0.9, marco, { ry: (s * PI) / 2 }); if (h > 4.5) ventana(m, v, s * (w / 2 + 0.02), 4.1, -0.1, 0.8, 0.85, marco, { ry: (s * PI) / 2 }); }
  m.en({ ry: PI }, () => v.en({ ry: PI }, () => { puerta(m, w * 0.2, d / 2, 0.95, 1.85, pc, { lisa: true, marco }); ventana(m, v, -w * 0.22, 1.6, d / 2 + 0.02, 0.9, 0.85, marco); }));
}
/** Paredes lisas con su hastial. */
function muros(m, { w, h, d, alto }, color, zoc, { hastial = true, pie = 0.7 } = {}) {
  const lado = mezclaColor(color, '#5a4a6e', 0.18);
  m.pon(new T.BoxGeometry(w, h, d), (x) => (abs(x) > w / 2 - 0.02 ? lado : color), { y: h / 2 }).caja(w + 0.09, pie, d + 0.09, zoc, { y: pie / 2 });
  if (hastial) for (const s of [-1, 1]) m.pon(prisma(d, alto, 0.02), lado, { x: (s * (w - 0.02)) / 2, y: h - 0.001, ry: PI / 2 });
}
/** Los sillares que se ven, en las esquinas y al pie. */
function esquinas(m, { w, d, h }, tonos, az) { for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < h / 0.52; i++) m.bloque(i % 2 ? 0.7 : 0.46, 0.46, i % 2 ? 0.46 : 0.7, tonos[floor(az() * tonos.length)], { x: a * (w / 2 - (i % 2 ? 0.2 : 0.09)), y: 0.26 + i * 0.52, z: b * (d / 2 - (i % 2 ? 0.09 : 0.2)), r: 0.06 }); }
/** Una hilera de puntadas claras. */
const puntada = (m, x0, y0, x1, y1, z, n, ry = 0) => { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0) / n; for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; m.en({ ry }, () => m.bloque(L * 0.62, 0.07, 0.05, '#fbf1d8', { x: mezcla(x0, x1, k), y: mezcla(y0, y1, k), z, rz: a, r: 0.02 })); } };
/** Un botón grande, de cuatro agujeros, en la pared del lado `s`. */
const botonzote = (m, x, y, z, r, c, s = 0) => m.en({ x, y, z, ry: (s * PI) / 2 }, () => { m.cil(r, r, 0.16, c, { rx: PI / 2, n: 24 }).pon(new T.TorusGeometry(r * 0.86, r * 0.13, 6, 24), mezclaColor(c, '#ffffff', 0.22), { z: 0.07 }); for (const a of [-1, 1]) for (const b of [-1, 1]) m.cil(r * 0.13, r * 0.13, 0.06, '#3a2a44', { x: a * r * 0.27, y: b * r * 0.27, z: 0.08, rx: PI / 2, n: 8 }); for (const a of [-1, 1]) m.bloque(r * 0.72, r * 0.12, 0.05, '#7dffc0', { z: 0.12, rz: (a * PI) / 4, r: 0.02 }); });
/** De 0 a 1, suave, entre `a` y `b`. */
const suave = (a, b, x) => { const t = tope((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Colchón de nieve sobre un techo de dos aguas: grueso, con el borde redondo que cuelga del alero, lomas suaves y dos claros por donde asoma la teja. */
function nevado(m, c, grueso = 0.42) {
  const NV = 22, th = Math.atan2(c.alto, c.d / 2), La = (Math.hypot(c.d / 2, c.alto) * (c.d / 2 + 0.44)) / (c.d / 2), W = c.w + 1.12, U = [0, 0.008, 0.022, 0.045, 0.08, ...Array.from({ length: 27 }, (_, i) => 0.11 + (i * 0.78) / 26), 0.92, 0.955, 0.978, 0.992, 1], NU = U.length - 1, pos = [], col = [], ix = [], K = new T.Color(), K2 = new T.Color(), fase = c.w * 1.7;
  const claros = [[0.24, 1, 0.6, 0.105, 0.17], [0.7, 1, 0.42, 0.13, 0.13], [0.42, -1, 0.5, 0.12, 0.16]], lomas = (u, q, s) => { const e = s * suave(0, 0.25, q); return 0.8 + 0.15 * sin(u * 10 + q * 4 + e * 1.3 + fase) + 0.11 * sin(u * 23 - q * 8 + e * 2.4) + 0.26 * Math.exp(-((q / 0.14) ** 2)) + 0.3 * Math.exp(-(((q - 0.96) / 0.13) ** 2)); };
  const falta = (u, q, s) => claros.reduce((k, [a, l, b, ru, rq]) => { if (l !== s) return k; const x = (u - a) / ru, y = (q - b) / rq, d = Math.hypot(x, y) + 0.13 * sin(Math.atan2(y, x) * 4 + a * 9); return min(k, suave(0.72, 1.16, d)); }, 1);
  const cuelga = (u, s) => 0.12 + 0.17 * abs(sin(u * 10.5 + s * 1.1)) + 0.07 * sin(u * 31 + s);
  /** El punto a `j` pasos de la cumbrera: baja por el faldón, da la vuelta en el alero y se mete debajo. */
  const punto = (u, j) => {
    const s = j < 0 ? -1 : 1, a = abs(j) / NV, q = min(1, a / 0.7), e = sin(min(1, min(u, 1 - u) / 0.07) * 1.571) ** 0.7, l = lomas(u, q, s), f = falta(u, q, s), k = mezcla(-0.12, grueso * l, f) * e - 0.04 * (1 - e), n = th * suave(0, 0.1, q) * s, b = q * La, vuelta = a > 0.7 ? ((a - 0.7) / 0.3) * PI : 0, r = k / 2;
    const cae = vuelta ? cuelga(u, s) * e * suave(0, 2.2, vuelta) : 0, sale = vuelta ? r * 0.95 * sin(vuelta) : 0, alza = vuelta ? r + r * Math.cos(vuelta) : k, p = b + sale;
    return { p: [(u - 0.5) * W, c.h + c.alto + 0.1 - p * sin(th) + alza * Math.cos(n) - cae, s * (p * Math.cos(th) + alza * sin(abs(n)))], sombra: min(1, max(0, (0.86 - l) * 2.1) + 0.55 * suave(1.1, 2.9, vuelta) + 0.3 * f * (1 - f) * 4 * 0.5) };
  };
  for (let i = 0; i <= NU; i++) for (let j = -NV; j <= NV; j++) { const { p, sombra } = punto(U[i], j); pos.push(...p); K.set('#ffffff').lerp(K2.set('#a9c4e2'), sombra); col.push(K.r, K.g, K.b); if (i < NU && j < NV) { const w = 2 * NV + 1, a = i * w + j + NV; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const u = 0.07 + (i * 0.86) / 8, L = 0.22 + 0.26 * abs(sin(i * 2.3 + s)), { p } = punto(u, s * Math.round(NV * 0.93)); m.pon(new T.ConeGeometry(0.07, L, 5), '#d5effa', { x: p[0], y: p[1] - L / 2 + 0.05, z: p[2], rx: PI }); }
}

const CASA_DE = {
  /** La costurera: la casa morada, cosida. El techo es su colcha; la ventana del costado, un botón; la chimenea, un carrete con su aguja. */
  retazos(m, v, c, az, { cuadros = MORADOS, pared = c.color } = {}) {
    const { w, d, h, alto } = c, lado = mezclaColor(pared, '#5a4a6e', 0.18);
    muros(m, c, pared, c.zoc);
    for (const s of [-1, 1]) { [[-0.9, 2.2, 1.25, 1, 1], [0.95, 0.95, 1.1, 0.9, 2], [0.85, 2.35, 0.95, 0.85, 4]].forEach(([z, y, a, b, k]) => { m.bloque(0.08, b, a, cuadros[(k + (s > 0 ? 0 : 3)) % 8], { x: s * (w / 2 + 0.02), y, z, rx: (k - 2) * 0.05, r: 0.03 }); for (const t of [-1, 1]) puntada(m, z * -s - a * 0.42, y + (t * b) / 2, z * -s + a * 0.42, y + (t * b) / 2, w / 2 + 0.08, 4, (s * PI) / 2); }); botonzote(m, s * (w / 2 + 0.06), h + alto * 0.3, 0, 0.46, s > 0 ? '#e9b95a' : '#ef7f9c', s); }
    manto(m, 18, 18, aguas(c, 0.46, (u, q) => 0.1 * abs(sin(u * PI * 6)) ** 0.5 * abs(sin(q * PI * 6)) ** 0.5), (i, j) => cuadros[(floor(i / 3) * 3 + floor(j / 3) * 5 + (floor(j / 9) ? 1 : 0)) % 8], { bajo: lado });
    const f = aguas(c, 0.46), hilo = (a, b, q, r) => { const p = f(a, b), t = f(q, r); v.tubo([[p[0], p[1] + 0.05, p[2]], [t[0], t[1] + 0.05, t[2]]], 0.035, '#6fe0ac', { n: 4, tramos: 1 }); };
    for (let i = 1; i < 6; i++) { hilo(i / 6, 0.01, i / 6, 0.5); hilo(i / 6, 0.5, i / 6, 0.99); } for (const q of [1 / 6, 1 / 3, 1 / 2, 2 / 3, 5 / 6]) hilo(0.01, q, 0.99, q);
    if (cuadros !== MORADOS) return;
    m.en({ x: w * 0.27, y: h + alto + 0.45, z: -0.5 }, () => { m.cil(0.5, 0.5, 0.16, MADC, { y: -0.5, n: 20 }).cil(0.5, 0.5, 0.16, MADC, { y: 0.62, n: 20 }).cil(0.2, 0.2, 1.2, MADO, { y: 0.06, n: 10 }); for (let i = 0; i < 6; i++) m.pon(new T.TorusGeometry(0.33, 0.1, 6, 18), '#ef7f9c', { y: -0.34 + i * 0.165, rx: PI / 2 }); });
    m.en({ x: -w * 0.2, y: h + alto * 0.62, z: d * 0.28, rz: 0.95, ry: 0.3 }, () => m.cil(0.02, 0.09, 3.2, '#dfe7ea', { n: 8 }).pon(new T.TorusGeometry(0.15, 0.045, 6, 14), '#dfe7ea', { y: 1.72, sy: 1.8 }));
  },
  /** La nieve: troncos acostados y el techo cargado. */
  nieve(m, v, c) {
    const { w, d, h, alto, madera } = c;
    if (!madera) {
      muros(m, c, '#b98a5c', '#8f9aa6');
      for (let i = 0; i < 7; i++) { const y = 0.55 + i * 0.37, q = i % 2 ? '#a9784a' : '#bd8c5a'; for (const s of [-1, 1]) m.cil(0.2, 0.2, w + 0.7, q, { y, z: s * (d / 2 - 0.12), rz: PI / 2, n: 7 }).cil(0.2, 0.2, d + 0.7, q, { x: s * (w / 2 - 0.12), y: y + 0.18, rx: PI / 2, n: 7 }); }
      lados(m, v, c, '#f3e4c4');
      for (const s of [-1, 1]) { m.cil(0.4, 0.4, 0.14, '#f3e4c4', { x: s * (w / 2 + 0.02), y: h + alto * 0.32, rz: PI / 2, n: 16 }); v.cil(0.28, 0.28, 0.1, '#ffd489', { x: s * (w / 2 + 0.06), y: h + alto * 0.32, rz: PI / 2, n: 14 }); }
      m.bloque(0.7, 2, 0.7, '#8f9aa6', { x: w * 0.28, y: h + alto * 0.8, z: -0.8, r: 0.06 }).bloque(0.92, 0.3, 0.92, '#ffffff', { x: w * 0.28, y: h + alto * 0.8 + 1.08, z: -0.8, r: 0.13 });
    }
    m.en({ y: h - 0.02 }, () => tejado(m, w, d, alto, { semi: c.semi, tonos: TEJAS.cafe[0], orilla: TEJAS.cafe[1] }));
    nevado(m, c, madera ? 0.5 : 0.44);
    // La nieve que se junta al pie, a los lados: por delante se camina.
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) m.esfera(0.55 + (i % 2) * 0.16, '#f6fbff', { x: s * (w / 2 + 0.22), y: 0.02, z: -d / 2 + 0.4 + i * (d / 4.4), sy: 0.55, n: 10 });
  },
  /** La selva: esquinas de tronco, techo de hojas y un árbol que la atraviesa. */
  selva(m, v, c, az) {
    const { w, d, h, alto } = c, V = ['#5d8a3a', '#6f9c44', '#86b152', '#4f7d3a'];
    muros(m, c, mezclaColor(c.color, '#e9d3a4', 0.5), '#7b5a42');
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.tubo([[a * (w / 2 + 0.02), -0.3, b * (d / 2 - 0.02)], [a * (w / 2 - 0.05), h * 0.5, b * (d / 2 + 0.05)], [a * (w / 2 + 0.05), h + 0.1, b * (d / 2 - 0.02)]], (t) => 0.27 - 0.09 * t, '#8a674c', { n: 8, tramos: 5 });
    lados(m, v, c, '#8a674c');
    manto(m, 6, 4, aguas(c, 0.4), () => '#4a7034', { bajo: '#5a4a34' });
    // Cuatro hileras de hojas por cada agua, de abajo arriba, cada una con la punta doblada.
    const L = Math.hypot(d / 2 + 0.4, alto * (1 + 0.8 / d)), an = Math.atan2(alto, d / 2), hoja = new T.Shape([[-0.3, 0], [0.3, 0], [0.36, -0.55], [0, -1.12], [-0.36, -0.55]].map((q) => new T.Vector2(...q)));
    for (const s of [-1, 1]) for (let f = 0; f < 4; f++) for (let i = 0; i < 11; i++) { const u = 0.98 - f * 0.245, z = (d / 2 + 0.4) * u, x = -w / 2 - 0.3 + ((i + (f % 2) * 0.5) * (w + 0.5)) / 10.4; m.en({ ry: s > 0 ? 0 : PI }, () => m.placa(hoja, 0.05, V[(i * 3 + f + (s > 0 ? 1 : 0)) % 4], { x, y: h + alto * (1 - (2 * (z - 0.55)) / d) + 0.3, z: z - 0.5, rx: -(PI / 2 - an) + 0.2 + az() * 0.12 - 0.02, rz: (az() - 0.5) * 0.16, bisel: 0.02 })); }
    m.cil(0.2, 0.2, w + 1, '#8a674c', { y: h + alto + 0.28, rz: PI / 2, n: 8 });
    // El árbol: sale por atrás del techo, con su copa a un lado.
    m.tubo([[-w * 0.24, h, -d * 0.2], [-w * 0.3, h + alto + 0.6, -d * 0.24], [-w * 0.2, h + alto + 1.9, -d * 0.3]], (t) => 0.42 - 0.16 * t, '#8a674c', { n: 8, tramos: 5 });
    for (const [x, y, z, r] of [[-w * 0.2, 2.5, -d * 0.3, 1.25], [-w * 0.43, 1.9, -d * 0.36, 0.9], [w * 0.02, 1.95, -d * 0.36, 0.85]]) follaje(m, x, h + alto + y, z, r, ['#2f7d46', '#6fb055'], floor(az() * 90), r < 1);
    for (let i = 0; i < 5; i++) { const x = w / 2 + 0.36 - i * 0.02, z = -d / 2 + 0.3 + i * (d / 4.6), y = h - 0.3; for (let k = 0; k < 3; k++) follaje(m, x, y - k * 0.3, z, 0.24 - k * 0.04, k === 2 ? ['#d8408c', '#f58ac0'] : ['#3f7f45', '#6fae55'], i + k, true); }
  },
  /** El mar: la casa turquesa, debajo de una ola que revienta. Atrás, el lomo con escamas. */
  mar(m, v, c) {
    const { w, d, h, alto } = c, E = ['#2f8fa8', '#3fa9b5', '#5cc2c4', '#2a7c9c'];
    muros(m, c, c.color, c.zoc, { pie: 0.5 });
    for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) m.cil(0.36, 0.36, 0.1, E[i % 4], { x: -w / 2 + 0.33 + (i * (w - 0.66)) / 7, y: 0.42, z: s * (d / 2 + 0.03), rx: PI / 2, n: 12 }); for (let i = 0; i < 7; i++) m.cil(0.36, 0.36, 0.1, E[(i + 2) % 4], { x: s * (w / 2 + 0.03), y: 0.42, z: -d / 2 + 0.33 + (i * (d - 0.66)) / 6, rz: PI / 2, n: 12 }); }
    lados(m, v, c, CREMA);
    // La ola: sube desde atrás, pasa la cumbre y se dobla hacia el frente.
    const D = d / 2 + 0.46, P = [[-D, h - 0.42], [-D * 0.72, h + 0.3], [-D * 0.4, h + alto * 0.66], [-D * 0.06, h + alto * 1.12], [D * 0.28, h + alto * 1.3], [D * 0.56, h + alto * 1.12], [D * 0.66, h + alto * 0.82], [D * 0.52, h + alto * 0.68]], cur = new T.CatmullRomCurve3(P.map(([z, y]) => new T.Vector3(0, y, z)));
    const cresta = (u) => 0.92 + 0.1 * sin(u * 6.6 + 0.6) + 0.05 * sin(u * 15), ola = (u, q) => { const p = cur.getPoint(q), k = q > 0.35 ? 1 + (cresta(u) - 1) * tope((q - 0.35) * 2.4) : 1; return [(u - 0.5) * (w + 0.9), h + (p.y - h) * k, p.z]; };
    manto(m, 20, 18, ola, (i, j) => (j > 15 ? ESPUMA : j > 13 ? '#c9eef0' : E[(floor((i + (j % 2)) / 2) + j) % 4]), { bajo: '#8fdcdc', canto: 0.2 });
    // Por dentro del rizo, la cara de la ola que baja hasta el alero del frente.
    manto(m, 14, 6, (u, q) => { const t = 1 - q; return [(u - 0.5) * (w + 0.86), h - 0.36 + (alto * 0.98 + 0.36) * t ** 1.5, mezcla(D, D * 0.06, t ** 0.8)]; }, (i, j) => (j === 5 ? ESPUMA : ['#5cc2c4', '#7ad3d2'][(i + j) % 2]), { bajo: '#2f8f9a' });
    for (let i = 0; i < 15; i++) { const u = (i + 0.5) / 15, p = ola(u, 0.99); m.esfera(0.2 + 0.09 * abs(sin(i * 2.7)), ESPUMA, { x: p[0], y: p[1] - 0.02, z: p[2], n: 9 }); }
    for (let i = 0; i < 9; i++) m.esfera(0.2 + 0.06 * (i % 3), ESPUMA, { x: -w / 2 - 0.2 + (i * (w + 0.4)) / 8, y: h - 0.36, z: D, sy: 0.7, n: 9 });
    // Los costados se cierran con el perfil de la ola, y llevan una estrella de mar.
    const forma = new T.Shape([[-d / 2, 0], [-d / 2, 0.12], [-D * 0.4, alto * 0.6], [-D * 0.02, alto * 1.0], [D * 0.16, alto * 0.72], [D * 0.5, alto * 0.24], [d / 2, 0]].map(([z, y]) => new T.Vector2(-z, y))), est = new T.Shape(Array.from({ length: 10 }, (_, i) => new T.Vector2(sin(i * 0.6283) * (i % 2 ? 0.17 : 0.4), cos(i * 0.6283) * (i % 2 ? 0.17 : 0.4))));
    for (const s of [-1, 1]) { m.placa(forma, 0.06, mezclaColor(c.color, '#5a4a6e', 0.18), { x: s * (w / 2 - 0.05) - 0.03, y: h - 0.02, ry: PI / 2 }); m.placa(est, 0.1, '#ff8f6a', { x: s * (w / 2 + 0.04), y: h + 0.44, z: -0.2, ry: (s * PI) / 2, bisel: 0.03 }); }
  },
  /** El hierro del rey: placas verdes con remaches, filo dorado y cuatro agujas. */
  hierro(m, v, c, az) {
    const { w, d, h, alto } = c;
    muros(m, c, '#e3d9bf', VERDE_H, { hastial: false });
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      const x = a * (w / 2 - 0.02), z = b * (d / 2 - 0.02);
      m.bloque(0.62, h + 0.5, 0.62, VERDE_C, { x, y: (h + 0.5) / 2, z, r: 0.06 }).bloque(0.78, 0.2, 0.78, LATONES, { x, y: h + 0.5, z, r: 0.05 }).pon(new T.ConeGeometry(0.4, 2, 6), VERDE_H, { x, y: h + 1.58, z }).esfera(0.1, LATONES, { x, y: h + 2.6, z, n: 8 });
      for (let i = 0; i < 6; i++) m.esfera(0.07, LATONES, { x: x + a * 0.31, y: 0.7 + i * (h / 6), z: z + b * 0.02, n: 6 }).esfera(0.07, LATONES, { x: x + a * 0.02, y: 0.7 + i * (h / 6), z: z + b * 0.31, n: 6 });
    }
    for (const y of [2.68, h + 0.1]) m.bloque(w + 0.2, 0.26, d + 0.2, VERDE_C, { y, r: 0.05 }).bloque(w + 0.26, 0.09, d + 0.26, LATONES, { y: y + 0.15, r: 0.03 });
    lados(m, v, c, VERDE_C, '#5b2a22');
    // El techo: cuatro planchas que suben a una aguja.
    for (const [r0, r1, y0, y1, q] of [[w * 0.68, w * 0.4, 0, alto * 0.6, VERDE_H], [w * 0.4, w * 0.2, alto * 0.6, alto * 1.15, VERDE_C], [w * 0.2, 0.02, alto * 1.15, alto * 2.1, VERDE_H]]) { const g = new T.CylinderGeometry(r1, r0, y1 - y0, 4, 1, true).toNonIndexed(); g.computeVertexNormals(); m.pon(g, q, { y: h + 0.22 + (y0 + y1) / 2, ry: PI / 4, sz: d / w }); if (y1 < alto * 2) m.pon(new T.TorusGeometry(r1, 0.07, 5, 4), LATONES, { y: h + 0.22 + y1, rx: PI / 2, rz: PI / 4, sy: d / w }); }
    m.esfera(0.13, LATONES, { y: h + 0.3 + alto * 2.1, n: 10 });
    // Dos ruedas dentadas en el costado: la relojería por fuera.
    const rueda = (r, n, q) => { const l = []; for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * 6.283, k = i % 4 < 2 ? r : r * 0.82; l.push(new T.Vector2(cos(a) * k, sin(a) * k)); } const f = new T.Shape(l); m.placa(f, 0.14, q, { bisel: 0.02 }).cil(r * 0.3, r * 0.3, 0.26, PLATA_H, { z: 0.08, rx: PI / 2, n: 12 }); for (let i = 0; i < 5; i++) m.cil(r * 0.13, r * 0.13, 0.05, VERDE_H, { x: cos(i * 1.257) * r * 0.54, y: sin(i * 1.257) * r * 0.54, z: 0.15, rx: PI / 2, n: 8 }); };
    for (const s of [-1, 1]) { m.en({ x: s * (w / 2 + 0.03), y: 3.05, z: s * 0.95, ry: (s * PI) / 2 }, () => rueda(0.68, 11, LATONES)); m.en({ x: s * (w / 2 + 0.03), y: 2.0, z: s * 1.18, ry: (s * PI) / 2 }, () => rueda(0.44, 8, '#c98a4a')); }
    void az;
  },
  /** Las islas: tablas pintadas y un casco de barco boca abajo por techo. La clínica lleva dos velas. */
  islas(m, v, c, az) {
    const { w, d, h, alto, k } = c, pared = k === 'clinica' ? c.color : mezclaColor(c.color, '#ffffff', 0.16), junta = mezclaColor(pared, '#4a5a7a', 0.24), Z = d / 2;
    muros(m, c, pared, c.zoc, { hastial: k === 'clinica', pie: 0.5 });
    for (let i = 0; i < 5; i++) m.caja(w + 0.03, 0.035, d + 0.03, junta, { y: 0.82 + i * 0.44 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(0.28, h, 0.28, CREMA, { x: a * (w / 2 - 0.08), y: h / 2, z: b * (Z - 0.08) });
    lados(m, v, c, CREMA);
    if (k === 'clinica') {
      // Dos velas a rayas, tensas entre tres palos: la lona cuelga entre uno y otro.
      const L = w + 1.1;
      manto(m, 18, 12, (u, q) => { const z = (q - 0.5) * (d + 1), t = abs(q - 0.5) * 2, x = (u - 0.5) * L; return [x, h + 0.1 + (alto * 1.25) * (1 - t) ** 1.35 * (0.55 + 0.45 * abs(cos(u * PI * 2))) + 0.1 * (1 - t) - 0.36 * t ** 3, z]; }, (i) => (floor(i / 2) % 2 ? '#2fb3a8' : '#fffaf0'), { bajo: '#e8dcc2', canto: 0.06 });
      for (const x of [-0.5, 0, 0.5]) { m.cil(0.07, 0.1, 3.1, '#a9683a', { x: x * L * 0.97, y: h + 1.45, n: 8 }).esfera(0.12, ORO, { x: x * L * 0.97, y: h + 3.05, n: 8 }); for (const s of [-1, 1]) if (x) m.tubo([[x * L * 0.97, h + 2.8, 0], [x * L * 0.99, h - 0.1, s * (Z + 0.46)]], 0.022, CREMA, { n: 4, tramos: 1 }); }
      // La manga de viento, en el palo de en medio.
      m.en({ x: 0.1, y: h + 2.85, ry: 0.35 }, () => { for (let i = 0; i < 4; i++) m.cil(0.26 - i * 0.045, 0.215 - i * 0.045, 0.34, i % 2 ? '#fffaf0' : '#ff8f5a', { x: 0.2 + i * 0.33, y: -i * i * 0.025, rz: PI / 2 - i * 0.06, n: 12 }); });
      return;
    }
    const L = w + 1.5, H = alto * 1.35, manga = (u) => (Z + 0.5) * (1 - abs(2 * u - 1) ** 2.6 * 0.82), T4 = [mezclaColor(c.zoc, '#ffffff', 0.12), c.zoc, mezclaColor(c.zoc, '#1a2a4a', 0.16)];
    manto(m, 18, 14, (u, q) => { const a = (q - 0.5) * PI, b = manga(u), r = abs(sin(a)); return [(u - 0.5) * L, h - 0.42 + (H + 0.42) * cos(a) ** 0.72 * (1 - 0.3 * abs(2 * u - 1) ** 3), Math.sign(q - 0.5) * r * b]; }, (i, j) => (j === 0 || j === 13 ? CREMA : T4[(j * 2 + (j > 6 ? 1 : 0)) % 3]), { bajo: '#c9a878', canto: 0.12 });
    m.tubo(Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [(u - 0.5) * (L + 0.1), h + H * (1 - 0.3 * abs(2 * u - 1) ** 3) + 0.06, 0]; }), 0.13, CREMA, { n: 6, tramos: 16 });
    for (const s of [-1, 1]) { m.placa(new T.Shape(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * PI; return new T.Vector2(-cos(a) * Z * 0.98, sin(a) ** 0.72 * H * 0.8); })), 0.05, mezclaColor(pared, '#5a4a6e', 0.18), { x: s * (w / 2 - 0.04) - 0.025, y: h - 0.02, ry: PI / 2 }); m.pon(new T.TorusGeometry(0.34, 0.09, 6, 18), LATONES, { x: s * (w / 2 + 0.04), y: h + 0.72, ry: PI / 2 }); v.cil(0.3, 0.3, 0.06, '#ffd489', { x: s * (w / 2 + 0.03), y: h + 0.72, rz: PI / 2, n: 14 }); }
    m.cil(0.05, 0.07, 1.5, '#a9683a', { x: -w * 0.3, y: h + H + 0.7, n: 7 }).placa(new T.Shape([[0, 0], [1, 0.26], [0, 0.54]].map((q) => new T.Vector2(...q))), 0.04, '#ff8f5a', { x: -w * 0.3, y: h + H + 0.86 });
    void az;
  },
  /** La ciudad: cuerpos que se meten, aletas claras y vidrio. */
  ciudad(m, v, c) {
    const { w, d, h, alto, semi } = c, A = c.k === 'radio' ? '#6f78c8' : '#4f86a6', AO = mezclaColor(A, '#1a2440', 0.3), VENT = ['#bfe9f2', '#ffd489', '#8fd4e6'];
    muros(m, c, '#f0e6d2', AO, { hastial: false });
    m.bloque(w + 0.36, 0.3, d + 0.36, LATONES, { y: h + 0.02, r: 0.06 });
    const cuerpo2 = (an, al, y0, fo, filas, cols) => { m.bloque(an, al, fo, A, { y: y0 + al / 2, r: 0.08 }).bloque(an + 0.24, 0.22, fo + 0.24, LATONES, { y: y0 + al, r: 0.05 }); for (let i = 0; i <= cols; i++) m.caja(0.15, al, fo + 0.14, '#f0e6d2', { x: -an / 2 + (i * an) / cols, y: y0 + al / 2 }); for (let f = 0; f < filas; f++) for (let i = 0; i < cols; i++) for (const s of [1, -1]) v.caja(an / cols - 0.32, al / filas - 0.34, 0.05, VENT[(i * 7 + f * 5 + semi) % 3], { x: -an / 2 + ((i + 0.5) * an) / cols, y: y0 + ((f + 0.5) * al) / filas, z: s * (fo / 2 + 0.03) }); for (const s of [1, -1]) for (let f = 0; f < filas; f++) v.caja(0.05, al / filas - 0.34, fo * 0.55, VENT[(f * 3 + semi) % 3], { x: s * (an / 2 + 0.04), y: y0 + ((f + 0.5) * al) / filas }); };
    cuerpo2(w * 0.78, alto * 0.95, h + 0.15, d * 0.76, 1, 4); cuerpo2(w * 0.5, alto * 0.8, h + 0.15 + alto * 0.95, d * 0.5, 1, 3);
    const T0 = h + 0.15 + alto * 1.75; m.cil(0.42, 0.2, 0.7, '#f0e6d2', { y: T0 + 0.34, n: 8 }).cil(0.08, 0.02, 1.5, LATONES, { y: T0 + 1.3, n: 6 }).esfera(0.16, LATONES, { y: T0 + 0.78, n: 8 });
    for (const s of [-1, 1]) m.placa(new T.Shape([[0, 0], [w * 0.13, 0], [w * 0.09, alto * 0.6], [0, alto * 1.25]].map((q) => new T.Vector2(...q))), 0.26, '#f0e6d2', { x: s * w * 0.385, y: h + 0.16, z: s * 0.13, ry: s > 0 ? 0 : PI });
    for (const a of [-1, 1]) for (const b of [-1, 1]) m.bloque(0.34, h, 0.34, LATONES, { x: a * (w / 2 - 0.06), y: h / 2, z: b * (d / 2 - 0.06), r: 0.05 });
    lados(m, v, c, LATONES);
  },
  /** El reino: sillares, vigas y pizarra azul. El cuartel lleva almenas. */
  reino(m, v, c, az) {
    const { w, d, h, alto, k } = c, cal = k === 'bomberos' ? '#cfc7b4' : mezclaColor(c.color, '#f4ead2', 0.45), VIGA = '#6b4a34';
    muros(m, c, cal, PIEDRA_R[1], { hastial: k !== 'bomberos', pie: 0.9 });
    esquinas(m, c, PIEDRA_R, az);
    if (k === 'bomberos') {
      for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1; m.bloque(0.72, 0.36, 0.08, PIEDRA_R[i % 4], { x: -w / 2 + 0.7 + az() * (w - 1.4), y: 0.6 + az() * (h - 0.9), z: s * (d / 2 + 0.03), r: 0.03 }); }
      m.bloque(w + 0.44, 0.4, d + 0.44, PIEDRA_R[2], { y: h + 0.1, r: 0.08 }).caja(w, 0.2, d, '#8f8878', { y: h + 0.3 });
      for (let i = 0; i < 7; i++) for (const s of [-1, 1]) m.bloque(0.5, 0.62, 0.4, PIEDRA_R[(i + (s > 0 ? 0 : 2)) % 4], { x: -w / 2 + (i * w) / 6, y: h + 0.58, z: s * (d / 2 + 0.02), r: 0.07 }); for (let i = 1; i < 5; i++) for (const s of [-1, 1]) m.bloque(0.4, 0.62, 0.5, PIEDRA_R[i % 4], { x: s * (w / 2 + 0.02), y: h + 0.58, z: -d / 2 + (i * d) / 5, r: 0.07 });
      // El patio de arriba: un techo de pizarra más bajo, metido entre las almenas.
      m.en({ x: 0.3, y: h + 0.28 }, () => tejado(m, w * 0.62, d * 0.56, 1.5, { semi: 4, tonos: PIZARRA, orilla: '#2c4270' })); for (const s of [-1, 1]) m.pon(prisma(d * 0.56, 1.5, 0.02), cal, { x: 0.3 + s * w * 0.31, y: h + 0.28, ry: PI / 2 });
      lados(m, v, c, PIEDRA_R[2]);
      return;
    }
    for (const s of [-1, 1]) { m.bloque(w + 0.1, 0.18, 0.14, VIGA, { y: h - 0.16, z: s * (d / 2 + 0.02), r: 0.03 }).bloque(w + 0.1, 0.16, 0.14, VIGA, { y: 1, z: s * (d / 2 + 0.02), r: 0.03 }).bloque(0.14, 0.2, d, VIGA, { x: s * (w / 2 + 0.03), y: h, r: 0.03 }).bloque(0.14, alto * 1.2, 0.2, VIGA, { x: s * (w / 2 + 0.03), y: h + alto * 0.6, r: 0.03 }); m.pon(prisma(d, alto * 1.45, 0.02), mezclaColor(cal, '#5a4a6e', 0.18), { x: s * (w / 2 - 0.01), y: h, ry: PI / 2 }); }
    m.en({ y: h - 0.02 }, () => tejado(m, w, d, alto * 1.45, { semi: c.semi, tonos: PIZARRA, orilla: '#2c4270' }));
    lados(m, v, c, VIGA);
    // La torrecita de la esquina, con su pendón.
    m.en({ x: -w / 2 + 0.1, z: -d / 2 + 0.4 }, () => v.en({ x: -w / 2 + 0.1, z: -d / 2 + 0.4 }, () => { m.cil(0.86, 0.96, h + 2.4, PIEDRA_R[0], { y: (h + 2.4) / 2 - 0.2, n: 12 }).cil(0.94, 1.06, 0.34, PIEDRA_R[2], { y: h + 2.2, n: 12 }); for (let i = 0; i < 4; i++) { const r = (t) => 1.2 * (1 - t) ** 1.05 + 0.03, a = i / 4, b = (i + 1) / 4, g = new T.CylinderGeometry(r(b), r(a) + 0.06, 0.62, 9, 1, true).toNonIndexed(); g.computeVertexNormals(); m.pon(g, PIZARRA[i % 4], { y: h + 2.66 + i * 0.6 }); } m.cil(0.03, 0.03, 0.9, LATONES, { y: h + 5.2, n: 5 }).placa(new T.Shape([[0, 0], [0.72, 0.18], [0, 0.4]].map((q) => new T.Vector2(...q))), 0.03, '#e8573c', { y: h + 5.2 }); for (let i = 0; i < 12; i++) { const a = i * 2.4; m.bloque(0.42, 0.26, 0.08, PIEDRA_R[(i + 1) % 4], { x: sin(a) * 0.9, y: 0.7 + (i / 12) * (h + 1), z: cos(a) * 0.9, ry: a, r: 0.03 }); } v.placa(new T.Shape([[-0.16, 0], [0.16, 0], [0.16, 0.5], [0, 0.72], [-0.16, 0.5]].map((q) => new T.Vector2(...q))), 0.05, '#ffd489', { y: h + 0.9, z: 0.9 }); }));
  },
  /** El desierto: adobe redondeado, el cuarto de arriba y su cúpula. */
  adobe(m, v, c, az) {
    const { w, d, h } = c, A = mezclaColor(c.color, '#e0a56c', 0.55), B = '#f3cf9c', TU = '#2a9d94';
    m.bloque(w, h + 0.4, d, A, { y: (h + 0.4) / 2, r: 0.28 }).bloque(w + 0.12, 0.34, d + 0.12, B, { y: h + 0.4, r: 0.16 }).bloque(w + 0.1, 0.6, d + 0.1, c.zoc, { y: 0.3, r: 0.12 }).bloque(w * 0.52, 1.9, d * 0.62, B, { x: -w * 0.2, y: h + 1.35, z: -d * 0.12, r: 0.26 }).bloque(w * 0.56, 0.28, d * 0.66, A, { x: -w * 0.2, y: h + 2.28, z: -d * 0.12, r: 0.13 });
    for (const s of [-1, 1]) m.bloque(0.5, h + 0.2, 0.56, B, { x: s * (w / 2 - 0.1), y: (h + 0.2) / 2, z: d / 2 - 0.16, r: 0.2 }).bloque(0.5, h + 0.2, 0.56, B, { x: s * (w / 2 - 0.1), y: (h + 0.2) / 2, z: -d / 2 + 0.16, r: 0.2 });
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) m.cil(0.09, 0.09, 0.66, MADO, { x: -w / 2 + 0.6 + (i * (w - 1.2)) / 6, y: h - 0.08, z: s * (d / 2 + 0.16), rx: PI / 2, n: 6 });
    m.pon(new T.SphereGeometry(1.16, 18, 8, 0, 6.283, 0, 1.6), TU, { x: w * 0.27, y: h + 0.52, z: -0.1, sy: 1.08 }).cil(0.08, 0.02, 0.7, LATONES, { x: w * 0.27, y: h + 2, z: -0.1, n: 6 }).pon(new T.TorusGeometry(1.17, 0.09, 5, 22), B, { x: w * 0.27, y: h + 0.6, z: -0.1, rx: PI / 2 });
    lados(m, v, c, TU);
    v.caja(0.5, 0.6, 0.06, '#ffd489', { x: -w * 0.2, y: h + 1.38, z: d * 0.19 + 0.02 }); m.bloque(0.72, 0.1, 0.12, TU, { x: -w * 0.2, y: h + 1.74, z: d * 0.2, r: 0.03 });
    // Un toldito de tela en la azotea, y la escalera de mano.
    manto(m, 6, 4, (u, q) => [mezcla(0.06, w * 0.46, u), h + 1.72 - 0.24 * sin(u * PI) * sin(q * PI) - 0.24 * q, mezcla(-d * 0.42, d * 0.44, q)], (i) => (i % 2 ? '#e2735a' : '#fbf1d8'), { bajo: '#d9b98a', canto: 0.03 }); m.pon(new T.BufferGeometry().copy(new T.BoxGeometry(0.01, 0.01, 0.01)), B, { y: h });
    for (const x of [0.1, w * 0.45]) for (const [z, y] of [[-d * 0.4, 1.7], [d * 0.42, 1.46]]) m.cil(0.05, 0.05, y - 0.5, MADO, { x, y: h + 0.5 + (y - 0.5) / 2, z, n: 5 });
    void az;
  },
  /** La última casa, de todos los mundos: la colcha entera por techo, y en cada esquina algo de uno. */
  todos(m, v, c, az) {
    CASA_DE.retazos(m, v, c, az, { cuadros: COLCHA, pared: '#f3e2bd' });
    const { w, d, h, alto } = c, x = w / 2, z = d / 2;
    for (let i = 0; i < 6; i++) m.bloque(i % 2 ? 0.7 : 0.46, 0.46, i % 2 ? 0.46 : 0.7, PIEDRA_R[i % 4], { x: -x + 0.12, y: 0.26 + i * 0.52, z: z - 0.12, r: 0.06 });
    m.tubo([[x, -0.2, z], [x - 0.06, h * 0.5, z + 0.05], [x, h, z]], 0.24, '#8a674c', { n: 8, tramos: 4 }).bloque(0.5, h, 0.5, '#e8b77f', { x: x - 0.06, y: h / 2, z: -z + 0.06, r: 0.18 }).bloque(0.46, h, 0.46, VERDE_C, { x: -x + 0.06, y: h / 2, z: -z + 0.06, r: 0.05 });
    // Sobre la cumbre, seguidas: la aguja de la ciudad, la torrecita del reino, la nieve y las hojas.
    const y = h + alto; m.cil(0.4, 0.5, 1.1, PIEDRA_R[0], { x: -w * 0.34, y: y + 0.3, n: 10 }).pon(new T.ConeGeometry(0.62, 1.2, 10), PIZARRA[0], { x: -w * 0.34, y: y + 1.44 }).bloque(0.8, 1, 0.8, '#4f86a6', { x: w * 0.02, y: y + 0.3, r: 0.06 }).bloque(0.94, 0.16, 0.94, LATONES, { x: w * 0.02, y: y + 0.84, r: 0.04 }).cil(0.12, 0.02, 1.5, LATONES, { x: w * 0.02, y: y + 1.6, n: 6 });
    v.caja(0.4, 0.5, 0.05, '#ffd489', { x: w * 0.02, y: y + 0.4, z: 0.42 });
    follaje(m, w * 0.36, y + 0.95, -0.1, 0.78, ['#2f7d46', '#6fb055'], 3); m.tubo([[w * 0.34, y - 0.2, -0.1], [w * 0.36, y + 0.5, -0.1]], 0.16, '#8a674c', { n: 7, tramos: 2 });
    // La nieve cae sobre dos cuadros de la colcha, con su borde a mordidas.
    { const f = aguas(c, 0.46, () => 0.02); manto(m, 8, 10, (u, q) => { const b = sin(min(1, min(u, 1 - u) * 6, q * 5, (1 - q) * 6) * 1.571), a = f(0.1 + u * (0.24 + 0.03 * sin(q * 9)), 0.5 + q * (0.46 + 0.05 * sin(u * 11))); return [a[0], a[1] + 0.26 * b, a[2]]; }, () => '#f6fbff', { bajo: '#c9dcea', canto: 0.02 }); }
  },
};
/** Las paredes, el techo y los costados de una casa, según de dónde es. */
function viste(m, v, c) { const az = semilla(CASAS.indexOf(c) * 17 + 11); CASA_DE[mundoDe(c)](m, v, c, az); }
/** Lo que la nieve le deja a la heladería: el techo cargado y los postes a rayas de hielo. */
function heladeriaNevada(m) {
  // El cojín de nieve: gordo, con lomas, el borde redondo que cuelga del alero y dos claros por donde asoma el techo azul.
  const NA = 72, NR = 16, A = 2.32, B = 1.92, Y = 3.67, pos = [], col = [], ix = [], K = new T.Color(), K2 = new T.Color(), claros = [[-1.12, 0.78, 0.62, 0.4], [1.3, -0.5, 0.5, 0.52]];
  const punto = (i, j) => {
    const a = (i / NA) * 2 * PI, q = j / NR, k = min(1, q / 0.68), n = 5.5, r = (abs(Math.cos(a)) ** n + abs(sin(a)) ** n) ** (-1 / n), x = Math.cos(a) * r * A * k ** 0.86, z = sin(a) * r * B * k ** 0.86, l = 0.42 + 0.11 * sin(x * 2.3 + 0.6) * Math.cos(z * 2.1) + 0.07 * sin(x * 4.1 - z * 3.3) + 0.12 * suave(0.5, 0.95, k);
    let f = 1; for (const [cx, cz, rx, rz] of claros) { const u = (x - cx) / rx, w = (z - cz) / rz; f = min(f, suave(0.7, 1.2, Math.hypot(u, w) + 0.12 * sin(Math.atan2(w, u) * 3 + cx))); }
    const g = mezcla(-0.06, l, f), v = q > 0.68 ? ((q - 0.68) / 0.32) * PI : 0, h = g / 2, cae = v ? (0.1 + 0.15 * abs(sin(a * 6.5 + 0.4)) + 0.05 * sin(a * 17)) * suave(0, 2.2, v) : 0, fuera = v ? h * 0.9 * sin(v) + 0.05 : 0;
    return { p: [x + Math.cos(a) * fuera, Y + (v ? h + h * Math.cos(v) : g) - cae, z + sin(a) * fuera], s: min(1, max(0, (0.44 - l) * 3.4) + 0.6 * suave(1.0, 2.9, v)) };
  };
  for (let i = 0; i <= NA; i++) for (let j = 0; j <= NR; j++) { const { p, s } = punto(i, j); pos.push(...p); K.set('#ffffff').lerp(K2.set('#a9c4e2'), s); col.push(K.r, K.g, K.b); if (i < NA && j < NR) { const a = i * (NR + 1) + j, b = a + NR + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
  for (let i = 0; i < 18; i++) { const { p } = punto(i * 4 + 2, 15), L = 0.16 + 0.2 * abs(sin(i * 2.7)); m.pon(new T.ConeGeometry(0.055, L, 5), '#d5effa', { x: p[0], y: p[1] - L / 2 + 0.05, z: p[2], rx: PI }); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) m.esfera(0.5, '#f6fbff', { x: s * 2.25, y: 0, z: -1.2 + i * 0.9, sy: 0.55, n: 10 });
}
/** Las losas de la calle: cada tramo, del suelo de un mundo. */
const LOSAS = [['#e3d3ad', '#d3c19a'], ['#c9c2b0', '#aba392'], ['#d9b27a', '#c99c62'], ['#dfeaf2', '#c5d7e4'], ['#a9784a', '#8f6238'], ['#8fb9c4', '#7aa6b4'], ['#b7a3d4', '#a08cc2']];
const losaDe = (x, z, i) => LOSAS[(floor((x + 96) / 7.5) * 3 + floor((z - 50) / 9) * 2) % 7][i % 2];
/** El hilo que va de techo a techo por la calle de atrás, con sus botones. Solo entre casas ya terminadas. */
function hiloDeLaCalle(m, v, hal, hecha) {
  for (const [a, b] of [[12, 9], [9, 0], [0, 6], [6, 10], [10, 11], [11, 3], [3, 7]]) {
    if (!hecha(CASAS[a]) || !hecha(CASAS[b])) continue;
    const pun = (c, s) => { const [x, z] = enCasa(c, s * (c.w / 2 + 0.42), c.d / 2 + 0.3); return [x, pisoDe(c) + c.h - 0.2, z]; }, p = pun(CASAS[a], 1), q = pun(CASAS[b], -1), n = 8, l = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [mezcla(p[0], q[0], t), mezcla(p[1], q[1], t) - sin(t * PI) * 0.62, mezcla(p[2], q[2], t)]; });
    v.tubo(l, 0.055, '#6fe0ac', { n: 5, tramos: 14 });
    for (const i of [2, 4, 6]) m.en({ x: l[i][0], y: l[i][1] - 0.26, z: l[i][2] }, () => botonzote(m, 0, 0, 0, 0.24, COLCHA[(a + i) % 8]));
    hal.push([l[4][0], l[4][1], l[4][2], 1.6]);
  }
}
