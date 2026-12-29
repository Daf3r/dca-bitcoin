// (676) Los tres hermanos en su manta: descansan, el cuento, cómo se duermen y cómo se despiertan. Son cuatro ratos seguidos en el mismo sitio: de uno a otro nadie se levanta ni camina (tres-plan.js: `juntos`), solo
// pasan de un gesto al otro. Dónde se sienta cada quien lo dice el mapa; lo que hacen es igual en todos. Con ellos van tres cosas: el libro grande, la cobija y la almohada.
import { TOMA as V } from './gestos.js';
import { anda, enTramo } from './tres-plan.js';
import { mezcla, paso } from './util.js';

const { floor, max, min, sin, PI } = Math;
const entre = (a, b, c, d, x) => paso(a, b, x) * (1 - paso(c, d, x)), seno = (a, b, x) => (x <= a || x >= b ? 0 : sin((PI * (x - a)) / (b - a)) ** 2);
const capas = (...l) => { const c = l.filter(([, k]) => k > 0.001); return c.length ? { capas: c } : null; };
/** En qué va lo que se repite cada `n` segundos: [cuánto lleva de esta vuelta, qué vuelta es]. */
const vuelta = (c, n, fin = Infinity) => { const k = floor(c / n); return c < 0 || (k + 1) * n > fin ? [-1, -1] : [c - k * n, k]; };

/** El libro, tomado por los dos bordes de abajo, y la patita que lo deja o lo busca a su lado. */
const LIBRO = { en: [18, 34, 29], dedos: [-0.55, 0.35, 0.75], palma: [-0.35, 0.85, -0.3], polo: [42, 22, 4] };
const ALCANZA = { en: [44, 22, 10], dedos: [0.75, -0.5, 0.35], palma: [-0.3, -0.8, 0.2], polo: [46, 34, -14] };
/** Arropa: las dos patitas al frente, con las palmas hacia abajo. */
const ARROPA = { en: [15, 38, 32], dedos: [-0.1, -0.1, 1], palma: [-0.1, -1, 0.1], polo: [38, 28, 2] };
/** Con la patita de ese lado sostiene la cobija por la orilla de arriba, mientras el chiquitín se acuesta o se levanta; `y`, a qué altura. */
const COGE = (y) => ({ en: [33, y, 5], dedos: [0.5, 0.55, 0.3], palma: [0.1, -0.3, 0.9], polo: [48, y - 24, -6] });
/** Cada cuántos segundos lee una página, y en qué segundo el chiquitín ya no pudo más. */
const PAGINA = 15;
// (784) Siguen el dibujo hasta las últimas páginas, también en un cuento largo.
export const ultimaPagina = (c, dura) => c - max(0, dura - 720);
/** Cuánto antes de levantarse abre los ojos el guía, y cuánto antes el chiquitín, que nunca quiere. */
// (784) El guía a las 05:00 y, cinco minutos después, el chiquitín.
const DESPIERTA = 30 * 60, FLOJO = 25 * 60;

