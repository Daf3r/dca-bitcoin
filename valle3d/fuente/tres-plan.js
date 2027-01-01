// (673) El día de los tres hermanos: de qué hora a qué hora hace cada quien cada cosa y cómo va de una a otra. Aquí no se dibuja nada. Todo es una cuenta del reloj: para un segundo del día da dónde está cada
// uno, de qué talla y qué hace, así que todos los aparatos ven lo mismo. Salen a tiempo para llegar, en fila y dejando aire entre uno y otro.
import { gira, paseo } from './camina.js';
import { ATAJO, caminoDe, CARTA, conCirco, conPortal, cuestaArriba, dentroDe, DETRAS, DIA, enPuerta, enVezDe, HOMBROS, llegada, MAS_CERCA, MAS_LEJOS, NIDO, pisoAbajo, POR, porDetras, RATOS, rodea, RODEOS, rutaACamino, saludar, TALLA } from './tres-lugares.js';
import { mezcla, paso, recientes, tope } from './util.js';

const { PI, abs, hypot, max, min, sin } = Math;
export const TRES = ['camisita', 'chiquitin', 'guia'];
/** A qué paso van: de grandes y de la talla de los vecinos. */
const VEL = { arriba: 2.4, abajo: 1.3 };
/** Lo que tarda en voltearse antes y después de andar; en sacudirse la nieve; en abrirse la trampilla, y cuánto pasa entre que deja de verse el último de una talla y aparece el primero de la otra. */
const GIRA = 0.7, SACUDE = 1.5, ABRE = 0.7, HUECO = 0.8;
/** Lo que tarda el chiquitín en treparse a los hombros o en bajarse. */
const TREPA = 1.15;
/** El brinco al hoyo: es una sola parábola. `sube`, cuánto se alza; `w`, por dónde va: 0, los pies en la nieve; 1, otra vez a la altura del borde, ya en medio del hueco; `fin`, donde ya no se ve. */
const BRINCO = { sube: 1.15, dura: 0.66, coge: 0.42 };
const finDe = (talla) => 0.5 + 0.5 * Math.sqrt(1 + (talla * 0.98 + 0.5) / BRINCO.sube);
/** Cuánto aire va entre dos que caminan, de centro a centro, según lo que miden. */
export const aire = (a, b, talla) => (talla === 'arriba' ? 0.35 : 0.45) * (TALLA[talla][a] + TALLA[talla][b]);

