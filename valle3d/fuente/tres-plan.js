// (673) El día de los tres hermanos: de qué hora a qué hora hace cada quien cada cosa y cómo va de una a otra. Aquí no se dibuja nada. Todo es una cuenta del reloj: para un segundo del día da dónde está cada
// uno, de qué talla y qué hace, así que todos los aparatos ven lo mismo. Salen a tiempo para llegar, en fila y dejando aire entre uno y otro.
import { gira, paseo } from './camina.js';
import { ATAJO, caminoDe, dentroDe, DIA, enPuerta, NIDO, pisoAbajo, RATOS, RODEOS, TALLA } from './tres-lugares.js';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, hypot, max, min, sin } = Math;
export const TRES = ['camisita', 'chiquitin', 'guia'];
/** A qué paso van: de grandes y de la talla de los vecinos. */
const VEL = { arriba: 2.4, abajo: 1.3 };
/** Lo que tarda en voltearse antes y después de andar; en sacudirse la nieve; en abrirse la trampilla, y cuánto pasa entre que deja de verse el último de una talla y aparece el primero de la otra. */
const GIRA = 0.7, SACUDE = 1.5, ABRE = 0.7, HUECO = 0.8;
/** El brinco al hoyo: es una sola parábola. `sube`, cuánto se alza; `w`, por dónde va: 0, los pies en la nieve; 1, otra vez a la altura del borde, ya en medio del hueco; `fin`, donde ya no se ve. */
const BRINCO = { sube: 1.15, dura: 0.66, coge: 0.42 };
const finDe = (talla) => 0.5 + 0.5 * Math.sqrt(1 + (talla * 0.98 + 0.5) / BRINCO.sube);
/** Cuánto aire va entre dos que caminan, de centro a centro, según lo que miden. */
export const aire = (a, b, talla) => (talla === 'arriba' ? 0.35 : 0.45) * (TALLA[talla][a] + TALLA[talla][b]);

const quieto = (q, t0, t1, talla, s, mas = {}) => ({ clase: 'quieto', t0, t1, talla, s, ...mas });
/** A pie de un sitio a otro, [x, z, hacia dónde mira]: se voltea, camina y se vuelve a voltear. `piso`: a qué altura se pisa. */
function anda(t0, talla, de, via, a, { vel = VEL[talla], piso, sin1 = false, sin2 = false } = {}) {
  const P = paseo([[de[0], de[1]], ...via, [a[0], a[1]]].map(([x, z]) => [x, z]), vel);
  return { clase: 'anda', t0, t1: t0 + (sin1 ? 0 : GIRA) + P.dura + (sin2 ? 0 : GIRA), talla, de, a, P, antes: sin1 ? 0 : GIRA, luego: sin2 ? 0 : GIRA, piso };
}
/** Se tira al hoyo (o, con `vuelve`, sale de él de un brinco). */
const tira = (q, t0, vuelve = false) => ({ clase: 'brinca', t0, t1: t0 + BRINCO.coge + BRINCO.dura * finDe(TALLA.arriba[q]) + (vuelve ? 0.3 : 0), talla: 'arriba', quien: q, vuelve });

