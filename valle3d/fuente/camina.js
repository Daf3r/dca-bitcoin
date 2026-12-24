// A pie de un sitio a otro del pueblo. La plaza es una cuadrícula de medio metro: lo que estorba (la fuente, las bancas, las casas, la mesa de
// hoy, quien está parado) cuesta caro, y el camino más barato la rodea solo. Cada paseo es una función del tiempo: se puede preguntar dónde
// irá alguien dentro de seis segundos, y con eso nadie se topa con nadie y los que se cruzan se saludan.
import { MUELLE, PUENTE } from './laguna.js';
import { PISO, PLAZA } from './pueblo.js';
import { altura } from './terreno.js';
import { mezcla, tope } from './util.js';

const C = 0.5, X0 = -64, Z0 = 84, NX = 98, NZ = 66, CUERPO = 0.8, { hypot, max, min, sqrt, PI } = Math;
/** Lo de siempre: redondo [x, z, radio] o recto [x0, x1, z0, z1]. */
export const FIJOS = [
  [-45.6, 104.2, 2.75], [-44.2, 96.6, 2.45], [-39.2, 91.2, 2], [-51.6, 110.2, 0.9], [-37.5, 111.7, 0.9], [-29.6, 111.4, 0.9], [-17.4, 97.1, 1.5], [-24.1, 97, 0.7], [-52.2, 112.6, 1.4], [-57.5, 114.2, 1.6],
  [-47.6, 95.6, 0.15], [-36.9, 95.7, 0.15], [-29.1, 95.6, 0.15], [-22.4, 97.3, 0.15], [-55.6, 107.5, 0.15], [-19.2, 105.4, 0.15], [-20.4, 108.8, 0.35], [-54.6, 99, 0.45], [-65.6, 91, 1.2],
  [-58.4, -47.8, 70, 97.2], [-35.9, -16.4, 70, 94.1], [-31, -27.9, 96.7, 98.1], [-42.8, -40.4, 97.9, 98.9],
];
/**
 * Por dónde se sale del pueblo cuando a uno no le toca estar: por detrás de la iglesia o por el callejón de la ceiba. `x`, `z`: hasta dónde se
 * busca camino; `sigue`: lo que falta para quedar tapado por las casas.
 */