const quieto = (q, t0, t1, talla, s, mas = {}) => ({ clase: 'quieto', t0, t1, talla, s, ...mas });
/** A pie de un sitio a otro, [x, z, hacia dónde mira]: se voltea, camina y se vuelve a voltear. `piso`: a qué altura se pisa. */
export function anda(t0, talla, de, via, a, { vel = VEL[talla], piso, sin1 = false, sin2 = false } = {}) {
  const P = paseo([[de[0], de[1]], ...via, [a[0], a[1]]].map(([x, z]) => [x, z]), vel);
  return { clase: 'anda', t0, t1: t0 + (sin1 ? 0 : GIRA) + P.dura + (sin2 ? 0 : GIRA), talla, de, a, P, antes: sin1 ? 0 : GIRA, luego: sin2 ? 0 : GIRA, piso };
}
/** Se voltea sin moverse de su sitio. */
const voltea = (t0, talla, s, r) => ({ clase: 'gira', t0, t1: t0 + 0.35 + 0.28 * abs(gira(0, r - s[2], 1)), talla, s: [s[0], s[1], r], de: s[2] });
/** Un pasito a otro sitio de su nieve, sin dejar de mirar al frente. */
const pasito = (t0, de, a) => ({ clase: 'gira', t0, t1: t0 + 0.45 + 0.55 * hypot(a[0] - de[0], a[1] - de[1]) + 0.2 * abs(gira(0, a[2] - de[2], 1)), talla: 'arriba', s: a, de: de[2], via: de });
/** De su nieve al metro `s` del camino, o al revés. `prisa`, a qué paso si ya venían subiendo delante de «Tú». La altura sale de por dónde va: su nieve, los escalones o el camino. */
function andaCamino(t0, sitio, s, fin, vuelve, prisa) {
  const R = rutaACamino(sitio, s, prisa), l = vuelve ? [...R].reverse() : R, P = paseo(l.filter((_, i) => !i || i === l.length - 1 || i % 4 === 0).map(([x, z]) => [x, z]), prisa || VEL.arriba), n = Math.ceil(P.largo / 0.12), H = [];
  for (let i = 0, j = 0; i <= n; i++) { const [x, z] = P.punto((i / n) * P.largo), d = (k) => hypot(l[k][0] - x, l[k][1] - z); for (let k = j; k < min(l.length, j + 9); k++) if (d(k) < d(j)) j = k; H.push(l[j][2]); }
  // Los escalones se suben como una cuesta corta.
  const alto = (d) => { let y = 0; for (let k = -4; k <= 4; k++) { const u = tope(d / P.largo + (k * 0.12) / P.largo) * n, i = min(n - 1, Math.floor(u)); y += mezcla(H[i], H[i + 1], u - i) / 9; } return y; }, a = vuelve ? [...sitio.slice(0, 2), fin] : [l.at(-1)[0], l.at(-1)[1], fin], de = vuelve ? [l[0][0], l[0][1], fin] : sitio;
  // Con alguien a hombros se voltea más despacio, también en la esquina de la escalera con el camino.
  const luego = 1.1, antes = prisa ? 0.25 : luego, ancho = (u) => { const [x, z, , d, v] = P.en(u), p = P.punto(d - 1.2), q = P.punto(d + 1.2); return [x, z, Math.atan2(q[0] - p[0], q[1] - p[1]), d, v]; };
  return { clase: 'anda', t0, t1: t0 + antes + luego + P.dura, talla: 'arriba', de, a, P: { ...P, en: ancho }, antes, luego, piso: (_x, _z, d) => alto(d) };
}
/** Se tira al hoyo (o, con `vuelve`, sale de él de un brinco). */
export const tira = (q, t0, vuelve = false) => ({ clase: 'brinca', t0, t1: t0 + BRINCO.coge + BRINCO.dura * finDe(TALLA.arriba[q]) + (vuelve ? 0.3 : 0), talla: 'arriba', quien: q, vuelve });

