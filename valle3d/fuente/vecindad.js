// (634) Los once vecinos que llegan con las etapas y lo que hacen en el día. Van aparte del pueblo de siempre (vida.js): ninguno sale en sus guiones y ninguno pisa la plaza, salvo el que se asoma a ella,
// de uno en uno y solo en un día corriente. Todo sale del reloj: para cada hora se arma su agenda (dónde está cada quien y cuándo camina), y se mira por delante para que no se topen. Lo que no se puede saber de
// antemano (que llueva, que en la plaza empiece otra cosa) se resuelve a pie: de donde esté cada quien, camina hasta donde le toca.
import * as T from 'three';
import { PASOS } from '../../app/static/pueblo-crece.js';
import { CALLE, CASAS, enCasa } from './barrio-plano.js';
import { gira, paseo, suelo } from './camina.js';
import { oso } from './osos.js';
import { PORTE, REPOSO } from './ropa-vecinos.js';
import { sombras } from './vida.js';
import { paso } from './util.js';

const { sin, cos, hypot, floor, max, min, abs, atan2 } = Math, HORA = 3600;
const NOMBRE = { costurera: 'La costurera', heladera: 'La heladera', florista: 'La florista', mama: 'La mamá del rebozo', relojero: 'El relojero', doctora: 'La doctora', carpintero: 'El carpintero', locutor: 'El locutor', gemelo: 'El gemelo', gemela: 'La gemela', bombera: 'La bombera' };
/** Quién lleva algo entre las dos patitas: no saluda con la mano, lo ofrece. */
const CON_DOS = new Set(['costurera', 'florista', 'mama', 'gemelo']);

/** Por dónde se camina: cruces [x, z] y qué cruce se une con cuál. Los de la calle salen de su plano; aquí van los de delante, medidos para rodear lo que hay. */
const CRUCES = { a: [-67.4, 102.4], b: [-74.4, 101.9], c: [-75, 109.4], d: [-69.4, 113.4], k: [-80.6, 100.8], f: [-86.4, 100.6], g: [-92.6, 102], h: [-93.2, 107.6], i: [-86, 107.8], j: [-78.8, 112], p: [-63.4, 113.6], q: [-61.4, 117.2], r: [-46, 117.6], e: [-62.2, 101.4], w: [-91.4, 115], v: [-88.6, 120.4] };
const UNIDOS = 'a-b a-d a-e b-c b-k c-d c-j k-f f-g g-h f-i h-i i-j d-p d-j p-q q-r h-w w-v'.split(' ').map((s) => s.split('-'));
CALLE.forEach((l, n) => { l.forEach((p, i) => { CRUCES[`${n}${i}`] = p; if (i) UNIDOS.push([`${n}${i - 1}`, `${n}${i}`]); }); });
// A pie se pasa más por el medio que lo empedrado: así nadie roza la esquina de una casa.
CRUCES['01'] = [-61.9, 88.6]; CRUCES['02'] = [-62.1, 80]; CRUCES['16'] = [-86.4, 87.2]; CRUCES['17'] = [-86.4, 97.2];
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
const tras = (k, l, cruce) => { const c = casa(k), e = (u, v) => enCasa(c, u, v); return { x: e(l * 0.6, -c.d / 2 - 1.1)[0], z: e(l * 0.6, -c.d / 2 - 1.1)[1], ry: 0.2, cruce, por: [e(l * (c.w / 2 + 1.5), c.d / 2 + 1), e(l * (c.w / 2 + 1.5), -c.d / 2 - 1.1)] }; };
const en = (x, z, ry, cruce) => ({ x, z, ry, cruce });
/**
 * El día de cada quien: `casa`, por dónde entra y sale; `suyo`, lo que hace en su trabajo; `rato`, a dónde se da la vuelta; y `tarde`, dónde pasa la tarde, donde más se ve. `ritmo`, su paso y lo largo de su zancada.
 */
