// La fiesta de una meta en el reino. La hacen los que ya están en la plaza, cada quien donde estaba, y a los que faltan se les hace sitio: el heraldo abre con la trompeta, la reina saluda, el juglar lanza las pelotas,
// el caracol enciende sus ventanas una por una y el halcón da su vuelta. La campana, los paños, los voladores, los cohetes y los papelillos son los de siempre, y duran lo mismo: 6, 12 o 24 segundos.
import { conGente, entre as funde, gira as voltea, mapa, paseo, ruta, SALIDAS, suelo } from './camina.js';
import { anchos, aplaude, ciclo, enMundo, entre, H, halconea, P, SUYO, suave, TALLA, tocando, toque, va, vuelo } from './guiones-reino.js';
import { PISO } from './pueblo.js';
import { mezcla, paso, tope } from './util.js';
const { atan2, cos, floor, hypot, max, min, PI, sin } = Math;
/** De dónde salen corriendo: `der`, de detrás de la última casa, a la derecha; `izq`, de detrás de la iglesia. Quien se va por la derecha toma el camino del castillo y dobla por detrás de la casa: así no se da con quien entra. */
const PUERTA = {
  der: { x: -18.9, z: 100.1, sigue: [[-16.2, 97.6], [-14.2, 94.4], [-14.5, 89.8], [-18.4, 87.8]] }, izq: { x: -61.2, z: 98.6, sigue: [[-61.2, 94.6], [-60.4, 92.4]] },
  camino: { x: -17.2, z: 103.3, sigue: [[-12.6, 99.9], [-9.2, 96.2], [-8.6, 92], [-10.4, 87.8], [-14.6, 84.8], [-18.6, 84.9]] }, arbol: { x: -17.2, z: 103.3, sigue: [[-12.6, 99.9], [-9.2, 95.8], [-8.8, 91], [-10.6, 87.6], [-14.6, 87.2]] },
};
const HER = [-52.8, 106.6, 0.55, 'izq']; // el del heraldo, a la izquierda de la fuente: el más cercano a su puerta, para que toque antes de los cohetes
const C = -20.3; // el sitio del caracol, a la entrada del camino
/**
 * Rato por rato: `se`, quién deja su lugar; `en`, quién llega y adónde ([quién, x, z, hacia dónde mira, por qué puerta]), en el orden en que salen; `mira`, quién estaba de espaldas o de lado y se voltea; `pasa`, quién da unos pasos para que lo suyo se vea.
 * Nunca quedan más de nueve, los de la fiesta de antes, y siempre con dos o tres de siempre. Un rato sin nada: lo celebran los que están.
 * En diciembre el árbol tapa la puerta de la derecha y el portal ocupa ese lado: ahí todos llegan por la iglesia y se ponen delante de la fuente (`DIC`, o lo que diga `nav`; nulo, ese no viene: no llegaría a tiempo).
 */