export const SALIDAS = [
  { x: -60.3, z: 98, sigue: [[-60.6, 93], [-58.2, 89.4], [-55.4, 87.6]] },
  { x: -36.7, z: 94.6, sigue: [[-36.65, 91.4], [-36, 88.4], [-33.6, 87]] },
];
/** De la plaza al muelle se va por el prado, se cruza el puentecito y se da la vuelta por la orilla. */
const PRADO = { es: (x) => x > -15.5, x: -16.6, z: 105.2, sigue: [[-10, 106], [0, 105.4], [10, 104.9], [20, 105.4], [32, 104], [41, 103], [43.4, PUENTE.z], [45.5, PUENTE.z], [48.7, PUENTE.z], [50.8, PUENTE.z], [51.4, 98.8], [50.2, 95.4], [47.6, 95.2], [MUELLE.x, 95.4]] };
/** (540) A la biblioteca se sube por el arranque del sendero y se dobla a la izquierda. */
const OBRA = { es: (x, z) => x > -18.2 && x < 4 && z < 94.2, x: -17.1, z: 101.6, sigue: [[-14.9, 99.2], [-12, 95.6], [-10.2, 92.6], [-9.6, 89.8]] };
/** (542) Mientras hay circo, la pista queda en medio del prado: hacia el muelle se pasa por delante. */
const RODEO = [[-10, 106], [0, 107], [8, 111], [13, 114.8], [25, 114.8], [31, 110], [41, 103], ...PRADO.sigue.slice(6)], DERECHO = PRADO.sigue;
/** Al circo se llega por el prado. */
const CIRCO = { es: (x, z) => PRADO.sigue === RODEO && x > 9.5 && x < 28 && z > 102, x: -16.6, z: 105.2, sigue: [[-10, 106], [0, 106], [8, 107.6]] };
/** (545) A la quebrada se llega por el prado y se sube por la orilla de la laguna. */
const QUEBRADA = { es: (x, z) => x > 22 && x < 31.5 && z > 82 && z < 96.5, x: -16.6, z: 105.2, sigue: [[-10, 106], [0, 105.4], [10, 104.9], [18.5, 104.4], [21.8, 101], [22.6, 97], [23.7, 92.8], [24.3, 90.4], [26.7, 87.9], [28.1, 86.6], [28.45, 85.5]] };
export const hayCirco = (si) => { PRADO.sigue = si ? RODEO : DERECHO; };
/** Los caminos que salen de la plaza: `es`, qué sitios quedan en cada uno. El primero que lo reconoce manda. */
const RAMALES = [OBRA, CIRCO, QUEBRADA, PRADO], ramal = ([x, z]) => RAMALES.find((r) => r.es(x, z));
const casilla = (x, z) => tope(Math.round((x - X0) / C), 0, NX - 1) + NX * tope(Math.round((z - Z0) / C), 0, NZ - 1);
const enPlaza = (x, z) => {
  let si = false;
  for (let i = 0, j = PLAZA.length - 1; i < PLAZA.length; j = i++) {
    const [a, b] = PLAZA[i], [c, d] = PLAZA[j];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) si = !si;
  }
  return si;
};
/** A qué altura se pisa. */
export const suelo = (x, z) => (enPlaza(x, z) ? PISO : x > PUENTE.x0 && x < PUENTE.x1 && Math.abs(z - PUENTE.z) < 1 ? PUENTE.y(x) : x > 37 && x < 47.7 && Math.abs(z - 95.4) < 1.2 ? MUELLE.y : altura(x, z));

/** Encarece lo que ocupa `e`; con un ribete alrededor, para no ir rozando. */
function cierra(M, e, precio) {
  const recto = e.length === 4, [x0, x1, z0, z1] = recto ? e : [e[0] - e[2], e[0] + e[2], e[1] - e[2], e[1] + e[2]], R = CUERPO + 0.7;
  for (let j = max(0, Math.floor((z0 - R - Z0) / C)); j <= min(NZ - 1, Math.ceil((z1 + R - Z0) / C)); j++) for (let i = max(0, Math.floor((x0 - R - X0) / C)); i <= min(NX - 1, Math.ceil((x1 + R - X0) / C)); i++) {
    const x = X0 + i * C, z = Z0 + j * C, d = recto ? hypot(max(x0 - x, 0, x - x1), max(z0 - z, 0, z - z1)) : hypot(x - e[0], z - e[1]) - e[2];
    if (d < CUERPO) M[i + j * NX] = max(M[i + j * NX], precio);
    else if (d < R) M[i + j * NX] = max(M[i + j * NX], min(precio, 1 + 1.6 * (1 - (d - CUERPO) / 0.7)));
  }
}
let base = null;
/** El mapa de hoy: lo de siempre, más lo que haya sacado la escena. */
export function mapa(estorbos = []) {
  if (!base) {
    base = new Float32Array(NX * NZ);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) base[i + j * NX] = enPlaza(X0 + i * C, Z0 + j * C) ? 1 : 1.7;
    for (const e of FIJOS) cierra(base, e, 40);
  }
  const M = base.slice();
  for (const e of estorbos) cierra(M, e, 24);
  return M;
}
/** Lo mismo, con gente parada en `quienes` ([x, z]): por ahí se pasa solo si no hay de otra. */
export function conGente(M, quienes) {
  const N = M.slice();
  for (const [x, z] of quienes) cierra(N, [x, z, 0.75], 9);
  return N;
}