/** Dónde deja un tramo a su dueño en el segundo `t`: { x, y, z, ry, anda, dist, prepara, vuela }, o nada si no se ve. */
export function enTramo(g, t) {
  if (g.clase === 'quieto') return { x: g.s[0], y: g.y ?? (g.talla === 'arriba' ? NIDO : pisoAbajo(g.s[0], g.s[1])), z: g.s[1], ry: g.s[2], anda: 0, dist: 0 };
  if (g.clase === 'gira') {
    const w = tope((t - g.t0) / (g.t1 - g.t0)), k = paso(0, 1, w), a = abs(gira(0, g.s[2] - g.de, 1)), [x0, z0] = g.via ?? g.s, l = hypot(g.s[0] - x0, g.s[1] - z0);
    return { x: mezcla(x0, g.s[0], k), y: g.talla === 'arriba' ? NIDO : pisoAbajo(g.s[0], g.s[1]), z: mezcla(z0, g.s[1], k), ry: gira(g.de, g.s[2], k), anda: a > 0.3 || l > 0.1 ? 0.42 * 4 * w * (1 - w) : 0, dist: a * w * 0.55 + l * k };
  }
  if (g.clase === 'brinca') {
    const { frente: [fx, fz, fr], trampa: [tx, tz] } = ATAJO, fin = finDe(TALLA.arriba[g.quien]), u = t - g.t0, w = g.vuelve ? fin - u / BRINCO.dura : (u - BRINCO.coge) / BRINCO.dura;
    if (w > fin) return null;
    const v = tope(w), k = 1 - (1 - v) ** 1.7; // en el aire ya va frenando: cae en medio del hueco
    return { x: mezcla(fx, tx, k), y: NIDO + (w <= 0 ? 0 : 4 * BRINCO.sube * w * (1 - w)), z: mezcla(fz, tz, k), ry: fr, anda: 0, dist: 0, prepara: w <= 0 ? (g.vuelve ? sin(PI * tope((w + 0.45) / 0.45)) : sin((PI / 2) * tope(u / BRINCO.coge)) ** 2 * (1 - tope((w + 0.12) / 0.12) * 0.6)) : 0, vuela: tope(w / 0.35), hunde: paso(1, 1.5, w) };
  }
  const u = t - g.t0 - g.antes, D = g.P.dura, [x, z, r, d, v] = g.P.en(u), sale = g.antes ? paso(-g.antes, 0.15, u) : 1, llega = g.luego ? paso(D - 0.15, D + g.luego, u) : 0, r0 = g.P.en(0.3)[2], r1 = g.P.en(D - 0.3)[2];
  const ry = llega > 0 ? gira(r1, g.a[2], llega) : sale < 1 ? gira(g.de[2], r0, sale) : r, cuanto = u < 0 ? abs(gira(0, r0 - g.de[2], 1)) : u > D ? abs(gira(0, g.a[2] - r1, 1)) : 0, k = u < 0 ? sale / paso(-g.antes, 0.15, 0) : u > D ? 1 - (1 - llega) / (1 - paso(-0.15, g.luego, 0)) : 0;
  // Se voltea dando pasitos, no como en una peana.
  return { x, y: alturaDe(g, d, x, z, v), z, ry, anda: max(v, cuanto > 0.3 ? 0.42 * 4 * k * (1 - k) : 0), dist: d + cuanto * (u < 0 ? k - 1 : k) * 0.55, d };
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
  if (g.clase === 'quieto' || g.clase === 'gira') return g.s;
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
  let fin = 0, peor = 0;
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
    peor = max(peor, mejor.falta);
    fin = max(fin, espera[q] + L);
  }
  return { espera, fin, falta: peor, l: Object.fromEntries(listos.map((o) => [o.q, o.l])) };
}
/** (941) En la plaza salen de lugares distintos: si en ese orden alguno le pasa muy cerca a otro, se prueban los demás, y se queda el que deje más aire. */
function enSuOrden(orden, talla, hace) {
  let mejor = enFila(orden, talla, hace);
  for (const [i, j, k] of [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
    if (mejor.falta <= 0.05) break;
    const f = enFila([orden[i], orden[j], orden[k]], talla, hace);
    if (f.falta < mejor.falta - 0.02) mejor = f;
  }
  return mejor;
}
const corre = (l, d) => l.map((g) => ({ ...g, t0: g.t0 + d, t1: g.t1 + d }));

/** Un rato con sus sitios: los de saludar dependen de por dónde va «Tú» (`tu`, en metros de camino) y de a cuánto se le ponen (`lejos`). */
export const ratoEn = (r, tu, lejos) => (r === 'saludan' ? saludar(tu, lejos) ?? RATOS.arriba : RATOS[r]);
const conTu = (tu, lejos) => `${tu.toFixed(1)}${lejos ? ` ${lejos.camisita.toFixed(1)} ${lejos.guia.toFixed(1)} ${lejos.casa ?? ''}` : ''}`;
/** Cómo queda `q` al acabar un rato, si después va a `sig`: en su sitio, y a veces volteado hacia otro lado (`fin`, lo que giró). */
export const alFinal = (R, sig, q) => { const [x, z, r] = R.estan[q]; return [x, z, r + (R.fin?.[sig]?.[q]?.gira ?? 0)]; };
const viajes = recientes(90);
/**
 * De un rato a otro, en segundos contados desde que sale el primero: { tramos: { quién: [...] }, dura, puerta: [se abre, se cierra] }.
 * Con las dos tallas de por medio van por el atajo; si no, andando. `tu`, en qué metro del camino está «Tú»: no le pasan por encima (`rodea`) y, si está junto a la bodega, entran y salen por detrás de las casas (`porDetras`).
 */
export function viaje(de, a, tu, lejos) {
  const clave = `${de} ${a}${/saludan/.test(de + a) ? ` ${conTu(tu, lejos)}` : ''}${porDetras(tu) ? ' detrás' : ''}${conCirco() ? ' circo' : ''}${conPortal() ? ' portal' : ''}`, v = viajes.get(clave) ?? arma(clave, de, a, tu, lejos, (P) => P);
  // Si «Tú» está parado justo por donde van a pasar, le dan la vuelta.
  if (!v.rutas.some((P) => rodea(P, tu) !== P)) return v;
  const otra = `${clave} ~${tu.toFixed(1)}`;
  return viajes.get(otra) ?? arma(otra, de, a, tu, lejos, (P) => rodea(P, tu));
}
/** `esquiva`: lo que cambia de cada camino para no pasar por donde está «Tú». */
function arma(clave, de, a, tu, lejos, esquiva) {
  const A = ratoEn(de, tu, lejos), B = a in RATOS && RATOS[a].desde ? llegada(de, a) : ratoEn(a, tu, lejos), v = { tramos: {}, dura: 0, puerta: null, portones: [], rutas: [], etapas: [] };
  /** Junta una etapa detrás de otra: entre una y otra cada quien se queda donde está. (766) `que`: qué se hace en ella, para quien los sigue (juntos-plan.js). */
  const etapa = (f, t0, talla, que) => { if (que) v.etapas.push([que, t0, t0 + f.fin]); for (const q of TRES) { const l = v.tramos[q] ??= [], t = l.at(-1)?.t1 ?? 0, nuevos = corre(f.l[q], t0 + f.espera[q]), g = nuevos[0]; if (g.t0 > t && !g.asoma) l.push(quieto(q, t, g.t0, talla, g.clase === 'gira' ? [...(g.via ?? g.s).slice(0, 2), g.de] : g.de ?? ATAJO.frente, ATAJO.salen[q] && l.at(-1)?.a === ATAJO.salen[q] ? { sacude: t } : !l.length && A.altos ? { y: A.altos[q] } : {})); else if (g.t0 > t) l.push({ clase: 'fuera', t0: t, t1: g.t0 }); l.push(...nuevos); } v.dura = t0 + f.fin; };
  const { frente, dentro, puerta, salen, hoyo, bajan, suben, saltan } = ATAJO, casa = RATOS.arriba.estan;
  /** A pie, abajo. */
  const pie = (d1, via, a1, op) => { const P = [d1.slice(0, 2), ...via, a1.slice(0, 2)]; v.rutas.push(P); return anda(0, 'abajo', d1, esquiva(P).slice(1, -1), a1, op); };
  /** Por dónde entran y salen del atajo: por la bodega o, si «Tú» está ahí mismo, por detrás de las casas. */
  const atras = porDetras(tu), entran = (q) => (atras ? pie(desde[q], caminoDe(de, 'detras', q).slice(0, -1), [...DETRAS, 0], { sin2: true }) : pie(desde[q], [...caminoDe(de, 'bodega', q), ...[...puerta].reverse()], [...dentro, 0], { sin2: true }));
  /** Por la puerta de ese rato (`por`), si no es la del pueblo: de adentro a su sitio, y de su sitio adentro. */
  const pa = POR[A.por], pb = POR[B.por], salePor = (q) => ({ ...anda(0, 'abajo', [...pb.dentro, 0], [...pb.puerta, ...pb.via, ...B.entra[q]], B.estan[q], { sin1: true }), asoma: true }), entraPor = (q) => anda(0, 'abajo', desde[q], [...A.sale[q], ...[...pa.puerta, ...pa.via].reverse()], [...pa.dentro, 0], { sin2: true });
  /** De detrás de las casas a su sitio. */
  const deDetras = (q) => ({ ...pie([...DETRAS, 0], caminoDe('detras', a, q).slice(1), B.estan[q], { sin1: true }), asoma: true });
  /** De dónde sale cada quien: de su sitio o, si ahí no caben para pasar uno delante de otro, de donde se juntan primero. */
  let desde = Object.fromEntries(TRES.map((q) => [q, alFinal(A, a, q)]));
  if (A.junta) { etapa(enFila(A.junta.fila, A.talla, (q) => [anda(0, A.talla, A.estan[q], A.junta.por?.[q] ?? [], A.junta.estan[q])]), 0, A.talla); desde = A.junta.estan; }
  // De vuelta del camino: arriba, el guía se pone de espaldas y el chiquitín se baja.
  if (A.en) {
    const f = enFila([MAS_LEJOS, MAS_CERCA], 'arriba', (q) => [andaCamino(0, q === 'guia' ? HOMBROS.guia : casa.camisita, A.en[q], q === 'guia' ? HOMBROS.guia[2] : casa.camisita[2], true, lejos?.casa)]), g = f.l.guia[0], e = f.espera.guia;
    // Los que venían corriendo ya van de cara a la cuesta: no se voltean a verlo.
    const viene = (q) => (lejos?.casa ? [...A.estan[q].slice(0, 2), cuestaArriba(A.en[q], lejos.casa)] : A.estan[q]);
    g.de = viene('guia'); f.l.camisita[0].de = viene('camisita');
    f.l.chiquitin = [{ clase: 'monta', t0: 0, t1: g.t1, talla: 'arriba' }, { clase: 'trepa', t0: g.t1, t1: g.t1 + TREPA, talla: 'arriba', de: HOMBROS.chiquitin, vuelve: true }];
    f.espera.chiquitin = e;
    etapa(f, 0, 'arriba');
    v.carga = [-Infinity, e + g.t1 + 0.35];
    const frente1 = [...HOMBROS.guia.slice(0, 2), casa.guia[2]], gira2 = voltea(e + g.t1 + TREPA + 0.2, 'arriba', HOMBROS.guia, frente1[2]);
    v.tramos.guia.push(quieto('guia', e + g.t1, gira2.t0, 'arriba', HOMBROS.guia), gira2);
    v.dura = max(v.dura, gira2.t1);
    desde = { guia: frente1, camisita: casa.camisita, chiquitin: HOMBROS.chiquitin };
  }
  // Al camino: baja primero el que se le para más cerca, el de la camisita (en la tortuga, el guía); el chiquitín se le trepa al guía por la espalda.
  if (B.en) {
    const sube = anda(0, 'arriba', desde.chiquitin, [], HOMBROS.chiquitin, { piso: () => NIDO }), gira1 = voltea(0.4, 'arriba', desde.guia, HOMBROS.guia[2]), monta = max(sube.t1, gira1.t1) + 0.15;
    const f = enFila([MAS_CERCA, MAS_LEJOS], 'arriba', (q) => { const w = q === 'guia' ? monta + TREPA + 0.25 : 0, l = andaCamino(w, q === 'guia' ? HOMBROS.guia : desde.camisita, B.en[q], B.estan[q][2]); return q === 'guia' ? [quieto(q, 0, gira1.t0, 'arriba', desde.guia), gira1, quieto(q, gira1.t1, w, 'arriba', HOMBROS.guia), l] : [l]; }), e = f.espera.guia, g = f.l.guia.at(-1);
    f.l.chiquitin = [sube, quieto('chiquitin', sube.t1, monta, 'arriba', HOMBROS.chiquitin), { clase: 'trepa', t0: monta, t1: monta + TREPA, talla: 'arriba', de: HOMBROS.chiquitin }, { clase: 'monta', t0: monta + TREPA, t1: g.t1, talla: 'arriba' }];
    f.espera.chiquitin = e;
    etapa(f, v.dura, 'arriba');
    v.carga = [e + monta + TREPA * 0.6, Infinity];
  } else if (A.juntos && B.juntos) for (const q of TRES) v.tramos[q] = [quieto(q, 0, 0, A.talla, A.estan[q])]; // en la misma manta: de un rato al otro nadie se levanta
  else if (A.estan === B.estan && !A.en) for (const q of TRES) v.tramos[q] = [quieto(q, 0, 0.01, A.talla, A.estan[q])];
  else if (A.talla === 'arriba' && B.talla === 'arriba') etapa({ l: Object.fromEntries(TRES.map((q) => [q, [hypot(desde[q][0] - B.estan[q][0], desde[q][1] - B.estan[q][1]) < 1.3 ? pasito(0, desde[q], B.estan[q]) : anda(0, 'arriba', desde[q], [], B.estan[q], { piso: () => NIDO })]])), espera: { guia: 0.8, camisita: 0, chiquitin: 0 }, fin: 6 }, v.dura, 'arriba');
  else if (A.talla === 'abajo' && B.talla === 'abajo' && A.por !== B.por) {
    // De un lado de la montaña al otro, por dentro: entran por una puerta y salen por la otra. A la playa, por la bodega y la puerta del mar.
    etapa(enFila(A.suben ?? suben, 'abajo', (q) => [pa ? entraPor(q) : entran(q)]), v.dura, 'abajo', 'entra');
    etapa(enFila(B.filaPuerta ?? B.fila, 'abajo', (q) => [pb ? salePor(q) : deDetras(q)]), v.dura + max(pa?.adentro ?? 0, pb?.adentro ?? 0), 'abajo', 'sale');
  } else if (A.talla === B.talla) etapa((A.plaza || B.plaza ? enSuOrden : enFila)(B.fila, A.talla, (q) => corre([pie(desde[q], caminoDe(de, a, q), B.estan[q])], B.tarda?.[q] ?? 0)), v.dura, A.talla, 'pie');
  else if (A.talla === 'arriba') {
    // Al hoyo, uno por uno; abajo salen de la bodega, se sacuden la nieve y siguen a pie.
    const f1 = enFila(hoyo, 'arriba', (q) => { const w = anda(0, 'arriba', desde[q], RODEOS[q] ?? [], frente, { piso: () => NIDO }); return [w, tira(q, w.t1)]; });
    etapa(f1, v.dura, 'arriba', 'hoyo');
    const brincan = TRES.map((q) => v.tramos[q].at(-1));
    v.puerta = [max(0, min(...brincan.map((g) => g.t0)) - ABRE - 0.2), max(...brincan.map((g) => g.t1))];
    if (pb) etapa(enFila(B.filaPuerta ?? B.fila, 'abajo', (q) => [salePor(q)]), v.dura + (pb.deArriba ?? pb.adentro), 'abajo', 'sale');
    else if (atras) etapa(enFila(B.fila, 'abajo', (q) => [deDetras(q)]), v.dura + HUECO, 'abajo', 'sale');
    else {
      etapa(enFila(bajan, 'abajo', (q) => [{ ...anda(0, 'abajo', [...dentro, 0], puerta, salen[q], { sin1: true, vel: 1.5 }), asoma: true }]), v.dura + HUECO, 'abajo', 'baja');
      // Si el guía va de primero, pasa al lado del de la camisita, que lo está esperando, y no por donde está.
      const primero = (q, [c, ...via]) => [...(ATAJO.arranca?.(q, via[0]) ?? [q === 'guia' && B.fila[0] === q ? ATAJO.aUnLado : c]), ...via];
      etapa(enFila(B.fila, 'abajo', (q) => [pie(salen[q], primero(q, caminoDe('bodega', a, q)), B.estan[q])]), v.dura + SACUDE, 'abajo', 'pie');
    }
  } else {
    // De regreso: entran a la bodega, y arriba salen del hoyo de un brinco.
    const f1 = enFila(A.suben ?? suben, 'abajo', (q) => [pa ? entraPor(q) : entran(q)]);
    etapa(f1, v.dura, 'abajo', 'entra');
    const t1 = v.dura + HUECO + ABRE, f2 = enFila(saltan, 'arriba', (q) => { const b = tira(q, 0, true); return [{ ...b, asoma: true }, anda(b.t1, 'arriba', frente, [...(RODEOS[q] ?? [])].reverse(), B.estan[q], { piso: () => NIDO })]; });
    etapa(f2, t1, 'arriba', 'salta');
    const brincan = TRES.map((q) => v.tramos[q].find((g) => g.clase === 'brinca'));
    v.puerta = [t1 - ABRE, max(...brincan.map((g) => g.t1)) + 0.2];
  }
  // Cada puerta de la bodega se abre un poco antes de que llegue el primero y se cierra detrás del último.
  const pasan = {};
  for (const q of TRES) for (let t = 0; t < v.dura; t += CADA) {
    const g = lugar(v.tramos[q], t), cual = g.talla === 'abajo' && g.clase === 'anda' ? enPuerta(...g.P.donde(t - g.t0 - g.antes)) : '';
    if (cual) { const e = pasan[cual] ??= [t, t]; e[0] = min(e[0], t); e[1] = max(e[1], t + CADA); }
  }
  v.portones = Object.entries(pasan).map(([cual, [a, b]]) => [cual, a - ABRE - 0.3, b]);
  viajes.set(clave, v);
  return v;
}

const H = 3600, planes = recientes(6); // cada día es otro, y también cada sitio de «Tú»: en la tele, cada recuerdo
/**
 * El plan de un día: por cada uno, sus tramos de las cero a las veinticuatro; cuándo se abre la trampilla y cuándo la puerta de la bodega. `ratos`: los que caben ese día, como `DIA`; con `['arriba', null, null]`, en cuanto acaba el de antes se van a casa (`alaCasa`).
 */
export function planDelDia(todos = DIA, tu = 0, lejos = undefined) {
  const ratos = todos.flatMap(([r, ...h]) => { const s = enVezDe(r, tu); return s ? [[s, ...h]] : []; }), clave = JSON.stringify(ratos) + (ratos.some(([r]) => r === 'saludan') ? conTu(tu, lejos) : '') + (tu < 100 ? ` ~${tu.toFixed(1)}` : '') + (conCirco() ? ' circo' : '') + (conPortal() ? ' portal' : '');
  const ya = planes.get(clave);
  if (ya) return ya;
  const l = [], tramos = Object.fromEntries(TRES.map((q) => [q, []])), puertas = [], portones = {}, viajes = [], cargas = [], s1 = (h) => (h === null ? null : h * H), AFUERA = 0.75;
  // Entre un rato y el que sigue van derecho; si falta mucho, o si lo que sigue es en su manta, pasan por su casa.
  for (const [r, a, b] of ratos) {
    const de = l.at(-1);
    if (!de ? a !== 0 : a !== null && de[0] !== 'arriba' && !(RATOS[de[0]].juntos && RATOS[r].juntos) && (RATOS[r].juntos || RATOS[de[0]].juntos || a * H - de[2] > AFUERA * H)) l.push(['arriba', de ? null : 0, null]);
    l.push([r, s1(a), s1(b)]);
  }
  if (l.at(-1)?.[2] !== 24 * H) l.push(['arriba', l.length ? null : 0, 24 * H]);
  let desde = Object.fromEntries(TRES.map((q) => [q, 0])), previo = null;
  for (let i = 0; i < l.length; i++) {
    const [r, a] = l[i], R = ratoEn(r, tu, lejos), sig = l[i + 1];
    const empieza = a ?? max(...Object.values(desde));
    // Si no hubo cuento, a dormir se va sin guardar el libro.
    const sinLibro = r === 'duermen' && previo?.rato !== 'cuento' ? 5.2 : 0;
    let sale = 24 * H, v = null;
    if (sig) { v = viaje(r, sig[0], tu, lejos); sale = sig[1] === null ? l[i][2] ?? empieza + 1 : max(l[i][2] ?? empieza, sig[1] - v.dura); }
    for (const q of TRES) {
      const g = quieto(q, desde[q], sale + (v?.tramos[q][0].clase === 'quieto' ? v.tramos[q][0].t1 : 0), R.talla, R.estan[q], { rato: r, sigue: sig?.[0], c0: empieza - sinLibro, dura: sale - empieza + sinLibro, ...(R.altos && { y: R.altos[q] }), ...(previo && { previo }), ...(v && !v.dura && { pegado: true }) });
      tramos[q].push(R.en && q === 'chiquitin' ? { ...g, clase: 'monta' } : g);
      if (v) { const s = v.tramos[q][0].clase === 'quieto' ? v.tramos[q].slice(1) : v.tramos[q]; tramos[q].push(...corre(s, sale)); desde[q] = tramos[q].at(-1).t1; }
    }
    previo = v && !v.dura ? { rato: r, dura: sale - empieza } : null; // sigue en lo mismo: su gesto entra encima del de antes
    if (v?.dura) viajes.push([sale, sale + v.dura, sig[0], r, v.etapas]);
    if (v?.carga) { if (v.carga[1] === Infinity) cargas.push([sale + v.carga[0], 24 * H]); else cargas.at(-1)[1] = sale + v.carga[1]; }
    for (const [cual, a, b] of v?.portones ?? []) (portones[cual] ??= []).push([sale + a, sale + b]);
    if (v?.puerta) puertas.push([sale + v.puerta[0], sale + v.puerta[1]]);
  }
  // El paquete del cartero está en su sitio desde un poco antes de que lleguen a repartir hasta un poco después de que se vayan.
  // La última carta: cuándo se la da el cartero al de la camisita y cuándo se la da él a la maestra.
  const k = tramos.guia.find((g) => g.rato === 'cartero'), b = tramos.guia.find((g) => g.rato === 'libreria'), carta = k && b && viajes.some(([, , r], i) => r === 'libreria' && viajes[i - 1]?.[2] === 'cartero') ? { sale: k.c0 + k.dura - CARTA.da, llega: b.c0 + CARTA.toma, c0: b.c0, dura: b.dura } : null, p = { tu, fogon: ratos.flatMap((r) => r[3] ?? []), tramos, puertas, portones, viajes, cargas, carta, repartos: tramos.guia.filter((g) => RATOS[g.rato]?.paquete).map((g) => ({ ...RATOS[g.rato].paquete, rato: g.rato, desde: g.c0 - 75, llega: g.c0, sale: g.c0 + g.dura, hasta: g.c0 + g.dura + 240 })), ratos: Object.fromEntries(tramos.guia.filter((g) => g.rato).map((g) => [g.rato, { c0: g.c0, dura: g.dura }])) };
  planes.set(clave, p);
  return p;
}
/** Los ratos de ese día si lo que hacen se corta en el segundo `s`: se van a su nieve por donde siempre, y salen a lo que siga. */
export const alaCasa = (ratos, s) => { const i = ratos.findLastIndex(([, a]) => a !== null && a * H <= s); return ratos.flatMap((x, j) => (j === i ? [[x[0], x[1], s / H], ['arriba', null, null]] : [x])); }; // (693) también cuando ya acabó su rato y siguen ahí, haciendo tiempo para el que viene
/** Dónde está `q` en el segundo `s` del día, y qué sigue: { g, d: { x, y, z, ry, … }, u: lo que lleva ahí, queda: lo que falta para irse, sig: el tramo que sigue }. */
export function donde(p, q, s) {
  const l = p.tramos[q], i = max(0, l.findIndex((g) => s < g.t1)), g = l[i];
  return { g, d: g.clase === 'fuera' ? null : g.clase === 'monta' || g.clase === 'trepa' ? aHombros(g, donde(p, 'guia', s).d, s) : enTramo(g, s), u: s - g.t0, queda: g.t1 - s, sig: l[i + 1] };
}
/** El chiquitín, a hombros de quien está en `G`; mientras se trepa o se baja, de un brinco por la espalda. `monta`: cuánto va ya montado. */
export function aHombros(g, G, s, talla = 'arriba') {
  const L = TALLA[talla].guia, e = L / TALLA.arriba.guia, atras = HOMBROS.atras * e, x = G.x - sin(G.ry) * atras, z = G.z - Math.cos(G.ry) * atras, y = G.y + (HOMBROS.alto + (talla === 'abajo' ? 0.045 : 0)) * L; // en la playa se les mira de frente: un poco más arriba, para que se le vea la boca
  if (g.clase === 'monta') return { x, y, z, ry: G.ry, anda: 0, dist: 0, monta: 1 };
  const u = (s - g.t0) / (g.t1 - g.t0), w = g.vuelve ? 1 - u : u, v = tope((w - 0.36) / 0.64), [a, b, r] = g.de;
  return { x: mezcla(a, x, v), y: mezcla(g.piso ?? NIDO, y, v) + 4 * 1.5 * e * v * (1 - v), z: mezcla(b, z, v), ry: r, anda: 0, dist: 0, monta: paso(0.45, 0.95, v), vuela: paso(0, 0.25, v), prepara: sin(PI * tope(w / 0.4)) ** 2 };
}
/** Cuánto lleva cargado el guía al chiquitín, de 0 a 1. */
export const cargando = (p, s) => p.cargas.reduce((k, [a, b]) => max(k, paso(a - 0.15, a + 0.3, s) * (1 - paso(b - 0.3, b + 0.25, s))), 0);
/** Cuánto lleva el de la camisita la carta en la patita, de 0 a 1. */
export const conCarta = (p, s) => (p.carta ? paso(p.carta.sale - 0.1, p.carta.sale + 0.9, s) * (1 - paso(p.carta.llega - 1.2, p.carta.llega - 0.2, s)) : 0);
/** Hacia dónde va a tener que voltear para seguir. */
export const porVoltear = (g, sig) => (sig?.P ? gira(0, sig.P.en(0.3)[2] - (sig.de?.[2] ?? g.s[2]), 1) : 0);
/** Cuánto está abierta la trampilla, de 0 a 1. */
const entre2 = (l, s) => l.reduce((k, [a, b]) => max(k, paso(a, a + ABRE, s) * (1 - paso(b, b + ABRE, s))), 0);
export const abierta = (p, s) => entre2(p.puertas, s);
/** Cuánto está abierta esa puerta de la bodega: la de siempre o la del mar (`postigo`). */
export const entornada = (p, s, cual = 'bodega') => entre2(p.portones[cual] ?? [], s);
