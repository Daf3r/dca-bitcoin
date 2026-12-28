// (680) Dónde viven y a dónde van los tres hermanos en el reino: el balcón de los libros, el atajo por la torre, la calle del castillo y lo que hace cada uno en cada rato. En la plaza hacen lo de siempre, así que eso
// y casi todos los gestos salen de ../tres-lugares.js; aquí va lo que cambia, con los mismos nombres.
import * as T from 'three';
import { TOMA as V } from './gestos.js';
import { enLargo, largos } from './terreno.js';
import { alCamino } from './tres-camino.js';
import { escalera } from './tres-cosas.js';
import { deNoche } from './tres-noche.js';
import * as VALLE from '../tres-lugares.js';
import { LIBRERIA, PORTAL } from './taller.js';
import { mezcla, paso, tope } from './util.js';

export * from '../tres-lugares.js';

const { abs, atan2, cos, floor, hypot, max, min, round, sin, PI } = Math;
const { capas, entre, porEscalones, seno, vuelta } = VALLE;
export const ANDAN = true;
/** El piso del balcón. */
export const NIDO = 35.8;

// ── La torre de los libros ── Arriba, el atajo es la trampilla de detrás del balcón; abajo, esta puerta, que da a la calle. Por dentro hay una escalera.
const [TX, TZ] = [LIBRERIA[0] + sin(PORTAL.mira) * PORTAL.lejos, LIBRERIA[1] + cos(PORTAL.mira) * PORTAL.lejos], TR = PORTAL.mira;
/** Un punto de la puerta: `a`, los metros que se ha salido; `l`, a un lado. Y al revés. */
const enTorre = (a, l = 0) => [TX + sin(TR) * a + cos(TR) * l, TZ + cos(TR) * a - sin(TR) * l], porTorre = (x, z) => { const dx = x - TX, dz = z - TZ; return [dx * sin(TR) + dz * cos(TR), dx * cos(TR) - dz * sin(TR)]; };

/** Dónde va lo suyo, [x, y, z, hacia dónde mira]. */
export const PUESTOS = { ...VALLE.PUESTOS, trampilla: [59.9, NIDO - 0.02, -4.2, 0], manta: [57.2, NIDO - 0.01, 1.9, 0], tablita: [55.2, 35.55, -4.46, 0.03], arcon: [53.85, NIDO, -3.15, 0], bandeja: [53.85, NIDO + 0.86, -3.15, 0], libro: [51.99, NIDO + 0.84, -1.62, 1.77], almohada: [61.7, NIDO - 0.03, 0.87, 0], paraguas: [55.95, NIDO, -1.6, 0], torre: [TX, PORTAL.piso, TZ, TR] };
/** Dos gradas, del balcón a la calle. */
export const ESCALERA = escalera([[53.5, 0.9], [52.6, 0.55], [51.4, 0.05], [50.2, -0.75]], NIDO, 35.35, 2, [1.1, 0.5]);
export const TALA = [];
/** (772) Tablas más largas para que el pequeño pueda sentarse y levantarse sin atravesar la cuerda. Gradas frente al hueco del balcón (murallas.js). */
export const TABLADO = { ...VALLE.TABLADO, x: 57.1, z: 4.7, ancho: 9.2, grada: 2, salta: true, pata: [2.3, -2.1, -3.5] };

