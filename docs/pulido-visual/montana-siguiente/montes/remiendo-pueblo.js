// ── El pueblo del mundo remendado (entra en pueblo.js): un barrio de cada mundo alrededor de la misma plaza. Nadie se muda y no falta ningún lugar. ──
// Las casas del reino y del puerto son las de sus mapas, tal cual: cada juego va en su propia caja para que no se pisen los nombres.
const KIT_REINO = (() => {
/*REINO*/
return { casa, torreon, aguja }; })();
const KIT_ISLAS = (() => {
/*ISLAS*/
return { casa }; })();
/** De qué mundo es cada casa, por su semilla. La fila de atrás se ve por encima de la de adelante: ahí van las altas. */
const BARRIO = { 2: 'adobe', 3: 'islas', 4: 'reino', 5: 'islas', 6: 'nieve', 7: 'ciudad', 8: 'ciudad', 9: 'selva', 10: 'reino', 11: 'adobe', 12: 'reino', 13: 'selva', 14: 'nieve' };
function casa(m, v, o) { const b = BARRIO[o.semi] ?? 'adobe'; return b === 'reino' ? KIT_REINO.casa(m, v, o) : b === 'islas' ? KIT_ISLAS.casa(m, v, o) : b === 'ciudad' ? torreDeCiudad(m, v, o) : b === 'selva' ? casaDeRama(m, v, o) : b === 'nieve' ? casaDeNieve(m, v, o) : b === 'adobe' ? casaDeAdobe(m, v, o) : casaDeTeja(m, v, o); }
/** Lo que toda casa debe a los demás: su alero, su puerta y quién vive ahí. */
function vecindario(m, { w, d, h, ry = 0, puertaEn = 0, pc = MAD, vive }, Z, marco, enArco = true) {
  const punto = (a, b, c) => new T.Vector3(a, b, c).applyMatrix4(m.m).toArray(); ALEROS.push([punto(-w / 2 - 0.4, h - 0.46, d / 2 + 0.62), punto(w / 2 + 0.4, h - 0.46, d / 2 + 0.62)]); PUERTAS.push([...punto(puertaEn, 1.42, Z + 0.2), ry]);
  const de = m.partes.length; puerta(m, puertaEn, Z, 0.95, 1.85, pc, { enArco, marco }); if (vive) VIVEN[vive] = { partes: [0, 1, 2, 3, 4, 5].map((i) => [de + i, 0]), en: punto(puertaEn, 1.1, Z + 0.1) };
}
const enSuSitio = (m, v, o, f) => { const { x, z, ry = 0, d = 4.6 } = o, y = o.y ?? altura(x, z + (d / 2) * Math.cos(ry)) + 0.02; m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, f)); };
/** La ciudad: una torre de cuerpos que se van metiendo, con sus aletas, sus ventanas y su aguja. La otra es el taller, con su cúpula de vidrio. */
function torreDeCiudad(m, v, o) {
  const { w = 5, d = 4.4, semi } = o, taller = semi === 7, C = '#f0e6d2', A = '#4f86a6', AO = '#33607e', L = '#e9b95a', VENT = ['#bfe9f2', '#ffd489', '#8fd4e6'];
  enSuSitio(m, v, { ...o, w, d }, () => {
    m.caja(w + 0.2, 1.6, d + 0.2, '#7f8a92', { y: -0.72 }).bloque(w, 3.1, d, C, { y: 1.55, r: 0.08 }).bloque(w + 0.24, 0.3, d + 0.24, L, { y: 3.12, r: 0.06 }).caja(w + 0.08, 0.6, d + 0.08, AO, { y: 0.3 });
    const cuerpo = (an, al, y0, fo, filas, cols) => { m.bloque(an, al, fo, A, { y: y0 + al / 2, r: 0.1 }).bloque(an + 0.26, 0.26, fo + 0.26, L, { y: y0 + al, r: 0.06 }); for (let i = 0; i <= cols; i++) m.caja(0.16, al, fo + 0.16, C, { x: -an / 2 + (i * an) / cols, y: y0 + al / 2 }); for (let f = 0; f < filas; f++) for (let i = 0; i < cols; i++) for (const s of [1, -1]) v.caja(an / cols - 0.34, al / filas - 0.42, 0.05, VENT[(i * 7 + f * 5 + semi) % 3], { x: -an / 2 + ((i + 0.5) * an) / cols, y: y0 + ((f + 0.5) * al) / filas, z: s * (fo / 2 + 0.04) }); for (const s of [1, -1]) for (let f = 0; f < filas; f++) v.caja(0.05, al / filas - 0.42, fo * 0.5, VENT[(f * 3 + semi) % 3], { x: s * (an / 2 + 0.04), y: y0 + ((f + 0.5) * al) / filas }); };
    if (taller) { cuerpo(4, 3.4, 3.2, 3.6, 2, 3); m.cil(1.9, 1.9, 0.5, C, { y: 6.9, n: 20 }); v.pon(new T.SphereGeometry(1.75, 18, 8, 0, 6.283, 0, 1.571), '#9fe4ec', { y: 7.1 }); for (let i = 0; i < 6; i++) m.pon(new T.TorusGeometry(1.8, 0.06, 5, 14, 3.1416), L, { y: 7.1, ry: (i / 6) * 3.1416 }); m.cil(0.07, 0.03, 2.4, L, { y: 9.8, n: 6 }).pon(new T.TorusGeometry(0.5, 0.06, 5, 18), L, { y: 10.2 }); }
    else { cuerpo(3.7, 6.2, 3.2, 3.4, 4, 4); cuerpo(2.7, 4, 9.5, 2.5, 3, 3); cuerpo(1.7, 1.9, 13.6, 1.6, 1, 2); m.cil(0.8, 0.1, 1.5, C, { y: 16.3, n: 8 }).cil(0.09, 0.02, 2.6, L, { y: 18.2, n: 6 }).esfera(0.22, L, { y: 17.1, n: 10 }); for (const s of [-1, 1]) m.placa(new T.Shape([[0, 0], [1.1, 0], [0.75, 1.4], [0, 3.4]].map((q) => new T.Vector2(...q))), 0.3, C, { x: s * 1.8, y: 3.2, z: s * 0.15, ry: s > 0 ? 0 : Math.PI }); }
    vecindario(m, { ...o, w, d, h: 3.1 }, d / 2, L, false); m.bloque(2.4, 0.18, 1.1, AO, { y: 2.55, z: d / 2 + 0.5, r: 0.05 }).bloque(2.46, 0.1, 1.16, L, { y: 2.46, z: d / 2 + 0.5, r: 0.03 });
    for (const s of [-1, 1]) { v.caja(1.05, 1.3, 0.05, '#ffd489', { x: s * 1.65, y: 1.6, z: d / 2 + 0.04 }); m.caja(1.2, 0.1, 0.1, L, { x: s * 1.65, y: 2.32, z: d / 2 + 0.06 }).caja(0.06, 1.3, 0.08, L, { x: s * 1.65, y: 1.6, z: d / 2 + 0.06 }); }
  });
}
/** La selva: una casita redonda subida en su árbol, con techo de hoja y puente de cuerda. */
function casaDeRama(m, v, o) {
  const { w = 5, d = 4.4, color, semi } = o, az = semilla(semi * 9 + 2);
  enSuSitio(m, v, { ...o, w, d }, () => {
    m.tubo([[0.2, -1, -0.4], [-0.1, 2, -0.5], [0.2, 5.2, -0.4], [0.9, 8.6, -0.8]], (t) => 1.25 - 0.62 * t, '#8a674c', { n: 9, tramos: 8 }); for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; m.tubo([[Math.cos(a) * 0.7, 1.2, Math.sin(a) * 0.7 - 0.4], [Math.cos(a) * 1.5, 0.3, Math.sin(a) * 1.5 - 0.4], [Math.cos(a) * 2.5, -0.5, Math.sin(a) * 2.5 - 0.4]], (t) => 0.42 * (1 - t * 0.6), '#7b5a42', { n: 6, tramos: 5 }); }
    // Abajo, la puerta en el tronco; arriba, el cuarto.
    m.cil(1.75, 1.6, 2.7, mezclaColor(color, '#f4ead2', 0.35), { y: 1.3, z: 0.3, n: 14 }).cil(2.5, 0.5, 1.5, '#7fa24a', { y: 3.3, z: 0.3, n: 16 }); vecindario(m, { ...o, w, d, h: 2.7 }, 1.98, '#8a674c');
    m.cil(2.5, 2.3, 0.26, '#a5764a', { y: 5.2, n: 14 }).cil(1.7, 1.62, 2, '#e9d3a4', { y: 6.3, n: 14 }); for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.283; m.caja(0.1, 0.9, 0.1, '#7b5a42', { x: Math.cos(a) * 2.35, y: 5.7, z: Math.sin(a) * 2.35 }); } m.pon(new T.TorusGeometry(2.35, 0.07, 5, 24).rotateX(1.571), '#e9c98b', { y: 6.1 });
    for (const [r, y, c] of [[2.75, 7.5, '#5d8a3a'], [2.1, 8.3, '#6f9c44'], [1.35, 9.1, '#86b152']]) { m.cil(r, 0.25, 1.25, c, { y, n: 15 }); for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.283; m.pon(new T.ConeGeometry(0.24, 0.7, 4), c, { x: Math.cos(a) * r * 0.97, y: y - 0.78, z: Math.sin(a) * r * 0.97, rx: Math.PI }); } }
    for (const a of [-0.7, 0.7]) { v.cil(0.36, 0.36, 0.08, '#ffd489', { x: Math.sin(a) * 1.68, y: 6.4, z: Math.cos(a) * 1.68, rx: Math.PI / 2, n: 12 }); m.pon(new T.TorusGeometry(0.38, 0.07, 5, 14), '#7b5a42', { x: Math.sin(a) * 1.7, y: 6.4, z: Math.cos(a) * 1.7, ry: a }); }
    for (const [x, y, z, r] of [[2.4, 9.6, -1.4, 1.5], [0.4, 10.8, -1.6, 1.7], [-2.2, 9.4, -1.8, 1.3]]) follaje(m, x, y, z, r, ['#2f7d46', '#6fb055'], Math.round(az() * 90));
    for (let i = 0; i < 9; i++) m.caja(0.7, 0.07, 0.14, '#c99a5c', { x: 1.5, y: 0.5 + i * 0.52, z: 1.6 + 0.02 * i });
  });
}
/** El desierto: cuerpos de adobe redondeados, uno encima de otro, con sus vigas, su escalera y una cúpula. En la panadería, la cúpula es el horno. */
function casaDeAdobe(m, v, o) {
  const { w = 5.4, d = 4.6, h = 2.75, semi, extra } = o, A = semi === 2 ? '#e8b77f' : '#dfa36b', B = '#f3cf9c', TU = '#2a9d94', az = semilla(semi * 5 + 1);
  enSuSitio(m, v, { ...o, w, d }, () => {
    m.caja(w + 0.2, 1.6, d + 0.2, '#b98a5c', { y: -0.72 }).bloque(w, h + 0.5, d, A, { y: (h + 0.5) / 2, r: 0.3 }).bloque(w + 0.1, 0.34, d + 0.1, B, { y: h + 0.46, r: 0.16 }).bloque(w * 0.56, 2.1, d * 0.62, B, { x: -w * 0.18, y: h + 1.5, z: -d * 0.12, r: 0.28 }).bloque(w * 0.6, 0.3, d * 0.66, A, { x: -w * 0.18, y: h + 2.5, z: -d * 0.12, r: 0.14 });
    for (const s of [-1, 1]) m.bloque(0.5, h + 0.3, 0.6, B, { x: s * (w / 2 - 0.1), y: (h + 0.3) / 2 - 0.1, z: d / 2 + 0.06, r: 0.2 });
    for (let i = 0; i < 7; i++) m.cil(0.09, 0.09, 0.7, MADO, { x: -w / 2 + 0.6 + (i * (w - 1.2)) / 6, y: h + 0.02, z: d / 2 + 0.16, rx: Math.PI / 2, n: 6 }); for (let i = 0; i < 4; i++) m.cil(0.08, 0.08, 0.6, MADO, { x: -w * 0.18 + (i - 1.5) * 0.7, y: h + 2.12, z: d * 0.2, rx: Math.PI / 2, n: 6 });
    m.pon(new T.SphereGeometry(1.12, 18, 8, 0, 6.283, 0, 1.6), semi === 2 ? '#c98a54' : TU, { x: w * 0.27, y: h + 0.6, z: 0.1, sy: 1.05 }); if (semi === 2) { m.cil(0.3, 0.24, 0.9, '#b9774a', { x: w * 0.27, y: h + 1.95, z: -0.2, n: 10 }); v.placa(arco(0.62, 0.55), 0.08, '#ff9a3c', { x: w * 0.27, y: h + 0.66, z: 1.16 }); m.pon(new T.TorusGeometry(0.36, 0.09, 6, 12, 3.1416), B, { x: w * 0.27, y: h + 0.92, z: 1.16 }); } else m.cil(0.08, 0.02, 0.7, '#e9b95a', { x: w * 0.27, y: h + 2, z: 0.1, n: 6 });
    vecindario(m, { ...o, w, d, h, pc: TU }, d / 2, B);
    for (const s of o.vidrios ?? [-1, 1]) { const x = s * (w / 2 - 1.15); ventanaArco(m, v, x, 1.55, d / 2 + 0.02, 0.72, 1.05, TU, 0); } v.caja(0.5, 0.6, 0.06, '#ffd489', { x: -w * 0.18, y: h + 1.5, z: d * 0.19 + 0.02 }); m.bloque(0.7, 0.1, 0.12, TU, { x: -w * 0.18, y: h + 1.86, z: d * 0.2, r: 0.03 });
    for (const x of [0, 0.42]) m.tubo([[w * 0.02 + x, h + 0.5, d * 0.36], [w * 0.02 + x, h + 3, d * 0.16]], 0.05, MAD, { n: 5, tramos: 1 }); for (let i = 0; i < 6; i++) m.caja(0.42, 0.06, 0.06, MAD, { x: w * 0.02 + 0.21, y: h + 0.75 + i * 0.4, z: d * 0.34 - i * 0.032 });
    if (semi !== 2) for (const [x, y] of [[-w / 2 + 0.3, 0.3], [w / 2 + 0.3, 0.3]]) m.cil(0.3, 0.2, 0.66, '#b9603c', { x, y, z: d / 2 + 0.7, n: 10 }).cil(0.1, 0.1, 0.8, '#4fa860', { x, y: y + 0.65, z: d / 2 + 0.7, n: 6 });
    extra?.({ w, d, h: h + 1.1, az });
  });
}
/** La nieve: una casita de techo hasta el suelo, con su colchón de nieve encima y carámbanos. */
function casaDeNieve(m, v, o) {
  const { w = 5, d = 4.4, semi } = o, T0 = ['#8a4f3a', '#7a4232', '#985a42'];
  enSuSitio(m, v, { ...o, w, d }, () => {
    const H = 6.2, B = w / 2 + 0.7; m.caja(w + 0.4, 1.6, d + 0.2, '#8f9aa6', { y: -0.72 }); m.placa(new T.Shape([[-B + 0.5, 0], [B - 0.5, 0], [0, H - 0.6]].map((q) => new T.Vector2(...q))), d - 0.5, '#c98f56', { z: -d / 2 + 0.25 });
    for (let i = 0; i < 9; i++) m.caja(0.06, (H - 0.8) * (1 - Math.abs(i - 4) / 5), 0.06, '#9d6b3e', { x: (i - 4) * 0.55, y: ((H - 0.8) * (1 - Math.abs(i - 4) / 5)) / 2, z: d / 2 - 0.22 });
    const an = Math.atan2(H, B), L = Math.hypot(H, B) + 0.3; for (const s of [-1, 1]) { m.bloque(L, 0.2, d + 1, T0[semi % 3], { x: (s * B) / 2, y: H / 2, rz: -s * an, r: 0.05 }).bloque(L * 0.9, 0.42, d + 0.8, '#f4f9fd', { x: s * (B * 0.44 + 0.2), y: H * 0.57 + 0.18, rz: -s * an, r: 0.2 }); for (let i = 0; i < 7; i++) m.pon(new T.ConeGeometry(0.09, 0.6, 5), '#cfeaf6', { x: s * (B * 0.9 - i * 0.02), y: 0.62, z: -d / 2 + (i + 0.5) * (d / 7), rx: Math.PI }); }
    m.bloque(0.5, 0.4, d + 1, '#ffffff', { y: H + 0.1, r: 0.18 }); vecindario(m, { ...o, w, d, h: 2.7 }, d / 2 - 0.22, '#f3e4c4'); v.cil(0.52, 0.52, 0.06, '#ffd489', { y: 3.5, z: d / 2 - 0.18, rx: Math.PI / 2, n: 16 }); m.pon(new T.TorusGeometry(0.54, 0.09, 6, 18), '#f3e4c4', { y: 3.5, z: d / 2 - 0.16 }); for (const s of [-1, 1]) ventana(m, v, s * 1.45, 1.35, d / 2 - 0.2, 0.7, 0.8, '#f3e4c4'); m.bloque(0.7, 2.2, 0.7, '#8f9aa6', { x: 1.1, y: H - 0.4, z: -0.8, r: 0.06 }).bloque(0.9, 0.3, 0.9, '#ffffff', { x: 1.1, y: H + 0.8, z: -0.8, r: 0.12 });
  });
}
/** Las casas, cosidas unas con otras: puntadas de cuerda gruesa de techo a techo, por encima de quien pasa, y el hilo de luz que las aprieta. */
function cosidas(m, v) {
  for (const [x, z, y0, y1, w] of [[-29.15, 93.2, 3.15, 5.6, 1.5], [-22.5, 92.6, 3.1, 5.4, 1.45], [-37.4, 93, 3.3, 5.2, 1.6]]) { const n = 4; for (let i = 0; i < n; i++) { const y = mezcla(y0, y1, i / (n - 1)); m.tubo([[x - w, y - 0.28, z - 0.25], [x - w * 0.6, y - 0.12, z + 0.12], [x + w * 0.6, y + 0.24, z + 0.12], [x + w, y + 0.36, z - 0.25]], 0.13, i % 2 ? '#e8d3a2' : '#d9bf88', { n: 6, tramos: 8 }); } v.tubo(Array.from({ length: 7 }, (_, i) => [x + (i % 2 ? 0.12 : -0.12), mezcla(y0 - 0.5, y1 + 0.5, i / 6), z - 0.05]), 0.07, '#7dffc0', { n: 5, tramos: 12 }); }
}
/** El carrete de la abuela: de aquí sale el hilo de luz que cose el mundo. La aguja, clavada al lado. */
const CARRETE = [-15.6, 100.6];
function carrete(m, v, hal) {
  const [x, z] = CARRETE, y = altura(x, z) + 0.02; m.en({ x, y, z, ry: 0.5 }, () => { for (const h of [0.14, 2.5]) m.cil(1.12, 1.12, 0.24, '#b98f52', { y: h, n: 22 }).cil(0.86, 0.86, 0.08, '#e9c98a', { y: h + (h > 1 ? 0.15 : 0.14), n: 22 }); m.cil(0.4, 0.4, 2.4, '#8a5f3a', { y: 1.3, n: 12 }); });
  // La aguja, clavada en el pasto: gruesa, de acero, con su ojo largo por donde pasa el hilo.
  { const A = [x + 2.7, y - 0.5, z - 0.5], B = [x + 3.4, y + 7.2, z - 0.86], D = [x + 3.58, y + 8.9, z - 0.94], e = (k, s) => { const t = k / 10, f = Math.sin(t * Math.PI) * 0.34 * s; return [mezcla(B[0], D[0], t) + f, mezcla(B[1], D[1], t), mezcla(B[2], D[2], t) + f * 0.35]; }; m.tubo([A, [mezcla(A[0], B[0], 0.5), mezcla(A[1], B[1], 0.5), mezcla(A[2], B[2], 0.5)], B], (t) => 0.05 + 0.22 * Math.min(1, t * 2.6), ['#8fa3a6', '#f1f6f5'], { n: 9, tramos: 14 }); for (const s of [-1, 1]) m.tubo(Array.from({ length: 11 }, (_, k) => e(k, s)), 0.15, '#e3ecea', { n: 7, tramos: 14 }); m.esfera(0.2, '#e3ecea', { x: D[0], y: D[1], z: D[2], n: 9 }).esfera(0.27, '#e3ecea', { x: B[0], y: B[1], z: B[2], n: 9 }); }
  hal.push([x, y + 1.4, z, 4.2]); void v;
}
/** La plaza, de retazos: un piso de cada mundo, y entre uno y otro la costura. */
const PISOS = [[-57, 101, 0], [-48.5, 99.5, 1], [-46, 109, 2], [-38.6, 103.4, 3], [-31, 98.6, 4], [-30.4, 107.4, 5], [-22.4, 101.6, 6]];
const PLAZA_GLSL = `const vec3 PZ[7] = vec3[7](${PISOS.map((q) => `vec3(${q.map((n) => n.toFixed(1)).join(', ')})`).join(', ')}); float pzL = 0.;
vec3 retazos(vec3 P, vec3 c){ vec2 q = P.xz + (vec2(ruido(P.xz*.22), ruido(P.xz*.22 + 7.)) - .5)*2.6; float a = 1e9, b = 1e9; int ia = 0, ib = 0; for (int i = 0; i < 7; i++) { float d = dot(q - PZ[i].xy, q - PZ[i].xy); if (d < a) { b = a; ib = ia; a = d; ia = i; } else if (d < b) { b = d; ib = i; } }
  vec2 n = PZ[ia].xy - PZ[ib].xy; float l = length(n); n /= l; float d = dot(q - .5*(PZ[ia].xy + PZ[ib].xy), n), s = dot(q, vec2(-n.y, n.x)), g = dot(c, vec3(.33)), hi = smoothstep(.115, .05, d), pu = smoothstep(.09, .05, abs(fract(s/.95) - .5)*.95)*smoothstep(.52, .46, d); int t = int(PZ[ia].z + .5);
  vec3 u = t == 0 ? vec3(.60,.62,.66) : t == 1 ? vec3(.90,.62,.40) : t == 2 ? vec3(.30,.50,.42) : t == 3 ? vec3(.93,.80,.56) : t == 4 ? vec3(.42,.36,.40) : t == 5 ? vec3(.50,.68,.76) : vec3(.86,.72,.88); c = mix(c, u*g*1.72, .72); c *= 1. - .35*smoothstep(.8, .1, d); pzL = max(hi, pu); return mix(c, hilado(mix(vec3(.66,1.,.78), vec3(.30,1.,.60), uNoche), s*.12, 0.), pzL*.9); }`;
