// A pie de un sitio a otro del pueblo. La plaza es una cuadrícula de medio metro: lo que estorba (la fuente, las bancas, las casas, la mesa de
// hoy, quien está parado) cuesta caro, y el camino más barato la rodea solo. Cada paseo es una función del tiempo: se puede preguntar dónde
// irá alguien dentro de seis segundos, y con eso nadie se topa con nadie y los que se cruzan se saludan.
import { BANCA, TRASERA } from './quiosco.js';
import { MUELLE, PUENTE } from './laguna.js';
import { A_HUERTO, FAROL_SENDA, PUESTOS_PLAZA } from './mundo.js';
import { PIE_CEIBA, PISO, PLAZA } from './pueblo.js';
import { AGUA, aLaguna, altura } from './terreno.js';
import { mezcla, paso, tope } from './util.js';

const C = 0.5, X0 = -64, Z0 = 84, NX = 98, NZ = 66, CUERPO = 0.8, { hypot, max, min, sqrt, PI } = Math;
/** Lo de siempre: redondo [x, z, radio] o recto [x0, x1, z0, z1]. */
export const FIJOS = [
  [-45.6, 104.2, 2.75], [-44.2, 96.6, 2.45], [...PIE_CEIBA, 2.25], [-51.6, 110.2, 0.9], [-37.5, 111.7, 0.9], [-29.6, 111.4, 0.9], [-17.4, 97.1, 1.5], [-24.1, 97, 0.7], [-52.2, 112.6, 1.4], [-57.5, 114.2, 1.6],
  [-47.6, 95.6, 0.15], [-36.9, 95.7, 0.15], [-29.1, 95.6, 0.15], [-22.4, 97.3, 0.15], [-58.4, 107.5, 0.15], [FAROL_SENDA[0], FAROL_SENDA[1], 0.15], [-20.4, 108.8, 0.35], [-54.6, 99, 0.45], [-65.6, 91, 1.2], [-24.3, 98.3, 0.85], [-39.5, 94.9, 0.4],
  [-58.4, -47.8, 70, 97.2], [-35.9, -16.4, 70, 94.1], [-31, -27.9, 96.7, 98.1], [BANCA - 1.2, BANCA + 1.2, 97.9, 98.9],
  ...PUESTOS_PLAZA,
  ...(TRASERA ? [TRASERA.huella, TRASERA.maceta] : []),
];
/** (669) Los muebles y lo que saque la escena, con `mas` metros de más: para quien lleva capa, martillo o escudo. A las dos bancas de delante, menos: así cruza por el centro y no por el césped. */
export const holgados = (mas, estorbos = []) => [...FIJOS, ...estorbos].filter((e) => e.length === 3).map(([x, z, r]) => [x, z, r + CUERPO + (r === 0.9 && z > 111 ? mas - 0.7 : mas)]);
/** Y por dónde entran y salen: por el lado de la iglesia, que en el callejón de la ceiba caben justo los de siempre. */
export const ANCHA = [{ x: -61.4, z: 99.5, sigue: [[-61.4, 93.4], [-59.6, 89.6], [-55.4, 87.6]] }];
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
/** (570) A la escuela se va por el prado, por delante de la milpa, y se sube a la loma. */
const LOMA = { es: (x, z) => x > 4.5 && x < 28.5 && z > 66 && z < (x > 20 ? 82 : 95.4), x: -16, z: 105.9, sigue: [[-10, 106], [0, 104.4], [5.4, 99], [7.6, 94], [11.4, 90], [14.2, 86], [14.9, 81]] };
/** (571) Al mural, sin cortar por la esquina de la escuela. */
const PINTURA = { es: (x, z) => x > 18.9 && x < 28.5 && z > 66 && z < 76, x: LOMA.x, z: LOMA.z, sigue: [...LOMA.sigue.slice(0, 5), [15.4, 87], [20, 84], [21, 79.8], [21.4, 75.4]] };
/** (540) A la biblioteca se sube por el arranque del sendero y se dobla a la izquierda. */
const OBRA = { es: (x, z) => x > -18.2 && x < 4 && z < 94.2, x: -17.1, z: 101.6, sigue: [[-14.9, 99.2], [-12, 95.6], [-10.2, 92.6], [-9.6, 89.8]] };
/** (542) Mientras hay circo, la pista queda en medio del prado: hacia el muelle se pasa por delante. */
const RODEO = [[-10, 106], [0, 107], [8, 111], [13, 114.8], [25, 114.8], [31, 110], [41, 103], ...PRADO.sigue.slice(6)], DERECHO = PRADO.sigue;
/** (766) Y mientras los hermanos juegan ahí, por la orilla de adelante. */
const ORILLA = [[-11, 106.8], [-6.4, 110.8], [0, 112.2], [8, 112.4], [17.6, 112.3], [22, 108.4], [32, 104.6], [41, 103], ...PRADO.sigue.slice(6)];
/** Al circo se llega por el prado; a los de este lado, derecho, y a los del otro se les llega dando la vuelta por delante de la pista. */
const CARPA = [[-10, 106], [0, 106.4], [6, 109.6]], conCirco = (x, z) => PRADO.sigue === RODEO && z > 102 && x > 9 && x < 28;
const CIRCO = { es: (x, z) => conCirco(x, z) && x <= 21.6, x: -16.6, z: 105.2, sigue: CARPA }, CIRCO_ALLA = { es: conCirco, x: -16.6, z: 105.2, sigue: [...CARPA, [9.4, 113.6], [14, 115.2], [23, 114.6], [26.4, 112]] };
/** (545) A la quebrada se llega por el prado y se sube por la orilla de la laguna. */
const QUEBRADA = { es: (x, z) => x > 22 && x < 31.5 && z > 82 && z < 96.5, x: -16.6, z: 105.2, sigue: [[-10, 106], [0, 105.4], [10, 104.9], [18.5, 104.4], [21.8, 101], [22.6, 97], [23.7, 92.8], [24.3, 90.4], [26.7, 87.9], [28.1, 86.6], [28.45, 85.5]] };
/** (534) Quien se mete a la laguna entra por la orilla del prado, donde no hay barca ni patos; la arena del poniente se alcanza rodeándola, sin pasar por el muelle. */
const enAgua = (x, z) => (Math.abs(z - 95.4) > 1.2 || x < 37) && aLaguna(x, z) < -0.3;
const LAGUNA = { es: enAgua, x: -16.6, z: 105.2, sigue: [...DERECHO.slice(0, 5), [35.9, 101.4], [34.4, 97]] }, PONIENTE = { es: (x, z) => x > 22 && x < 33 && z < 98, x: -16.6, z: 105.2, sigue: [...DERECHO.slice(0, 4), [23.4, 99], [24.4, 96]] };
/** (645) A la arena del otro lado del muelle se va por la orilla de atrás: derecho, cruzaban la laguna y el muelle de través. */
const ARENA = { es: (x, z) => x > 33 && x < 50 && z < 90.6, x: -16.6, z: 105.2, sigue: [...DERECHO.slice(0, 11), [50.8, 92.4], [48.6, 87], [44, 85.4], [37, 85.6]] };
export const hayCirco = (si, juegan) => { PRADO.sigue = si ? RODEO : juegan ? ORILLA : DERECHO; };
/** Los caminos que salen de la plaza: `es`, qué sitios quedan en cada uno. El primero que lo reconoce manda. */
/** (675) A la calle de atrás se va por el callejón de la ceiba. */
const CALLE = { es: (x, z) => x < -30 && z > 66 && z < 84, x: -36.7, z: 94.6, sigue: [[-36.65, 91.4], [-38.4, 88.4], [-41.6, 80], [-44.6, 75.4]] };
const RAMALES = [...(A_HUERTO ? [A_HUERTO] : []), PINTURA, CALLE, LOMA, OBRA, CIRCO, CIRCO_ALLA, QUEBRADA, LAGUNA, PONIENTE, ARENA, PRADO], ramal = ([x, z]) => RAMALES.find((r) => r.es(x, z));
const casilla = (x, z) => tope(Math.round((x - X0) / C), 0, NX - 1) + NX * tope(Math.round((z - Z0) / C), 0, NZ - 1);
const enPlaza = (x, z) => {
  let si = false;
  for (let i = 0, j = PLAZA.length - 1; i < PLAZA.length; j = i++) {
    const [a, b] = PLAZA[i], [c, d] = PLAZA[j];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) si = !si;
  }
  return si;
};
/** Cuántos metros adentro de la plaza queda un punto; fuera, en negativo. */
const adentro = (x, z) => {
  let d = 9;
  for (let i = 0, j = PLAZA.length - 1; i < PLAZA.length; j = i++) {
    const [a, b] = PLAZA[i], u = PLAZA[j][0] - a, v = PLAZA[j][1] - b, k = tope(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1);
    d = min(d, hypot(x - a - k * u, z - b - k * v));
  }
  return enPlaza(x, z) ? d : -d;
};
const campo = (x, z) => {
  const y = altura(x, z), puente = Math.abs(z - PUENTE.z) < 1 ? min(paso(PUENTE.x0 - 0.5, PUENTE.x0 + 0.1, x), 1 - paso(PUENTE.x1 - 0.1, PUENTE.x1 + 0.5, x)) : 0, muelle = Math.abs(z - 95.4) < 1.2 ? min(paso(36.9, 37, x), 1 - paso(47.4, 48.3, x)) : 0;
  return puente ? mezcla(y, PUENTE.y(tope(x, PUENTE.x0, PUENTE.x1)), puente) : mezcla(y, MUELLE.y, muelle);
};
/** (645) En el puente y en el muelle no cabe hacerse a un lado: ahí se va por el medio. Cambia el sitio que se le da. */
export const porElMedio = (l) => { const [x, z] = l, d = z - PUENTE.z; if (Math.abs(d) < 1.8) l[1] = mezcla(z, PUENTE.z + tope(d, -0.3, 0.3), min(paso(PUENTE.x0 - 0.6, PUENTE.x0, x), 1 - paso(PUENTE.x1, PUENTE.x1 + 0.6, x)) * (1 - paso(1.1, 1.8, Math.abs(d)))); return l; };
/** A qué altura se pisa. El bordillo de la plaza se sube con un paso, no de un cuadro a otro. (546) */
export const suelo = (x, z) => { const d = x < -14 ? adentro(x, z) : -9; return d >= 0.2 ? PISO : d <= -0.5 ? campo(x, z) : mezcla(campo(x, z), PISO, paso(-0.5, 0.2, d)); };

