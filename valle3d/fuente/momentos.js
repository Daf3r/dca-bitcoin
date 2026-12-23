// Los momentos de la plaza. Aquí está el motor y los guiones de la Navidad: la posada, la cena, la misa de gallo, las doce, los estrenos, la
// limpieza y el día en que se guarda; los del resto del año van en guiones.js. La app ya sabe qué toca a cada hora (`data-turno`, cielo.js); aquí se dice quién está en cada uno, dónde y qué hace. Fuera de
// estos ratos, cada osito vuelve a lo suyo.
import * as T from 'three';
import { cajones, chisporroteo, EN_MANO, escalera, mesa, olla, pelota, puertaAbierta, reyes, trencito } from './enseres.js';
import { TOMA } from './gestos.js';
import { delAnio, MOMENTO_ANO } from './guiones.js';
import { ARBOL, NACE } from './navidad.js';
import { PISO } from './pueblo.js';
import { mezcla, paso, tope } from './util.js';

const ROJO = '#e0493c', ORO = '#ffc53a', VERDE = '#3fae6a', AZUL = '#4a97ea', V = TOMA;
/** De un turno de la app, el momento que se ve aquí. */
export const MOMENTO = {
  'tp-posada': 'posada', posada: 'posada', 'nb-cena': 'cena', 'f31-cena': 'cena', 'nb-misa': 'misa', 'f31-espera': 'espera', 'nb-doce': 'doce', 'f31-doce': 'doce',
  'nb-tamales': 'tamales', 'nb-compras': 'compras', 'f31-limpia': 'limpia', 'n25-polvora': 'limpia', 'e1-barre': 'limpia', 'n25-estrena': 'estrena', 'n25-recalentado': 'recalentado', 'e6-guarda': 'guarda',
  ...MOMENTO_ANO,
};
const curva = (l) => new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, PISO, z)), true, 'centripetal');
/** Hasta dónde llega lo que se repite: [cuánto lleva del ciclo, en qué vuelta va]. */
const ciclo = (t, c) => { const k = Math.floor(t / c); return [t - k * c, k]; };
const gira = (a, b, k) => { let d = (b - a) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return a + d * k; };

