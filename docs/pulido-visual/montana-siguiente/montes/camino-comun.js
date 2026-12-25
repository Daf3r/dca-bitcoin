// ── Piezas de las montañas nuevas (bocetos). Se cose al final de camino.js. Medidas en metros. ──
const ARO = Math.PI * 2;
/** Una forma con cada cara plana: la luz la talla. */
const tallada = (g) => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
/** Los tramos del camino de una clase ('puente', 'tunel' o nada): [desde, hasta]. */
const tramosDe = (que) => { const r = []; camino.forEach((c, i) => { if (c.que !== que) return; const u = r.at(-1); if (u && u[1] === i - 1) u[1] = i; else r.push([i, i]); }); return r.filter(([a, b]) => b > a); };
/** El camino de piedra: losas a lo ancho, un poco desparejas, y gradas donde la cuesta es fuerte. `P`: { losa: [tonos], grada: [tonos], borde }. */
function empedrado(P) {
  const m = new Modelo(), az = semilla(77);
  m.detalle = 0.5;
  for (const [de, a] of tramosDe(undefined)) for (let i = de; i <= a; i++) {
    const c = camino[i], n = camino[Math.min(a, i + 1)], b = camino[Math.max(de, i - 1)], d = Math.hypot(n.p.x - b.p.x, n.p.z - b.p.z) || 1, cuesta = (n.p.y - b.p.y) / d, ry = Math.atan2(c.t.x, c.t.z), an = 1.02 * c.a;
    if (cuesta > 0.52) {
      // Gradas: una por cada medio metro.
      const k = Math.max(1, Math.round((n.p.y - c.p.y) / 0.46));
      for (let j = 0; j < k; j++) { const t = j / k; m.bloque(an * 2.1, 0.62, 0.86, P.grada[(i + j) % P.grada.length], { x: mezcla(c.p.x, n.p.x, t), y: mezcla(c.p.y, n.p.y, t) - 0.3, z: mezcla(c.p.z, n.p.z, t), ry, r: 0.07 }); }
      continue;
    }
    // Dos o tres losas por fila, corridas de una fila a la otra.
    const corte = (i % 2 ? 0.16 : -0.16) + (az() - 0.5) * 0.22, rx = -Math.atan(cuesta);
    for (const [u0, u1] of [[-1, corte], [corte, 1]]) {
      const w = (u1 - u0) * an - 0.07, u = ((u0 + u1) / 2) * an; // `rz`: la calzada va ladeada
      m.bloque(w, 0.3, 0.64 + az() * 0.04, P.losa[Math.floor(az() * P.losa.length)], { x: c.p.x + c.w.x * u, y: c.p.y + c.k * u - 0.03 + az() * 0.035, z: c.p.z + c.w.z * u, ry: ry + (az() - 0.5) * 0.05, rx, rz: -Math.atan(c.k), r: 0.06 });
    }
    // El borde: piedras de canto a los dos lados.
    if (i % 2 === 0) for (const l of [-1, 1]) if (az() < 0.86) m.pon(roca(i + l + 2), P.borde[Math.floor(az() * P.borde.length)], { x: c.p.x + c.w.x * (an + 0.16) * l, y: c.p.y + c.k * (an + 0.16) * l + 0.04, z: c.p.z + c.w.z * (an + 0.16) * l, s: 0.2 + az() * 0.13, ry: az() * 6 });
  }
  // El muro que sostiene la calzada donde la ladera se cae: tres hiladas de piedra.
  for (const [de, a] of tramosDe(undefined)) for (let i = de; i <= a; i++) for (const l of [-1, 1]) {
    const c = camino[i], q = 1.2 * c.a, x = c.p.x + c.w.x * q * l, z = c.p.z + c.w.z * q * l;
    if (altura(c.p.x + c.w.x * (q + 1.4) * l, c.p.z + c.w.z * (q + 1.4) * l) > c.p.y - 1.5) continue;
    const ry = Math.atan2(c.t.x, c.t.z);
    for (let f = 0; f < 4; f++) for (const s of f % 2 ? [0.18] : [-0.18]) m.caja(0.42 + az() * 0.16, 0.46, 0.7, P.muro[Math.floor(az() * P.muro.length)], { x: x + c.t.x * s, y: c.p.y + c.k * q * l - 0.12 - f * 0.48, z: z + c.t.z * s, ry: ry + (az() - 0.5) * 0.12, rx: -Math.atan(sube(c, i)) });
  }
  const o = new T.Mesh(m.geometria(), mate());
  o.castShadow = o.receiveShadow = true;
  return o;
}
/** Cuánto sube el camino en ese punto. */
const sube = (c, i) => { const n = camino[Math.min(camino.length - 1, i + 1)], b = camino[Math.max(0, i - 1)]; return (n.p.y - b.p.y) / (Math.hypot(n.p.x - b.p.x, n.p.z - b.p.z) || 1); };
/** Un punto de un tramo, de 0 a 1, con `l` metros a un lado y `y` hacia arriba. */
const enTramo = ([a, b], t, l = 0, y = 0) => { const f = a + (b - a) * t, i = Math.min(b - 1, Math.floor(f)), p = camino[i].p.clone().lerp(camino[i + 1].p, f - i), w = camino[i].w; return [p.x + w.x * l, p.y + y, p.z + w.z * l]; };
const largoDe = ([a, b]) => { let s = 0; for (let i = a; i < b; i++) s += camino[i].p.distanceTo(camino[i + 1].p); return s; };
/** Puente de troncos: dos vigas, travesaños, y barandas en equis. */
function puenteTroncos(m, tr, C = ['#8a5634', '#a56b41', '#c08a54']) {
  const L = largoDe(tr), n = Math.round(L / 0.36), W = 1.5;
  for (const l of [-0.95, 0.95]) m.tubo([0, 0.5, 1].map((t) => enTramo(tr, t, l, -0.42)), 0.3, C[0], { n: 9, tramos: 8 });
  for (let i = 0; i <= n; i++) { const a = enTramo(tr, i / n, -W, -0.1), b = enTramo(tr, i / n, W, -0.1); m.tubo([a, b], 0.17, C[1 + (i % 2)], { n: 7, tramos: 1 }); }
  const k = Math.max(2, Math.round(L / 2.2));
  for (const l of [-W + 0.08, W - 0.08]) {
    for (let i = 0; i <= k; i++) m.tubo([enTramo(tr, i / k, l, -0.35), enTramo(tr, i / k, l, 1.25)], 0.13, C[0], { n: 7, tramos: 1 });
    m.tubo(Array.from({ length: 7 }, (_, i) => enTramo(tr, i / 6, l, 1.18)), 0.11, C[2], { n: 7, tramos: 12 });
    for (let i = 0; i < k; i++) m.tubo([enTramo(tr, i / k, l, 0.12), enTramo(tr, (i + 1) / k, l, 1.02)], 0.065, C[1], { n: 6, tramos: 1 });
  }
}
/** Puente colgante: tablas, dos cuerdas gordas que cuelgan de sus postes y las cuerditas que bajan. */
function puenteColgante(m, tr, C = { tabla: ['#c08a54', '#a8733f'], poste: '#6e4026', cuerda: '#ecd9a8' }) {
  const L = largoDe(tr), n = Math.round(L / 0.42), W = 1.3, alto = 2.5, cae = (t) => alto - 1.55 * Math.sin(Math.PI * t);
  for (let i = 0; i <= n; i++) { const [x, y, z] = enTramo(tr, i / n, 0, 0), q = camino[Math.round(tr[0] + ((tr[1] - tr[0]) * i) / n)]; m.bloque(W * 2, 0.14, 0.34, C.tabla[i % 3 ? 0 : 1], { x, y, z, ry: Math.atan2(q.t.x, q.t.z), r: 0.03 }); }
  for (const l of [-W, W]) {
    for (const t of [0, 1]) { m.tubo([enTramo(tr, t, l * 1.06, -1.1), enTramo(tr, t, l * 1.06, alto + 0.25)], 0.2, C.poste, { n: 8, tramos: 1 }); const [x, y, z] = enTramo(tr, t, l * 1.06, alto + 0.42); m.esfera(0.24, '#ffce5a', { x, y, z, n: 10 }); }
    m.tubo(Array.from({ length: 15 }, (_, i) => enTramo(tr, i / 14, l, cae(i / 14))), 0.075, C.cuerda, { n: 6, tramos: 34 });
    m.tubo(Array.from({ length: 9 }, (_, i) => enTramo(tr, i / 8, l, 0.02)), 0.06, C.cuerda, { n: 5, tramos: 20 });
    const k = Math.round(L / 0.95);
    for (let i = 1; i < k; i++) m.tubo([enTramo(tr, i / k, l, 0), enTramo(tr, i / k, l, cae(i / k))], 0.032, C.cuerda, { n: 4, tramos: 1, tapas: false });
  }
}
/** Una cortina de agua de `a` a `b`; se añade al río. */
function cortina(a, b, w0, w1, sale = 1.1) {
  const pos = [], uv = [], ix = [], tipo = [], n = 14, alto = a[1] - b[1], d = new T.Vector3(b[0] - a[0], 0, b[2] - a[2]).normalize(), l = new T.Vector3(-d.z, 0, d.x);
  for (let i = 0; i <= n; i++) {
    const t = i / n, h = Math.min(1, 1 - (1 - t) ** 2.2), x = mezcla(a[0], b[0], h), z = mezcla(a[2], b[2], h), y = a[1] - alto * t ** 1.5;
    for (let j = 0; j <= 4; j++) { const s = j / 2 - 1, w = mezcla(w0, w1, t); pos.push(x + l.x * s * w + d.x * (1 - s * s) * 0.3 * sale, y, z + l.z * s * w + d.z * (1 - s * s) * 0.3 * sale); uv.push(s, t * alto * 0.8); tipo.push(1); if (i < n && j < 4) { const k = i * 5 + j; ix.push(k, k + 5, k + 1, k + 1, k + 5, k + 6); } }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('tipo', new T.Float32BufferAttribute(tipo, 1));
  g.setIndex(ix);
  return g;
}
/** Un remanso redondo, con su espuma en el borde. */
function remanso(x, y, z, rx, rz = rx, n = 34) {
  const g = new T.CircleGeometry(1, n).rotateX(-Math.PI / 2).scale(rx, 1, rz).translate(x, y, z), q = g.attributes.uv;
  for (let i = 0; i < q.count; i++) { const u = q.getX(i) - 0.5, v = q.getY(i) - 0.5; q.setXY(i, Math.hypot(u, v) * 1.9, Math.atan2(v, u) * 2); }
  g.setAttribute('tipo', new T.BufferAttribute(new Float32Array(q.count), 1));
  return g;
}
/** Un montón de nubes: bolas chatas, blancas arriba y azuladas abajo. `l`: [x, y, z, r]. */
function algodon(l, tonos = ['#c9dfe6', '#ffffff']) {
  const m = new Modelo(), az = semilla(61);
  for (const [x, y, z, r] of l) for (let i = 0; i < 5; i++) { const a = az() * ARO, q = i ? 0.75 + az() * 0.35 : 0, s = r * (i ? 0.5 + az() * 0.25 : 1); m.esfera(s, tonos, { x: x + Math.cos(a) * r * q * 1.5, y: y + (i ? -r * 0.12 + az() * r * 0.1 : 0), z: z + Math.sin(a) * r * q * 0.7, sy: 0.62, n: 20 }); }
  const o = new T.Mesh(m.geometria(), mate({}, { brillo: 'outgoingLight = mix(outgoingLight, vec3(.96,.99,1.)*mix(1., .35, uNoche), .42);' }));
  return o;
}
