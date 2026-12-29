// (762) El día del más chico. Hace lo que hacen sus hermanos, un compás después y a su manera, y se queda cerca de Puppy. Aquí está la cuenta: para un segundo del día, dónde está y qué hace. Los planes de los otros tres no cambian por él:
// los lee (tres-plan.js) y se acomoda. Su sitio es el tablado, delante de la manta; de ahí se tira por la trampilla para ir a almorzar.
import { JUNTOS } from './con-ellos.js';
import { TOMA as V } from './gestos.js';
import { A_LA_BOCA, alBanco, CALLEJON, DE_PIE, leSirven, tandas, TIRO } from './peluche-almuerzo.js';
import { capas, entre } from './peluche-manos.js';
import { ESCALA, GRADAS, RAMPA, seSienta, SILLA, SUELO, TRAMOS, VISITA } from './peluche-paso.js';
import { ATAJO, bocado, DETRAS, NIDO, RATOS } from './tres-lugares.js';
import { anda, enTramo, tira } from './tres-plan.js';
import { mezcla, paso } from './util.js';

const { PI, max, min, sin } = Math, H24 = 86400;
/** Lo que mide arriba y abajo: a los dos les gana Puppy por poquito. */
export const TALLA = { arriba: 3.92, abajo: 2.05 };
/** Cuánto después que ellos hace las cosas. */
const COMPAS = 1.3;
const CASA = SILLA.peque.casa, SALE = [...GRADAS].reverse();
/** (764) Lo que pone la cena (peluche-cena.js): qué hace él mientras cenan; su cuerpo, para que le llegue el tazón a las patitas; y `amigo`, cuánto voltea a ver a quien le toca (Puppy, que llega o se va; uno de sus hermanos, que se asoma), cuánto le saluda y hacia dónde queda. */
export const EN_LA_CENA = { hace: null, oso: null, amigo: null };
/** No se queda clavado: cada seis minutos sube las gradas, se está un rato con ellos (o los busca, si andan abajo) y vuelve a bajar. Solo cuando Puppy no está, con el tablado para él, y nunca mientras alguien usa la trampilla. */
const CADA = 360, ESTA = 19.6, SUBE = VISITA.viene.t1, VA = [7.72 * 3600, 19.4 * 3600], NO = new Set(['cenan', 'cuento', 'duermen', 'despiertan']);
/** Cuándo sube, en segundos del día. */
export const visitas = (plan) => plan.visitas ??= plan.tramos.guia.filter((g) => g.clase === 'quieto' && g.rato && !NO.has(g.rato)).flatMap(({ c0, dura }) => { const l = []; for (let t = c0 + 60; t + 2 * SUBE + ESTA + 40 < c0 + dura; t += CADA) if (t > VA[0] && t < VA[1]) l.push(t); return l; });
/** [Cuánto lo voltean a ver los de arriba, al llegar y cuando se despide; cuánto campo le hace el chiquitín]. */
export function deVisita(plan, s) {
  const u = s - visitas(plan).findLast((x) => x <= s);
  return u < 2 * SUBE + ESTA ? [max(entre(SUBE - 1.6, SUBE - 0.4, SUBE + 4.4, SUBE + 5.8, u), entre(SUBE + ESTA - 4, SUBE + ESTA - 2.8, SUBE + ESTA + 1.2, SUBE + ESTA + 2.6, u)), entre(SUBE - 4.4, SUBE - 3.5, SUBE + ESTA + 3, SUBE + ESTA + 3.9, u)] : [0, 0];
}
/** ¿Anda de visita en algún momento de `a` a `b`? */
export const fuera = (plan, a, b) => visitas(plan).some((t) => t < b && t + 2 * SUBE + ESTA > a);
/** De las casas a su banquito va detrás de Puppy, por donde él. */
const DETRAS_DE_EL = 1.75, VEL = 1.5;