/** @param {any} gente lo que devuelve `vida()` */
export function momentos(gente, foto = false) {
  const G = new T.Group(), de = Object.fromEntries(gente.todos.map((s) => [s.quien, s])), chis = chisporroteo(5), luz = new T.Vector4(0, -99, 0, 1), cosas = new Map(), enMano = new Map(), brasas = [];
  G.add(chis);
  /** Un enser de la plaza: se arma la primera vez y luego se enseña o se guarda. */
  const pieza = (k, hace, x = 0, y = PISO, z = 0, ry = 0) => {
    if (!cosas.has(k)) {
      const o = hace();
      o.position.set(x, y, z);
      o.rotation.y = ry;
      cosas.set(k, o);
      G.add(o);
    }
    return cosas.get(k);
  };
  /** Un invitado con su traje completo; se cose la primera vez. */
  const invita = (quien, op) => { de[quien] ??= gente.suma(quien, op); };
  /** Algo en la mano de un osito. */
  const lleva = (quien, k, lado, hace, toma) => {
    const c = `${quien} ${k} ${lado}`;
    if (!enMano.has(c)) enMano.set(c, de[quien].da(lado, hace(lado ? 1 : -1), toma));
    return enMano.get(c);
  };
  const farolito = (q, color, lado = 1) => lleva(q, 'farolito', lado, (l) => EN_MANO.farolito(color, l), V.vara);
  const chispa = (q, lado = 1) => { const o = lleva(q, 'chispa', lado, EN_MANO.chispa, V.chispa); brasas.push(o.children[0].userData.punta); return o; };
  const mano = (d, i) => [i ?? null, d ?? null];

  // ── La posada: dan la vuelta a la plaza en fila y se paran a cantar frente a la panadería ──
  const RUTA = curva([[-34, 102.4], [-28, 102.4], [-24, 103.4], [-25.6, 105.3], [-30, 107], [-36.5, 108.2], [-42, 109.6], [-47.4, 110.2], [-52, 107.6], [-52.2, 102.8], [-48.6, 99.9], [-42.6, 100.6], [-38.4, 101.9]]), LARGO = RUTA.getLength(), ANDA = LARGO / 1.75, CANTA = 24, VUELTA = ANDA + CANTA;
  const CORO = { maestra: [-29.8, 100.0, -0.95], maria: [-35.3, 101.9, 0.22], jose: [-32.7, 102.1, -0.2], abuela: [-37.8, 99.7, 0.85], cartero: [-38.7, 103.0, 0.95], globero: [-29.6, 104.5, -1.0], musico: [-41.0, 101.7, 0.8] };
  const FILA = ['maestra', 'maria', 'jose', 'abuela', 'cartero', 'globero', 'musico'];
  const enFila = (t0, s) => {
    const i = FILA.indexOf(s.quien), [u] = ciclo(t0 + 3, VUELTA), D = u - CANTA, coro = CORO[s.quien], sep = 2.15;
    // Cada uno sale cuando le toca y llega cuando le toca: la fila se deshace en el coro y se vuelve a formar.
    const sale = i * 1.15, v = LARGO / (ANDA - (FILA.length - 1) * 1.15 - 1), d = tope((D - sale) * v, 0, LARGO), en = d / LARGO, junto = 1 - paso(0, 3.4, d) * (1 - paso(LARGO - 4.5, LARGO - 0.2, d));
    const p = RUTA.getPointAt(en % 1), q = RUTA.getTangentAt(en % 1), anda = d > 0.01 && d < LARGO - 0.01 ? paso(0, 0.8, d) * (1 - paso(LARGO - 0.8, LARGO, d)) : 0;
    s.obj.position.set(mezcla(p.x, coro[0], junto), PISO, mezcla(p.z, coro[1], junto));
    s.obj.rotation.y = gira(Math.atan2(q.x, q.z), coro[2], paso(0.25, 0.95, junto));
    void sep;
    return { anda, zanco: d / (['maria', 'jose'].includes(s.quien) ? 1.5 : 2), mece: (1 - anda) * Math.sin(t0 * 2.1) * 0.8, baja: 0 };
  };
  const andaCon = (manos, mas = {}) => (t, s) => ({ ...enFila(t, s), manos, ...mas });

  // ── La mesa ──
  const MESA = [-34.6, 104.4];
  const brinda = (desde) => (t) => {
    // Cada tanto alguien levanta la copa y los demás lo siguen.
    const [u] = ciclo(t + 6, 15), k = paso(desde, desde + 0.9, u) * (1 - paso(4.6, 5.6, u)), b = k > 0.5 ? 0.04 * Math.sin(t * 9) : 0;
    return { manos: mano([V.vaso, V.brindis, k * (1 + b)]), cielo: k * 0.45, mece: k * 0.4 * Math.sin(t * 2.6), gira: (1 - k) * 0.22 * Math.sin(t * 0.5 + desde * 9) };
  };
  const conChispa = (fase = 0) => (t) => {
    const [u] = ciclo(t + fase, 6.4);
    return { manos: mano(V.chispa), brinca: u > 3.8 && u < 5.6 ? ((u - 3.8) % 0.6) / 0.6 : 0, mece: 0.6 * Math.sin(t * 2.3 + fase), cielo: 0.15, propio: true };
  };
  const copas = (...qs) => qs.map((q) => lleva(q, 'copa', 1, EN_MANO.copa, V.vaso));

  // ── La misa: frente a la iglesia abierta, con sus velas ──
  const canta = (manos, fase = 0) => (t) => ({ manos, mece: 0.5 * Math.sin(t * 1.5 + fase * 0.2), baja: 0.12 + 0.1 * Math.sin(t * 0.4 + fase) });
  const barre = (t) => ({ manos: [V.escobaB, V.escobaA], barre: 1, baja: 0.3 });
  const PAREJA = { abuela: ['osezna', 1], osezna: ['abuela', -1], panadera: ['cartero', 1], cartero: ['panadera', -1], maestra: ['globero', 1], globero: ['maestra', -1] };
  /** A las doce: se abrazan un buen rato y luego miran los cohetes con los brazos arriba. */
  const abraza = (fase) => (t, s) => {
    const [u] = ciclo(t + 3, 17), k = 1 - paso(8.2 + fase * 0.4, 9.4 + fase * 0.4, u) * (1 - paso(15.6, 16.8, u)), l = PAREJA[s.quien][1], [x, z, ry] = s.fiesta, w = (t * 1.5 + fase) % 1;
    s.obj.position.set(x - l * (1 - k) * 0.55, PISO, z);
    s.obj.rotation.y = mezcla(-0.1 * l, ry, k);
    // De lado, mejilla con mejilla: así se ven las dos caritas.
    const m = l > 0 ? [V.cruza, V.rodea] : [V.rodea, V.cruza];
    return { propio: true, manos: k > 0.02 ? m : undefined, ladea: -0.13 * l * k, mece: k * 0.9 * Math.sin(t * 1.9), saluda: 1 - k, brazo: 0, cielo: 1 - k, brinca: k < 0.05 && u < 15 ? w : 0, gira: 0 };
  };

  /** Cada momento: `estan` (quién y dónde: [x, z, giro, qué hace]), qué se saca, y su luz. A quien no se nombra, `resto` lo deja en lo suyo o lo manda a casa. */
  const INVITA = { posada: [['maria', { alto: 2.6 }], ['jose', { alto: 2.65 }]], boda: [['novia', { alto: 3.4 }], ['novio', { alto: 3.55 }]], aniversario: [['dama', { alto: 3.4 }], ['galan', { alto: 3.6 }]] };
  const GUION = {
    posada: () => ({
      luz: [-34, 3.4, 102.6, 11], fuera: ['pescador', 'osezna', 'osezno'],
      estan: {
        panadera: [-33.5, 98.2, 0.02, (t) => { const [u] = ciclo(t + 3, VUELTA), k = 1 - paso(CANTA - 1, CANTA + 1, u) * (1 - paso(VUELTA - 5, VUELTA - 3, u)); return { manos: k > 0.02 ? [[V.junta, V.abre, k], [V.junta, V.abre, k]] : [V.junta, V.junta], mece: k * 0.5 * Math.sin(t * 2.1) }; }],
        maestra: [0, 0, 0, andaCon(mano(V.vara))], maria: [0, 0, 0, andaCon([V.junta, V.junta])], jose: [0, 0, 0, andaCon(undefined)],
        abuela: [0, 0, 0, andaCon([null, V.vela])], cartero: [0, 0, 0, andaCon(mano(V.vara))], globero: [0, 0, 0, andaCon(mano(V.vara))],
        musico: [0, 0, 0, (t, s) => { const h = enFila(t, s); return { ...h, toca: 1, mece: h.mece + 0.4 * Math.sin(t * 2.6) }; }],
      },
      lleva: () => [lleva('maestra', 'estrellon', 1, EN_MANO.estrellon, V.vara), lleva('abuela', 'vela', 1, EN_MANO.vela, V.vela), farolito('cartero', ROJO), farolito('globero', AZUL)],
    }),
    cena: () => ({
      luz: [MESA[0], 4.2, MESA[1] + 1.4, 11],
      estan: {
        abuela: [-37.6, 103.0, 0.12, brinda(0.5)], panadera: [-35.5, 102.8, 0.05, brinda(0.2)], cartero: [-33.4, 102.8, -0.05, brinda(0)], maestra: [-31.4, 103.0, -0.14, brinda(0.35)],
        globero: [-39.5, 104.6, 0.85, brinda(0.7)], pescador: [-29.2, 104.7, -0.85, brinda(0.6)], musico: [-41.7, 101.6, 0.4, (t) => ({ toca: 1, mece: Math.sin(t * 2.6) })],
        osezna: [-39.4, 108.2, 0.25, conChispa(0)], osezno: [-26.4, 106.6, -0.35, conChispa(2.7)],
      },
      saca: () => [pieza('mesa', mesa, MESA[0], PISO, MESA[1])],
      lleva: () => [...copas('abuela', 'panadera', 'cartero', 'maestra', 'globero', 'pescador'), chispa('osezna'), chispa('osezno')],
    }),
    recalentado: () => ({
      estan: { abuela: [-37.0, 103.0, 0.1, brinda(0.5)], panadera: [-34.6, 102.8, 0.02, brinda(0.2)], cartero: [-32.2, 102.9, -0.08, brinda(0)], pescador: [-29.2, 104.7, -0.85, brinda(0.6)] },
      saca: () => [pieza('mesa', mesa, MESA[0], PISO, MESA[1])],
      lleva: () => copas('abuela', 'panadera', 'cartero', 'pescador'),
    }),
    misa: () => ({
      luz: [-51.2, 3.6, 99.6, 11], campana: 1,
      estan: {
        // El portón queda a la vista: dos a cada lado y los demás mirando hacia él, del kiosco a la fuente.
        abuela: [-55.0, 99.0, 0.8, canta([null, V.vela], 1)], osezna: [-53.7, 97.5, 0.45, canta([V.junta, V.junta], 0.4)], osezno: [-49.6, 97.6, -0.45, canta([V.junta, V.junta], 1.4)], maestra: [-47.4, 99.7, -0.8, canta([null, V.vela], 4)],
        panadera: [-42.4, 101.2, -1.2, canta([null, V.vela], 2)], cartero: [-39.8, 102.9, -1.3, canta([null, V.vela], 5)], globero: [-47.0, 109.5, -2.5, canta([null, V.vela], 6)], pescador: [-41.4, 107.8, -1.9, canta([null, V.vela], 3)],
        musico: [-37.2, 101.0, -0.9, (t) => ({ toca: 1, mece: Math.sin(t * 1.5) })],
      },
      saca: () => [pieza('puerta', () => puertaAbierta(-51.2, 95.2), -51.2, PISO, 95.2)],
      lleva: () => ['abuela', 'panadera', 'pescador', 'maestra', 'cartero', 'globero'].map((q) => lleva(q, 'vela', 1, EN_MANO.vela, V.vela)),
    }),
    espera: () => ({
      luz: [-38, 4, 103.6, 12],
      estan: {
        abuela: [-41.2, 101.4, -2.2, brinda(0.5)], panadera: [-38.7, 100.6, -2.0, brinda(0.2)], cartero: [-36.4, 101.6, -2.05, brinda(0)], maestra: [-34.2, 100.5, -1.95, brinda(0.35)],
        globero: [-31.4, 101.7, -1.9, brinda(0.7)], pescador: [-38.9, 104.0, -2.1, brinda(0.6)], musico: [-29.0, 100.6, -0.9, (t) => ({ toca: 1, mece: Math.sin(t * 2.6) })],
        osezna: [-33.4, 105.4, -0.1, conChispa(0)], osezno: [-30.6, 105.0, -0.3, conChispa(2.7)],
      },
      lleva: () => [...copas('abuela', 'panadera', 'cartero', 'maestra', 'globero', 'pescador'), chispa('osezna'), chispa('osezno')],
    }),
    doce: () => ({
      luz: [-36, 4, 103, 13], campana: 1,
      estan: {
        abuela: [-38.8, 100.6, 0.42, abraza(0)], osezna: [-37.05, 100.9, -0.42, abraza(0)], panadera: [-34.1, 99.8, 0.42, abraza(1)], cartero: [-32.0, 100.0, -0.42, abraza(1)],
        maestra: [-28.4, 101.3, 0.36, abraza(2)], globero: [-26.3, 101.6, -0.46, abraza(2)], osezno: [-32.8, 104.8, -0.1, conChispa(1)],
        musico: [-41.4, 102.4, 0.4, (t) => ({ toca: 1, propio: true, mece: Math.sin(t * 2.6), cielo: 0.6 })],
        pescador: [-29.4, 105.6, -0.25, (t) => ({ ...conChispa(4)(t), cielo: 0.6 })],
      },
      lleva: () => [chispa('osezno'), chispa('pescador')],
    }),
    tamales: () => ({
      estan: {
        abuela: [-37.6, 103.4, 0.85, (t) => ({ manos: [null, [V.vaso, V.vara, 0.5 + 0.5 * Math.sin(t * 1.4)]], baja: 0.35 })], panadera: [-33.5, 103.4, -0.8, (t) => ({ manos: [V.caja, V.caja], mece: 0.3 * Math.sin(t * 1.2), baja: 0.2 * Math.max(0, Math.sin(t * 0.6)) })],
        cartero: [-29.4, 103.0, -0.5, (t) => ({ manos: [V.caja, V.caja], mece: 0.3 * Math.sin(t) })],
      },
      saca: () => [pieza('olla', olla, -35.6, PISO, 104.6)],
      lleva: () => [lleva('cartero', 'caja', 1, () => EN_MANO.caja(ROJO, ORO), V.caja), lleva('panadera', 'caja', 1, () => EN_MANO.caja('#4f9a56', '#d9c27a'), V.caja)],
    }),
    compras: () => ({
      estan: { cartero: [ARBOL[0] - 1.6, ARBOL[2] + 4.7, -0.35, (t) => ({ manos: mano([V.vaso, V.brindis, paso(-0.2, 0.7, Math.sin(t * 0.8))]), cielo: 0.6 })], maestra: [-21.9, 100.4, -0.2, (t) => ({ manos: [V.caja, V.caja], mece: 0.3 * Math.sin(t) })] },
      saca: () => [pieza('cajones', cajones, ARBOL[0] - 4.6, ARBOL[1], ARBOL[2] + 5.0, 0.3)],
      lleva: () => [lleva('maestra', 'caja', 1, () => EN_MANO.caja(AZUL, '#fff1dc'), V.caja)],
    }),
    limpia: () => ({
      estan: { panadera: [-35.4, 103.6, 0.35, barre], cartero: [-26.6, 105.3, -0.4, barre] },
      lleva: () => [lleva('panadera', 'escoba', 1, EN_MANO.escoba, V.escobaA), lleva('cartero', 'escoba', 1, EN_MANO.escoba, V.escobaA)],
    }),
    estrena: () => ({
      estan: {
        osezna: [-36.8, 103.8, 0.95, (t) => pasa(t, 0)], osezno: [-29.6, 104.2, -0.95, (t) => pasa(t, 1)],
        abuela: [-39.4, 99.8, 0.35, (t) => ({ manos: [V.caja, V.caja], mece: 0.3 * Math.sin(t) })], cartero: [-24.6, 103.8, -0.75, brinda(0)],
      },
      saca: () => [pieza('pelota', pelota)],
      lleva: () => [lleva('abuela', 'caja', 1, () => EN_MANO.caja(VERDE, ORO), V.caja), ...copas('cartero')],
      mueve(t) {
        // Va y viene por el aire, con un bote antes de llegar.
        const [u, n] = ciclo(t, 2.1), k = n % 2 ? 1 - paso(0.12, 1, u / 2.1) : paso(0.12, 1, u / 2.1), f = tope((u / 2.1 - 0.12) / 0.88), o = cosas.get('pelota');
        const alto = f < 0.7 ? 1.7 + 6.8 * (f / 0.7) * (1 - f / 0.7) - 1.2 * (f / 0.7) : 0.5 + 3.4 * ((f - 0.7) / 0.3) * (1.35 - (f - 0.7) / 0.3);
        o.position.set(mezcla(-35.5, -30.9, k), PISO + Math.max(0.52, alto), mezcla(104.6, 104.9, k));
        o.rotation.z = -t * 3.4;
      },
    }),
    guarda: () => ({
      estan: {
        cartero: [ARBOL[0] - 3.4, ARBOL[2] + 5.2, 0.75, (t) => ({ manos: [V.caja, V.caja], mece: 0.3 * Math.sin(t) })], osezna: [ARBOL[0] - 10.4, ARBOL[2] + 14.4, 0.35, (t) => ({ manos: [V.caja, V.caja], mece: 0.4 * Math.sin(t * 1.3) })],
        osezno: [ARBOL[0] - 13.2, ARBOL[2] + 14.8, 0.3, (t) => ({ manos: [V.caja, V.caja], brinca: ciclo(t, 7)[0] < 1.2 ? (ciclo(t, 7)[0] % 0.6) / 0.6 : 0 })],
      },
      saca: () => [pieza('cajones', cajones, ARBOL[0] - 5.4, ARBOL[1], ARBOL[2] + 4.2, 0.3), pieza('escalera', escalera, ARBOL[0] + 0.6, ARBOL[1], ARBOL[2] + 3.9, 0.1)],
      lleva: () => [lleva('cartero', 'caja', 1, () => EN_MANO.caja('#c08a52', '#e8d3a8'), V.caja), lleva('osezna', 'caja', 1, () => EN_MANO.caja('#c08a52', '#e8d3a8'), V.caja), lleva('osezno', 'caja', 1, () => EN_MANO.caja('#c08a52', '#e8d3a8'), V.caja)],
    }),
  };
  Object.assign(GUION, delAnio({ pieza, lleva, farolito, chispa, copas, mano, brinda, canta, pasa, barre, cosas, de, LARGO, RUTA, MESA, puertaDeLaIglesia: () => pieza('puerta', () => puertaAbierta(-51.2, 95.2), -51.2, PISO, 95.2), extra: (o) => G.add(o) }));
  /** Los de la pelota: la esperan con los brazos abiertos y la empujan. */
  function pasa(t, cual) {
    const [u, n] = ciclo(t, 2.1), mia = n % 2 === cual, k = mia ? 1 - paso(0.15, 0.7, u) : paso(1.1, 1.9, u);
    return { manos: [[V.abre, V.caja, k], [V.abre, V.caja, k]], brinca: !mia && u > 0.5 && u < 1.1 ? (u - 0.5) / 0.6 : 0, cielo: 0.3, propio: true };
  }

  let ahora = null, puesto = '', cambio = null, tren = null, mags = null, dato = '', nace = 0;
  /** Reparte a la gente y saca o guarda las cosas. */
  function coloca(k) {
    for (const o of [...cosas.values(), ...enMano.values()]) o.visible = false;
    brasas.length = 0;
    for (const [q, op] of (k && INVITA[k]) || []) invita(q, op);
    ahora = k ? GUION[k](dato) : null;
    nace = null;
    puesto = k;
    for (const s of gente.todos) {
      if (['guia', 'camisita', 'chiquitin', 'tu'].includes(s.quien)) continue;
      const e = ahora?.estan[s.quien];
      s.fiesta = e;
      if (!e && !s.casa) { s.obj.visible = false; continue; }
      // Quien lleva `casa` hace lo de siempre con algo más encima; `y`, a qué altura pisa; `suyo`, que no suelta lo que lleva siempre.
      const { casa, y = PISO, suyo } = e?.[4] ?? {};
      s.hace = !e ? s.casa.hace : casa ? (t, q) => ({ ...s.casa.hace(t, q), ...e[3](t - (nace ?? t), q, t) }) : (t, q) => e[3](t - (nace ?? t), q, t);
      s.obj.visible = !ahora?.fuera?.includes(s.quien);
      if (e && !casa) s.obj.position.set(e[0], y, e[1]);
      else s.obj.position.copy(s.casa.p);
      s.obj.rotation.set(0, e && !casa ? e[2] : s.casa.ry, 0); // (el que durmió en la hamaca se levanta)
      s.guarda(Boolean(e) && !suyo);
    }
    for (const o of [...(ahora?.saca?.() ?? []), ...(ahora?.lleva?.() ?? [])]) o.visible = true;
    alumbra();
  }
  /** La luz va con el momento; si no hay ninguno, con los Reyes. */
  function alumbra() {
    if (ahora?.luz) luz.set(...ahora.luz);
    else if (mags?.[1].visible) luz.set(mags[1].position.x + 0.6, 2.6, mags[1].position.z + 1.6, 5.5);
    else luz.set(0, -99, 0, 1);
  }
  const tam = (k) => { for (const s of gente.todos) if (s.fiesta || s.sale) { s.crece = k; s.obj.scale.setScalar((s.alto / 100) * k); } };
  return {
    grupo: G, luz, alto: [chis.userData.alto],
    /** El momento que toca. Con la página abierta, se recogen en un respiro y aparecen ya en su sitio. */
    pon(turno, deUna, con = '') {
      const k = GUION[turno] ? turno : MOMENTO[turno] ?? '';
      if (k === (cambio?.a ?? puesto) && con === dato) return;
      dato = con;
      if (deUna || (!k && !puesto)) { coloca(k); cambio = null; return; }
      cambio = { a: k, t: 0, hecho: false };
      for (const s of gente.todos) s.sale = !['guia', 'camisita', 'chiquitin', 'tu'].includes(s.quien);
    },
    /** Lo que dura días: el trencito desde el 25 y los Reyes, que se acercan (de 0 a 1) hasta el 6 de enero. */
    ponDias({ tren: conTren, reyes: cerca }) {
      if (conTren && !tren) { tren = trencito(ARBOL); G.add(tren[0]); }
      if (tren) tren[0].visible = Boolean(conTren);
      if (cerca != null && !mags) { mags = reyes(); G.add(...mags); }
      mags?.forEach((o, i) => {
        o.visible = cerca != null;
        if (cerca == null) return;
        // Vienen por la orilla de la plaza, de la iglesia al portal.
        const u = tope(cerca), x = mezcla(-52, NACE[0] - 3.4, u) - i * mezcla(1.7, 1.25, u), z = mezcla(113.4, NACE[1] + 1.9, paso(0.55, 1, u)) + i * mezcla(0.1, 0.55, u);
        o.position.set(x, PISO, z);
        o.rotation.y = mezcla(1.25, 0.95, u);
        o.scale.setScalar(1);
      });
      alumbra();
    },
    /** Cuánto repican las campanas, de 0 a 1. */
    get campana() { return typeof ahora?.campana === 'function' ? ahora.campana() : ahora?.campana ?? 0; },
    /** Cuántos cohetes hay en el cielo, de 0 a 1, y si la cumbre lo celebra. */
    get cohetes() { return ahora?.cohetes?.() ?? 0; },
    mueve(t, dt) {
      nace ??= foto ? 0 : t;
      if (cambio) {
        cambio.t += dt;
        if (!cambio.hecho && cambio.t > 0.7) { coloca(cambio.a); cambio.hecho = true; for (const s of gente.todos) s.sale ||= Boolean(s.fiesta); }
        tam(cambio.hecho ? paso(0.75, 1.7, cambio.t) || 0.001 : Math.max(0.001, 1 - paso(0, 0.65, cambio.t)));
        if (cambio.t > 1.75) { tam(1); cambio = null; for (const s of gente.todos) s.sale = false; }
      }
      ahora?.mueve?.(t - nace, t);
      tren?.[0].visible && tren[1](t);
    },
    /** Las chispas salen de la punta de cada varita: va después de mover a los osos. */
    remata(t) {
      ahora?.remata?.(t - (nace ?? t), t);
      chis.visible = brasas.length > 0;
      if (chis.visible) chis.userData.sigue(brasas);
    },
  };
}
