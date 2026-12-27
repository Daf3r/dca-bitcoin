// ── La cueva de la ola (boceto 56, C): por dentro, la gruta es la bodega de un barco que quedó atrapado en el hielo. Cuadernas, quilla y tablones; peces, un ancla y un cabo dentro de la pared. Entra en cueva.js. ──
const enPared = (a, z, k = 0.95) => { const i = ((a + 0.12) / (PI + 0.24)) * 24, b = bulto(i, z), h = ALTA(z) * b; return [-cos(a) * ANCHA(z) * b * k, sin(a) * h * (0.86 + 0.14 * sin(a)) * k, z]; };
/** Las cuadernas van parejas: el hielo es desigual, la madera no. */
const enCuaderna = (a, z, k = 0.86) => { const h = ALTA(z) * k; return [-cos(a) * ANCHA(z) * k * (1 - 0.06 * sin(a)), sin(a) * h * (0.9 + 0.1 * sin(a)), z]; };
const FAROLES_C = [[-3.9, 4.3, 9.6], [4.1, 4.5, 6.2]];
function bodega(m) {
  const R = '#8a4b2c', RC = '#a8683c', RO = '#6a3722';
  // La quilla por arriba y las cuadernas.
  m.tubo(Array.from({ length: 9 }, (_, i) => enCuaderna(PI / 2, 1.6 + i * 1.5, 0.88)), 0.26, RO, { n: 6, tramos: 16 });
  for (const z of [2.6, 6.2, 9.8, 13.4]) { m.tubo(Array.from({ length: 19 }, (_, i) => enCuaderna(0.0 + (i / 18) * PI, z)), (t) => 0.19 + 0.09 * abs(t * 2 - 1), z > 8 ? R : RC, { n: 6, tramos: 34 }); for (const a of [0.55, 1.05, PI - 0.55, PI - 1.05]) { const p = enCuaderna(a, z, 0.83); m.esfera(0.07, '#e0a83e', { x: p[0], y: p[1], z: p[2], n: 7 }); } }
  // Los tablones que quedan: entre uno y otro asoma el hielo.
  const az = semilla(83);
  for (const [a, z0, z1, w] of [[0.16, 2, 14, 0.1], [0.42, 2, 9.8, 0.1], [0.68, 6.2, 14, 0.1], [1.12, 2, 6.4, 0.09], [PI - 0.16, 2, 14, 0.1], [PI - 0.44, 6, 14, 0.1], [PI - 0.7, 2, 9.8, 0.1], [PI - 1.14, 6.2, 13.6, 0.09]]) {
    const n = 12, pos = [], col = [], ix = [], c = new T.Color(['#9a5f38', '#b0764a', '#84492c'][floor(az() * 3)]);
    for (let i = 0; i <= n; i++) { const z = mezcla(z0, z1, i / n) + (i === 0 || i === n ? (az() - 0.5) * 0.5 : 0); for (const [d, k] of [[-w, 0.985], [-w, 0.955], [w, 0.955], [w, 0.985]]) { pos.push(...enPared(a + d, z, k)); c.toArray(col, col.length); } if (i < n) for (let q = 0; q < 3; q++) { const u = i * 4 + q; ix.push(u, u + 1, u + 4, u + 1, u + 5, u + 4); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix);
    const h = g.toNonIndexed(), q = h.attributes.position; h.computeVertexNormals(); // que miren hacia adentro
    const no = h.attributes.normal; for (let i = 0; i < q.count; i += 3) if (no.getX(i) * -q.getX(i) + no.getY(i) * (3 - q.getY(i)) < 0) for (const at of [q, no]) { const s = at === no ? -1 : 1; for (let e = 0; e < 3; e++) { const x = at.getComponent(i + 1, e); at.setComponent(i + 1, e, at.getComponent(i + 2, e)); at.setComponent(i + 2, e, x); } if (s < 0) for (let v = 0; v < 3; v++) at.setXYZ(i + v, -at.getX(i + v), -at.getY(i + v), -at.getZ(i + v)); }
    h.deleteAttribute('color'); m.pon(h, `#${c.getHexString()}`);
  }
  // Los peces que se quedaron en el hielo.
  for (const [a, z, s, t] of [[0.3, 4.2, 0.5, ['#e2725b', '#ffd9b0']], [0.55, 4.9, 0.42, ['#e6ad3c', '#fff0c0']], [PI - 0.3, 4.4, 0.48, ['#e6ad3c', '#fff0c0']], [PI - 0.58, 11.6, 0.56, ['#e2725b', '#ffd9b0']], [0.86, 11.4, 0.5, ['#e2725b', '#ffd9b0']], [1.3, 8, 0.46, ['#e6ad3c', '#fff0c0']], [PI - 1.36, 4.4, 0.46, ['#e2725b', '#ffd9b0']]]) {
    const p = enPared(a, z, 0.955); m.en({ x: p[0], y: p[1], z: p[2], ry: a < PI / 2 ? 0.5 : -0.5, rz: (a < PI / 2 ? 1 : -1) * 0.12, s }, () => m.pon(new T.SphereGeometry(1, 12, 9), t, { sx: 1, sy: 0.5, sz: 0.24 }).pon(new T.ConeGeometry(0.42, 0.6, 4), t[0], { x: (a < PI / 2 ? -1 : 1) * 1.1, rz: (a < PI / 2 ? -1 : 1) * PI / 2, sz: 0.3 }).esfera(0.09, '#2a1a1c', { x: (a < PI / 2 ? 1 : -1) * 0.6, y: 0.12, z: 0.2, n: 7 }));
  }
  // El ancla recostada, un tonel y el cabo adujado.
  const X0 = -5.9 * angosta, y0 = suelo(X0, 7.0);
  m.en({ x: X0, y: y0 + 0.1, z: 7.0, ry: 0.5, rz: 0.3, s: 1.05 }, () => { const H = '#4a4f5a'; m.cil(0.11, 0.13, 2.7, H, { y: 1.5, n: 8 }).cil(0.08, 0.08, 1.3, RC, { y: 2.45, rz: PI / 2, n: 7 }).tubo(Array.from({ length: 11 }, (_, i) => { const a = PI + (i / 10) * PI; return [cos(a) * 0.95, 1.08 + sin(a) * 0.95, 0]; }), 0.12, H, { n: 7, tramos: 18 }).pon(new T.TorusGeometry(0.22, 0.055, 6, 14), '#e0a83e', { y: 3.02 }); for (const l of [-1, 1]) m.pon(new T.ConeGeometry(0.24, 0.5, 4), H, { x: l * 0.98, y: 1.25, sz: 0.5 }); });
  const X1 = 6.3 * angosta, y1 = suelo(X1, 9.7);
  m.en({ x: X1, y: y1 - 0.04, z: 13.2 }, () => { m.torno([[0, 0], [0.52, 0], [0.66, 0.6], [0.54, 1.2], [0, 1.2]], RC, { n: 16 }); for (const q of [0.2, 1.0]) m.torno([[0.58, q - 0.06], [0.65, q], [0.58, q + 0.06]], '#e0a83e', { n: 16 }); });
  const X2 = -4.9 * angosta; for (let k = 0; k < 4; k++) m.pon(new T.TorusGeometry(0.52 - (k % 2) * 0.04, 0.09, 6, 20), '#e3c48c', { x: X2, y: suelo(X2, 11.6) + 0.09 + k * 0.16, z: 11.6, rx: PI / 2 });
}
/** Los dos faroles de latón que cuelgan de las cuadernas: alumbran ámbar contra el turquesa. */
function farolesDeBodega() {
  const m = new Modelo();
  for (const [x0, y, z] of FAROLES_C) { const x = x0 * angosta, t = techo(x, z); m.tubo([[x, y + 0.5, z], [x + 0.02, (y + t) / 2 + 0.3, z], [x, t, z]], 0.03, '#c39d62', { n: 5, tramos: 3 }).cil(0.1, 0.26, 0.2, '#d79a34', { x, y: y + 0.36, z, n: 10 }).cil(0.2, 0.2, 0.44, '#fff0c0', { x, y: y + 0.04, z, n: 10 }).cil(0.26, 0.2, 0.12, '#d79a34', { x, y: y - 0.22, z, n: 10 }); for (let i = 0; i < 4; i++) m.cil(0.02, 0.02, 0.46, '#8a5a1c', { x: x + cos(i * 1.57) * 0.22, y: y + 0.04, z: z + sin(i * 1.57) * 0.22, n: 4 }); }
  return new T.Mesh(m.geometria(), new T.ShaderMaterial({ vertexShader: 'attribute vec3 color; varying vec3 vC; void main(){ vC = color; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor = vec4(vC*mix(1., 1.5, step(.8, vC.g)), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
}
const lucesDeFarol = () => FAROLES_C.map(([x, y, z]) => `vec3(${(X + x * angosta).toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)})`);