/** Dónde deja un tramo a su dueño en el segundo `t`: { x, y, z, ry, anda, dist, prepara, vuela }, o nada si no se ve. */
function enTramo(g, t) {
  if (g.clase === 'quieto') return { x: g.s[0], y: (g.talla === 'arriba' ? NIDO : pisoAbajo(g.s[0], g.s[1])), z: g.s[1], ry: g.s[2], anda: 0, dist: 0 };
  if (g.clase === 'brinca') {
    const { frente: [fx, fz, fr], trampa: [tx, tz] } = ATAJO, fin = finDe(TALLA.arriba[g.quien]), u = t - g.t0, w = g.vuelve ? fin - u / BRINCO.dura : (u - BRINCO.coge) / BRINCO.dura;
    if (w > fin) return null;
    const v = tope(w), k = 1 - (1 - v) ** 1.7; // en el aire ya va frenando: cae en medio del hueco
    return { x: mezcla(fx, tx, k), y: NIDO + (w <= 0 ? 0 : 4 * BRINCO.sube * w * (1 - w)), z: mezcla(fz, tz, k), ry: fr, anda: 0, dist: 0, prepara: w <= 0 ? (g.vuelve ? sin(PI * tope((w + 0.45) / 0.45)) : sin((PI / 2) * tope(u / BRINCO.coge)) ** 2 * (1 - tope((w + 0.12) / 0.12) * 0.6)) : 0, vuela: tope(w / 0.35), hunde: paso(1, 1.5, w) };
  }
  const u = t - g.t0 - g.antes, D = g.P.dura, [x, z, r, d, v] = g.P.en(u), sale = g.antes ? paso(-g.antes, 0.15, u) : 1, llega = g.luego ? paso(D - 0.15, D + g.luego, u) : 0, r0 = g.P.en(0.3)[2], r1 = g.P.en(D - 0.3)[2];
  const ry = llega > 0 ? gira(r1, g.a[2], llega) : sale < 1 ? gira(g.de[2], r0, sale) : r, cuanto = u < 0 ? abs(gira(0, r0 - g.de[2], 1)) : u > D ? abs(gira(0, g.a[2] - r1, 1)) : 0, k = u < 0 ? sale : llega;
  // Se voltea dando pasitos, no como en una peana.
  return { x, y: alturaDe(g, d, x, z, v), z, ry, anda: max(v, cuanto > 0.3 ? 0.42 * 4 * k * (1 - k) : 0), dist: d + cuanto * k * 0.55, d };
}
/** A qué altura va quien camina: un filo se sube como una rampa corta, y en la cuesta no hay quiebres. `v`, a qué paso va: al pararse, el suelo exacto. */
const CERCA = Array.from({ length: 9 }, (_, i) => { const d = (i - 4) * 0.13; return [d, Math.cos((d / 0.65) * (PI / 2)) ** 2 / 5]; });
function alturaDe(g, d, x, z, v) {
  if (g.piso) return g.piso(x, z, d);
  const y = pisoAbajo(x, z);
  return v < 0.01 ? y : mezcla(y, CERCA.reduce((s, [k, w]) => s + pisoAbajo(...g.P.punto(d + k)) * w, 0), v);
}
const lugar = (l, t) => { let i = l.findIndex((g) => t < g.t1); if (i < 0) i = l.length - 1; return l[i]; };
/** Cada cuánto se mira si dos se topan. */
const CADA = 0.2;
/** Solo el sitio de quien lleva esos tramos, para ver si se topa con otro: [x, z], o nada si ya cayó al hoyo, no ha salido de la bodega o ya entró. */
function sitio(l, t) {
  const g = lugar(l, t);
  if (g.clase === 'quieto') return g.s;
  if (g.clase === 'brinca') { const p = enTramo(g, max(t, g.t0)); return !p || p.hunde > 0.2 ? null : [p.x, p.z]; }
  const p = g.P.donde(t - g.t0 - g.antes);
  return g.talla === 'abajo' && dentroDe(...p) ? null : p;
}
const lejos = (a, b) => (a && b ? hypot(a[0] - b[0], a[1] - b[1]) : 99);
/** Sus sitios, uno cada `CADA` segundos. */
const huellas = (l) => { const n = Math.ceil(l.at(-1).t1 / CADA), H = []; for (let i = 0; i <= n; i++) H.push(sitio(l, i * CADA)); return H; };

/**
 * Pone en fila a los que hacen un trayecto: `hace(q)` da sus tramos, empezando en cero. Al que va detrás se le hace esperar lo justo para no pisarle los talones a nadie. Devuelve cuánto espera cada uno y lo que tardan todos.
 */
function enFila(orden, talla, hace) {
  const listos = [], espera = {};
  let fin = 0;
  for (const q of orden) {
    const l = hace(q), H = huellas(l), L = l.at(-1).t1;
    let mejor = null;
    for (let d = 0; d < 200 && !(mejor?.falta <= 0.02); d++) {
      let falta = 0;
      for (const o of listos) {
        const tope1 = mejor ? mejor.falta : 99, de = lejos(H[0], o.H[0]) - 0.02, a1 = lejos(H.at(-1), o.H.at(-1)) - 0.02;
        for (let i = 0, n = max(H.length + d, o.H.length + o.d); i < n && falta < tope1; i++) {
          const j = max(0, min(H.length - 1, i - d)), k = max(0, min(o.H.length - 1, i - o.d)), a = H[j], b = o.H[k];
          // Quien todavía no sale, o ya llegó, está tan cerca del otro como diga su sitio: ahí no se le pide más.
          if (a && b) falta = max(falta, min(aire(q, o.q, talla), !j || !k ? de : 99, j === H.length - 1 || k === o.H.length - 1 ? a1 : 99) - lejos(a, b));
        }
      }
      if (!mejor || falta < mejor.falta - 0.01) mejor = { d, falta };
    }
    listos.push({ q, l, H, d: mejor.d });
    espera[q] = mejor.d * CADA;
    fin = max(fin, espera[q] + L);
  }
  return { espera, fin, l: Object.fromEntries(listos.map((o) => [o.q, o.l])) };
}
const corre = (l, d) => l.map((g) => ({ ...g, t0: g.t0 + d, t1: g.t1 + d }));

