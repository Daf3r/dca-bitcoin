// (634) Los once vecinos que llegan con las etapas y lo que hacen en el día. Van aparte del pueblo de siempre (vida.js): ninguno sale en sus guiones y ninguno pisa la plaza, salvo el que se asoma a ella,
// de uno en uno y solo en un día corriente. Todo sale del reloj: para cada hora se arma su agenda (dónde está cada quien y cuándo camina), y se mira por delante para que no se topen. Lo que no se puede saber de
// antemano (que llueva, que en la plaza empiece otra cosa) se resuelve a pie: de donde esté cada quien, camina hasta donde le toca.
import * as T from 'three';
import { PASOS } from '../../app/static/pueblo-crece.js';
import { A_PIE, CALLE, CASAS, enCasa } from './barrio-plano.js';
import { gira, paseo, suelo } from './camina.js';
import { VECINDAD } from './mundo.js';
import { oso } from './osos.js';
import { PORTE, REPOSO } from './ropa-vecinos.js';
import { sombras } from './vida.js';
import { paso } from './util.js';
import { juntos } from './vecindad-junta.js';

const { sin, cos, hypot, floor, max, min, abs, atan2 } = Math, HORA = 3600;
const NOMBRE = { costurera: 'La costurera', heladera: 'La heladera', florista: 'La florista', mama: 'La mamá del rebozo', relojero: 'El relojero', doctora: 'La doctora', carpintero: 'El carpintero', locutor: 'El locutor', gemelo: 'El gemelo', gemela: 'La gemela', bombera: 'La bombera' };
/** Quién lleva algo entre las dos patitas: no saluda con la mano, lo ofrece. */
const CON_DOS = new Set(['costurera', 'florista', 'mama', 'gemelo']);

/** Por dónde se camina: cruces [x, z] y qué cruce se une con cuál. Los de la calle salen de su plano; aquí van los de delante, medidos para rodear lo que hay. */
const CRUCES = { a: [-67.4, 102.4], b: [-74.4, 101.9], c: [-75, 109.4], d: [-69.4, 112.6], m: [-72.4, 112], k: [-80.6, 100.4], f: [-86.4, 100.2], g: [-92.6, 102], h: [-93.2, 107.6], i: [-86, 107.8], j: [-78, 111.4], p: [-63.4, 112.6], q: [-60.2, 110.9], r: [-52, 111.8], e: [-62.2, 101.4], w: [-91.4, 115], v: [-88.6, 120.4] };
const UNIDOS = 'a-b a-d a-e b-c b-k c-m c-j k-f f-g g-h f-i h-i i-j d-p d-m m-j p-q q-r h-w w-v'.split(' ').map((s) => s.split('-'));
CALLE.forEach((l, n) => { l.forEach((p, i) => { CRUCES[`${n}${i}`] = p; if (i) UNIDOS.push([`${n}${i - 1}`, `${n}${i}`]); }); });
// A pie se pasa más por el medio que lo empedrado: así nadie roza la esquina de una casa ni a quien está delante de su puerta.
CRUCES['01'] = [-61.9, 88.6]; CRUCES['02'] = [-62.1, 80];
A_PIE[0].forEach((p, i) => { CRUCES[`2${i}`] = p; }); CRUCES['05'] = CRUCES['10'] = A_PIE[0][0]; [CRUCES['16'], CRUCES['17']] = A_PIE[1];
UNIDOS.push(['e', '00'], ['05', '10'], ['05', '20'], ['17', 'f']);
/** El camino más corto de un cruce a otro. */
const rutas = new Map();
function porCruces(de, a) {
  const clave = `${de} ${a}`;
  if (rutas.has(clave)) return rutas.get(clave);
  const D = { [de]: 0 }, antes = {}, falta = new Set(Object.keys(CRUCES));
  while (falta.size) {
    let u = null;
    for (const k of falta) if (D[k] !== undefined && (u === null || D[k] < D[u])) u = k;
    if (u === null || u === a) break;
    falta.delete(u);
    for (const [x, y] of UNIDOS) {
      const o = x === u ? y : y === u ? x : null;
      if (o === null || !falta.has(o)) continue;
      const d = D[u] + hypot(CRUCES[u][0] - CRUCES[o][0], CRUCES[u][1] - CRUCES[o][1]);
      if (D[o] === undefined || d < D[o]) { D[o] = d; antes[o] = u; }
    }
  }
  const l = [a];
  while (l[0] !== de && antes[l[0]]) l.unshift(antes[l[0]]);
  rutas.set(clave, l);
  return l;
}

const casa = (k) => CASAS.find((c) => c.k === k);
/** Frente a la puerta de su casa: `u` a lo ancho y `v` desde la pared. */
const ante = (k, u, v, cruce, ry = 0.1) => { const c = casa(k), [x, z] = enCasa(c, u, c.d / 2 + v); return { x, z, ry: c.ry * 0.5 + ry, cruce }; };
/** Detrás de su casa: ahí se entra y se sale sin que se vea. Se pasa por la esquina, por el lado `l`. */
const tras = (k, l, cruce, aire = 1.7) => { const c = casa(k), e = (u, v) => enCasa(c, u, v); return { x: e(l * 0.6, -c.d / 2 - 1.1)[0], z: e(l * 0.6, -c.d / 2 - 1.1)[1], ry: 0.2, cruce, por: [e(l * (c.w / 2 + aire), c.d / 2 + 1.3), e(l * (c.w / 2 + aire), -c.d / 2 - 1.3)] }; };
const en = (x, z, ry, cruce) => ({ x, z, ry, cruce });
/**
 * El día de cada quien: `casa`, por dónde entra y sale; `suyo`, lo que hace en su trabajo; `rato`, a dónde se da la vuelta; y `tarde`, dónde pasa la tarde, donde más se ve. `ritmo`, su paso y lo largo de su zancada.
 */