/** Lo que tarda del tablado al fondo del hoyo. */
const BAJA = anda(0, 'arriba', CASA, SALE, ATAJO.frente, { vel: 2 }).t1 + tira('chiquitin', 0).t1;
/** Quieto en un sitio, con lo que esté haciendo ahí. */
const quieto = (t0, t1, talla, en) => ({ clase: 'quieto', t0, t1, talla, en });
const planes = new WeakMap();
/** Su plan del día: tramos, y cuándo abre la trampilla. `desde`: el segundo del día en que llegó el archivo, si el valle ya estaba a la vista: entonces sale de la trampilla en ese momento. */
export function planDe(plan, desde = 0) {
  const ya = planes.get(plan), { dia } = JUNTOS;
  if (ya?.desde === desde && ya.dia === dia) return ya;
  const l = [], abre = [], r = plan.ratos.comen, L = r ? tandas(r.dura, desde > r.c0 - 14 ? max(0, desde - r.c0) : 0) : [], casa = (t0, t1) => {
    for (const v of visitas(plan)) {
      if (v < t0 + 4 || v + 2 * SUBE + ESTA > t1 - 4) continue;
      l.push(quieto(t0, v, 'arriba', 'casa'), { ...VISITA.viene, t0: v, t1: v + SUBE }, quieto(v + SUBE, v + SUBE + ESTA, 'arriba', 'visita'), { ...VISITA.ve, t0: v + SUBE + ESTA, t1: t0 = v + 2 * SUBE + ESTA });
    }
    l.push(quieto(t0, t1, 'arriba', 'casa'));
  };
  /** Sale de la trampilla y se va a su sitio. */
  const vuelve = (t) => { const b = tira('chiquitin', t, true), g = anda(b.t1, 'arriba', ATAJO.frente, [...SALE].reverse(), CASA, { vel: 2, piso: RAMPA }); abre.push([t - 0.75, b.t1 + 0.2]); l.push({ ...b, asoma: true }, g); return g.t1; };
  /** Del tablado al hoyo, desde el segundo `t0`. */
  const baja = (t0) => { const w = anda(t0, 'arriba', CASA, SALE, ATAJO.frente, { vel: 2, piso: RAMPA }), b = tira('chiquitin', w.t1); abre.push([b.t0 - 0.8, b.t1]); l.push(w, b); return b.t1; };
  const p = { desde, dia, l, abre, L, comen: r }, mesa = [];
  planes.set(plan, p);
  if (L.length) {
    const ida = anda(r.c0 + L[0].ini + DETRAS_DE_EL, 'abajo', [...DETRAS, 0], CALLEJON, DE_PIE.peque, { vel: VEL, sin1: true }), fin = r.c0 + L.at(-1).fin + 0.4;
    mesa.push({ ...ida, asoma: true }, { ...quieto(ida.t1, fin, 'abajo', 'mesa'), c0: r.c0, dura: r.dura }, anda(fin, 'abajo', DE_PIE.peque, [...CALLEJON].reverse(), [...DETRAS, 0], { vel: VEL, sin2: true }));
    p.acaba = r.c0 + L.at(-1).acaba;
  }
  // Si un camino no tiene salida, ese día se quedan los dos como si el archivo de los juegos no hubiera llegado, y los demás siguen en lo suyo.
  if (dia) try { dia(p, plan, desde, { casa, baja, vuelve, mesa, visitas: visitas(plan), CAMINO: ESCALA + TRAMOS.todo.dura }); return p; } catch (e) { console.warn(e); l.length = abre.length = 0; }
  let t = 0;
  if (desde > 0) t = !L.length || desde < r.c0 - 40 || desde > r.c0 + r.dura ? vuelve(desde + 1) : H24;
  if (L.length) {
    if (t < H24) { const t0 = max(t + 2, mesa[0].t0 - 3 - BAJA); casa(t, t0); baja(t0); }
    l.push(...mesa);
    t = vuelve(mesa[2].t1 + 4);
  }
  if (t < H24) casa(t, H24 + 99);
  return p;
}
export const abierta = (p, s) => p.abre.reduce((k, [a, b]) => max(k, entre(a, a + 0.7, b, b + 0.7, s)), 0);