/** Encarece lo que ocupa `e`; con un ribete alrededor, para no ir rozando. Con `hondo`, más cuanto más adentro: si no hay más remedio que pasar pegado a alguien, que sea por la orilla. */
function cierra(M, e, precio, hondo = 0) {
  const recto = e.length === 4, [x0, x1, z0, z1] = recto ? e : [e[0] - e[2], e[0] + e[2], e[1] - e[2], e[1] + e[2]], R = CUERPO + 0.7;
  for (let j = max(0, Math.floor((z0 - R - Z0) / C)); j <= min(NZ - 1, Math.ceil((z1 + R - Z0) / C)); j++) for (let i = max(0, Math.floor((x0 - R - X0) / C)); i <= min(NX - 1, Math.ceil((x1 + R - X0) / C)); i++) {
    const x = X0 + i * C, z = Z0 + j * C, d = recto ? hypot(max(x0 - x, 0, x - x1), max(z0 - z, 0, z - z1)) : hypot(x - e[0], z - e[1]) - e[2];
    if (d < CUERPO) M[i + j * NX] = max(M[i + j * NX], precio + hondo * (CUERPO - d));
    else if (d < R) M[i + j * NX] = max(M[i + j * NX], min(precio, 1 + 1.6 * (1 - (d - CUERPO) / 0.7)));
  }
}
/** (816) ¿Quedaría metido en algo quien se pare ahí? `estorbos`, lo que haya sacado la escena. */
export const metido = (x, z, estorbos = []) => [...FIJOS, ...estorbos].some((e) => (e.length === 4 ? hypot(max(e[0] - x, 0, x - e[1]), max(e[2] - z, 0, z - e[3])) : hypot(x - e[0], z - e[1]) - e[2]) < CUERPO);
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
/** (546) Cuánto se deja entre dos, de centro a centro, para que las cabezas no se toquen: entre adultos, dos metros. */
export const aire = (a, b) => (a.alto > 3 && b.alto > 3 ? 2.35 : a.alto > 3 || b.alto > 3 ? 1.95 : 1.75);
/** Lo mismo, con gente parada en `quienes` ([x, z]): por ahí se pasa solo si no hay de otra. */
export function conGente(M, quienes) {
  const N = M.slice();
  for (const [x, z, sitio = 1.55] of quienes) cierra(N, [x, z, sitio - CUERPO], 9, 16);
  return N;
}

