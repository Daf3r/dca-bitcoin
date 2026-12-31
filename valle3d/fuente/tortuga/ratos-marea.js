// (832) Los dos ratos de los hermanos que solo hay en la tortuga: a las nueve, la poza que deja la marea; al atardecer, las tortuguitas que salen del nido. Quién se para dónde y qué hace en cada segundo; las piezas, en pozas.js.
// Mismas formas que los de ../tres-lugares.js: los junta tres-lugares.js. Lo del más chico también va aquí (`hace.peque`; juntos-lugares.js: `como`); lo de Puppy, en juntos-papeles.js, con los mismos tiempos.
import { JUNTOS } from './con-ellos.js';
import { TOMA as V } from './gestos.js';
import { ASIENTO, enLaOrilla, NIDO, PETATE, POZA } from './pozas.js';
import { mezcla, paso, tope } from './util.js';

// No importa nada de tres-lugares.js: ese arma `RATOS` con lo de aquí, y si los dos se piden uno al otro, en el archivo de la app `DE_LA_MAREA` llegaba vacío y el valle no abría los días de poza.
/** Los mismos de tres-lugares.js: cuánto va de algo que empieza y acaba, una postura sobre otra y en qué va lo que se repite. */
const entre = (a, b, c, d, x) => paso(a, b, x) * (1 - paso(c, d, x)), capas = (...l) => { const c = l.filter(([, k]) => k > 0.001); return c.length ? { capas: c } : null; };
const vuelta = (c, n, fin) => { const k = floor(c / n); return c < 0 || (k + 1) * n > fin ? [-1, -1] : [c - k * n, k]; };

const { abs, atan2, cos, floor, hypot, max, sin } = Math;
/** Enseña algo que está abajo y adelante; y la patita que baja despacito a tocar. */
export const AHI_ABAJO = { en: [30, 41, 33], dedos: [0.05, -0.3, 0.95], palma: [-0.35, -0.9, 0], polo: [44, 32, 2] }, TOCA = { en: [10, 38, 37], dedos: [0, -0.55, 0.85], palma: [0, -0.85, -0.5], polo: [38, 32, 6] };

