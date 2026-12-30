// (845) Cuándo sube cada tortuga a dejar sus huevos, por dónde y qué hace a cada segundo. Sale solo de la fecha y de la hora: todos los aparatos ven lo mismo, y no se guarda nada.
// Las fechas son las de El Salvador (las fuentes, en docs/campamentos/845-…): la golfina anida todo el año, sobre todo de mayo a octubre; la carey, de mediados de abril a mediados de octubre; la prieta, de noviembre a marzo;
// y la baule, muy de vez en cuando, de noviembre a febrero. En la playa de adelante salen de noche, como en la vida real. En la de atrás, que es solo de ellas, también de día.
import * as T from 'three';
import { ayer, hayArribada } from './noches.js';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, asin, atan2, ceil, cos, floor, hypot, max, min, round, sin } = Math, TAU = PI * 2;
/** Cuánto hay que girar para ir de `a` a `b`, por el lado corto. */
const vira = (a, b) => (((b - a + PI) % TAU) + TAU) % TAU - PI;

// ── Quién viene ──
const MES = (m, d) => m * 100 + d;
/** Las especies de esa fecha: primero, la que más viene. `rara`: la baule, que anida muy de vez en cuando. */
export function temporada(hoy) {
  const [a = 2026, m = 6, d = 1] = `${hoy || '2026-06-01'}`.split('-').map(Number), q = MES(m, d), l = [];
  if (q >= MES(5, 1) && q <= MES(10, 31)) l.push('golfina');
  if (q >= MES(4, 15) && q <= MES(10, 15)) l.push('carey');
  if (q >= MES(11, 1) || q <= MES(3, 31)) l.push('prieta');
  if (!l.includes('golfina')) l.push('golfina');
  return { son: l, rara: (q >= MES(11, 1) || q < MES(3, 1)) && [2, 7].includes((a * 372 + m * 31 + d) % 11) ? 'baule' : null, suerte: (a * 372 + m * 31 + d) % 2 };
}
const HORA = (h, m = 0) => h * 3600 + m * 60, CADA = 1200;
/** Los días que la carpa está en el prado (en-el-pueblo.js: CIRCO). */
const deCirco = (hoy) => { const d = `${hoy ?? ''}`.slice(5); return d >= '01-08' && d <= '01-14'; };
let guardadas = ['', null];
/** Las visitas de esa fecha: en cuál playa, quién, y a qué segundo del día empieza a salir del agua. */
export function visitas(hoy) {
  if (guardadas[0] === hoy && guardadas[1]) return guardadas[1];
  const { son, rara, suerte } = temporada(hoy), n = son.length, l = [];
  // Adelante, de noche: a las 7:12, a las 9:12 y antes de que amanezca. La baule, su noche, a las 8:12.
  // La semana del circo, con la carpa, su luz y el público ahí mismo, van todas a la de atrás.
  if (!deCirco(hoy)) {
    // Las noches de arribada, de las ocho en adelante la playa es de las golfinas (arribada.js).
    l.push({ playa: 'frente', k: son[0], de: HORA(19, 12) }); if (!hayArribada(hoy)) l.push({ playa: 'frente', k: son[1 % n], de: HORA(21, 12) }); if (!hayArribada(ayer(hoy))) l.push({ playa: 'frente', k: son[suerte % n], de: HORA(4, 32) });
    if (rara) l.push({ playa: 'frente', k: rara, de: HORA(20, 12) });
  }
  // Atrás, una cada veinte minutos, turnándose; la noche de la baule, ella va también ahí.
  for (let i = 0; i < 72; i++) l.push({ playa: 'atras', k: rara && i % 12 === 5 ? rara : son[(i + suerte) % 3 === 2 ? 1 % n : 0], de: i * CADA + 100 });
  guardadas = [hoy, l.sort((a, b) => a.de - b.de)];
  return guardadas[1];
}