const ido = new Float32Array(NX * NZ), viene = new Int32Array(NX * NZ), VECINOS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
/** El camino más barato entre dos casillas (A*), ya estirado: solo los puntos donde se dobla. */
function busca(M, [ax, az], [bx, bz]) {
  const a = casilla(ax, az), b = casilla(bx, bz), bi = b % NX, bj = (b / NX) | 0, monton = [[0, a]];
  ido.fill(Infinity);
  ido[a] = 0;
  viene[a] = -1;
  while (monton.length) {
    // Un montículo: el de menor coste sale primero.
    const [, n] = monton[0], u = monton.pop();
    if (monton.length) {
      let i = 0;
      for (;;) { let h = 2 * i + 1; if (h >= monton.length) break; if (h + 1 < monton.length && monton[h + 1][0] < monton[h][0]) h++; if (monton[h][0] >= u[0]) break; monton[i] = monton[h]; i = h; }
      monton[i] = u;
    }
    if (n === b) break;
    const i = n % NX, j = (n / NX) | 0;
    for (const [di, dj, l] of VECINOS) {
      const p = i + di, q = j + dj, m = p + q * NX;
      if (p < 0 || q < 0 || p >= NX || q >= NZ) continue;
      const g = ido[n] + l * 0.5 * (M[n] + M[m]);
      if (g >= ido[m] - 1e-4) continue;
      ido[m] = g;
      viene[m] = n;
      const x = Math.abs(p - bi), y = Math.abs(q - bj), e = [g + max(x, y) + 0.414 * min(x, y), m];
      let k = monton.length;
      while (k) { const w = (k - 1) >> 1; if (monton[w][0] <= e[0]) break; monton[k] = monton[w]; k = w; }
      monton[k] = e;
    }
  }
  const P = [[bx, bz]];
  for (let n = viene[b]; n > 0 && n !== a; n = viene[n]) P.push([X0 + (n % NX) * C, Z0 + ((n / NX) | 0) * C]);
  P.push([ax, az]);
  P.reverse();
  // Se estira: del punto en que va, al más lejano que se alcanza en línea recta sin que salga más caro.
  const libre = (p, q) => { const n = Math.ceil(hypot(q[0] - p[0], q[1] - p[1]) / 0.25); for (let k = 1; k < n; k++) if (M[casilla(mezcla(p[0], q[0], k / n), mezcla(p[1], q[1], k / n))] > 1.9) return false; return true; };
  const S = [P[0]];
  for (let i = 0; i < P.length - 1; ) { let j = P.length - 1; while (j > i + 1 && !libre(P[i], P[j])) j--; S.push(P[j]); i = j; }
  return S;
}
/** De un sitio a otro, estén donde estén: dentro de la plaza, en el muelle o detrás de las casas (`salida`). */
/** Entre qué recodos de su camino está ese punto: cuántos deja del lado de la plaza. */
const recodo = (p, R) => {
  const L = [[R.x, R.z], ...R.sigue];
  let mejor = 1e9, n = 0;
  for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], [c, d] = L[i], k = tope(((p[0] - a) * (c - a) + (p[1] - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)), l = hypot(p[0] - mezcla(a, c, k), p[1] - mezcla(b, d, k)); if (l < mejor - 0.01) { mejor = l; n = Math.min(k > 0.98 ? i : i - 1, L.length - 2); } }
  return n;
};
export function ruta(M, de, a, { entra = null, sale = null } = {}) {
  // Quien ya va por uno de esos caminos sigue desde donde está: solo le quedan los recodos que tiene delante.
  const Rd = entra ? null : ramal(de), Ra = sale ? null : ramal(a), cabo = (p, s, R) => (s ? [[s.x, s.z], ...s.sigue] : R ? [[R.x, R.z], ...R.sigue.slice(0, recodo(p, R)), p] : [p]), A = cabo(de, entra, Rd), B = cabo(a, sale, Ra);
  if (Rd && Rd === Ra) { const i = recodo(de, Rd), j = recodo(a, Rd); return [de, ...(i > j ? Rd.sigue.slice(j, i).reverse() : Rd.sigue.slice(i, j)), a]; }
  return [...A.slice(1).reverse(), ...busca(M, A[0], B[0]), ...B.slice(1)];
}
export const largoDe = (P) => P.reduce((l, p, i) => l + (i ? hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0);

/**
 * Un paseo por esos puntos, a `vel`: `dura` lo que dura y `en(u)` da, a los `u` segundos, [x, z, hacia dónde mira, cuánto lleva andado, a qué
 * paso va de 0 a 1]. Arranca y se para despacio, y dobla las esquinas en curva.
 */
export function paseo(P, vel) {
  for (let v = 0; v < 3; v++) P = P.flatMap((p, i) => { if (!i) return [p]; const q = P[i - 1], fin = i === P.length - 1, n = [mezcla(q[0], p[0], i === 1 ? 0.5 : 0.25), mezcla(q[1], p[1], i === 1 ? 0.5 : 0.25)], m = [mezcla(q[0], p[0], 0.75), mezcla(q[1], p[1], 0.75)]; return fin ? [n, p] : [n, m]; });
  const L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const largo = L[L.length - 1], AC = 0.7, corto = largo < vel * AC, v = corto ? sqrt((largo * vel) / AC) : vel, ta = corto ? largo / v : AC, dura = largo / v + ta;
  const lleva = (w) => (w < ta ? (v * w * w) / (2 * ta) : w > dura - ta ? largo - (v * (dura - w) ** 2) / (2 * ta) : v * (w - ta / 2));
  const punto = (d) => { let i = 1; const e = tope(d, 0, largo); while (i < L.length - 1 && L[i] < e) i++; const k = (e - L[i - 1]) / (L[i] - L[i - 1] || 1); return [mezcla(P[i - 1][0], P[i][0], k), mezcla(P[i - 1][1], P[i][1], k)]; };
  return {
    largo, dura,
    /** Solo el sitio, sin el rumbo: para mirar si se topa con alguien. */
    donde: (u) => punto(lleva(tope(u, 0, dura))),
    en(u) {
      const w = tope(u, 0, dura), d = lleva(w), [x, z] = punto(d), a = punto(d - 0.45), b = punto(d + 0.45);
      return [x, z, Math.atan2(b[0] - a[0], b[1] - a[1]), d, tope(min(w, dura - w) / ta)];
    },
  };
}

/** Gira de un ángulo a otro por el lado corto. Con `lado` (1 o -1), si es media vuelta sigue por donde empezó y no cambia de idea a medio giro. */
export const gira = (a, b, k, lado = 0) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; if (lado && d * lado < -2) d += lado * 2 * PI; return a + d * k; };
const NUMEROS = ['mece', 'baja', 'gira', 'ladea', 'cielo', 'saluda', 'duerme', 'barre', 'anda'];
/** De lo que hacía a lo que va a hacer, sin saltos: las posturas de las manos se funden una con otra (gestos.js: `capas`). */
export function entre(a, b, k) {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const h = { ...(k < 0.5 ? a : b) };
  for (const n of NUMEROS) h[n] = mezcla(a[n] ?? 0, b[n] ?? 0, k);
  h.brazo = (a.saluda ?? 0) > (b.saluda ?? 0) ? a.brazo : b.brazo;
  h.brinca = 0;
  if (a.manos || b.manos) h.manos = [0, 1].map((i) => {
    const p = a.manos?.[i], q = b.manos?.[i];
    if (p === q) return p ?? null;
    // Lo que hacía se suelta solo si después no hace nada con esa mano; si lo hace, la postura nueva va encima.
    return { capas: [...(p ? p.capas ?? [[p, 1]] : []).map(([m, g]) => [m, q ? g : g * (1 - k)]), ...(q ? q.capas ?? [[q, 1]] : []).map(([m, g]) => [m, g * k])] };
  });
  return h;
}
