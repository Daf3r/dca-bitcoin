// (660) Una malla apretada, y cómo se lee. No guarda cada punto: lo adivina, y solo dice cuánto falló.
// · Los triángulos se descubren de uno en uno, desde la orilla de otro que ya está.
// · Un punto nuevo cae más o menos donde cerraría un rombo con el triángulo vecino.
// · Su normal, más o menos la de las caras que lo tocan; su color, el del punto de al lado.
// Lo que faltó para acertar va en un codificador aritmético que aprende de lo que ya pasó. Quien la escribe es aprieta.mjs, con estas mismas cuentas: por eso solo llevan sumas,
// productos y raíces, que dan igual en cualquier navegador.

/** Cuántas clases de cifra hay (cada una aprende aparte) y cuántas casillas lleva cada una. */
export const CLASES = 12, CASILLAS = 64;
/** Las clases: tres del punto, el triángulo que sigue, por dónde empieza un pedazo, tres de la normal y tres del color. */
export const PUNTO = 0, SIGUE = 3, EMPIEZA = 4, NORMAL = 5, COLOR = 8;

/** Da la vuelta a la malla, de orilla en orilla, igual al guardarla que al leerla: añade a `I` hasta que tenga `m`. `nuevo(p, q, c)`: un punto que aún no estaba; `dice(k, orilla)`: qué toca ahí. */
export function recorre(n, m, I, nuevo, dice, cuantos) {
  const sig = new Int32Array(n), ant = new Int32Array(n), hechas = new Set(), pila = [];
  const pon = (a, b, c) => {
    I.push(a, b, c);
    for (const [u, v, w] of [[c, a, b], [b, c, a], [a, b, c]]) { hechas.add(u * 65536 + v); if (!hechas.has(v * 65536 + u)) { sig[u] = v; ant[v] = u; pila.push([u, v, w]); } }
  };
  while (I.length < m) {
    if (!pila.length) { const t = []; for (let e = 0; e < 3; e++) { const r = dice(EMPIEZA, null); t.push(r ? cuantos() - r : nuevo(-1)); } pon(...t); continue; }
    const [p, q, c] = pila.pop();
    if (hechas.has(q * 65536 + p)) continue;
    const s = dice(SIGUE, [p, q, sig[q], ant[p]]);
    if (s === 3) continue; // 0, punto nuevo; 1 y 2, el vecino de un lado y el del otro; 3, aquí se acaba la malla; lo demás, uno de antes
    pon(q, p, s === 0 ? nuevo(p, q, c) : s === 1 ? sig[q] : s === 2 ? ant[p] : cuantos() - (s - 3));
  }
}
/** La normal de cada punto por las caras que lo tocan. */
export function adivina(L, I, n) {
  const N = new Float64Array(n * 3);
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = L[b] - L[a], uy = L[b + 1] - L[a + 1], uz = L[b + 2] - L[a + 2], vx = L[c] - L[a], vy = L[c + 1] - L[a + 1], vz = L[c + 2] - L[a + 2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(Math.sqrt(x * x + y * y + z * z)) || 1;
    for (const k of [a, b, c]) { N[k] += x / l; N[k + 1] += y / l; N[k + 2] += z / l; }
  }
  return N;
}
/** Lo que falta de una normal de largo `g` cuando ya se saben dos de sus cifras, con el lado al que miran sus caras. */
export const tercera = (x, y, z, g) => Math.round(Math.sqrt(Math.max(0, g * g - x * x - y * y))) * (z < 0 ? -1 : 1);
/** Lee una malla: puntos, normales, color (si trae), triángulos y cuántos índices de los primeros llevan contorno. `b`: sus octetos. */
export function desaprieta(b) {
  const [n, m, color, finos] = new Uint32Array(b.slice(0, 16).buffer), fino = finos & 65535, gira = finos >> 16, M = new Uint16Array(CLASES * CASILLAS).fill(1024);
  const L = new Int32Array(n * 3), Q = new Int32Array(color ? n * 3 : 0), I = []; let i = 16, rango = 0xffffffff, cifra = 0, hay = 0;
  for (let j = 0; j < 5; j++) cifra = ((cifra << 8) | b[i++]) >>> 0;
  const bit = (k) => {
    const c = (rango >>> 11) * M[k]; let r = 0;
    if (cifra < c) { rango = c; M[k] += (2048 - M[k]) >> 4; } else { cifra = (cifra - c) >>> 0; rango = (rango - c) >>> 0; M[k] -= M[k] >> 4; r = 1; }
    while (rango < 0x1000000) { rango = (rango << 8) >>> 0; cifra = ((cifra << 8) | b[i++]) >>> 0; }
    return r;
  };
  const lee = (k) => { let g = 0, v = 1; k *= CASILLAS; while (bit(k + g)) g++; for (let j = g - 1; j >= 0; j--) v = v * 2 + bit(k + 20 + (j === g - 1 ? g : 20 + j)); return v - 1; };
  const falla = (k) => { const v = lee(k); return v % 2 ? -(v + 1) / 2 : v / 2; };
  const nuevo = (p, q, c) => {
    const u = p < 0 ? hay - 1 : p;
    for (let e = 0; e < 3; e++) L[hay * 3 + e] = (p < 0 ? (hay ? L[u * 3 + e] : 0) : L[p * 3 + e] + L[q * 3 + e] - L[c * 3 + e]) + falla(PUNTO + e);
    if (color) for (let e = 0; e < 3; e++) Q[hay * 3 + e] = (hay ? Q[u * 3 + e] : 0) + falla(COLOR + e);
    return hay++;
  };
  for (const hasta of color > 1 ? [color - 1, m] : [m]) recorre(n, hasta, I, nuevo, lee, () => hay);
  const A = adivina(L, I, n), P = Array.from(L, (q) => q / fino), N = [];
  for (let j = 0; j < n; j++) {
    const a = A[j * 3], b1 = A[j * 3 + 1], c = A[j * 3 + 2], l = gira / (Math.sqrt(a * a + b1 * b1 + c * c) || 1), x = Math.round(a * l) + falla(NORMAL), y = Math.round(b1 * l) + falla(NORMAL + 1);
    N.push(x / gira, y / gira, (tercera(x, y, c, gira) + falla(NORMAL + 2)) / gira);
  }
  return { P, N, C: Array.from(Q, (q) => (q / 255) ** 2), I, borde: color - 1 };
}
