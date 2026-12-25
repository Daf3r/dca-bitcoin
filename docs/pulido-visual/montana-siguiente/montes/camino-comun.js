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
      for (let j = 0; j < k; j++) { const t = j / k; m.bloque(an * 2.1, 0.62, 0.86, P.grada[(i + j) % P.grada.length], { x: mezcla(c.p.x, n.p.x, t), y: mezcla(c.p.y, n.p.y, t) - 0.3, z: mezcla(c.p.z, n.p.z, t), ry, r: 0.07 });
        // Arriba, la nieve que nadie pisa: a los lados de cada escalón.
        if (c.p.y > (P.nieve ?? 99)) for (const l of [-1, 1]) m.bloque(an * (0.42 + az() * 0.2), 0.13, 0.8, '#f7fbff', { x: mezcla(c.p.x, n.p.x, t) + c.w.x * an * 0.84 * l, y: mezcla(c.p.y, n.p.y, t) + 0.05, z: mezcla(c.p.z, n.p.z, t) + c.w.z * an * 0.84 * l, ry, r: 0.06 }); }
      continue;
    }
    // Dos o tres losas por fila, corridas de una fila a la otra.
    const corte = (i % 2 ? 0.16 : -0.16) + (az() - 0.5) * 0.22, rx = -Math.atan(cuesta);
    for (const [u0, u1] of [[-1, corte], [corte, 1]]) {
      const w = (u1 - u0) * an - 0.07, u = ((u0 + u1) / 2) * an; // `rz`: la calzada va ladeada
      m.bloque(w, 0.3, 0.64 + az() * 0.04, P.losa[Math.floor(az() * P.losa.length)], { x: c.p.x + c.w.x * u, y: c.p.y + c.k * u - 0.03 + az() * 0.035, z: c.p.z + c.w.z * u, ry: ry + (az() - 0.5) * 0.05, rx, rz: -Math.atan(c.k), r: 0.06 });
    }
    // El borde: piedras de canto a los dos lados.
    if (i % 2 === 0) for (const l of [-1, 1]) if (az() < 0.86) m.pon(roca(i + l + 2), c.p.y > (P.nieve ?? 99) ? ['#9fb2bf', '#ffffff'] : P.borde[Math.floor(az() * P.borde.length)], { x: c.p.x + c.w.x * (an + 0.16) * l, y: c.p.y + c.k * (an + 0.16) * l + 0.04, z: c.p.z + c.w.z * (an + 0.16) * l, s: 0.2 + az() * 0.13, ry: az() * 6 });
  }
  // El muro que sostiene la calzada donde la ladera se cae: un faldón de argamasa que baja hasta el suelo y, delante, hiladas a nivel, trabadas.
  // Las hiladas van a alturas fijas, como en un muro de verdad: bajo las gradas suben a saltos y ninguna piedra queda en el aire.
  const H = 0.46, caro = new T.Color(P.muro[3]).multiplyScalar(0.72);
  for (const [de, a] of tramosDe(undefined)) for (const l of [-1, 1]) {
    const pos = [], ix = [], pie = [];
    for (let i = de; i <= a; i++) {
      const c = camino[i], q = 1.08 * c.a, x = c.p.x + c.w.x * q * l, z = c.p.z + c.w.z * q * l, y = c.p.y + c.k * q * l + 0.06;
      let s = Math.min(altura(x + c.w.x * 0.3 * l, z + c.w.z * 0.3 * l), altura(x + c.w.x * 0.75 * l, z + c.w.z * 0.75 * l));
      s = Math.max(y - 6.5, Math.min(s, y - 0.05));
      pie.push({ x, y, z, s, alto: y - s, c });
      pos.push(x, y, z, x + c.w.x * 0.14 * l, s - 0.4, z + c.w.z * 0.14 * l);
      if (i < a) { const k = (i - de) * 2; ix.push(...(l > 0 ? [k, k + 2, k + 1, k + 1, k + 2, k + 3] : [k, k + 1, k + 2, k + 1, k + 3, k + 2])); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals();
    m.pon(g, `#${caro.getHexString()}`);
    for (let f = Math.floor(Math.min(...pie.map((p) => p.s)) / H); f <= Math.max(...pie.map((p) => p.y)) / H; f++) for (let i = f & 1; i < pie.length - 1; i += 2) {
      const p = pie[i], n = pie[Math.min(pie.length - 1, i + 1)], b = pie[Math.max(0, i - 1)], y0 = f * H, tapa = Math.min(p.y, n.y, b.y);
      if (y0 + H > tapa + 0.1 || y0 + H * 0.6 < Math.min(p.s, n.s, b.s) || p.alto < 0.7 || p.y > (P.muroHasta ?? 99)) continue;
      const w = Math.hypot(n.x - b.x, n.z - b.z) || 1.4;
      m.bloque(w * (0.93 + az() * 0.04), H * 0.94, 0.34 + az() * 0.1, P.muro[Math.floor(az() * P.muro.length)], { x: p.x + p.c.w.x * 0.1 * l, y: y0 + H / 2, z: p.z + p.c.w.z * 0.1 * l, ry: Math.atan2(-(n.z - b.z), n.x - b.x), r: 0.05 });
    }
  }
  // De noche la piedra guarda la luz de la luna: lo que falta por subir se sigue viendo.
  const o = new T.Mesh(m.geometria(), mate({}, { brillo: 'outgoingLight = mix(outgoingLight, outgoingLight*1.35 + vec3(.050,.066,.105), uNoche);' }));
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

// ── Lo que se mueve: cada vértice lleva en `hueso` cuánto lo mece el viento (0, nada). Todo sale del reloj. ──
/** Cuando nieva arriba, también se blanquea lo de encima de las piezas: copas, peñas, tejados y barandas. */
const MECE = { cabeza: 'uniform float uNevada;', color: 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.84,.90,1.), uNevada*smoothstep(.35,.7,nm.y)*smoothstep(25.,32.,vMundo.y));', cabezaV: 'attribute float hueso;', vertice: 'transformed.x += hueso*.42*sin(uTiempo*1.05 + position.z*.22 + position.x*.05); transformed.z += hueso*.24*sin(uTiempo*.83 + position.x*.31); transformed.y += hueso*.10*sin(uTiempo*1.6 + position.x*.55 + position.z*.5);' };
/** Piezas que se mecen: `peso(x, y, z)` dice cuánto en cada punto. */
function mecido(m, peso, haz) {
  const w = new Modelo(); w.m = m.m.clone(); w.detalle = m.detalle; haz(w);
  const g = w.geometria(), p = g.attributes.position, h = g.attributes.hueso, ix = g.index.array;
  for (let i = 0; i < h.count; i++) h.setX(i, peso(p.getX(i), p.getY(i), p.getZ(i)));
  if (!(ix instanceof Uint32Array)) g.setIndex(new T.BufferAttribute(Uint32Array.from(ix), 1));
  m.partes.push(g);
}
/** Un puente colgante de `a` a `b`: cuelga de verdad, con todas sus tablas, y se mece por el medio. */
function puenteCuelga(m, a, b, { panza = 1.1, alto = 1.75, W = 0.95, C = { tabla: ['#d09a5e', '#b98246', '#c78f52'], poste: '#6e4026', cuerda: '#ecd9a8' } } = {}) {
  const dir = b.clone().sub(a), L = dir.length(), ry = Math.atan2(dir.x, dir.z), w = new T.Vector3(Math.cos(ry), 0, -Math.sin(ry)), n = Math.round(L / 0.4);
  const en = (t, l = 0, y = 0) => { const p = a.clone().addScaledVector(dir, t).addScaledVector(w, l); p.y += y - panza * 4 * t * (1 - t); return p; }, mano = (t) => alto - (alto - 0.95) * 4 * t * (1 - t);
  const uDe = (x, z) => tope(((x - a.x) * dir.x + (z - a.z) * dir.z) / (dir.x ** 2 + dir.z ** 2));
  mecido(m, (x, _y, z) => { const u = uDe(x, z); return 0.62 * Math.sin(Math.PI * u) ** 1.5; }, (q) => {
    for (let i = 0; i <= n; i++) { const t = i / n, p = en(t), s = en(Math.min(1, t + 0.01)), r = en(Math.max(0, t - 0.01)); q.bloque(W * 2 + 0.16, 0.12, 0.35, C.tabla[(i * 7) % 3], { x: p.x, y: p.y, z: p.z, ry, rx: -Math.atan2(s.y - r.y, Math.hypot(s.x - r.x, s.z - r.z)), r: 0.03 }); }
    for (const l of [-W, W]) {
      q.tubo(Array.from({ length: 13 }, (_, i) => en(i / 12, l, mano(i / 12)).toArray()), 0.07, C.cuerda, { n: 6, tramos: 30 }).tubo(Array.from({ length: 13 }, (_, i) => en(i / 12, l, -0.07).toArray()), 0.07, C.cuerda, { n: 6, tramos: 30 });
      const k = Math.round(L / 0.8); for (let i = 1; i < k; i++) q.tubo([en(i / k, l, -0.05).toArray(), en(i / k, l, mano(i / k)).toArray()], 0.035, C.cuerda, { n: 4, tramos: 1, tapas: false });
    }
  });
  for (const t of [0, 1]) for (const l of [-W, W]) { const p = en(t, l * 1.04); m.tubo([[p.x, Math.min(altura(p.x, p.z), p.y) - 0.5, p.z], [p.x, p.y + alto + 0.2, p.z]], 0.17, C.poste, { n: 8, tramos: 1 }).esfera(0.2, '#ffce5a', { x: p.x, y: p.y + alto + 0.32, z: p.z, n: 10 }); }
}
/** El asiento de los tres: una repisa de roca que sale de la peña, con su canto roto y su pie. Las patitas de los de los lados cuelgan del borde. */
function asiento(m, o, { arriba = '#c9d6de', canto = ['#8ea3b0', '#a9bbc5', '#7c919f'], pie = ['#6f8494', '#8398a6', '#5f7585'], tapa = null, hielo = false, semillaDe = 5, ancho = [5.5, 5.2] } = {}) {
  const az = semilla(semillaDe), N = 34, R = [[0, 0, 1, 0], [-0.1, 1, 1, 0], [-0.55, 1.035, 1, 0], [-1.15, 0.97, 0.94, -0.1], [-2.1, 0.8, 0.8, -0.5], [-3.4, 0.55, 0.6, -1.2], [-5, 0.24, 0.3, -2.1]];
  // La planta: ancha para los tres, con una nariz al centro, donde va el farolito.
  const borde = Array.from({ length: N }, (_, i) => { const a = (i / N) * ARO, c = Math.cos(a), s = Math.sin(a), x = Math.sign(c) * Math.abs(c) ** 0.62 * ancho[c < 0 ? 0 : 1], nariz = 0.95 + 0.85 * Math.exp(-((x + 0.7) ** 2) / 2.2); return [x + (az() - 0.5) * 0.24, s > 0 ? Math.abs(s) ** 0.42 * nariz + (az() - 0.5) * 0.16 : -(Math.abs(s) ** 0.5) * 3.3]; });
  const pon = (de, a, tonos) => {
    const p = [], col = [], c = new T.Color(), V = (r, i) => { const [y, sx, sz, dz] = R[r], [x, z] = borde[i % N], q = r > 1 ? 0.32 : 0.05, k = semilla(r * 41 + (i % N) * 7 + 1); return [o.x + x * sx + (k() - 0.5) * q, o.y - 0.03 + y + (k() - 0.5) * q, o.z + z * sz + dz + (k() - 0.5) * q]; };
    for (let r = de; r < a; r++) for (let i = 0; i < N; i++) for (const t of r ? [[[r, i], [r, i + 1], [r + 1, i]], [[r, i + 1], [r + 1, i + 1], [r + 1, i]]] : [[[r, i], [r + 1, i + 1], [r + 1, i]]]) {
      c.set(typeof tonos === 'string' ? tonos : tonos[(Math.floor(i / 2) + r) % tonos.length]).multiplyScalar(0.95 + az() * 0.1);
      for (const [q, j] of t) { p.push(...(q === 0 ? [o.x, o.y - 0.03, o.z - 1] : V(q, j))); col.push(c.r, c.g, c.b); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
  };
  pon(0, 1, arriba); pon(1, 2, tapa ?? canto); pon(2, 4, canto); pon(4, 6, pie);
  if (hielo) for (let i = 0; i < 17; i++) { const u = mezcla(0.7 - ancho[0], ancho[1] - 0.7, i / 16) + (az() - 0.5) * 0.3, L = 0.5 + az() * 1.3; m.cil(0.01, 0.13 + az() * 0.07, L, '#d3ecf8', { x: o.x + u, y: o.y - 0.7 - L / 2, z: o.z + 0.7 + 0.5 * Math.exp(-((u + 0.7) ** 2) / 2.2) - az() * 0.35, n: 6 }); }
}
/** La bruma del agua que cae: copos grandes y suaves que suben despacio y se deshacen. `l`: [x, y, z, tamaño]. Una sola llamada. */
function bruma(l, fuerza = 0.34) {
  const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1), en = l.flatMap((q) => [0, 0.5].map((f) => [...q, f]));
  g.index = b.index; g.setAttribute('position', b.attributes.position);
  g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(en.flatMap((q) => q.slice(0, 4))), 4)); g.setAttribute('fa', new T.InstancedBufferAttribute(new Float32Array(en.map((q, i) => q[4] + i * 0.137)), 1));
  g.instanceCount = en.length;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { ...U, uF: { value: fuerza } },
    vertexShader: 'attribute vec4 en; attribute float fa; varying vec2 vP; varying float vA; varying vec3 vMundo; uniform float uTiempo; void main(){ float t = fract(uTiempo*.085 + fa); vP = position.xy*2.; vA = smoothstep(0., .25, t)*smoothstep(1., .45, t); vec3 c = en.xyz + vec3(sin(fa*40. + t*2.)*.5, t*en.w*.55, .4); vMundo = c; vec4 p = viewMatrix*vec4(c, 1.); p.xy += position.xy*en.w*vec2(2.1, 1.25)*(.75 + .5*t); gl_Position = projectionMatrix*p; }',
    fragmentShader: `varying vec2 vP; varying float vA; varying vec3 vMundo; uniform float uF; ${NIEBLA} void main(){ float a = pow(max(1. - length(vP), 0.), 1.5)*vA*uF; vec3 c = mix(vec3(.93,.98,.98), vec3(.30,.38,.55), uNoche); gl_FragColor = vec4(conNiebla(c, vMundo), a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false; m.renderOrder = 7;
  return m;
}
