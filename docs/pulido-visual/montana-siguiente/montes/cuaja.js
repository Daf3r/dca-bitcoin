// ── El cuerpo esculpido, hecho malla (borradores de la primera). Se cose en camino.js, detrás de lo común. ──
/** Cuaja una función de distancia en una malla: cubos de `h` metros, y solo cerca de la superficie. `flojo`: cuánto puede mentir la distancia. */
/** El cuerpo ya cocido (`cuece.mjs`): esculpirlo al abrir costaba seis segundos y siete de cada diez triángulos sobraban. Aquí solo se lee. */
const COCIDO = '/*COCIDO*/'.split(' ');
/** La malla cocida número `k` (0, la peña; 1, quienes viven solo aquí; 2, los demás), o `null`. Puntos en pasos de `paso`, normales y color en un octeto por cifra. */
function cocidoDe(k) {
  if (!COCIDO[k]) return null; if (COCIDO[k][0] === '~') return desaprieta(COCIDO[k].slice(1)); const b = Uint8Array.from(atob(COCIDO[k]), (c) => c.charCodeAt(0)), [n, m, color, fino] = new Uint32Array(b.buffer.slice(0, 16)), P = [], N = [], C = [], I = []; let i = 16, a = 0;
  const lee = () => { let v = 0, s = 0, q; do { q = b[i++]; v += (q & 127) * 2 ** s; s += 7; } while (q & 128); return v % 2 ? -(v + 1) / 2 : v / 2; };
  for (let e = 0; e < 3; e++) { a = 0; for (let j = 0; j < n; j++) P[j * 3 + e] = (a += lee()) / fino; } for (let j = 0; j < n * 3; j++) N.push(((b[i++] << 24) >> 24) / 127);
  if (color) for (let j = 0; j < n * 3; j++) C.push((b[i++] / 255) ** 2); a = 0; for (let j = 0; j < m; j++) I.push((a += lee())); return { P, N, C, I, borde: color - 1 }; // los primeros `borde` llevan contorno
}
/**
 * Lo mismo, apretado (`cuece.mjs: aprieta`): cada triángulo se descubre desde la orilla de otro, cada punto se adivina por el rombo que forma con sus vecinos
 * y cada normal, por la de sus caras; en el archivo va solo lo que falta para acertar, con un codificador aritmético. Unos 3.5 octetos por punto en vez de 13.
 */
