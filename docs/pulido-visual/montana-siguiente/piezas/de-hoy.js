/**
 * La montaña que ya se subió, a lo lejos: es la de hoy, con su mismo terreno (`deHoy()`, terreno.js), vista desde el mismo lado, con su camino
 * prendido hasta la cumbre, su observatorio, su bandera, su torre y su cabaña. `px`: dónde cae en el lienzo; `d`: a cuántos metros; `k`: escala.
 */
function deHoyLejos({ px, d, k }) {
  const { camino: C, cerca, alto } = deHoy(), G = new T.Group(), cen = rayo(px, HORIZONTE, d), Q = (((872 - 150) * d) / F) * k / 57;
  const giro = Math.atan2(OJO.x - cen.x, OJO.z - cen.z) - Math.atan2(OJO.x - PICO.x, OJO.z - PICO.z), BAJA = -1.5;
  const enMundo = (o) => { o.scale.setScalar(Q); o.rotation.y = giro; const c = Math.cos(giro), s = Math.sin(giro); o.position.set(cen.x - Q * (PICO.x * c), BAJA, cen.z + Q * (PICO.x * s)); return o; };
  // El terreno, con la repisa del camino cavada en la ladera.
  const suelo = (x, z) => { const h = alto(x, z), c = cerca(x, z); return c && c.y > 3 ? mezcla(c.y - 0.1, h, paso(1.3, 3.4, c.d)) : h; };
  const g = new T.PlaneGeometry(190, 118, 190, 118).rotateX(-Math.PI / 2), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i) + PICO.x + (ruido(i, 3) - 0.5) * 0.5, z = a.getZ(i) + 38 + (ruido(i, 7) - 0.5) * 0.5; a.setXYZ(i, x, suelo(x, z), z); }
  g.computeVertexNormals();
  g.setAttribute('zona', new T.BufferAttribute(new Float32Array(a.count * 4), 4)); g.setAttribute('sendero', new T.BufferAttribute(new Float32Array(a.count), 1));
  G.add(enMundo(new T.Mesh(g, SUELOS.hoy({ cen: new T.Vector3(cen.x, PICO.y * Q, cen.z), k: 0.9 }, Q))));
  // El camino: una cinta delgada sobre su repisa, cada vez más fina, que se pierde detrás de la peña cuando le toca.
  const pos = [], ix = [], col = [], n = C.length, ca = new T.Color('#f0c988'), cb = new T.Color('#fbe6bd');
  C.forEach((q, i) => {
    const w = mezcla(1.25, 0.5, tope(q.p.y / 46)), f = ca.clone().lerp(cb, tope(q.p.y / 50));
    for (const l of [-1, 1]) { pos.push(q.p.x + q.w.x * w * l, q.p.y + q.k * w * l + 0.22, q.p.z + q.w.z * w * l); col.push(f.r, f.g, f.b); }
    if (i < n - 1) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  });
  const cinta = new T.BufferGeometry(); cinta.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); cinta.setIndex(ix); cinta.computeVertexNormals();
  // Lo suyo, para reconocerla: el observatorio en su terraza, la bandera de la meta, la torre, la cabaña y el hilo de agua.
  const m = new Pieza(), v = new Pieza(); // en `v`, lo que se prende de noche: el camino y las ventanas, en una sola llamada
  v.pon(cinta, new Float32Array(col));
  m.cil(3.6, 3.6, 0.8, '#c3cdd2', { x: 21.6, y: 50.2, z: 5.7, n: 18 }).cil(2.2, 2.1, 2, '#f7ead0', { x: 22.4, y: 51.5, z: 5.2, n: 16 }).cil(2.3, 2.3, 0.35, '#e0a92e', { x: 22.4, y: 52.5, z: 5.2, n: 16 }).esfera(2.1, '#1c4a78', { x: 22.4, y: 52.6, z: 5.2, n: 16 }).cil(0.36, 0.42, 2.6, '#c89a3c', { x: 23.9, y: 54.4, z: 6, rz: -0.8, n: 8 });
  m.cil(0.13, 0.13, 8.4, '#7a4a2a', { x: 18.9, y: 54.4, z: 6.5, n: 6 }).bloque(4.6, 2.7, 0.16, '#f5b21c', { x: 21.2, y: 57.3, z: 6.5, r: 0.03 });
  m.cil(2.6, 2.3, 0.5, '#a5b2b8', { x: 5.1, y: 27.5, z: 24, n: 14 }).bloque(2.6, 2.4, 2.6, '#a8683a', { x: 5.1, y: 31, z: 24, r: 0.1 }).pon(new T.ConeGeometry(2.7, 1.9, 8, 1), '#2f8a5c', { x: 5.1, y: 33.2, z: 24 });
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) m.cil(0.18, 0.18, 2.6, '#7a4a2a', { x: 5.1 + x, y: 28.8, z: 24 + z, n: 5 });
  const yc = Math.max(suelo(-7.6, 45.9), suelo(-7.6, 48.5), suelo(-10, 46)) + 0.6;
  m.bloque(5.4, 3, 3.4, '#a8683a', { x: -7.6, y: yc + 0.9, z: 45.9, r: 0.1 }).pon(new T.ConeGeometry(4, 2.2, 4, 1), '#e05a32', { x: -7.6, y: yc + 3.4, z: 45.9, ry: Math.PI / 4, sz: 0.8 });
  for (const [x, y, z, w, h] of [[22.4, 51.5, 7.4, 0.8, 1.1], [4.4, 31.1, 25.4, 0.8, 1], [5.9, 31.1, 25.4, 0.8, 1], [-9, yc + 1.2, 47.7, 1, 1], [-6.2, yc + 1.2, 47.7, 1, 1]]) v.bloque(w, h, 0.2, '#ffdf9e', { x, y, z });
  const agua = [[21.8, 38.2, 15.4], [21.2, 35.8, 18.6], [20.6, 32, 23.5], [21, 28.6, 29.4], [20.4, 25.4, 34.6], [22.2, 22.2, 38.6], [24, 19.8, 43.4], [24.4, 16.8, 47.6], [26, 13.2, 55], [27.4, 8, 62], [30, 3.4, 71], [33.5, 1.2, 80], [37, 0.4, 92]].map(([x, y, z]) => [x, Math.max(y, suelo(x, z)) + 0.3, z]);
  m.tubo(agua.slice(0, 5), 0.6, '#d4f0fa', { n: 6, tramos: 24 }).tubo(agua.slice(4), 0.42, '#a9dcf0', { n: 6, tramos: 40 });
  G.add(enMundo(new T.Mesh(m.geometria(), mate())), enMundo(new T.Mesh(v.geometria(), brillo({ vertexColors: true, noche: '#ffb648', side: T.DoubleSide }))));
  const W = (x, y, z) => { const c = Math.cos(giro), s = Math.sin(giro), X = (x - PICO.x) * Q, Z = z * Q; return [cen.x + X * c + Z * s, y * Q + BAJA, cen.z - X * s + Z * c]; };
  const hal = [[...W(22.4, 53, 8), 11 * Q], [...W(5.1, 31, 26), 8 * Q], [...W(-7.6, 12, 49), 8 * Q]];
  G.add(halos(hal, '#ffb85c', 0.42));
  return G;
}