// ── La poza ──
const CADA = 32, SALTA = 4.4, VUELO = 0.95, TOQUE = 10.2;
/** Por dónde anda el cangrejo, en ángulo de la orilla: [desde, hasta, de qué segundo a cuál]. */
const VA = [[2.15, 2.7, 16.2, 17.8], [2.7, 1.2, 20.6, 24.2]], angulo = (w) => VA.reduce((t, [a, b, u, v]) => t + (b - a) * paso(u, v, w), VA[0][0]);
const metros = (() => { const l = [0]; for (let i = 1; i <= 200; i++) { const [a, , b] = enLaOrilla(3 - (i - 1) * 0.0125), [c, , d] = enLaOrilla(3 - i * 0.0125); l.push(l[i - 1] + hypot(c - a, d - b)); } return (t) => { const f = tope((3 - t) / 0.0125, 0, 199.99), i = Math.floor(f); return mezcla(l[i], l[i + 1], f - i); }; })();
/** En qué va la poza en el segundo `c`: los pasos de esta vuelta que ven los cinco. */
export function marea(c, dura) {
  const [w, k] = vuelta(c - 2.5, CADA, dura - 5), si = w >= 0, e = (...x) => (si ? entre(...x, w) : 0);
  return { w, k, pez: e(0.6, 1.6, 6.6, 7.6), salta: e(SALTA, SALTA + 0.35, 6.2, 7), toca: e(8.6, TOQUE, 11.4, 12.4), encoge: si ? paso(TOQUE - 0.05, TOQUE + 0.3, w) * (1 - paso(17, 20.5, w)) : 0, risa: e(TOQUE + 0.4, TOQUE + 1.1, 13.4, 14.4), cangrejo: e(15.4, 16.4, 26.4, 27.6), pinza1: e(18.3, 18.9, 19.8, 20.6), pinza2: e(24.5, 25.2, 26, 27), adios: e(27.1, 28, 30, 31) };
}
/** Hacia dónde ve quien está en `p` mirando a `r` si sigue al cangrejo; suave. */
const sigue = (p, r) => (w) => { const [x, , z] = enLaOrilla(angulo(w)); return tope(atan2(x - p[0], z - p[1]) - r, -0.8, 0.8); };
const EN_LA_POZA = { guia: [21.3, 96.5, -0.12], camisita: [18.62, 96.62, 0.22], chiquitin: [23.42, 100.2, -1.05] };
/** `n` brinquitos desde el segundo `a`. */
const brincos = (a, n, w) => (w > a && w < a + 0.62 * n ? ((w - a) % 0.62) / 0.62 : 0);
/** Dónde se ponen Puppy y el más chico en estos dos ratos (juntos-lugares.js). */
export const LOS_DOS = { pozas: { peluche: [15.1, 99.5, 1.2], peque: [16.75, 100.7, 1.05] }, nacen: { peluche: [PETATE.x - 4.5, PETATE.z + 0.5, 0.5], peque: [PETATE.x + 4.5, PETATE.z + 0.7, -0.5] } };
const VE = Object.fromEntries(Object.entries({ ...EN_LA_POZA, peque: LOS_DOS.pozas.peque }).map(([q, p]) => [q, sigue(q === 'chiquitin' ? [ASIENTO[0], ASIENTO[2]] : p, p[2])]));
/** Lo que mueve la poza para tres-casa.js: por dónde va el brinco del pez (de 0 a 1), hace cuánto salpicó y cuánto, lo encogida que está la anémona y dónde anda el cangrejo. */
const cosasDeLaPoza = (c, dura) => {
  const m = marea(c, dura), { w } = m, t = angulo(w), [cx, cy, cz] = enLaOrilla(t), dentro = 1 - m.cangrejo, corre = abs(metros(angulo(w + 0.05)) - metros(angulo(w - 0.05))) * 10;
  return { salta: w > SALTA && w < SALTA + VUELO ? (w - SALTA) / VUELO : 0, salpica: w < SALTA ? null : w < SALTA + VUELO ? [w - SALTA, 0.7] : [w - SALTA - VUELO, 1], encoge: m.encoge,
    cangrejo: dentro > 0.99 ? null : { p: [mezcla(cx, mezcla(POZA.x, cx, 0.72), dentro), cy - 0.42 * dentro, mezcla(cz, mezcla(POZA.z, cz, 0.72), dentro)], ry: atan2(cos(t) / POZA.a, sin(t) / POZA.b), va: metros(t), anda: paso(0.03, 0.4, corre), pinzas: [max(m.pinza1, m.pinza2), w] } };
};
const pozas = {
  talla: 'abajo', fila: ['guia', 'camisita', 'chiquitin'], llega: { guia: 'loma', camisita: 'loma', chiquitin: 'milpa' }, cruce: { guia: 'loma', camisita: 'loma', chiquitin: 'milpa' },
  entra: { guia: [[12.4, 95.9], [16.4, 95.7]], camisita: [[12.4, 95.9]], chiquitin: [[22.4, 103.2]] }, sale: { guia: [[16.4, 95.7], [12.4, 95.9]], camisita: [[12.4, 95.9]], chiquitin: [[22.4, 103.2]] },
  desde: { prado: { directo: 'sin salida', fila: ['guia', 'camisita', 'chiquitin'], entra: { guia: [[4.6, 98.2], [7.4, 95.8], [12.4, 95.7], [16.4, 95.6]], camisita: [[-3.2, 101.2], [0.6, 99.2], [5, 96.6], [8.4, 95.7], [12.6, 95.9]], chiquitin: [[9, 104.4], [16.4, 103.8], [22.4, 103.2]] } } },
  estan: EN_LA_POZA, asiento: { chiquitin: [ASIENTO[0], ASIENTO[1], ASIENTO[2]] }, brinca: 0.5,
  hace: {
    guia(c, dura) {
      const m = marea(c, dura), { w } = m, r = max(m.pinza1, m.pinza2, 0.7 * m.risa), ve = VE.guia(w);
      // Se inclina a ver el pez, lo enseña, y al cangrejo lo sigue con la cara de una punta a la otra.
      return { gira: 0.12 * m.pez - 0.42 * max(m.toca, m.risa) + ve * m.cangrejo + 0.08 * sin(c * 0.4), baja: 0.3 * m.pez * (1 - m.salta) + 0.2 * max(m.toca, m.cangrejo) + 0.06 * r * sin(w * 9), cielo: 0.1 * m.salta, ladea: 0.05 * sin(c * 0.5), mece: 0.2 * sin(c * 0.6) * (1 - r) + 0.55 * r * sin(w * 7),
        manos: [capas([V.panza, max(r, 0.75 * m.pez * (1 - m.salta))], [V.sube, 0.8 * m.adios]), capas([AHI_ABAJO, entre(1.6, 2.4, 4, 4.7, w)], [V.asombra, m.salta], [V.panza, r])] };
    },
    camisita(c, dura) {
      const m = marea(c, dura), { w } = m, r = max(m.risa, m.pinza1, m.pinza2), ve = VE.camisita(w), roza = m.toca * entre(TOQUE - 0.4, TOQUE - 0.1, TOQUE + 0.1, TOQUE + 0.5, w);
      // Estira la patita, la anémona se encoge, y la quita riéndose.
      return { gira: 0.3 * m.pez + 0.1 * m.toca + ve * m.cangrejo + 0.1 * sin(c * 0.37 + 1), baja: 0.24 * m.pez * (1 - m.salta) + 0.36 * m.toca + 0.16 * m.cangrejo + 0.05 * r * sin(w * 9), prepara: 0.35 * m.toca, cielo: 0.14 * m.salta, ladea: 0.08 * m.toca, mece: 0.25 * sin(c * 0.8) * (1 - r) + 0.6 * r * sin(w * 7.5),
        manos: [capas([V.junta, 0.85 * m.pez * (1 - m.salta)], [V.boca, 0.9 * m.risa], [V.panza, max(0.7 * m.toca, m.pinza1, m.pinza2)], [V.sube, m.adios]), capas([{ ...TOCA, en: [TOCA.en[0], TOCA.en[1] - 2 * roza, TOCA.en[2] + 1.5 * roza] }, m.toca], [V.junta, 0.85 * m.pez * (1 - m.salta)], [V.asombra, m.salta], [V.panza, r])] };
    },
    chiquitin(c, dura) {
      const m = marea(c, dura), { w } = m, s = paso(0.9, 2.3, c) * paso(0.9, 2.3, dura - c), ve = VE.chiquitin(w), alza = m.pinza2;
      // Sentado en su piedra. El pez brinca y él alza los brazos; con el cangrejo a los pies, encoge las patitas.
      return { sienta: s, patalea: 0.35 + 0.3 * m.salta + 0.65 * alza, gira: -0.2 * m.pez - 0.25 * max(m.toca, m.risa) + ve * m.cangrejo * (1 - 0.2 * alza) + 0.1 * sin(c * 0.45), baja: 0.32 * m.pez * (1 - m.salta) + 0.2 * m.toca + 0.3 * m.cangrejo * (1 - alza), cielo: 0.22 * m.salta + 0.12 * alza, ladea: -0.12 * alza + 0.06 * sin(c * 0.8), mece: 0.25 * sin(c * 0.9) + 0.6 * max(alza, 0.6 * m.pinza1) * sin(w * 7), saluda: m.adios, brazo: 1,
        manos: [capas([V.reposa, 0.8 * s * (1 - max(m.salta, alza))], [V.sube, max(m.salta, alza)]), capas([AHI_ABAJO, entre(1.2, 1.9, 3.8, 4.4, w)], [V.reposa, 0.8 * s * (1 - max(m.pez, m.salta, alza, m.adios))], [V.sube, max(m.salta, alza)])] };
    },
    /** El más chico, al lado de Puppy: brinca con el pez, y cuando el cangrejo pasa se hace chiquito y luego lo saluda. */
    peque(c, dura) {
      const m = marea(c, dura), { w } = m, ve = VE.peque(w), susto = m.pinza1;
      return { gira: -0.1 * m.pez - 0.32 * max(m.toca, m.risa) + ve * m.cangrejo + 0.1 * sin(c * 0.6), baja: 0.3 * m.pez * (1 - m.salta) + 0.22 * max(m.toca, m.cangrejo) + 0.3 * susto, cielo: 0.24 * m.salta, ladea: 0.12 * m.risa, mece: 0.25 * sin(c * 0.95) + 0.5 * m.pinza2 * sin(w * 7), prepara: 0.5 * entre(SALTA + 0.2, SALTA + 0.5, SALTA + 0.55, SALTA + 0.8, w) + 0.4 * susto, brinca: brincos(SALTA + 0.55, 2, w), saluda: m.adios, brazo: 1,
        manos: [capas([V.junta, 0.85 * m.pez * (1 - m.salta)], [V.sube, m.salta], [V.boca, 0.9 * max(m.risa, susto)], [V.panza, m.pinza2]), capas([V.junta, 0.85 * m.pez * (1 - m.salta)], [V.sube, m.salta], [V.boca, 0.9 * susto], [V.panza, m.pinza2])] };
    },
  },
  cosas: (c, dura) => ({ poza: cosasDeLaPoza(c, dura) }),
};

