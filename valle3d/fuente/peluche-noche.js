// (764) La noche de Puppy. Después de guardar los trastes de la cena vuelve, ya sin uniforme: sube por la trampilla, el chiquitín le hace campo, baja al tablado y se sienta junto al más chico. Oye el cuento, duerme ahí y en la mañana es el
// primero que despierta. Se va cuando los tres hermanos andan en el camino. Viene todas las noches, haya cena o no: así, al cambiar el día, ahí sigue. Aquí está la cuenta; no se dibuja nada.
import { JUNTOS } from './con-ellos.js';
import { TOMA as V } from './gestos.js';
import { CENA, MIDE } from './peluche-lugares.js';
import { capas, entre } from './peluche-manos.js';
import { enEscalera, enPaso, ESCALA, seSienta, SILLA, SUELO, TRAMOS } from './peluche-paso.js';
import { arriba, deVisita, EN_LA_CENA, FLOJO, fuera } from './peque-dia.js';
import { RATOS } from './tres-lugares.js';
import { pagina, ultimaPagina } from './tres-noche.js';
import { mezcla, paso, tope } from './util.js';

const { max, min, sin } = Math, H24 = 86400;
/** A qué hora vuelve y a qué hora se va, en segundos del día; lo que tarda a pie, y lo menos que debe quedarle para que valga la pena subir. */
const VUELVE = 19.52 * 3600, SE_VA = 7.68 * 3600, PIE = TRAMOS.todo.dura, CAMINO = ESCALA + PIE, POCO = 300;
/** Cuándo sube, si el archivo llegó en `desde` con el valle ya a la vista; nada, si ya estaba. */
const entra = (s, desde) => (s >= VUELVE - 5 ? max(VUELVE, desde + 8) : desde > 0 ? desde + 8 : null);
/** Los pasos de esa hora: [cuándo empieza en las escaleras, si va de regreso]. (766) Si pasa el día con ellos, los de todo el día (los-juegos.js). */
const pasos = (s, desde) => { const e = entra(s, desde); return JUNTOS.hoy?.pasos ?? (s < VUELVE - 5 ? (e > SE_VA - POCO ? [[-H24, true]] : [...(e === null ? [] : [[e, false]]), [SE_VA, true]]) : [[e, false]]); };
/** Cuánto abre la trampilla para él. */
export const abreDeNoche = (s, desde) => pasos(s, desde).reduce((k, [t, va]) => max(k, va ? entre(t + PIE - 1.2, t + PIE - 0.5, t + CAMINO, t + CAMINO + 0.7, s) : entre(t - 0.7, t, t + ESCALA + 1, t + ESCALA + 1.7, s)), 0);
/** Cuánto se hace a un lado el chiquitín para que pase. */
const campo = (s, desde) => pasos(s, desde).reduce((k, [t, va]) => { const a = va ? t + 1 : t + ESCALA - 0.6, b = va ? t + PIE - 0.4 : t + CAMINO - 1.4; return max(k, entre(a - 0.9, a, b, b + 0.9, s)); }, 0);
/** Mientras descansan, cada tanto uno de los tres se asoma a ver a los dos de abajo, y ellos voltean hacia arriba: [quién, cuánto]. `c` y `dura`, los del rato: solo si cabe entero y el más chico está en su sitio. */
const FILA = ['chiquitin', 'guia', 'camisita'], CADA = 41;
const asoma = (s, c, dura, plan) => { const v = s % CADA; return [FILA[Math.floor(s / CADA) % 3], c - v < -21 || c - v > dura - 30 || fuera(plan, s - v + 21, s - v + 31) ? 0 : entre(22, 23.4, 28, 29.6, v)]; };
/** Hacia dónde queda uno de los de arriba, visto desde uno de abajo. */
const haciaEl = (q, yo) => (RATOS.descansan.asiento[q][0] > SILLA[yo].orilla[0] ? 0.8 : -0.8);
/** El brinquito del chiquitín para hacer campo; `dePie`, sin irse para atrás. */
const aUnLado = (k, dePie) => [-0.95 * k, 0.9 * k * (1 - k), dePie ? 0 : CENA.cede[1] * k, 0];
/** (765) Cuánto llevan echadas las cobijitas de los dos (tres-cosas.js: `cobijita`): salen del cojín antes de que el más chico se acueste, y vuelven a él cuando ya se despertaron. */
const TAPA = { duermen: (c) => paso(9.6, 12, c) + paso(16.4, 19.6, c), despiertan: (c, dura) => { const s = c - (dura - FLOJO); return 2 - paso(1, 3, s) - paso(3.2, 5.4, s); } };
/** Los ratos en que los tres están sentados arriba: si él pasa, el chiquitín se corre de un brinquito. `reloj`: [el segundo del día, desde cuándo está el archivo, el plan de los tres]; `presta`: donde se apunta, para retirarlo al salir. */
export function conCampo(reloj, presta) {
  presta.pone(EN_LA_CENA, 'amigo', () => (s, plan) => {
    const w = reloj(), l = w ? pasos(s, w[1]) : [], suma = (f) => l.reduce((k, [t, va]) => max(k, f(t, va)), 0), g = plan.tramos.guia.find((x) => s < x.t1);
    const ve = suma((t, va) => (va ? entre(t - 0.3, t + 0.9, t + PIE + 1, t + PIE + 2.4, s) : entre(t + 1, t + 2.4, t + CAMINO, t + CAMINO + 1.4, s))), [q, k] = asoma(s, s - (g?.c0 ?? 0), g?.dura ?? 0, plan);
    if (ve > 0 || g?.rato !== 'descansan') return [ve, suma((t, va) => (va ? entre(t + 1.8, t + 2.8, t + PIE - 0.4, t + PIE + 0.6, s) : 0)), 0.85];
    return [k, q === 'camisita' ? k : 0, haciaEl(q, 'peque')];
  });
  for (const r in TAPA) presta.pone(RATOS[r], 'abajo', () => (c, dura) => { const w = reloj(); return w ? TAPA[r](c, dura) * (w[1] ? paso(34, 38, w[0] - w[1]) : 1) : 0; });
  for (const r of ['descansan', 'cuento', 'arriba']) presta.pone(RATOS[r], 'hace', (suyo) => Object.fromEntries(Object.entries(suyo).map(([q, hace]) => [q, (c, dura) => {
    const h = hace(c, dura), w = reloj(), k = w && q === 'chiquitin' && r !== 'arriba' ? campo(...w) : 0, [quien, v] = w && r === 'descansan' && !k ? asoma(w[0], c, dura, w[2]) : [], [hola, sitio] = w && r !== 'cuento' ? deVisita(w[2], w[0]) : [0, 0];
    if (hola > 0 || sitio > 0) return { ...h, gira: mezcla(h.gira ?? 0, q === 'chiquitin' ? 0.85 : 0.6, hola), cielo: (h.cielo ?? 0) * (1 - hola), ...(q === 'chiquitin' && { saluda: max(h.saluda ?? 0, hola), corre: aUnLado(sitio, r !== 'descansan') }) };
    if (k > 0) return { ...h, gira: mezcla(h.gira ?? 0, 0.45, k), ladea: mezcla(h.ladea ?? 0, 0.1, k), corre: aUnLado(k) };
    return quien === q && v > 0 ? { ...h, gira: mezcla(h.gira ?? 0, tope(0.13 * (SILLA.peque.orilla[0] + 1.3 - RATOS[r].asiento[q][0]), -0.5, 0.5), v), baja: mezcla(h.baja ?? 0, 0.36, v), cielo: (h.cielo ?? 0) * (1 - v) } : h;
  }])));
}

