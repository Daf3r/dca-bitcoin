// (848) Los diez en las fechas del pueblo. Toman el turno de los de siempre: el mismo sitio y el mismo papel, que ya se sabe que ahí nadie tapa ni roza a nadie, y encima lo suyo de la costa. Así no hay más osos que
// antes. La panadera, la abuela, la maestra de su día, el cartero del suyo y los oseznos se quedan con los papeles que son de ellos. Al desfile, a la calabiuza, a la playa, a las palmas, al concurso y al circo no va ninguno: traen su propia gente.
// Jueves y Viernes Santo y el 1 y 2 de noviembre, solo acompañan: con las manos juntas, sin caracol ni música.
import { EN_MANO_ANO as M } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { EN_MANO } from './enseres.js';
import * as F from './cosas-fechas.js';
import { MAR } from './piezas-mar.js';
import { vecinosEn } from '../plaza-lugares.js';
import { paso } from './util.js';

const { floor, max, sin } = Math;
/** El segundo en que el del caracol empieza a llevárselo a la boca, en la vuelta de sus dos gestos (gestos-arrecife.js: `G1`). */
const SOPLA_A = 1;
/** Cuánto está soplando en el segundo `v` de su vuelta: mientras sopla no alza la cara, o la boquilla le quedaba bajo la barbilla. */
const sopla = (v) => entre(v, 0.2, 1, 6, 7);
/** El hueso de la patita izquierda; el siguiente es el de la derecha (osos.js). */
const MANO_I = 11;
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
/** La patita derecha en alto, con lo que se enseña por fuera de la mejilla. */
const ENSENA = { en: [37, 62, 27], dedos: [0.05, 0.75, 0.65], palma: [-0.55, 0, 0.8], polo: [46, 36, 2] };
/** La mano en la frente, para ver lejos o saludar a quien desfila. */
const FRENTE = { en: [35, 73, 21], dedos: [-0.85, 0.35, 0.3], palma: [-0.2, -0.75, 0.6], polo: [48, 50, 2] };