/** En qué va el cuento: `w`, los segundos de esta página; `muestra`, si les enseña el dibujo; `pasa`, si voltea la hoja. */
export const pagina = (c, dura) => { const [w, k] = vuelta(c - 2.6, PAGINA, dura - 3); return { w, k, muestra: w < 0 ? 0 : entre(9, 10, 12.6, 13.6, w), pasa: w < 0 ? 0 : entre(13.4, 14, 14.4, 15, w), rie: w >= 0 && k % 3 === 1 ? entre(10, 10.6, 12.6, 13.4, w) : 0 }; };
/** Dónde está el libro: `mano`, de 0 (en su sitio) a 1 (en las del guía); `abre`, cuánto está abierto; `muestra`, cuánto lo voltea para que lo vean. */
export function libro(rato, c, dura) {
  if (rato === 'cuento') return { mano: paso(1, 2, c), abre: paso(1.9, 2.8, c), muestra: pagina(c, dura).muestra };
  return rato === 'duermen' ? { mano: 1 - paso(4, 5, c), abre: 1 - paso(1.6, 2.6, c), muestra: 0 } : { mano: 0, abre: 0, muestra: 0 };
}
/** Cuánto está acostado el chiquitín, y cuánto lo tapa la cobija: 0, doblada; 1, en el aire; 2, encima. */
const seLevanta = (c, dura) => c - (dura - FLOJO);
export const cama = (rato, c, dura) => (rato === 'duermen' ? { acuesta: paso(6.2, 8.6, c), tapa: paso(5, 6.5, c) + paso(8.5, 10.3, c) } : rato === 'despiertan' ? { acuesta: 1 - paso(3, 5.4, seLevanta(c, dura)), tapa: 2 - paso(1.2, 3, seLevanta(c, dura)) - paso(5.6, 7.2, seLevanta(c, dura)) } : { acuesta: 0, tapa: 0 });