/** Sentado con su amigo: mueve la cola, lo voltea a ver y le hace cariño con la cabeza. */
function acompana(s) {
  const u = s % 29, mira = entre(3, 4, 8.6, 9.8, u), rie = entre(5.4, 6, 8, 8.8, u), lejos = entre(14, 15.4, 21, 22.4, u);
  return { sienta: 1, patalea: 0.55 + 0.3 * rie, cola: 0.35 + 0.65 * mira, gira: -0.7 * mira + 0.35 * lejos * sin((u - 14) * 0.8), baja: 0.12 * mira, cielo: 0.12 * lejos, ladea: 0.06 * sin(s * 0.6) - 0.1 * mira, mece: 0.22 * sin(s * 0.85) + 0.5 * rie * sin(s * 7.4), manos: [capas([V.reposa, 0.85 * (1 - rie)], [V.panza, rie]), capas([V.reposa, 0.85])] };
}
/** El cuento: voltea hacia arriba cuando el guía enseña el dibujo, y se ríe con todos. */
function oye(c, dura) {
  const { muestra, rie } = pagina(c, dura), sueno = paso(420, 700, ultimaPagina(c, dura));
  return { sienta: 1, patalea: 0.4 * (1 - sueno), cola: 0.3 + 0.7 * max(muestra, rie), gira: 0.78 * muestra - 0.28 * (1 - muestra) * sin(c * 0.21), cielo: 0.3 * muestra, baja: 0.1 * (1 - muestra) + 0.12 * sueno, ladea: 0.05 * sin(c * 0.5) - 0.08 * sueno, duerme: 0.3 * sueno * (1 - muestra), mece: 0.2 * sin(c * 0.8) + 0.5 * rie * sin(c * 8), manos: [capas([V.reposa, 0.85 * (1 - rie)], [V.panza, rie]), capas([V.reposa, 0.85 * (1 - rie)], [V.panza, rie])] };
}
/** Dormido, sentado junto a la cabeza de su amigo; de vez en cuando sueña que cocina y se le mueve la cola. */
const suena = (c) => ({ sienta: 1, recoge: 1, duerme: 1, baja: 0.36 + 0.045 * sin(c * 1.15), ladea: 0.2, cola: 0.5 * entre(61, 62, 66, 67.5, c % 90), mece: 0.05 * sin(c * 1.15), manos: [capas([V.panza, 1]), capas([V.panza, 1])] });
/** Cuándo se corre a su rincón: antes de que el más chico se acueste, para hacerle campo. */
const RECOGE = [9.4, 11.4];
const COMO = {
  cuento: oye,
  duermen(c, dura) {
    const ya = paso(19, 22, c), ve = entre(11.4, 12.6, 17.4, 19, c), bosteza = entre(4, 5, 6.6, 7.6, c);
    if (ya >= 1) return suena(c);
    const h = oye(719 + c * 0.02, 720);
    return junta({ ...h, recoge: paso(...RECOGE, c), duerme: max(h.duerme * (1 - ve), 0.85 * bosteza), cielo: 0.2 * bosteza, gira: -0.75 * ve, baja: 0.12 + 0.2 * ve, cola: 0.5 * ve }, suena(c), ya);
  },
  despiertan(c, dura) {
    const s = c - (dura - FLOJO - 100), k = 1 - paso(107, 109, s), abre = paso(0, 1.6, s), toca = entre(96, 97.2, 101, 102.6, s), h = acompana(max(0, s - 6));
    if (s <= 0) return suena(c);
    // Se queda en su sitio hasta que su amigo se sienta: le hace cariño con la cabeza para que abra los ojos.
    return junta(suena(c), { ...h, recoge: k, gira: mezcla(h.gira, -0.8, toca), baja: mezcla(h.baja, 0.26, toca), cola: max(h.cola, toca) }, abre);
  },
};
/** De un gesto a otro, por capas. */
function junta(a, b, k) {
  const h = { ...b }, N = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const n of N) if (n !== 'manos') h[n] = mezcla(a[n] ?? 0, b[n] ?? 0, k);
  h.manos = [0, 1].map((i) => ({ capas: [...(a.manos?.[i]?.capas ?? []).map(([p, w]) => [p, w * (1 - paso(0.5, 1, k))]), ...(b.manos?.[i]?.capas ?? []).map(([p, w]) => [p, w * k])] }));
  return h;
}
/** Lo que hace mientras el guía está en ese tramo de su plan. */
function conEllos(g, s, plan) {
  if (g?.rato && g.talla === 'arriba' && g.clase === 'quieto' && COMO[g.rato]) return COMO[g.rato](min(s - g.c0, g.dura), g.dura);
  const h = acompana(s), [q, k] = g?.rato === 'descansan' ? asoma(s, s - g.c0, g.dura, plan) : ['', 0];
  return k > 0 ? { ...h, gira: mezcla(h.gira, haciaEl(q, 'peluche'), k), cielo: mezcla(h.cielo, 0.24, k), baja: h.baja * (1 - k), cola: max(h.cola, k) } : h;
}