const ido = new Float32Array(NX * NZ), viene = new Int32Array(NX * NZ), VECINOS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
/** (645) El montículo de lo que falta por mirar, en dos listas de números: lo que costaría pasar por ahí y qué casilla es. */
const CUESTA = new Float64Array(NX * NZ * 8), CUAL = new Int32Array(NX * NZ * 8);
/** El camino más barato entre dos casillas (A*), ya estirado: solo los puntos donde se dobla. */
function busca(M, [ax, az], [bx, bz]) {
  const a = casilla(ax, az), b = casilla(bx, bz), bi = b % NX, bj = (b / NX) | 0;
  const falta = (m) => { const x = Math.abs((m % NX) - bi), y = Math.abs(((m / NX) | 0) - bj); return max(x, y) + 0.414 * min(x, y); };
  let hay = 1;
  CUESTA[0] = 0;
  CUAL[0] = a;
  ido.fill(Infinity);
  ido[a] = 0;
  viene[a] = -1;
  while (hay) {
    // El de menor coste sale primero.
    const n = CUAL[0], f = CUESTA[0], uf = CUESTA[--hay], un = CUAL[hay];
    for (let i = 0; ; ) { let h = 2 * i + 1; if (h >= hay) { CUESTA[i] = uf; CUAL[i] = un; break; } if (h + 1 < hay && CUESTA[h + 1] < CUESTA[h]) h++; if (CUESTA[h] >= uf) { CUESTA[i] = uf; CUAL[i] = un; break; } CUESTA[i] = CUESTA[h]; CUAL[i] = CUAL[h]; i = h; }
    if (n === b) break;
    if (n !== a && f > ido[n] + falta(n) + 1e-3) continue; // ya se pasó por ahí más barato
    const i = n % NX, j = (n / NX) | 0;
    for (const [di, dj, l] of VECINOS) {
      const p = i + di, q = j + dj, m = p + q * NX;
      if (p < 0 || q < 0 || p >= NX || q >= NZ) continue;
      const g = ido[n] + l * 0.5 * (M[n] + M[m]);
      if (g >= ido[m] - 1e-4 || hay >= CUESTA.length) continue;
      ido[m] = g;
      viene[m] = n;
      const c = g + falta(m);
      let k = hay++;
      while (k) { const w = (k - 1) >> 1; if (CUESTA[w] <= c) break; CUESTA[k] = CUESTA[w]; CUAL[k] = CUAL[w]; k = w; }
      CUESTA[k] = c;
      CUAL[k] = m;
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
  // De un ramal a otro: se vuelve solo hasta donde se separan.
  if (Rd && Ra) { let i = 1; while (i < A.length - 1 && i < B.length - 1 && A[i][0] === B[i][0] && A[i][1] === B[i][1]) i++; if (i > 1) return [...A.slice(i - 1).reverse(), ...B.slice(i)]; }
  return [...A.slice(1).reverse(), ...busca(M, A[0], B[0]), ...B.slice(1)];
}
/** Fuera de la plaza no hay cuadrícula: si alguien está parado junto al camino, se le da la vuelta por el lado que ya le quedaba. (546) */
export function rodea(P, quienes) {
  for (const [x, z, r = 1.55] of quienes) {
    if (x < -14 || P.some(([a, b], i) => (!i || i === P.length - 1) && hypot(a - x, b - z) < r)) continue;
    for (let i = 1; i < P.length; i++) {
      const [a, b] = P[i - 1], u = P[i][0] - a, v = P[i][1] - b, l = hypot(u, v) || 1, k = ((x - a) * u + (z - b) * v) / (l * l), d = ((a + k * u - x) * v - (b + k * v - z) * u) / l;
      if (k <= 0 || k >= 1 || Math.abs(d) > r) continue;
      const s = d < 0 ? -1 : 1, n = [(s * v) / l, (-s * u) / l], h = r / l, en = (q, m) => [a + q * u + n[0] * (m - s * d), b + q * v + n[1] * (m - s * d)];
      P.splice(i, 0, ...[[k - h, r * 0.75], [k, r * 1.12], [k + h, r * 0.75]].filter(([q]) => q > 0.02 && q < 0.98).map(([q, m]) => en(q, m)));
      break;
    }
  }
  return P;
}
export const largoDe = (P) => P.reduce((l, p, i) => l + (i ? hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0);

/** El agua y la cuesta del prado que baja a ella, sin el muelle. */
const mojada = (x, z) => (Math.abs(z - 95.4) > 1.2 || x < 37) && aLaguna(x, z) < 2;
/** (645) En el agua se anda más despacio cuanto más hondo y más empinado: cada metro cuenta por más. Si no, salían de la laguna corriendo cuesta arriba.
 * (649) Y en el borde también, hasta donde la cuesta acaba: al pisar el prado pasaban de uno a cuatro metros por segundo de golpe. */
const pesa = ([a, b], [c, d]) => { const x = (a + c) / 2, z = (b + d) / 2, l = hypot(c - a, d - b); return mojada(x, z) || mojada(a, b) || mojada(c, d) ? l * (1 + 1.4 * tope((AGUA - campo(x, z)) / 0.8, 0, 1)) + 2.2 * Math.abs(campo(c, d) - campo(a, b)) : l; };
/** En trocitos de medio metro donde hay agua, para sentir la cuesta. */
const trocitos = (P) => P.flatMap((p, i) => { const q = P[i - 1], n = q ? Math.ceil(hypot(p[0] - q[0], p[1] - q[1]) / 0.5) : 1; return n < 2 || n > 60 || !Array.from({ length: n + 1 }, (_, k) => mojada(mezcla(q[0], p[0], k / n), mezcla(q[1], p[1], k / n))).some(Boolean) ? [p] : Array.from({ length: n }, (_, k) => [mezcla(q[0], p[0], (k + 1) / n), mezcla(q[1], p[1], (k + 1) / n)]); });
/**
 * Un paseo por esos puntos, a `vel`: `dura` lo que dura y `en(u)` da, a los `u` segundos, [x, z, hacia dónde mira, cuánto lleva andado, a qué
 * paso va de 0 a 1]. Arranca y se para despacio, y dobla las esquinas en curva.
 */
export function paseo(P, vel, mira = 0.45) {
  for (let v = 0; v < 3; v++) P = P.flatMap((p, i) => { if (!i) return [p]; const q = P[i - 1], fin = i === P.length - 1, n = [mezcla(q[0], p[0], i === 1 ? 0.5 : 0.25), mezcla(q[1], p[1], i === 1 ? 0.5 : 0.25)], m = [mezcla(q[0], p[0], 0.75), mezcla(q[1], p[1], 0.75)]; return fin ? [n, p] : [n, m]; });
  const moja = P.some(([x, z]) => enAgua(x, z)), L = [0];
  if (moja) P = trocitos(P);
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + (moja ? pesa(P[i - 1], P[i]) : hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])));
  const largo = L[L.length - 1], AC = 0.7;
  // (772) Al afinar la llegada a un puesto móvil, puede que pase justo por donde uno está (la maestra en la feria).
  // Espera un arranque, sin dar pasos. La vuelta siguiente vuelve a mirar dónde estará entonces. También vale un punto solo.
  if (largo === 0) {
    const punto = () => [P[0][0], P[0][1]];
    return { largo, dura: AC, punto, donde: punto, en: () => [...punto(), 0, 0, 0] };
  }
  const corto = largo < vel * AC, v = corto ? sqrt((largo * vel) / AC) : vel, ta = corto ? largo / v : AC, dura = largo / v + ta;
  const lleva = (w) => (w < ta ? (v * w * w) / (2 * ta) : w > dura - ta ? largo - (v * (dura - w) ** 2) / (2 * ta) : v * (w - ta / 2));
  const punto = (d) => { let i = 1; const e = tope(d, 0, largo); while (i < L.length - 1 && L[i] < e) i++; const k = (e - L[i - 1]) / (L[i] - L[i - 1] || 1); return [mezcla(P[i - 1][0], P[i][0], k), mezcla(P[i - 1][1], P[i][1], k)]; };
  return {
    largo, dura,
    /** Dónde queda el metro `d` de su camino. */
    punto,
    /** Solo el sitio, sin el rumbo: para mirar si se topa con alguien. */
    donde: (u) => punto(lleva(tope(u, 0, dura))),
    en(u) {
      const w = tope(u, 0, dura), d = lleva(w), [x, z] = punto(d), a = punto(d - mira), b = punto(d + mira);
      return [x, z, Math.atan2(b[0] - a[0], b[1] - a[1]), d, tope(min(w, dura - w) / ta)];
    },
  };
}