const viajes = new Map();
/**
 * De un rato a otro, en segundos contados desde que sale el primero: { tramos: { quién: [...] }, dura, puerta: [se abre, se cierra], arriba: [desde cuándo no hay nadie arriba, o hasta cuándo] }.
 * Con las dos tallas de por medio van por el atajo; si no, andando.
 */
export function viaje(de, a) {
  const clave = `${de} ${a}`;
  if (viajes.has(clave)) return viajes.get(clave);
  const A = RATOS[de], B = RATOS[a], v = { tramos: {}, dura: 0, puerta: null };
  /** Junta una etapa detrás de otra: entre una y otra cada quien se queda donde está. */
  const etapa = (f, t0, talla) => { for (const q of TRES) { const l = v.tramos[q] ??= [], t = l.at(-1)?.t1 ?? 0, nuevos = corre(f.l[q], t0 + f.espera[q]), g = nuevos[0]; if (g.t0 > t && !g.asoma) l.push(quieto(q, t, g.t0, talla, g.de ?? ATAJO.frente, l.at(-1)?.a === ATAJO.salen[q] ? { sacude: t } : {})); else if (g.t0 > t) l.push({ clase: 'fuera', t0: t, t1: g.t0 }); l.push(...nuevos); } v.dura = t0 + f.fin; };
  const { frente, dentro, puerta, salen, bajan, suben, saltan } = ATAJO;
  /** De dónde sale cada quien: de su sitio o, si ahí no caben para pasar uno delante de otro, de donde se juntan primero. */
  let desde = A.estan;
  if (A.junta) { etapa(enFila(A.junta.fila, A.talla, (q) => [anda(0, A.talla, A.estan[q], A.junta.por?.[q] ?? [], A.junta.estan[q])]), 0, A.talla); desde = A.junta.estan; }
  if (A.talla === B.talla) etapa(enFila(B.fila, A.talla, (q) => [anda(0, A.talla, desde[q], A.talla === 'arriba' ? [] : caminoDe(de, a), B.estan[q], { piso: A.talla === 'arriba' ? () => NIDO : undefined })]), v.dura, A.talla);
  else if (A.talla === 'arriba') {
    // Al hoyo, uno por uno; abajo salen de la bodega, se sacuden la nieve y siguen a pie.
    const f1 = enFila(bajan, 'arriba', (q) => { const w = anda(0, 'arriba', A.estan[q], RODEOS[de]?.[q] ?? [], frente, { piso: () => NIDO }); return [w, tira(q, w.t1)]; });
    etapa(f1, 0, 'arriba');
    const brincan = TRES.map((q) => v.tramos[q].at(-1));
    v.puerta = [max(0, min(...brincan.map((g) => g.t0)) - ABRE - 0.2), max(...brincan.map((g) => g.t1))];
    const f2 = enFila(bajan, 'abajo', (q) => [{ ...anda(0, 'abajo', [...dentro, 0], puerta, salen[q], { sin1: true, vel: 1.5 }), asoma: true }]);
    etapa(f2, v.dura + HUECO, 'abajo');
    const f3 = enFila(B.fila, 'abajo', (q) => [anda(0, 'abajo', salen[q], caminoDe('bodega', a), B.estan[q])]);
    etapa(f3, v.dura + SACUDE, 'abajo');
  } else {
    // De regreso: entran a la bodega, y arriba salen del hoyo de un brinco.
    const f1 = enFila(suben, 'abajo', (q) => [anda(0, 'abajo', desde[q], [...caminoDe(de, 'bodega'), ...[...puerta].reverse()], [...dentro, 0], { sin2: true })]);
    etapa(f1, v.dura, 'abajo');
    const t1 = v.dura + HUECO + ABRE, f2 = enFila(saltan, 'arriba', (q) => { const b = tira(q, 0, true); return [{ ...b, asoma: true }, anda(b.t1, 'arriba', frente, [...(RODEOS[a]?.[q] ?? [])].reverse(), B.estan[q], { piso: () => NIDO })]; });
    etapa(f2, t1, 'arriba');
    const brincan = TRES.map((q) => v.tramos[q].find((g) => g.clase === 'brinca'));
    v.puerta = [t1 - ABRE, max(...brincan.map((g) => g.t1)) + 0.2];
  }
  // La puerta de la bodega se abre un poco antes de que llegue el primero y se cierra detrás del último.
  if (v.puerta) {
    let a = Infinity, b = -Infinity;
    for (const q of TRES) for (let t = 0; t < v.dura; t += CADA) { const g = lugar(v.tramos[q], t); if (g.talla !== 'abajo' || g.clase !== 'anda') continue; if (enPuerta(...g.P.donde(t - g.t0 - g.antes))) { a = min(a, t); b = max(b, t + CADA); } }
    v.porton = [a - ABRE - 0.3, b];
  }
  viajes.set(clave, v);
  return v;
}

