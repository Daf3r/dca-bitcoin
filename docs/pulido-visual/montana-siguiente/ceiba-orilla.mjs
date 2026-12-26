// (Boceto 56) La orilla de la ceiba: lo que comparten todas las paradas. El camino es un telar: tablas atravesadas entre dos raíces, con dos hilos (añil y crudo) que pasan por encima y por debajo de ellas; al caminarlo, la brasa las cubre, igual que hoy. Los faroles son los del árbol, de caña y algodón, y los letreros llevan techito de palma. Lo usa ceiba-paradas.mjs.
export const orillaDeLaCeiba = ({ pares }) => ({
  'orilla.js': [pares([
    ["PIEDRA = tonos('#3d5468', '#7d8f9c')", "PIEDRA = tonos('#5e432e', '#927a5e'), MUSGO_ = new T.Color('#86994c')"],
    ['[0.7, 0.1], [0.74, 0.17], [1.02, 0.17]', '[0.7, 0.05], [0.76, 0.17], [1.02, 0.17]'], ['[-1.02, 0.17], [-0.74, 0.17], [-0.7, 0.1], [0, 0.1]', '[-1.02, 0.17], [-0.76, 0.17], [-0.7, 0.05], [0, 0.05]'],
    // Los cantos: dos raíces, con su musgo a trechos.
    ['? 1 : 0].toArray(col, i * 3);\n      c.m.pon(cama, col);', "? 1 : 0].toArray(col, i * 3);\n      for (let i = 0; i < s.count; i++) if (abs(s.getX(i)) > 0.72 * K) { const k = floor(i / CAMA.length) + a + q.azar * 7, l = s.getX(i) > 0 ? 3 : 0; S1.set('#927a5e').lerp(MUSGO_, 0.75 * paso(0.35, 0.9, sin(k * 0.23 + l) * 0.6 + sin(k * 0.61 + l * 2) * 0.4)).multiplyScalar(0.9 + 0.16 * sin(k * 1.9 + l)).toArray(col, i * 3); }\n      c.m.pon(cama, col);\n      { const az = semilla(q.azar + 5); for (let i = a; i < b; i++) tablita(c, pts[i], TABLAS_[(az() * 5) | 0], az); }"],
    ["      const raya = barrido(pts, E([[-0.09, 0.14], [0.09, 0.14]]), a, b, false), ix = raya.index.array, si = [];", "      for (const l of [-1, 1]) {\n      const raya = barrido(pts, E([[l * 0.3 - 0.05, 0.122], [l * 0.3 + 0.05, 0.122]]), a, b, false), ix = raya.index.array, si = [];"],
    ['if ((((q.x0 + (a + i / 6) * PASO) % 1.6) + 1.6) % 1.6 < 0.95) si', 'if ((((Math.round(q.x0 / PASO) + a + i / 6) % 2) + 2) % 2 === (l > 0 ? 1 : 0)) si'],
    ['      raya.setIndex(si);\n      c.m.pon(raya, new Float32Array(raya.attributes.position.count * 3).fill(RAYA));', "      raya.setIndex(si); void RAYA; const q3 = new Float32Array(raya.attributes.position.count * 3); S1.set(l > 0 ? '#2f62b4' : '#f0e2c0'); for (let i = 0; i < q3.length; i += 3) S1.toArray(q3, i);\n      c.m.pon(raya, q3);\n      }"],
    ['const PASO = 0.4,', "const TABLAS_ = ['#b98552', '#a97544', '#c49462', '#9d6b3e', '#b07c4b'];\nconst tablita = (c, { p, t, w }, tono, az) => { const l = (az() - 0.5) * 0.05; c.m.caja(0.35 + az() * 0.03, 0.045, 1.4 * K + az() * 0.05, tono, { x: p.x + t.x * 0.2 + w.x * l, y: p.y + 0.072, z: p.z + t.z * 0.2 + w.z * l, ry: -Math.atan2(t.z, t.x) + (az() - 0.5) * 0.03 }); };\nconst PASO = 0.4,"],
    ['const { abs, cos, hypot, max, min, PI, sin } = Math;', 'const { abs, cos, floor, hypot, max, min, PI, sin } = Math;'],
    // El farol: vara de caña, nudo de raíz al pie, globo de algodón y sombrerito de palma.
    ["F = '#2b3f4c', pts", "F = '#8a6844', pts"], ['m.cil(0.13, 0.1, 0.18, F, { x, y: y + 0.06, z, n: 10 })', "m.cil(0.2, 0.09, 0.3, '#927a5e', { x, y: y + 0.1, z, n: 9 }).cil(0.075, 0.075, 0.06, '#e6cf9c', { x, y: y + 1.95, z, n: 8 })"],
    ['.cil(0.13, 0.19, 0.05, F, { x, y: y + 2.12, z, n: 6 }).cil(0.26, 0.06, 0.2, F, { x, y: y + 2.6, z, n: 6 }).esfera(0.055, \'#ffce5a\', { x, y: y + 2.74, z, n: 8 });', ".cil(0.36, 0.05, 0.26, '#d8b15c', { x, y: y + 2.64, z, n: 9 }).cil(0.39, 0.36, 0.05, '#b98f42', { x, y: y + 2.5, z, n: 9 }).esfera(0.05, '#2f62b4', { x, y: y + 2.79, z, n: 7 });"],
    ["v.cil(0.12, 0.19, 0.38, '#fff3d0', { x, y: y + 2.32, z, n: 6 });", "v.esfera(0.22, '#fff3d0', { x, y: y + 2.3, z, sy: 0.95, n: 9 });"],
  ])],
  'carteles.js': [pares([
    ["k > 0 ? '#2f8a72' : '#246b5a', { y: 3.86, z: k * 0.24 - 0.1, rx: k * 0.62, r: 0.04 });", "k > 0 ? '#d8b15c' : '#b98f42', { y: 3.86, z: k * 0.24 - 0.1, rx: k * 0.62, r: 0.04 });\n  for (let i = 0; i < 15; i++) m.bloque(0.35, 0.05, 0.62 + (i % 3) * 0.07, ['#e3c06e', '#cfa650', '#d9b45f'][i % 3], { x: -2.62 + i * 0.374, y: 3.9 - (i % 3) * 0.02, z: 0.19 + (i % 3) * 0.02, rx: 0.62, ry: (i % 2 ? 1 : -1) * 0.03, r: 0.015 });\n  m.cil(0.09, 0.09, AN + 0.8, '#c9995a', { y: 4.07, z: -0.1, rz: Math.PI / 2, n: 8 });\n  for (const a of [-2.3, -1.15, 0, 1.15, 2.3]) m.cil(0.105, 0.105, 0.1, a % 2.3 ? '#f0e2c0' : '#2f62b4', { x: a, y: 4.07, z: -0.1, rz: Math.PI / 2, n: 8 });"],
    ["'#9aa5a4', { x: a, y: 0.06", "'#927a5e', { x: a, y: 0.06"],
  ])],
});