export const VIDA = {
  costurera: { casa: tras('costura', -1, '05'), suyo: ante('costura', -0.8, 1.1, '05'), rato: en(-66.2, 65.8, 0.5, '04'), tarde: en(-71.6, 109.2, 0.35, 'd'), vuelta: en(-70.9, 116.4, 0.2, 'd') },
  heladera: { casa: en(-68.4, 82.4, 0, '02'), suyo: en(-75.2, 99, 0.3, 'b'), rato: en(-71.2, 106.6, 0.2, 'a'), vuelta: en(-71.2, 106.6, 0.2, 'a') },
  florista: { casa: tras('floristeria', 1, 'k'), suyo: ante('floristeria', 0.9, 2.6, 'k', 0.1), rato: en(-78.2, 109.2, 0.5, 'c'), vuelta: en(-90, 104.4, 0.6, 'f') },
  mama: { casa: tras('familia', 1, '24'), suyo: ante('familia', 0, 1.15, '24'), rato: en(-43.6, 57.2, 0.1, '23'), tarde: en(-95.4, 113.6, 0.7, 'h'), vuelta: en(-96.4, 105.4, 0.5, 'g') },
  relojero: { casa: tras('relojeria', 1, 'f'), suyo: ante('relojeria', 0.2, 2, 'f'), rato: en(-84, 102.9, 0.4, 'f'), vuelta: en(-84, 102.9, 0.4, 'f') },
  doctora: { casa: tras('clinica', -1, 'g'), suyo: ante('clinica', 0.4, 1.9, 'g', 0.25), rato: en(-89.8, 104.6, 0.5, 'f'), vuelta: en(-75.4, 115.6, 0.4, 'j') },
  carpintero: { casa: tras('carpinteria', -1, '21'), suyo: ante('carpinteria', 0.8, 1, '21'), rato: en(-51.8, 59, 0.1, '21'), tarde: en(-79.6, 114.6, 0.5, 'j'), vuelta: en(-77.2, 105.2, 0.4, 'c') },
  locutor: { casa: tras('radio', -1, '26'), suyo: ante('radio', 0, 1, '26'), rato: en(-26.4, 58.6, 0.1, '25'), tarde: en(-72.8, 115.2, 0.4, 'd'), vuelta: en(-66.4, 116.4, 0.3, 'p') },
  gemelo: { casa: tras('familia', 1, '24'), suyo: en(-28.6, 58.6, 0.15, '24'), rato: null, tarde: en(-86.4, 121.8, 0.8, 'v'), vuelta: en(-86.3, 117, 0.8, 'v') },
  gemela: { casa: tras('familia', 1, '24'), suyo: en(-36.2, 57.7, 0.15, '24'), rato: null, tarde: en(-89.4, 122.9, 0.5, 'v'), vuelta: en(-92.6, 119.4, 0.8, 'w') },
  bombera: { casa: tras('bomberos', 1, '14'), suyo: en(-87.2, 84.2, 0.3, '16'), rato: en(-80.9, 85.2, 0.3, '16'), tarde: en(-86.3, 111.4, 0.6, 'i'), vuelta: en(-82.6, 113.6, 0.6, 'j') },
};
for (const v of Object.values(VIDA)) v.tarde ??= v.suyo; // quien trabaja abajo se queda en lo suyo todo el día
/** El sitio de la plaza que ninguna escena de un día corriente ocupa ni de cerca (medidos en docs/campamentos/634), y cómo se llega: por delante, donde el camino no cruza a nadie. */
const EN_PLAZA = { x: -31.6, z: 115.4, ry: -0.1, cruce: 'r', por: null };
/** Con qué comparte la plaza: con lo de todos los días. En una fiesta, una historia, un encuentro o con lluvia no se asoma nadie. */
const CORRIENTE = new Set(['', 'amanece', 'clases', 'mercado', 'sombra', 'siesta', 'trompo', 'fresca']);
export const cabeEnLaPlaza = (/** @type {string} */ momento, /** @type {any} */ dia) => CORRIENTE.has(momento) && !dia.animal && !dia.circo && !dia.visita && !dia.navidad && !dia.meta && !dia.tiempo?.lluvia;
/**
 * El día en que se llega a la montaña siguiente hay desfile: los once, en fila, dando vueltas a los caballitos. Cada quien tiene su puesto en la fila y todos van al mismo paso, así que nadie alcanza a nadie: se entra
 * por el cruce que queda más cerca, justo cuando pasa el puesto propio, y se sale igual.
 */
