/**
 * Una montaña a lo lejos, con el dibujo de cualquiera de los valles: su silueta, su roca, su camino y su pueblo al pie.
 * `px`: dónde cae su cumbre en el lienzo; `d`: a cuántos metros de la cámara; `k`: escala; `en`: o su sitio en el mundo; `hasta`: qué parte del
 * camino está encendida (0 a 1); `suelo`: cuál de los suelos; `espejo`: al revés; `casas`: cuántas, y entre qué rumbos y distancias.
 */
function montanaLejos({ px, d, k, en, monte = MONTE_HOY, ruta = RUTA_HOY, suelo = 'hoy', hasta = 1, espejo = false, casas: { n: cuantas = 26, u: [u0, u1] = [-100, -38], w: [w0, w1] = [66, 96], tejas = '#cf5436', mide = 1 } = {} }) {
  const vuelta = ([x, y]) => [espejo ? 2353 - x : x, y], G = new T.Group(), p = puntosDe(monte).slice(0, -2).map(vuelta), top = p.reduce((a, b) => (b[1] < a[1] ? b : a)), cen = en ? new T.Vector3(...en) : rayo(px, HORIZONTE, d);
  const esc = (d / F) * k, pie = 872, alto = (pie - top[1]) * esc; // el lienzo, en metros a esa distancia
  const lado = (izq) => tabla([[0, alto], ...p.filter(([x]) => (izq ? x < top[0] : x > top[0])).map(([x, y]) => [Math.abs(x - top[0]) * esc, (pie - y) * esc]).sort((a, b) => a[0] - b[0])]);
  const iz = lado(true), de = lado(false), Q = alto / 57;
  const fr = tabla([[0, 57], [4, 53.4], [9, 46.5], [16, 38.5], [27, 29.2], [40, 20.6], [55, 13], [70, 7.2], [84, 3.2], [96, 0.6], [104, -2], [130, -6]].map(([a, b]) => [a * Q, b * Q]));
  const alza = (x, z) => {
    const r = Math.hypot(x, z), t = r ? ((z * z) / (r * r)) ** 1.25 : 0;
    let h = mezcla(x < 0 ? iz(r) : de(r), fr(r), t);
    const q = x / (9 * Q + (alto - h) * 0.72), roca = paso(11 * Q, 26 * Q, h) * paso(56 * Q, 44 * Q, h);
    h += roca * ((1 - Math.abs(2 * ruido(q * 6.2, h * 0.035) - 1)) - 0.5) * 6 * Q * paso(0.02, 0.4, t);
    return h;
  };
  const W = 2.5 * alto * 1.35, g = new T.PlaneGeometry(W, W * 0.86, 150, 110).rotateX(-Math.PI / 2), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i) + (ruido(i, 3) - 0.5) * 0.7, z = a.getZ(i) + W * 0.2 + (ruido(i, 7) - 0.5) * 0.7;
    a.setXYZ(i, cen.x + x, alza(x, z) - 1.5, cen.z + z);
  }
  g.computeVertexNormals();
  g.setAttribute('zona', new T.BufferAttribute(new Float32Array(a.count * 4), 4));
  g.setAttribute('sendero', new T.BufferAttribute(new Float32Array(a.count), 1));
  G.add(new T.Mesh(g, SUELOS[suelo]({ cen: new T.Vector3(cen.x, alto, cen.z), k: 0.9 }, Q)));
  // El camino: donde el rayo de la portada toca la ladera, igual que en el terreno.
  const luz = new Pieza(), gris = new Pieza(), pts = puntosDe(ruta, 10).map(vuelta).map(([x, y]) => {
    const u = (x - top[0]) * esc, h = (pie - y) * esc;
    let z = W * 0.6;
    while (z > 0 && alza(u, z) < h) z -= 0.4;
    return [cen.x + u, h - 1.5 + 0.5 * Q, cen.z + z + 0.9 * Q];
  }), corte = Math.max(1, Math.round((pts.length - 1) * hasta));
  if (hasta > 0) { luz.tubo(pts.slice(0, corte + 1), 0.8 * Q, '#ffc66a', { n: 5, tramos: 260, tapas: false }); G.add(new T.Mesh(luz.geometria(), brillo({ vertexColors: true, noche: '#ffb648', fuerza: 1.7 }))); }
  if (hasta < 1) { gris.tubo(pts.slice(corte), 0.62 * Q, '#4a5966', { n: 5, tramos: 200, tapas: false }); G.add(new T.Mesh(gris.geometria(), mate())); }
  // Su pueblo, al pie: casitas y ventanas.
  const m = new Pieza(), v = new Pieza(), hal = [], az = semilla(9), casas = ['#fbeedb', '#f2bd4c', '#7fcdb4', '#e98f6f', '#8fc3d8'];
  for (let i = 0; i < cuantas; i++) {
    const u = mezcla(u0, u1, az()) * Q, w = mezcla(w0, w1, az()) * Q, y = Math.max(0.4, alza(u, w) - 1.5), l = (3.4 + az() * 1.6) * Q * mide;
    m.bloque(l, l * 0.8, l * 0.8, casas[i % 5], { x: cen.x + u, y: y + l * 0.35, z: cen.z + w, r: 0.05 });
    m.pon(new T.ConeGeometry(l * 0.82, l * 0.62, 4, 1), tejas, { x: cen.x + u, y: y + l * 1.05, z: cen.z + w, ry: Math.PI / 4 });
    v.bloque(l * 0.26, l * 0.3, 0.2, '#ffdf9e', { x: cen.x + u - l * 0.2, y: y + l * 0.36, z: cen.z + w + l * 0.42 });
    v.bloque(l * 0.26, l * 0.3, 0.2, '#ffdf9e', { x: cen.x + u + l * 0.2, y: y + l * 0.36, z: cen.z + w + l * 0.42 });
    if (i % 3 === 0) hal.push([cen.x + u, y + l * 0.5, cen.z + w + l, 7 * Q]);
  }
  for (let i = 0; i < pts.length * hasta; i += 9) hal.push([...pts[i], 5.5 * Q]);
  if (hasta >= 1) hal.push([cen.x, alto + 2 * Q, cen.z + 3, 12 * Q]);
  if (cuantas) G.add(new T.Mesh(m.geometria(), mate()), new T.Mesh(v.geometria(), brillo({ vertexColors: true })));
  if (hal.length) G.add(halos(hal));
  return G;
}