/** Su hocico sale más que el de un oso: al dormir, las patitas juntas van más abajo y más adelante; y al subirlas y bajarlas dan la vuelta por fuera. */
const JUNTAS = { en: [6.6, 30, 38], dedos: [-0.1, 0.75, 0.6], palma: [-1, 0, 0], polo: [34, 22, 6] };
export const AFUERA = { en: [39, 54, 17], dedos: [0.6, 0.65, 0.3], palma: [-0.35, 0.5, 0.5], polo: [47, 40, -3] };
const enAlto = (k) => [[V.sube, k], [AFUERA, 3.4 * k * (1 - k)]];

// ── En su tablado ──
/** Solo, mientras los otros andan abajo: los busca con la patita en la frente, les grita y les hace señas con los dos bracitos, y se mece. */
function solo(c) {
  const u = c % 34, busca = entre(1, 2, 9.5, 10.5, u), grita = entre(12, 13.4, 17, 18.4, u), pies = entre(21, 22, 29, 30, u);
  return { sienta: 1, patalea: 0.8 - 0.4 * busca, gira: 0.5 * busca * sin((u - 1) * 0.75) + 0.12 * sin(c * 0.31) * (1 - busca), baja: 0.22 * busca + 0.3 * pies, cielo: 0.12 * grita, ladea: 0.07 * sin(c * 0.7) + 0.08 * pies, mece: 0.25 * sin(c * 0.8) + 0.55 * grita * sin(c * 5.2),
    manos: [capas([V.reposa, 0.85 * (1 - grita)], ...enAlto(grita * (0.8 + 0.2 * sin(c * 6)))), capas([V.reposa, 0.85 * (1 - busca) * (1 - grita)], [V.asombra, busca], [AFUERA, 3.4 * busca * (1 - busca)], ...enAlto(grita * (0.8 + 0.2 * sin(c * 6 + 1))))] };
}
/** Dormido: de ladito, con las patitas juntas. */
const suena = (c) => ({ sienta: 0.2, acuesta: 1, duerme: 1, baja: 0.12 + 0.04 * sin(c * 1.35), mece: 0.04 * sin(c * 1.35), manos: [capas([JUNTAS, 1]), capas([JUNTAS, 1])] });
/** Lo que se tarda en acostarse, después que el chiquitín, y cuánto antes de levantarse abre los ojos: es el último. */
const ACUESTA = [13, 15.6];
export const FLOJO = 20 * 60; // (784) A las 05:10. Puppy abre los ojos cien segundos antes.
/** Con ellos arriba: lo mismo que el chiquitín, un compás después. */
const CON_ELLOS = {
  cenan: (c, dura) => EN_LA_CENA.hace?.(c, dura) ?? solo(c * 0.6),
  duermen: (c, dura) => { const k = paso(...ACUESTA, c), h = RATOS.cuento.hace.chiquitin(601.5 + c * 0.01, 720); return k >= 1 ? suena(c) : { ...h, ...(k > 0 && { ...suena(c), sienta: mezcla(1, 0.2, k), acuesta: k }), duerme: max(k, entre(5, 6, 7.4, 8.4, c), 0.3), vuelca: 0, dura }; },
  despiertan(c, dura) {
    const s = c - (dura - FLOJO);
    if (s <= 0) return suena(c);
    const k = 1 - paso(3, 5.4, s), talla = entre(7, 7.8, 9.6, 10.4, s), h = solo(max(0, s - 14));
    return k > 0 ? { ...suena(c), sienta: mezcla(1, 0.2, k), acuesta: k, duerme: 1 - paso(4.4, 6, s) } : { ...h, duerme: max(1 - paso(4.4, 6, s), 0.85 * talla), baja: h.baja * (1 - talla) - 0.05 * talla, manos: talla > 0 || s < 14 ? [0, 1].map(() => capas([V.reposa, 0.85 * (1 - talla)], [A_LA_BOCA, talla])) : h.manos };
  },
  saludan: (c) => solo(c + 12),
};
const NUMEROS = ['sienta', 'patalea', 'gira', 'baja', 'cielo', 'ladea', 'mece', 'saluda', 'acuesta', 'duerme', 'cola', 'recoge', 'vuelca'];
/** De un gesto a otro. */
const pasa = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const h = { ...b }; for (const n of NUMEROS) h[n] = mezcla(a[n] ?? 0, b[n] ?? 0, k); h.manos = [0, 1].map((i) => ({ capas: [...(a.manos?.[i]?.capas ?? []).map(([p, w]) => [p, w * (1 - paso(0.5, 1, k))]), ...(b.manos?.[i]?.capas ?? []).map(([p, w]) => [p, w * k])] })); return h; };
/** Lo que hace en su tablado mientras el guía está en ese tramo de su plan: con ellos, si están arriba; si no, solo. */
function mientras(g, s) {
  if (!g?.rato || g.talla !== 'arriba' || g.clase !== 'quieto') return solo(s);
  const c = min(s - g.c0, g.dura), como = CON_ELLOS[g.rato];
  if (como) return como(c, g.dura);
  const { chiquitin } = RATOS[g.rato].hace, h = chiquitin(max(0, c - COMPAS), g.dura), saluda = ((h.saluda ?? 0) + (chiquitin(max(0, c - COMPAS - 0.4), g.dura).saluda ?? 0)) / 2, porFuera = (m) => { const w = m?.capas?.reduce((n, [q, k]) => (q === V.sube ? max(n, k) : n), 0); return w ? { capas: [...m.capas, [AFUERA, 3.4 * w * (1 - w)]] } : m; };
  return { ...h, saluda, manos: h.manos?.map(porFuera), sienta: 1, prepara: 0, brinca: 0, rumbo: 0 };
}
/** De lo que hacía a lo que hace, sin saltos. `hace`: lo de Puppy, si es él (peluche-noche.js). */
export function arriba(plan, s, hace = mientras) {
  const T = plan.tramos.guia, de = (i) => { const k = paso(0, 1.4, s - T[i].t0), h = hace(T[i], s, plan); return k < 1 && i ? pasa(de(i - 1), h, k) : h; };
  return de(max(0, T.findIndex((x) => s < x.t1)));
}