const RONDA = (() => {
  const nudos = ['b', 'c', 'j', 'i', 'f', 'k'];
  let P = nudos.map((k) => [...CRUCES[k], k]);
  for (let v = 0; v < 3; v++) P = P.flatMap((p, i) => { const q = P[(i + 1) % P.length], m = v ? 0.25 : 0.18; return [[p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m], [p[0] + (q[0] - p[0]) * (1 - m), p[1] + (q[1] - p[1]) * (1 - m)]]; });
  const L = [0];
  for (let i = 0; i < P.length; i++) { const q = P[(i + 1) % P.length]; L.push(L[i] + hypot(q[0] - P[i][0], q[1] - P[i][1])); }
  const largo = L[P.length], punto = (d) => { const e = ((d % largo) + largo) % largo; let i = 1; while (L[i] < e) i++; const a = P[i - 1], b = P[i % P.length], k = (e - L[i - 1]) / (L[i] - L[i - 1]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  /** Por dónde pasa la fila junto a cada cruce. */
  const pasa = Object.fromEntries(nudos.map((k) => { let m = 1e9, en = 0; for (let d = 0; d < largo; d += 0.1) { const [x, z] = punto(d), l = hypot(x - CRUCES[k][0], z - CRUCES[k][1]); if (l < m) [m, en] = [l, d]; } return [k, en]; }));
  return { largo, punto, pasa, vel: 1.25, arranca: 1.4 };
})();
/** Alguien en la fila de `t0` a `t1`: arranca y se para despacio. Devuelve cuánto lleva recorrido. */
const enFila = (q, t) => { const { vel: v, arranca: a } = RONDA, u = t - q.t0, r = q.t1 - t; return u < a ? (v * u * u) / (2 * a) : r < a ? v * (q.t1 - q.t0 - a) - (v * r * r) / (2 * a) : v * (u - a / 2); };

/** Un número fijo entre 0 y 1 para esas señas. */
const azar = (...l) => { let h = 2166136261; for (const c of l.join(' ')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const GIRA = 0.7;
const VEL = (q) => (q === 'gemelo' || q === 'gemela' ? 2.3 : q === 'relojero' ? 1.35 : 1.7);
const pasos = new Map();
/** El paseo de un sitio a otro, por los cruces. */
function camino(de, a, vel) {
  const clave = `${de.x},${de.z},${a.x},${a.z},${vel}`;
  if (!pasos.has(clave)) {
    const l = de.cruce === a.cruce && !de.por && !a.por ? [] : porCruces(de.cruce, a.cruce).map((k) => CRUCES[k]), P = [[de.x, de.z], ...[...(de.por ?? [])].reverse(), ...l, ...(a.por ?? []), [a.x, a.z]];
    // Un cruce que obliga a volver sobre los pasos sobra: se corta por derecho.
    for (let i = 1; i < P.length - 1; i++) { const u = [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]], v = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], lu = hypot(...u), lv = hypot(...v); if (lu < 0.6 || (u[0] * v[0] + u[1] * v[1]) / (lu * lv || 1) < -0.8) P.splice(i--, 1); }
    pasos.set(clave, paseo(P, vel));
  }
  return pasos.get(clave);
}
const quieto = (t0, t1, s, modo) => ({ t0, t1, s, modo });
/** A pie de un sitio a otro: se voltea, camina y se vuelve a voltear. */
const anda = (t0, de, a, vel) => { const P = camino(de, a, vel); return { t0, t1: t0 + GIRA * 2 + P.dura, de, s: a, P }; };
/** Dónde está en ese segundo: [x, z, hacia dónde mira, paso, cuánto lleva andado, segundos que lleva quieto]. */
export function donde(q, t) {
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
export const lugar = (l, t) => { let i = l.findIndex((q) => t < q.t1); if (i < 0) i = l.length - 1; return l[i]; };

/**
 * La agenda de una hora: para cada quien, sus ratos y sus caminatas, uno detrás de otro. Quien va después espera a que el camino esté libre.
 * La arma de uno en uno, para poder repartirla entre varios cuadros.
 * @param {number} h @param {string[]} estan @param {{ dia: string, asoma?: string, fiesta?: boolean }} op
 */
function* reparte(h, estan, { dia, asoma = '', fiesta = false }) {
  const R = {}, ini = h * HORA, fin = ini + HORA;
  /** Dónde se pasa cada hora: en su trabajo por la mañana, y por la tarde donde más se ve; a mediodía ya van bajando los de atrás. */
  const base = (q, x) => { const v = VIDA[q]; return x < 6 || x >= 21 ? v.casa : x < 10 ? v.suyo : v.tarde; };
  const desfile = fiesta && [10, 11, 16, 17, 18].includes(h);
  for (const [n, q] of estan.entries()) {
    const l = [], v = VIDA[q], aqui = base(q, h), antes = base(q, h - 1), alli = aqui === v.casa ? null : h < 10 ? v.rato : v.vuelta;
    let t = ini;
    const otros = Object.entries(R);
    /** Si ese rato se cruza con el de alguien que ya tiene su agenda. Dos que van en la fila no se alcanzan: de ellos se miran solo las entradas y las salidas. */
    const topa = (w) => {
      for (const [k, o] of otros) for (const g of o) {
        if (g.t1 <= w.t0 || g.t0 >= w.t1 || (g.s === VIDA[k].casa && !g.P) || (w.fila && !g.P)) continue;
        for (let s = max(w.t0, g.t0); s < min(w.t1, g.t1); s += 0.4) { const [x, z] = donde(w, s), [a1, b1] = donde(g, s); if (hypot(a1 - x, b1 - z) < 1.75) return true; }
      }
      return false;
    };
    /** Desde cuándo se puede ir sin toparse con nadie. */
    const libre = (t0, de, a, vel) => { for (let k = 0; k < 26; k++) { const w = anda(t0 + k * 2.4, de, a, vel); if (!topa(w)) return w; } return null; };
    const va = (de, a, desde) => { const w = libre(desde, de, a, VEL(q)); if (!w) return false; if (w.t0 > t) l.push(quieto(t, w.t0, de)); l.push(w); t = w.t1; return true; };
    if (aqui !== antes && !va(antes, aqui, t + 3 + n * 4)) { l.push(anda(t, antes, aqui, VEL(q))); t = l.at(-1).t1; }
    if (desfile) {
      // Entra por el cruce de la fila que le quede más cerca, cuando pasa su puesto; se va cuando vuelve a pasar por ahí.
      const cruce = Object.keys(RONDA.pasa).reduce((m, k) => { const d = camino(aqui, { ...aqui, x: CRUCES[k][0] + 0.01, z: CRUCES[k][1], cruce: k, por: null }, 1.7).largo; return d < m[1] ? [k, d] : m; }, ['', 1e9])[0], de0 = RONDA.pasa[cruce], [x, z] = RONDA.punto(de0), [bx, bz] = RONDA.punto(de0 + 0.6);
      const ahi = { x, z, ry: atan2(bx - x, bz - z), cruce, por: null }, vuelta = RONDA.largo / RONDA.vel, dura = GIRA * 2 + camino(aqui, ahi, VEL(q)).dura;
      let toca = (de0 + (n * RONDA.largo) / 11) / RONDA.vel, hecho = null;
      while (toca < t + dura + 2) toca += vuelta;
      // La primera vuelta en la que entrar y salir se puede hacer sin estorbarle a nadie.
      for (let k = 0; k < 10 && !hecho; k++) {
        const w = anda(toca - dura + k * vuelta, aqui, ahi, VEL(q));
        if (topa(w)) continue;
        const caben = floor((fin - 240 - w.t1) / vuelta);
        for (let m = caben; m > caben - 9 && !hecho; m--) {
          const r = { t0: w.t1, t1: w.t1 + m * vuelta + RONDA.arranca, fila: true, de0, s: ahi }, z = anda(r.t1, ahi, aqui, VEL(q));
          if (!topa(z) && !topa(r)) hecho = [w, r, z];
        }
      }
      if (hecho) { l.push(quieto(t, hecho[0].t0, aqui), ...hecho); t = hecho[2].t1; }
    }
    const asomado = asoma === q && aqui !== v.casa && !desfile;
    if (asomado && va(aqui, EN_PLAZA, max(t + 5, ini + 150))) { const hasta = ini + (dia === 'llega' ? 2700 : 1500); l.push({ ...quieto(t, hasta, EN_PLAZA), plaza: true }); t = hasta; if (!va(EN_PLAZA, aqui, t)) { const w = anda(t, EN_PLAZA, aqui, VEL(q)); l.push(w); t = w.t1; } }
    if (alli) {
      const ida = camino(aqui, alli, VEL(q)).dura + 4;
      for (let k = 0; ; k++) {
        const espera = 26 + 34 * azar(dia, q, h, k), alla = 18 + 20 * azar(dia, q, h, k, 'x');
        if (t + espera + alla + ida * 2 + 130 > fin || !va(aqui, alli, t + espera)) break;
        if (!va(alli, aqui, t + alla)) { const w = anda(t + alla, alli, aqui, VEL(q)); l.push(quieto(t, w.t0, alli), w); t = w.t1; }
      }
    }
    l.push(quieto(t, fin + 1, aqui));
    R[q] = l;
    yield R;
  }
  return R;
}
const entera = (g) => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };
export const agenda = (h, estan, op) => entera(reparte(h, estan, op));

/** @param {{ alCambiar?: (o: T.Object3D) => void }} [op] */
export function vecindad({ alCambiar } = {}) {
  const G = new T.Group(), todos = [], S = sombras(11), M = new T.Matrix4(), NADA = new T.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < 11; i++) S.setMatrixAt(i, NADA);
  let estan = [], nuevo = '', plan = null, clave = '', antes = -99, fiesta = false, sigue = null;
  const nace = (quien) => {
    const e = PORTE[quien], s = oso(quien, { alto: 3.55, fase: todos.length * 1.61 + 0.7 });
    s.obj.scale.set(0.0355 * e[0], 0.0355 * e[1], 0.0355 * e[2]);
    Object.assign(s, { alto: 3.55 * e[1], nombre: NOMBRE[quien], toque: -9, mirado: -9, viene: null, ancho: e[0], pose: REPOSO[quien].map((p) => (p ? { ...p, en: [...p.en] } : null)), suelto0: s.suelto.position.clone() });
    s.obj.visible = false;
    G.add(s.obj);
    todos.push(s);
    return s;
  };
  /** Lo que hace cuando está quieto. `u`, los segundos que lleva ahí; `c`, con quién conversa. */
  function rato(s, t, u, junto) {
    const q = s.quien, f = todos.indexOf(s), h = {}, cada = 15 + (f % 4) * 2.2, w = (((t + f * 4.7) % cada) + cada) % cada, k = paso(0, 0.6, w) * (1 - paso(2.8, 3.5, w)), entra = paso(0.2, 1.4, u);
    if (junto) { h.gira = 0.62 * junto.lado * entra; h.baja = 0.5 * max(0, sin(t * 1.5 + f)) * entra; h.mece = 0.35 * sin(t * 0.9 + f) * entra; }
    if (q === 'mama') { h.mece = 0.8 * sin(t * 1.15) * entra; h.baja = 0.75 * paso(0, 1, sin(t * 0.33) * 2) * entra; return h; }
    if (CON_DOS.has(q)) { h.alza = k * entra; h.ladea = 0.1 * k * entra; return h; }
    if (q === 'gemela') { const b = (((t + 3) % 11) + 11) % 11; h.brinca = b < 1.3 ? (b % 0.65) / 0.65 : 0; }
    if (q === 'relojero' && floor((t + f * 4.7) / cada) % 2) { h.alza = k * entra; h.gira = 0.42 * k * entra; h.baja = 0.25 * k * entra; return h; } // mira la hora
    if (q === 'locutor' && floor((t + f * 4.7) / cada) % 2) { h.mece = 0.7 * sin(t * 2.1) * entra; return h; } // va al aire
    h.saluda = k * entra;
    h.brazo = -1;
    return h;
  }
  /** La primera salida, de aquí a unos segundos, que no pasa por encima de nadie: ni de quien también va de camino ni de quien está en su sitio. */
  function sale(o, t, s, de, a, llueve) {
    const otros = todos.filter((b) => b !== o && b.ahi && estan.includes(b.quien)), vel = VEL(o.quien) * 1.12;
    for (let k = 0; k < 14; k++) {
      const w = anda(t + k * 1.6, de, a, vel);
      let bien = true;
      for (let u = w.t0; u < w.t1 && bien; u += 0.5) {
        const [x, z] = donde(w, u);
        for (const b of otros) {
          const casa = VIDA[b.quien].casa, [p, q] = b.viene ? donde(b.viene, min(u, b.viene.t1)) : llueve ? b.ahi : donde(lugar(plan[b.quien], s + u - t), s + u - t);
          if (hypot(p - casa.x, q - casa.z) > 0.2 && hypot(p - x, q - z) < 1.75 && hypot(b.ahi[0] - o.ahi[0], b.ahi[1] - o.ahi[1]) > 0.3) { bien = false; break; }
        }
      }
      if (bien) return w;
    }
    return anda(t + 22.4, de, a, vel);
  }
  return {
    grupo: G, todos,
    /** Quiénes viven aquí ese día (pueblo-crece.js). Devuelve si hay alguien nuevo que vestir. */
    pon(p) {
      const n = p?.n ?? 0, l = PASOS.slice(0, n).flatMap((x) => x.quien ?? []), llega = PASOS.find((x) => x.id === p?.nuevo);
      nuevo = llega?.quien?.[0] ?? '';
      fiesta = p?.nuevo === 'todos';
      if (l.join() === estan.join()) return false;
      estan = l;
      plan = null;
      clave = '';
      let mas = false;
      for (const q of l) if (!todos.some((s) => s.quien === q)) { nace(q); mas = true; }
      if (mas && !S.parent) G.add(S);
      alCambiar?.(G);
      return mas;
    },
    /** A quién le toca asomarse a la plaza: toda la semana al que acaba de llegar y, en un día corriente, a uno distinto cada día, un rato en cuatro de las horas. */
    asoma: (fecha, h) => (nuevo ? (h >= 8 && h < 20 ? nuevo : '') : estan.length && [9, 11, 14, 16].includes(h) ? estan[floor(azar(fecha, 'asoma') * estan.length)] : ''),
    /** @param {number} t el reloj de la escena @param {{ s: number, fecha: string, cabe: boolean, llueve: boolean, deUna: boolean, mira: number[], quieto: boolean, ojo?: T.Vector3 }} op `s`, los segundos del día; `cabe`, si en la plaza hay sitio */
    mueve(t, { s, fecha, cabe, llueve, deUna, mira, quieto: calma, ojo }) {
      if (!estan.length) { if (G.visible) G.visible = false; return; }
      G.visible = true;
      const pide = (/** @type {number} */ h) => { const asoma = cabe && !llueve ? this.asoma(fecha, h) : ''; return [`${h} ${asoma} ${estan.length} ${fiesta} ${fecha}`, () => reparte(h, estan, { dia: nuevo ? 'llega' : fecha, asoma, fiesta })]; };
      const [c, arma] = pide(floor(s / HORA) % 24);
      if (c !== clave) { clave = c; plan = entera(sigue?.c === c ? sigue.g : arma()); if (sigue?.c === c && sigue.hecha) plan = sigue.hecha; sigue = null; } else if (s % HORA > 3540) {
        // La hora que sigue se va armando en el último minuto, una persona por cuadro: así el cambio de hora no se nota.
        const [c2, otra] = pide((floor(s / HORA) + 1) % 24);
        if (sigue?.c !== c2) sigue = { c: c2, g: otra(), hecha: null };
        else if (!sigue.hecha) { const r = sigue.g.next(); if (r.done) sigue.hecha = r.value; }
      }
      const dt = t - antes, salta = deUna || dt < 0 || dt > 1;
      antes = t;
      const listos = [];
      let turno = false;
      for (const o of todos) {
        const vive = estan.includes(o.quien);
        if (!vive) { o.obj.visible = false; o.viene = null; o.ahi = null; continue; }
        const q = lugar(plan[o.quien], s), casa = VIDA[o.quien].casa, meta = llueve ? { s: casa, t0: s - 9, t1: 1e9 } : q;
        let d = donde(meta, s);
        const cerca = (a, b) => hypot(a[0] - b[0], a[1] - b[1]) < 0.5;
        if (salta || !o.ahi) o.viene = null;
        else if (!o.viene && !cerca(o.ahi, d)) {
          // Ya no le toca estar ahí: va a pie desde donde está. Si adonde va se está moviendo, lo alcanza donde se pare.
          const cruce = Object.entries(CRUCES).reduce((m, [k, [x, z]]) => { const l = hypot(x - o.ahi[0], z - o.ahi[1]); return l < m[1] ? [k, l] : m; }, ['a', 1e9])[0];
          // Se decide una persona por cuadro, y cada quien espera a que el camino le quede libre.
          if (!turno) { turno = true; o.viene = sale(o, t, s, { x: o.ahi[0], z: o.ahi[1], ry: o.ahi[2], cruce }, meta.s, llueve); o.viene.a = meta.s; }
        }
        if (o.viene) {
          if (o.viene.a !== meta.s && t >= o.viene.t1) o.viene = null; // cambió de idea por el camino: al llegar, vuelve a salir
          else if (t >= o.viene.t1 && cerca(donde(o.viene, t), d)) o.viene = null;
          if (o.viene) d = donde(o.viene, min(t, o.viene.t1));
          else if (!cerca(o.ahi, d)) d = [o.ahi[0], o.ahi[1], o.ahi[2], 0, 0, 0];
        }
        o.ahi = d;
        // Quien está detrás de su casa ya entró.
        o.obj.visible = hypot(d[0] - casa.x, d[1] - casa.z) > 0.12;
        if (o.obj.visible) listos.push([o, d]);
      }
      let n = 0;
      for (const [o, d] of listos) {
        const [x, z, ry, andar, dist, u] = d, p = o.obj.position, H = {};
        p.set(x, suelo(x, z) + (z < 97 ? 0.07 : 0.02), z);
        o.obj.rotation.y = ry;
        if (andar > 0.001) Object.assign(H, { anda: andar, zanco: dist / (2.05 * o.alto / 3.55), alza: 0 });
        else {
          // Con alguien al lado, conversa: se miran y asienten.
          let junto = null;
          for (const [b, e] of listos) if (b !== o && e[3] < 0.001 && hypot(e[0] - x, e[1] - z) < 3.1) { const a = gira(0, atan2(e[0] - x, e[1] - z) - ry, 1); if (abs(a) < 2.1) junto = { lado: a < 0 ? -1 : 1 }; }
          Object.assign(H, rato(o, t, u, junto));
        }
        const w = t - o.toque, v = t - o.mirado;
        if (w >= 0 && w < 2.6 && !calma && !(andar > 0.3)) { const k = paso(0, 0.3, w) * (1 - paso(2.1, 2.6, w)); if (CON_DOS.has(o.quien)) H.alza = max(H.alza ?? 0, k); else { H.saluda = max(H.saluda ?? 0, k); H.brazo = -1; } }
        if (ojo && v >= 0 && v < 4 && !calma) { const k = paso(0, 0.55, v) * (1 - paso(3.3, 4, v)), a = gira(0, atan2(ojo.x - x, ojo.z - z) - ry, 1); H.gira = (H.gira ?? 0) * (1 - k) + max(-1.05, min(1.05, a)) * k; H.cielo = 0.3 * k; }
        // Lo que lleva entre las patitas sube con ellas: las dos cosas se mueven lo mismo.
        const sube = o.alzaba = (o.alzaba ?? 0) + ((H.alza ?? 0) - (o.alzaba ?? 0)) * (salta ? 1 : min(1, dt * 7)), dos = CON_DOS.has(o.quien), base = REPOSO[o.quien], y = dos ? 4.6 * sube : 6 * sube, f = dos ? 5 * sube : 3 * sube;
        o.pose.forEach((g, i) => { if (g) { g.en[1] = base[i].en[1] + y; g.en[2] = base[i].en[2] + f; } });
        if (dos) o.suelto.position.set(o.suelto0.x, o.suelto0.y + y, o.suelto0.z + f);
        o.anima(t, { ...H, manos: o.pose, mira });
        const r = o.alto * 0.78 * o.ancho;
        S.setMatrixAt(n++, M.makeScale(r, 1, r * 0.92).setPosition(x, p.y + 0.03, z + 0.14));
      }
      while (n < 11) S.setMatrixAt(n++, NADA);
      S.instanceMatrix.needsUpdate = true;
    },
    /** La cabeza de alguien, para tocarla o rotularla. */
    cabeza: (s, k = 0.72) => new T.Vector3().copy(s.obj.position).setY(s.obj.position.y + s.alto * k),
    /** Para las pruebas: dónde está cada quien. */
    get sitios() { return Object.fromEntries(todos.filter((o) => o.obj.visible).map((o) => [o.quien, o.ahi])); },
  };
}