export const CAMBIA = {
  // El heraldo brinda por el cocinero. La reina saluda desde el borde del camino sin cortar la fila de los tazones.
  cocina: { se: ['maestra', 'cartero', 'globero', 'panadera', 'musico'], en: [
    ['heraldo', ...HER], ['reina', -40, 108.7, 0.3, 'izq'], ['juglar', -47.8, 109.2, 0.35, 'izq'],
    ['ronda', -44.2, 109, 0.9, 'izq'], ['halconera', -19.4, 102.4, -0.35],
  ], nav: { reina: [-40, 108.7], juglar: [-47.8, 109.2], halconera: [-44, 109] } },
  abrepuertas: { nav: { reina: [-42.4, 109] }, se: ['cartero', 'aguadora'], por: 'izq', en: [['reina', -29, 102.8, 0], ['ronda', -25.8, 107.8, -1.3], ['juglar', C + 0.3, 101.7, -0.4]] },
  leccion: { nav: { juglar: null, halconera: [-45.5, 108.5] }, se: ['pescalibros', 'maestra'], en: [['heraldo', ...HER], ['halconera', -27.4, 102.4, -0.25], ['juglar', -34.4, 103, 0], ['ronda', -47.4, 109.2, 0.8, 'izq']], mira: { osezna: 0.15, osezno: -0.1 } },
  vidrio: { nav: { reina: [-44.5, 109], halconera: [-50, 109] }, se: ['cantero'], por: 'izq', en: [['reina', -37, 102.9, 0.1], ['halconera', -30, 102.6, -0.15], ['juglar', C + 0.6, 101.7, -0.4]], mira: { heraldo: 0.3 } },
  anuncio: { nav: { halconera: [-42.6, 109.2], juglar: [-48, 109.2] }, en: [['halconera', -23.2, 102.2, -0.35], ['juglar', C, 104.4, -0.5]], mira: { osezna: 0.2 } },
  feria: { se: ['maestra'], en: [['heraldo', ...HER], ['ronda', -47.8, 109.2, 0.8, 'izq']] },
  domingoreal: { se: ['panadera', 'pescalibros'], en: [['heraldo', ...HER], ['juglar', -23.6, 102.8, -0.35], ['ronda', C + 0.4, 104.6, -1.3]], para: ['aguadora'] },
  guardia: { se: ['vidriera'], en: [['halconera', C + 0.8, 103.4, -0.5], ['reina', -39, 102, 0.1], ['juglar', -24, 104.8, -0.4]], dic: { se: [], en: [['reina', -55.3, 105.7, 0.5, 'izq']] } },
  comereal: { nav: { reina: [-45.6, 109.2], halconera: null, ronda: null }, pasa: { colmenera: [-39.9, 108.2], juglar: [-24.2, 104] }, en: [['heraldo', ...HER], ['reina', -43.6, 108, 0.3, 'izq'], ['ronda', -47.8, 109.4, 1.1, 'izq'], ['halconera', C + 0.9, 103.2, -0.5]], rodea: [[-33.7, 104, 3.6]] },
  siestareal: { nav: { juglar: null, reina: [-45, 109.2] }, se: ['cantero'], en: [['heraldo', ...HER], ['reina', -30.6, 104.2, 0], ['juglar', -22.6, 103.6, -0.4]] },
  sobremesa: { nav: { reina: [-49.7, 109], juglar: [-33, 102], ronda: null }, se: ['cantero'], pasa: { heraldo: [-29.8, 107.9] }, en: [['juglar', -30.4, 101.9, -0.05], ['reina', -19.8, 101.8, -0.5], ['ronda', -46.6, 109, 1.1, 'izq']] },
  malabares: { se: ['cantero', 'vidriera'], pasa: { reina: [-37.9, 102.5] }, en: [['heraldo', ...HER], ['halconera', -26.2, 102.6, -0.3], ['ronda', C, 104.4, -1.3]] },
  vuelo: { nav: { reina: [-45.4, 109], juglar: null }, en: [['reina', -37.3, 102.2, 0.1], ['juglar', -20.2, 102.5, -0.45]] },
  aguacero: { nav: { halconera: [-50, 109], juglar: null, reina: [-43.5, 109.5] }, se: ['panadera', 'colmenera', 'pescalibros'], en: [['reina', -32, 103, 0], ['halconera', -24, 101.8, -0.35], ['juglar', C, 104.6, -0.5]] },
  libros: { nav: { juglar: null, ronda: [-45, 109.5], halconera: [-50, 109] }, se: ['cartero', 'aguadora'], por: 'izq', en: [['juglar', -25.6, 104.6, -0.3], ['ronda', -22.2, 107, -1.3], ['halconera', C + 0.9, 101.9, -0.4]], mira: { heraldo: 0.3 } },
  comal: { se: ['aguadora', 'musico'], pasa: { juglar: [-24.6, 105.1] }, en: [['heraldo', ...HER], ['reina', -41.2, 101.9, 0.2, 'izq'], ['halconera', -27.5, 102, -0.3], ['ronda', C, 104.4, -1.3]] },
  velada: { nav: { juglar: null, halconera: [-47.8, 109.3] }, se: ['pescalibros'], en: [['heraldo', ...HER], ['juglar', -29.2, 102.8, 0], ['halconera', C, 101.4, -0.4]] },
  villancico: { se: ['cantero', 'abuela'], en: [['halconera', -26.6, 102, -0.3], ['juglar', -42.4, 103.2, 0.4], ['ronda', -20.4, 103.8, -1.3]] },
  cenareal: {}, misareal: {}, docereal: {},
};
/** Con la plaza vacía, de noche: llegan todos. */
const TODOS = [['heraldo', ...HER], ['reina', -35.6, 103.6, 0.1], ['juglar', -31.2, 102.4, -0.05], ['halconera', -26.8, 102.2, -0.25], ['ronda', C, 104.2, -1.3], ['aguadora', -50.9, 102.1, 0.5, 'izq']], CON_ELLOS = { musico: [-40.8, 101.6, 0.25], osezna: [-32, 107, 0.05], osezno: [-28.8, 107.2, -0.2] };
/** De noche los oseznos duermen: los acompañan la abuela y el músico, cada quien cerca de donde estaba. */
const DE_NOCHE = { abuela: [-43, 109, 0.3], musico: [-30.1, 100.4, -0.05] }, CAMBIAN = { reina: [-40.4, 102, 0.2], juglar: [-35.4, 103.2, 0] };
/** Las escenas de siempre en que la fiesta también es de ellos: se quedan dos o tres, los demás se van. En las otras hay gente en el camino del castillo o muy junta, y se darían al irse: ahí la fiesta es la de siempre. */
export const OTRAS = ['noche', 'cafe', 'cuentos', 'charcos', 'mejenga', 'mangos', 'atolada', 'mananitas', 'amanece', 'telescopio', 'globos', 'elotes', 'paletero', 'lectura', 'fresca', 'patria', 'padre', 'maestro', 'cruz', 'velitas', 'difuntos', 'apagon'];
/** Los sitios de diciembre, en el orden en que llegan. */
const DIC = [[-43.2, 108.2, 0.35], [-47.8, 109.3, 0.7], HER];
const PUEBLO = ['panadera', 'abuela', 'globero', 'maestra', 'musico', 'cartero', 'osezna', 'osezno'];
/** Corre por `P`; `k`, de 0 (fuera) a 1 (en su sitio). Si a media carrera se acaba la fiesta, se devuelve por donde venía. `espera`: cuánto tarda en salir. */
const corre = (P, vel, espera, ry, { alReves = false, mas = null } = {}) => {
  const l = paseo(P, vel), dura = espera + l.dura; let ult = -1, tult = -1e9, tope1 = 1;
  return { dura, va(s, k, h, t) {
    if (!alReves && t > tult) { if (k < ult - 1e-6 && tope1 === 1 && ult < 0.999) tope1 = ult; [ult, tult] = [k, t]; } // el director a veces mira un poco más adelante y vuelve: eso no es que se acabe
    const vuelve = !alReves && tope1 < 1, w = (alReves ? 1 - k : k * tope1) * dura - espera, o = s.obj, [x, z, r, d, brio] = l.en(max(0, w)), pasa = alReves ? 1 - paso(0, 0.6, w) : paso(l.dura - 0.6, l.dura, w), r0 = o.rotation.y;
    o.position.set(x, suelo(x, z), z);
    o.rotation.y = voltea(r + (vuelve ? PI : 0), alReves ? r0 : ry, pasa);
    const h1 = funde({ anda: brio, zanco: ((vuelve ? -1 : 1) * d) / (1.95 * (s.crecio ?? 1) * (s.alto < 3 ? 0.75 : 1.25)), propio: true }, h, pasa), h2 = mas?.(t, s);
    return h2 ? { ...h1, ...h2 } : h1;
  } };
};
/** @param {any} c lo de guiones-reino.js, y `G`, sus ratos */
export function fiesta({ GUION, G, cosas, de, enRonda, rondando, hoy }) {
  let vivo = '', estaban = null, suya = false, previa = null;
  /** Apunta en qué rato van: la fiesta parte de ahí. */
  const apunta = (k, f) => (d) => { const g = f(d); vivo = k; estaban = g.estan; return g; };
  /** ¿De verdad es ese el rato que se ve? Si el precio, una fecha o una visita pusieron otra cosa, no. */
  const siguen = (estan) => { const l = Object.entries(estan ?? {}).filter(([q]) => de[q]?.obj.visible); return l.length > 0 && l.filter(([q, e]) => de[q].fiesta === e).length > l.length / 2; };
  function meta(cual, cocina) {
    const g = GUION.meta(cual, cocina), sola = ![...PUEBLO, ...Object.keys(anchos)].some((q) => de[q]?.obj.visible), k = cocina ? 'cocina' : sola ? '' : siguen(estaban) ? vivo : previa?.k !== 'cocina' && siguen(previa?.estan) ? previa.k : null;
    // Con una escena de siempre se quedan dos o tres, los demás se van y llegan los del reino. Si la fiesta ya empezó sin ellos, la terminan los que están: nadie se cambia a media fiesta.
    const dic = hoy().hoy.slice(5) >= '12-01' || hoy().hoy.slice(5) <= '01-06', otra = OTRAS.includes(k), estos = otra ? PUEBLO.filter((q) => de[q]?.obj.visible) : [], juntos = Object.fromEntries(Object.entries(CON_ELLOS).filter(([q]) => estos.includes(q))), ellos = !otra ? CON_ELLOS : juntos.osezna || juntos.osezno ? juntos : DE_NOCHE;
    if ((!suya && cosas.get('papelillos')?.visible) || k === null || (otra && (dic || cual === 'intermedia'))) return suya = false, g; // en diciembre no caben: el árbol tapa la puerta de la derecha
    suya = true;
    const D = { campamento: 24, millon: 24, intermedia: 6 }[cual] ?? 12, [A, B] = D === 24 ? [10, 16] : D === 12 ? [5.5, 99] : [1.2, 99], desde = {}, hace = (q, t) => t - (desde[q] ?? 1e9), base = cocina ?? (k && !otra ? G[k](cual) : { estan: {} });
    const c = D === 6 ? { ...CAMBIA[k], se: [], en: k ? [] : TODOS, dic: null } : CAMBIA[k] ?? { en: ellos === DE_NOCHE ? TODOS.map((e) => (CAMBIAN[e[0]] ? [e[0], ...CAMBIAN[e[0]]] : e)) : TODOS, se: estos.filter((q) => !ellos[q]) }, { mira = {}, pasa = {}, para = [], rodea = [], por = '' } = c, d = dic && c.dic;
    let { se = [], en = [] } = d || c;
    // Los dos que bajaron del tren se quedan a cenar. La comitiva deja libre su paso.
    if (cocina && base.estan.sombrerero && D > 6) en = en.filter(([q]) => q !== 'ronda' && q !== 'halconera');
    if (dic && k && !otra && !d) { // todos llegan por la iglesia: nadie sale por ahí, y entran los que quepan
      if (por) se = se.filter((q) => !anchos[q]);
      en = en.filter(([q]) => (en.length < 4 || q !== 'ronda') && c.nav?.[q] !== null).slice(0, max(0, 9 - Object.keys(base.estan).length + se.length)).filter(([q]) => q !== 'heraldo').concat(en.filter(([q]) => q === 'heraldo')).map(([q], i) => { const [x, z] = c.nav?.[q] ?? (q === 'heraldo' ? HER : DIC[i]); return [q, x, z, x < -40 ? 0.45 : -0.05, 'izq']; });
    }
    // El heraldo se queda cerca de su puerta: si por ahí llega alguien más, pasa primero.
    en = [...en].sort((a, b) => (a[0] === 'heraldo') - (b[0] === 'heraldo'));
    /** Los brazos arriba, con los cohetes. */
    const arriba = (t) => entre(t, A + 0.6, A + 1.2, B - 0.5, B + 0.4), fin = (t, antes, dura) => entre(t, D - antes, D - antes + 0.6, D - antes + dura - 0.6, D - antes + dura), llega = (q, t) => suave(hace(q, t) / 0.8);
    /** Lo suyo de siempre, contento: mira a los cohetes y se mece. */
    const goza = (q) => (t) => { const h = H[q](t, 3), v = llega(q, t); return { ...h, cielo: max(h.cielo ?? 0, 0.45 * arriba(t)) * v, mece: 0.5 * sin(t * 2.4) * v, propio: true }; };
    const HACEN = {
      ...Object.fromEntries(Object.keys(anchos).map((q) => [q, goza(q)])),
      heraldo: (t) => { const u = hace('heraldo', t), dos = max(4, A + 0.4 - (t - u)), a = toque(u, 0.1, 3.4), b = toque(u, dos, dos + 3.4), m = u < 3.8 ? tocando(u, 0.1, 3.4, t) : tocando(u, dos, dos + 3.4, t), libre = u < 0 ? 0 : (1 - max(a, b)) * llega('heraldo', t); return { ...m, cielo: max(m.cielo, 0.4 * arriba(t) * libre), saluda: libre * entre(ciclo(t, 3.2)[0], 0.3, 0.8, 2, 2.6), brazo: -1, mece: 0.35 * sin(t * 2.4) * libre, propio: true }; },
      juglar: (t) => { const u = hace('juglar', t), m = u < 0 ? 0 : suave((u - 0.2) / 1.2) * (1 - suave((t - D + (D > 6 ? 3.4 : 1.2)) / 1.1)), a = D > 6 ? fin(t, 2, 1.9) : 0; return { malabar: m, cielo: 0.42 * m, baja: 1.1 * a, mece: 0.3 * sin(t * 1.6) * (1 - 0.6 * m) * llega('juglar', t), propio: true }; },
      reina: (t) => { const v = llega('reina', t), a = D > 6 ? fin(t, 2, 1.9) : 0, m = v * (1 - suave((t - D + 2.6) / 0.7)), w = 0.5 + 0.5 * sin(t * 3.4); const mano = { capas: [[P.real, m], [P.real2, m * w * 0.8], [P.pecho, a]] }; return { manos: [null, mano], gira: 0.3 * sin(t * 0.9) * m, cielo: 0.45 * arriba(t) * (1 - a) * v, baja: 0.8 * a, mece: 0.25 * sin(t * 1.2) * v, propio: true }; },
      vidriera: (t) => { const a = arriba(t), h = goza('vidriera')(t); return { ...h, manos: [va(P.alSol, 0.95 * a), h.manos?.[1] ?? null], gira: (h.gira ?? 0) * (1 - a) }; },
      ronda: (t) => { const u = hace('ronda', t), a = arriba(t) * llega('ronda', t); return { sube: 0.75 * max(entre(u, 0.3, 1.2, 3.4, 4.4), a), luces: tope((u - 0.4) / 2.6), apaga: suave((t - D + 1.1) / 1), saluda: max(a, entre(u, 0.4, 1, 2.8, 3.6)), mece: 0.5 * sin(t * 2.4) * llega('ronda', t), jinete: { cielo: 0.4 * a }, propio: true }; },
      musico: (t) => ({ toca: 1, mece: sin(t * 3), propio: true }),
      // (724) El cachorrito lo celebra desde la orilla de la fuente, sin bajarse.
      peluche: (t) => { de.peluche.sinRopa(); const a = arriba(t); return { sienta: 1, patalea: 1, cola: 1, saluda: max(a, entre(ciclo(t, 4)[0], 0.8, 1.3, 2.6, 3.1)), brazo: 1, cielo: 0.12 + 0.4 * a, mece: 0.4 * sin(t * 2.4), propio: true }; },
    };
    /** El halcón: la vuelta más larga que quepa antes de que acabe; si no cabe ninguna, abre las alas en el puño. */
    const conElHalcon = (x, z, ry, alto) => {
      const d = { p: [x, PISO, z], ry, alto: TALLA.halconera }, M = [];
      let W = null;
      if (alto) return (t, s, ya) => { alto.ini = ya - t; const h = halconea([x, z, ry], alto.W, 999, 0)[3](max(0, t - alto.t0), s); return { ...h, cielo: max(h.cielo ?? 0, 0.4 * arriba(t) * llega('halconera', t)), propio: true }; };
      return (t, s) => {
        const u = hace('halconera', t), v = llega('halconera', t);
        if (u >= 0) W ??= VUELTAS(x, z).map(([P1, vel]) => vuelo(d, P1, vel));
        const i = u < 0 ? -1 : W.findIndex((w) => desde.halconera + 0.6 + w.dura < D - 0.35), alas = v * (entre(u, 0.4, 0.9, 2.2, 2.8) + entre(t, A + 0.8, A + 1.3, A + 2.8, A + 3.4)), h = i < 0 ? { halcon: { abre: min(1, alas), vuela: min(1, alas) * 0.75 }, manos: [va(P.lanza, 0.8 * min(1, alas)), null], gira: -0.24 * min(1, alas) } : (M[i] ??= halconea([x, z, ry], W[i], 999, 0.6)[3])(u, s);
        return { ...h, cielo: max(h.cielo ?? 0, 0.4 * arriba(t) * v), mece: ((h.mece ?? 0) + 0.2 * sin(t * 1.6)) * v, propio: true };
      };
    };
    /** Los de siempre aplauden, y con los cohetes levantan los brazos y brincan. */
    const festeja = (f) => (t) => { const a = arriba(t), p = aplaude(t, f), p1 = { capas: p.capas.map(([q, w]) => [q, w * (1 - a)]) }, n = floor(t * 1.65 + f), sale = (n - f) / 1.65, cae = (n + 1 - f) / 1.65; return { manos: [p1, p1], saluda: a, brazo: 0, cielo: 0.55 * a, brinca: sale > A + 1.2 && cae < min(B - 0.3, D - 0.2) ? t * 1.65 + f - n : 0, mece: 0.5 * sin(t * 2.4 + f) * (1 - 0.5 * a), propio: true }; };
    const suPapel = (q, x, z, ry, i, alto) => (q === 'halconera' ? conElHalcon(x, z, ry, alto) : HACEN[q] ?? festeja(0.3 * i));
    const estan = {}, llegan = [], lado = (q) => (dic && base.aparta?.[q]) || null, estorban = [...rodea, ...(base.rodean?.() ?? [])];
    // Los que se quedan. A los que cuidan de los tres hermanos (tres-plaza.js) no se les toca lo suyo.
    Object.entries(base.estan).forEach(([q, e], i) => {
      if (se.includes(q) || lado(q) === undefined || (dic && base.aparta?.[q] === null)) return;
      if (cocina) { estan[q] = e; estorban.push([e[0], e[1], 2.8]); return; }
      const suyo = (k === 'comereal' || k === 'sobremesa') && g.estan[q] && PUEBLO.includes(q) ? g.estan[q] : null, o = de[q]?.obj, [x, z] = para.includes(q) && o?.visible ? [o.position.x, o.position.z] : (dic && lado(q)) || pasa[q] || lado(q) || e, ry = para.includes(q) && o?.visible ? o.rotation.y : mira[q] ?? (anchos[q] && q !== 'ronda' ? tope(e[2], -0.3, 0.3) : e[2]); // los del reino, de cara a la familia
      if (q === 'ronda' && k === 'guardia') { // sigue su vuelta a la fuente, ya con las ventanas encendidas
        let a = 0, d0 = 1e9; for (let u = 0; o?.visible && u < 60; u += 0.25) { const r = enRonda(u), d = hypot(r.x - o.position.x, r.z - o.position.z); if (d < d0) [a, d0] = [u, d]; }
        const [, , , f, op] = rondando((t) => ({ luces: tope((t - a - 0.4) / 2.6), apaga: suave((t - a - D + 1.1) / 1) })), r = enRonda(a);
        estan[q] = [r.x, r.z, r.ry, (t, s) => f(t + a, s), op];
        return;
      }
      const { aire: _a, relevo: _r, ...op } = e[4] ?? {};
      estan[q] = suyo ?? [x, z, ry, suPapel(q, x, z, ry, i), op];
      if (lado(q) && !suyo) estan[q][0] = e[0], estan[q][1] = e[1];
      estorban.push([x, z, 2.35 + (anchos[q] ?? 0.3)]);
    });
    // Los de siempre que ese rato andan en lo suyo, sin que el guion los nombre, también lo celebran.
    if (k && !otra) for (const [i, q] of PUEBLO.entries()) { const s = de[q]; if (estan[q] || base.estan[q] || base.fuera?.includes(q) || se.includes(q) || !s?.casa) continue; const o = s.obj.visible ? s.obj : null, [x, z] = o ? [o.position.x, o.position.z] : [s.casa.p.x, s.casa.p.z]; estan[q] = [x, z, o ? o.rotation.y : s.casa.ry ?? 0, HACEN[q] ?? festeja(0.3 * i)]; estorban.push([x, z, 2.6]); }
    if (!k || otra) for (const [q, [x, z, ry]] of Object.entries(ellos)) estan[q] = [x, z, ry, HACEN[q] ?? festeja(q === 'osezno' ? 0.5 : 0)], estorban.push([x, z, q === 'musico' ? 3 : 2.6]);
    const quedan = [...estorban];
    // Los que llegan. Con la página abierta vienen corriendo, uno detrás de otro por cada puerta; quien ya estaba en la plaza, andando desde donde esté.
    const turno = { der: 0, izq: 0 }, portal = dic ? [[-23.6, 107.6, 2.3]] : [], M0 = mapa(portal), M = mapa([[-36, -21, 94, 98.6], ...portal]);
    en.forEach(([q, x0, z0, ry, puerta = 'der'], i) => {
      // Detrás de la iglesia salen en fila desde puntos distintos. Del otro lado esperan el paso del halcón.
      const intervalo = cocina ? { izq: 0.09, der: 1.55 }[puerta] : 0.75;
      const saleDe = cocina && puerta === 'izq' ? { ...PUERTA.izq, sigue: [[-61.2, 94.6], [-60.4, 90.4], [-60, 86.4 - 4 * turno.izq]] } : PUERTA[puerta];
      const [x, z] = [x0, z0], viene = !de[q]?.obj.visible, P1 = viene ? ruta(conGente(M, [...estorban, ...(q === 'ronda' ? [[-20.4, 108.8, 2.2], [-19.2, 105.4, 1.8]] : [])].map(([a, b, r]) => [a, b, r + (anchos[q] ?? 0) * 0.6])), null, [x, z], { entra: saleDe }) : null, espera = viene ? turno[puerta]++ * intervalo : 0, alto = viene && q === 'halconera' ? desdeAtras(P1, x, z, ry, 1.2 + espera) : null, v = viene ? corre(P1, 6.4, espera, ry, alto ? { mas: (t, s) => ({ halcon: alto.W.en(t - alto.ini - alto.t0, s) }) } : {}) : undefined;
      estan[q] = [x, z, ry, suPapel(q, x, z, ry, i, alto), { ...SUYO, aire: v }];
      if (v) llegan.push([q, v]);
      estorban.push([x, z, 2.35 + (anchos[q] ?? 0)]);
    });
    // Los que dejan su lugar, primero el que está más cerca de por donde sale. Los del reino toman el camino del castillo; los de siempre, el callejón de la ceiba.
    const donde = (q) => de[q].obj.position, cerca = (q) => (anchos[q] ? (por && !dic ? donde(q).x : -donde(q).x) : hypot(donde(q).x - SALIDAS[1].x, donde(q).z - SALIDAS[1].z)), salen = se.filter((q) => de[q]?.obj.visible && de[q].papel).sort((a, b) => cerca(a) - cerca(b)), n = [0, 0];
    const aun = otra ? Object.keys(ellos).filter((q) => de[q]?.obj.visible).map((q) => [donde(q).x, donde(q).z, 2.35]) : []; // y donde están todavía los que se quedan
    salen.forEach((q, i) => {
      const { x, z } = de[q].obj.position, suyo = Boolean(anchos[q]), w = (anchos[q] ?? 0) * 0.6, lejos = (a, b) => hypot(a - x, b - z);
      const P1 = ruta(conGente(suyo ? M : M0, [...quedan, ...aun, ...salen.slice(i + 1).map((o) => [donde(o).x, donde(o).z, 2.65 + (anchos[o] ?? 0)])].map(([a, b, r]) => [a, b, min(r + w, lejos(a, b) - 0.1)])), [x, z], null, { sale: suyo ? PUERTA[dic ? 'arbol' : por || 'camino'] : SALIDAS[1] });
      de[q].papel.vuela = corre(P1, suyo ? 6.4 : 5, 0.1 + 0.75 * n[Number(suyo)]++, 0, { alReves: true });
    });
    previa = { k, estan }; // por si detrás viene otra
    return {
      ...g, ...(k && !otra && { rodean: base.rodean }), estan, fuera: PUEBLO.filter((q) => !estan[q]), aparta: { ...base.aparta, ...Object.fromEntries(en.map(([q]) => [q, undefined])) }, lleva: () => (cocina || k === 'sobremesa' ? base.lleva?.() ?? [] : []),
      saca: () => g.saca().filter((o) => { const t = o === de.pescador?.tambor; if (t) o.visible = false; return !t; }), // el pescador sigue en su muelle, y su tambor en casa
      mueve(t) {
        g.mueve(t);
        // Cada quien empieza lo suyo al llegar.
        for (const [q, e] of Object.entries(estan)) { const s = de[q], o = s?.obj, [x, z] = (dic && !en.some((y) => y[0] === q) && base.aparta?.[q]) || e; if (desde[q] === undefined && o?.visible && t >= 0 && (q === 'ronda' && k === 'guardia' || hypot(o.position.x - x, o.position.z - z) < 0.2)) desde[q] = t; }
        // Ya en su sitio, al acabar se va andando, como todos.
        for (const [q, v] of llegan) { const s = de[q]; if (s.papel?.vuela === v && s.hace === s.papel.hace) s.papel.vuela = undefined; }
      },
    };
  }
  return { apunta, meta };
}
/** Tres vueltas del halcón, de la más larga a la más corta: [por dónde, a cuántos metros por segundo]. Siempre hacia el centro de la plaza, por encima de los faroles. */
const VUELTAS = (x, z) => [[7, 5.6, 9, 5], [4.2, 6, 7.4, 5], [2.3, 6.4, 5.4, 4]].map(([R, vel, y, n]) => { const l = x < -36 ? -1 : 1, cx = x - l * R * 0.9, cz = mezcla(z, 105, 0.6); return [Array.from({ length: n }, (_, i) => { const a = l * (PI / 2 - 0.6 - (i * 4.7) / (n - 1)); return [cx + R * sin(a), PISO + y + 0.5 * sin(i * 1.3), cz + min(R * 0.8, 4.2) * cos(a)]; }), vel]; });
/** Quien llega corriendo suelta el halcón al salir: él sube por encima de las casas, da su vuelta y se posa en el puño cuando ella ya está en su sitio. `t0`: en qué segundo de la fiesta lo suelta. */
const desdeAtras = (P1, x, z, ry, t0) => {
  const [[ax, az], [bx, bz]] = P1, d = { p: [x, PISO, z], ry, alto: TALLA.halconera }, F = enMundo([-49, 56, 14], { p: [ax, suelo(ax, az), az], ry: atan2(bx - ax, bz - az), alto: TALLA.halconera });
  return { t0, W: vuelo(d, VUELTAS(x, z)[1][0], 6.6, [F, [F[0], F[1] + 3.4, F[2] + 0.8], [mezcla(F[0], x, 0.25), PISO + 11, F[2] + 6]]) };
};
