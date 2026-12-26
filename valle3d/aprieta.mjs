// (660) Aprieta una malla: escribe lo que lee fuente/apretado.js, con sus mismas cuentas. Al terminar la lee de vuelta y la compara punto por punto: si algo no cuadra, no se guarda.
import { adivina, CASILLAS, CLASES, COLOR, desaprieta, EMPIEZA, NORMAL, PUNTO, recorre, tercera } from './fuente/apretado.js';

/**
 * `P`, `N` y `C` (o nada): lo de cada punto; `grupos`: sus triángulos, y si son dos, los del primero llevan contorno. `fino`: en cuántos pasos se parte cada unidad;
 * `gira`: en cuántos, el largo de una normal.
 */
export function aprieta({ P, N, C }, grupos, { fino, gira }) {
  // Los puntos que al redondear quedan iguales son uno, y los triángulos que se quedan sin área sobran.
  const K = new Map(), viejo = [], une = new Map(), X = [], mira = (i) => [0, 1, 2].map((e) => Math.round(N[i * 3 + e] * gira)), tono = (i, e) => Math.round(Math.sqrt(Math.max(0, Math.min(1, C[i * 3 + e]))) * 255);
  for (const J of grupos) for (const i of J) {
    if (une.has(i)) continue;
    const p = [0, 1, 2].map((e) => Math.round(P[i * 3 + e] * fino)), k = (C ? [...p, ...mira(i), tono(i, 0), tono(i, 1), tono(i, 2)] : p).join();
    if (!K.has(k)) { K.set(k, viejo.length); viejo.push(i); X.push(...p); }
    une.set(i, K.get(k));
  }
  if (viejo.length > 65535) throw new Error(`${viejo.length} puntos: no caben en una malla`);
  const T = grupos.map((J) => { const l = []; for (let i = 0; i < J.length; i += 3) { const t = [une.get(J[i]), une.get(J[i + 1]), une.get(J[i + 2])]; if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) l.push(t); } return l; });
  // El codificador: el mismo de los comprimidos de siempre (LZMA), con las casillas de `desaprieta`.
  const M = new Uint16Array(CLASES * CASILLAS).fill(1024), B = []; let bajo = 0, rango = 0xffffffff, cola = 0, guarda = 1;
  const corre = () => { if (bajo < 0xff000000 || bajo >= 2 ** 32) { const lleva = Math.floor(bajo / 2 ** 32); do { B.push((cola + lleva) & 255); cola = 255; } while (--guarda); cola = Math.floor(bajo / 2 ** 24) & 255; } guarda++; bajo = (bajo % 2 ** 24) * 256; };
  const bit = (k, v) => { const c = (rango >>> 11) * M[k]; if (!v) { rango = c; M[k] += (2048 - M[k]) >> 4; } else { bajo += c; rango = (rango - c) >>> 0; M[k] -= M[k] >> 4; } while (rango < 0x1000000) { rango = (rango << 8) >>> 0; corre(); } };
  const pon = (k, v) => { v++; k *= CASILLAS; const g = 31 - Math.clz32(v); for (let j = 0; j < g; j++) bit(k + j, 1); bit(k + g, 0); for (let j = g - 1; j >= 0; j--) bit(k + 20 + (j === g - 1 ? g : 20 + j), (v >> j) & 1); return v - 1; };
  const falla = (k, d) => pon(k, d < 0 ? -d * 2 - 1 : d * 2);
  const nuevoDe = new Int32Array(viejo.length).fill(-1), orden = [], L = [], Q = [], I = [], hasta = []; let toca;
  const nuevo = (p, q, c) => {
    const h = orden.length, u = p < 0 ? h - 1 : p;
    for (let e = 0; e < 3; e++) { const x = X[toca * 3 + e]; falla(PUNTO + e, x - (p < 0 ? (h ? L[u * 3 + e] : 0) : L[p * 3 + e] + L[q * 3 + e] - L[c * 3 + e])); L.push(x); }
    if (C) for (let e = 0; e < 3; e++) { const x = tono(viejo[toca], e); falla(COLOR + e, x - (h ? Q[u * 3 + e] : 0)); Q.push(x); }
    nuevoDe[toca] = h; orden.push(toca); return h;
  };
  for (const l of T) {
    const de = new Map(), libre = new Set(l.keys()); let falta = [];
    l.forEach((t, i) => { for (let e = 0; e < 3; e++) { const k = t[e] * 65536 + t[(e + 1) % 3]; de.has(k) ? de.get(k).push(i) : de.set(k, [i]); } });
    hasta.push((hasta.at(-1) ?? 0) + l.length * 3);
    recorre(viejo.length, hasta.at(-1), I, nuevo, (k, orilla) => {
      if (k === EMPIEZA) { if (!falta.length) { const i = libre.values().next().value; libre.delete(i); falta = [...l[i]]; } toca = falta.shift(); return pon(k, nuevoDe[toca] < 0 ? 0 : orden.length - nuevoDe[toca]); }
      const [p, q, s, a] = orilla, i = de.get(orden[q] * 65536 + orden[p])?.find((j) => libre.has(j));
      if (i === undefined) return pon(k, 3);
      libre.delete(i); toca = l[i][(l[i].indexOf(orden[p]) + 1) % 3];
      const j = nuevoDe[toca]; return pon(k, j < 0 ? 0 : j === s ? 1 : j === a ? 2 : 3 + orden.length - j);
    }, () => orden.length);
  }
  const A = adivina(L, I, orden.length);
  const R = [];
  orden.forEach((v, j) => {
    const [a, b, c] = A.subarray(j * 3, j * 3 + 3), l = gira / (Math.sqrt(a * a + b * b + c * c) || 1), [x, y, z] = mira(viejo[v]);
    falla(NORMAL, x - Math.round(a * l)); falla(NORMAL + 1, y - Math.round(b * l)); falla(NORMAL + 2, z - tercera(x, y, c, gira)); R.push(x, y, z);
  });
  for (let i = 0; i < 5; i++) corre();
  while (B.length % 4) B.push(0); // cada malla empieza en múltiplo de cuatro
  const b = Buffer.concat([Buffer.from(new Uint32Array([orden.length, I.length, C ? 1 + (T.length > 1 ? hasta[0] : 0) : 0, fino | (gira << 16)]).buffer), Buffer.from(B)]);
  const w = desaprieta(new Uint8Array(b));
  if (w.I.join() !== I.join() || w.P.some((q, i) => q !== L[i] / fino) || w.C.some((q, i) => q !== (Q[i] / 255) ** 2) || w.N.some((q, i) => q !== R[i] / gira)) throw new Error('lo leído no es lo guardado');
  return { octetos: b, puntos: orden.length, triangulos: I.length / 3 };
}