// ── Por dónde ──
const senda = (P) => { const c = new T.CatmullRomCurve3(P.map(([x, z]) => new T.Vector3(x, 0, z))), L = c.getLength(), p = new T.Vector3(), t = new T.Vector3(); return { L, en: (d) => { const u = tope(d / L); c.getPointAt(u, p); c.getTangentAt(u, t); return [p.x, p.z, atan2(t.x, t.z)]; } }; };
/** Sube del mar al nido y vuelve por otro lado. Adelante sale por la poza de enfrente y anida donde se la ve en la portada y en la tele: ni el letrero ni el menú le caen encima. La baule, que es enorme, anida más abajo, lejos de las matas. Lo sembrado se aparta de ahí (costa.js: DONDE_SUBEN). */
const PLAYAS = {
  frente: (k) => (k === 'baule'
    ? { nido: [18.2, 128.4], sube: [[5.4, 152], [8.2, 146.6], [11.8, 141.6], [15.6, 136], [18.2, 128.4]], baja: [[18.2, 128.4], [14.9, 131.2], [12.2, 135.8], [9.2, 141.4], [6, 151]] }
    : { nido: [14.4, 115.6], sube: [[5.4, 151], [8.2, 145.5], [11.4, 141], [15, 136.8], [18.4, 131.5], [20.4, 126], [20.2, 121], [18.2, 117.9], [14.4, 115.6]], baja: [[14.4, 115.6], [16, 118.4], [16.2, 122.5], [16.2, 127.5], [14.2, 133], [11.4, 138], [8.6, 143], [6, 150]] }),
  atras: (k) => ({ nido: [-72.6, -47.6], sube: [[-68.4, -32], [-69, -37.4], [-70.4, -41], [-71.4, -44.4], [-72.6, -47.6]], baja: k === 'baule' ? [[-72.6, -47.6], [-75, -43.4], [-75.4, -38.6], [-73.8, -32]] : [[-72.6, -47.6], [-74.4, -45.2], [-75, -42], [-73.8, -38], [-72.6, -32]] }),
};

// ── Cómo camina ── La golfina y la carey mueven una aleta y después la otra; la prieta y la baule, las dos a la vez. Por eso cada una deja su huella.
/** `juntas`: las dos a la vez. `avanza`, metros por paso; `dura`, segundos; descansa `pausa` segundos cada `cada` pasos. `jala`: qué parte del paso empuja. */
export const PASO = {
  golfina: { juntas: false, avanza: 0.74, dura: 2.3, cada: 8, pausa: 2.8, jala: 1 },
  carey: { juntas: false, avanza: 0.86, dura: 2.5, cada: 8, pausa: 3, jala: 1 },
  prieta: { juntas: true, avanza: 1.12, dura: 3.2, cada: 5, pausa: 3.6, jala: 0.58 },
  baule: { juntas: true, avanza: 1.70, dura: 4.4, cada: 4, pausa: 4.8, jala: 0.58 },
};
/** Un paso empieza y acaba parado, y a la mitad va más rápido. */
const suave = (u) => u - sin(TAU * u) / TAU;
/** Los pasos de un camino de `L` metros. `en(t)`: cuántos lleva dados enteros (`i`), por dónde va el que está dando (`u`) y los metros andados. */
function pasos({ avanza, dura, cada, pausa, jala }, L) {
  const n = max(1, round(L / avanza)), p = L / n, vez = cada * dura + pausa, tarda = n * dura + floor((n - 1) / cada) * pausa;
  return { n, p, tarda, empieza: (i) => i * dura + floor(i / cada) * pausa, en: (t) => { if (t <= 0) return { i: 0, u: 0, d: 0 }; if (t >= tarda) return { i: n, u: 0, d: L }; const b = floor(t / vez), r = t - b * vez, j = min(cada, floor(r / dura)), i = b * cada + j, u = j < cada ? r / dura - j : 0; return { i, u, d: p * (i + suave(tope(u / jala))) }; } };
}
/** Dónde apoya la aleta de adelante, en la medida de su cuerpo (cuerpo-de-tortuga.js): a lo largo y lo que la curva la echa atrás. `q`, qué tan larga la tiene al lado de la de la cría. */
const APOYA = 4.34, CURVA = 1.47, R = hypot(APOYA, CURVA), DE_MAS = atan2(CURVA, APOYA);
export const giroPara = (z, q = 1) => asin(tope(z / (R * q), -0.98, 0.98)) + DE_MAS;

