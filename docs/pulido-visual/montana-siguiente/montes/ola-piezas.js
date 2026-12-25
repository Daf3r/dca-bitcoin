// Las piezas de la ola congelada: el labio y el tubo de hielo, los carámbanos, el barco atrapado en la cresta y los témpanos del pie.
const tallaDe = (z) => (z > -2 ? 1 - tope((z + 2) / 37) ** 1.3 : z < -14 ? 1 - tope((-14 - z) / 34) ** 1.6 : 1);
/** Cuánto labio queda en cada corte: entero al fondo, y se recoge hacia adelante hasta quedar en el filo. */
const labioDe = (z) => (z > -4 ? 1 - paso(-4, 17, z) : z < -17 ? 1 - paso(-17, -31, z) : 1);
const curvaDe = (l) => new T.CatmullRomCurve3(l.map(([x, y]) => new T.Vector3(x, y, 0)), false, 'centripetal');
const FUERA = curvaDe([[34, 57.8], [38, 59.4], [43.6, 59.7], [50.4, 57.8], [57.6, 53.4], [63.6, 46.4], [67, 37.4]]), DENTRO = curvaDe([[39.6, 40.6], [43.4, 46], [49.4, 49], [55.4, 48.2], [60.8, 44.4], [65, 38.6], [67, 37.4]]), PARED = curvaDe([[39.6, 40.6], [37.8, 33], [38.2, 25.4], [41.6, 19.2], [48, 15.2], [57, 12.8], [68, 10.4]]);
const enCorte = ([x, y], z) => { const k = tallaDe(z); return [6 + (x - 6) * k, 12 + (y - 12) * k, z]; };
const HIELO_OLA = { cabezaV: 'attribute float hueso; varying float vFr; varying vec3 vNo;', vertice: 'vFr = hueso; vNo = normalize(mat3(modelMatrix)*objectNormal);', cabeza: `varying float vFr; varying vec3 vNo; ${RUIDO}\n/*FRANJAS*/`, color: `
  diffuseColor.rgb = franjas(vMundo, vFr, normalize(vNo).y);`, brillo: `
  { float d = clamp((vMundo.x - 34.)/30., 0., 1.); outgoingLight += vec3(.05,.42,.52)*uNoche*(.22 + .5*vuelta(vFr))*step(normalize(vNo).y, .55) + vec3(.10,.20,.22)*(1. - uNoche)*vuelta(vFr)*(1. - d*.4); }` };