export const VIDA = {
  costurera: { casa: tras('costura', -1, '05'), suyo: ante('costura', -0.57, 1.6, '05'), rato: en(-66.6, 66.3, 0.5, '04'), tarde: en(-71.7, 108.9, 0.35, 'd'), vuelta: en(-70.7, 116, 0.2, 'd') },
  heladera: { casa: en(-68.4, 82.4, 0, '02'), suyo: en(-75.2, 99, 0.3, 'b'), rato: en(-70.9, 105.6, 0.1, 'a'), vuelta: en(-70.2, 104.4, 0.1, 'a') },
  florista: { casa: tras('floristeria', 1, 'k', 1.35), suyo: ante('floristeria', VECINDAD.florista, 2.6, 'k', 0.1), rato: en(-78.2, 108, 0.5, 'c'), vuelta: en(-62, 104.8, 0.2, 'e') },
  mama: { casa: tras('familia', 1, '24'), suyo: ante('familia', -1.6, 1.15, '24'), rato: en(-43.6, 57.2, 0.1, '23'), tarde: en(-95.4, 113.6, 0.7, 'h'), vuelta: en(-96.4, 105.4, 0.5, 'g') },
  relojero: { casa: tras('relojeria', 1, 'f'), suyo: ante('relojeria', -1.1, 2, 'f'), rato: en(-86.4, 114.2, 0.6, 'i'), vuelta: en(-86.4, 114.2, 0.6, 'i') },
  doctora: { casa: tras('clinica', -1, 'g'), suyo: ante('clinica', 0.4, 1.9, 'g', 0.25), rato: en(-96, 106.2, 0.5, 'h'), vuelta: en(-77.6, 115.2, 0.4, 'j') },
  carpintero: { casa: tras('carpinteria', -1, '21'), suyo: ante('carpinteria', 1.6, 1.1, '21'), rato: en(-51.6, 57.8, 0.1, '21'), tarde: en(-74.4, 116.2, 0.3, 'd'), vuelta: en(-78.4, 107.4, -0.5, 'c') },
  locutor: { casa: tras('radio', -1, '26'), suyo: ante('radio', 0, 1, '26'), rato: en(-26.4, 58.6, 0.1, '25'), tarde: en(-80.6, 113.8, 0.5, 'j'), vuelta: en(-66.2, 115.4, 0.3, 'p') },
  gemelo: { casa: tras('familia', 1, '24'), suyo: { ...en(VECINDAD.gemelo, 57.4, 0.15, '24'), por: [[VECINDAD.gemelo, 60.2]] }, rato: null, tarde: en(-86.4, 121.8, 0.8, 'v'), vuelta: en(-88.2, 116.4, 0.8, 'w') },
  gemela: { casa: tras('familia', 1, '24'), suyo: { ...en(VECINDAD.gemela, 57.4, 0.05, '24'), por: [[VECINDAD.gemela, 60.4]] }, rato: null, tarde: en(-89.4, 122.9, 0.5, 'v'), vuelta: en(-92.6, 119.4, 0.8, 'w') },
  bombera: { casa: tras('bomberos', 1, '14'), suyo: en(-91.2, 79.6, 0.3, '15'), rato: en(-82.4, 83.2, 0.3, '16'), tarde: en(-88.8, 103.6, 0.5, 'f'), vuelta: en(-83.4, 112.4, 0.6, 'i') },
};
for (const v of Object.values(VIDA)) v.tarde ??= v.suyo; // quien trabaja abajo se queda en lo suyo todo el día
/** El sitio de la plaza que ninguna escena de un día corriente ocupa ni de cerca (medidos en docs/campamentos/634), y cómo se llega: por delante, donde el camino no cruza a nadie. */
export const EN_PLAZA = { x: -43.4, z: 113.2, ry: 0.12, cruce: 'r', por: null };
/** Con qué comparte la plaza: con lo de todos los días. En una fiesta, una historia, un encuentro o con lluvia no se asoma nadie. */
const CORRIENTE = new Set(['', 'amanece', 'clases', 'mercado', 'sombra', 'siesta', 'trompo', 'fresca', 'primercafe', 'ciencias', 'travesura', 'torres', 'abrepuertas', 'leccion', 'vidrio', 'anuncio', 'feria', 'guardia', 'siestareal', 'malabares', 'velada', 'vivero', 'equilibrio', 'cepillada', 'lanchas', 'frascos']);
export const cabeEnLaPlaza = (/** @type {string} */ momento, /** @type {any} */ dia) => CORRIENTE.has(momento) && !dia.animal && !dia.circo && !dia.visita && !dia.navidad && !dia.meta && !dia.tiempo?.lluvia;
/**
 * El día en que se llega a la montaña siguiente hay desfile: los once, en fila, dando vueltas a los caballitos. Cada quien va de su sitio a su puesto; cuando están todos, arrancan a la vez, dan sus vueltas al mismo
 * paso, así que nadie alcanza a nadie, y se paran a la vez, cada uno otra vez en su puesto. De ahí vuelven por turnos.
 */