/** Los colores del techo del kiosco: un gajo de cada mundo. */
const GAJOS = ['#2a8a60', '#f3e2bd', '#3d62b4', '#f3e2bd', '#e2735a', '#f3e2bd', '#7a55b0', '#f3e2bd', '#3fa9a5', '#f3e2bd', '#e9b95a', '#f3e2bd', '#4a4048', '#f3e2bd', '#5d8a3a', '#f3e2bd'];
/** El patio de la escuela: los oseznos con poderes practican aquí. Aquí, las capitas tendidas; los tres portales van en remiendo-a-piezas.js. */
function patioDePoderes(m, v, hal) {
  void v; void hal;
  { const A = [20.2, 84.4], B = [26.4, 81.2], C = ['#c4423a', '#2a8a60', '#3d62b4', '#e9b95a', '#7a55b0'], ya = altura(...A), yb = altura(...B); for (const [[x, z], y] of [[A, ya], [B, yb]]) m.cil(0.09, 0.07, 2.5, '#8a5f3a', { x, y: y + 1.2, z, n: 6 }); m.tubo([[A[0], ya + 2.3, A[1]], [(A[0] + B[0]) / 2, (ya + yb) / 2 + 2, (A[1] + B[1]) / 2], [B[0], yb + 2.3, B[1]]], 0.03, '#f3e2bd', { n: 4, tramos: 10 }); C.forEach((c, i) => { const t = (i + 0.8) / 5.6, x = mezcla(A[0], B[0], t), z = mezcla(A[1], B[1], t), y = mezcla(ya, yb, t) + 2.3 - 1.2 * t * (1 - t); m.placa(new T.Shape([[-0.22, 0], [0.22, 0], [0.46, -1.02], [0.16, -0.92], [-0.14, -1.06], [-0.46, -0.96]].map((q) => new T.Vector2(...q))), 0.05, c, { x, y, z, ry: Math.atan2(-(B[1] - A[1]), B[0] - A[0]) }); }); }
}
