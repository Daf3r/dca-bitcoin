// @ts-check
// (490) El detalle que no cabe en un punto de la pantalla. Desde la portada un osito mide sesenta puntos de alto y tiene veinte mil triángulos: casi
// todos son más pequeños que un punto y la gráfica los calcula igual. Aquí se prepara, para cada pieza del valle en 3D, otra lista de triángulos
// sobre sus mismos vértices que no se aparta de la forma más de lo que se le pide. Quién la usa y cuándo lo decide valle3d/fuente/detalle.js.
// Tarda unos segundos en total, así que va en un hilo aparte (este mismo archivo, abierto como `Worker`): la escena no pierde un cuadro.

/** @typedef {{ pos: ArrayLike<number>, indice?: ArrayLike<number> | null, nor?: ArrayLike<number>, col?: ArrayLike<number>, cw?: number, ck?: number, si?: ArrayLike<number>, sw?: ArrayLike<number>, otras?: [ArrayLike<number>, number][] }} Pieza */

/** Cuánto pueden diferir dos vértices del mismo sitio para ser el mismo, y cuánto el hueso de dos vecinos para juntarse. */
const IGUAL = { normal: 0.02, color: 0.01, peso: 0.03 }, JUNTA = { peso: 0.3 };

/**
 * Los triángulos que bastan para que la forma no se aparte más de `eps`, o `null` si no merece la pena. Junta vértices vecinos, del más barato al
 * más caro, y siempre se queda con uno de los que ya había: comparte colores, normales y huesos con la entera. Va por piezas sueltas y descansa
 * entre una y otra (`yield`).
 * @param {Pieza} p @param {number} eps @returns {Generator<void, Uint32Array | null, void>}
 */