function laOla() {
  const Z = [], pos = [], fr = [], ix = [], NL = 22, NP = 26, F0 = [32.2, 56.9];
  for (let z = 33.6; z > -46; z -= z > 16 || z < -30 ? 1.5 : 1) Z.push(z);
  // Un corte: el borde de afuera, la punta redonda, el techo del tubo y la pared hasta el pie.
  const corte = (z) => {
    const e = Math.max(0.02, labioDe(z)), L = [[...F0]], v = new T.Vector3();
    for (let i = 0; i <= NL; i++) { FUERA.getPoint((i / NL) * e, v); L.push([v.x, v.y]); }
    const a = L.at(-1), b = DENTRO.getPoint(e), gx = b.x - a[0], gy = b.y - a[1], g = Math.hypot(gx, gy);
    for (const t of [0.12, 0.32, 0.55, 0.8]) L.push([a[0] + gx * t + (-gy) * Math.sin(Math.PI * t) * 0.3 * (g > 1 ? 1 : 0), a[1] + gy * t + gx * Math.sin(Math.PI * t) * 0.3 * (g > 1 ? 1 : 0)]);
    for (let i = NL; i >= 0; i--) { DENTRO.getPoint((i / NL) * e, v); L.push([v.x, v.y]); }
    for (let i = 1; i <= NP; i++) { PARED.getPoint(i / NP, v); L.push([v.x, v.y]); }
    return L;
  };
  Z.forEach((z, j) => { const k = tallaDe(z), L = corte(z); L.forEach((q, i) => { const n = (ruido(i * 0.5, z * 0.22) - 0.5) * 0.9 * k, p = enCorte([q[0] + n * 0.4, q[1] + n * (i > 1 ? 0.6 : 0)], z); pos.push(...p); fr.push((1 - k) * 25 + (z < -2 ? (-2 - z) * 0.34 : 0) + i * 0.028); }); if (j) { const M = L.length, a = (j - 1) * M, b = j * M; for (let i = 0; i < M - 1; i++) ix.push(a + i, b + i, a + i + 1, a + i + 1, b + i, b + i + 1); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('hueso', new T.Float32BufferAttribute(fr, 1)); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(pos.length).fill(1), 3)); g.setIndex(ix); g.computeVertexNormals();
  const o = new T.Mesh(g, mate({ side: T.DoubleSide }, HIELO_OLA)); o.castShadow = o.receiveShadow = true; return o;
}
/** Los carámbanos del labio: gruesos y finos, de largos distintos, colgados del filo, y la nieve que se quedó encima. */
function adornos(m) {
  const az = semilla(71), v = new T.Vector3();
  for (let z = 13; z > -20; z -= 0.42 + az() * 0.5) { const e = labioDe(z), k = tallaDe(z); if (e < 0.12) continue; DENTRO.getPoint(Math.max(0, e - 0.02 - az() * 0.05), v); const [x, y] = enCorte([v.x, v.y], z), L = (0.9 + az() ** 2.4 * 5.4) * k * (0.4 + e * 0.6), r = 0.16 + L * 0.075; m.cil(0.02, r, L, ['#e9fbff', '#8fcbe8'], { x: x + (az() - 0.5) * 0.4, y: y - L / 2 + 0.3, z, n: 7, rz: (az() - 0.5) * 0.05 }); }
  // La espuma del filo, hecha nieve: bolas chatas, apretadas y desiguales.
  for (let z = 15; z > -20; z -= 0.62) { const e = labioDe(z), k = tallaDe(z); FUERA.getPoint(Math.max(0, e - 0.015), v); const [x, y] = enCorte([v.x, v.y], z), s = (0.62 + az() * 0.62) * mezcla(0.6, 1, k); m.esfera(1, ['#dcecf5', '#ffffff'], { x: x - 0.1, y: y + 0.1, z, sx: s * 1.05, sy: s * 0.82, sz: s, ry: az() * 3, n: 9 }); if (az() < 0.55) { FUERA.getPoint(Math.max(0, e - 0.07 - az() * 0.05), v); const [a, b] = enCorte([v.x, v.y], z); m.esfera(1, ['#dcecf5', '#ffffff'], { x: a, y: b - 0.05, z: z + 0.3, sx: s * 1.4, sy: s * 0.5, sz: s, n: 9 }); } }
}
/** El barco: se lo llevó la ola y ahí se quedó, clavado en la cresta. Es el refugio de la cumbre. */
function barco(m, v, ha) {
  const L = 13.4, B = 2.35, W = ['#8a5232', '#9c6240', '#7a4529'], N = 26, K = 12;
  const alto = (u) => 0.55 + 1.5 * Math.max(0, u * 2 - 1.15) ** 1.6 * 2 + 1.1 * Math.max(0, 0.42 - u) ** 1.4 * 3, media = (u) => B * Math.min(1, 1 - Math.max(0, (u - 0.42) / 0.58) ** 2.5) * (0.8 + 0.2 * paso(0, 0.3, u)), hondo = (u) => 2.7 * (1 - 0.75 * Math.max(0, (u - 0.6) / 0.4) ** 2);
  m.en({ x: 41.6, y: 59.7, z: -9.4, ry: -0.2, rz: 0.075, rx: 0.05 }, () => {
    m.pon(...manta(K * 2 + 1, N, (i, j) => { const u = i / N, a = ((j - K) / K) * Math.PI * 0.5, s = Math.sin(a), c = Math.cos(a), y = alto(u) - hondo(u) * c ** 0.75, z = media(u) * Math.sign(s) * Math.abs(s) ** 0.7, f = Math.abs(s); return [(u - 0.5) * L, y, z, f > 0.965 ? '#f3dfb6' : f > 0.86 ? '#2f8a80' : W[(Math.floor(f * 9) + (i % 7 === 0 ? 1 : 0)) % 3]]; }));
    // La popa, la cubierta y la borda.
    m.pon(...manta(2, 14, (i, j) => { const a = (i / 14 - 0.5) * Math.PI, y = alto(0) - (j ? hondo(0) * Math.cos(a) ** 0.75 : 0); return [-0.5 * L, y, media(0) * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.7, j ? '#7a4529' : '#a56b41']; }));
    m.pon(...manta(2, N, (i, j) => { const u = i / N; return [(u - 0.5) * L, alto(u) - 0.42, media(u) * (j * 2 - 1) * 0.97, i % 3 ? '#d8a868' : '#c8965a']; }));
    for (const l of [-1, 1]) m.tubo(Array.from({ length: 14 }, (_, i) => { const u = i / 13; return [(u - 0.5) * L, alto(u) + 0.04, media(u) * l]; }), 0.13, '#f3dfb6', { n: 6, tramos: 30 });
    // La caseta de popa, con sus ventanas prendidas.
    m.bloque(3.1, 1.75, 3, '#f0dcb4', { x: -4.4, y: 1.55, r: 0.12 }).bloque(3.7, 0.28, 3.7, '#2f8a80', { x: -4.4, y: 2.55, r: 0.1 }).bloque(3.3, 0.24, 3.3, ['#dcecf5', '#ffffff'], { x: -4.5, y: 2.76, r: 0.12 }).bloque(0.1, 1.2, 0.8, '#7a4529', { x: -2.82, y: 1.3, z: 0.6, r: 0.04 });
    for (const x of [-5.2, -3.7]) for (const l of [-1, 1]) { m.bloque(0.78, 0.78, 0.1, '#7a4529', { x, y: 1.7, z: 1.5 * l, r: 0.05 }); v.bloque(0.56, 0.56, 0.12, '#ffdf9e', { x, y: 1.7, z: 1.52 * l }); }
    // Dos palos con sus velas recogidas y nevadas.
    for (const [x, h, b] of [[-0.9, 8.6, 5.4], [3.1, 7.2, 4.4]]) {
      m.cil(0.2, 0.13, h, ['#6e4026', '#8f5a36'], { x, y: h / 2, n: 8 }).esfera(0.24, '#ffce5a', { x, y: h + 0.1, n: 9 });
      for (const [y, w] of [[h * 0.78, b * 0.78], [h * 0.5, b]]) { m.cil(0.1, 0.1, w, '#6e4026', { x, y, rx: Math.PI / 2, n: 6 }); m.tubo(Array.from({ length: 9 }, (_, i) => [x + 0.16, y - 0.2 - 0.1 * Math.abs(Math.sin(i * 1.57)), (i / 8 - 0.5) * w * 0.94]), (t) => 0.23 + 0.05 * Math.sin(t * 25), ['#cfc0a0', '#fbf0d6'], { n: 8, tramos: 26 }); m.tubo([[x, y + 0.16, -w * 0.42], [x, y + 0.2, 0], [x, y + 0.16, w * 0.42]], 0.15, '#f7fbff', { n: 6, tramos: 8 }); }
      for (const l of [-1, 1]) m.tubo([[x - 0.9, 0.7, media(0.5) * l], [x, h * 0.92, 0]], 0.035, '#e8d4a2', { n: 4, tramos: 1 }).tubo([[x + 0.9, 0.7, media(0.5) * l], [x, h * 0.92, 0]], 0.035, '#e8d4a2', { n: 4, tramos: 1 });
    }
    m.tubo([[6.2, 2.3, 0], [9.4, 3.7, 0]], (t) => 0.17 - 0.08 * t, '#8f5a36', { n: 7, tramos: 4 }).tubo([[9.3, 3.65, 0], [3.1, 6.6, 0]], 0.035, '#e8d4a2', { n: 4, tramos: 1 }).tubo([[3.1, 7, 0], [-0.9, 8.3, 0]], 0.035, '#e8d4a2', { n: 4, tramos: 1 });
    // El farol de popa.
    m.cil(0.07, 0.07, 1.4, '#2c2a33', { x: -6.8, y: 2.1, n: 6 }).pon(new T.ConeGeometry(0.42, 0.34, 6), '#2c2a33', { x: -6.8, y: 3.35 }); v.cil(0.26, 0.2, 0.5, '#ffd98a', { x: -6.8, y: 2.95, n: 8 });
    // La nieve que se le juntó en la cubierta.
    for (const [x, z, s] of [[1.2, 1.2, 1], [-1.8, -1.1, 0.8], [5, 0.3, 0.9]]) m.esfera(s, ['#dcecf5', '#ffffff'], { x, y: 0.35, z, sy: 0.35, n: 10 });
  });
  ha.push([35.2, 61.9, -10.6, 3.4], [37.4, 61.4, -7.6, 2.4]);
}
function llegada(m, v, ha, b, o) {
  barco(m, v, ha);
  // La plancha para subir a bordo.
  m.en({ x: 34.2, y: 58.6, z: -8, rz: 0.2, ry: 0.1 }, () => { m.bloque(5, 0.16, 1.1, '#c08a54', { r: 0.04 }); for (let i = -2; i <= 2; i++) m.bloque(0.14, 0.08, 1.1, '#8a5634', { x: i, y: 0.12, r: 0.02 }); });
  b.push([o.x - 2.7, o.y - 0.3, o.z - 1.4, 8.6, 1.35, '#ffb43c']);
}
/** Un témpano: un bloque de hielo de caras planas, azul abajo y blanco arriba. */
const tempano = (m, x, z, s, i, y = altura(x, z)) => m.pon(roca(i), (_x, q) => (q > 0.35 ? '#f6fbff' : q > -0.1 ? '#a9d8ec' : '#6fb4d6'), { x, y: y + s * 0.22, z, sx: s, sy: s * (0.8 + (i % 3) * 0.25), sz: s * 0.9, ry: i * 1.7 });
function propio(m) {
  adornos(m);
  asiento(m, rellanos.osos, { arriba: '#f1f7fb', tapa: ['#ffffff', '#e8f1f7'], canto: ['#a9d3e8', '#c6e4f1', '#8cc0dc'], pie: ['#5f9fc6', '#79b3d3', '#4a89b4'], hielo: true });
  const az = semilla(57);
  // Los pedazos que saltaron al romper: al pie, del lado del lago, nunca hacia el pueblo.
  for (let i = 0; i < 34; i++) { const x = 40 + az() * 34, z = 14 + az() * 22, s = 0.5 + az() ** 2 * 2.1; if (rioAlto.some((q) => Math.hypot(q.p.x - x, q.p.z - z) < 2.4 + s) || altura(x, z) < 2) continue; tempano(m, x, z, s, i); }
  for (let i = 0; i < 16; i++) { const x = -34 + az() * 40, z = 26 + az() * 14, s = 0.4 + az() * 0.7; if (camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.6 + s)) continue; tempano(m, x, z, s, i); }
}
function agüita(G) { G.add(laOla()); }
const nubesPropias = () => algodon([[-34, 21, -34, 4], [88, 21, -34, 5], [96, 19.5, -38, 6]]);