// ── La calle ── Se cuenta en metros del camino de «Tú». El suelo está medido: las losas suben y bajan un poco, y en las cuestas hacen gradas.
/** A cuánto del eje del camino se pisa, en centímetros, cada dos metros desde el 234. */
const LOSAS = [31, 37, 38, 38, 38, 38, 38, 38, 38, 38, 37, 38, 38, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 38, 37, 37, 38, 40, 41, 41, 34, 41, 55, 63, 60, 44, 39, 38, 39, 41, 41, 42, 39, 38, 37, 40, 41, 47, 58, 55, 45, 56, 54, 49, 38, 36, 37, 38, 42, 42, 45, 46, 46, 50, 60, 52, 48, 46, 40];
const DE = 234, FIN = largos.at(-1), losa = (s) => { const u = tope((s - DE) / 2, 0, LOSAS.length - 1.001), i = floor(u); return mezcla(LOSAS[i], LOSAS[i + 1], u - i) / 100; };
/** Un punto de la calle: `s`, el metro del camino; `l`, a un lado. */
export const calle = (s, l = 0) => { const { p } = enLargo(tope(s, 0, FIN)), a = enLargo(max(0, s - 0.5)).p, b = enLargo(min(FIN, s + 0.5)).p, dx = b.x - a.x, dz = b.z - a.z, n = hypot(dx, dz); return [p.x + (l * dz) / n, p.z - (l * dx) / n]; };
/** Por la calle, de un metro a otro. */
const porCalle = (a, b, l = 0) => { const n = max(1, round(abs(b - a) / 2)); return Array.from({ length: n + 1 }, (_, i) => calle(mezcla(a, b, i / n), l)); };
let pasos = null;
/** El metro de la calle más cercano a un punto: [metro, a qué distancia, a qué altura va el camino]. */
function enCalle(x, z) {
  pasos ??= Array.from({ length: floor((FIN - DE) * 4) }, (_, i) => { const { p } = enLargo(DE + i / 4); return [p.x, p.z, p.y]; });
  let k = 0, d = Infinity;
  const mira = (i) => { const e = (pasos[i][0] - x) ** 2 + (pasos[i][1] - z) ** 2; if (e < d) { d = e; k = i; } };
  for (let i = 0; i < pasos.length; i += 6) mira(i);
  for (let i = max(0, k - 6), n = min(pasos.length - 1, k + 6); i <= n; i++) mira(i);
  return [DE + k / 4, Math.sqrt(d), pasos[k][2]];
}
/** La terraza de la corona, en lo alto, y el prado del pozo. */
const ALTO = 51.62, PRADO = 27.5;
export const pisoAbajo = (x, z) => {
  if (z > 60) return VALLE.pisoAbajo(x, z);
  const [s, d, y] = enCalle(x, z), [a, l] = porTorre(x, z), fuera = paso(1.62, 1.95, d);
  const losas = y + losa(s), aLado = s > 366 ? ALTO : s > 311 && s < 330 ? y + 0.3 : s < 254 ? PRADO : y - 0.06, h = mezcla(losas, aLado, fuera);
  return a < 1.7 && abs(l) < 1.6 ? mezcla(PORTAL.piso, h, paso(1.05, 1.6, a)) : h;
};
export const enPuerta = (x, z) => { const [a, l] = porTorre(x, z); return z < 60 && a > -2.2 && a < 2.4 && abs(l) < 2.2 ? 'torre' : ''; };
export const dentroDe = (x, z) => { const [a, l] = porTorre(x, z); return (z < 60 && a < -0.75 && abs(l) < 1.8) || hypot(x - VALLE.DETRAS[0], z - VALLE.DETRAS[1]) < 0.3; };

/** El atajo: se brinca de espaldas a la trampilla, de cara al valle. Abajo no hay bodega: a la calle se sale por la torre y a la plaza por detrás de las casas. */
export const ATAJO = { ...VALLE.ATAJO, trampa: [PUESTOS.trampilla[0], PUESTOS.trampilla[2]], frente: [60.3, 0.2, 0.05], salen: {} };
export const POR = { torre: { dentro: enTorre(-1.7), puerta: [enTorre(0.6), enTorre(1.8)], adentro: 16, deArriba: 3.2, via: [] } };
export const porDetras = () => true;
/** Del portillo de atrás al prado se cruza el camino entre dos faroles, sin pasar por la plaza ni dar la vuelta por la escuela. */
VALLE.PLANO.CAMINOS.push(['patio', 'norte', [-8.2, 83.6], [-5.8, 88.3], [-2.5, 87.1], [-1.6, 92], [-1.4, 96]]);
export const RODEOS = { camisita: [[55, 3], [57.4, 3.2], [59.6, 2.6]], chiquitin: [[59.6, 2.5]], guia: [] };

export const BAJADA = 302;
export const { ARRIBA, cuestaArriba, metroDe, separa, saludar, rutaACamino } = alCamino({ BAJADA, ESCALERA, NIDO, saludan: () => RATOS.saludan, dentro: [58.8, -1.8] });
export const HOMBROS = { ...VALLE.HOMBROS, guia: [56.4, -0.6, PI], chiquitin: [56.5, 2.85, PI] };