// ── Las tortuguitas ──
/** Del nido salen seis cada dos minutos (vida-playa.js: `SALEN`), con el mismo reloj: en qué segundo de esa vuelta van. */
const OTRA = 120, SALEN = [0, 7, 13.5, 20, 27.5, 35], LLEGA = 81;
export function camada(c) {
  const s = (JUNTOS.hoy?.plan?.ratos?.nacen?.c0 ?? 63360) + c, w = (s + 45) % OTRA, nace = SALEN.reduce((m, a) => max(m, entre(0.3, 0.9, 2.8, 3.8, w - a)), 0);
  return { w, nace, cual: SALEN.findLastIndex((a) => w >= a), aviso: entre(113, 114.2, 119.4, 120, w), espera: entre(108, 111, 119.2, 120, w) + (1 - paso(0, 1, w)), baja: entre(1, 4, 68, 78, w), anima: entre(40, 42, 72, 75, w), adios: entre(LLEGA - 3, LLEGA - 2, LLEGA + 5, LLEGA + 6.4, w), calma: entre(LLEGA + 8, LLEGA + 12, 105, 109, w), lejos: paso(10, 72, w) };
}
/** Hacia dónde ve a las que van bajando quien está en `x`, sentado en el petate. `lejos`, de 0, en el nido, a 1, en el agua. */
export const alGrupo = (x, lejos, z = PETATE.z) => atan2(mezcla(NIDO[0], -39, lejos) - x, mezcla(NIDO[1] + 0.4, 132, lejos) - z);
const ANIMA = (u) => [V.junta, V.abre, 0.35 + 0.3 * sin(u * 3.2)];
const TX = { camisita: PETATE.x - 2.3, chiquitin: PETATE.x - 0.15, guia: PETATE.x + 2.05 }, enElPetate = (n) => Object.fromEntries(Object.entries(TX).map(([q, x]) => [q, n(x)]));
const entreDos = ([a, b, k]) => [[a, k], [b, 1 - k]];
const sentados = (c, dura) => paso(0.9, 2.4, c) * paso(0.9, 2.4, dura - c);
/** Por la arena de fuera de la plaza, y de ahí entran al filo por donde no hay piedras (pueblo.js: `PASO`), junto al petate. */
const PUNTA = [[-38.4, 116], [-40.4, 114.9], [-40.9, 113]], porLaPunta = (va) => Object.fromEntries(Object.keys(TX).map((q) => [q, va ? PUNTA : [...PUNTA].reverse()])), ARENA = [[-9.4, 108.2], [-14.4, 111.6], [-22, 113.9], [-30, 114.9], ...PUNTA];
const nacen = {
  talla: 'abajo', fila: ['camisita', 'chiquitin', 'guia'], entra: porLaPunta(true), sale: { camisita: [], chiquitin: [], guia: [] },
  // Del prado se va derecho, por la arena de enfrente.
  desde: { prado: { directo: 'sin salida', entra: { camisita: [[-2.4, 106.4], ...ARENA], chiquitin: [[3, 106.2], [-4, 108], ...ARENA], guia: [[-0.4, 106.4], ...ARENA] } } },
  estan: enElPetate((x) => [x, PETATE.z + 0.32, 0]), asiento: enElPetate((x) => [x, PETATE.y, PETATE.z]), brinca: 0.4,
  // Por delante del petate pasa uno a la vez: el que llegó de último se va primero.
  junta: { fila: ['guia', 'chiquitin', 'camisita'], por: porLaPunta(false), estan: { guia: [-30.2, 114.8, 1.3], chiquitin: [-32.8, 115.1, 1.25], camisita: [-35.2, 115.9, 1.2] } },
  hace: {
    camisita(c, dura) {
      const m = camada(c), s = sentados(c, dura), g = alGrupo(TX.camisita, m.lejos), v = max(m.baja, m.nace, m.aviso);
      // Con las patitas juntas mientras espera; luego las va animando, pasito a pasito.
      return { sienta: s, patalea: 0.3 + 0.4 * m.nace, gira: 0.85 * g * v - 0.35 * m.calma * (0.5 + 0.5 * sin(c * 0.21)) + 0.05 * sin(c * 0.5), baja: (0.36 - 0.26 * m.lejos) * v, cielo: 0.1 * m.calma, ladea: 0.07 * sin(c * 0.6), mece: 0.3 * sin(c * 0.75) + 0.3 * m.adios * sin(c * 5), saluda: m.adios, brazo: 1,
        manos: [capas([V.junta, 0.9 * max(m.espera, 0.6 * m.nace)], ...entreDos(ANIMA(c)).map(([p, k]) => [p, k * m.anima]), [V.reposa, 0.8 * s * (1 - max(m.espera, m.anima, m.nace))]), capas([V.junta, 0.9 * max(m.espera, 0.6 * m.nace)], ...entreDos(ANIMA(c)).map(([p, k]) => [p, k * m.anima]), [V.reposa, 0.8 * s * (1 - max(m.espera, m.anima, m.nace, m.adios))])] };
    },
    chiquitin(c, dura) {
      const m = camada(c), s = sentados(c, dura), g = alGrupo(TX.chiquitin, m.lejos), v = max(m.baja, m.nace, m.aviso), par = m.cual % 2 === 0;
      // «¡Ahí viene otra!» Enseña una sí y otra no; con las demás alza los dos bracitos.
      const dice = max(m.aviso, par ? m.nace : 0), viva = par ? 0 : m.nace;
      return { sienta: s, patalea: 0.45 + 0.55 * max(m.nace, m.adios), gira: 0.9 * g * v + 0.3 * m.calma * (0.5 + 0.5 * sin(c * 0.27)) + 0.06 * sin(c * 0.7), baja: (0.4 - 0.3 * m.lejos) * v * (1 - 0.6 * viva), cielo: 0.16 * viva + 0.12 * m.calma, ladea: 0.2 * m.calma + 0.05 * sin(c * 0.9), mece: 0.25 * sin(c * 0.95) * (1 - viva) + 0.5 * viva * sin(c * 7) + 0.35 * m.adios * sin(c * 6), saluda: m.adios, brazo: -1,
        manos: [capas([V.sube, viva], [V.reposa, 0.8 * s * (1 - max(viva, m.adios))]), capas([AHI_ABAJO, dice], [V.sube, viva], [V.reposa, 0.8 * s * (1 - max(viva, dice))])] };
    },
    guia(c, dura) {
      const m = camada(c), s = sentados(c, dura), g = alGrupo(TX.guia, m.lejos), v = max(m.baja, m.nace, 0.8 * m.aviso), mar = entre(50, 51.4, 56, 57.4, m.w);
      // Asiente con cada una, y a media bajada les enseña a los chicos hasta dónde tienen que llegar.
      return { sienta: s, patalea: 0.14, gira: 0.85 * g * v - 0.45 * m.calma * (0.5 + 0.5 * sin(c * 0.19 + 2)) - 0.2 * mar, baja: (0.34 - 0.26 * m.lejos) * v + 0.08 * m.nace * sin(c * 4.2), cielo: 0.08 * m.calma + 0.08 * mar, ladea: -0.05 * m.calma, mece: 0.22 * sin(c * 0.55), saluda: 0.95 * m.adios, brazo: 1,
        manos: [capas([V.reposa, 0.85 * s]), capas([V.senala, 0.85 * mar], [V.panza, 0.75 * m.calma], [V.reposa, 0.85 * s * (1 - max(mar, m.calma, m.adios))])] };
    },
    /** El más chico, de pie en la otra punta: brinca con las que nacen, y les va diciendo por dónde. */
    peque(c) {
      const m = camada(c), g = alGrupo(LOS_DOS.nacen.peque[0], m.lejos, LOS_DOS.nacen.peque[1]) - LOS_DOS.nacen.peque[2], v = max(m.baja, m.nace, m.aviso), viva = m.cual % 3 === 1 ? m.nace : 0, t = m.w - SALEN[max(0, m.cual)];
      return { gira: 0.8 * tope(g, -0.95, 0.95) * v + 0.35 * m.calma * sin(c * 0.33), baja: (0.4 - 0.3 * m.lejos) * v * (1 - viva), cielo: 0.14 * viva + 0.1 * m.calma, ladea: 0.05 * sin(c * 0.8), mece: 0.25 * sin(c * 0.85) + 0.4 * m.adios * sin(c * 6), prepara: viva ? 0.45 * entre(0.9, 1.2, 1.25, 1.5, t) : 0, brinca: viva ? brincos(1.25, 2, t) : 0, saluda: m.adios, brazo: 1,
        manos: [capas([V.junta, 0.9 * m.espera], [V.sube, viva], ...entreDos(ANIMA(c + 0.7)).map(([p, k]) => [p, k * m.anima])), capas([V.junta, 0.9 * m.espera], [V.sube, viva], ...entreDos(ANIMA(c + 0.7)).map(([p, k]) => [p, k * m.anima]))] };
    },
  },
};
export const DE_LA_MAREA = { pozas, nacen };