export const RONDA = (() => {
  const nudos = ['b', 'c', 'j', 'i', 'f', 'k'];
  let P = [[-74.4, 101.9], [-75, 109.4], [-78.8, 112], [-86, 107.8], [-86.4, 100.6], [-80.6, 100.8]];
  for (let v = 0; v < 3; v++) P = P.flatMap((p, i) => { const q = P[(i + 1) % P.length], m = v ? 0.25 : 0.18; return [[p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m], [p[0] + (q[0] - p[0]) * (1 - m), p[1] + (q[1] - p[1]) * (1 - m)]]; });
  const L = [0];
  for (let i = 0; i < P.length; i++) { const q = P[(i + 1) % P.length]; L.push(L[i] + hypot(q[0] - P[i][0], q[1] - P[i][1])); }
  const largo = L[P.length], punto = (d) => { const e = ((d % largo) + largo) % largo; let i = 1; while (L[i] < e) i++; const a = P[i - 1], b = P[i % P.length], k = (e - L[i - 1]) / (L[i] - L[i - 1]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  return { largo, punto, nudos, vel: 1.25, arranca: 1.4 };
})();
/** A qué horas se desfila, a los cuántos segundos arranca la fila, cuántas vueltas da y cuánto antes y después se deja todo lo demás. */
const DESFILE = (/** @type {number} */ h, /** @type {boolean} */ fiesta) => fiesta && [10, 16, 18].includes(h), SALEN = 330, VUELTAS = 8, APARTE = 34;
/** El puesto de cada quien en la fila, por dónde pasa para rodear un farol o el pozo, cuántos segundos antes de arrancar ya está ahí y cuántos después de parar se va: así nadie cruza un puesto ocupado. */
const FILA = Object.fromEntries([
  ['heladera', 3], ['florista', 3], ['relojero', 7, 5, [[-86.6, 100.4], [-84.8, 101.4]]], ['doctora', 2, 1], ['mama', 3], ['bombera', 6, 4.5], ['gemela', 2, 0.6, [[-88, 120], [-86.8, 116.6], [-86.4, 113.4], [-84.4, 111]]],
  ['gemelo', 4.6, 3.2, [[-86.6, 117], [-86.4, 113.4], [-84.2, 110.9]]], ['carpintero', 3, 2, [[-77.4, 113.9]]], ['locutor', 3], ['costurera', 3],
].map(([q, llega, sale = 2, via = []], i) => { const d = 2.55 + ((9 - i + 11) % 11) * (RONDA.largo / 11), [x, z] = RONDA.punto(d), a = RONDA.punto(d - 0.6), b = RONDA.punto(d + 0.6); return [q, { d, llega, sale, s: { x, z, ry: atan2(b[0] - a[0], b[1] - a[1]), via } }]; }));
/** Alguien en la fila de `t0` a `t1`: arranca y se para despacio. Devuelve cuánto lleva recorrido. */
const enFila = (q, t) => { const { vel: v, arranca: a } = RONDA, u = t - q.t0, r = q.t1 - t; return u < a ? (v * u * u) / (2 * a) : r < a ? v * (q.t1 - q.t0 - a) - (v * r * r) / (2 * a) : v * (u - a / 2); };

/** Lo que sobresale de cada quien, a un lado: el mazo, el cono, el micrófono, el balde o el maletín. */
const SALE = { carpintero: 0.35, heladera: 0.2, locutor: 0.15, bombera: 0.2, doctora: 0.15, relojero: 0.1 }, FAMILIA = new Set(['mama', 'gemelo', 'gemela']);
/** Cuánto aire va entre dos, de centro a centro: un oso mide unos dos metros de mano a mano. `cruzan`, si los dos van caminando. La mamá y los gemelos pueden ir más juntos: ellos son chiquitos. */
export const aire = (/** @type {string} */ a, /** @type {string} */ b, cruzan = false) => (FAMILIA.has(a) && FAMILIA.has(b) ? 1.8 : 2.3 + (SALE[a] ?? 0) + (SALE[b] ?? 0)) - (cruzan ? 0.3 : 0);
/** Un número fijo entre 0 y 1 para esas señas. */
const azar = (...l) => { let h = 2166136261; for (const c of l.join(' ')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** Una campanita entre `a` y `b`: sube y baja sin esquinas. */
const seno = (a, b, x) => (x <= a || x >= b ? 0 : sin((3.1416 * (x - a)) / (b - a)) ** 2);
/** Un gesto completo, de `w` segundos: `k`, cuánto va (se pasa un poquito y se asienta), y `antes`, la preparación: lo que se encoge para tomar impulso. */
const gesto = (w, dura) => { const k = paso(0.28, 0.95, w) * (1 - paso(dura, dura + 0.75, w)); return { k: k * (1 + 0.07 * seno(0.75, 1.35, w)) - 0.05 * seno(dura + 0.65, dura + 1.2, w), antes: seno(0, 0.55, w), fin: seno(dura + 0.55, dura + 1.25, w) }; };
const GIRA = 0.7;
const VEL = (q) => (q === 'gemelo' || q === 'gemela' ? 2.3 : q === 'relojero' ? 1.35 : 1.7);
const pasos = new Map();
/** El paseo de un sitio a otro, por los cruces. */
export function camino(de, a, vel) {
  const clave = `${de.x},${de.z},${a.x},${a.z},${vel}`;
  if (!pasos.has(clave)) {
    const via = a.via ?? (de.via && [...de.via].reverse()), l = de.cruce === a.cruce && !de.por && !a.por ? [] : porCruces(de.cruce, a.cruce).map((k) => [...CRUCES[k], k]), P = [[de.x, de.z], ...(via ?? [...[...(de.por ?? [])].reverse(), ...l, ...(a.por ?? [])]), [a.x, a.z]];
    // Un cruce que obliga a volver sobre los pasos sobra: se corta por derecho.
    for (let i = 1; i < P.length - 1; i++) { const u = [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]], v = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], lu = hypot(...u), lv = hypot(...v); if (lu < 0.6 || (u[0] * v[0] + u[1] * v[1]) / (lu * lv || 1) < -0.8) P.splice(i--, 1); }
    pasos.set(clave, Object.assign(paseo(P.map(([x, z]) => [x, z]), vel), { P }));
  }
  return pasos.get(clave);
}
const quieto = (t0, t1, s, modo) => ({ t0, t1, s, modo });
/** A pie de un sitio a otro: se voltea, camina y se vuelve a voltear. */
const anda = (t0, de, a, vel) => { const P = camino(de, a, vel); return { t0, t1: t0 + GIRA * 2 + P.dura, de, s: a, P }; };
/** Lo más cerca que un paseo pasa de un sitio. Se mide una vez: casi todos los caminos van lejos de casi todos los sitios, y así no hay que mirarlos paso a paso. */
function roza(P, s) {
  P.roces ??= new WeakMap();
  let m = P.roces.get(s);
  if (m === undefined) { m = 99; for (let u = 0; u <= P.dura + 0.25; u += 0.25) { const [x, z] = P.donde(u); m = min(m, hypot(x - s.x, z - s.z)); } P.roces.set(s, m); }
  return m;
}
/** Lo que tarda en pararse quien va a media caminata. */
const FRENA = 0.9;
/** Pararse a media caminata y saber cómo seguir: el cruce que tiene delante, o el que acaba de dejar, y por dónde se llega a él. */
function para(q, t) {
  const w = { ...q, frena: t, t1: t + FRENA }, [x, z, ry] = donde(w, w.t1);
  if (q.fila) return [w, { x, z, ry, cruce: RONDA.nudos.reduce((m, k) => (hypot(CRUCES[k][0] - x, CRUCES[k][1] - z) < hypot(CRUCES[m][0] - x, CRUCES[m][1] - z) ? k : m)), por: null }];
  const { P } = q.P;
  let i = 1, m = 1e9;
  for (let j = 1; j < P.length; j++) { const [a, b] = [P[j - 1], P[j]], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = max(0, min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / (l * l))), d = hypot(a[0] + (b[0] - a[0]) * u - x, a[1] + (b[1] - a[1]) * u - z); if (d < m) [m, i] = [d, j]; }
  const delante = P.findIndex((p, j) => j >= i && p[2]), detras = P.findLastIndex((p, j) => j < i && p[2]);
  // `por` se lee desde el cruce hasta el sitio.
  if (delante >= 0) return [w, { x, z, ry, cruce: P[delante][2], por: P.slice(i, delante).reverse() }];
  if (detras >= 0) return [w, { x, z, ry, cruce: P[detras][2], por: P.slice(detras + 1, i) }];
  return [w, { x, z, ry, cruce: q.s.cruce, por: null }];
}
/** Dónde está en ese segundo: [x, z, hacia dónde mira, paso, cuánto lleva andado, segundos que lleva quieto]. */
export function donde(q, t) {
  if (q.frena !== undefined && t > q.frena) { const x = min(1, (t - q.frena) / FRENA), d = donde({ ...q, frena: undefined }, q.frena + FRENA * (x - (x * x) / 2)); d[3] *= 1 - x; return d; }
  if (q.fila) {
    const d = enFila(q, t), [x, z] = RONDA.punto(q.de0 + d), a = RONDA.punto(q.de0 + d - 0.6), b = RONDA.punto(q.de0 + d + 0.6), u = t - q.t0, r = q.t1 - t;
    return [x, z, atan2(b[0] - a[0], b[1] - a[1]), min(1, u / RONDA.arranca, r / RONDA.arranca), d, 0];
  }
  if (!q.P) return [q.s.x, q.s.z, q.s.ry, 0, 0, t - q.t0];
  const u = t - q.t0 - GIRA, D = q.P.dura, [x, z, r, d, v] = q.P.en(u), sale = paso(-GIRA, 0.15, u), llega = paso(D - 0.15, D + GIRA, u), r0 = q.P.en(0.3)[2], r1 = q.P.en(D - 0.3)[2];
  const giro = llega > 0 ? gira(r1, q.s.ry, llega) : sale < 1 ? gira(q.de.ry, r0, sale) : r, cuanto = u < 0 ? abs(gira(0, r0 - q.de.ry, 1)) : u > D ? abs(gira(0, q.s.ry - r1, 1)) : 0, k = u < 0 ? sale : llega;
  // Se voltea dando pasitos, no como en una peana.
  return [x, z, giro, max(v, cuanto > 0.3 ? 0.42 * 4 * k * (1 - k) : 0), d + (cuanto * k * 0.55), 0];
}
/** Solo el sitio, sin el rumbo: basta para ver si se topan. */
const ahi = (g, t) => (g.fila || g.frena !== undefined ? donde(g, t) : g.P ? g.P.donde(t - g.t0 - GIRA) : [g.s.x, g.s.z]);
/** Si ya va en camino, y no volteándose. */
const camina = (g, t) => Boolean(g.fila || (g.P && t > g.t0 + GIRA + 0.5 && t < g.t1 - GIRA - 0.5));
export const lugar = (l, t) => { let i = l.findIndex((q) => t < q.t1); if (i < 0) i = l.length - 1; return l[i]; };

/** @typedef {{ dia: string, asoma?: string, fiesta?: boolean, llueve?: boolean, adentro?: string[], desde?: Record<string, { l: any[], t: number, s: any }> }} Op */
/**
 * La agenda de una hora: para cada quien, sus ratos y sus caminatas, uno detrás de otro. Quien va después espera a que el camino esté libre.
 * Se arma por pasitos, para repartirla entre varios cuadros. `desde`: dónde y a qué segundo empieza cada quien; sin eso, donde estaba al terminar la hora anterior. `adentro`: quién no sale todavía.
 * @param {number} h @param {string[]} estan @param {Op} op
 */
function* reparte(h, estan, { dia, asoma = '', fiesta = false, llueve = false, adentro = [], desde }) {
  let R = {}, orden = estan;
  const cedido = new Set(), ini = h * HORA, fin = ini + HORA, arranca = ini + SALEN, para2 = arranca + (VUELTAS * RONDA.largo) / RONDA.vel + RONDA.arranca;
  /** Dónde se pasa cada hora: en su trabajo por la mañana, y por la tarde donde más se ve; a mediodía ya van bajando los de atrás. */
  const base = (q, x) => { const v = VIDA[q]; return llueve || adentro.includes(q) || x < 6 || x >= 21 ? v.casa : x < 10 ? v.suyo : v.tarde; };
  const empieza = Object.fromEntries(estan.map((q) => [q, desde?.[q] ?? { l: [], t: ini, s: base(q, h - 1) }]));
  // Desfilan todos o ninguno: si a alguien ya no le da tiempo de llegar a su sitio, hoy la fila sale a la hora siguiente.
  const desfile = DESFILE(h, fiesta) && !llueve && !adentro.length && estan.length === 11 && estan.every((q) => empieza[q].t + (empieza[q].s === base(q, h) ? 0 : camino(empieza[q].s, base(q, h), VEL(q)).dura + (desde ? 30 : 60)) < arranca - APARTE);
  for (let i = 0; i < orden.length; i++) {
    const q = orden[i], n = estan.indexOf(q), l = [...empieza[q].l], v = VIDA[q], aqui = base(q, h), alli = aqui === v.casa ? null : h < 10 ? v.rato : v.vuelta, otros = Object.entries(R);
    let t = empieza[q].t, estorbado = false;
    // Los que aún no tienen agenda siguen un ratito donde están.
    if (desde) orden.slice(i + 1).forEach((k, i) => { const e = empieza[k]; otros.push([k, [...e.l, quieto(e.t, e.t + 3 + i, e.s)]]); });
    /** Si ese rato se cruza con el de alguien que ya tiene su agenda. Dos que van en la fila no se alcanzan. */
    const topa = (w, hasta = 1) => {
      let veces = 0;
      for (const [k, o] of otros) for (const g of o) {
        if (g.t1 <= w.t0 || g.t0 >= w.t1 || (g.s === VIDA[k].casa && !g.P) || (w.fila && g.fila)) continue;
        const queda = !w.P && !g.P && !w.fila && !g.fila, pasea = queda || w.fila || g.fila || (w.P && g.P) ? null : w.P ? roza(w.P, g.s) : roza(g.P, w.s);
        if (pasea !== null && pasea > aire(q, k) + 0.3) continue;
        for (let s = max(w.t0, g.t0); s < min(w.t1, g.t1); ) {
          const [x, z] = ahi(w, s), [a1, b1] = ahi(g, s), d = hypot(a1 - x, b1 - z), pide = aire(q, k, camina(w, s) && camina(g, s));
          if (d < pide && hypot(x - v.casa.x, z - v.casa.z) > 0.15 && hypot(a1 - VIDA[k].casa.x, b1 - VIDA[k].casa.z) > 0.15 && ++veces >= hasta) return veces;
          if (queda) break;
          s += max(0.3, (d - pide) / 4.6); // estando lejos no hace falta mirar a cada paso: a lo que caminan, no les da tiempo de juntarse
        }
      }
      return veces;
    };
    /** Va de un sitio a otro en cuanto el camino queda libre, sin estorbar tampoco mientras espera. Con `si`, se va de todas formas, cuando menos estorbe. */
    const va = function* (de, a, desde, si = false) {
      let w = null, menos = si ? 1e9 : 1;
      for (let k = 0; k < 30 && menos; k++) { const x = anda(desde + k * 2.4, de, a, VEL(q)), v = topa(x, menos), m = v < menos ? v + topa(quieto(t, x.t0, de), menos - v) : menos; if (m < menos) [w, menos] = [x, m]; yield; }
      if (!w) return false;
      estorbado ||= menos > 0;
      if (w.t0 > t) l.push(quieto(t, w.t0, de));
      l.push(w);
      t = w.t1;
      return true;
    };
    const de0 = empieza[q].s;
    if (aqui !== de0) yield* va(de0, aqui, t + (desde ? 0.4 : 3 + n * 4), true);
    const hasta = ini + (dia === 'llega' ? 2700 : 1500);
    if (asoma === q && aqui !== v.casa && max(t + 5, ini + 150) + 180 < hasta && (yield* va(aqui, EN_PLAZA, max(t + 5, ini + 150)))) { l.push({ ...quieto(t, hasta, EN_PLAZA), plaza: true }); t = hasta; yield* va(EN_PLAZA, aqui, t, true); }
    /** De su sitio a donde se da la vuelta, y de regreso, mientras quepa antes de `tope`. */
    let k = 0;
    const ratos = function* (tope) {
      const ida = alli ? camino(aqui, alli, VEL(q)).dura + 4 : 0;
      for (; alli; k++) {
        const espera = 26 + 34 * azar(dia, q, h, k), alla = 18 + 20 * azar(dia, q, h, k, 'x');
        if (t + espera + alla + ida * 2 + 75 > tope || !(yield* va(aqui, alli, t + espera))) break;
        yield* va(alli, aqui, t + alla, true);
      }
    };
    if (desfile) {
      yield* ratos(arranca - APARTE);
      const f = FILA[q], a = { ...f.s, cruce: aqui.cruce }, w = anda(0, aqui, a, VEL(q)), sale = arranca - f.llega - w.t1, z = anda(para2 + f.sale, a, aqui, VEL(q));
      l.push(quieto(t, sale, aqui), anda(sale, aqui, a, VEL(q)), quieto(arranca - f.llega, arranca, a), { t0: arranca, t1: para2, fila: true, de0: f.d, s: a }, quieto(para2, z.t0, a), z);
      t = z.t1;
      l.push(quieto(t, para2 + APARTE, aqui));
      t = para2 + APARTE;
    }
    yield* ratos(fin - 55);
    l.push(quieto(t, max(fin, t) + 1, aqui));
    // Si por ningún lado pudo pasar sin toparse, se vuelve a empezar y sale antes que los demás.
    if (estorbado && i && cedido.size < 4 && !cedido.has(q)) { cedido.add(q); orden = [q, ...orden.filter((k) => k !== q)]; R = {}; i = -1; continue; }
    R[q] = l;
    yield;
  }
  return R;
}
const entera = (g) => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };
export const agenda = (/** @type {number} */ h, /** @type {string[]} */ estan, /** @type {Op} */ op) => entera(reparte(h, estan, op));
const SUAVES = ['saluda', 'baja', 'gira', 'ladea', 'mece', 'cielo'];