/** @param {any} c las manos del motor (momentos.js: `suma`) y lo que ya tienen los ratos de todos los días (guiones-arrecife.js) */
export function fiestas({ G, GUION, invita, vecino, TALLA, lleva, cinne, cosas, de, hoy, reloj, P, suya, enSuPuesto, SUYO, oficio, sonrie, aplaude, reza, brinco }) {
  const R = {};
  let festejan = false;
  const llega = (qs) => { for (const q of qs) invita(q, { alto: TALLA[q], arma: vecino }); };
  /**
   * Lo que llevaba en la mano el que se fue, en la de quien toma su turno. Cada quien tiene la patita girada a su modo cuando descansa: se deshace el giro de uno y se pone el del otro, y queda tan a plomo como estaba.
   */
  const pasa = (o, viejo, nuevo) => {
    const i = de[viejo].huesos.findIndex((h) => h === o.parent);
    if (i < 0) return null;
    return cinne(nuevo, `de ${viejo} ${o.uuid}`, i, () => {
      const c = o.clone();
      if (i === MANO_I || i === MANO_I + 1) { const l = i - MANO_I, q = de[nuevo].anima.giroDe(l, V.junta).clone().invert().multiply(de[viejo].anima.giroDe(l, V.junta)); c.position.applyQuaternion(q); c.quaternion.premultiply(q); }
      return c;
    });
  };
  /**
   * `turnan`: { viejo: nuevo }. `mas(g, dato)` le suma a la fecha lo que traiga: `estan`, `fuera`, `saca`, `lleva`, `mueve`; si devuelve nulo, ese día se queda como siempre.
   * Lo de `estan` manda sobre el papel que hereda: ahí va el gesto propio, o el sitio, si necesita otro.
   */
  const con = (ks, turnan = {}, mas = () => ({})) => {
    for (const k of ks.split(' ')) {
      const antes = GUION[k];
      if (!antes) continue;
      R[k] = (dato, cocina) => {
        const g = antes(dato, cocina), m = mas(g, dato);
        if (!m) return g;
        // En un cumpleaños, a quien sopla las velas nadie le toma el turno.
        const van = Object.entries(m.turnan ?? turnan).filter(([v]) => g.estan[v] && v !== dato), nuevos = [...new Set([...van.map(([, n]) => n), ...Object.keys(m.estan ?? {}).filter((q) => TALLA[q])])], estan = { ...g.estan };
        llega(nuevos);
        for (const [v, n] of van) { estan[n] = estan[v]; delete estan[v]; }
        for (const [q, e] of Object.entries(m.estan ?? {})) estan[q] = typeof e === 'function' ? e(estan[q]) : e;
        const une = (n) => (m[n] ? (...a) => { g[n]?.(...a); m[n](...a); } : g[n]), seVan = new Set([...van.map(([v]) => v), ...(m.fuera ?? [])]);
        for (const q of m.fuera ?? []) delete estan[q];
        return Object.assign(Object.create(g), {
          estan, fuera: [...(g.fuera ?? []), ...seVan], saca: () => [...(g.saca?.() ?? []), ...(m.saca?.() ?? [])],
          lleva: () => { const l = [], suyo = Object.fromEntries(van.filter(([, n]) => !m.manosLibres?.includes(n))); for (const o of g.lleva?.() ?? []) { const v = Object.keys(de).find((q) => seVan.has(q) && de[q].huesos.includes(o.parent)); if (!v) l.push(o); else if (suyo[v]) l.push(pasa(o, v, suyo[v])); } return [...l.filter(Boolean), ...(m.lleva?.() ?? [])]; },
          mueve: une('mueve'), remata: une('remata'), aparta: { ...g.aparta, ...m.aparta },
        });
      };
    }
  };
  /** El mismo papel, un poco a un lado: donde la visera, el ala, el lazo o un osezno que brinca le tapaban la cara a alguien (859: `caras.mjs`). */
  const corre = (dx) => ([x, ...r]) => [x + dx, ...r];
  /** El mismo sitio, con otro papel. */
  const hace = (gesto, op) => ([x, z, ry, , de1]) => [x, z, ry, gesto, op ?? de1 ?? {}];

  // ── Lo que hacen ──
  /** Ofrece lo que trae entre las dos patitas: lo acerca, espera y lo recoge. */
  const ofrece2 = (f = 0, gira = 0) => (t) => { const u = ciclo(t + f, 9), k = entre(u, 1, 2.1, 5.6, 6.8); return { manos: [V.caja, V.caja], baja: 0.05 + 0.3 * k, gira: gira * (0.35 + 0.65 * k), ladea: 0.05 * sin(t * 0.8 + f) * (1 - k), cielo: 0.1 * entre(u, 6.8, 7.4, 8.2, 8.8), mece: 0.3 * sin(t * 1.2 + f) * (1 - 0.6 * k) }; };
  /** Enseña con la derecha lo que trae, y lo baja al pecho para verlo. */
  const ensena = (f = 0, gira = 0) => (t) => { const k = entre(ciclo(t + f, 10), 0.8, 2, 6, 7.4); return { manos: [V.junta, [V.caja, ENSENA, k]], cielo: 0.16 * k, gira: gira * k - 0.12 * (1 - k), baja: 0.16 * (1 - k), mece: 0.35 * sin(t * 1.2 + f) }; };
  const barre = () => ({ manos: [V.escobaB, V.escobaA], barre: 1, baja: 0.3 });
  /** Con la banderita: la ondea, y cuando pasa alguien se lleva la otra mano a la frente. */
  const conBanderita = (f = 0, gira = 0) => (t) => { const k = entre(ciclo(t + f, 11), 5.4, 6.2, 9.2, 10.2), w = 0.5 + 0.5 * sin(t * 4.6 + f); return { manos: [{ capas: [[V.junta, 1 - k], [FRENTE, k]] }, [V.vara, V.brindis, 0.35 * w * (1 - k)]], cielo: 0.1 * k, gira, mece: 0.4 * sin(t * 1.6 + f) * (1 - 0.7 * k) }; };
  /** Aplaude y, del gusto, brinca. */
  const anima = (f = 0, gira = 0) => (t) => { const u = ciclo(t + f, 9), a = aplaude(f, gira)(t), b = brinco(u, 6, 7.9), k = entre(u, 5.2, 6.1, 7.8, 8.8); return { ...a, saluda: k, brazo: 0, brinca: b, cielo: 0.25 * k }; };
  const ramo = (q, ...c) => lleva(q, `ramo ${c[0]}`, 1, M.ramo(...c), V.caja);
  /** Los dos medios cocos: tres toques y uno al aire, al compás de la guitarra. */
  const cocos = (t) => { const p = ciclo(t * 2.6 / Math.PI, 2) / 2, k = 1 - max(...[0, 0.25, 0.5].map((d) => { const w = (((p - d) % 1) + 1) % 1; return 1 - paso(0, 0.12, Math.min(w, 1 - w)); })); return { manos: [[V.junta, V.abre, 0.3 * k], [V.junta, V.abre, 0.3 * k]], mece: sin(t * 2.6), cielo: 0.08 + 0.06 * sin(t * 1.3), gira: 0.12 * sin(t * 0.65) }; };
  const mediosCocos = (q) => [0, 1].map((l) => lleva(q, 'medio coco', l, F.medioCoco, V.junta));

  // ── Navidad y fin de año ──
  // La fila de la posada es la de siempre; quien cuida los nidos les alumbra la vuelta con su farol.
  con('posada', {}, () => ({ estan: { nidera: [-20.4, 104.3, -0.5, (t) => ({ mece: 0.5 * sin(t * 1.5), cielo: 0.06, gira: -0.14 + 0.12 * sin(t * 0.4) }), SUYO] } }));
  // El 24, los tamales van en hoja y con leche de coco: la de los cocos abre uno tras otro junto a la olla, y el lanchero llega con el pescado de la noche.
  con('tamales', { cartero: 'lanchero' }, () => ({
    fuera: ['maestra', 'musico'], manosLibres: ['lanchero'],
    estan: { coquera: enSuPuesto('coquera', -0.1), lanchero: ([x, z]) => [x + 0.9, z + 0.3, 0.05, (t) => { const k = entre(ciclo(t, 9), 0.8, 1.8, 5.6, 6.8); return { manos: [[V.junta, V.abre, 0.7 * k], [V.vaso, V.brindis, 0.75 * k]], gira: -0.28 * k - 0.1, mece: 0.35 * sin(t * 1.2) }; }] },
    saca: () => [suya('coquera')], lleva: () => [lleva('lanchero', 'pescado', 1, P.pescado, V.vaso)],
  }));
  // (A la mesa no va quien cuida las tortugas: con esa ala le tapa la cara al de al lado.)
  con('cena', { globero: 'nidera', pescador: 'lanchero' });
  con('recalentado', { pescador: 'lanchero' });
  con('compras', { maestra: 'redera' });
  // El 25, el de la tabla amaneció con una nueva, todavía con su moño.
  const ALLI = [-42.6, 108.4, 0.35];
  con('estrena', { cartero: 'lanchero' }, () => ({
    fuera: ['maestra', 'musico'], estan: { surfito: [...ALLI, oficio(0.05), SUYO], lanchero: ([, z, ry, h, op]) => [-27.0, z, ry, h, op] },
    saca: () => [suya('surfito', ALLI), P.monoDeTabla(ALLI)],
  }));
  // Se barre el año: el lanchero con la escoba. El 31 la de los cocos los atiende desde su puesto; el 1, la redera junta con el salabre los papelillos de los cohetes.
  con('limpia', { cartero: 'lanchero' }, () => {
    const uno = String(hoy().hoy).slice(5) === '01-01';
    return { turnan: uno ? { cartero: 'redera' } : { cartero: 'lanchero' }, manosLibres: ['redera'], fuera: ['maestra', 'musico'], estan: uno ? { redera: hace(barre) } : { coquera: enSuPuesto('coquera', -0.1) }, saca: () => (uno ? [] : [suya('coquera')]), lleva: () => (uno ? [lleva('redera', 'salabre', 1, F.salabre, V.escobaA)] : []) };
  });
  // Las doce uvas son las de siempre. A la última suena el caracol: en la costa, el año entra así. Quien lo toca no come: espera con él en las manos.
  con('finde', { pescador: 'caracolero' }, () => {
    let u = -999;
    const espera = sonrie(2, -0.2);
    return {
      manosLibres: ['caracolero'],
      mueve: (t) => {
        u = reloj(t);
        // La chispa era de quien no vino: su punta no chisporrotea en el aire.
        lleva('pescador', 'chispa', 1, EN_MANO.chispa, V.chispa).children[0].userData.punta.position.y = -9e3;
      },
      estan: { caracolero: [-25.3, 101.2, -0.45, (t, s) => { const k = paso(35.6, 36.6, u); s.huesos[0].userData.suena = SOPLA_A + u - 35.8; return { ...(k ? {} : { manos: [null, null] }), cielo: (0.1 + 0.2 * k * entre(u, 41, 42.4, 60, 64)) * (1 - sopla(SOPLA_A + u - 35.8)), mece: 0.3 * sin(t * 1.3), gira: espera(t).gira * (1 - k) }; }, SUYO] },
    };
  });
  // El 6 de enero se guarda la Navidad: el lanchero carga las cajas.
  con('guarda', { cartero: 'lanchero' }, () => ({ fuera: ['musico'] }));

  // ── De enero a julio ──
  // Los tres cubos de luz: el del vidrio de mar los mira al trasluz.
  con('genesis', { cartero: 'vidriero' }, () => ({ estan: { abuela: corre(-0.7), vidriero: hace(oficio(0.1), SUYO) } }));
  con('abuelos', { maestra: 'cuidadora', cartero: 'lanchero' }, () => ({ estan: { osezno: corre(-1.3), pescador: corre(-0.2), cuidadora: hace(ofrece2(1, 0.25)) }, lleva: () => [lleva('cuidadora', 'cocadas', 1, F.cocadas, V.caja)] }));
  con('cafe', { cartero: 'lanchero', maestra: 'cuidadora' }, () => ({ fuera: ['globero'] }));
  // El Día de la Amistad: bailan la buza y el lanchero, y el del vidrio trae un corazón que le regaló el mar.
  con('amistad', { maestra: 'buza', cartero: 'lanchero', globero: 'vidriero' }, () => ({ estan: { vidriero: [-22.4, 104.4, -0.3, ensena(0, -0.05)] }, lleva: () => [lleva('vidriero', 'corazon', 1, () => F.corazon(), V.caja)] }));
  // La boda, con el caracol: se toca cuando dos se casan.
  con('boda', { maestra: 'caracolero', cartero: 'redera' }, () => ({ estan: { caracolero: hace(oficio(0.05), SUYO), redera: ([, , , h, op]) => [-43.5, 107.3, 0.6, h, op] } }));
  con('inaugura', { cartero: 'lanchero', maestra: 'cuidadora' });
  // (850) Los tres que miran a la iglesia de lado llevan la palma en la otra mano: en la de siempre les cruzaba la cara.
  con('ramos', { cartero: 'coquera', globero: 'redera' }, (g) => {
    const DE_LADO = ['panadera', 'cartero', 'globero'], otra = (f) => (...a) => { const r = f(...a); return { ...r, manos: [...r.manos].reverse() }; };
    for (const q of DE_LADO) g.estan[q] = g.estan[q].map((x, i) => (i === 3 ? otra(x) : x));
    g.lleva = () => ['abuela', 'osezna', 'osezno', 'maestra', ...DE_LADO].map((q) => lleva(q, 'palma', DE_LADO.includes(q) ? 0 : 1, M.palma, V.vara));
    return {};
  });
  con('silencio', { cartero: 'cuidadora', panadera: 'nidera' });
  // Los libros: el que siembra coral lee sentado en su silencio, y la buza enseña lo que encontró en el suyo.
  con('lectura', { cartero: 'buza' }, () => ({ fuera: ['musico', 'globero'], estan: { coralero: [-26.4, 105.4, -0.55, (t) => { const k = entre(ciclo(t, 13), 8.6, 9.4, 11.4, 12.3); return { manos: [V.libroA, V.libroB], baja: 0.2 * (1 - k), cielo: 0.16 * k, gira: 0.14 * sin(t * 0.7) * (1 - k), mece: 0.25 * sin(t * 0.9) }; }] }, lleva: () => [lleva('coralero', 'libro', 1, M.libro, V.libroB)] }));
  // La cruz de mayo se viste de frutas: cocos de la costa.
  // (857) La maestra y la de los cocos, un paso a la derecha: las palmas de la cruz les rozaban la oreja.
  con('cruz', { cartero: 'coquera', panadera: 'redera' }, () => ({ estan: { maestra: corre(0.75), coquera: ([x, z, ry]) => [x + 0.45, z + 0.3, ry, (t) => ({ ...reza(2)(t), manos: [V.junta, [V.caja, V.recibe, 0.8 * entre(ciclo(t, 12), 2, 3.2, 7, 8.4)]] })] }, lleva: () => [lleva('coquera', 'coco', 1, () => P.coco(MAR.miel), V.caja)] }));
  con('mananitas', { cartero: 'surfito', panadera: 'cuidadora' }, () => ({ estan: { surfito: ([x, z, ry]) => [x, z + 0.6, ry, ofrece1(1)] }, lleva: () => [ramo('surfito', MAR.coral, '#fff1dc', MAR.miel)] }));
  // La visera y el lazo ocupan más que la gorra y el moño: en la mesa se abren un poco, para que ningún vaso le quede a otro en la cara.
  con('almuerzo', { cartero: 'lanchero', maestra: 'redera' }, () => ({ estan: { abuela: corre(-0.1), panadera: corre(-0.2), lanchero: corre(0.2), redera: corre(0.75) } }));
  con('pizza', { cartero: 'lanchero', globero: 'buza' });
  // El Día del Padre: el lanchero le enseña un nudo al de la tabla. Cada quien, con su mecate.
  con('padre', { globero: 'lanchero', maestra: 'surfito' }, () => {
    const C = 14, nudo = (t) => { const u = ciclo(t, C), jala = entre(u, 1, 1.8, 5.2, 6), w = sin(t * 3.1) * jala; return { manos: [V.caja, V.caja], baja: 0.22 + 0.14 * jala, ladea: 0.05 * w, gira: 0.18 + 0.3 * entre(u, 6.2, 7, 11.6, 12.6), cielo: 0.06 * entre(u, 6.2, 7, 11.6, 12.6), mece: 0.45 * w }; };
    const aprende = (t) => { const u = ciclo(t, C), ve = 1 - entre(u, 6.4, 7.4, 12, 13), w = sin(t * 3.4) * (1 - ve); return { manos: [V.caja, V.caja], baja: 0.12 + 0.3 * (1 - ve), gira: -0.42 * ve, cielo: 0.2 * ve, ladea: 0.06 * w, mece: 0.3 * sin(t * 1.3) * ve + 0.4 * w, brinca: brinco(u, 12.2, 13.5) }; };
    return { estan: { lanchero: [-26.6, 103.1, 0.25, nudo], surfito: [-23.6, 105.0, -0.62, aprende] }, lleva: () => [lleva('lanchero', 'mecate', 1, () => F.mecate(), V.caja), lleva('surfito', 'mecate', 1, () => F.mecate(true), V.caja)] };
  });
  // El árbol: el que siembra coral trae un mangle, que es el árbol de aquí.
  con('arbol', { maestra: 'coralero', abuela: 'cuidadora' }, () => ({ estan: { osezno: ([x, z, ...r]) => [x + 1.9, z - 0.5, ...r], cuidadora: corre(-0.7), coralero: ([x, z, ry]) => [x - 0.7, z, ry, ofrece2(0, 0.25)] }, lleva: () => [lleva('coralero', 'mangle', 1, F.mangle, V.caja)] }));
  con('maestro', { cartero: 'buza', abuela: 'cuidadora' }, () => ({ estan: { panadera: [-32.1, 99, -0.1, aplaude(2.4)] } }));
  con('mangos', { cartero: 'lanchero' }, () => ({ estan: { maestra: corre(-0.6) } }));
  con('atolada', { cartero: 'cuidadora' });
  // (859) El de la tabla es bajito: donde brinca el cartero, el osezno lo tapaba todo el partido. Brinca entre los dos que se pasan la pelota.
  con('mejenga', { cartero: 'surfito' }, () => ({ estan: { surfito: ([, , ...r]) => [-34.9, 102.9, ...r] } }));

  // ── De agosto a diciembre ──
  con('adorna', { cartero: 'lanchero', panadera: 'redera' }, () => ({ fuera: ['musico', 'maestra'], estan: { redera: corre(-0.7), vidriero: [-21.6, 104.2, -0.35, oficio(-0.1), SUYO] } }));
  con('elotes', { cartero: 'lanchero', maestra: 'coquera' });
  con('baile', { maestra: 'buza', cartero: 'lanchero', globero: 'coquera' }, () => ({ manosLibres: ['coquera'], estan: { abuela: [-22.2, 103.4, -0.5, aplaude(0)], coquera: hace(cocos, {}) }, lleva: () => mediosCocos('coquera') }));
  con('moneda', { maestra: 'vidriero', cartero: 'lanchero' }, () => ({ fuera: ['globero'], estan: { vidriero: ([x, , ry]) => [x + 2.6, 102.2, ry, oficio(-0.1), SUYO] } }));
  // Los farolitos de Ahuachapán: el lanchero cuelga el de la estrella, y quien cuida los nidos trae el suyo, rojo, que no asusta a las crías.
  con('ahuachapan', { cartero: 'lanchero' }, () => ({ estan: { nidera: [-25.4, 104.4, -0.4, oficio(-0.1), SUYO] } }));
  con('antorcha', { globero: 'surfito' }, () => ({ estan: { surfito: ([x, z, ry]) => [x, z + 0.4, ry, anima(0, -0.05)], coralero: [-43.2, 109.2, 0.5, conBanderita(2)] }, lleva: () => [lleva('coralero', 'banderita', 1, M.banderita(), V.vara)] }));
  con('farolitos', { cartero: 'lanchero', panadera: 'vidriero', globero: 'nidera' }, () => ({ manosLibres: ['vidriero'], estan: { nidera: hace(oficio(-0.1), SUYO) }, lleva: () => [lleva('vidriero', 'farol de botella', 1, (l) => F.farolDeBotella('#5fd6c0', l), V.vara)] }));
  // (857) El de los corales, un paso a la derecha: la banderita del osezno le tapaba la cara.
  con('patria', { cartero: 'lanchero', maestra: 'coralero' }, () => ({ estan: { coralero: corre(0.95) } }));
  // El Día del Niño: el lanchero amarra la piñata con nudo marinero, y la redera lleva el salabre por si llueven dulces.
  con('cuelga', { cartero: 'lanchero' }, () => ({ fuera: ['maestra', 'musico'], estan: { osezno: corre(0.9), panadera: [-31.0, 100.2, -0.2, aplaude(1.2)], surfito: [-41.2, 104.6, 0.45, anima(2, 0.1)] } }));
  con('pinata', { cartero: 'redera', maestra: 'coquera' });
  con('dulces', { cartero: 'coquera', maestra: 'surfito' }, () => ({ estan: { coquera: hace(ofrece2(0, 0)) }, lleva: () => [lleva('coquera', 'cocadas', 1, F.cocadas, V.caja)] }));
  // El correo de la costa llega por el mar: una botella con su mensaje.
  con('cartas', { maestra: 'buza' }, () => ({ fuera: ['musico', 'globero'], manosLibres: ['buza'], estan: { buza: [-26.4, 103.2, -0.15, ofrece2(1, 0.05)] }, lleva: () => [lleva('buza', 'botella', 1, F.botella, V.caja)] }));
  con('difuntos', { maestra: 'cuidadora', cartero: 'redera' }, () => ({ fuera: ['musico', 'globero'] }));
  con('velitas', { maestra: 'nidera', cartero: 'lanchero' }, () => ({ fuera: ['musico'] }));
  con('musicos', { maestra: 'buza', cartero: 'lanchero', abuela: 'coquera' }, () => ({ estan: { coquera: ([, , ry]) => [-43.4, 101.4, ry, cocos] }, lleva: () => mediosCocos('coquera') }));
  con('cumple', { cartero: 'lanchero', maestra: 'nidera', globero: 'buza' });
  // La fiesta de una meta. La rueda, la música y el chocolate son los de siempre; el turno de cuatro lo toman ellos: los que ya andaban por la plaza y, si faltan, quienes llegan. El del caracol sopla
  // cuando salen los cohetes y después sube la flecha de su tablita: subió la marea. Con la cocina puesta, o si la fiesta empezó sin ellos, se queda como estaba.
  con('meta', {}, (g, dato) => {
    if (g.cocina || (!festejan && cosas.get('papelillos')?.visible)) return festejan = false, null;
    festejan = true;
    const D = { campamento: 24, millon: 24, intermedia: 6 }[dato] ?? 12, SOPLA = D === 24 ? 2.4 : D === 12 ? 2.9 : 0.2, RUEDA = ['lanchero', 'redera', 'buza', 'coquera', 'nidera', 'vidriero', 'cuidadora'];
    const van = [...RUEDA.filter((q) => de[q]?.obj.visible), ...RUEDA.filter((q) => !de[q]?.obj.visible)].slice(0, 3).sort((a, b) => (de[a]?.obj.visible && de[b]?.obj.visible ? de[a].obj.position.x - de[b].obj.position.x : 0)), copa = (q) => lleva(q, 'copa', 1, EN_MANO.copa, V.vaso);
    return {
      turnan: { cartero: van[0], maestra: van[1], globero: van[2], pescador: 'caracolero' }, manosLibres: [...van, 'caracolero'],
      estan: { caracolero: ([x, z, ry]) => [x, z, ry, (t, s) => { s.huesos[0].userData.suena = SOPLA_A + t - SOPLA; const a = entre(t, D / 2, D / 2 + 1, D - 1.4, D - 0.4); return { cielo: (0.12 + 0.2 * a) * (1 - sopla((SOPLA_A + t - SOPLA) % 15)), mece: 0.35 * sin(t * 2.4), gira: 0.06 * sin(t * 1.2), propio: true }; }, SUYO] },
      lleva: () => van.map(copa), mueve: () => { const hay = lleva('cartero', 'copa', 1, EN_MANO.copa, V.vaso).visible; for (const q of van) copa(q).visible = hay; },
    };
  });
  // Con los hermanos en la plaza no hay rueda: nadie se mueve y cada quien celebra en su sitio, con lo suyo, sin pasarles por encima. Los que ya tenían su gesto (tres-plaza.js) lo conservan.
  const enRueda = R.meta, PLANTADOS = ['redera', 'coquera', 'nidera'], DONDE = { reparten: 'correo', comen: 'almuerzoplaya', siestaTres: 'siestaplaya' };
  R.meta = (dato, cocina) => {
    if (!cocina && vecinosEn(hoy().turno)) return GUION.meta(dato); // (941) los cinco en lo suyo, en medio de la plaza: la de tres-plaza.js
    const r = !cocina && (festejan || !cosas.get('papelillos')?.visible) && G[DONDE[hoy().turno]]?.();
    if (!r) return enRueda(dato, cocina);
    festejan = true;
    llega(Object.keys(r.estan).filter((q) => TALLA[q]));
    const g = GUION.meta(dato), estan = Object.fromEntries(Object.entries(r.estan).map(([q, e], i) => [q, g.estan[q] && Math.hypot(g.estan[q][0] - e[0], g.estan[q][1] - e[1]) < 0.3 ? g.estan[q] : [e[0], e[1], e[2], q === 'caracolero' ? despierta(e[3]) : alegre(e[3], i, !e[4]?.suyo ? 0 : PLANTADOS.includes(q) ? 2 : 1), q === 'caracolero' ? SUYO : e[4]]]));
    return {
      ...r, estan, campana: g.campana, cohetes: g.cohetes, saca: () => [...new Set([...g.saca(), ...(r.saca?.() ?? [])])],
      mueve(t) { r.mueve?.(t); g.mueve(t); for (const q of ['abuela', 'panadera', 'cartero', 'maestra', 'globero']) lleva(q, 'copa', 1, EN_MANO.copa, V.vaso).visible = false; }, // (cada quien tiene las manos ocupadas)
    };
  };
  con('domingo', { cartero: 'redera' });
  con('telescopio', { cartero: 'caracolero' });
  con('globos', { cartero: 'coralero' }, () => ({ estan: { maestra: corre(-0.8) } }));
  con('fotografo', { cartero: 'lanchero', maestra: 'buza' });
  return R;

  /** Celebra sin moverse del sitio, encima de lo que hacía. Con las manos libres, los brazos arriba y brinquitos; con lo suyo en la mano (`suyo`: 1), lo alza y brinca; quien está plantado con su carretón o su red (2) se mece y mira los cohetes. */
  function alegre(hace, i, suyo) {
    const f = (i % 4) * 0.23;
    return (t, s) => {
      const h = hace?.(t, s) ?? {}, k = paso(0.5 + f, 1.4 + f, t), alza = k * (0.78 + 0.22 * sin(t * 5 + i * 2));
      return { ...h, ...(!suyo && { manos: [0, 1].map((l) => ({ capas: [...(h.manos?.[l]?.capas ?? []).map(([q, w]) => [q, w * (1 - k)]), [V.sube, alza]].filter(([, w]) => w > 0.01) })), }), brinca: suyo < 2 && t > 1.4 + f ? brinco(ciclo(t - 1.4 - f, 3.4), 0, 1.9) : 0, saluda: suyo === 1 ? 0.8 * entre(ciclo(t - 1.2 - f, 6), 0, 0.8, 3.8, 4.8) * (t > 1.2 + f ? 1 : 0) : 0, baja: (h.baja ?? 0) * (1 - k), prepara: (h.prepara ?? 0) * (1 - k), cielo: (h.cielo ?? 0) * (1 - k) + 0.32 * k, mece: (h.mece ?? 0) * (1 - k) + 0.75 * k * sin(t * 2.4 + i) };
    };
  }
  /** El del caracol, que dormitaba: abre los ojos con la campana y sopla. */
  function despierta(hace) {
    return (t, s) => { const h = hace?.(t, s) ?? {}, k = paso(0.3, 1.3, t); s.huesos[0].userData.suena = SOPLA_A + t - 2.4; return { ...h, manos: k < 1 ? h.manos : undefined, duerme: (h.duerme ?? 0) * (1 - k), baja: (h.baja ?? 0) * (1 - k), ladea: (h.ladea ?? 0) * (1 - k), mece: (h.mece ?? 0) * (1 - k) + 0.35 * k * sin(t * 2.4) }; };
  }
  /** Con una sola flor o un ramito: lo levanta hacia quien se lo trae. */
  function ofrece1(f = 0) { return (t) => { const k = entre(ciclo(t + f, 8), 1, 1.9, 5, 6); return { manos: [V.junta, [V.caja, V.brindis, 0.45 * k]], cielo: 0.15 * k, mece: 0.45 * sin(t * 1.5 + f) }; }; }
}