function desaprieta(t) {
  const b = Uint8Array.from(atob(t), (c) => c.charCodeAt(0)), [n, m, finos] = new Uint32Array(b.buffer.slice(0, 12)), fino = finos & 255, gira = finos >> 8, L = new Int32Array(n * 3), Q = new Int32Array(n * 2), I = [], M = new Uint16Array(9 * 64).fill(1024); let i = 12, rango = 0xffffffff, cifra = 0, hay = 0;
  for (let j = 0; j < 5; j++) cifra = ((cifra << 8) | b[i++]) >>> 0;
  const bit = (k) => { const c = (rango >>> 11) * M[k]; let r = 0; if (cifra < c) { rango = c; M[k] += (2048 - M[k]) >> 4; } else { cifra = (cifra - c) >>> 0; rango = (rango - c) >>> 0; M[k] -= M[k] >> 4; r = 1; } while (rango < 0x1000000) { rango = (rango << 8) >>> 0; cifra = ((cifra << 8) | b[i++]) >>> 0; } return r; };
  const lee = (k) => { let g = 0, v = 1; k *= 64; while (bit(k + g)) g++; for (let j = g - 1; j >= 0; j--) v = v * 2 + bit(k + 20 + (j === g - 1 ? g : 20 + j)); return v - 1; }, conSigno = (k) => { const v = lee(k); return v % 2 ? -(v + 1) / 2 : v / 2; };
  recorre(n, m, I, (a, b1, c) => { for (let e = 0; e < 3; e++) L[hay * 3 + e] = (a < 0 ? (hay ? L[hay * 3 - 3 + e] : 0) : L[a * 3 + e] + L[b1 * 3 + e] - L[c * 3 + e]) + conSigno(e); return hay++; }, (k) => lee(k), () => hay);
  const N = adivina(L, I, n), A = []; for (let j = 0; j < n; j++) { const [u, v] = octaedro(N, j, gira); Q[j * 2] = u + conSigno(6); Q[j * 2 + 1] = v + conSigno(7); let x = Q[j * 2] / gira, y = Q[j * 2 + 1] / gira; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const p = x; x = (1 - Math.abs(y)) * (p < 0 ? -1 : 1); y = (1 - Math.abs(p)) * (y < 0 ? -1 : 1); } const l = Math.sqrt(x * x + y * y + z * z); A.push(x / l, y / l, z / l); }
  return { P: Array.from(L, (q) => q / fino), N: A, I };
}
/** Da la vuelta a la malla, de orilla en orilla, igual al guardarla que al leerla. `nuevo(p, q, c)`: un punto que aún no estaba; `dice(k, …)`: qué toca en esa orilla. */
function recorre(n, m, I, nuevo, dice, cuantos) {
  const sig = new Int32Array(n), ant = new Int32Array(n), hechas = new Set(), pila = [];
  const pon = (a, b, c) => { I.push(a, b, c); for (const [u, v, w] of [[c, a, b], [b, c, a], [a, b, c]]) { hechas.add(u * 65536 + v); if (!hechas.has(v * 65536 + u)) { sig[u] = v; ant[v] = u; pila.push([u, v, w]); } } };
  while (I.length < m) {
    if (!pila.length) { const t = []; for (let e = 0; e < 3; e++) { const r = dice(5, null, t); t.push(r ? cuantos() - r : nuevo(-1)); } pon(...t); continue; }
    const [p, q, c] = pila.pop(); if (hechas.has(q * 65536 + p)) continue;
    const s = dice(3, [p, q, sig[q], ant[p]]); if (s === 3) continue; // 0, punto nuevo; 1 y 2, el vecino de un lado y el del otro; 3, aquí se acaba la malla; lo demás, uno de antes
    pon(q, p, s === 0 ? nuevo(p, q, c) : s === 1 ? sig[q] : s === 2 ? ant[p] : cuantos() - (s - 3));
  }
}
/** La normal de cada punto por las caras que lo tocan. Solo sumas, productos y raíces: da igual en cualquier navegador. */
function adivina(L, I, n) { const N = new Float64Array(n * 3); for (let i = 0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = L[b] - L[a], uy = L[b + 1] - L[a + 1], uz = L[b + 2] - L[a + 2], vx = L[c] - L[a], vy = L[c + 1] - L[a + 1], vz = L[c + 2] - L[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(Math.sqrt(x * x + y * y + z * z)) || 1; for (const k of [a, b, c]) { N[k] += x / l; N[k + 1] += y / l; N[k + 2] += z / l; } } return N; }
/** Una dirección en dos cifras de -g a g. */
function octaedro(N, j, g) { let x = N[j * 3], y = N[j * 3 + 1]; const z = N[j * 3 + 2], s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; if (z < 0) { const p = x; x = (1 - Math.abs(y)) * (p < 0 ? -1 : 1); y = (1 - Math.abs(p)) * (y < 0 ? -1 : 1); } return [Math.round(x * g), Math.round(y * g)]; }
function cuaja(f, [x0, y0, z0, x1, y1, z1], h, flojo = 1.7, cual = 0) {
  const hecho = cocidoDe(cual); if (hecho) return hecho;
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, V = new Float32Array(nx * ny * nz).fill(9), B = 6, D = Math.sqrt(3) * (B / 2 + 1) * h * flojo, id = (i, j, k) => (k * ny + j) * nx + i;
  for (let c = 0; c < nz; c += B) for (let b = 0; b < ny; b += B) for (let a = 0; a < nx; a += B) {
    const m = f(x0 + (a + B / 2) * h, y0 + (b + B / 2) * h, z0 + (c + B / 2) * h), lejos = Math.abs(m) > D;
    for (let k = c; k < Math.min(nz, c + B); k++) for (let j = b; j < Math.min(ny, b + B); j++) for (let i = a; i < Math.min(nx, a + B); i++) V[id(i, j, k)] = lejos ? Math.sign(m) * 9 : f(x0 + i * h, y0 + j * h, z0 + k * h);
  }
  const P = [], I = [], en = new Int32Array(nx * ny * nz).fill(-1), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = [0, 1, 2, 3, 4, 5, 6, 7].map((q) => V[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]); let n = 0, m = 0; for (const q of v) if (q < 0) m++; if (!m || m === 8) continue;
    const s = [0, 0, 0]; for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); for (let e = 0; e < 3; e++) s[e] += ((a >> e) & 1) + t * (((b >> e) & 1) - ((a >> e) & 1)); n++; }
    en[id(i, j, k)] = P.length / 3; P.push(x0 + (i + s[0] / n) * h, y0 + (j + s[1] / n) * h, z0 + (k + s[2] / n) * h);
  }
  const cara = (a, b, c, d, al) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (al) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = V[id(i, j, k)] < 0;
    if (o !== V[id(i + 1, j, k)] < 0) cara(en[id(i, j - 1, k - 1)], en[id(i, j, k - 1)], en[id(i, j, k)], en[id(i, j - 1, k)], o);
    if (o !== V[id(i, j + 1, k)] < 0) cara(en[id(i - 1, j, k - 1)], en[id(i - 1, j, k)], en[id(i, j, k)], en[id(i, j, k - 1)], o);
    if (o !== V[id(i, j, k + 1)] < 0) cara(en[id(i - 1, j - 1, k)], en[id(i, j - 1, k)], en[id(i, j, k)], en[id(i - 1, j, k)], o);
  }
  // Cada punto se acerca a la superficie, y su normal sale de ella.
  const N = [], e = h * 0.35, g = (x, y, z) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l, l / (2 * e)]; };
  for (let i = 0; i < P.length; i += 3) { let q; for (let v = 0; v < 2; v++) { q = g(P[i], P[i + 1], P[i + 2]); const d = Math.max(-0.4 * h, Math.min(0.4 * h, f(P[i], P[i + 1], P[i + 2]) / Math.max(0.6, q[3]))); for (let u = 0; u < 3; u++) P[i + u] -= q[u] * d; } N.push(q[0], q[1], q[2]); }
  globalThis.CUAJADO?.({ P, N, I }, cual, h); return { P, N, I };
}
/** El cuerpo con el camino cavado: por arriba se le quita la peña que estorba; por abajo, su repisa. `medio`: medio ancho del camino. */
function conRepisa(f, { medio = 1.75, alto = 5, grueso = 2.1, quieta = null, baja = 0.12 } = {}) {
  const lado = 4, R = new Map(), clave = (a, b) => a * 4096 + b;
  camino.forEach((c, i) => { if (c.que !== 'rama') return; const n = camino[Math.min(camino.length - 1, i + 1)].p; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const k = clave(Math.floor(c.p.x / lado) + a, Math.floor(c.p.z / lado) + b); if (!R.has(k)) R.set(k, []); R.get(k).push([c.p, n]); } });
  const suma = (a, b, k) => { const h = tope(0.5 + (0.5 * (b - a)) / k); return mezcla(b, a, h) - k * h * (1 - h); };
  return (x, y, z) => {
    let d = f(x, y, z); if (d > 8) return d;
    const l = R.get(clave(Math.floor(x / lado), Math.floor(z / lado))); let hueco = 99, repisa = 99;
    if (l) for (const [a, b] of l) {
      if (y < a.y - 6 || y > a.y + alto + 3) continue;
      const ex = b.x - a.x, ez = b.z - a.z, t = tope(((x - a.x) * ex + (z - a.z) * ez) / (ex * ex + ez * ez || 1)), h = Math.hypot(x - a.x - ex * t, z - a.z - ez * t), v = y - (a.y + (b.y - a.y) * t) + baja;
      hueco = Math.min(hueco, Math.max(h - medio - 0.35, -v, v - alto)); repisa = Math.min(repisa, Math.max(h - medio + Math.max(0, -v) * 0.62, v, -v - grueso));
    }
    for (const [o, r, a = 6, base = true] of quieta ?? []) { const h = Math.hypot((x - o.x) / 1.25, z - o.z), v = y - o.y; hueco = Math.min(hueco, Math.max(h - r, -v, v - a)); if (base) repisa = Math.min(repisa, Math.max(h - r + Math.max(0, -v) * 0.75, v, -v - r * 1.1)); }
    if (hueco < 8) d = -suma(-d, hueco, 0.5);
    return repisa < 8 ? suma(d, repisa, 0.7) : d;
  };
}
/** Una malla con sus datos por punto. `dato(x, y, z, i)` da cuatro números; `echa`, piezas de `Modelo` que van en la misma malla: [geometría, dato]. */
function mallaCon({ P, N, I }, dato, material, echa = []) {
  const D = [], C = new Array(P.length).fill(1); for (let i = 0; i < P.length; i += 3) D.push(...dato(P[i], P[i + 1], P[i + 2], N[i], N[i + 1], N[i + 2]));
  for (const [g, d] of echa) { const b = P.length / 3, A = g.attributes; for (let i = 0; i < A.position.count; i++) { const x = A.position.getX(i), y = A.position.getY(i), z = A.position.getZ(i); P.push(x, y, z); N.push(A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)); C.push(A.color.getX(i), A.color.getY(i), A.color.getZ(i)); D.push(...(typeof d === 'function' ? d(x, y, z, A.hueso?.getX(i) ?? 0) : d)); } for (const i of g.index.array) I.push(b + i); }
  const g = new T.BufferGeometry(); for (const [k, q, n] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['dato', D, 4]]) g.setAttribute(k, new T.Float32BufferAttribute(q, n)); g.setIndex(I);
  const o = new T.Mesh(g, material); o.castShadow = o.receiveShadow = true; return o;
}
/** Cuántos metros de camino lleva «Tú» cuando va por esa altura: con eso se prende cada cosa de la montaña. */
const alturasDe = (() => { let t = null; return (y) => { t ??= camino.map((c, i) => [c.p.y, largos[i]]).reduce((l, q) => (l.length && q[0] <= l.at(-1)[0] ? l : [...l, q]), []); let i = 0; while (i < t.length - 1 && t[i + 1][0] < y) i++; const a = t[i], b = t[Math.min(t.length - 1, i + 1)]; return mezcla(a[1], b[1], tope((y - a[0]) / (b[0] - a[0] || 1))); }; })();
/** El camino cavado en la roca: losas que se encienden, su bordillo, y del lado de afuera una baranda de postes y cuerda. Desde `grada` de pendiente (unos 22°) son gradas de verdad: cada losa a nivel, con su contrahuella. */
function andador(m, tr, { losa, borde, poste = '#6e4026', cuerda = '#ecd9a8', cada = 2.7, medio = 1.02, grada = 0.42, canto = 0.2, alza = 0.12, juntas = null, salvo = null, prende = false }) {
  const az = semilla(29 + tr[0]), [a, b] = tr, L = largoDe(tr), n = Math.round(L / (juntas ? (m.detalle < 1 ? 1.5 : 1) : m.detalle < 1 ? 1.08 : 0.72)), ej = (t) => camino[Math.min(b, Math.round(mezcla(a, b, t)))];
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = ej(t), ry = Math.atan2(q.t.x, q.t.z), cu = sube(q, Math.round(mezcla(a, b, t))), [x, y, z] = enTramo(tr, t, 0, 0.14); if (salvo && Math.hypot(x - salvo[0], z - salvo[1]) < salvo[2]) continue;
    const es = Math.abs(cu) > grada, rx = es ? 0 : -Math.atan(cu), gira = (az() - 0.5) * 0.06, al = es ? 0.36 + Math.abs(cu) * 0.6 : 0.36;
    m.hueso = LOSA(mezcla(largos[a], largos[b], t));
    if (juntas && !es) { // Losas de verdad, trabadas: tres por hilera (dos en la versión ligera), pegadas, con la junta cambiada de una a otra, y debajo su cama.
      const P = m.detalle < 1 ? (i % 2 ? [0, 0.42, 1] : [0, 0.6, 1]) : i % 2 ? [0, 0.3, 0.68, 1] : [0, 0.4, 0.72, 1], d = L / n; for (let k = 1; k < P.length; k++) { const u = medio * (P[k] + P[k - 1] - 1), w = 2 * medio * (P[k] - P[k - 1]); m.pon(piedra(Math.round((w - 0.05) * 100) / 100, 0.3, Math.round((d - 0.04) * 100) / 100, 0.04, false, true), losa[Math.floor(az() * losa.length)], { x: x + u * Math.cos(ry), y: y + alza - 0.15 + (az() - 0.5) * 0.03, z: z - u * Math.sin(ry), ry, rx }); }
      m.hueso = 0; m.caja(medio * 2 + 0.1, 0.1, d * 1.3, juntas, { x, y: y + alza - 0.12, z, ry, rx });
    } else m.pon(piedra(medio * 2, Math.round(al * 10) / 10, es ? 0.78 : m.detalle < 1 ? 1 : 0.66, es ? 0.035 : 0.06, false, true), losa[Math.floor(az() * losa.length)], { x, y: y + alza - Math.round(al * 10) / 20, z, ry: ry + (es ? 0 : gira), rx });
    m.hueso = prende ? LOSA(mezcla(largos[a], largos[b], t)) : 0; if (juntas || i % 2 === 0 || es) for (const l of [-1, 1]) { const [u, v, w] = enTramo(tr, t, (medio + 0.16) * l, canto); m.pon(piedra(0.34, 0.62, juntas && !es ? Math.round(L / n * 97) / 100 : es ? 0.7 : m.detalle < 1 ? 2.1 : 1.4, 0.08, false, true), borde[(i + l + 6) % borde.length], { x: u, y: v, z: w, ry, rx }); }
    m.hueso = 0;
  }
  if (!poste) return;
  // La baranda va por fuera: del lado que mira al valle.
  const k = Math.max(1, Math.round(L / cada)); let P = [];
  for (let i = 0; i <= k; i++) { const q = ej(i / k), l = q.w.z >= 0 ? 1 : -1, p = enTramo(tr, i / k, l * (medio + 0.22), 0); m.cil(0.1, 0.12, 1.3, poste, { x: p[0], y: p[1] + 0.72, z: p[2], n: 5, abierto: true }); if (P.length && Math.hypot(P.at(-1)[0] - p[0], P.at(-1)[2] - p[2]) > cada * 1.7) { if (P.length > 2) m.tubo(P, 0.06, cuerda, { n: 3, tramos: P.length * 2, tapas: false }); P = []; } P.push([p[0], p[1] + 1.2, p[2]]); }
  if (P.length > 1) m.tubo(P, 0.06, cuerda, { n: 3, tramos: P.length * 2, tapas: false });
}
/** Un pino sencillo, con o sin nieve. */
function pinito(m, x, y, z, s, az, nieve = 0) {
  const T1 = nieve ? ['#3f7d72', '#dceaf0'] : ['#1f5c46', '#4a9a5a'], g = az() * 6;
  m.cil(0.12 * s, 0.17 * s, 1 * s, '#5b3b28', { x, y: y + 0.3 * s, z, n: 3, abierto: true });
  for (const [r, h, u] of [[1.05, 1.5, 1], [0.82, 1.35, 1.8], [0.55, 1.2, 2.6]]) m.pon(new T.ConeGeometry(r * s, h * s, 6, 1, true), T1, { x, y: y + u * s, z, ry: g + u });
}
/** La roca de caras grandes: `P`, el punto; `fn`, la cara de verdad. Da el color de la piedra. Los `+ .5` y `+ .37` sacan el corte de las caras verticales: justo ahí, el redondeo saltaba de un pixel a otro y las llenaba de puntitos. */
const PENASCO = `/*LASCAS*/
vec3 penasco(vec3 P, vec3 fn, vec3 hondo, vec3 medio, vec3 claro){
  float an = floor(atan(fn.x, fn.z)*1.6 + .5)/1.6; vec2 tg = vec2(cos(an), -sin(an)); float uu = dot(P.xz, tg), ca = floor(an*3.2 + .5)*7.3 + floor(fn.y*1.4 + .37)*3.1, rota = smoothstep(.50, .64, ruido(P.xy*vec2(.10, .13) + 5.));
  vec3 g3 = lascas(vec2(uu*.19 + ca, P.y*.11 + ca)), g4 = lascas(vec2(uu*.66 - ca, P.y*.36 + 3.*ca));
  vec3 c = mix(hondo, medio, .35 + .65*g3.y); c = mix(c, mix(hondo, claro, g4.y), .18 + .40*rota);
  c *= .80 + .20*smoothstep(.0, .06, g3.z); c *= 1. - rota*.16*smoothstep(.09, .0, g4.z);
  return c*mix(vec3(.60,.66,.86), vec3(1.26,1.18,1.06), smoothstep(-.35, .8, fn.x*.62 + fn.z*.38 + fn.y*.2 + (azar1(vec2(ca, 3.)) - .5)*.25)); }`;