/** (641) Antes de voltear, la cara: cuánto mira ya hacia donde va a ir, y cuánto se encoge para tomar impulso. `falta`, lo que le queda por voltear; `n`, los segundos hasta que sale. */
export const antesDeIr = (falta, n) => ({ gira: tope(falta - 2 * PI * Math.round(falta / (2 * PI)), -0.7, 0.7) * paso(0.75, 0.35, n) * paso(-0.35, 0.05, n), prepara: paso(0.6, 0.2, n) * paso(-0.22, 0.08, n) });
/** Gira de un ángulo a otro por el lado corto. Con `lado` (1 o -1), si es media vuelta sigue por donde empezó y no cambia de idea a medio giro. */
export const gira = (a, b, k, lado = 0) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; if (lado && d * lado < -2) d += lado * 2 * PI; return a + d * k; };
const NUMEROS = ['mece', 'baja', 'gira', 'ladea', 'cielo', 'saluda', 'duerme', 'barre', 'anda', 'prepara', 'sienta', 'patalea', 'esconde', 'sube', 'golpea', 'malabar', 'resguarda', 'ofrece'];
/** De lo que hacía a lo que va a hacer, sin saltos: las posturas de las manos se funden una con otra (gestos.js: `capas`). */
export function entre(a, b, k) {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const h = { ...(k < 0.5 ? a : b) };
  for (const n of NUMEROS) h[n] = mezcla(a[n] ?? 0, b[n] ?? 0, k);
  h.brazo = (a.saluda ?? 0) > (b.saluda ?? 0) ? a.brazo : b.brazo;
  h.brinca = 0;
  if (Boolean(a.vueltaAgua) !== Boolean(b.vueltaAgua)) {
    const v = a.vueltaAgua ?? b.vueltaAgua;
    h.vueltaAgua = { ...v, k: v.k * (a.vueltaAgua ? 1 - k : k) };
  }
  const la = a.alarga, lb = b.alarga; // (666) el brazo que se estira se recoge o sale; de golpe, no
  if (la || lb) h.alarga = la && lb ? h.alarga : { ...(la ?? lb), k: (la ?? lb).k * (la ? 1 - k : k) };
  if (a.manos || b.manos) h.manos = [0, 1].map((i) => {
    const p = a.manos?.[i], q = b.manos?.[i];
    if (p === q) return p ?? null;
    // Lo que hacía se suelta solo si después no hace nada con esa mano; si lo hace, la postura nueva va encima.
    // (731) Y si la nueva no la ocupa del todo, la de antes se va soltando al final: si no, al terminar daría un brinquito.
    const l = q ? q.capas ?? [[q, 1]] : [], queda = q ? (l.reduce((r, [, g]) => r * (1 - g), 1) > 0.001 ? 1 - paso(0.5, 1, k) : 1) : 1 - k;
    return { capas: [...(p ? p.capas ?? [[p, 1]] : []).map(([m, g]) => [m, g * queda]), ...l.map(([m, g]) => [m, g * k])] };
  });
  return h;
}