// ── El rato entero ──
/** Lo que tarda cada cosa en el nido: la cama, el hoyo, poner, tapar y darse la vuelta. */
export const NIDO = { cama: 28, hoyo: 44, pone: 60, tapa: 40, vuelta: 26 };
const hechos = new Map();
/** Todo lo de una visita por el camino `P`: { nido, sube, baja }. Sus pasos y a qué hora empieza cada cosa. `talla`: por cuánto se agranda su cuerpo; `F`, su paso. */
export function visitaPor(P, playa, k, talla, F = PASO[k]) {
  const sube = senda(P.sube), baja = senda(P.baja), a = pasos(F, sube.L), b = pasos(F, baja.L), t1 = a.tarda, t2 = t1 + NIDO.cama, t3 = t2 + NIDO.hoyo, t4 = t3 + NIDO.pone, t5 = t4 + NIDO.tapa, t6 = t5 + NIDO.vuelta, t7 = t6 + b.tarda, llega = sube.en(sube.L)[2], sale = baja.en(0)[2], gira = vira(llega, sale);
  return { playa, k, gira: gira / max(2, ceil(abs(gira) / 0.34)), nido: P.nido, sube, baja, a, b, T: [t1, t2, t3, t4, t5, t6, t7], llega, sale, talla };
}
export function visita(playa, k, talla) {
  const llave = playa + k; if (!hechos.has(llave)) hechos.set(llave, visitaPor(PLAYAS[playa](k), playa, k, talla));
  return hechos.get(llave);
}
/**
 * Qué hace a los `t` segundos de empezar: { x, z, ry, va: 'sube' | 'cama' | 'hoyo' | 'pone' | 'tapa' | 'vuelta' | 'baja', i, u, q }: `i` y `u`, el paso que da; `q`, los segundos que lleva en eso. Nulo si no está.
 */
export function donde(v, t) {
  if (t < 0 || t >= v.T[6]) return null;
  const [t1, t2, t3, t4, t5, t6] = v.T;
  if (t < t1) { const { i, u, d } = v.a.en(t), [x, z, ry] = v.sube.en(d); return { x, z, ry, va: 'sube', i, u, p: v.a.p, q: t, n: v.a.n }; }
  const [x, z] = v.nido;
  if (t < t5) { const [va, de] = t < t2 ? ['cama', t1] : t < t3 ? ['hoyo', t2] : t < t4 ? ['pone', t3] : ['tapa', t4]; return { x, z, ry: v.llega, va, i: 0, u: 0, p: 0, q: t - de, n: 0 }; }
  if (t < t6) { const n = max(2, round(vira(v.llega, v.sale) / v.gira)), w = ((t - t5) / NIDO.vuelta) * n, i = min(n - 1, floor(w)), u = w - i; return { x, z, ry: v.llega + v.gira * (i + suave(tope(u / 0.58))), va: 'vuelta', i, u, p: v.gira, q: t - t5, n }; }
  const { i, u, d } = v.b.en(t - t6), [X, Z, ry] = v.baja.en(d); return { x: X, z: Z, ry, va: 'baja', i, u, p: v.b.p, q: t - t6, n: v.b.n };
}
/** La visita que hay a esa hora en una playa, o la que está por venir en menos de `antes` segundos; con lo que lleva de empezada. Se queda un rato más (`despues`), mientras se borra la huella. */
export function quienViene(hoy, playa, doce, talla, { antes = 45, despues = 90 } = {}) {
  // De mediodía en adelante, la app cuenta los segundos hacia la medianoche que viene: en negativo (dia-3d.js: desdeLasDoce).
  const seg = ((doce % 86400) + 86400) % 86400;
  for (const q of visitas(hoy)) { if (q.playa !== playa) continue; const v = visita(playa, q.k, talla(q.k)), t = seg - q.de; if (t >= -antes && t < v.T[6] + despues) return { v, t, k: q.k, de: q.de }; }
  return null;
}
export { abs, cos, floor, hypot, max, mezcla, min, paso, PI, round, sin, TAU, tope };