// ── En la mesa ──
/** Lo mismo que el de la camisita, un compás después: saluda cuando él saluda, muerde cuando él muerde, pero con las dos patitas. Y cuando Puppy trae la charola, la pide. */
const CAMISITA = [21, 13];
export const RITMO = [CAMISITA[0], CAMISITA[1] - COMPAS];
const yaServido = (L, c) => L.length && L[0].sirve.peque + TIRO.cae < Math.floor((c + RITMO[1]) / RITMO[0]) * RITMO[0] - RITMO[1];
function enLaMesa(L, c, dura) {
  // Hasta que Puppy no le sirve, no come: espera su pupusa.
  const [cada, sale] = RITMO, e = bocado(yaServido(L, c) ? c + sale : -1, dura + sale, cada), v = c - COMPAS, u = ((v % 21) + 21) % 21, w = leSirven(L, 'peque', c), pide = w === null ? 0 : entre(-2.9, -1.4, 1.6, 2.4, w), rico = w === null ? 0 : entre(2, 2.5, 3.4, 3.9, w), libre = 1 - max(e.k, pide), hola = v > 0 ? entre(1.2, 1.9, 5.4, 6.2, u) * libre : 0;
  return { patalea: 0.8 + 0.2 * pide, gira: (0.18 * sin(c * 0.41) - 0.3 * entre(10, 11, 15, 16, u)) * (1 - e.k) * (1 - pide) + 0.75 * max(0, pide - rico), baja: 0.16 * e.k + 0.4 * rico, cielo: 0.14 * pide * (1 - rico) + 0.08 * hola, ladea: 0.07 * sin(c * 0.9) + 0.05 * e.k * sin(c * 5.6), mece: 0.3 * sin(c * 1.2) + 0.5 * pide * sin(c * 6),
    manos: [0, 1].map((i) => capas([V.reposa, 0.85 * libre * (1 - hola)], ...enAlto((i ? 0.45 : 1) * max(hola * (0.75 + 0.25 * sin(c * 6 + i)), pide * (1 - 0.6 * e.k))), [A_LA_BOCA, e.k])) };
}