/** @param {{ alCambiar?: (o: T.Object3D) => void }} [op] */
export function vecindad({ alCambiar } = {}) {
  const G = new T.Group(), todos = [], S = sombras(11), M = new T.Matrix4(), NADA = new T.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < 11; i++) S.setMatrixAt(i, NADA);
  const J = juntos(G, 0.0355);
  let estan = [], nuevo = '', plan = null, clave = '', antes = -99, fiesta = false, sigue = null, deHora = -1, seg = 0;
  const nace = (quien) => {
    const e = PORTE[quien], s = oso(quien, { alto: 3.55, fase: todos.length * 1.61 + 0.7 });
    s.obj.scale.set(0.0355 * e[0], 0.0355 * e[1], 0.0355 * e[2]);
    Object.assign(s, { sale: 0, suave: {}, alto: 3.55 * e[1], nombre: NOMBRE[quien], toque: -9, mirado: -9, ancho: e[0], pose: REPOSO[quien].map((p) => (p ? { ...p, en: [...p.en] } : null)), suelto0: s.suelto.position.clone() });
    s.obj.visible = false;
    G.add(s.obj);
    todos.push(s);
    return s;
  };
  /**
   * Lo que hace cuando está quieto. `u`, los segundos que lleva ahí; `queda`, los que faltan para irse; `va`, hacia dónde se irá (cuánto hay que voltear); `junto`, con quién conversa.
   * Todo entra y sale despacio, y ningún gesto empieza si no le da tiempo de terminar.
   */
  function rato(s, t, u, queda, va, junto) {
    const q = s.quien, f = todos.indexOf(s), cada = 15 + (f % 4) * 2.2, w = (((t + f * 4.7) % cada) + cada) % cada, vez = floor((t + f * 4.7) / cada), cabe = queda + w > 5.2 && u > w - 0.2, g = cabe ? gesto(w, 2.7) : { k: 0, antes: 0, fin: 0 };
    const calma = paso(0.2, 1.4, u) * paso(0.15, 1.1, queda), h = { mece: 0.22 * sin(t * 0.62 + f * 1.3) * calma };
    // Al llegar se asienta; antes de irse mira por dónde va.
    h.baja = 0.2 * seno(0.05, 0.75, u);
    h.gira = max(-0.6, min(0.6, va)) * (1 - paso(0.1, 1, queda));
    if (junto) { h.gira += 0.62 * junto.lado * calma; h.baja += 0.5 * max(0, sin(t * 1.5 + f)) * calma; } else h.gira += (vez % 2 ? 0.34 : -0.3) * paso(5.2, 6.1, w) * (1 - paso(8.6, 9.6, w)) * calma; // echa un vistazo a un lado
    if (q === 'mama') { h.mece = 0.8 * sin(t * 1.15) * calma; h.baja += 0.75 * paso(0, 1, sin(t * 0.33) * 2) * calma; return h; }
    h.baja += 0.22 * g.antes + 0.12 * g.fin;
    if (CON_DOS.has(q)) { h.alza = g.k - 0.16 * g.antes; h.ladea = 0.1 * g.k; return h; }
    if (q === 'gemela') { const c = 11, b = (((t + 3) % c) + c) % c, si = u > b + 0.4 && queda + b > 2.2; h.brinca = si && b > 0.45 && b < 1.75 ? ((b - 0.45) % 0.65) / 0.65 : 0; h.baja += si ? 0.3 * seno(0, 0.5, b) + 0.24 * seno(1.7, 2.2, b) : 0; }
    if (q === 'relojero' && vez % 2) { h.alza = g.k - 0.14 * g.antes; h.gira += 0.42 * g.k; h.baja += 0.25 * g.k; return h; } // mira la hora
    if (q === 'locutor' && vez % 2) { h.mece = 0.7 * sin(t * 2.1) * paso(0, 1.2, w) * (1 - paso(4, 5.2, w)) * calma + h.mece * 0.4; return h; } // va al aire
    h.saluda = max(0, g.k);
    return h;
  }
  /** Arma lo que sigue de a poquitos: `ms`, lo que puede tardar en este cuadro. */
  function adelanta(ms) { const t0 = performance.now(); while (!sigue.hecha && performance.now() - t0 < ms) { const r = sigue.g.next(); if (r.done) sigue.hecha = r.value; } }
  /** Dónde queda cada quien en el segundo `T` para seguir desde ahí. Quien camina termina su paseo, menos si hay `prisa`: se para y se da la vuelta. */
  function siguen(T, prisa) {
    const R = {};
    for (const q of estan) {
      if (!plan?.[q]) { R[q] = { l: [], t: T, s: VIDA[q].casa }; continue; }
      const g = lugar(plan[q], T);
      if (!g.P && !g.fila) R[q] = { l: [quieto(g.t0, T, g.s)], t: T, s: g.s };
      else if (prisa && g.frena === undefined) { const [w, s] = para(g, T); R[q] = { l: [w], t: w.t1, s }; } else R[q] = { l: [g], t: g.t1, s: g.frena === undefined ? g.s : para({ ...g, frena: undefined }, g.frena)[1] };
    }
    return R;
  }
  return {
    grupo: G, todos,
    /** Quiénes viven aquí ese día (pueblo-crece.js). Devuelve si hay alguien nuevo que vestir. */
    pon(p, { deUna = true } = {}) {
      const n = p?.n ?? 0, primera = !todos.length && !estan.length, l = PASOS.slice(0, n).flatMap((x) => x.quien ?? []), llega = PASOS.find((x) => x.id === (p?.recien || p?.nuevo));
      nuevo = llega?.quien?.[0] ?? '';
      fiesta = p?.nuevo === 'todos';
      if (l.join() === estan.join()) return false;
      estan = l;
      plan = null;
      clave = '';
      let mas = false;
      // Quien llega hoy sale de su casa cuando ya está terminada; los demás ya están en lo suyo.
      for (const q of l) if (!todos.some((s) => s.quien === q)) { nace(q).estrena = !deUna && (primera ? !!p.antes && !PASOS.slice(0, p.antes.n).some((x) => x.quien?.includes(q)) : true) ? (primera ? 7 : 5) : 0; mas = true; }
      alCambiar?.(G);
      if (mas) { G.add(S); J.arma(todos); }
      return mas;
    },
    /** A quién le toca asomarse a la plaza: toda la semana al que acaba de llegar y, en un día corriente, a uno distinto cada día, un rato en cuatro de las horas. */
    asoma: (fecha, h) => (nuevo ? (h >= 8 && h < 20 ? nuevo : '') : estan.length && [9, 11, 14, 16].includes(h) ? estan[floor(azar(fecha, 'asoma') * estan.length)] : ''),
    /** @param {number} t el reloj de la escena @param {{ s: number, fecha: string, cabe: boolean, llueve: boolean, deUna: boolean, mira: number[], quieto: boolean, ojo?: T.Vector3, obra?: '' | 'espera' | 'sube' }} op `s`, los segundos del día; `cabe`, si en la plaza hay sitio; `obra`, cómo va la casa que sube (barrio.js) */
    mueve(t, { s, fecha, cabe, llueve, deUna, mira, quieto: calma, ojo, obra = '' }) {
      seg = s;
      if (!estan.length) { if (G.visible) G.visible = false; return; }
      G.visible = true;
      for (const o of todos) if (o.estrena) {
        o.nace ??= t;
        // Primero se termina su casa y después sale. Si nadie mira la calle, sale igual: también lo esperan en la plaza.
        if (!calma && (obra === 'sube' || (obra === 'espera' && t - o.nace < 45))) { o.sale = Infinity; continue; }
        o.sale = calma ? 0 : t + (o.sale ? 1.6 : o.estrena);
        o.estrena = 0;
      }
      const dt = t - antes, salta = deUna || dt < 0 || dt > 1, adentro = todos.filter((o) => t < o.sale).map((o) => o.quien);
      antes = t;
      const pide = (/** @type {number} */ h) => { const asoma = cabe && !llueve && !DESFILE(h, fiesta) ? this.asoma(fecha, h) : ''; return { c: [h, asoma, llueve, estan.length, fiesta, fecha, adentro].join(), op: { dia: nuevo ? 'llega' : fecha, asoma, fiesta, llueve, adentro } }; };
      const h = floor(s / HORA) % 24, { c, op } = pide(h);
      if (!plan || salta || (h !== deHora && sigue?.c !== c)) {
        if (c !== clave || !plan) { plan = agenda(h, estan, !salta && plan ? { ...op, desde: siguen(s, false) } : op); clave = c; deHora = h; }
        sigue = null;
      } else if (c !== clave) {
        // Algo cambió: se arma lo que sigue desde donde va a estar cada quien dentro de un momento, y mientras tanto cada uno sigue en lo suyo.
        if (sigue?.c !== c) { const T = s + 2; sigue = { c, T, g: reparte(h, estan, { ...op, desde: siguen(T, llueve) }), hecha: null }; }
        if (h !== deHora || s >= sigue.T) { plan = sigue.hecha ?? entera(sigue.g) ?? plan; clave = c; deHora = h; sigue = null; } else adelanta(8);
      } else if (s % HORA > 3540) {
        const otra = pide((h + 1) % 24), T = (h + 1) * HORA;
        if (sigue?.c !== otra.c) sigue = { c: otra.c, T, g: reparte((h + 1) % 24, estan, { ...otra.op, ...(h < 23 && { desde: siguen(T, false) }) }), hecha: null };
        adelanta(3);
      } else sigue = null;
      const listos = [];
      for (const o of todos) {
        const vive = estan.includes(o.quien);
        if (!vive) { o.obj.visible = false; continue; }
        const q = lugar(plan[o.quien], s), casa = VIDA[o.quien].casa, d = donde(q, s);
        o.ahi = d;
        o.enPlaza = Boolean(q.plaza);
        // Quien está detrás de su casa ya entró.
        o.obj.visible = hypot(d[0] - casa.x, d[1] - casa.z) > 0.12;
        if (o.obj.visible) listos.push([o, d, q]);
      }
      let n = 0;
      for (const [o, d, q] of listos) {
        const [x, z, ry, andar, dist, u] = d, p = o.obj.position, H = {};
        p.set(x, suelo(x, z) + (z < 97 ? 0.07 : 0.02), z);
        o.obj.rotation.y = ry;
        if (andar > 0.001) {
          Object.assign(H, { anda: andar, zanco: dist / (2.05 * o.alto / 3.55), alza: 0 });
          // En el desfile van saludando, cada quien a su turno; quien lleva algo entre las patitas lo levanta para que se vea.
          if (q.fila && !calma) { const c = 9.7, g = gesto((((s - q.t0 - 3 - estan.indexOf(o.quien) * 1.9) % c) + c) % c, 2.6), k = max(0, g.k) * andar; if (CON_DOS.has(o.quien)) H.alza = k; else H.saluda = k; H.mece = 0.25 * sin(t * 2.6) * andar; }
        } else {
          // Con alguien al lado, conversa: se miran y asienten.
          let junto = null;
          for (const [b, e] of listos) if (b !== o && e[3] < 0.001 && hypot(e[0] - x, e[1] - z) < 3.1) { const a = gira(0, atan2(e[0] - x, e[1] - z) - ry, 1); if (abs(a) < 2.1) junto = { lado: a < 0 ? -1 : 1 }; }
          const l = plan[o.quien], sig = q.P ? null : l[l.indexOf(q) + 1], va = sig?.P ? gira(0, sig.P.en(0.3)[2] - ry, 1) : 0;
          Object.assign(H, rato(o, t, u, sig ? q.t1 - s : 99, va, junto));
        }
        const w = t - o.toque, v = t - o.mirado;
        if (w >= 0 && w < 2.6 && !calma && !(andar > 0.3)) { const k = paso(0, 0.3, w) * (1 - paso(2.1, 2.6, w)); if (CON_DOS.has(o.quien)) H.alza = max(H.alza ?? 0, k); else { H.saluda = max(H.saluda ?? 0, k); } }
        if (ojo && v >= 0 && v < 4 && !calma) { const k = paso(0, 0.55, v) * (1 - paso(3.3, 4, v)), a = gira(0, atan2(ojo.x - x, ojo.z - z) - ry, 1); H.gira = (H.gira ?? 0) * (1 - k) + max(-1.05, min(1.05, a)) * k; H.cielo = 0.3 * k; }
        // Nada salta: si a medio gesto le toca caminar, o deja de llover, lo de antes se va y lo nuevo entra.
        for (const k of SUAVES) H[k] = o.suave[k] = (o.suave[k] ?? 0) + ((H[k] ?? 0) - (o.suave[k] ?? 0)) * (salta ? 1 : 1 - Math.exp(-dt * 9));
        H.brazo = -1;
        // Lo que lleva entre las patitas sube con ellas: las dos cosas se mueven lo mismo.
        const sube = o.alzaba = (o.alzaba ?? 0) + ((H.alza ?? 0) - (o.alzaba ?? 0)) * (salta ? 1 : min(1, dt * 7)), dos = CON_DOS.has(o.quien), base = REPOSO[o.quien], y = dos ? 4.6 * sube : 6 * sube, f = dos ? 5 * sube : 3 * sube;
        // (772) La bombera lleva el asa alta. El borde del balde queda por encima de las piedras incluso en reposo.
        o.pose.forEach((g, i) => { if (g) { g.en[1] = base[i].en[1] + y + (o.quien === 'bombera' && i === 1 ? 10 : 0); g.en[2] = base[i].en[2] + f; } });
        if (dos) o.suelto.position.set(o.suelto0.x, o.suelto0.y + y, o.suelto0.z + f);
        o.anima(t, { ...H, manos: o.pose, mira });
        const r = o.alto * 0.78 * o.ancho;
        S.setMatrixAt(n++, M.makeScale(r, 1, r * 0.92).setPosition(x, p.y + 0.03, z + 0.14));
      }
      J.pon(todos, ojo);
      while (n < 11) S.setMatrixAt(n++, NADA);
      S.instanceMatrix.needsUpdate = true;
    },
    /** La cabeza de alguien, para tocarla o rotularla. */
    cabeza: (s, k = 0.72) => new T.Vector3().copy(s.obj.position).setY(s.obj.position.y + s.alto * k),
    /** Dónde va a estar parado cada quien en el próximo minuto, para que la franja de una pestaña lo saque entero (encaja.js): [x, y, z, alto, cuánto importa, quién]. */
    paradas: () => (plan ? todos.filter((o) => o.obj.visible && plan[o.quien]) : []).flatMap((o) => plan[o.quien].filter((q) => !q.P && !q.fila && q.s !== VIDA[o.quien].casa && q.t0 < seg + 60 && q.t1 > seg)
      .map((q) => [q.s.x, suelo(q.s.x, q.s.z) + 0.02, q.s.z, o.alto, q.plaza ? 3 : 0.6, `${o.quien} ${q.s.x}`])),
    /** Quién anda ahora en la plaza, ya parado en su sitio. */
    get asomado() { return todos.find((o) => o.obj.visible && o.enPlaza)?.nombre ?? ''; },
    /** Para las pruebas: dónde está cada quien. */
    get sitios() { return Object.fromEntries(todos.filter((o) => o.obj.visible).map((o) => [o.quien, o.ahi])); },
  };
}