// ── La ronda ── Una vuelta cerrada: del puesto del guardia, por el prado y alrededor de las piedras, a la calle, y por ella de regreso.
const RUTA = new T.CatmullRomCurve3([[-4.3, 4.2], [-2.2, 2.6], [0.4, 3], [1.7, 5], [2.1, 7.2], [1.3, 8.8], [-0.9, 7.9], [-3.4, 7.5], [-5.6, 7.7], [-6.2, 6]].map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal'), VUELTA = RUTA.getLength();
/** `FILA`: cuántos metros atrás del guardia va cada uno; `ALTO_AHI`: en qué metro de la vuelta se paran, ya en la calle; `CADA`: lo que dura una vuelta con su parada. */
const FILA = { guarda: 0, chiquitin: 3.1, camisita: 6, guia: 9.3 }, ALTO_AHI = VUELTA * 0.69, PASO = 1.05, tramo = (D) => D / PASO + 0.8, PARADA = 9.5, IDA = tramo(ALTO_AHI), REGRESO = tramo(VUELTA - ALTO_AHI), CADA = IDA + PARADA + REGRESO + 1.6;
/** Lo que lleva andado quien recorre `D` metros y ya lleva `u` segundos: arranca y frena suave. */
const anda = (u, D) => { const r = 0.8, n = tramo(D), t = tope(u, 0, n), f = (x) => (PASO * x * x) / (2 * r); return t < r ? f(t) : t > n - r ? D - f(n - t) : PASO * (t - r / 2); };
/** En qué va la ronda en el segundo `c`: `s`, los metros del guardia; `v`, a qué paso; `w`, los segundos desde que se pararon. */
const enRonda = (c, dura) => { const [w, k] = vuelta(c - 4, CADA, dura - 2), s = (u) => anda(u, ALTO_AHI) + anda(u - IDA - PARADA, VUELTA - ALTO_AHI); return w < 0 ? { s: c < 4 ? 0 : floor((dura - 6) / CADA) * VUELTA, v: 0, w: -99, k } : { s: k * VUELTA + s(w), v: tope((s(w + 0.05) - s(w - 0.05)) / 0.1 / PASO), w: w - IDA, k }; };
/** Dónde va `q` en la ronda: { x, z, ry, anda, dist }. */
export function vaDeRonda(q, c, dura) {
  const { s, v } = enRonda(c, dura), u = (((s - FILA[q]) / VUELTA) % 1 + 1) % 1, p = RUTA.getPointAt(u), t = RUTA.getTangentAt(u);
  return { x: p.x, z: p.z, ry: atan2(t.x, t.z), anda: v, dist: s };
}
const enFilaDe = (q) => { const { x, z, ry } = vaDeRonda(q, 0, 999); return [x, z, ry]; };
/** El saludo militar: con la patita en la frente, firmes. */
const FIRMES = { en: [27, 79, 15], dedos: [-0.75, 0.55, 0.1], palma: [-0.2, -0.6, 0.75], polo: [50, 56, 0] };
/** El guardia, siempre en su puesto: se asoma a un lado y al otro y, a la hora de la ronda, va delante. Al pararse se voltea a verlos. @param {{ c: number, dura: number } | null} r la ronda de hoy */
export function guardia(r, t) {
  const c = r ? r.c : -1, si = r && c > -1 && c < r.dura + 1, d = vaDeRonda('guarda', si ? tope(c, 0, r.dura) : 0, r?.dura ?? 999), { w } = si ? enRonda(tope(c, 0, r.dura), r.dura) : { w: -99 }, v = entre(0.4, 1.5, 7.6, 8.8, w), dice = entre(2.2, 2.9, 5.6, 6.4, w), solo = si ? paso(-1, 3, c) * (1 - paso(r.dura - 2, r.dura + 1, c)) : 0;
  // En su puesto, de cara a la calle.
  return { ...d, y: pisoAbajo(d.x, d.z), ry: mezcla(0.25, d.ry, solo) + PI * v, h: { anda: max(d.anda, 0.42 * 4 * tope((w - 0.4) / 1.1) * (1 - tope((w - 0.4) / 1.1)) + 0.42 * 4 * tope((w - 7.6) / 1.2) * (1 - tope((w - 7.6) / 1.2))), zanco: (d.dist + v * 1.7) / (0.577 * TALLA_GUARDIA), gira: 0.45 * sin(t * 0.31) * (1 - solo) + 0.3 * dice * sin(w * 1.7), baja: 0.12 * dice * max(0, sin(w * 3.4)), mece: 0.15 * sin(t * 0.7) * (1 - d.anda) } };
}
export const TALLA_GUARDIA = 3.4;
/** El cartero, en la calle del castillo: sale de la torre un poco antes que ellos y se va cuando ya se fueron. */
const REPARTE = [22.9, 9.6, 0.25], VA_CARTERO = { antes: 75, luego: 26 };

// ── Lo que hacen ──
const hace = (r, q) => VALLE.RATOS[r].hace[q];
/** Un rato en la calle: `metro`, dónde la deja cada quien; `desvio`, sus últimos pasos hasta su sitio; `lado`, quien no va por el centro, para no rozar a los que ya están. */
const enLaCalle = (R, metro, desvio = {}) => ({ talla: 'abajo', por: 'torre', metro, desvio, ...R, entra: Object.fromEntries(Object.keys(metro).map((q) => [q, [...porCalle(306.6, metro[q], R.lado?.[q]), ...(desvio[q] ?? [])]])), sale: Object.fromEntries(Object.keys(metro).map((q) => [q, [...(desvio[q] ?? [])].reverse().concat(porCalle(metro[q], 306.6, R.lado?.[q]))])) });
/** En qué va el juego del castillo: cada `n` segundos, el de la corona manda, uno se inclina, el otro se cuadra y los tres se ríen. */
const MANDA = 27, manda = (c, dura) => { const [w, k] = vuelta(c - 5, MANDA, dura - 6); return { w, k, al: entre(0.6, 1.3, 3.2, 4, w), se: entre(2.2, 3.4, 8, 9.4, w), ch: entre(10.4, 11.1, 13, 13.8, w), firme: entre(11.6, 12.1, 16.8, 17.4, w), rie: entre(18.4, 19, 23.4, 24.4, w) }; };
/** La corona de papel: `toma`, en qué segundo la levanta; `pone`, cuándo le queda en la cabeza. Antes de irse la deja donde estaba. */
const CORONA = { toma: 1.6, pone: 3.6 }, conCorona = (c, dura) => { const q = dura - c, { toma, pone } = CORONA; return { mano: paso(toma - 0.15, toma + 0.35, c) * paso(toma - 0.15, toma + 0.35, q), puesta: paso(pone - 0.35, pone, c) * paso(pone - 0.35, pone, q), alcanza: entre(toma - 1.1, toma - 0.2, toma + 0.2, toma + 0.9, c) + entre(toma - 1.1, toma - 0.2, toma + 0.2, toma + 0.9, q), vuelta: paso(toma + 0.8, pone - 0.3, c) * paso(toma + 0.8, pone - 0.3, q), sube: entre(toma + 0.25, pone - 0.75, pone + 0.1, pone + 0.8, c) + entre(toma + 0.25, pone - 0.75, pone + 0.1, pone + 0.8, q) }; };
/** La escoba: cuándo la toma quien va a cargarla y cuánto antes de irse la deja. */
const conEscoba = (c, dura) => paso(1.1, 1.9, c) * paso(1.1, 1.9, dura - c);
const BUSCA = { en: [45, 31, 14], dedos: [0.7, -0.2, 0.6], palma: [-0.4, -0.5, 0.6], polo: [47, 32, -12] }, A_LA_CABEZA = { en: [23, 98, 12], dedos: [-0.6, 0.7, 0.1], palma: [-0.7, 0, 0.2], polo: [50, 60, 0] };

/** Donde alcanza la corona, que está a su derecha, en el banquito. */
const AL_BANQUITO = { ...BUSCA, en: [45, 36, 0] };

/** (681) Desde dónde se les mira en la calle del castillo; en la plaza, desde donde siempre. */
export const MIRAS = {
  ...VALLE.MIRAS, ronda: [[22, 46, 22], [0.5, 28.6, 6], 22], castillo: [[36, 43.5, 13], [36, 41.2, -6], 24], cartas: [[27, 47, 27], [25.6, 31.4, 10], 27], gato: [[14.6, 40, 30], [3.4, 30.8, 6.4], 27], atardecer: [[20.6, 55.2, -1], [23.4, 53.6, -12], 36],
};
export const A_UN_LADO = { chiquitin: [0, 60.2, 2.9, -0.62], camisita: [0.35, 55.4, 2.9, -0.55], guia: [0.8, 57.4, -1.4, -0.45] };

export const RATOS = {
  ...VALLE.RATOS, ...VALLE.porAtras(VALLE.RATOS),
  arriba: { ...VALLE.RATOS.arriba, estan: { camisita: [53, 1.5, 0.2], chiquitin: [60.4, 2.3, -0.1], guia: [56.4, -0.6, 0.02] } },
  ...deNoche({ estan: { guia: [56.75, 0.2, 0], camisita: [53.05, 1.55, 0.12], chiquitin: [60.15, 2, -0.1] }, asiento: { guia: [57, NIDO + 0.1, -0.1], camisita: [53.45, NIDO + 0.1, 1.4], chiquitin: [60, NIDO + 0.1, 1.7] }, cama: [58.55, NIDO + 0.1, 1.5], ronda: { camisita: [[51.7, 0.25, 0.2]], chiquitin: [[61.5, 0.6], [61.6, -0.2, 1.1]] }, piso: porEscalones(ESCALERA, NIDO) }),
  // 8:30, la curva del pozo: hacen la ronda detrás del guardia. Cuando él se voltea, los tres se cuadran.
  ronda: enLaCalle({
    fila: ['chiquitin', 'camisita', 'guia'], suben: ['guia', 'camisita', 'chiquitin'], estan: { camisita: enFilaDe('camisita'), chiquitin: enFilaDe('chiquitin'), guia: enFilaDe('guia') }, va: vaDeRonda,
    cosas: (c, dura) => ({ escoba: { de: 'pozo', k: conEscoba(c, dura) } }),
    hace: {
      camisita(c, dura) {
        const { v, w } = enRonda(c, dura), firme = entre(1.5, 1.9, 7.4, 8, w);
        return { cielo: 0.18 * v + 0.12 * firme, mece: 0.25 * v * sin(c * 4.4), gira: 0.12 * sin(c * 0.6) * (1 - firme) * (1 - v), manos: [null, capas([FIRMES, firme])] };
      },
      // Va detrás del guardia con una escoba por lanza; marcha con más ganas que nadie, y al cuadrarse le gana la risa.
      chiquitin(c, dura) {
        const { v, w } = enRonda(c, dura), k = conEscoba(c, dura), busca = entre(0.3, 1.1, 1.5, 2.3, c) + entre(0.3, 1.1, 1.5, 2.3, dura - c), firme = entre(1.9, 2.3, 7.4, 8, w), rie = entre(5.2, 5.6, 6.8, 7.3, w), b = w > 8 && w < 8.62;
        return { cielo: 0.3 * v + 0.2 * firme, mece: 0.55 * v * sin(c * 4.4) + 0.6 * rie * sin(c * 13), ladea: 0.1 * v * sin(c * 4.4), brinca: b ? (w - 8) / 0.62 : 0, gira: 0.2 * sin(c * 0.7) * (1 - firme) * (1 - v), manos: [capas([FIRMES, firme]), capas([BUSCA, busca * (1 - k)], [V.vara, k])] };
      },
      guia(c, dura) {
        const { v, w } = enRonda(c, dura), firme = entre(1.2, 1.7, 7.2, 7.9, w), ve = entre(3.8, 4.4, 6.4, 7, w);
        return { cielo: 0.1 * firme * (1 - ve), baja: 0.22 * ve, mece: 0.12 * v * sin(c * 4.4), gira: 0.1 * sin(c * 0.5) * (1 - firme), manos: [capas([V.panza, 0.7 * (1 - v) * (1 - firme)]), capas([FIRMES, firme])] };
      },
    },
  }, { chiquitin: 241.4, camisita: 243.6, guia: 246.4 }),
  // 10:00, la puerta del castillo: hoy manda el de la camisita, con su corona de papel. El guía se inclina y el chiquitín cuida la puerta con una escoba.
  castillo: enLaCalle({
    fila: ['guia', 'camisita', 'chiquitin'], suben: ['chiquitin', 'camisita', 'guia'], estan: { camisita: [35.8, -6.75, 0], guia: [32.5, -5.1, 0.7], chiquitin: [39.15, -6.6, -0.25] },
    cosas: (c, dura) => ({ escoba: { de: 'castillo', k: conEscoba(c, dura) }, corona: conCorona(c, dura) }),
    hace: {
      camisita(c, dura) {
        const { al, ch, rie, w } = manda(c, dura), { alcanza, sube } = conCorona(c, dura), b = w > 19.2 && w < 21.68, quieto = 1 - max(al, ch, rie, alcanza, sube);
        return { gira: 0.42 * ch - 0.45 * al + 0.3 * alcanza + 0.15 * sin(c * 0.45) * quieto, cielo: 0.2 * quieto + 0.1 * (al + ch), baja: 0.3 * alcanza, mece: 0.2 * sin(c * 0.9) * (1 - rie) + 0.5 * rie * sin(c * 5), brinca: b ? 0.7 * (((w - 19.2) % 0.62) / 0.62) : 0, prepara: seno(18.75, 19.25, w),
          manos: [capas([V.senala, al], [V.sube, rie], [V.panza, 0.75 * quieto]), capas([AL_BANQUITO, alcanza], [A_LA_CABEZA, sube], [V.senala, ch], [V.sube, rie], [V.panza, 0.75 * quieto])] };
      },
      // Hace la reverencia hasta abajo, con la patita en el pecho.
      guia(c, dura) {
        const { se, ch, rie } = manda(c, dura);
        return { baja: 0.9 * se, inclina: 0.5 * se, prepara: 0.35 * se, gira: 0.35 * ch + 0.1 * sin(c * 0.4) * (1 - se), mece: 0.2 * sin(c * 0.6) * (1 - rie) + 0.6 * rie * sin(c * 7), ladea: 0.08 * ch, manos: [capas([V.abre, 0.5 * se], [V.panza, rie]), capas([V.cruza, se], [V.panza, max(rie, 0.6 * ch)])] };
      },
      chiquitin(c, dura) {
        const { firme, rie, w } = manda(c, dura), k = conEscoba(c, dura), busca = entre(0.3, 1.1, 1.5, 2.3, c) + entre(0.3, 1.1, 1.5, 2.3, dura - c), va = k * (1 - firme) * (1 - rie), b = w > 19 && w < 22.1;
        return { cielo: 0.15 * k + 0.2 * firme, gira: 0.4 * va * sin(c * 0.7), mece: 0.3 * sin(c * 0.9) * (1 - firme) + 0.4 * rie * sin(c * 6), brinca: b ? ((w - 19) % 0.62) / 0.62 : 0, prepara: seno(18.55, 19.05, w), manos: [capas([FIRMES, firme], [V.sube, rie]), capas([BUSCA, busca * (1 - k)], [V.vara, k])] };
      },
    },
  }, { camisita: 321.6, guia: 325.4, chiquitin: 318.9 }),
  // 11:30, la calle del castillo: el guía ayuda al cartero, el de la camisita toca la puerta y el chiquitín ya se cansó.
  cartas: enLaCalle({
    // `filaPuerta`: si salen de la torre, el de la camisita va al final, para que nadie le pase rozando en la puerta del vecino.
    fila: ['guia', 'camisita', 'chiquitin'], filaPuerta: ['guia', 'chiquitin', 'camisita'], suben: ['camisita', 'chiquitin', 'guia'], estan: { camisita: [28.3, 9, 2.9], guia: [25.5, 10.6, -0.1], chiquitin: [27.65, 10.75, -0.4] },
    lado: { guia: 0.6, camisita: 0.5, chiquitin: -0.7 }, paquete: { ...VALLE.RATOS.cartero.paquete, de: [25.35, 12.35, -0.1], a: [24.6, 11.9, 0.3] },
    hace: { camisita: (c, dura) => VALLE.llama(c, dura, true), guia: hace('cartero', 'guia'), chiquitin: hace('cartero', 'chiquitin') },
  }, { camisita: 276.6, guia: 272.6, chiquitin: 275 }),
  // 15:00, el pozo: buscan al gato por todos lados menos arriba, y él los mira desde el techito.
  gato: enLaCalle({
    fila: ['guia', 'chiquitin', 'camisita'], suben: ['camisita', 'chiquitin', 'guia'], estan: { camisita: [7.55, 5.3, -2.5], chiquitin: [4.9, 8.6, -0.15], guia: [1.1, 7.1, 0.4] },
    hace: { camisita: hace('gato', 'camisita'), guia: hace('gato', 'guia'), chiquitin: hace('gato', 'chiquitin') },
  }, { camisita: 253.2, guia: 247.3, chiquitin: 251.6 }, { camisita: [[8, 8.3]] }),
  // 17:00, lo alto del castillo: entre las puntas de la corona se sientan a ver irse el sol. El chiquitín, a hombros; el de la camisita, por fin quieto.
  atardecer: enLaCalle({
    fila: ['camisita', 'chiquitin', 'guia'], suben: ['chiquitin', 'guia', 'camisita'], estan: { guia: [22.6, -10.3, PI + 0.1], camisita: [25.2, -10.1, PI], chiquitin: [20, -10.1, PI + 0.3] }, asiento: { guia: [22.6, ALTO + 0.08, -10.7], camisita: [25.2, ALTO + 0.08, -10.5] }, brinca: 0, hombros: 'chiquitin',
    hace: VALLE.RATOS.atardecer.hace,
  }, { camisita: 372, guia: 371.4, chiquitin: 369 }),
};
/** Por dónde va `q` de un sitio a otro: por la calle, si los dos están en ella; en la plaza, como siempre. */
export function caminoDe(de, a, q) {
  const A = RATOS[de], B = RATOS[a];
  return A?.metro && B?.metro ? [...[...(A.desvio[q] ?? [])].reverse(), ...porCalle(A.metro[q], B.metro[q], B.lado?.[q]), ...(B.desvio[q] ?? [])] : VALLE.caminoDe(de, a, q);
}
export const DIA = VALLE.DIA.filter(([r]) => r !== 'libreria').map(([r, ...h]) => [{ pesca: 'ronda', escuela: 'castillo', cartero: 'cartas' }[r] ?? r, ...h]);
/** Entre qué metros de la calle andan en cada rato, contando desde la puerta de la torre: si ahí está «Tú», ese rato lo pasan en su balcón. */
const OCUPAN = { ronda: [238, 307], gato: [245, 307], cartas: [266, 307], castillo: [305, 327], atardecer: [305, 373] };
export const enVezDe = (r, tu) => (OCUPAN[r] && tu > OCUPAN[r][0] - 5 && tu < OCUPAN[r][1] + 5 ? 'descansan' : r);

/** El cartero en su rato, o nada si no está: sale de la torre, camina a su sitio, reparte y, cuando ya se fueron, se regresa. `anda`: la cuenta de caminar (camina.js: `paseo`). */
export function carteroArriba(r, paseo) {
  if (!r) return null;
  const { c, dura } = r, P = carteroArriba.va ??= paseo([POR.torre.dentro, ...POR.torre.puerta, ...porCalle(306.6, 270.6), REPARTE.slice(0, 2)], 1.3), Q = carteroArriba.vuelve ??= paseo([REPARTE.slice(0, 2), ...porCalle(270.6, 306.6), ...[...POR.torre.puerta].reverse(), POR.torre.dentro], 1.3), llega = -VA_CARTERO.antes + P.dura, sale = dura + VA_CARTERO.luego;
  if (c < -VA_CARTERO.antes || c > sale + 0.8 + Q.dura) return null;
  if (c < llega + 0.8 || c > sale) {
    const va = c < llega + 0.8, R = va ? P : Q, u = va ? c + VA_CARTERO.antes : c - sale - 0.8, [x, z, ry, d, v] = R.en(tope(u, 0, R.dura)), k = va ? paso(R.dura - 0.1, R.dura + 0.8, u) : 1 - paso(-0.8, 0.1, u);
    return { x, z, y: pisoAbajo(x, z), ry: ry + (((REPARTE[2] - ry + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI) * k, h: { anda: max(v, 1.7 * k * (1 - k)), zanco: d / (0.577 * TALLA_GUARDIA) } };
  }
  const { CARTERO } = VALLE, [w] = vuelta(c + 6, 23, dura + 24), busca = entre(1, 2, 5, 6, w), da = entre(5.4, 6.4, 8.6, 9.6, w), hola = c < 3 ? entre(-1.5, -0.8, 1.6, 2.4, c) : c > dura ? entre(dura + 3, dura + 4, dura + 9, dura + 10, c) : entre(15, 15.7, 19, 19.8, w);
  // Busca en su bolsón, lee para quién es, y saluda a la pareja de al lado.
  return { x: REPARTE[0], z: REPARTE[1], y: pisoAbajo(REPARTE[0], REPARTE[1]), ry: REPARTE[2], h: { saluda: hola, brazo: 1, baja: 0.35 * busca + 0.2 * da, gira: 0.5 * hola * (c < 3 || c > dura ? 0.6 : -1) + 0.15 * sin(c * 0.4) * (1 - busca), mece: 0.25 * sin(c * 0.9), manos: [null, capas([CARTERO.busca, busca], [CARTERO.da, da])] } };
}