/** Con los de arriba, de pie: mira a lo lejos con la patita en la frente y después brinca con los dos bracitos en alto. */
function arribaConEllos(u, q, L) {
  const k = min(paso(0, 0.8, u), paso(0, 0.8, q)), h = solo(u), alza = entre(12, 13.4, 17, 18.4, u), [x, z, ry] = VISITA.viene.a, H = { sienta: 0, manos: h.manos.map((m) => ({ capas: m.capas.filter(([a]) => a !== V.reposa).map(([a, n]) => [a, n * k]) })) };
  for (const n of ['gira', 'baja', 'cielo', 'ladea', 'mece']) H[n] = h[n] * k;
  return { p: [x, NIDO + 0.2 * alza * (1 - Math.cos((2 * PI * u) / 0.62)), z, ry], L, H, piso: NIDO };
}

/** Dónde está y qué hace en el segundo `s`: { p: [x, y, z, ry], rz, L, H, come, casa }. Nada si no se ve. */
export function donde(p, plan, s, dentro) {
  const g = p.l.find((x) => s < x.t1);
  if (!g || s < g.t0) return null;
  if (g.pone) return g.pone(s);
  const L = TALLA[g.talla], H = { manos: [null, null] };
  if (g.clase === 'quieto') {
    if (g.en === 'visita') return arribaConEllos(s - g.t0, g.t1 - s, L);
    const u = s - g.t0, q = g.t1 - s, k = min(g.t0 > 0 ? paso(0.15, 1.15, u) : 1, paso(0.15, 1.15, q)), h = g.en === 'mesa' ? enLaMesa(p.L, s - g.c0, g.dura) : arriba(plan, s), w = (h.sienta ?? 1) * k;
    for (const n of NUMEROS) if (h[n]) H[n] = h[n] * k;
    const [ve, adios, lado] = (g.en !== 'mesa' && EN_LA_CENA.amigo?.(s, plan)) || [0];
    if (ve > 0) { H.gira = mezcla(H.gira ?? 0, lado, ve); H.cielo = mezcla(H.cielo ?? 0, 0.22, ve); H.duerme = (H.duerme ?? 0) * (1 - ve); H.mece = (H.mece ?? 0) + 0.5 * ve * sin(s * 6.6); H.saluda = max(H.saluda ?? 0, adios); }
    H.sienta = w; H.prepara = 0.6 * (entre(0, 0.15, 0.2, 0.5, u) * (g.t0 > 0 ? 1 : 0) + entre(0, 0.15, 0.2, 0.5, q));
    H.manos = (h.manos ?? [null, null]).map((m) => m && { capas: m.capas.map(([a, n]) => [a, n * k * (a === V.reposa ? 1 : 1 - ve)]) }); // si voltea a ver a alguien, primero baja las manos
    // (784) También al volver de visita puede estar imitando una seña de sus
    // hermanos. La mano que vuelve a subir al sentarse rodea la mejilla.
    if (g.en === 'casa' && k > 0 && k < 1) for (const m of H.manos) {
      const alza = m?.capas.find(([a]) => a === V.sube)?.[1];
      if (alza) m.capas.push([AFUERA, 2.6 * alza * (1 - k)]);
    }
    if (g.en === 'mesa') return { p: alBanco('peque', k, L), L, H, g, come: yaServido(p.L, s - g.c0) && { c: s - g.c0 + RITMO[1], dura: g.dura + RITMO[1], n: RITMO[0] } };
    const e = h.acuesta ?? 0, rz = -(PI / 2 - 0.2) * e, p1 = seSienta('peque', k, L, e, w);
    p1[1] -= 0.215 * L * sin(rz);
    return { p: p1, rz, L, H, g, ve, carga: h.carga, piso: SUELO, echado: e };
  }
  const d = enTramo(g, s);
  if (!d || (g.talla === 'abajo' && dentro(d.x, d.z))) return null;
  if (g.clase === 'brinca') { H.prepara = d.prepara; H.cielo = 0.3 * d.vuela; H.manos = [0, 1].map(() => capas(...enAlto(d.vuela))); } else Object.assign(H, { anda: d.anda, zanco: d.dist / (0.577 * L), mece: 0.35 * sin(s * 2.6) * d.anda, gira: 0.25 * sin(s * 0.5) * d.anda });
  return { p: [d.x, d.y, d.z, d.ry], L, H, g, piso: g.clase === 'brinca' ? NIDO : d.y, hunde: d.hunde ?? 0 };
}
