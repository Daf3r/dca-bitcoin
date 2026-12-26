// ── El volcán en fiestas (borrador; se cose en navidad.js). El agua lleva la fiesta: lo de ese día se suelta en el muellecito de la laguna y baja de poza en poza, hasta el río. ──
// Además se viste el puente de cinco arcos, y cada fiesta toca una cosa más de este cerro: el cafetal, los maquilishuats, las pozas quietas o los ríos de flores. Sale de la fecha, dura el día entero y se suelta al terminar.
/*TRAIDO*/
const ARO = Math.PI * 2, POZ = SUYO.POZAS, CALLA = { value: 0 }, DOCE = { value: -99 };
/** Los maquilishuats del borde, con las medidas de volcan-c-piezas.js: propio. */
const COPAS_ = [[28.6, -26.2, 1.02], [36.6, -25, 0.84], [45, -18.6, 1.34], [53.2, -12.4, 1.04], [62.6, -4.6, 0.8]];
const agua_ = (p, z) => p.y - (z - p.z) * p.i, enBorde_ = (p, a, sale) => { const r = SUYO.radio(p, a), nx = Math.cos(a) / p.rx, nz = Math.sin(a) / p.rz, n = Math.hypot(nx, nz); return [p.x + Math.cos(a) * p.rx * r + (nx / n) * sale, p.z + Math.sin(a) * p.rz * r + (nz / n) * sale]; };
const enPoza_ = (p, x, z) => { const u = (x - p.x) / p.rx, v = (z - p.z) / p.rz; return Math.hypot(u, v) / SUYO.radio(p, Math.atan2(v, u)); };
/** A qué poza cae lo que sale de la `k` por ese rumbo: su número, o -1 si ahí hay tierra. */
const cae_ = (k, a, sale = 1.15) => { const [x, z] = enBorde_(POZ[k], a, sale); for (let i = POZ.length - 1; i > k; i--) if (enPoza_(POZ[i], x, z) < 0.96 && agua_(POZ[i], z) < agua_(POZ[k], z) - 0.3) return i; return -1; };
/** El puente: a qué altura y dónde queda lo que se cuelga; `t`, de punta a punta; `l`, cuánto sale hacia quien mira. */
const PASO_P = camino.filter((q) => q.que === 'puente'), enPuente = (t, l, y) => { const f = t * (PASO_P.length - 1), i = Math.min(PASO_P.length - 2, Math.floor(f)), a = PASO_P[i], b = PASO_P[i + 1], k = f - i, s = a.w.z > 0 ? 1 : -1; return [mezcla(a.p.x, b.p.x, k) + a.w.x * s * l, mezcla(a.p.y, b.p.y, k) + y, mezcla(a.p.z, b.p.z, k) + a.w.z * s * l]; };
/** Lo que corre por la baranda de adelante: `f(x, y, z, i, giro)`. */
const porLaBaranda = (n, y, f, l = 1.9) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = enPuente(Math.max(0, t - 0.02), l, 0), b = enPuente(Math.min(1, t + 0.02), l, 0); f(...enPuente(t, l, y), i, Math.atan2(-(b[2] - a[2]), b[0] - a[0])); } };
/** Un paño en cada pilar del puente. */
const enLosPilares = (m, telas, tres = false) => [0.2, 0.4, 0.6, 0.8].forEach((t, i) => { const [x, y, z] = enPuente(t, 2.62, 0.62); pano(m, [x, y, z, -0.05, 1.5, 2.3], telas[i % telas.length], tres); });
/** Las cinco bocas del puente, piedra a piedra. */
const porLosArcos = (f, n = 11) => { for (let a = 0; a < 5; a++) for (let i = 0; i < n; i++) { const o = (Math.PI * (i + 0.5)) / n; f(...enPuente((a + 0.5 - Math.cos(o) * 0.4) / 5, 1.92, -(0.62 + 2.7 * (1 - Math.sin(o))) + 0.24), i, a); } };
/** El labio de adelante de una poza, cada tantos metros. */
const porElLabio = (k, cada, f, sale = 0.3) => { const p = POZ[k]; let s = cada, i = 0, ant = null; for (let j = 0; j <= 160; j++) { const a = mezcla(-0.02, 1.02, j / 160) * Math.PI, q = enBorde_(p, a, sale); if (ant) s += Math.hypot(q[0] - ant[0], q[1] - ant[1]); ant = q; if (s < cada) continue; s = 0; f(q[0], agua_(p, q[1]) + 0.34, q[1], i++); } };
/** Los surcos del café, terraza sí y terraza no. */
const porLosSurcos = (f, cada = 1.5) => { let i = 0; for (let x = -26; x < 78; x += cada) { let ant = null; for (let z = 49; z > -8; z -= 0.35) { const h = Math.floor(altura(x, z) / SUYO.paso + 0.35); if (ant !== null && h > ant && h % 2 === 0 && SUYO.cafetal(x, z - 0.6) > 0.55) f(x, altura(x, z - 0.6), z - 0.6, i++, h); ant = h; } } };
/** Los ríos de flores, por donde un día bajó la lava. */
const porLaColada = (n, az, f) => { for (let i = 0, k = 0; i < 26000 && k < n; i++) { const x = mezcla(-26, 78, az()), z = mezcla(-6, 48, az()), c = SUYO.colada(x, z); if (c < 0.16 + az() * 0.5) continue; f(x, altura(x, z), z, k++, c); } };
/** El frente de la copa de un maquilishuat. */
const enLaCopa = (n, f) => COPAS_.forEach(([x, z, s], k) => { const y = altura(x, z); for (let i = 0; i < n; i++) { const v = 1 - (i + 0.5) / n * 1.25, r = Math.sqrt(Math.max(0, 1 - v * v)), a = i * 2.4; f(x + 0.6 * s + Math.cos(a) * r * 4 * s, y + (6.1 + v * 3.3) * s, z + Math.abs(Math.sin(a)) * r * 3.5 * s + 0.4, i, k); } });
/** La orilla del camino, cada `cada` metros, hasta el borde del volcán; en el puente, no. */
const orillas_ = (cada, f) => { let s = cada * 0.5, ant = null, i = 0; for (const q of camino) { if (ant) s += q.p.distanceTo(ant); ant = q.p; if (s < cada || q.que || q.p.y > 45) continue; s = 0; const l = (q.w.z < 0 ? 1 : -1) * (i % 2 ? 1 : -1); f(q.p.x + q.w.x * 1.12 * l, q.p.y + 0.12, q.p.z + q.w.z * 1.12 * l, i++, q); } };
/** Un foco que se enciende o cambia de color cuando le toca la campanada `k`. */
const foco = (m, x, y, z, r, c, k) => { con(m, 6 + k / 100, () => m.pon(new T.OctahedronGeometry(r, 0), c, { x, y, z })); };
/** Qué campanada le toca a cada poza: cinco arcos, seis pozas y, a las doce, la laguna. */
const TOCA = [12, 11, 10, 10, 9, 8, 7, 6];
/** Una alfombra de flores sobre el agua quieta: su flor de ocho pétalos, su cinta y su orilla de ondas. Alrededor queda agua a la vista. */
function alfombraDeAgua(m, k, J, cubre) {
  const p = POZ[k], R = Math.sqrt(p.rx * p.rz), N = R > 5 ? 96 : 72, M = R > 5 ? 20 : 15, pos = [], col = [], c = new T.Color(), L = R > 5 ? 8 : 6;
  const en = (i, j) => { const a = (i / N) * ARO, q = (j / M) * (cubre + 0.035 * Math.cos(a * L * 2)) * SUYO.radio(p, a), x = p.x + Math.cos(a) * p.rx * q, z = p.z + Math.sin(a) * p.rz * q; return [x, agua_(p, z) + 0.1, z]; };
  const tinta = (a, t) => { const o = Math.abs(((((a / ARO) * L) % 1) + 1) % 1 - 0.5) * 2, pe = 0.52 - 0.2 * o ** 1.6; return t < 0.13 ? J.centro : t < pe ? (t < pe - 0.1 && o < 0.55 ? J.a[1] : J.a[0]) : t < 0.62 ? J.fondo : t < 0.7 ? J.centro : t < 0.86 ? (Math.floor((a / ARO) * L * 4) % 2 ? J.b[0] : J.b[1]) : J.a[0]; };
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const A = en(i, j), B = en(i + 1, j), C = en(i, j + 1), D = en(i + 1, j + 1); pos.push(...A, ...B, ...D, ...A, ...D, ...C); c.set(tinta(((i + 0.5) / N) * ARO, (j + 0.5) / M)); for (let q = 0; q < 6; q++) c.toArray(col, col.length); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); m.pon(g, new Float32Array(col));
}
// ── Lo que baja por el agua ──
const FLOTA = {
  barco(m) { // de papel doblado: el casco, con sus dos puntas, y el pico de en medio
    const P = { a: [-1.25, 0.72, 0], b: [1.25, 0.72, 0], q: [-0.72, -0.05, 0.12], r: [0.72, -0.05, 0.12], s: [-0.72, -0.05, -0.12], t: [0.72, -0.05, -0.12], u: [0, 0.42, 0.5], v: [0, 0.42, -0.5], h: [0, 1.5, 0], w: [-0.66, 0.4, 0], y: [0.66, 0.4, 0] };
    const de = (tono, ...L) => { const c = []; for (const l of L) c.push(...[...l].flatMap((k) => P[k])); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); m.pon(g, tono); };
    de('#ffffff', 'aqu', 'qru', 'rbu', 'asv', 'stv', 'tbv', 'qsr', 'srt', 'aqs', 'brt'); de('#e9e4da', 'wuh', 'wvh'); de('#fffdf8', 'uyh', 'vyh');
  },
  farolito(m) { m.cil(0.72, 0.66, 0.14, '#b98a5a', { y: 0.03, n: 9 }); con(m, 3, () => m.pon(new T.CylinderGeometry(0.5, 0.42, 0.86, 6), ['#ffffff', '#fff3cf'], { y: 0.56 })); m.cil(0.2, 0.44, 0.13, '#8a6242', { y: 1.05, n: 6 }); },
  estrella(m) { m.cil(0.72, 0.66, 0.14, '#b98a5a', { y: 0.03, n: 9 }); con(m, 3, () => estrella(m, 0.78, 0.34, 0.26, { y: 0.82 })); },
  velita(m) { m.pon(new T.SphereGeometry(0.62, 9, 4, 0, ARO, Math.PI / 2, Math.PI / 2).scale(1, 0.55, 1), '#c08a4e', { y: 0.3 }); for (let i = 0; i < 7; i++) { const a = (i / 7) * ARO; m.pon(new T.IcosahedronGeometry(0.25, 0), i % 2 ? CEMPA : '#ffd23f', { x: Math.cos(a) * 0.52, y: 0.36, z: Math.sin(a) * 0.52, rx: i }); } vela(m, 0, 0.3, 0, 1.5); },
  flor(m) { for (const [n, r, y, rx, s] of [[8, 0.62, 0.1, 0.34, 1], [6, 0.36, 0.24, 0.8, 0.8]]) for (let i = 0; i < n; i++) { const a = (i / n) * ARO + r; con(m, 3, () => m.pon(new T.SphereGeometry(0.4 * s, 5, 4).scale(0.5, 0.18, 1), ['#ffffff', '#fff1f6'], { x: Math.sin(a) * r, y, z: Math.cos(a) * r, ry: a, rx: -rx })); } con(m, 3, () => m.pon(new T.IcosahedronGeometry(0.2, 0), '#ffc93c', { y: 0.36 })); },
};
const VUELTA = 150;
/** Las bajadas: cada cosa sale del muellecito, cruza la laguna, se deja caer a la poza que le queda enfrente, y así hasta el pie del puente. Todo sale del reloj. */
function bajadas(n) {
  const az = semilla(31), SALE = POZ.map((_, k) => Array.from({ length: 61 }, (_, i) => mezcla(0.08, 0.92, i / 60) * Math.PI).map((a) => [a, cae_(k, a)]).filter(([a, d]) => { if (d < 0) return false; const [x] = enBorde_(POZ[k], a, 0.6); return k === 0 ? Math.abs(x - 29.2) > 2.6 && Math.abs(x - 36) > 2.6 : d !== 7 || [0.3, 0.5, 0.7].some((t) => Math.abs(enPuente(t, 0, 0)[0] - x) < 1.3); }));
  // Todas dan la vuelta en el mismo tiempo, así que lo que se acomoda una vez queda acomodado siempre: de cada una se prueban 40 rutas y se queda la que pasa más lejos de las demás.
  const una = () => {
    const T_ = []; let k = 0, x = mezcla(28.6, 42.4, az()), z = 2.7, dura = 3;
    for (let v = 0; v < 9; v++) {
      const p = POZ[k], O = SALE[k], [a, sig] = O.length ? O[Math.floor(az() * O.length)] : [0, -1], [bx, bz] = sig < 0 ? [mezcla(26.2, 27.8, az()), 42.4] : enBorde_(p, a, -0.15), mx = sig < 0 ? x : mezcla(mezcla(x, bx, 0.5), p.x, 0.35), mz = sig < 0 ? 37 : mezcla(mezcla(z, bz, 0.5), p.z, 0.3), d = Math.max(4, Math.hypot(bx - x, bz - z) / 0.62);
      T_.push({ k, d, P: [[x, z], [mx, mz], [bx, bz]] }); dura += d; if (sig < 0) break;
      const [cx, cz] = enBorde_(p, a, 1.15); T_.push({ k, sig, d: 1.25, P: [[bx, bz], [cx, cz]] }); dura += 1.25; k = sig; x = cx; z = cz;
    }
    const caen = T_.reduce((s, g) => s + (g.sig === undefined ? 0 : g.d), 0), k2 = (VUELTA - caen - 3) / (dura - caen - 3); for (const g of T_) if (g.sig === undefined) g.d *= k2;
    return { T: T_, dura: VUELTA, de: 0, gira: az() * 6 };
  };
  const M = 100, L = [];
  for (let i = 0; i < n; i++) { let mejor = null; for (let c = 0; c < 40; c++) { const b = una(); b.de = ((i + az() * 0.8) / n) * VUELTA; const P = Array.from({ length: M }, (_, j) => dondeVa(b, (j / M) * VUELTA)); let d = 99; for (const o of L) for (let j = 0; j < M && d > (mejor?.d ?? 0); j++) if (P[j][3] > 0.1 && o.P[j][3] > 0.1) d = Math.min(d, Math.hypot(P[j][0] - o.P[j][0], (P[j][1] - o.P[j][1]) * 0.7, P[j][2] - o.P[j][2])); if (!mejor || d > mejor.d) mejor = { b, P, d }; } L.push(mejor); }
  return L.map((q) => q.b);
}
/** Dónde va cada una a esa hora: [x, y, z, tamaño, cuánto se inclina, giro]. */
function dondeVa(b, reloj) {
  let t = (reloj + b.de) % b.dura; const total = t; for (const g of b.T) {
    if (t > g.d) { t -= g.d; continue; } const p = POZ[g.k], u = t / g.d;
    if (g.sig === undefined) { const v = 1 - u, [A, M, B] = g.P, x = v * v * A[0] + 2 * u * v * M[0] + u * u * B[0], z = v * v * A[1] + 2 * u * v * M[1] + u * u * B[1], dx = 2 * v * (M[0] - A[0]) + 2 * u * (B[0] - M[0]), dz = 2 * v * (M[1] - A[1]) + 2 * u * (B[1] - M[1]); return [x, agua_(p, z) + 0.05 + 0.05 * Math.sin(reloj * 1.7 + b.gira), z, paso(0, 2, total) * paso(b.dura - 3, b.dura - 5, total), 0.05 * Math.sin(reloj * 1.3 + b.gira), Math.atan2(-dz, dx)]; }
    const [A, B] = g.P, e = u * u * (1.6 - 0.6 * u), q = Math.min(1, u * 1.15), y0 = agua_(p, A[1]), y1 = agua_(POZ[g.sig], B[1]), dx = B[0] - A[0], dz = B[1] - A[1];
    return [A[0] + dx * q, mezcla(y0, y1, e) + 0.05 + 0.3 * Math.sin(Math.PI * u) * (1 - u), A[1] + dz * q, 1, 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.1)), Math.atan2(-dz, dx)];
  }
  return [0, -50, 0, 0, 0, 0];
}
const OFICIO = { navidad: ['estrella', 14, 1.1, ['#ffffff', '#ffd9d2', '#d9ffe4'], '#ffc860'], pascua: ['flor', 20, 1.15, ['#ffffff', '#fff3c4', '#ffe3ee'], ''], agosto: ['barco', 14, 1.5, ['#ffffff', '#f0453f', '#ffc53a', '#2f9fe0', '#e25f9f', '#3fbf6f'], ''], patria: ['farolito', 20, 1.1, ['#ffffff', '#4a8bff', '#ffffff', '#ffd27a'], '#ffcf8a'], difuntos: ['velita', 18, 1.1, ['#ffffff'], '#ffa040'], meta: ['flor', 22, 1.25, ['#ffd257', '#ffe7a0', '#ffb04a'], '#ffc24a'] };
function loQueBaja(de, tela) {
  const [que, n, s, tintes, luz] = OFICIO[de], m = new Modelo(), G = new T.Group(), B = bajadas(n), C = new T.Color(), M = new T.Object3D(); m.detalle = 0.8; m.hueso = 0; FLOTA[que](m);
  const o = new T.InstancedMesh(m.geometria(), tela, n); o.frustumCulled = false; for (let i = 0; i < n; i++) o.setColorAt(i, C.set(tintes[i % tintes.length])); G.add(o);
  let h = null, en = null; if (luz) { h = halos(B.map(() => [0, -50, 0, 2.6]), luz, 0.55); en = h.geometry.attributes.en; en.setUsage(T.DynamicDrawUsage); G.add(h); }
  M.rotation.order = 'YZX';
  G.userData.mueve = (reloj) => { B.forEach((b, i) => { const [x, y, z, k, ladea, giro] = dondeVa(b, reloj), deriva = que === 'estrella' || que === 'barco', de_cara = deriva ? (que === 'barco' ? 0.6 : 0.25) * Math.sin(reloj * (que === 'barco' ? 0.22 : 0.4) + b.gira) + (que === 'barco' && i % 2 ? Math.PI : 0) : giro; M.position.set(x, y, z); M.rotation.set(deriva ? ladea * (que === 'barco' && i % 2 ? -1 : 1) : 0, de_cara, deriva ? 0 : -ladea); M.scale.setScalar(Math.max(0.001, k * s)); M.updateMatrix(); o.setMatrixAt(i, M.matrix); en?.setXYZW(i, x, y + 0.7, z, 2.6 * k); }); o.instanceMatrix.needsUpdate = true; if (en) en.needsUpdate = true; };
  return G;
}
/** El destello de cada campanada: salta y se queda en brasa. [x, y, z, tamaño, a cuál le toca] */
function golpes(l) {
  const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(l.flatMap((q) => q.slice(0, 4))), 4)); g.setAttribute('k', new T.InstancedBufferAttribute(new Float32Array(l.map((q) => q[4])), 1)); g.instanceCount = l.length;
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uDoce: DOCE }, vertexShader: 'attribute vec4 en; attribute float k; varying vec2 vP; varying float vF; uniform float uDoce; void main(){ vP = position.xy*2.; float t = uDoce - k; vF = step(0., t)*(1.15*exp(-t*1.5) + .16); vec4 p = modelViewMatrix*vec4(en.xyz, 1.); p.xy += position.xy*en.w*(1.6 + .5*clamp(t, 0., 1.)); p.z += .6; gl_Position = projectionMatrix*p; }',
    fragmentShader: 'varying vec2 vP; varying float vF; uniform float uFaroles; void main(){ float a = pow(max(1. - length(vP), 0.), 2.2); gl_FragColor = vec4(vec3(1.,.80,.44)*a*vF*uFaroles, 1.); }' }));
  m.frustumCulled = false; m.renderOrder = 22; return m;
}
const ARMA = {
  // Navidad: el café ya está maduro, y entre sus granos se encienden luces rojas y tibias, surco por surco. Los maquilishuats se llenan de luces, y la estrella va en el más grande. El puente y las pozas, con focos.
  navidad(m, lu, x, { nuevo }) {
    porLosSurcos((a, b, c, i, h) => lu.push([a, b + 1.2, c + 0.8, 0.2, i % 3 ? '#ff4a3a' : '#ffe2a0', 7.5 + (h % 4)]), 1.35);
    enLaCopa(20, (a, b, c, i, k) => lu.push([a, b, c, 0.17, ['#ffe2a0', '#ff8fc0', '#ffffff', '#ffd257'][(i + k) % 4], 6]));
    const C = COLORES; porLosArcos((a, b, c, i, k) => foco(m, a, b, c, 0.2, C[(i + k) % C.length], k + 1)); POZ.forEach((_, k) => porElLabio(k, 1.05, (a, b, c, i) => foco(m, a, b, c, 0.2, C[(i + k) % C.length], TOCA[k])));
    enLosPilares(m, [[ROJOV, OROV, X], [X, PINO_, OROV]]);
    if (nuevo) { for (let a = 0; a < 5; a++) { const [p, q, r] = enPuente((a + 0.5) / 5, 2.2, -1.6); x.golpes.push([p, q, r, 4.4, a + 1]); } POZ.forEach((p, k) => { const [u, w] = enBorde_(p, Math.PI / 2, 0.4); x.golpes.push([u, agua_(p, w) + 0.3, w, 2.4 + p.rx * 0.9, TOCA[k]]); }); }
    const [ax, az, s] = COPAS_[2], y = altura(ax, az) + 10.5 * s; estrella(x.oro, 1.7, 0.74, 0.46, { x: ax + 0.6 * s, y, z: az + 0.6 }); x.halos.push([ax + 0.6 * s, y, az + 1.2, 6]); x.rayos.push([ax + 0.6 * s, y, az + 1.4, 6]);
  },
  // Semana Santa: las pozas se aquietan bajo alfombras de flores moradas y blancas. De Ramos al miércoles, palmas por el camino; Jueves y Viernes, la alfombra de aserrín, los paños morados y nada que se mueva.
  santa(m, _lu, _x, { calla }) {
    const J = [{ centro: '#ffd23f', a: ['#6d3fa6', '#b48ae0'], b: ['#e76aa8', '#fbf4e2'], fondo: '#fbf4e2' }, { centro: '#ffd23f', a: ['#fbf4e2', '#f3b7d3'], b: ['#6d3fa6', '#b48ae0'], fondo: '#8c5cc4' }];
    POZ.forEach((_, k) => { if (k) alfombraDeAgua(m, k, J[k % 2], 0.76); }); enLosPilares(m, calla ? [[MORA, MORO, X]] : [[MORA, X, MORO], [MORO, X, MORA]]);
    if (calla) alfombra(m); else porElCamino(7.4, true, (a, b, c, i) => palmon(m, a, b - 0.1, c, i % 2 ? 0.4 : Math.PI - 0.4, 0.62));
  },
  // Pascua: todo blanco. Flores blancas bajan por el agua, y el río de flores amanece blanco y amarillo.
  pascua(m) { const F = ['#fffaf0', '#ffffff', '#ffe27a', '#ffd9e6'], az = semilla(14); porLaColada(300, az, (a, b, c, i) => flor(m, a, b + 0.42, c, 0.42 + az() * 0.3, F[i % 4], i)); enLosPilares(m, [[X, OROV, '#fff0cf']]); porLaBaranda(30, 0.95, (a, b, c, i) => flor(m, a, b, c - 0.3, 0.42, F[i % 4], i)); },
  // Agosto: la regata. Los barquitos de papel bajan de poza en poza; papel picado en el puente y banderines de copa en copa.
  agosto(m) {
    const P = [NAR, AGUA, OROV, ROSA], L = [NAR, AGUA, OROV, ROSA, X]; porLaBaranda(19, 0.7, (a, b, c, i, ry) => con(m, 0.7, () => m.pon(HOJA, L[i % 5], { x: a, y: b, z: c, ry, s: 1.32, sy: 1.6 })));
    for (let i = 0; i < COPAS_.length - 1; i++) { const [a, b] = [COPAS_[i], COPAS_[i + 1]].map(([x, z, s]) => [x + 0.6 * s, altura(x, z) + 4.5 * s, z + 1.6 * s]); hilera(m, [a, b, 1.1], 1.15, (x, y, z, k) => con(m, 0.7, () => m.pon(PICO, P[k % 4], { x, y, z, s: 1.25 }))); }
    porElCamino(6.6, 2, (a, b, c, i) => { m.cil(0.06, 0.08, 2.5, '#fff1da', { x: a, y: b + 1.2, z: c, n: 5 }).esfera(0.13, '#ffce5a', { x: a, y: b + 2.5, z: c, n: 6 }); con(m, 0.7, () => m.pon(PICO, P[i % 4], { x: a + 0.52, y: b + 2.38, z: c, s: 0.95, rz: 1.2 }).pon(PICO, P[(i + 1) % 4], { x: a + 0.5, y: b + 1.72, z: c, s: 0.8, rz: 1.2 })); });
  },
  // Septiembre: farolitos azules, blancos y tibios que bajan por el agua; otros cuelgan de los maquilishuats, como fruta, y por la orilla del camino.
  patria(m, lu) {
    const F = ['#5b9bff', '#ffffff', '#ffc25a']; COPAS_.forEach(([x, z, s], k) => { const y = altura(x, z); [-2.7, -1.2, 0.4, 1.9, 3.3].forEach((u, i) => { const h = y + (3.1 + (i % 2) * 0.75) * s, a = x + (u + 0.3) * s, c = z + (2.6 - Math.abs(u) * 0.25) * s; m.cil(0.03, 0.03, 1.5 * s, '#6b4a33', { x: a, y: h + 1.1 * s, z: c, n: 4 }); farolito(m, lu, a, h, c, F[(i + k) % 3], i, 1.35 * s); }); });
    porLaBaranda(24, 0.7, (a, b, c, i, ry) => con(m, 0.7, () => m.pon(PICO, i % 2 ? AZU : X, { x: a, y: b, z: c, ry, s: 1.12 }))); enLosPilares(m, [[X, AZU, AZU]], true);
    orillas_(7.6, (a, b, c, i) => { const h = i % 2 ? 1.5 : 1.05; m.cil(0.05, 0.07, h, '#a8703f', { x: a, y: b + h / 2, z: c, n: 5 }); farolito(m, lu, a, b + h + 0.36, c, F[i % 3], i, 0.95); });
  },
  // Los difuntos: por donde un día bajó la lava, baja un río de cempasúchil con sus velas. Velitas en guacal por el agua, ayotes en el camino y papel picado morado.
  difuntos(m, lu) {
    const F = [CEMPA, '#ffd23f', '#ef7d22', CEMPA, '#f8b13a', '#e8611c'], P = [MORA, CEMPA, ROSA, X], az = semilla(9);
    porLaColada(620, az, (a, b, c, i) => con(m, 7, () => m.pon(new T.IcosahedronGeometry(0.5 + az() * 0.36, 0), F[i % 6], { x: a, y: b + 0.42 + az() * 0.2, z: c, rx: i, ry: i * 1.7, sy: 0.8 })));
    const V = []; porLaColada(900, semilla(23), (a, b, c, _i, q) => { if (q < 0.5 || V.some(([x, z]) => Math.hypot(x - a, z - c) < 2.5) || V.length > 52) return; V.push([a, c]); vela(m, a, b + 0.5, c, 1.7); lu.push([a, b + 2, c + 0.4, 0.05, '#ffa23c', 46]); });
    porLaBaranda(19, 0.7, (a, b, c, i, ry) => con(m, 0.7, () => m.pon(HOJA, P[i % 4], { x: a, y: b, z: c, ry, s: 1.32, sy: 1.6 }))); porElCamino(6.4, false, (a, b, c, i) => ayote(m, lu, a, b - 0.05, c, i % 2 ? 0.3 : -0.1, 0.62));
  },
  // La meta: flores de luz bajan por el agua, el puente y las pozas se encienden de oro de abajo arriba, y los maquilishuats sueltan sus pétalos.
  meta(m, _lu, x, { de }) { if (de) { x.grupo.push(loQueBaja_('meta')); return; } const G = ['#ffcf6a', '#fff0b8', '#ff9a4a']; porLosArcos((a, b, c, i, k) => foco(m, a, b, c, 0.2, G[i % 3], k + 1)); POZ.forEach((_, k) => porElLabio(k, 1.05, (a, b, c, i) => foco(m, a, b, c, 0.2, G[i % 3], TOCA[k]))); enLosPilares(m, [[X, NAR, OROV], [OROV, X, NAR]]); x.grupo.push(petalos(240)); },
};
let loQueBaja_ = null;
/** De febrero a abril florece de verdad el maquilishuat, y caen tres veces más pétalos que el resto del año. */
const FLOREAN = (dia) => ['02', '03', '04'].includes((dia.hoy ?? '').slice(5, 7));
export function fiestasDelVolcan() {
  const G = new T.Group(); let puesta = null, nuevo = '', de = '', desde = null, bajan = [];
  const tela = mate({ side: T.DoubleSide, uniforms: { uCalla: CALLA, uDoce: DOCE } }, { cabezaV: 'attribute float hueso; varying float vH, vEn; uniform float uReloj, uCalla, uDoce;',
    // hueso: hasta 1.5, tela que se mece; 3, con luz de noche; 6 y centésimas, foco con su campanada; 7, flor alumbrada por las velas.
    vertice: `vH = hueso; vEn = 0.; if (hueso > 0. && hueso < 1.5) { float f = uReloj*1.35 - position.x*.5 + position.y*.7 + position.z*.3, k = hueso*hueso*(1. - .8*uCalla); transformed += normal*k*.17*(1. + sin(f)); transformed.x += k*(.12 + .09*sin(f + 1.7)); transformed.y += k*.05*sin(f + .8); } else if (hueso > 5.9 && hueso < 6.5) vEn = clamp((uDoce - (hueso - 6.)*100.)*3., 0., 1.);`,
    cabeza: 'varying float vH, vEn; uniform float uReloj;', color: 'if (vH > 0. && vH < 1.5) diffuseColor.rgb *= 1. + .13*vH*sin(vMundo.x*2.6 + vMundo.y*.9 + uReloj*1.3); if (vH > 5.9 && vH < 6.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.,.80,.34), vEn);',
    brillo: 'if (vH > 6.5) outgoingLight += diffuseColor.rgb*vec3(1.,.62,.30)*uNoche*(.34 + .22*sin(vMundo.x*1.9 + vMundo.z*1.3)*sin(uReloj*.9 + vMundo.y)); else if (vH > 5.9) outgoingLight = mix(outgoingLight, diffuseColor.rgb*(1.2 + .35*sin(uReloj*2.1 + vMundo.x*3.7 + vMundo.y*5.1)) + vec3(.12)*vEn, uNoche); else if (vH > 2.5) outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1.22,1.02,.78) + vec3(.10,.03,0.), uNoche); else outgoingLight += diffuseColor.rgb*vec3(1.,.78,.56)*uNoche*.34;' });
  loQueBaja_ = (q) => { const o = loQueBaja(q, tela); bajan.push(o); return o; };
  const suelta = () => { bajan = []; for (const o of [...G.children]) { o.traverse((h) => { h.geometry?.dispose(); if (h.material && h.material !== tela) h.material.dispose(); }); G.remove(o); } };
  const arma = (nombre, q) => {
    const m = new Modelo(), oro = new Modelo(), lu = [], x = { oro, halos: [], rayos: [], golpes: [], grupo: [] }; m.detalle = 0.8; m.hueso = 0; ARMA[nombre](m, lu, x, q); const g = new T.Group();
    if (m.partes.length) { const o = new T.Mesh(m.geometria(), tela); o.receiveShadow = true; g.add(o); } if (oro.partes.length) g.add(new T.Mesh(oro.geometria(), oroVivo())); if (lu.length) g.add(luces(lu)); if (x.halos.length) g.add(halos(x.halos, '#ffc860', 0.6)); if (x.rayos.length) g.add(destellos(x.rayos)); if (x.golpes.length) g.add(golpes(x.golpes)); if (x.grupo.length) g.add(...x.grupo);
    if (OFICIO[nombre] && !(q.meta && nombre !== 'meta') && !(nombre === 'meta' && q.de)) g.add(loQueBaja_(nombre)); g.traverse((h) => h.layers.set(1)); return g;
  };
  return Object.assign(G, {
    pon(dia) {
      const q = fiestaDeIslas(dia), clave = `${q.de}|${q.meta}|${q.calla}|${Boolean(q.nuevo)}|${FLOREAN(dia)}`; nuevo = q.nuevo; if (clave === puesta) return; puesta = clave; suelta(); de = q.meta ? 'meta' : q.de; desde = null; CALLA.value = q.calla ? 1 : 0; if (q.de) G.add(arma(q.de, q)); if (q.meta) G.add(arma('meta', q)); else if (FLOREAN(dia)) G.add(petalos(260, 1.7));
    },
    /** `doce`, los segundos desde las doce de la noche del 31, negativos antes: una campanada cada tres segundos. */
    mueve(reloj, doce) {
      if (nuevo) DOCE.value = nuevo === '01-01' && !(doce >= 0 && doce < 60) ? 40 : doce / 3 + 1; else if (de === 'meta') { desde ??= reloj; DOCE.value = Math.max(0, reloj - Math.min(desde, reloj)) + 1; } else DOCE.value = -99;
      for (const o of bajan) o.userData.mueve(reloj);
    },
  });
}