/** Dónde está y qué hace en el segundo `s`: { p: [x, y, z, ry], rz, L, H, piso }. Nada si no anda arriba. */
export function deNoche(plan, s, desde) {
  const l = pasos(s, desde), i = l.findLastIndex(([t]) => t <= s), [e, vuelve] = l[i] ?? [-H24, l[0]?.[1] === false], u = vuelve ? e + CAMINO - s : s - e, L = MIDE.arriba, H = { manos: [null, null], cola: 1 };
  if (u < 0) return null;
  if (u < CAMINO) {
    const d = u < ESCALA ? enEscalera(u / ESCALA, vuelve) : enPaso('todo', u - ESCALA, vuelve);
    return { p: d.p, L, H: { ...H, anda: d.anda, zanco: d.dist / (0.577 * L) }, piso: d.p[1] };
  }
  const q = (l[i + 1]?.[0] ?? H24 * 2) - s, k = min(paso(0.15, 1.25, u - CAMINO), paso(0.15, 1.25, q)), h = arriba(plan, s, conEllos), r = h.recoge ?? 0;
  for (const n of ['patalea', 'gira', 'baja', 'cielo', 'ladea', 'mece', 'duerme']) if (h[n]) H[n] = h[n] * k;
  H.cola = mezcla(1, h.cola ?? 0.3, k); H.sienta = k;
  H.manos = (h.manos ?? [null, null]).map((m) => m && { capas: m.capas.map(([a, n]) => [a, n * k]) });
  return { desde: u - CAMINO, hasta: q, p: seSienta('peluche', k, L, r), rz: (h.vuelca ?? 0) * k, L, H, piso: SUELO };
}