export function* simplifica({ pos, indice: ix, nor, col, cw = 3, ck = 1, si, sw, otras = [] }, eps) {
  const n = pos.length / 3, m = ix ? ix.length : n, S = new Uint32Array(m), A = new Uint32Array(m); // S: el sitio de cada esquina; A: su vértice

  // ── Los sitios: vértices que están en el mismo punto. Y las caras: de esos, los que además se ven iguales.
  let medida = 1e-6;
  for (let i = 0; i < n * 3; i++) medida = Math.max(medida, Math.abs(pos[i]));
  const fino = 1 / (medida * 2e-5), tam = 1 << Math.ceil(Math.log2(n * 2)), tabla = new Int32Array(tam).fill(-1), sitio = new Int32Array(n), cara = new Int32Array(n), sigue = new Int32Array(n).fill(-1);
  const iguales = (a, b) => {
    if (nor) for (let j = 0; j < 3; j++) if (Math.abs(nor[a * 3 + j] - nor[b * 3 + j]) > IGUAL.normal) return false;
    if (col) for (let j = 0; j < 3; j++) if (Math.abs(col[a * cw + j] - col[b * cw + j]) * ck > IGUAL.color) return false;
    if (si && sw) for (let j = 0; j < 4; j++) if (si[a * 4 + j] !== si[b * 4 + j] || Math.abs(sw[a * 4 + j] - sw[b * 4 + j]) > IGUAL.peso) return false;
    for (const [q, w] of otras) for (let j = 0; j < w; j++) if (Math.abs(q[a * w + j] - q[b * w + j]) > 0.02) return false;
    return true;
  };
  for (let i = 0; i < n; i++) {
    const x = Math.round(pos[i * 3] * fino), y = Math.round(pos[i * 3 + 1] * fino), z = Math.round(pos[i * 3 + 2] * fino);
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (tam - 1), q = -1;
    for (;; h = (h + 1) & (tam - 1)) {
      q = tabla[h];
      if (q < 0) { tabla[h] = i; break; }
      if (Math.round(pos[q * 3] * fino) === x && Math.round(pos[q * 3 + 1] * fino) === y && Math.round(pos[q * 3 + 2] * fino) === z) break;
    }
    if (q < 0) { sitio[i] = i; cara[i] = i; continue; }
    sitio[i] = q;
    let c = q, u = q;
    for (; c >= 0; u = c, c = sigue[c]) if (iguales(c, i)) break;
    if (c < 0) { sigue[u] = i; cara[i] = i; } else cara[i] = c;
  }
  for (let i = 0; i < m; i++) { const v = ix ? ix[i] : i; A[i] = cara[v]; S[i] = sitio[v]; }
  yield;

  // ── Las piezas sueltas.
  const raiz = new Int32Array(n), de = (a) => { while (raiz[a] !== a) { raiz[a] = raiz[raiz[a]]; a = raiz[a]; } return a; };
  for (let i = 0; i < n; i++) raiz[i] = sitio[i];
  for (let i = 0; i < m; i += 3) { const a = de(S[i]); raiz[de(S[i + 1])] = a; raiz[de(S[i + 2])] = de(a); }
  const nt = m / 3, cuenta = new Int32Array(n), donde = new Int32Array(n), orden = new Int32Array(nt), piezas = [];
  for (let t = 0; t < nt; t++) cuenta[de(S[t * 3])]++;
  for (let i = 0, s = 0; i < n; i++) if (cuenta[i]) { donde[i] = s; piezas.push([s, cuenta[i]]); s += cuenta[i]; }
  for (let t = 0; t < nt; t++) orden[donde[de(S[t * 3])]++] = t;
  yield;

  // Lo que se aparta la forma si un sitio se va a otro: la suma de las distancias a los planos que tocaba, en cuadrado.
  const Q = new Float64Array(n * 11), desde = new Int32Array(n), hay = new Int32Array(n), marca = new Int32Array(n), eps2 = eps * eps;
  let vuelta = 0, quedan = 0, hecho = 0, nx = 0, ny = 0, nz = 0;
  const plano = (v, a, b, c, d, w) => { const o = v * 11; Q[o] += w * a * a; Q[o + 1] += w * a * b; Q[o + 2] += w * a * c; Q[o + 3] += w * a * d; Q[o + 4] += w * b * b; Q[o + 5] += w * b * c; Q[o + 6] += w * b * d; Q[o + 7] += w * c * c; Q[o + 8] += w * c * d; Q[o + 9] += w * d * d; };
  const cuesta = (v, u) => { const o = v * 11, x = pos[u * 3], y = pos[u * 3 + 1], z = pos[u * 3 + 2]; return Math.max(0, x * x * Q[o] + 2 * x * y * Q[o + 1] + 2 * x * z * Q[o + 2] + 2 * x * Q[o + 3] + y * y * Q[o + 4] + 2 * y * z * Q[o + 5] + 2 * y * Q[o + 6] + z * z * Q[o + 7] + 2 * z * Q[o + 8] + Q[o + 9]) / (Q[o + 10] || 1); };
  const normal = (a, b, c) => {
    const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2], ux = pos[b * 3] - ax, uy = pos[b * 3 + 1] - ay, uz = pos[b * 3 + 2] - az, vx = pos[c * 3] - ax, vy = pos[c * 3 + 1] - ay, vz = pos[c * 3 + 2] - az;
    nx = uy * vz - uz * vy; ny = uz * vx - ux * vz; nz = ux * vy - uy * vx;
    return Math.hypot(nx, ny, nz);
  };
  const viva = (t) => S[t * 3] !== S[t * 3 + 1] && S[t * 3 + 1] !== S[t * 3 + 2] && S[t * 3] !== S[t * 3 + 2];

  for (const [s0, nT] of piezas) {
    let tris = orden.subarray(s0, s0 + nT);
    if (nT > 4) {
      let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
      const pts = [];
      vuelta++;
      for (const t of tris) for (let j = 0; j < 3; j++) {
        const p = S[t * 3 + j];
        if (marca[p] === vuelta) continue;
        marca[p] = vuelta;
        pts.push(p);
        const x = pos[p * 3], y = pos[p * 3 + 1], z = pos[p * 3 + 2];
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      }
      // En lo que mide unos pocos puntos, de lado a lado, solo cuenta la silueta.
      const menuda = Math.hypot(x1 - x0, y1 - y0, z1 - z0) < eps * 9;
      let toca = new Int32Array(0);
      const reparte = () => {
        for (const p of pts) hay[p] = 0;
        for (const t of tris) for (let j = 0; j < 3; j++) hay[S[t * 3 + j]]++;
        let s = 0;
        for (const p of pts) { desde[p] = s; s += hay[p]; hay[p] = 0; }
        if (toca.length < s) toca = new Int32Array(s);
        for (const t of tris) for (let j = 0; j < 3; j++) { const p = S[t * 3 + j]; toca[desde[p] + hay[p]++] = t; }
      };
      reparte();
      for (const t of tris) {
        const e = [S[t * 3], S[t * 3 + 1], S[t * 3 + 2]], l = normal(e[0], e[1], e[2]);
        if (l < 1e-14) continue;
        const a = nx / l, b = ny / l, c = nz / l, d = -(a * pos[e[0] * 3] + b * pos[e[0] * 3 + 1] + c * pos[e[0] * 3 + 2]);
        for (const p of e) { plano(p, a, b, c, d, l); Q[p * 11 + 10] += l; }
        // El filo de una hoja: un lado sin vecino, o cuyo vecino es la misma hoja por el otro lado. Tampoco se puede apartar hacia dentro.
        for (let j = 0; j < 3; j++) {
          const p = e[j], q = e[(j + 1) % 3];
          let filo = true;
          for (let k = desde[p]; k < desde[p] + hay[p] && filo; k++) {
            const w = toca[k] * 3;
            if (toca[k] === t || (S[w] !== q && S[w + 1] !== q && S[w + 2] !== q)) continue;
            const lw = normal(S[w], S[w + 1], S[w + 2]);
            if (lw > 1e-14 && (nx * a + ny * b + nz * c) / lw > -0.9) filo = false;
          }
          if (!filo) continue;
          const ux = pos[q * 3] - pos[p * 3], uy = pos[q * 3 + 1] - pos[p * 3 + 1], uz = pos[q * 3 + 2] - pos[p * 3 + 2], A1 = uy * c - uz * b, B1 = uz * a - ux * c, C1 = ux * b - uy * a, L = Math.hypot(A1, B1, C1) || 1;
          const D1 = -(A1 * pos[p * 3] + B1 * pos[p * 3 + 1] + C1 * pos[p * 3 + 2]) / L;
          plano(p, A1 / L, B1 / L, C1 / L, D1, l * 2); plano(q, A1 / L, B1 / L, C1 / L, D1, l * 2);
        }
      }
      /**
       * Si la cara `a` del sitio `v` puede pasar a ser la `b` del sitio `u` sin que cambie cómo le da la luz. En una bola, sí: la luz de `v` es la que
       * sale de mezclar la de sus vecinos. En un muro liso con el canto redondeado, no: la luz del canto se correría por todo el muro. Se compara
       * lo que había en `v` con lo que habría, y cuanto más ancho es lo que toca, más tiene que parecerse.
       */
      const cabe = (v, u, a, b) => {
        if (si && sw && (si[a * 4] !== si[b * 4] || Math.abs(sw[a * 4] - sw[b * 4]) > JUNTA.peso)) return false;
        for (const [q, w] of otras) for (let r = 0; r < w; r++) if (Math.abs(q[a * w + r] - q[b * w + r]) > 0.25) return false;
        const vx = pos[v * 3], vy = pos[v * 3 + 1], vz = pos[v * 3 + 2], dx = vx - pos[u * 3], dy = vy - pos[u * 3 + 1], dz = vz - pos[u * 3 + 2], du = Math.hypot(dx, dy, dz) || 1e-9;
        // El vecino que queda enfrente de `u`, dentro de la misma cara.
        let frente = -1, alza = 0.2, dw = 0, ancho = 0;
        for (let k = desde[v]; k < desde[v] + hay[v]; k++) {
          const t = toca[k] * 3;
          if (A[t] !== a && A[t + 1] !== a && A[t + 2] !== a) continue;
          for (let r = 0; r < 3; r++) {
            const x = S[t + r];
            if (x === v || x === u) continue;
            const ex = pos[x * 3] - vx, ey = pos[x * 3 + 1] - vy, ez = pos[x * 3 + 2] - vz, l = Math.hypot(ex, ey, ez) || 1e-9, c = (ex * dx + ey * dy + ez * dz) / (l * du);
            ancho = Math.max(ancho, l * Math.sqrt(Math.max(0, 1 - c * c)), c > 0 ? l * c : 0);
            if (c > alza) { alza = c; frente = A[t + r]; dw = l; }
          }
        }
        const mide = (du + (frente < 0 ? 0 : dw)) / eps, q = frente < 0 ? 0 : du / (du + dw), o = frente < 0 ? b : frente;
        const chico = Math.min(1, 3.2 / Math.min(mide, Math.max(ancho / eps, 1) + 1.5)); // 1: lo que toca mide un par de puntos
        if (nor) {
          const X = nor[b * 3] * (1 - q) + nor[o * 3] * q, Y = nor[b * 3 + 1] * (1 - q) + nor[o * 3 + 1] * q, Z = nor[b * 3 + 2] * (1 - q) + nor[o * 3 + 2] * q, L = Math.hypot(X, Y, Z) || 1;
          if ((X * nor[a * 3] + Y * nor[a * 3 + 1] + Z * nor[a * 3 + 2]) / L < Math.cos(0.05 + 0.7 * chico * chico)) return false;
        }
        if (col) for (let r = 0; r < 3; r++) if (Math.abs(col[a * cw + r] - col[b * cw + r] * (1 - q) - col[o * cw + r] * q) * ck > 0.02 + 0.12 * chico * chico) return false;
        return true;
      };
      const piso = Math.min(nT, nT > 12 ? 8 : 2);
      for (let pase = 0, vivos = tris.length; pase < 12 && vivos > piso; pase++) {
        if (pase) reparte();
        /** @type {[number, number, number, number, number, number][]} */
        const lista = [];
        for (const v of pts) {
          if (!hay[v]) continue;
          const f = desde[v] + hay[v];
          // Las caras que tiene este sitio: una, si es liso; dos, si está en un canto; más, es una esquina y no se toca.
          let c0 = -1, c1 = -1, esquina = false;
          for (let k = desde[v]; k < f; k++) {
            const t = toca[k] * 3, a = S[t] === v ? A[t] : S[t + 1] === v ? A[t + 1] : A[t + 2];
            if (c0 < 0 || c0 === a) c0 = a; else if (c1 < 0 || c1 === a) c1 = a; else { esquina = true; break; }
          }
          if (esquina) continue;
          let mejor = -1, precio = eps2, m0 = -1, m1 = -1;
          for (let k = desde[v]; k < f; k++) for (let j = 0; j < 3; j++) {
            const u = S[toca[k] * 3 + j];
            if (u === v) continue;
            const e = cuesta(v, u);
            if (e >= precio) continue;
            // Qué vértice de allí le toca a cada cara de aquí. Si a una le tocan dos, por ahí pasa otro canto.
            let d0 = -1, d1 = -1, mal = false;
            for (let h = desde[v]; h < f && !mal; h++) {
              const w = toca[h] * 3, q = S[w] === u ? 0 : S[w + 1] === u ? 1 : S[w + 2] === u ? 2 : -1;
              if (q < 0) continue;
              const av = S[w] === v ? A[w] : S[w + 1] === v ? A[w + 1] : A[w + 2], au = A[w + q];
              if (av === c0) { if (d0 < 0) d0 = au; else if (d0 !== au) mal = true; } else if (d1 < 0) d1 = au; else if (d1 !== au) mal = true;
            }
            if (mal || d0 < 0 || (c1 >= 0 && d1 < 0) || !cabe(v, u, c0, d0) || (c1 >= 0 && !cabe(v, u, c1, d1))) continue;
            mejor = u; precio = e; m0 = d0; m1 = d1;
          }
          if (mejor >= 0) lista.push([precio, v, mejor, c0, m0, m1]);
        }
        if (!lista.length) break;
        lista.sort((a, b) => a[0] - b[0]);
        vuelta++;
        let juntados = 0;
        for (const [, v, u, c0, m0, m1] of lista) {
          if (marca[v] === vuelta || marca[v] === -vuelta || marca[u] === -vuelta || vivos <= piso) continue;
          const f = desde[v] + hay[v];
          // Que ninguna cara se dé la vuelta ni se quede en una raya.
          let mal = false;
          for (let k = desde[v]; k < f && !mal; k++) {
            const t = toca[k] * 3, a = S[t], b = S[t + 1], c = S[t + 2];
            if (!viva(toca[k]) || a === u || b === u || c === u) continue;
            const l0 = normal(a, b, c), X = nx, Y = ny, Z = nz, l1 = normal(a === v ? u : a, b === v ? u : b, c === v ? u : c);
            if (l1 < l0 * 0.02 || X * nx + Y * ny + Z * nz < (menuda ? 0.05 : 0.6) * l0 * l1) mal = true;
          }
          if (mal) continue;
          for (let k = desde[v]; k < f; k++) {
            const t = toca[k] * 3;
            if (!viva(toca[k])) continue;
            for (let j = 0; j < 3; j++) if (S[t + j] === v) { S[t + j] = u; A[t + j] = A[t + j] === c0 ? m0 : m1; }
            if (!viva(toca[k])) vivos--;
            // Los vecinos esperan a la vuelta siguiente: lo que se sabía de ellos ya cambió.
            for (let j = 0; j < 3; j++) marca[S[t + j]] = vuelta;
          }
          marca[v] = -vuelta;
          for (let q = 0; q < 11; q++) Q[u * 11 + q] += Q[v * 11 + q];
          juntados++;
        }
        tris = tris.filter(viva);
        if (juntados < pts.length * 0.01) break;
      }
    }
    for (const t of tris) orden[quedan++] = t; // `quedan` nunca adelanta a lo que falta por leer
    hecho += nT;
    if (hecho > 900) { hecho = 0; yield; }
  }
  if (quedan > nt * 0.85) return null;
  const I = new Uint32Array(quedan * 3);
  for (let i = 0; i < quedan; i++) for (let j = 0; j < 3; j++) I[i * 3 + j] = A[orden[i] * 3 + j];
  return I;
}

// Abierto como hilo: recibe piezas y devuelve sus triángulos.
if (typeof document === 'undefined' && typeof self !== 'undefined') {
  self.onmessage = ({ data: [id, pieza, eps] }) => {
    const g = simplifica(pieza, eps);
    let r = g.next();
    while (!r.done) r = g.next();
    const I = r.value;
    /** @type {any} */ (self).postMessage([id, I], I ? [I.buffer] : []);
  };
}