const H = 3600, planes = new Map();
/**
 * El plan de un día: por cada uno, sus tramos de las cero a las veinticuatro; cuándo se abre la trampilla, y desde cuándo y hasta cuándo no hay nadie arriba. `ratos`: los que caben ese día, como `DIA`.
 */
export function planDelDia(ratos = DIA) {
  const clave = JSON.stringify(ratos);
  if (planes.has(clave)) return planes.get(clave);
  const l = [['arriba', 0, null], ...ratos.map(([r, a, b]) => [r, a * H, b * H]), ['arriba', null, 24 * H]], tramos = Object.fromEntries(TRES.map((q) => [q, []])), puertas = [], portones = [], solos = [], viajes = [];
  let desde = Object.fromEntries(TRES.map((q) => [q, 0]));
  for (let i = 0; i < l.length; i++) {
    const [r, a] = l[i], R = RATOS[r], sig = l[i + 1];
    let sale = 24 * H, v = null;
    if (sig) { v = viaje(r, sig[0]); sale = sig[1] === null ? l[i][2] : max(l[i][2] ?? 0, sig[1] - v.dura); }
    const empieza = a ?? max(...Object.values(desde));
    for (const q of TRES) {
      const g = quieto(q, desde[q], sale + (v?.tramos[q][0].clase === 'quieto' ? v.tramos[q][0].t1 : 0), R.talla, R.estan[q], { rato: r, c0: empieza, dura: sale - empieza });
      tramos[q].push(g);
      if (v) { const s = v.tramos[q][0].clase === 'quieto' ? v.tramos[q].slice(1) : v.tramos[q]; tramos[q].push(...corre(s, sale)); desde[q] = tramos[q].at(-1).t1; }
    }
    if (v) viajes.push([sale, sale + v.dura, sig[0]]);
    if (v?.porton) portones.push([sale + v.porton[0], sale + v.porton[1]]);
    if (v?.puerta) { puertas.push([sale + v.puerta[0], sale + v.puerta[1]]); if (R.talla === 'arriba') solos.push([sale + v.puerta[1], 24 * H]); else solos.at(-1)[1] = sale + v.puerta[0]; }
  }
  const p = { tramos, puertas, portones, solos, viajes };
  planes.set(clave, p);
  return p;
}
/** Dónde está `q` en el segundo `s` del día, y qué sigue: { g, d: { x, y, z, ry, … }, u: lo que lleva ahí, queda: lo que falta para irse, sig: el tramo que sigue }. */
export function donde(p, q, s) {
  const l = p.tramos[q], i = max(0, l.findIndex((g) => s < g.t1)), g = l[i];
  return { g, d: g.clase === 'fuera' ? null : enTramo(g, s), u: s - g.t0, queda: g.t1 - s, sig: l[i + 1] };
}
/** Hacia dónde va a tener que voltear para seguir. */
export const porVoltear = (g, sig) => (sig?.P ? gira(0, sig.P.en(0.3)[2] - g.s[2], 1) : 0);
/** Cuánto está abierta la trampilla, de 0 a 1. */
const entre2 = (l, s) => l.reduce((k, [a, b]) => max(k, paso(a, a + ABRE, s) * (1 - paso(b, b + ABRE, s))), 0);
export const abierta = (p, s) => entre2(p.puertas, s);
/** Cuánto está abierta la puerta de la bodega. */
export const entornada = (p, s) => entre2(p.portones, s);
/** Cuánto hace que la cumbre está sola, de 0 a 1: con eso salen y se guardan las tazas y el oso de nieve. */
export const sola = (p, s) => p.solos.reduce((k, [a, b]) => max(k, tope((s - a - 0.4) / 1.6) * (b >= 24 * H ? 1 : tope((b - s) / 1.4))), 0);
