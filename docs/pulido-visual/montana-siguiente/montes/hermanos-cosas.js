// ── Las cosas de los tres. Este texto entra en enseres-ano.js. En metros, salvo lo que va en la mano, que va en medidas de oso. ──
const H_AZUL = '#1f4f7a', H_CIELO = '#79c4e8', H_CREMA = '#fff1dc', H_NAR = '#f0812e', H_CAFE = '#8a5230', H_OSC = '#5b3323';
/** El molde de una huella: la palma y tres deditos, en el plano XY. */
const huellita = (m, r, c, o = {}) => m.en(o, () => { m.cil(r * 0.52, r * 0.52, 0.05, c, { y: -r * 0.16, rx: PI / 2, n: 16 }); for (const [x, y, k] of [[-0.46, 0.36, 0.2], [0, 0.56, 0.22], [0.46, 0.36, 0.2]]) m.cil(r * k, r * k, 0.05, c, { x: x * r, y: y * r, rx: PI / 2, n: 12 }); });
const DE_LOS_TRES = {
  /** La manta de los tres: tejida a rayas, con sus flecos. `a` × `f`, lo que mide. */
  mantaTres(a = 9.4, f = 4.2) {
    const m = new Modelo(), T1 = ['#c2453a', '#f3dcb4', '#2f7f8c', '#f0a23a', '#f3dcb4', '#c2453a', '#7a4a6a', '#f3dcb4', '#2f7f8c', '#f0a23a', '#c2453a'], n = T1.length;
    T1.forEach((c, i) => m.pon(lamina3(a / n + 0.004, f, (x, z) => 0.05 + 0.035 * sin(z * 2.1 + i * 0.7) * cos(x * 3 + i)), c, { x: ((i + 0.5) / n - 0.5) * a }));
    for (const l of [-1, 1]) for (let i = 0; i < 34; i++) m.tubo([[l * a * 0.5, 0.06, ((i + 0.5) / 34 - 0.5) * f], [l * (a * 0.5 + 0.24), 0.03, ((i + 0.5) / 34 - 0.5) * f + 0.05 * sin(i * 2.3)]], 0.03, '#f3dcb4', { n: 4, tramos: 1 });
    return arma(m);
  },
  /** La tablita de «¿dónde andamos?»: el valle pintado y una ficha con su huella para cada uno. `f`: dónde cuelga cada ficha, [x, y] de -1 a 1. */
  tablita(f = [[-0.5, -0.4], [0, 0], [0.5, 0.3]], monte = '#c98f6c') {
    const m = new Modelo(), W = 4.4, H = 2.9, Y = 3.1;
    for (const l of [-1, 1]) m.cil(0.13, 0.16, 4.7, H_CAFE, { x: l * (W / 2 + 0.05), y: 2.35, z: -0.06, n: 9 });
    m.bloque(W + 0.3, H + 0.3, 0.16, '#a8673c', { y: Y, z: -0.05, r: 0.06 }).caja(W, H, 0.06, '#fff4de', { y: Y, z: 0.05 });
    for (const l of [-1, 1]) m.en({ y: Y + H / 2 + 0.34, z: 0.02, rx: l * 0.5 }, () => m.bloque(W + 1, 0.12, 0.86, '#c4522f', { z: l * 0.36, r: 0.05 }));
    m.sin(() => {
      const placa = (pts, c, z) => { const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x * W / 2, Y + y * H / 2))); m.pon(new T.ShapeGeometry(s), c, { z }); };
      placa([[-0.98, -0.97], [0.98, -0.97], [0.98, -0.3], [0.5, -0.2], [0, -0.34], [-0.5, -0.24], [-0.98, -0.34]], '#9ccc74', 0.085);
      placa([[-0.98, -0.3], [-0.5, -0.22], [-0.24, -0.28], [-0.3, -0.02], [-0.98, -0.02]], '#5fb7c9', 0.087);
      placa([[-0.3, -0.3], [0.12, 0.62], [0.34, 0.7], [0.5, 0.58], [0.95, -0.24], [0.4, -0.36]], monte, 0.09);
      placa([[0.12, 0.62], [0.34, 0.7], [0.5, 0.58], [0.43, 0.42], [0.3, 0.5], [0.2, 0.4]], '#fff4de', 0.094);
      for (const [x, y, c] of [[-0.78, -0.58, '#d9573a'], [-0.6, -0.66, '#e2a23a'], [-0.42, -0.58, '#d9573a']]) { placa([[x - 0.07, y - 0.1], [x + 0.07, y - 0.1], [x + 0.07, y + 0.04], [x - 0.07, y + 0.04]], '#fffaf0', 0.095); placa([[x - 0.1, y + 0.03], [x + 0.1, y + 0.03], [x, y + 0.18]], c, 0.098); }
      m.tubo([[-0.3, -0.7], [0, -0.62], [0.12, -0.36], [0.44, -0.18], [0.12, 0.06], [0.34, 0.26], [0.32, 0.5]].map(([x, y]) => [x * W / 2, Y + y * H / 2, 0.1]), 0.035, H_NAR, { n: 5, tramos: 40 });
    });
    f.forEach(([x, y], i) => m.en({ x: x * W / 2, y: Y + y * H / 2, z: 0.17 }, () => {
      m.cil(0.4, 0.4, 0.1, [H_AZUL, H_CIELO, H_CREMA][i], { rx: PI / 2, n: 24 }).pon(new T.TorusGeometry(0.4, 0.045, 8, 26), [H_NAR, '#ffffff', H_CAFE][i], { z: 0.03 });
      huellita(m, 0.34, [H_NAR, '#ffffff', H_CAFE][i], { z: 0.06 });
      m.cil(0.05, 0.05, 0.12, '#5b3323', { y: 0.5, rx: PI / 2, n: 8 });
    }));
    return arma(m);
  },
  /** Las tres tazas y la jarra de peltre, de cuando los tres salieron. */
  tazasTres() {
    const m = new Modelo(), taza = (x, z, c, s) => m.en({ x, z, s }, () => m.torno([[0, 0.02], [0.27, 0.02], [0.32, 0.56], [0.27, 0.56], [0.25, 0.1], [0, 0.1]], c, { n: 20 }).torno([[0, 0.42], [0.28, 0.42]], '#5b3323', { n: 18 }).tubo([[0.3, 0.47, 0], [0.5, 0.4, 0], [0.49, 0.2, 0], [0.28, 0.15, 0]], 0.045, c, { n: 7, tramos: 10 }));
    taza(-0.95, 0.2, H_AZUL, 1.15); taza(0.1, 0.42, H_CIELO, 1); taza(0.95, 0.15, '#f0c25a', 0.84);
    m.en({ x: 0, z: -0.65 }, () => m.torno([[0, 0], [0.5, 0], [0.56, 0.12], [0.44, 0.7], [0.3, 1], [0.34, 1.12], [0.26, 1.12], [0, 1.02]], '#2f7f8c', { n: 24 }).tubo([[0.42, 0.42, 0], [0.7, 0.66, 0], [0.82, 1, 0]], (t) => 0.12 - 0.05 * t, '#2f7f8c', { n: 8, tramos: 8 }).tubo([[-0.34, 0.94, 0], [-0.78, 0.8, 0], [-0.74, 0.3, 0], [-0.5, 0.2, 0]], 0.055, '#e9eef0', { n: 7, tramos: 12 }).esfera(0.09, '#e9eef0', { y: 1.2, n: 10 }));
    return arma(m);
  },
  /** El canasto grande del café, con la cereza hasta el borde. `r`: el radio. */
  canastoDeCereza(r = 1.2) {
    const m = new Modelo(), az = semilla(17);
    m.torno([[0, 0.02], [r * 0.72, 0.02], [r * 0.9, r * 0.42], [r, r * 0.8], [r * 0.93, r * 0.8], [r * 0.82, r * 0.4], [0, r * 0.3]], '#c08a48', { n: 26 });
    for (let i = 0; i < 5; i++) m.pon(new T.TorusGeometry(r * mezcla(0.75, 0.99, i / 4), 0.045 * r, 6, 26), i % 2 ? '#a8733a' : '#d3a05c', { y: r * mezcla(0.08, 0.72, i / 4), rx: PI / 2 });
    m.pon(new T.TorusGeometry(r * 0.985, 0.075 * r, 8, 28), '#8a5a2c', { y: r * 0.81, rx: PI / 2 });
    m.esfera(r * 0.92, '#b3261f', { y: r * 0.62, sy: 0.16, n: 20 });
    for (let i = 0; i < 90; i++) { const a = az() * 6.283, q = Math.sqrt(az()) * r * 0.84; m.esfera(0.085 * r, ['#c8322a', '#d9452f', '#a3201c', '#e2762f'][(az() * 4) | 0], { x: cos(a) * q, y: r * (0.77 - 0.09 * (q / r) ** 2), z: sin(a) * q, sy: 0.85, n: 7, m: 5 }); }
    return arma(m);
  },
  /** La salpicadura de quien se tira al agua: la corona, las gotas que suben y caen y el aro que se abre. `k`, de 0 a 1; `r`, el ancho. */
  salpica(k = 0.4, r = 1.7) {
    const m = new Modelo(), az = semilla(23), sube = sin(PI * k), B = '#ffffff', C = '#bdf0f2', N = 26;
    // La corona: una lámina delgada con picos, más baja delante para no tapar la cara.
    m.pon(tira(N * 3, (u, v) => { const a = u * 2 * PI, pico = 0.62 + 0.38 * Math.abs(sin(u * N * 1.5)), h = r * 1.5 * sube * pico * (0.62 - 0.36 * cos(a)) * v, q = r * (0.8 + 0.4 * k + 0.26 * v * v); return [sin(a) * q, h - 0.05, cos(a) * q]; }), '#effdff');
    for (let i = 0; i < 34; i++) { const a = az() * 2 * PI, v = 0.5 + az(), q = r * (0.6 + v * k * 1.4), y = r * (3.4 * v * k - 3.3 * k * k) + 0.1; if (y > 0) m.esfera((0.045 + az() * 0.07) * r * 0.62, i % 3 ? B : C, { x: cos(a) * q, y, z: sin(a) * q, n: 7, m: 5 }); }
    for (const [d, g] of [[0.85, 0.05], [1.35, 0.035]]) m.pon(new T.TorusGeometry(r * (d + k * 0.7), g * (1.4 - k), 5, 44), B, { y: 0.02, rx: PI / 2 });
    return arma(new Modelo(), m);
  },
  /** Medio barril que flota, con sus zunchos. */
  barrica(r = 1.5) {
    const m = new Modelo(), n = 18;
    for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; m.en({ ry: a }, () => m.en({ z: r * 0.93, y: r * 0.34, rx: 0.12 }, () => m.bloque((2 * PI * r * 0.93) / n - 0.02, r * 0.92, 0.12 * r, i % 2 ? '#b97d43' : '#a86c36', { r: 0.03 }))); }
    for (const y of [0.14, 0.6]) m.pon(new T.TorusGeometry(r * mezcla(0.925, 1.03, y), 0.04 * r, 7, 36), '#5a5f68', { y: y * r, rx: PI / 2 });
    m.cil(r * 0.86, r * 0.86, 0.1, '#8a5a2c', { y: r * 0.34, n: 24 });
    return arma(m);
  },
  /** Una mesa de dos tablas con el almuerzo: pupusas, curtido, fruta y la jarra de fresco. `w`: el largo. */
  mesaDePupusas(w = 4.6) {
    const m = new Modelo(), Y = 1.18;
    for (const x of [-w / 2 + 0.4, w / 2 - 0.4]) for (const z of [-0.5, 0.5]) m.cil(0.08, 0.1, Y, '#7a4a2b', { x, y: Y / 2, z, n: 8 });
    m.bloque(w, 0.12, 1.5, '#b97d43', { y: Y, r: 0.05 }).caja(w * 0.98, 0.03, 0.78, '#fff4de', { y: Y + 0.07 });
    for (let i = 0; i < 9; i++) m.caja(w * 0.98 / 18, 0.032, 0.78, '#d9573a', { x: ((i + 0.25) / 9 - 0.5) * w * 0.98, y: Y + 0.071 });
    const plato = (x, z, k) => m.en({ x, y: Y + 0.09, z }, () => { m.torno([[0, 0], [0.3, 0], [0.4, 0.06], [0.37, 0.07], [0.28, 0.03], [0, 0.03]], '#ffffff', { n: 22 }); for (let i = 0; i < k; i++) m.cil(0.25, 0.26, 0.055, i % 2 ? '#e8b45c' : '#dca24a', { x: 0.03 * (i % 2), y: 0.06 + i * 0.056, z: 0.02 * i, n: 18 }).esfera(0.05, '#a86a2a', { x: 0.1, y: 0.09 + i * 0.056, z: 0.08, sy: 0.2, n: 7 }); });
    plato(-w * 0.32, 0.22, 2); plato(0, 0.26, 3); plato(w * 0.32, 0.22, 1);
    m.en({ x: -w * 0.13, y: Y + 0.09, z: -0.32 }, () => m.torno([[0, 0], [0.2, 0], [0.26, 0.42], [0.21, 0.42], [0.18, 0.06], [0, 0.06]], '#cfe8ea', { n: 18 }).cil(0.2, 0.18, 0.3, '#c2352f', { y: 0.2, n: 18 }));
    m.en({ x: w * 0.16, y: Y + 0.09, z: -0.3 }, () => { m.torno([[0, 0], [0.22, 0], [0.42, 0.18], [0.38, 0.2], [0.2, 0.05], [0, 0.05]], '#a8673c', { n: 20 }); for (const [x, y, z, c, r] of [[-0.14, 0.2, 0, '#f0a23a', 0.15], [0.13, 0.2, 0.07, '#d9452f', 0.14], [0.02, 0.21, -0.14, '#8fbf4a', 0.14], [0.02, 0.35, 0.02, '#f3c94a', 0.13]]) m.esfera(r, c, { x, y, z, n: 12 }); });
    return arma(m);
  },
  /** Una banca de tabla, para quien no alcanza. */
  bancaDeTabla(w = 3.4, y = 0.62) { const m = new Modelo(); m.bloque(w, 0.13, 0.6, '#b97d43', { y, r: 0.05 }); for (const x of [-w / 2 + 0.35, w / 2 - 0.35]) m.bloque(0.14, y, 0.5, '#8a5230', { x, y: y / 2, r: 0.04 }); return arma(m); },
  /** La boca del tubo de lava: el atajo del volcán. Un arco de basalto entre columnas de seis lados, monte encima, lo oscuro adentro y el labio liso, de tanto deslizarse. `k`: 1 para los de arriba; 0.54 para los de la plaza. */
  bocaDeLava(k = 1, izq = 7, hondo = 1.4) {
    const m = new Modelo(), az = semilla(41), W = 3, H = 6.5, tono = () => ['#5d5359', '#6b6067', '#4f464d', '#756a70'][(az() * 4) | 0], col = (x, z, h, r = 0.62) => m.en({ x, z, ry: az() * 0.5 }, () => m.cil(r, r * 1.04, h + hondo, tono(), { y: (h - hondo) / 2, n: 6 }).cil(r * 0.92, r, 0.16, '#8d8087', { y: h + 0.07, n: 6 }));
    const arcada = (w, h) => { const s = new T.Shape(); s.moveTo(-w, -0.4); s.lineTo(w, -0.4); s.lineTo(w, h - w); s.absarc(0, h - w, w, 0, PI, false); return new T.ShapeGeometry(s, 14); }, hueco = (w, h, z, c) => m.pon(arcada(w, h), c, { z });
    m.en({ s: k }, () => {
      for (const l of [-1, 1]) for (const [x, z, h, r] of [[3.35, 0.1, 5.2, 0.72], [4.4, -0.5, 4.1, 0.7], [3.9, 0.95, 2.7, 0.6], [5.2, 0.3, 2.3, 0.62], [4.6, 1.5, 1.3, 0.52], [3.7, -1.3, 6.3, 0.8], [5, -1.7, 4.6, 0.8]].slice(0, l < 0 ? izq : 7)) col(l * (x + 0.3 + az() * 0.2), z, h * (0.86 + az() * 0.24) * (l > 0 ? 0.9 : 1.04), r);
      if (izq < 7) for (const [x, y, z, r] of [[-3.5, 0.5, 1, 1.05], [-4.4, 1, 0.2, 1.2], [-3.9, 2.1, -0.2, 1.1], [-3.2, 0.3, 1.9, 0.7]]) m.pon(new T.IcosahedronGeometry(r, 0), tono(), { x, y, z, rx: az() * 3, ry: az() * 3 }); // donde la ladera se la come, piedra suelta
      // El arco: dovelas toscas de la misma piedra.
      for (let i = 0; i <= 10; i++) { const a = (i / 10) * PI, c = cos(a), s = sin(a); m.en({ x: c * (W + 0.42), y: 3.3 + s * (H - 2.9), z: 0.1, rz: a - PI / 2 }, () => m.pon(new T.CylinderGeometry(0.72, 0.8, 1.5, 6, 1), i === 5 ? '#8d8087' : tono(), { rx: PI / 2, ry: az() })); }
      for (let i = 0; i < 9; i++) { const a = mezcla(0.1, 0.9, i / 8) * PI; m.pon(new T.IcosahedronGeometry(1.5, 0), tono(), { x: cos(a) * 3.8, y: 3.3 + sin(a) * 4.2, z: -1.6, rx: az() * 3, ry: az() * 3, sz: 1.1 }); }
      for (let i = 0; i < 12; i++) { const a = mezcla(0.16, 0.86, i / 11) * PI; m.pon(new T.IcosahedronGeometry(mezcla(0.6, 1.15, az()), 1), ['#3f8a4a', '#55a052', '#2f7a46', '#7db84f'][i % 4], { x: cos(a) * 3.9 + az() - 0.5, y: 3.8 + sin(a) * 4.6, z: -0.9 - az() * 1.2, sy: 0.62 }); }
      // Lo oscuro: al fondo, negro; delante, velos que van oscureciendo a quien entra, para que nadie se corte de golpe contra una pared.
      hueco(W + 0.2, H + 0.1, -1.05, '#120c11');
      m.torno([[0, 0], [2.3, -0.02], [2.8, -0.2], [3, -0.5]], '#7b6f76', { y: 0.16, z: 0.7, sz: 0.62, n: 22 }).torno([[0, 0.03], [1.5, 0.02], [1.7, -0.02]], '#94878e', { y: 0.16, z: 0.75, sz: 0.66, n: 20 });
      for (const [x, z, c] of [[-3.1, 2, '#e86aa6'], [3.3, 2.1, '#f0a23a'], [-4.3, 2.3, '#4f9a48'], [2.6, 2.5, '#4f9a48']].filter((q) => izq === 7 || q[0] < -4)) for (let i = 0; i < 5; i++) m.esfera(0.2, i % 3 ? c : '#fff1dc', { x: x + az() * 0.9 - 0.45, y: 0.26 + az() * 0.3, z: z + az() * 0.5, n: 7 });
    });
    const G = arma(m), velo = new T.MeshBasicMaterial({ color: '#120c11', transparent: true, opacity: 0.42, depthWrite: false, fog: false });
    for (const z of [0.55, 0.25, -0.05, -0.35, -0.65]) { const q = new T.Mesh(arcada(W + 0.1, H), velo); q.scale.setScalar(k); q.position.z = z * k; q.renderOrder = 3; G.add(q); }
    return G;
  },
  // ── En la mano, en medidas de oso ──
  /** Un pan dulce, con su cuadrícula de azúcar. */
  panDulce(k = 1) {
    const m = new Modelo();
    m.en({ s: k }, () => { m.esfera(8.6, '#d9964a', { sy: 0.56, n: 22 }).esfera(8.1, '#fbe3b0', { y: 1.1, sy: 0.5, n: 22 }); m.sin(() => { for (const q of [-4, 0, 4]) for (const g of [0.6, -0.6]) m.en({ ry: g }, () => m.tubo([[q, 2.6, -6.4], [q, 5.3 - Math.abs(q) * 0.12, 0], [q, 2.6, 6.4]], 0.45, '#d9964a', { n: 5, tramos: 10 })); }); });
    return arma(m);
  },
  /** La escoba al hombro, como la lanza de quien hace la ronda: el palo sube por la mano y las ramas van arriba. */
  escobaDeRonda() {
    const m = new Modelo(), az = semilla(5);
    m.cil(1.5, 1.7, 118, '#b97d43', { y: 26, n: 9 }).torno([[0, 82], [3.2, 82.4], [6, 86], [8.6, 98], [9.2, 104], [6, 105], [0, 104]], '#d9b25a', { sz: 0.62, n: 18 });
    for (const y of [86, 90]) m.pon(new T.TorusGeometry(6.4, 1, 6, 20), '#c2352f', { y, rx: PI / 2, sy: 0.62 });
    for (let i = 0; i < 16; i++) m.tubo([[(i / 15 - 0.5) * 16, 100, 0], [(i / 15 - 0.5) * 19 + az() * 2, 107 + az() * 4, az() * 3 - 1.5]], 0.7, '#e2c06a', { n: 5, tramos: 1 });
    return arma(m);
  },
  /** Una corona de papel, de las que se hacen en la escuela: picos recortados y círculos pintados. Va en la cabeza, en medidas de oso. */
  coronaDePapel() {
    const m = new Modelo(), N = 48, R = 21, alto = (i) => 7 + 8.5 * (1 - Math.abs((((i / N) * 8) % 1) - 0.5) * 2);
    m.pon(tira(N, (u, v) => { const a = u * 2 * PI, h = mezcla(0, alto(u * N), v), r = R + h * 0.12; return [sin(a) * r, h, cos(a) * r * 0.95]; }), '#ffc53a');
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 2 * PI; m.en({ ry: a }, () => m.cil(2.1, 2.1, 0.7, ['#e0493c', '#3f7fd0', '#3fae6a', '#fff4de'][i % 4], { y: 6, z: R * 0.98 + 1.4, rx: PI / 2 - 0.12, n: 14 })); }
    return arma(m);
  },
  /** El libro grande, abierto en las piernas de quien lee: se ven sus dibujos. */
  libroGrande(k = 1) {
    const m = new Modelo();
    m.en({ s: k }, () => {
      for (const l of [-1, 1]) m.en({ rz: 0.16 * l }, () => {
        m.bloque(24, 1.4, 31, '#8f2f3a', { x: 12.4 * l, y: 0, r: 0.6 }).bloque(22.4, 3, 28.6, '#fff8e8', { x: 11.8 * l, y: 2, r: 0.8 });
        m.sin(() => { for (let i = 0; i < 6; i++) if (l > 0 || i > 3) m.caja(16 - (i % 3) * 2.4, 0.2, 1.1, '#9a8a78', { x: 11.6 * l, y: 3.6, z: -9.6 + i * 4 }); if (l < 0) { m.caja(17, 0.2, 12, '#a9dcea', { x: -11.6, y: 3.6, z: -5.6 }); m.en({ x: -11.6, y: 3.75, z: -1.2, rx: -PI / 2 }, () => { const s = new T.Shape([[-7.5, 0], [-1, 8.4], [1.4, 6.4], [7.5, 0]].map((q) => new T.Vector2(...q))); m.pon(new T.ShapeGeometry(s), '#8f9a6a', {}); }); m.cil(1.5, 1.5, 0.3, '#ffc53a', { x: -5.6, y: 3.7, z: -9, n: 14 }); } });
      });
      m.bloque(2.2, 2.2, 31.4, '#6b2029', { y: -0.4, r: 0.8 });
    });
    return arma(m);
  },
};
/** Una tira cerrada que se ve por los dos lados. */
function tira(N, f) { const g = new T.PlaneGeometry(1, 1, N, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i) + 0.5, p.getY(i) + 0.5)); const a = g.index.array, b = Array.from(a); for (let i = 0; i < b.length; i += 3) [b[i], b[i + 1]] = [b[i + 1], b[i]]; g.setIndex([...a, ...b]); g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i < p.count; i++) n.setXYZ(i, p.getX(i) / 21, 0.1, p.getZ(i) / 21); return g; }
/** Una lámina echada, con su ondulación. */
function lamina3(a, f, alto) { const g = new T.PlaneGeometry(a, f, 3, 14).rotateX(-PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, alto(p.getX(i), p.getZ(i))); g.computeVertexNormals(); return g; }
/** En estas piezas nada va «sin contorno»: es la misma llamada, para usar los dibujos planos igual. */
Modelo.prototype.sin ??= function (f) { f(this); return this; };
