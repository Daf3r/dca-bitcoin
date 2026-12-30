// (844) Cómo salta un delfín, por dónde rompe el agua y cuándo pasa la manada. Solo cuentas, sin dibujar nada: lo leen también las pruebas y los avisos de la tele. Un delfín se dice con [x, y, z, rumbo, cabeceo, cuánto se arquea].
const { sin, cos, atan2, floor, abs } = Math;
/** Su talla: nueve metros y medio, para que se vea desde el pueblo. Hasta dónde llegan su cola y su hocico, desde el centro. */
export const TALLA = 1.8, COLA = -2.6 * TALLA, NARIZ = 2.55 * TALLA;
/** Un salto: `L`, lo que avanza; `T`, los segundos; `alto` y `hondo`, hasta dónde sube y de dónde sale su centro. Empieza y acaba con todo el cuerpo debajo del agua. */
export const SALTO = { L: 14, T: 3.3, alto: 3.5, hondo: 5.4 }, GRANDE = { L: 16, T: 3.7, alto: 5.2, hondo: 5.4 };
/** A `u` del salto, de 0 a 1: [cuánto ha avanzado desde la mitad, a qué altura del agua va, cabeceo, cuánto se arquea]. */
export const enElAire = ({ L, alto, hondo }, u) => { const k = u - 0.5, H = alto + hondo; return [L * k, H * (1 - 4 * k * k) - hondo, atan2(-8 * k * H, L), 0.52 - 0.9 * k * k]; };
/** Un punto de su cuerpo, a `s` metros del centro hacia el hocico: [cuánto adelante, cuánto arriba]. Se dobla igual que en el sombreador (cria-compania.js). */
export const enSuCuerpo = (s, p, arquea) => { const k = 0.32 * arquea, a = abs(k) < 1e-3 ? s : sin(k * s) / k, b = abs(k) < 1e-3 ? 0 : (cos(k * s) - 1) / k; return [a * cos(p) - b * sin(p), a * sin(p) + b * cos(p)]; };
/** Por dónde lo corta el agua: [cuánto adelante del centro, a qué altura del cuerpo, qué tan parado va]. Puede ser en dos lugares, o en ninguno. */
export function corta(y, p, arquea) {
  const N = 26, L = []; let a = null;
  for (let i = 0; i <= N; i++) { const s = COLA + ((NARIZ - COLA) * i) / N, [f, h] = enSuCuerpo(s, p, arquea), q = [f, y + h, s]; if (a && a[1] > 0 !== q[1] > 0) { const t = a[1] / (a[1] - q[1]); L.push([a[0] + (q[0] - a[0]) * t, a[2] + (q[2] - a[2]) * t, abs(sin(atan2(q[1] - a[1], q[0] - a[0])))]); } a = q; }
  return L;
}
/** En qué momento del salto asoma el hocico, en cuál toca el agua otra vez y en cuál entra la cola: a cuánto del salto y cuánto adelante. */
export function rompe(S) {
  const cruza = (s, sube) => { let antes = null; for (let i = 0; i <= 400; i++) { const u = i / 400, [x, y, p, arq] = enElAire(S, u), [f, h] = enSuCuerpo(s, p, arq), on = y + h > 0; if (antes !== null && on !== antes && on === sube) return [u, x + f]; antes = on; } return [0.5, 0]; };
  return { sale: cruza(NARIZ, true), entra: cruza(NARIZ, false), acaba: cruza(COLA, false) };
}

// ── La manada ── Tres que pasan de largo cada tantos minutos, siempre por el lado del mar en que la cría no está: así nunca le pasan por delante, ni andan otros mientras su amigo la visita.
const CADA = 210, azar = (n, k) => { const v = sin(n * 12.9898 + k * 78.233 + 4.1) * 43758.5453; return v - floor(v); };
export const MANADA = { son: 3, va: SALTO.L / SALTO.T, ciclo: 5.7, dura: 26, tras: [0, 1.0, 1.75], lado: [0, 6.5, -6] };
/** Por dónde: noventa y ocho metros desde `x`, donde se los ve desde la portada: a la izquierda, entre el faro y las palmeras; a la derecha, delante de la isla de Bruma. */
const POR = { izquierda: { x: -196, z: -196 }, derecha: { x: 80, z: -168 } };
/** La pasada que toca a los `doce` segundos del día, o nada: { w, por, hacia, n }. `cria(s)`, dónde está la cría entonces. */
const pasadas = new Map();
export function pasada(doce, cria) {
  const n = floor(doce / CADA), t0 = n * CADA + 12 + azar(n, 1) * (CADA - 60), w = doce - t0; if (w < 0 || w > MANADA.dura + 6) return null;
  if (!pasadas.has(n)) { if (pasadas.size > 8) pasadas.clear(); const a = cria(t0 - 40), b = cria(t0 + MANADA.dura + 40), lado = a.x * b.x > 0 && Math.min(abs(a.x), abs(b.x)) > 60 && a.z < -60 && b.z < -60 && ![0, 0.25, 0.5, 0.75, 1].some((k) => cria(t0 + k * (MANADA.dura + 6)).visita === 'delfin') ? -Math.sign(a.x) : 0; pasadas.set(n, azar(n, 2) < 0.8 && lado ? { por: lado > 0 ? POR.derecha : POR.izquierda, hacia: azar(n, 3) < 0.5 ? 1 : -1 } : null); }
  const e = pasadas.get(n); return e && { ...e, w, n, t0 };
}
/** Dónde va el delfín `j` de la manada a los `w` segundos de la pasada, y en qué salto; nada si va por debajo. */
export function enManada({ por, hacia }, j, w) {
  const t = w - MANADA.tras[j], i = floor(t / MANADA.ciclo), c = t - i * MANADA.ciclo, u = c / SALTO.T; if (t < 0 || i > 3 || u > 1) return null;
  const [s, y, p, arq] = enElAire(SALTO, u), m = MANADA.va * (i * MANADA.ciclo) + SALTO.L / 2 + s; return { i, c, u, e: [por.x + (hacia > 0 ? m : 98 - m), y, por.z + MANADA.lado[j], (hacia * Math.PI) / 2, p, arq] };
}