const BULTO = `vec3 bulto(vec3 P, vec3 fn){ float an = floor(atan(fn.x, fn.z)*1.6 + .5)/1.6; vec2 tg = vec2(cos(an), -sin(an)); float uu = dot(P.xz, tg), ca = floor(an*3.2 + .5)*7.3 + floor(fn.y*1.4 + .37)*3.1; vec3 a = lascas(vec2(uu*.19 + ca, P.y*.11 + ca)), b = lascas(vec2(uu*.66 - ca, P.y*.36 + 3.*ca)); return vec3(tg.x, 0., tg.y)*((a.x - .5)*.9 + (b.x - .5)*.4) + vec3(0., (a.y - .5)*.6 + (b.y - .5)*.3, 0.); }`;
/** El principio de todos los cuerpos: el punto, la cara de verdad y los ruidos. */
const CARA_VIVA = `vec3 P = vMundo, fn = normalize(cross(dFdx(vMundo), dFdy(vMundo))); if (dot(fn, cameraPosition - vMundo) < 0.) fn = -fn; float hn = ruido(P.xz*.31 + P.y*.17), hf = ruido(P.xz*1.3 + P.y*.9);
  vec3 pasto = mix(vec3(.085,.250,.050), vec3(.270,.470,.090), ruido(P.xz*1.1)*.55 + ruido(P.zx*3.3)*.45);`;
/** La luna en las caras que la miran. */
const LUNA = `outgoingLight += diffuseColor.rgb*vec3(.16,.24,.42)*uNoche*max(dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), normalize(vec3(.8,.5,.3))), 0.);`;