/** Dormidos, cada quien a su manera; `r`, lo despacio que respira. */
const SUENA = {
  guia: (c) => ({ sienta: 1, duerme: 1, baja: 0.42 + 0.05 * sin(c * 0.95), ladea: 0.1, mece: 0.05 * sin(c * 0.95), manos: [capas([V.panza, 1]), capas([V.panza, 1])] }),
  camisita: (c) => ({ sienta: 1, duerme: 1, vuelca: -0.13, baja: 0.3 + 0.05 * sin(c * 1.1 + 1), ladea: -0.26, mece: 0.05 * sin(c * 1.1 + 1), manos: [capas([V.reposa, 0.9]), capas([V.panza, 1])] }),
  chiquitin: (c) => ({ sienta: 0.2, acuesta: 1, duerme: 1, baja: 0.12 + 0.04 * sin(c * 1.25), mece: 0.04 * sin(c * 1.25), manos: [capas([V.junta, 1]), capas([V.junta, 1])] }),
};
// (765) No se quedan clavados: cada seis minutos uno se levanta, camina hasta la orilla, mira a lo lejos con la patita en la frente, saluda y vuelve a su sitio. Se turnan, y nunca mientras el más chico anda de visita (peque-dia.js: `visitas`, también cada seis minutos).
const CADA = 360, SALE = { camisita: 130, chiquitin: 290 }, ESTIRA = 215, MIRA = 11;
/** @param {any} estan dónde está cada quien de pie @param {any} va por dónde y hasta dónde, [...puntos, [x, z, hacia dónde mira]] @param {(x: number, z: number) => number} piso */
export function paseos(estan, va, piso, sentados = true) {
  const G = {}, L = sentados ? 1.3 : 0.1, tramos = (q) => { if (G[q]) return G[q]; const l = va[q], fin = l.at(-1), op = { vel: 1.7, piso }, ida = anda(L, 'arriba', estan[q], l.slice(0, -1), fin, op); return (G[q] = { ida, vuelta: anda(ida.t1 + MIRA, 'arriba', fin, l.slice(0, -1).reverse(), estan[q], op) }); };
  /** [Cuánto lleva de su paseo, cuánto está de pie, cuánto lleva en la orilla, cuánto le falta ahí]. */
  const enPaseo = (q, c, dura) => { if (!va[q] || c < SALE[q]) return null; const u = (c - SALE[q]) % CADA, { ida, vuelta: v } = tramos(q), T = v.t1 + L; return u >= T || c - u + T > dura - 20 ? null : [u, paso(0, L, u) * (1 - paso(v.t1, T, u)), u - ida.t1, v.t0 - u]; };
  const deja = (h, k) => { const n = { ...h, brinca: k > 0.02 ? 0 : h.brinca }; for (const x of ['gira', 'baja', 'cielo', 'ladea', 'mece', 'saluda', 'patalea', 'prepara']) if (h[x]) n[x] = h[x] * (1 - k); n.manos = (h.manos ?? [null, null]).map((m) => m && { capas: m.capas.map(([a, w]) => [a, w * (1 - k)]) }); return n; };
  return {
    va(q, c, dura) { const e = enPaseo(q, c, dura); if (!e) return null; const { ida, vuelta: v } = tramos(q), g = e[0] < ida.t1 + MIRA / 2 ? ida : v; return enTramo(g, min(g.t1, max(g.t0, e[0]))); },
    /** Lo de siempre, `hace`, y encima el paseo. */
    con(q, hace) {
      if (q === 'guia') return (c, dura) => { const u = ((c - ESTIRA) % CADA + CADA) % CADA, h = hace(c, dura); if (c < ESTIRA || u > 11 || c + 40 > dura) return h; const pie = entre(0, 1.4, 9.2, 10.6, u), k = entre(1.8, 3, 6.4, 7.6, u); return { ...deja(h, pie), sienta: 1 - pie, cielo: 0.3 * k, duerme: 0.85 * entre(2.4, 3, 5.4, 6, u), mece: 0.5 * k * sin(c * 2.2), manos: deja(h, pie).manos.map((m) => ({ capas: [...(m?.capas ?? []), [V.sube, k]].filter(([, w]) => w > 0.001) })) }; };
      return (c, dura) => {
        const h = hace(c, dura), e = enPaseo(q, c, dura);
        if (!e) return h;
        const [u, pie, w, q1] = e, ahi = paso(0, 0.9, w) * paso(0, 0.9, q1), k = sentados ? pie : paso(0, 0.6, u) * (1 - paso(-0.6, 0, u - tramos(q).vuelta.t1)), busca = ahi * (1 - paso(5.2, 6, w)), hola = ahi * paso(5.8, 6.6, w), n = deja(h, k), otro = q === 'chiquitin' ? 0 : 1;
        return { ...n, ...(sentados && { sienta: 1 - pie }), gira: (n.gira ?? 0) + 0.45 * busca * sin((w - 0.4) * 1.3), saluda: max(n.saluda ?? 0, hola), brazo: hola > 0 ? (otro ? 1 : -1) : h.brazo, mece: (n.mece ?? 0) + 0.3 * hola * sin(c * 5), manos: [0, 1].map((i) => ({ capas: [...(n.manos[i]?.capas ?? []), ...(i === otro ? [[V.asombra, busca]] : [])].filter(([, x]) => x > 0.001) })) };
      };
    },
  };
}
/** @param {{ estan: any, asiento: any, cama: number[] }} op su sitio de pie, [x, z, hacia dónde mira]; el de sentado, [x, y, z]; y `cama`, dónde quedan los pies del chiquitín acostado, con la cabeza hacia la derecha */
export function deNoche({ estan, asiento, cama: lecho, ronda, piso }) {
  const juntos = { talla: 'arriba', juntos: true, estan, asiento, cama: lecho }, { va, con } = ronda ? paseos(estan, ronda, piso) : { va: undefined, con: (_, f) => f };
  // A media mañana o a media tarde, cuando no salen: sentados en la manta, viendo el valle.
  const descansan = {
    ...juntos, va,
    hace: {
      guia: con('guia', (c, dura) => { const [w] = vuelta(c, 23, dura), a = w < 0 ? 0 : entre(2, 3, 7, 8, w), b = w < 0 ? 0 : entre(11, 12, 16, 17, w), rie = w < 0 ? 0 : entre(12.5, 13.2, 15, 15.8, w); return { sienta: 1, patalea: 0.1, gira: 0.5 * b - 0.5 * a + 0.08 * sin(c * 0.3), baja: 0.16 * (a + b), mece: 0.2 * sin(c * 0.6) + 0.5 * rie * sin(c * 7), manos: [capas([V.reposa, 0.85 * (1 - rie)], [V.panza, rie]), capas([V.reposa, 0.85 * (1 - rie)], [V.panza, rie])] }; }),
      camisita: con('camisita', (c, dura) => { const [w] = vuelta(c + 4, 19, dura + 4), k = w < 0 ? 0 : entre(1, 1.7, 5.4, 6.2, w), s = w < 0 ? 0 : entre(9, 9.8, 13, 13.8, w); return { sienta: 1, patalea: 0.6 + 0.3 * k, saluda: k, brazo: -1, gira: -0.25 * s + 0.4 * entre(14.4, 15.2, 17.4, 18.2, w), cielo: 0.25 * s + 0.1 * k, mece: 0.3 * sin(c * 0.9), manos: [capas([V.reposa, 0.85 * (1 - k)]), capas([V.reposa, 0.85])] }; }),
      chiquitin: con('chiquitin', (c, dura) => { const [w] = vuelta(c + 9, 17, dura + 9), k = w < 0 ? 0 : entre(1, 1.6, 6, 6.8, w), s = w < 0 ? 0 : entre(9.4, 10, 13, 13.8, w); return { sienta: 1, patalea: 0.85, saluda: k, brazo: 1, gira: -0.4 * s + 0.15 * sin(c * 0.43), cielo: 0.12 * k + 0.2 * s, ladea: 0.06 * sin(c * 0.8), mece: 0.35 * sin(c * 1.1), manos: [capas([V.reposa, 0.85 * (1 - s)], [V.sube, s]), capas([V.reposa, 0.85 * (1 - k) * (1 - s)], [V.sube, s])] }; }),
    },
  };
  return {
    descansan,
    // (731) La cena. Lo que hacen lo dice el archivo del cachorrito (peluche-cena.js); mientras no baje, descansan.
    cenan: { ...descansan, va: undefined },
    // El cuento: el guía lee, les enseña el dibujo y pasa la hoja. El chiquitín no llega al final.
    cuento: {
      ...juntos,
      hace: {
        guia(c, dura) { const { w, k, muestra, pasa, rie } = pagina(c, dura), toma = seno(0.2, 1.9, c), en = paso(1.2, 2.2, c), mira = k % 2 ? 1 : -1, lee = w < 0 ? 0 : (1 - muestra) * (1 - pasa); return { sienta: 1, patalea: 0.1, gira: -0.75 * toma + (0.42 * mira * muestra + 0.1 * sin(w * 1.7) * lee) * en, baja: 0.3 * toma + en * (0.62 * (1 - muestra) + 0.2 * muestra), mece: 0.12 * sin(c * 0.6) + 0.4 * rie * sin(c * 7), ladea: 0.05 * sin(c * 0.4), manos: [capas([V.reposa, 0.85 * (1 - max(toma, en))], [ALCANZA, toma * (1 - en)], [LIBRO, en]), capas([V.reposa, 0.85 * (1 - en)], [LIBRO, en * (1 - pasa)], [{ ...LIBRO, en: [mezcla(18, 2, paso(13.8, 14.6, w)), 42, 31] }, pasa])] }; },
        camisita(c, dura) { const { w, k, muestra, rie } = pagina(c, dura), pide = k % 4 === 2 ? muestra : 0, duda = w < 0 ? 0 : entre(3, 3.8, 6, 7, w) * (k % 3 === 0 ? 1 : 0); return { sienta: 1, vuelca: -0.05, patalea: 0.2 + 0.4 * rie, gira: 0.46 - 0.3 * duda, baja: 0.22 - 0.1 * rie, cielo: 0.1 * rie, ladea: -0.1 + 0.05 * sin(c * 0.5), mece: 0.2 * sin(c * 0.8) + 0.6 * rie * sin(c * 8), saluda: pide, brazo: -1, manos: [capas([V.reposa, 0.85 * (1 - max(rie, pide))], [V.panza, rie]), capas([V.reposa, 0.85 * (1 - rie)], [V.panza, rie])] }; },
        chiquitin(c, dura) {
          const { muestra, rie } = pagina(c, dura), fin = ultimaPagina(c, dura), sueno = paso(240, 600, fin), ya = paso(600, 603, fin), [w] = vuelta(c, 9), cabecea = sueno * (1 - ya) * entre(3, 6.4, 6.6, 7.1, w); // la cabeza se le va poco a poco y de pronto la levanta
          return { sienta: 1, vuelca: mezcla(0.04, 0.13, ya), patalea: 0.6 * (1 - sueno), gira: -0.6 * (1 - 0.6 * ya), baja: 0.2 + 0.4 * cabecea + ya * (0.14 + 0.05 * sin(c * 1.2)), cielo: 0.15 * muestra * (1 - sueno), ladea: mezcla(0.08, 0.3, ya), duerme: max(ya, 0.86 * cabecea, 0.35 * sueno), mece: 0.25 * sin(c) * (1 - sueno) + 0.5 * rie * (1 - sueno) * sin(c * 9), manos: [capas([V.reposa, 0.85 * (1 - ya)], [V.panza, ya]), capas([V.reposa, 0.85 * (1 - ya)], [V.panza, ya])] };
        },
      },
    },
    // Se acaba el cuento: guarda el libro, acuesta al chiquitín, lo arropa y se duermen los dos sentados, uno contra otro.
    duermen: {
      ...juntos,
      hace: {
        guia(c) {
          const d = SUENA.guia(c), ya = paso(19, 23, c), deja = seno(3.2, 5.8, c), en = 1 - paso(4.2, 5.2, c), ve = entre(5.4, 6.6, 12.6, 13.6, c), arropa = entre(5, 5.8, 10.6, 11.6, c), coge = entre(5.2, 6.2, 8.6, 9.9, c), mira = entre(13.6, 14.6, 17, 18, c), n = 1 - ya;
          if (ya >= 1) return d;
          return { sienta: 1, duerme: ya, gira: n * (0.6 * ve - 0.6 * deja - 0.5 * mira), baja: mezcla(0.55 * en * (1 - ve) + 0.34 * ve + 0.2 * mira, d.baja, ya), ladea: d.ladea * ya, mece: mezcla(0.12 * sin(c * 0.6), d.mece, ya), manos: [0, 1].map((i) => capas([LIBRO, en * (1 - (i ? 0 : deja))], ...(i ? [] : [[ALCANZA, deja]]), [ARROPA, arropa * (i ? 1 - coge : 1)], ...(i ? [[COGE(60), coge]] : []), [V.panza, max(ya, (1 - en) * (1 - arropa) * (i ? 1 : 1 - deja))])) };
        },
        camisita(c) {
          const d = SUENA.camisita(c), ya = paso(14, 17.5, c), n = 1 - ya, bosteza = entre(10.6, 11.6, 13, 14, c);
          if (ya >= 1) return d;
          return { sienta: 1, vuelca: mezcla(-0.05, d.vuelca, ya), duerme: max(ya, 0.88 * bosteza), gira: n * 0.55 * (1 - bosteza), baja: mezcla(0.2 * (1 - bosteza), d.baja, ya), cielo: 0.3 * bosteza, ladea: mezcla(-0.1, d.ladea, ya), mece: mezcla(0.2 * sin(c * 0.8), d.mece, ya), manos: [capas([V.reposa, 0.85]), capas([V.reposa, 0.85 * n * (1 - bosteza)], [V.boca, bosteza], [V.panza, ya])] };
        },
        chiquitin(c, dura) {
          const { acuesta } = cama('duermen', c, dura), d = SUENA.chiquitin(c);
          return { ...d, acuesta, sienta: mezcla(1, d.sienta, acuesta), vuelca: 0.13 * (1 - acuesta), gira: -0.24 * (1 - acuesta), baja: mezcla(0.34, d.baja, acuesta), ladea: 0.3 * (1 - acuesta), manos: [capas([V.panza, 1 - acuesta], [V.junta, acuesta]), capas([V.panza, 1 - acuesta], [V.junta, acuesta])] };
        },
      },
    },
    // La mañana: el guía se estira, el de la camisita ya brinca y al chiquitín hay que esperarlo.
    despiertan: {
      ...juntos,
      hace: {
        guia(c, dura) {
          const s = c - (dura - DESPIERTA), d = SUENA.guia(c);
          if (s <= 0) return d;
          const abre = paso(0, 1.6, s), pie = paso(9, 10.6, s), [w, k] = vuelta(s - 12, 21, DESPIERTA - 13), estira = max(entre(2.6, 3.8, 6.4, 7.6, s), w < 0 ? 0 : entre(1, 2.2, 5, 6.2, w)), ve = w < 0 ? 0 : entre(10, 11, 16, 17, w), a = k % 2 ? 0.6 : -0.45, l = seLevanta(c, dura), destapa = entre(0.2, 1.1, 6.6, 7.6, l), coge = entre(1.7, 2.8, 5.7, 6.8, l), libre = 1 - entre(-1.4, -0.2, 8, 9.4, l);
          return { sienta: 1 - pie, duerme: max(1 - abre, 0.88 * estira * libre), baja: d.baja * (1 - abre) + 0.3 * max(ve, 1 - libre), cielo: 0.34 * estira * libre, gira: a * ve * libre + 0.6 * (1 - libre), ladea: d.ladea * (1 - abre), mece: 0.2 * sin(c * 0.6) + 0.5 * estira * libre * sin(s * 2.2), manos: [0, 1].map((i) => capas([V.panza, (1 - paso(1.6, 2.8, s)) + 0.8 * ve * libre], [V.sube, estira * libre], [ARROPA, destapa * (i ? 1 - coge : 1)], ...(i ? [[COGE(50), coge]] : []))) };
        },
        camisita(c, dura) {
          const s = c - (dura - DESPIERTA) - 14, d = SUENA.camisita(c);
          if (s <= 0) return d;
          const abre = paso(0, 1.2, s), pie = paso(3.4, 4.8, s), [w] = vuelta(s - 5.4, 10, DESPIERTA - 22), k = w < 0 ? 0 : entre(0.3, 0.8, 3.4, 4.1, w), b = w > 0.9 && w < 3.38, ve = w < 0 ? 0 : entre(5, 5.8, 8.4, 9.2, w);
          return { sienta: 1 - pie, vuelca: d.vuelca * (1 - abre), duerme: 1 - abre, baja: d.baja * (1 - abre) + 0.25 * ve, ladea: d.ladea * (1 - abre), gira: 0.7 * ve, mece: 0.3 * sin(c * 0.8), brinca: b ? ((w - 0.9) % 0.62) / 0.62 : 0, prepara: seno(0.45, 0.95, w), manos: [capas([V.reposa, 0.9 * (1 - abre)], [V.sube, k]), capas([V.panza, 1 - abre], [V.sube, k])] };
        },
        chiquitin(c, dura) {
          const s = seLevanta(c, dura), d = SUENA.chiquitin(c);
          if (s <= 0) return d;
          const { acuesta } = cama('despiertan', c, dura), abre = paso(5, 6.4, s), pie = paso(11, 12.4, s), talla = entre(7, 7.8, 9.6, 10.4, s), [w] = vuelta(s - 14, 12, FLOJO - 15), k = w < 0 ? 0 : entre(0.6, 1.2, 5, 5.8, w);
          return { sienta: mezcla(1, d.sienta, acuesta) * (1 - pie), acuesta, duerme: max(1 - abre, 0.8 * talla), baja: d.baja * acuesta + 0.2 * talla, saluda: k, brazo: 1, mece: 0.3 * sin(c * 0.9) * abre, ladea: 0.12 * talla, manos: [capas([V.junta, acuesta], [V.boca, 0.9 * talla]), capas([V.junta, acuesta], [V.boca, 0.9 * talla])] };
        },
      },
    },
  };
}
