// Los momentos de la plaza. Aquí está el motor y los guiones de la Navidad: la posada, la cena, la misa de gallo, las doce, los estrenos, la
// limpieza y el día en que se guarda; los del resto del año van en guiones.js. La app ya sabe qué toca a cada hora (`data-turno`, cielo.js); aquí se dice quién está en cada uno, dónde y qué hace. Fuera de
// estos ratos, cada osito vuelve a lo suyo.
import * as T from 'three';
import { ALTO_AGUA } from './enseres-ano.js';
import { ANCHA, aire, antesDeIr, conGente, entre, gira, holgados, largoDe, mapa, paseo, rodea, ruta, SALIDAS, suelo, porElMedio } from './camina.js';
import { cajones, chisporroteo, EN_MANO, escalera, mesa, olla, pelota, puertaAbierta, reyes, trencito } from './enseres.js';
import { bota, pasa } from './pases.js';
import { finDeAno } from './fin-de-ano.js';
import { capsula } from './cofre.js';
import { delCirco } from './circo.js';
import { barquitos } from './barquitos.js';
import { concurso } from './concurso.js';
import { palmas } from './palmas.js';
import { cine } from './cine.js';
import { cuentos } from './cuentos.js';
import { conVisitas, forasteros, VISITAS } from './forasteros.js';
import { cuadrilla } from './cuadrilla.js';
import { farolitos } from './farolitos.js';
import { fogata } from './fogata.js';
import { delHuerto } from './huerto.js';
import { fotoDeAno } from './foto-ano.js';
import { TOMA } from './gestos.js';
import { decorado } from './decorado.js';
import { delAnio, MOMENTO_ANO } from './guiones.js';
import { asienta } from './quiosco.js';
import { juntos } from './juntos.js';
import { patria, TRAJES } from './patria.js';
import { ARBOL, NACE } from './navidad.js';
import { patio } from './patio.js';
import { PISO } from './pueblo.js';
import { bailes } from './rockola.js';
import { chubasco } from './tormenta.js';
import { conLosTres } from './tres-plaza.js';
import { mezcla, paso, tope } from './util.js';
import { pizarraDelDomingo } from './pizarra-domingo.js';
import { verano } from './verano.js';
import { voceador } from './voceador.js';

const ROJO = '#e0493c', ORO = '#ffc53a', VERDE = '#3fae6a', AZUL = '#4a97ea', V = TOMA;
/** De un turno de la app, el momento que se ve aquí. */
export const MOMENTO = {
  'tp-posada': 'posada', posada: 'posada', 'nb-cena': 'cena', 'f31-cena': 'cena', 'nb-misa': 'misa', 'f31-espera': 'finde', 'nb-doce': 'doce', 'f31-doce': 'finde',
  'nb-tamales': 'tamales', 'nb-compras': 'compras', 'f31-limpia': 'limpia', 'f31-foto': 'retrato', 'n25-polvora': 'limpia', 'e1-barre': 'limpia', 'n25-estrena': 'estrena', 'n25-recalentado': 'recalentado', 'e6-guarda': 'guarda',
  reparten: 'reparten', arribaCartas: 'arribaCartas', comen: 'comen', siestaTres: 'siestaTres', mide: 'mide', pinta: 'pinta', pizarra: 'pizarra', capsula: 'capsula', obra: 'obra', inaugura: 'inaugura', cosecha: 'cosecha', siembra: 'siembra', reparte: 'reparte', carpa: 'carpa', ensayo: 'ensayo', funcion: 'funcion', anden: 'anden', barquitos: 'barquitos', bienvenida: 'bienvenida', sombreros: 'sombreros', despedida: 'despedida', fogata: 'fogata', flota: 'flota', rayuela: 'rayuela', tina: 'tina', serenata: 'serenata', patita: 'patita', arrullo: 'arrullo', voceador: 'voceador', chubasco: 'chubasco', 'sg-lago': 'gloria', 'sg-solo': 'gloria', canicula: 'canicula', ahuachapan: 'ahuachapan', ...MOMENTO_ANO,
};
const curva = (l) => new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, PISO, z)), true, 'centripetal');
/** Hasta dónde llega lo que se repite: [cuánto lleva del ciclo, en qué vuelta va]. */
const ciclo = (t, c) => { const k = Math.floor(t / c); return [t - k * c, k]; };
/** Los de la cumbre y «Tú» no bajan a la plaza. */
const ARRIBA = new Set(['guia', 'camisita', 'chiquitin', 'tu']);
/** (817) Cambios de escena que son iguales en todos los mapas y en los que dos se rozaban al cruzarse: quién sale unos segundos después. Un mapa puede poner los suyos (`turnos`). */
const DE_TODOS = { 'chubasco>lluvia': { salen: { maestra: 1 } }, 'dulces>fogata': { salen: { cartero: 1 } }, 'elotes>pinata': { salen: { osezno: 1 } }, 'patria>visten': { salen: { cartero: 1 } }, 'pizza>lluvia': { salen: { maestra: 1 } }, 'posada>fogata': { salen: { osezno: 2.5 } }, 'siesta>guarda': { salen: { globero: 1 } } };
/** Lo que vuela o rueda lo lleva su dueño: sale cuando ya llegaron todos. Lo demás crece en su sitio en cuanto queda libre. */
const SUELTAS = /^(pasa |sábana|carta suelta|pelota|piscucha|hilo|agua|papelillos|voladores|ondas|flotador|petalos|luciernagas|trompos|fuente|luces )/;
/** Lo que se rodea al caminar. Los pedestales van al pie del arco, y el arco ya cuenta. */
const estorbo = (n) => !SUELTAS.test(n) && !/^pedestales/.test(n);

/** @param {any} gente lo que devuelve `vida()` @param {(t: number) => number} reloj los segundos desde las doce de la noche, negativos antes
 * @param {() => { hoy: string, hora: number }} hoy qué día es en el valle */
export function momentos(gente, foto = false, reloj = (t) => t, hoy = () => ({ hoy: '2026-12-24', hora: 12 })) {
  const G = new T.Group(), de = Object.fromEntries(gente.todos.map((s) => [s.quien, s])), chis = chisporroteo(5), luz = new T.Vector4(0, -99, 0, 1), cosas = new Map(), enMano = new Map(), brasas = [], duenos = new Map();
  G.add(chis);
  /** Un enser de la plaza: se arma la primera vez y luego se enseña o se guarda. */
  const pieza = (k, hace, x = 0, y = PISO, z = 0, ry = 0) => {
    if (!cosas.has(k)) {
      const o = hace();
      o.position.set(x, y, z);
      o.rotation.y = ry;
      o.userData.nombre = k;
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
    if (!enMano.has(c)) { enMano.set(c, de[quien].da(lado, hace(lado ? 1 : -1), toma)); duenos.set(enMano.get(c), de[quien]); }
    return enMano.get(c);
  };
  /** Algo en la cabeza, en las medidas del oso y con el suelo en sus pies. */
  const enCabeza = (quien, k, hace) => {
    const c = `${quien} ${k}`;
    if (!enMano.has(c)) { const g = new T.Group(), o = hace(); g.position.y = -49; g.add(o); de[quien].huesos[2].add(g); enMano.set(c, g); duenos.set(g, de[quien]); }
    return enMano.get(c);
  };
  /** Algo que se pone en el cuerpo: cuelga de un hueso y va con quien lo lleva. */
  const cinne = (quien, k, hueso, hace) => {
    const c = `${quien} ${k}`;
    if (!enMano.has(c)) { const o = hace(); de[quien].huesos[hueso].add(o); enMano.set(c, o); duenos.set(o, de[quien]); }
    return enMano.get(c);
  };
  const farolito = (q, color, lado = 1) => lleva(q, 'farolito', lado, (l) => EN_MANO.farolito(color, l), V.vara);
  const chispa = (q, lado = 1) => { const o = lleva(q, 'chispa', lado, EN_MANO.chispa, V.chispa); brasas.push(o.children[0].userData.punta); return o; };
  const mano = (d, i) => [i ?? null, d ?? null];

  // ── La posada: dan la vuelta a la plaza en fila y se paran a cantar frente a la panadería ──
  const RUTA = curva([[-34, 102.4], [-28, 102.4], [-24, 103.4], [-25.6, 105.3], [-30, 107], [-36.5, 108.2], [-42, 109.6], [-47.4, 110.2], [-52, 107.6], [-52.2, 102.8], [-48.6, 99.9], [-42.6, 100.6], [-38.4, 101.9]]), LARGO = RUTA.getLength(), ANDA = LARGO / 1.75, CANTA = 24, VUELTA = ANDA + CANTA;
  /** (726) La vuelta de noche del cartero, solo: por delante de la abuela y de la maestra, y sin llegar al portal. (815) Por detrás de la fuente, no por dentro. */
  const DE_NOCHE = curva([[-34, 103.4], [-30.6, 103.4], [-28.7, 104.4], [-29.8, 106], [-32.4, 107.2], [-36.5, 108.2], [-42, 109.6], [-47.4, 110.2], [-52, 107.6], [-52.2, 103.6], [-49.2, 101.2], [-45.6, 100.7], [-42.2, 101.3], [-38.4, 103.2]]);
  const CORO = { maestra: [-28.2, 103.8, -1.0], maria: [-35.3, 101.9, 0.22], jose: [-32.7, 102.1, -0.2], abuela: [-37.8, 99.7, 0.85], cartero: [-39.2, 104.6, 0.95], globero: [-31.0, 99.3, -0.95], musico: [-42.8, 101.0, 0.7] };
  const FILA = ['maestra', 'globero', 'jose', 'maria', 'abuela', 'cartero', 'musico']; // en el orden en que quedan del coro, para no cruzarse al salir ni al volver
  /** Cada quien entra a la vuelta por donde le queda más cerca del coro: así nadie corre para alcanzar la fila. */
  const ENTRA = Object.fromEntries(FILA.map((q) => { let l = 0, cerca = 99; for (let d = -10; d <= 6; d += 0.25) { const p = RUTA.getPointAt((d / LARGO + 1) % 1), m = Math.hypot(p.x - CORO[q][0], p.z - CORO[q][1]); if (m < cerca) { cerca = m; l = d; } } return [q, l]; }));
  const enFila = (t0, s) => {
    const i = FILA.indexOf(s.quien), [u] = ciclo(t0 + 3, VUELTA), D = u - CANTA, coro = CORO[s.quien];
    // Cada uno sale cuando le toca y llega cuando le toca: la fila se deshace en el coro y se vuelve a formar. (645) Detrás de la primera se deja más: al salir pasa junto al segundo.
    const sale = i && i * 1.3 + 1.1, v = LARGO / (ANDA - (FILA.length - 1) * 1.3 - 2.1), d = tope((D - sale) * v, 0, LARGO), en = ((d + ENTRA[s.quien]) / LARGO + 1) % 1, junto = 1 - paso(0, 6, d) * (1 - paso(LARGO - 7, LARGO - 0.2, d));
    const p = RUTA.getPointAt(en), q = RUTA.getTangentAt(en), anda = d > 0.01 && d < LARGO - 0.01 ? paso(0, 0.8, d) * (1 - paso(LARGO - 0.8, LARGO, d)) : 0;
    s.obj.position.set(mezcla(p.x, coro[0], junto), PISO, mezcla(p.z, coro[1], junto));
    s.obj.rotation.y = gira(Math.atan2(q.x, q.z), coro[2], paso(0.25, 0.95, junto));
    return { anda, zanco: d / (['maria', 'jose'].includes(s.quien) ? 1.5 : 2), mece: (1 - anda) * Math.sin(t0 * 2.1) * 0.8, baja: 0 };
  };
  const andaCon = (manos, mas = {}) => (t, s) => ({ ...enFila(t, s), manos, ...mas });

  // ── La mesa ──
  // (772) En la cena y el recalentado, el pavo deja sitio para pasar la fuente. La mesa de diario sigue al lado de la pelota.
  const MESA = [-34.6, 104.4], NAVIDAD = MESA[1] + 1.6;
  const brinda = (desde) => (t) => {
    // Cada tanto alguien levanta la copa y los demás lo siguen.
    const [u] = ciclo(t + 6, 15), k = paso(desde, desde + 0.9, u) * (1 - paso(4.6, 5.6, u)), b = k > 0.5 ? 0.04 * Math.sin(t * 9) : 0;
    return { manos: mano([V.vaso, V.brindis, k * (1 + b)]), cielo: k * 0.45, mece: k * 0.4 * Math.sin(t * 2.6), gira: (1 - k) * 0.22 * Math.sin(t * 0.5 + desde * 9) };
  };
  const conChispa = (fase = 0) => (t) => {
    const [u] = ciclo(t + fase, 6.4);
    return { manos: mano(V.chispa), brinca: u > 3.8 && u < 5.6 ? ((u - 3.8) % 0.6) / 0.6 : 0, mece: 0.6 * Math.sin(t * 2.3 + fase), cielo: 0.15, propio: true };
  };
  const { pasaFuente, bajoElParaguas, enRonda } = juntos({ cosas, de, lleva, extra: (o) => G.add(o) });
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
  const INVITA = { desfile: TRAJES, guardan: TRAJES.filter(([q]) => ['redoblante', 'bombo', 'nahuizalca', 'campesino'].includes(q)), palmas: TRAJES.filter(([q]) => q === 'pancha'), cuentos: [['cipitio', { alto: 2.4 }]], bienvenida: VISITAS, sombreros: VISITAS, despedida: VISITAS, posada: [['maria', { alto: 2.6 }], ['jose', { alto: 2.65 }]], boda: [['novia', { alto: 3.4 }], ['novio', { alto: 3.55 }]], aniversario: [['dama', { alto: 3.4 }], ['galan', { alto: 3.6 }]], ...Object.fromEntries(['heroe', 'gloria', 'canicula', 'concurso'].map((k) => [k, [['farolero', { alto: 3.2 }]]])) };
  const GUION = {
    posada: () => ({
      luz: [-34, 3.4, 102.6, 11], fuera: ['pescador', 'osezna', 'osezno'],
      estan: {
        panadera: [-33.5, 98.2, 0.02, (t) => { const [u] = ciclo(t + 3, VUELTA), k = (1 - paso(CANTA - 1, CANTA + 1, u) * (1 - paso(VUELTA - 5, VUELTA - 3, u))) * paso(9.5, 11, t); /* (645) abre los brazos cuando ya pasaron todos por delante de su puerta */ return { manos: k > 0.02 ? [[V.junta, V.abre, k], [V.junta, V.abre, k]] : [V.junta, V.junta], mece: k * 0.5 * Math.sin(t * 2.1) }; }],
        maestra: [0, 0, 0, andaCon(mano(V.vara))], maria: [0, 0, 0, andaCon([V.junta, V.junta])], jose: [0, 0, 0, andaCon(undefined)],
        abuela: [0, 0, 0, andaCon([null, V.vela])], cartero: [0, 0, 0, andaCon(mano(V.vara))], globero: [0, 0, 0, andaCon(mano(V.vara))],
        musico: [0, 0, 0, (t, s) => { const h = enFila(t, s); return { ...h, toca: 1, mece: h.mece + 0.4 * Math.sin(t * 2.6) }; }],
      },
      lleva: () => [lleva('maestra', 'estrellon', 1, EN_MANO.estrellon, V.vara), lleva('abuela', 'vela', 1, EN_MANO.vela, V.vela), farolito('cartero', ROJO), farolito('globero', AZUL)],
    }),
    cena: (_d, f = pasaFuente('abuela', 'panadera', 'cartero', 'maestra')) => ({
      luz: [MESA[0], 4.2, MESA[1] + 1.4, 11],
      estan: {
        abuela: [-37.6, 103.0, 0.12, f.con('abuela', brinda(0.5))], panadera: [-35.5, 102.8, 0.05, f.con('panadera', brinda(0.2))], cartero: [-33.4, 102.8, -0.05, f.con('cartero', brinda(0))], maestra: [-31.4, 103.0, -0.14, f.con('maestra', brinda(0.35))],
        globero: [-39.8, 104.0, 0.85, brinda(0.7)], pescador: [-29.2, 104.7, -0.85, brinda(0.6)], musico: [-42.5, 102.4, 0.4, (t) => ({ toca: 1, mece: Math.sin(t * 2.6) })],
        osezna: [-39.4, 108.2, 0.25, conChispa(0)], osezno: [-26.4, 106.6, -0.35, conChispa(2.7)],
      },
      saca: () => [pieza('mesa', mesa, MESA[0], PISO, NAVIDAD), f.fuente],
      lleva: () => [...copas('abuela', 'panadera', 'cartero', 'maestra', 'globero', 'pescador'), chispa('osezna'), chispa('osezno'), ...f.manos],
      remata: f.remata,
    }),
    recalentado: (_d, f = pasaFuente('abuela', 'panadera', 'cartero')) => ({
      estan: { abuela: [-36.7, 103.0, 0.1, f.con('abuela', brinda(0.5))], panadera: [-34.6, 102.8, 0.02, f.con('panadera', brinda(0.2))], cartero: [-32.5, 102.9, -0.08, f.con('cartero', brinda(0))], pescador: [-29.2, 104.7, -0.85, brinda(0.6)] },
      saca: () => [pieza('mesa', mesa, MESA[0], PISO, NAVIDAD), f.fuente],
      lleva: () => [...copas('abuela', 'panadera', 'cartero', 'pescador'), ...f.manos],
      remata: f.remata,
    }),
    misa: () => ({
      luz: [-51.2, 3.6, 99.6, 11], campana: 1,
      estan: {
        // El portón queda a la vista: dos a cada lado y los demás mirando hacia él, del kiosco a la fuente.
        abuela: [-56.2, 98.6, 0.8, canta([null, V.vela], 1)], osezna: [-53.7, 97.5, 0.45, canta([V.junta, V.junta], 0.4)], osezno: [-50.0, 97.6, -0.45, canta([V.junta, V.junta], 1.4)], maestra: [-46.65, 99.85, -0.95, canta([null, V.vela], 4)],
        panadera: [-42.4, 100.8, -1.2, canta([null, V.vela], 2)], cartero: [-40.2, 102.9, -1.3, canta([null, V.vela], 5)], globero: [-47.0, 109.5, -2.5, canta([null, V.vela], 6)], pescador: [-42.75, 108.7, -1.9, canta([null, V.vela], 3)],
        musico: [-36.5, 101.0, -0.9, (t) => ({ toca: 1, mece: Math.sin(t * 1.5) })],
      },
      saca: () => [pieza('puerta', () => puertaAbierta(-51.2, 95.2), -51.2, PISO, 95.2)],
      lleva: () => ['abuela', 'panadera', 'pescador', 'maestra', 'cartero', 'globero'].map((q) => lleva(q, 'vela', 1, EN_MANO.vela, V.vela)),
    }),
    doce: () => ({
      luz: [-36, 4, 103, 13], campana: 1,
      estan: {
        abuela: [-38.8, 100.6, 0.42, abraza(0)], osezna: [-37.05, 100.9, -0.42, abraza(0)], panadera: [-34.1, 99.8, 0.42, abraza(1)], cartero: [-32.0, 100.0, -0.42, abraza(1)],
        maestra: [-28.1, 101.0, 0.36, abraza(2)], globero: [-26.0, 101.3, -0.46, abraza(2)], osezno: [-32.8, 104.8, -0.1, conChispa(1)],
        musico: [-42.6, 102.4, 0.4, (t) => ({ toca: 1, propio: true, mece: Math.sin(t * 2.6), cielo: 0.6 })],
        pescador: [-23.4, 104.6, -0.55, (t) => ({ ...conChispa(4)(t), cielo: 0.6 })],
      },
      lleva: () => [chispa('osezno'), chispa('pescador')],
    }),
    tamales: () => ({
      estan: {
        abuela: [-37.6, 103.4, 0.85, (t) => ({ manos: [null, [V.vaso, V.vara, 0.5 + 0.5 * Math.sin(t * 1.4)]], baja: 0.35 })], panadera: [-33.5, 103.4, -0.8, (t) => ({ manos: [V.caja, V.caja], mece: 0.3 * Math.sin(t * 1.2), baja: 0.2 * Math.max(0, Math.sin(t * 0.6)) })],
        cartero: [-30.8, 103.2, -0.5, (t) => ({ manos: [V.caja, V.caja], mece: 0.3 * Math.sin(t) })],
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
      estan: { panadera: [-35.4, 103.6, 0.35, barre], cartero: [-29.4, 106.4, -0.4, barre] },
      lleva: () => [lleva('panadera', 'escoba', 1, EN_MANO.escoba, V.escobaA), lleva('cartero', 'escoba', 1, EN_MANO.escoba, V.escobaA)],
    }),
    estrena: () => ({
      estan: {
        osezna: [-36.8, 103.8, 1.13, (t) => pasa(t, 0)], osezno: [-29.6, 104.2, -1.13, (t) => pasa(t, 1)],
        abuela: [-39.4, 99.8, 0.35, (t) => ({ manos: [V.caja, V.caja], mece: 0.3 * Math.sin(t) })], cartero: [-29.4, 100.4, -0.3, brinda(0)],
      },
      saca: () => [pieza('pelota', pelota)],
      lleva: () => [lleva('abuela', 'caja', 1, () => EN_MANO.caja(VERDE, ORO), V.caja), ...copas('cartero')],
      remata: (t) => bota(t, cosas, de, PISO),
    }),
    guarda: () => ({
      aparta: { globero: [-28.8, 99.0] },
      estan: {
        cartero: [ARBOL[0] - 3.4, ARBOL[2] + 5.2, 0.75, (t) => ({ manos: [V.caja, V.caja], mece: 0.3 * Math.sin(t) })], osezna: [ARBOL[0] - 10.4, ARBOL[2] + 14.4, 0.35, (t) => ({ manos: [V.caja, V.caja], mece: 0.4 * Math.sin(t * 1.3) })],
        osezno: [ARBOL[0] - 13.2, ARBOL[2] + 14.8, 0.3, (t) => ({ manos: [V.caja, V.caja], brinca: ciclo(t, 7)[0] < 1.2 ? (ciclo(t, 7)[0] % 0.6) / 0.6 : 0 })],
      },
      saca: () => [pieza('cajones', cajones, ARBOL[0] - 5.4, ARBOL[1], ARBOL[2] + 4.2, 0.3), pieza('escalera', escalera, ARBOL[0] + 0.6, ARBOL[1], ARBOL[2] + 3.9, 0.1)],
      lleva: () => [lleva('cartero', 'caja', 1, () => EN_MANO.caja('#c08a52', '#e8d3a8'), V.caja), lleva('osezna', 'caja', 1, () => EN_MANO.caja('#c08a52', '#e8d3a8'), V.caja), lleva('osezno', 'caja', 1, () => EN_MANO.caja('#c08a52', '#e8d3a8'), V.caja)],
    }),
  };
  GUION.fogata = fogata({ pieza, lleva });
  Object.assign(GUION, cuadrilla({ pieza, lleva, cosas, extra: (o) => G.add(o) }), delHuerto({ lleva }), delCirco({ pieza, lleva }));
  Object.assign(GUION, forasteros({ pieza, lleva, enCabeza, de }));
  Object.assign(GUION, verano({ pieza, lleva, cinne }));
  GUION.voceador = voceador({ pieza, lleva }, PISO);
  GUION.rockola = bailes();
  GUION.pizarra = pizarraDelDomingo({ pieza, lleva, hoy }, PISO);
  GUION.capsula = capsula({ pieza, lleva, hoy }, PISO);
  GUION.chubasco = chubasco({ pieza, lleva, extra: (o) => G.add(o), prestado: (k, o) => { if (!cosas.has(k)) cosas.set(k, o); return o; }, cosas }, PISO);
  GUION.retrato = fotoDeAno({ pieza });
  Object.assign(GUION, patio({ pieza, lleva, hoy }));
  GUION.finde = finDeAno({ pieza, lleva, chispa, conChispa, abraza, brasas, reloj });
  Object.assign(GUION, delAnio({ bajoElParaguas, enRonda, pieza, lleva, farolito, chispa, copas, mano, brinda, canta, pasa, barre, cosas, de, LARGO, RUTA, DE_NOCHE, MESA, puertaDeLaIglesia: () => pieza('puerta', () => puertaAbierta(-51.2, 95.2), -51.2, PISO, 95.2), extra: (o) => G.add(o) }));
  Object.assign(GUION, farolitos({ pieza, lleva, de }), patria({ pieza, lleva, de, cosas, reloj }), concurso({ pieza, lleva, de, reloj }), palmas({ pieza, lleva, de, reloj }), cuentos({ pieza, lleva, copas }), cine({ pieza, lleva })); // (580 a 585)
  Object.assign(GUION, conLosTres({ pieza, lleva, de, reloj, hoy, sombra: GUION.sombra, meta: GUION.meta }, PISO)); // (675) cuando los tres hermanos andan entre las casas
  conVisitas(GUION, { invita, brinda, copas });
  GUION.barquitos = () => barquitos({ pieza, de, charcos: GUION.charcos() });

  /** (669) Metros de más que deja a cada lado quien lleva capa, martillo o escudo (guiones-diez.js: `anchos`). */
  const ANCHO = {}, ancho = (s) => ANCHO[s.quien] ?? 0;
  /** (722) El paso fino que trae un archivo aparte (reino/pasos-reino.js): quién espera antes de echar a andar, cuánto aire va entre dos y cómo se libra un mueble. Sin él, los demás mapas caminan como siempre (tests/caminan_igual.mjs). */
  let fino = null, turnosDelMapa = null;
  const losDos = (a, b) => (fino ? ancho(a) + ancho(b) : Math.max(ancho(a), ancho(b))), basta = (s) => (fino && ancho(s) ? 0.05 : 0.3);
  /** (666) Los momentos en que los faroles no los prende solo el farolero (luces.js). */
  const conFaroles = new Set(), APAGADOS = [0, 0, 0, 0, 0, 0];
  let ahora = null, puesto = '', suman = null, viaje = null, tren = null, mags = null, dato = '', reloj0 = 0, enNavidad = false, juegan = true;
  const dueno = (o) => duenos.get(o) ?? gente.todos.find((s) => s.obj === o.parent), nombreDe = (o) => { for (const [k, v] of cosas) if (v === o) return k; return ''; };
  /** Prepara un momento sin enseñarlo: el guion, lo que se saca a la plaza y lo que lleva cada quien en la mano. */
  function arma(k) {
    brasas.length = 0;
    for (const [q, op] of (k && INVITA[k]) || []) invita(q, op);
    // (789) Con una meta entre cucharadas se conserva el turno entero, incluso si llega otra meta a continuación.
    const antes = ahora?.k === 'cocina' ? ahora.guion : ahora?.guion.cocina;
    const cocina = antes && antes.dia === hoy().hoy ? antes : null;
    const guion = k === 'meta' && cocina ? GUION.meta(dato, cocina)
      : k === 'cocina' && cocina && cocina.servicio === dato ? cocina
      : k ? GUION[k](dato) : { estan: {} };
    const todo = [...new Set([...(guion.saca?.() ?? []), ...decorado(k, pieza), ...(guion.lleva?.() ?? [])])];
    return { k, guion, nace: null, cosas: todo.filter((o) => !dueno(o)), manos: todo.filter(dueno) };
  }
  /** (655, 657) Mientras está el portal, el de los globos se pone del otro lado del camino, a la derecha del árbol: en su sitio de siempre lo tapaba el techo de palma y, a la
   * izquierda, el cartero. Ahí no tapa el árbol, no estorba a quien sube y el farolero hace su ronda sin toparse con él (659). Si ahí estorba, el guion dice en `aparta` adónde se corre ese rato: sigue con lo suyo, en otro sitio. */
  const EN_NAVIDAD = { globero: new T.Vector3(-8.8, suelo(-8.8, 99.2), 99.2) }; // (857) detrás de donde se posa el globo: las mañanas que sale, la canasta le quedaba encima
  /** El papel de alguien en ese momento: `hace` lo deja en su sitio y dice qué hace. Nulo si ese rato no está. */
  function papel(s, esc) {
    const e = esc.guion.estan[s.quien], { casa, y = PISO, suyo, sube, vano, suya, aire: vuela, relevo } = e?.[4] ?? {}, lado = enNavidad && esc.guion.aparta?.[s.quien];
    const p = lado ? new T.Vector3(lado[0], PISO, lado[1]) : e && !casa ? null : (enNavidad && EN_NAVIDAD[s.quien]) || s.casa?.p;
    if ((!e && (!s.casa || (s.juega && !(juegan && s.juega.has(esc.k))))) || lado === null || esc.guion.fuera?.includes(s.quien)) return null; // (666) `aparta: { quien: null }`, en diciembre ese descansa
    // (733) `juega`: los ratos en que ese invitado hace lo de siempre en la plaza, y solo mientras `juegan`.
    // Quien lleva `casa` hace lo de siempre con algo más encima; `y`, a qué altura pisa; `ancho`, metros de más para quien abre los brazos; `suyo`, que no suelta lo que lleva siempre; `sube`, el
    // pie de la escalera por la que llega a su puesto y se baja de él (540).
    // (666) `aire`: no llega a pie (volando, por un hilo): { dura, va(s, k, h, t) } lo lleva de fuera (0) a su sitio (1). `relevo`: quien se levanta y se va andando en su lugar.
    // (732) `suya`: la cocina es suya. Ya está puesta cuando llega y espera a que se baje; lo que traiga en brazos se lo lleva hasta perderse de vista.
    return {
      vuela, relevo, suya, vano, sube: sube && { pie: sube, y, largo: Math.hypot(sube[0] - e[0], sube[1] - e[1]) }, deSiempre: !e, guarda: Boolean(e) && !suyo,
      hace(t, q) {
        const u = esc.guion.alJuntarse ? Math.max(0, t - (esc.nace ?? t)) : t - (esc.nace ?? t);
        s.fiesta = e;
        if (p) s.obj.position.copy(p); else s.obj.position.set(e[0], y, e[1]);
        s.obj.rotation.set(0, e && !casa ? e[2] : s.casa.ry, 0); // (el que durmió en la hamaca se levanta)
        return !e ? s.casa.hace(t, q) : casa ? { ...s.casa.hace(t, q), ...e[3](u, q, t) } : e[3](u, q, t);
      },
    };
  }
  /** Una cosa que sale o se guarda, de 0 a 1: crece desde donde pisa; lo que cuelga, desde arriba. */
  function crece(o, k) {
    const d = o.userData;
    if (!d.sitio) {
      const c = new T.Box3().setFromObject(o), p = o.position.clone(), suelta = duenos.has(o) || c.isEmpty();
      const cuelga = !suelta && c.min.y > PISO + 1.4;
      d.sitio = { p, s: o.scale.clone(), cuelga, abre: /^puerta/.test(nombreDe(o)), c: suelta ? p : new T.Vector3((c.min.x + c.max.x) / 2, cuelga ? c.max.y : c.min.y, (c.min.z + c.max.z) / 2) };
    }
    const { p, s, c, cuelga, abre } = d.sitio, f = k >= 1 ? 1 : Math.max(0.001, k * (1 + 0.5 * k * (1 - k)));
    o.visible = k > 0.001;
    if (abre) { o.scale.set(s.x * f, s.y, s.z); o.position.set(p.x + (c.x - p.x) * (1 - f), p.y, p.z); return; } // el portón se abre de par en par
    o.scale.set(cuelga ? s.x : s.x * f, s.y * f, cuelga ? s.z : s.z * f);
    o.position.set(cuelga ? p.x : p.x + (c.x - p.x) * (1 - f), p.y + (c.y - p.y) * (1 - f), cuelga ? p.z : p.z + (c.z - p.z) * (1 - f));
  }
  /** Reparte a la gente y saca o guarda las cosas, de una vez. */
  function coloca(k) {
    for (const o of [...cosas.values(), ...enMano.values()]) { if (o.userData.sitio) crece(o, 1); o.visible = false; }
    viaje = piensa = null;
    ahora = arma(k);
    puesto = k;
    for (const s of gente.todos) {
      if (ARRIBA.has(s.quien)) continue;
      const p = s.papel = papel(s, ahora);
      s.obj.visible = Boolean(p);
      if (!p) continue;
      s.hace = p.hace;
      s.guarda(p.guarda);
    }
    for (const o of [...ahora.cosas, ...ahora.manos]) o.visible = true;
    alumbra();
  }

  // ── De un momento a otro, a pie ──
  /** Lo que ocupa una cosa en el suelo, o nada si es plana, cuelga o son muchas cosas chiquitas. */
  const huella = (o) => { const c = new T.Box3().setFromObject(o); return c.isEmpty() || c.max.y - c.min.y < 0.3 || c.min.y > PISO + 1.4 || c.max.x - c.min.x > 9 ? null : [c.min.x, c.max.x, c.min.z, c.max.z]; };
  const dentro = ([x0, x1, z0, z1], [x, z], m = 0.7) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m;
  /** Dónde deja a alguien su papel en el segundo `t`, sin moverlo de donde está. */
  function sitioEn(s, p, t) {
    const o = s.obj, a = o.position.clone(), r = o.rotation.clone();
    p.hace(t, s);
    const l = [o.position.x, o.position.z, o.position.y];
    o.position.copy(a);
    o.rotation.copy(r);
    return l;
  }
  /**
   * Cada quien termina lo que hacía, guarda lo suyo y se va andando a su nuevo puesto; a quien ese rato no le toca, sale por detrás de las
   * casas, y por ahí mismo llega. Primero se decide todo (quién sale cuándo y por dónde) y luego solo se mira el reloj.
   * (645) Decidirlo cuesta de 50 a 400 ms: se hace por ratitos (`function*`, cada `yield` es un sitio donde se puede parar) mientras cada quien sigue en lo suyo, para salir en el
   * segundo `t`, y nada cambia hasta entonces. Devuelve cómo empezar. `urge()` dice si ya es la hora: entonces vale el primer plan que haya.
   */
  function* sal(k, t, urge, suman = false) {
    const vieja = ahora ?? { guion: { estan: {} }, cosas: [], manos: [], nace: t }, chispas = [...brasas], nueva = arma(k), suyas = brasas.splice(0, brasas.length, ...chispas), prisa = k === 'meta' && !suman, papeles = new Map(), siguen = [];
    for (const o of [...nueva.cosas, ...nueva.manos]) if (!vieja.cosas.includes(o) && !vieja.manos.includes(o)) { if (o.userData.sitio) crece(o, 1); o.visible = false; } // aún no se ve, pero ya se sabe lo que ocupa
    yield;
    // (787) El cartero deja pasar primero al globero al terminar la regata.
    const regata = vieja.k === 'barquitos' && k === 'pizza';
    // Al terminar el trueno el osezno sale por la rampa del quiosco.
    // La maestra le conserva su turno y cruza en línea recta al encender los faroles.
    const faroles = vieja.k === 'trueno' && k === 'faroles', fraccion = 0.618, intervalo = 2.4;
    const turnos = turnosDelMapa?.(vieja.k, k, enNavidad) ?? DE_TODOS[`${vieja.k}>${k}`] ?? (regata ? { salen: { cartero: 1 } } : faroles ? { salen: { maestra: fraccion * intervalo } } : {}), suyo = nueva.guion.estan;
    for (const [q, w] of Object.entries(turnos.ancho ?? {})) if (suyo[q]) { suyo[q] = [...suyo[q]]; suyo[q][4] = { ...suyo[q][4], ancho: w }; }
    // (778) Primero se reúnen. Mientras se trazan las llegadas, el destino es
    // la postura de partida y no un punto a mitad del salto o la carrera.
    const alJuntarse = nueva.guion.alJuntarse && !foto && !suman;
    const tranquilo = !prisa && (alJuntarse || vieja.guion.alJuntarse);
    nueva.nace = foto ? 0 : suman ? vieja.nace : alJuntarse ? Infinity : t;
    /** (669) Si a la misma escena llega gente nueva, los que estaban siguen con lo suyo, en el mismo segundo; solo se mueve quien cambia de sitio. */
    const sigueIgual = (q) => {
      const e = vieja.guion.estan[q], n = nueva.guion.estan[q];
      if (e && e === n && (vieja.guion.cocina || nueva.guion.cocina)) return true; // siguen con su mismo tazón
      return suman && (e && n ? [0, 1, 2].every((i) => e[i] === n[i]) : !e && !n && !nueva.guion.fuera?.includes(q));
    };
    const nuevas = nueva.cosas.filter((o) => !vieja.cosas.includes(o) || (!suman && SUELTAS.test(nombreDe(o)))), viejas = vieja.cosas.filter((o) => !nueva.cosas.includes(o)), pisan = [...viejas, ...nueva.cosas].filter((o) => estorbo(nombreDe(o))).map(huella).filter(Boolean);
    // (666) Donde se posa o despega quien vuela no pasa nadie.
    for (const s of gente.todos) for (const e of [vieja, nueva]) if (e.guion.estan[s.quien]?.[4]?.aire?.pisa) { const [x, z] = (enNavidad && e.guion.aparta?.[s.quien]) || e.guion.estan[s.quien]; pisan.push([x, z, 1.5]); }
    pisan.push(...(nueva.guion.rodean?.(vieja.k) ?? []), ...(hoy().amigos ?? [])); // (766) y donde están Puppy y el más chico
    const ocupan = enNavidad ? [...pisan, [NACE[0], NACE[1], 2.1], ...(mags ?? []).filter((m) => m.visible).map((m) => [m.position.x, m.position.z, 0.6])] : pisan, M = mapa(ocupan), van = [], quedan = [], rondan = [], vuelan = [], relevan = new Set(gente.todos.map((s) => s.obj.visible && s.papel?.relevo && !nueva.guion.estan[s.quien] ? s.papel.relevo.quien : null).filter(Boolean));
    for (const s of gente.todos) {
      if (ARRIBA.has(s.quien)) continue;
      // Lo que venía haciendo: su papel de antes, lo de siempre si aún no ha tenido otro, o nada si no estaba (los invitados, como María y José).
      const antes = s.papel === undefined ? papel(s, vieja) : s.papel, a = antes && s.obj.visible ? { ...antes, hace: s.papel === undefined ? antes.hace : s.hace } : null, b = papel(s, nueva);
      papeles.set(s, b);
      if (relevan.has(s.quien)) continue; // (666) entra por quien estaba sentado
      if (!a && !b) continue;
      if (a && b && sigueIgual(s.quien)) { rondan.push({ s, b, t0: t, T: t }); siguen.push([s, b.hace]); continue; }
      if (a?.relevo && !b) { // se levanta, y quien lo releva sale andando
        const q = de[a.relevo.quien];
        van.push({ s: q, a: { hace: a.relevo.hace, guarda: true }, b: papel(q, nueva), t0: t, T: t, espera: a.relevo.dura + 0.6, desde: t + a.relevo.dura, saludos: [], lleva: nueva.manos.filter((o) => dueno(o) === q), deja: [] });
        vuelan.push({ s, a: { ...a, vuela: { dura: a.relevo.dura, va: a.relevo.alza } }, b: null, t0: t, deja: vieja.manos.filter((o) => dueno(o) === s), lleva: [] });
        continue;
      }
      const alas = a?.vuela ?? b?.vuela; // si de un rato va a pie y del otro no, los dos por lo alto
      if (alas) { vuelan.push({ s, a: a && { ...a, vuela: a.vuela ?? alas }, b: b && { ...b, vuela: b.vuela ?? alas }, t0: t, lleva: nueva.manos.filter((o) => dueno(o) === s), deja: vieja.manos.filter((o) => dueno(o) === s) }); continue; }
      const p = a?.deSiempre && b?.deSiempre && !viaje ? sitioEn(s, b, t) : null, q0 = p && sitioEn(s, a, t);
      if (p && Math.hypot(p[0] - q0[0], p[1] - q0[1]) < 0.3) { // sigue en lo suyo y en el mismo sitio (si `aparta` lo corre, va andando); si no se mueve de ahí, los que pasan lo rodean
        // (en su ronda se para casi cinco segundos: con mirar una sola vez parecía quieto, y los demás iban por donde él iba a pasar)
        if ([3, 6, 9, 12].every((u) => { const q = sitioEn(s, b, t + u); return Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.3; })) quedan.push({ s, p, b, t0: t, T: t }); else rondan.push({ s, b, t0: t, T: t }); // el cartero, en su ronda
        siguen.push([s, b.hace]);
        continue;
      }
      van.push({ s, a, b, t0: t, T: t, espera: turnos.salen?.[s.quien], saludos: [], lleva: nueva.manos.filter((o) => dueno(o) === s), deja: vieja.manos.filter((o) => dueno(o) === s) });
    }
    for (const v of van) { v.de = v.a && sitioEn(v.s, v.a, t + 1); v.hacia = v.b && sitioEn(v.s, v.b, t + 7); }
    // Los de más cerca eligen primero; los demás se acomodan a ellos.
    const lejos = (v) => (v.de && v.hacia ? Math.hypot(v.de[0] - v.hacia[0], v.de[1] - v.hacia[1]) : 30), hechos = rondan.map((v) => ({ ...v, siempre: true, pasos: Array.from({ length: 96 }, (_, m) => pasoDe(v, t + m / 4)) }));
    // Al llevar los globos la mano queda justo a la altura de los oseznos.
    // (787) El paso de la fogata se estrecha al doblar. En diciembre el globero
    // lleva la mano a la altura de la cara del osezno al salir del cumpleaños.
    const posada = vieja.k === 'posada' && k === 'fogata', cumple = enNavidad && vieja.k === 'cumple' && k === 'aniversario';
    const juntoAlChico = posada ? 'osezna' : cumple ? 'globero' : '';
    const margen = (a, b) => juntoAlChico && ((a === 'osezno' && b === juntoAlChico) || (b === 'osezno' && a === juntoAlChico)) ? 0.25 : 0;
    const distancia = (a, b) => aire(a, b) + margen(a.quien, b.quien) + (tranquilo && ((a.quien === 'globero' && b.alto < 3) || (b.quien === 'globero' && a.alto < 3)) ? 0.48 : 0);
    const junto = (s, p, yo) => [p[0], p[1], distancia(s, yo) + (nueva.guion.estan[s.quien]?.[4]?.ancho ?? 0) + losDos(s, yo)];
    /** Con quién se toparía `w` por ese camino: se mira cada cuarto de segundo. `con`, con quién más. */
    const choca = (w) => {
      // Si lo suyo se mueve y no se da con él a tiempo, lo que falte se correría en los últimos pasos: mejor salir en otro momento.
      const [xb, zb] = w.via && w.b ? sitioEn(w.s, w.b, w.T) : [], [xv, zv] = w.via ? w.via.donde(w.via.dura) : [], falla = w.via && w.b ? Math.max(0, Math.hypot(xb - xv, zb - zv) - 0.6) : 0;
      let topa = 3 * falla, peor = 0, donde = null, con = null;
      // Cuenta también lo que espera antes de salir y lo que ya lleva en su puesto mientras otros siguen pasando: el de más adentro entra primero.
      const fin = w.b ? Math.max(w.T + 4, ...hechos.filter((h) => h.via).map((h) => h.T)) : w.T;
      // Dos que están cada uno en lo suyo no se estorban si es de la misma escena, la de antes o la nueva; uno en cada una, sí: el cartero ya empezaba su ronda y pasaba por donde el sombrerero aún no se iba.
      const enLoSuyo = (v, u) => (u < v.t0 ? 'antes' : !v.via || u > v.T ? 'ahora' : ''), ronda = !w.via && w.b && w.hacia && [2, 5].some((x) => { const q = sitioEn(w.s, w.b, w.T + x); return Math.hypot(q[0] - w.hacia[0], q[1] - w.hacia[1]) > 0.5; });
      if (w.via || ronda) for (let m = w.a ? 0 : Math.ceil((w.t0 - t) * 4); m < (fin - t) * 4; m++) {
        const u = t + m / 4, [x, z] = pasoDe(w, u), suyo = enLoSuyo(w, u);
        // (669) A quien ya llegó se le sigue mirando mientras dure este camino: el pescador tarda cuarenta segundos en irse, y la fila de la posada ya iba por donde él pasaba.
        for (const h of hechos) {
          if (h.s === w.s || (suyo && (h.siempre || enLoSuyo(h, u) === suyo)) || (!h.b && u > h.T - 0.9) || (!h.a && u < h.t0 + 0.9)) continue;
          const l = (h.pasos[m] ??= pasoDe(h, u)), falta = distancia(h.s, w.s) + 0.1 + losDos(h.s, w.s) - Math.hypot(x - l[0], z - l[1]);
          topa += Math.max(0, falta);
          if (falta > peor) { peor = falta; donde = junto(h.s, l, w.s); con = h; }
        }
      }
      // Dos que estaban pegados (bajo el mismo paraguas) no se van a la vez: al bajar los brazos se daban.
      if (w.via && w.de && !prisa) for (const h of hechos) if (h.via && h.de && Math.abs(h.t0 - w.t0) < 1.3 && Math.hypot(h.de[0] - w.de[0], h.de[1] - w.de[1]) < 1.7) topa += 0.5;
      return { topa, donde, con };
    };
    /** (645) Los caminos ya buscados: al probar otra hora de salida se vuelve a pasar por el mismo. */
    const caminos = new Map();
    const planea = function* (v, i, otra) {
      const chico = v.s.alto < 3, sale0 = t + (v.espera ?? 0) + (prisa ? 0.1 : 0.55) + ((i * fraccion) % 1) * (prisa ? 0.3 : intervalo), otros = [...van.filter((w) => w !== v && w.hacia).map((w) => junto(w.s, w.hacia, v.s)), ...van.filter((w) => w !== v && w.de && !w.pasos).map((w) => junto(w.s, w.de, v.s)), ...quedan.map((w) => junto(w.s, w.p, v.s))];
      let mejor = otra ? { ...v } : null;
      // (645) Por el callejón y por detrás de la iglesia se pasa de uno en uno: ahí no hay cómo rodear a nadie, así que quien entra o sale espera su turno.
      let sitio = '', N = null;
      const camino = (de, al, por) => {
        const c = `${sitio}|${de}|${al}|${por ? (por.sale ?? por.entra).x : ''}`;
        if (!caminos.has(c)) caminos.set(c, ruta(N ??= conGente(M, [...otros, ...esquiva, ...(ancho(v.s) ? (fino?.holgados ?? holgados)(ancho(v.s) + 0.8, ocupan) : [])]), de, al, por));
        return caminos.get(c).map((q) => [...q]);
      };
      const esquiva = [], enFila = !v.a || !v.b, vueltas = prisa ? 2 : enFila || otra ? 18 : 8;
      for (let n = 0; n < vueltas; n++) {
        const aqui = [...otros, ...esquiva].map((q) => q.map((y) => y.toFixed(1))).sort().join(' ');
        if (aqui !== sitio) { sitio = aqui; N = null; }
        const t0 = prisa ? sale0 : n % 2 && sale0 - n * 0.3 > t + (v.espera ?? 0) + 0.4 ? sale0 - n * 0.3 : sale0 + n * 0.5, w = { ...v, t0, T: t0 + 6 };
        if (v.a) w.de = sitioEn(v.s, v.a, t0);
        // A dónde llega depende de cuándo llega, si su puesto se mueve: se afina en dos vueltas.
        const ya = v.a && v.b && sitioEn(v.s, v.b, t0); // si su puesto se mueve, estar cerca de donde pasará no es estar ya en él
        let llega = w.T;
        for (let k2 = 0; k2 < 6; k2++) {
          const antes = w.hacia;
          if (v.b) w.hacia = sitioEn(v.s, v.b, llega);
          if (ya && Math.hypot(w.de[0] - ya[0], w.de[1] - ya[1]) < 0.4) { w.via = null; w.T = t0; w.hacia = ya; break; }
          if (k2 && (!w.hacia || Math.hypot(antes[0] - w.hacia[0], antes[1] - w.hacia[1]) < 0.02)) break;
          const de = w.a?.sube?.pie ?? w.de ?? [0, 0], al = w.b?.sube?.pie ?? w.hacia ?? [0, 0];
          const P = w.a && w.b ? camino(de, al) : (ancho(v.s) ? ANCHA : SALIDAS).map((x) => camino(de, al, w.a ? { sale: x } : { entra: x })).sort((p, q) => largoDe(p) - largoDe(q))[n > 9 && n % 3 === 0 && !ancho(v.s) ? 1 : 0]; // y si hay mucha fila, por la otra salida
          if (w.b && !w.b.sube) fino?.alPaso(v.s, P, w.hacia, sitioEn(v.s, v.b, llega + 0.5));
          rodea(P, otros);
          // (772) Dentro del vano la entrada y la salida siguen el mismo eje en sentidos opuestos.
          if (w.a?.sube) P.unshift(w.de, ...(w.a.vano?.via ?? []));
          if (w.b?.sube) P.push(...(w.b.vano?.via.slice().reverse() ?? []), w.hacia);
          const L = largoDe(P);
          w.vel = tranquilo ? (chico ? 1.59 : 1.94) : tope(L / 8.5, chico ? 2.5 : 2.3, w.a?.sube || w.b?.sube ? 2.8 : v.s.trote ?? 3.8) * (prisa ? 1.7 : 1);
          w.via = paseo(P, w.vel, tranquilo ? 0.82 : undefined);
          w.T = t0 + w.via.dura;
          llega = mezcla(llega, w.T, k2 > 1 ? 0.6 : 1);
        }
        yield;
        const { topa, donde } = choca(w);
        yield;
        if (!mejor || topa < mejor.topa - basta(v.s)) { mejor = w; mejor.topa = topa; }
        if (topa < basta(v.s)) break;
        if (donde && Math.hypot(donde[0] - (w.hacia ?? donde)[0], donde[1] - (w.hacia ?? donde)[1]) > 1.6 && (n < 4 || n % 4 === 0)) esquiva.push(donde);
        if (esquiva.length > 3) esquiva.shift();
      }
      Object.assign(v, mejor, { tranquilo, zancada: (v.s.alto / 3.55) * (tranquilo ? 2.24 : 2 * Math.sqrt(mejor.vel / 2.3 || 1)) });
      // Si su puesto se mueve (el cartero en su ronda), lo que falte para dar justo con él se reparte en los últimos pasos.
      if (v.via) { v.trae = v.a && velocidad(v.s, v.a, v.t0); v.sigue = v.b && velocidad(v.s, v.b, v.T); }
      if (v.via && v.b) { const [x, z] = sitioEn(v.s, v.b, v.T), [x2, z2] = v.via.donde(v.via.dura); v.resto = [x - x2, z - z2]; }
      v.pasos = Array.from({ length: Math.max(72, Math.ceil((v.T - t) * 4) + 1) }, (_, m) => pasoDe(v, t + m / 4));
      hechos.push(v);
    };
    const repiensa = function* (v) {
      v.topa = choca(v).topa;
      if (!v.via || v.topa < basta(v.s)) return;
      hechos.splice(hechos.indexOf(v), 1);
      yield* planea(v, van.indexOf(v), true);
    };
    /** Acomoda a todos, en ese orden, y dice cuánto se toparían aún. */
    const acomoda = function* (orden) {
      hechos.length = rondan.length;
      for (const v of van) v.pasos = null;
      for (const v of orden) yield* planea(v, van.indexOf(v));
      // (645) El que eligió primero no sabía por dónde irían los demás: vuelve a elegir, ya con el camino de todos a la vista. Si no hay por dónde, cede el otro.
      if (!prisa) for (const v of orden) {
        if (urge()) break;
        yield* repiensa(v);
        const { topa, con } = v.via ? choca(v) : {};
        if (topa >= 0.3 && van.includes(con)) { yield* repiensa(con); yield* repiensa(v); }
      }
      return van.reduce((n, v) => n + (v.topa = v.via ? choca(v).topa : 0), 0);
    };
    // Quienes entran o salen por las puertas empatan a 30 m. En un cruce
    // estrecho desempata la primera invitación de estos dos guiones, como
    // al abrir aquí la plaza. Los vecinos de siempre van primero, en su orden.
    const invitados = turnos.porGuion ? [...(INVITA[vieja.k] ?? []), ...(INVITA[k] ?? [])].map(([q]) => q) : null;
    van.sort((p, q) => lejos(p) - lejos(q) || (invitados ? invitados.indexOf(p.s.quien) - invitados.indexOf(q.s.quien) : 0));
    let queda = 1e9, mejores = null;
    // Los de más cerca primero. Si así se estorban (una rueda de asientos por donde hay que pasar), los de más adentro primero, y los demás detrás.
    const limpios = van.map((v) => ({ ...v }));
    for (const orden of prisa ? [van] : [van, [...van].reverse(), [...van].sort((p, q) => (p.hacia?.[0] ?? 0) - (q.hacia?.[0] ?? 0)), [...van].sort((p, q) => (q.hacia?.[0] ?? 0) - (p.hacia?.[0] ?? 0))]) {
      const n = yield* acomoda(orden);
      if (n < queda - (fino ? 0.02 : 0.3)) { queda = n; mejores = van.map((v) => ({ ...v })); }
      if (queda < (fino ? 0.05 : 0.6) || urge()) break; // (722) con el paso fino no basta con que casi quepan: se prueban los otros órdenes
      van.forEach((v, i) => { for (const k in v) delete v[k]; Object.assign(v, limpios[i]); });
    }
    van.forEach((v, i) => Object.assign(v, mejores[i]));
    yield* apartan([...van, ...rondan, ...quedan], ocupan, distancia); // (los que se quedan quietos también cuentan: al hacerse a un lado, se les metían encima)
    // Los que se cruzan de frente se saludan.
    for (let i = 0; i < van.length; i++) for (let j = i + 1; j < van.length; j++) {
      yield;
      const p = van[i], q = van[j];
      if (!p.via || !q.via || prisa) continue;
      let cerca = 4.4, cuando = 0;
      for (let u = Math.max(p.t0, q.t0) + 0.9; u < Math.min(p.T, q.T) - 0.7; u += 0.15) {
        const [x, z, r] = p.via.en(u - p.t0), [x2, z2, r2] = q.via.en(u - q.t0), d = Math.hypot(x - x2, z - z2);
        if (d < cerca && Math.cos(r - r2) < 0.25) { cerca = d; cuando = u; }
      }
      if (!cuando || ![p, q].every((v) => v.saludos.every((x) => Math.abs(x.t - cuando) > 2.6))) continue;
      // (645) Si lleva a alguien pegado, la patita le daba en la cabeza: solo se miran.
      const pegados = (v) => [1.6, 1.2, 0.8, 0.5].some((n) => { const u = cuando - n, a = anduvo(v, u); return [...van, ...rondan, ...quedan].some((w) => { if (w === v || (!w.b && u > w.T) || (w.via && !w.a && u < w.t0)) return false; const b = anduvo(w, u); return Math.hypot(a[0] - b[0], a[1] - b[1]) < 2.8; }); });
      // Se elige la mano una vez, antes del cruce. En una curva el vecino
      // puede pasar de un lado al otro cuando la patita ya está arriba.
      for (const [v, con] of [[p, q], [q, p]]) {
        const [x, z, r] = pisa(v, cuando - 1.1), [a, b] = pisa(con, cuando - 1.1);
        const lado = gira(0, Math.atan2(a - x, b - z) - r, 1) > 0 ? 1 : -1;
        v.saludos.push({ t: cuando, con, pegados: pegados(v), lado });
      }
    }
    // (645) Quien cambia de tarea sin moverse de su sitio espera a que se aparte el que tiene pegado: si no, al voltear le metía la cara.
    for (const v of van) if (!v.via && v.de) for (const w of van) if (w.via && w.de && v.t0 < w.t0 + 1 && Math.hypot(w.de[0] - v.de[0], w.de[1] - v.de[1]) < aire(v.s, w.s)) v.t0 = v.T = w.t0 + 1;
    const actuan = van.filter((v) => v.b && !v.b.deSiempre).map((v) => v.T).sort((p, q) => p - q), llegan = Math.min(t + 15, actuan.at(-1) ?? t), pronto = Math.max(t + 0.6, (actuan[Math.floor(actuan.length * 0.35)] ?? t) - 0.9, ...van.filter((v) => v.a?.suya).map((v) => v.t0 + 1.5)), libre = (o, desde) => { const h = huella(o); let l = desde; if (h) for (const v of van) if (!v.b?.suya) for (let u = desde; u < v.T - 0.2; u += 0.25) if (v.via && u > v.t0 - 0.5 ? dentro(h, pisa(v, u), 0.2) : v.de && u < v.t0 && dentro(h, v.de, 0.2)) l = Math.max(l, u + 0.35); return l; };
    const guardan = Math.max(t + 0.3, ...van.filter((v) => v.a && !v.a.deSiempre).map((v) => v.t0 + (v.a.suya ? 1 : 0.3))), estorba = (o) => { const h = huella(o); let l = guardan; if (h) for (const v of van) for (let u = v.t0 + 1; v.via && u < v.T; u += 0.25) if (!dentro(h, v.de ?? [0, 0]) && dentro(h, pisa(v, u))) { l = Math.min(l, u - 0.8); break; } return Math.max(t + 0.1, l); };
    // (666) Los que no van a pie salen y entran por lo suyo, sin rozar a nadie: primero se va lo que hacía y después llega lo nuevo.
    for (const v of vuelan) { v.t1 = v.a ? v.t0 + v.a.vuela.dura : v.t0; v.t2 = v.b ? Math.max(v.t1, t + 1.2, v.b.vuela.pisa ? Math.max(t, ...van.map((w) => w.T)) - 0.55 * v.b.vuela.dura : t) : v.t1; v.T = v.b ? v.t2 + v.b.vuela.dura : v.t1; }
    const seVan = [], salen = [];
    for (const o of viejas) { seVan.push({ o, t: SUELTAS.test(nombreDe(o)) ? t : estorba(o), suelta: SUELTAS.test(nombreDe(o)) }); yield; }
    for (const o of nuevas) { const suelta = SUELTAS.test(nombreDe(o)); salen.push({ o, suelta, t: suelta ? (prisa ? t : llegan) : /^puerta/.test(nombreDe(o)) ? t + 0.6 : libre(o, prisa ? t : pronto) }); yield; }
    for (const v of van) if (v.via) { metros(v, v.t0); yield; }
    const suViaje = { van, vieja, ini: t, fin: Math.max(t + 1.3, ...van.map((v) => v.T + 0.6), ...vuelan.map((v) => v.T), llegan + 0.7), prisa, vuelan, viejas: seVan, nuevas: salen };
    if (globalThis.CHIVATO) globalThis.CHIVATO({ nuevas: salen.map((x) => [nombreDe(x.o), x.t - t, huella(x.o)]), viejas: seVan.map((x) => [nombreDe(x.o), x.t - t]), van: van.map((v) => [v.s.quien, v.de, v.hacia, +(v.t0 - t).toFixed(1), +(v.T - t).toFixed(1), v.saludos.length, (v.aparta ?? []).length, +(v.topa ?? 0).toFixed(1)]) });
    return () => {
      viaje = suViaje;
      if (alJuntarse) nueva.nace = viaje.fin;
      brasas.splice(0, brasas.length, ...suyas);
      for (const [s, b] of papeles) s.papel = b;
      for (const [s, hace] of siguen) s.hace = hace;
      for (const v of van) {
        v.s.hace = (u, q) => anda(v, u, q);
        for (const o of v.lleva) if (!v.deja.includes(o)) crece(o, 0);
      }
      for (const v of vuelan) {
        v.s.hace = porElAire(v);
        for (const o of v.lleva) crece(o, 1);
      }
      for (const x of salen) if (x.suelta) x.o.visible = false; else crece(x.o, 0);
      ahora = nueva;
    };
  }
  /** (645) Lo que se está pensando: `sale`, en qué segundo empiezan a irse; `plan`, el que lo decide; `listo`, cómo empezar. */
  let piensa = null;
  const SALEN = 2.4, RATITO = 5;
  /** Piensa otro ratito. Si ya es la hora, acaba con lo que tenga; `globalThis.DE_CORRIDO`, sin mirar el reloj, para medir siempre lo mismo (movimiento.mjs). */
  function sigue(t) {
    const hasta = globalThis.DE_CORRIDO || t >= piensa.sale ? Infinity : performance.now() + RATITO;
    while (!piensa.listo && performance.now() < hasta) { const { done, value } = piensa.plan.next(); if (done) piensa.listo = value; }
    if (t < piensa.sale) return;
    const { listo } = piensa;
    piensa = null;
    listo();
  }
  /** Lo que dura el impulso de quien ya venía andando. */
  const IMPULSO = 0.9;
  /** Los metros que de verdad lleva andados, con sus pasos a un lado y su impulso: las patas dan vueltas con ellos y no con los del camino. */
  function metros(v, u) {
    const n = Math.max(1, Math.ceil(v.via.dura / 0.05)), h = v.via.dura / n, i = tope((u - v.t0) / v.via.dura) * n, k = Math.min(n - 1, Math.floor(i));
    if (!v.metros) { v.metros = [0]; for (let j = 1, a = pisa(v, v.t0); j <= n; j++) { const b = pisa(v, v.t0 + j * h); v.metros.push(v.metros[j - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); a = b; } }
    return mezcla(v.metros[k], v.metros[k + 1], i - k);
  }
  /** A qué velocidad lo lleva un papel en ese momento, si es que anda: [x, z, metros por segundo]. */
  const velocidad = (s, p, t) => { const a = sitioEn(s, p, t - 0.05), b = sitioEn(s, p, t + 0.05), x = (b[0] - a[0]) / 0.1, z = (b[1] - a[1]) / 0.1, v = Math.hypot(x, z); return v > 0.3 && v < 6 ? [x, z, v] : null; };
  /** Dónde pisa alguien en el segundo `u` de su viaje: su camino y, si iba a toparse con otro, un paso a un lado. */
  /** Dónde está en ese momento: antes de salir, donde lo tenga lo que hacía; luego, por su camino; y al llegar, donde lo tenga lo nuevo. */
  const pasoDe = (v, u) => { const q = u < v.t0 ? v.a : !v.via || u > v.T ? v.b : null; return q ? sitioEn(v.s, q, u) : v.via ? v.via.donde(tope(u - v.t0, 0, v.via.dura)) : v.hacia ?? v.de; };
  /** Lo mismo, contando que quien aún no sale, o ya llegó, puede estarse moviendo en lo suyo. */
  const anduvo = (v, u) => ((u < v.t0 ? v.a : !v.via || u > v.T ? v.b : null) ? pasoDe(v, u) : pisa(v, u));
  const pisa = (v, u) => {
    if (!v.via) return v.hacia ?? v.de ?? sitioEn(v.s, v.b ?? v.a, u); // (666) quien no se mueve de su sitio no trae ninguno: al mirar un segundo antes del cambio, se caía
    const l = v.via.en(tope(u - v.t0, 0, v.via.dura));
    // Quien venía andando no se frena en seco para empezar otro camino: gasta lo que traía mientras arranca; y si a donde llega ya se anda, entra al paso.
    for (const [w, n] of [[v.trae, u - v.t0], [v.sigue, v.T - u]]) if (w && (v.tranquilo || n > 0) && n < IMPULSO) {
      // Al cambiar de camino suelta el paso que traía sin frenarlo antes del primer apoyo.
      const pasoDado = Math.max(0, n), queda = 1 - pasoDado / IMPULSO, k = pasoDado * queda ** 2;
      l[0] += w[0] * k; l[1] += w[1] * k;
      l[4] = Math.max(l[4], tope((w[2] * queda) / v.vel));
    }
    if (v.resto) { const k = paso(Math.max(v.t0, v.T - Math.max(1.6, Math.hypot(...v.resto) / 1.4)), v.T, u); l[0] += v.resto[0] * k; l[1] += v.resto[1] * k; }
    for (const { t: c, x, z } of v.aparta ?? []) { const k = paso(c - 1.7, c - 0.1, u) * (1 - paso(c + 0.1, c + 1.7, u)) * paso(v.t0, v.t0 + 0.8, u) * (1 - paso(v.T - 0.8, v.T, u)); l[0] += x * k; l[1] += z * k; }
    // Deja hacer los desvíos en la plaza, pero no dentro de los postes de la rampa.
    const vano = v.a?.vano ?? v.b?.vano;
    if (vano) {
      const d = v.a?.vano ? l[3] : v.via.largo - l[3], k = paso(vano.radio + 1.7, vano.radio + 3.3, d);
      const [x, z] = v.via.punto(l[3]);
      l[0] = mezcla(x, l[0], k); l[1] = mezcla(z, l[1], k);
    }
    return porElMedio(l);
  };
  /** (722) Junto a un mueble, con las manos ocupadas: el mismo paso a un lado que se le da a otro oso. */
  function* delMueble(v, ocupan) {
    if (!fino || !v.via || !ancho(v.s)) return;
    for (const p of fino.alMueble((u) => anduvo(v, u), v.t0 + 0.4, v.T - 0.4, ancho(v.s), ocupan)) (v.aparta ??= []).push(p);
    yield;
  }
  /** Si aun así dos se topan, el que anda da un paso a un lado; si andan los dos, la mitad cada uno. */
  function* apartan(van, ocupan, distancia) {
    for (let vuelta = 0; vuelta < 6; vuelta++) for (let i = 0; i < van.length; i++) for (let j = 0; j < i; j++) {
      yield;
      if (!j) yield* delMueble(van[i], ocupan);
      if (i === 1) yield* delMueble(van[0], ocupan);
      const p = van[i], q = van[j], ini = Math.min(p.via ? p.t0 : 1e9, q.via ? q.t0 : 1e9), fin = Math.max(p.via ? p.T : 0, q.via ? q.T : 0);
      const cabe = distancia(p.s, q.s) + (fino ? losDos(p.s, q.s) : 0);
      let d0 = cabe - 0.08, c = 0, l = null;
      for (let u = ini; u < fin; u += 0.12) {
        const a = anduvo(p, u), b = anduvo(q, u), d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (d < d0) { d0 = d; c = u; l = [a, b]; }
      }
      if (!l) continue;
      const va = (v) => (v.via && c > v.t0 + 0.2 && c < v.T - 0.2 ? 1 : 0), A = va(p), B = va(q), [a, b] = l, r = A ? a[2] : b[2];
      if (!A && !B) continue;
      let x = a[0] - b[0], z = a[1] - b[1];
      if (d0 < 0.25) { x = Math.cos(r); z = -Math.sin(r); }
      const n = Math.hypot(x, z), falta = (cabe - d0) / (A + B);
      if (A) (p.aparta ??= []).push({ t: c, x: (x / n) * falta, z: (z / n) * falta });
      if (B) (q.aparta ??= []).push({ t: c, x: (-x / n) * falta, z: (-z / n) * falta });
    }
    // (645) Muchos pasos a un lado seguidos se suman y parecen un tirón: mejor pasar rozando que salir disparado.
    for (const v of van) for (let n = 0; v.via && v.aparta?.length > 2 && n < 8; n++) {
      let tiron = 0;
      for (let u = v.t0, a = pisa(v, u); u < v.T; u += 0.1) { const b = pisa(v, u + 0.1); tiron = Math.max(tiron, Math.hypot(b[0] - a[0], b[1] - a[1])); a = b; }
      if (tiron < 0.52) break;
      for (const x of v.aparta) { x.x *= 0.75; x.z *= 0.75; }
      yield;
    }
  }
  /** A qué altura va quien sube o baja por una escalera, según lo que lleva andado; los demás, por el suelo. */
  const porEscalera = ({ a, b, via }, d, piso) => (b?.sube && d > via.largo - b.sube.largo ? mezcla(piso, b.sube.y, 1 - (via.largo - d) / b.sube.largo) : a?.sube && d < a.sube.largo ? mezcla(a.sube.y, piso, d / a.sube.largo) : piso);
  /** Lo que tarda en bajar de donde estaba: de los hombros o de una tarima, más que del bordillo. */
  const BAJA = (alto) => 0.5 + 0.28 * Math.abs(alto);
  /** (666) Quien no llega a pie: `va` lo pone donde toca entre fuera (0) y su sitio (1), y puede cambiar lo que hace mientras tanto. */
  const porElAire = (v) => (t, s) => {
    const { a, b, t0, t1, t2, T } = v;
    if (a && t < t1) return a.vuela.va(s, 1 - tope((t - t0) / (t1 - t0)), a.hace(Math.min(t, t0), s), t);
    if (!b) return a.hace(t0, s);
    return b.vuela.va(s, tope((t - t2) / (T - t2)), b.hace(t, s), t);
  };
  /** Lo que hace quien va de camino: acaba lo suyo, se voltea, anda y, al llegar, se pone a lo nuevo. */
  function anda(v, t, s) {
    const { a, b, t0, T, via } = v, o = s.obj;
    if (!via) { // ya está en su sitio: solo cambia de tarea
      const k = paso(t0, t0 + 0.8, t), h1 = a.hace(Math.min(t, t0 + 0.8), s);
      if (t <= t0) return h1;
      const { x, y, z } = o.position, r = o.rotation.y, rx = o.rotation.x, rz = o.rotation.z, h2 = b.hace(t, s);
      o.position.set(mezcla(x, o.position.x, k), mezcla(y, o.position.y, k), mezcla(z, o.position.z, k));
      o.rotation.set(mezcla(rx, o.rotation.x, k), gira(r, o.rotation.y, k), mezcla(rz, o.rotation.z, k));
      return entre(h1, h2, k);
    }
    // Al despedirse de quien lo ha parado, puede estar girando todavía.
    // Su último medio segundo pierde velocidad hasta detenerse en t0.
    const hasta = v.tranquilo && !v.trae && Math.abs(t - t0) < 0.25 ? t0 - (t0 + 0.25 - t) ** 2 : Math.min(t, t0);
    const h0 = a && t < t0 + 1.2 ? a.hace(hasta, s) : null, r0 = o.rotation.y, y0 = o.position.y;
    // (645) Quien está recostado (el farolero en su llanta) se endereza para salir y se va echando al llegar.
    // Queda tiempo para posar las patas del salto en curso, no para empezar otro.
    if (v.tranquilo && h0?.brinca && t > t0 - 1.04) h0.brinca = 0;
    const kA = h0 ? 1 - paso(t0 - 0.4, t0 + 0.5, t) : 0, echa = [o.rotation.x * kA, o.rotation.z * kA];
    // Antes de echar a andar mira hacia donde va y se encoge un poco; quien ya venía andando, no.
    const sale = a && !v.trae && t < t0 + 0.4 ? antesDeIr(pisa(v, t0 + 0.3)[2] - r0, t0 - t) : null;
    if (a && t < t0 - 0.4) return sale ? { ...h0, gira: (h0.gira ?? 0) + sale.gira, prepara: sale.prepara } : h0;
    const [x, z, angulo, d, brio] = pisa(v, t), vano = a?.vano ?? b?.vano, resto = a?.vano ? d : via.largo - d;
    const rumbo = vano?.mira != null ? gira(vano.mira, angulo, paso(3.55, 5.65, resto)) : angulo;
    const dx = 0.4 * Math.sin(rumbo), dz = 0.4 * Math.cos(rumbo), piso = (suelo(x - dx, z - dz) + suelo(x, z) + suelo(x + dx, z + dz)) / 3, y = porEscalera(v, d, piso);
    const gA = !a ? 1 : v.tranquilo ? paso(t0 - 0.375, t0 + 0.865, t) : paso(t0 - 0.25, t0 + 0.6, t), gB = !b ? 0 : v.tranquilo ? paso(T - 0.6, T + 0.565, t) : paso(T - 0.5, T + 0.4, t);
    // De camino lleva en la mano lo que va a usar.
    if (v.postura === undefined && ((v.lleva.length && b) || (a?.suya && !b))) v.postura = postura(v);
    const cargan = v.postura ?? null, giro = (gA < 1 ? Math.sin(Math.PI * gA) : 0) + (gB > 0 && gB < 1 ? Math.sin(Math.PI * gB) : 0);
    const fuerza = paso(0, 1, brio);
    let h = { anda: v.tranquilo ? fuerza + (1 - fuerza) * 0.4 * giro : Math.max(brio, 0.4 * giro), zanco: metros(v, t) / v.zancada + (v.tranquilo && v.trae ? 0 : 0.5 * gA) + (v.tranquilo && v.sigue ? 0 : 0.5 * gB), toca: h0?.toca, propio: true, ...(cargan && { manos: cargan }) };
    for (const { t: c, con, pegados, lado } of v.saludos) {
      // (645) Levanta la patita cuando lo ve venir y ya la bajó al cruzarse: si no, se la pasaba por la cara.
      const k = paso(c - 1.7, c - 1.1, t) * (1 - paso(c + 0.15, c + 0.75, t)), alza = paso(c - 1.9, c - 1.24, t) * (1 - paso(c - 0.96, c - 0.29, t));
      if (k <= 0 && alza <= 0) continue;
      const [x2, z2] = pisa(con, t), l = gira(0, Math.atan2(x2 - x, z2 - z) - rumbo, 1), libre = [lado, -lado].find((n) => !cargan?.[n > 0 ? 1 : 0]);
      h = { ...h, gira: tope(l, -0.85, 0.85) * k, ...(libre && !pegados && s.quien !== 'musico' && { saluda: 0.92 * alza, brazo: libre }) };
    }
    if (v.pie !== undefined && !h0) h.zanco += v.pie;
    if (h0) {
      const pie = h.zanco;
      h = entre(h0, h, paso(t0 - 0.4, t0 + 0.3, t));
      if (v.tranquilo && v.trae) {
        // Al coger el camino, sigue con la pata que traía y cambia la longitud
        // del paso a lo largo de la primera vuelta, cuando ya ha doblado.
        if (t >= t0) v.pie ??= h0.zanco ?? 0;
        const largo = v.zancada / (2.1 * (s.crecio || 1));
        h.zanco = t < t0 ? h0.zanco ?? 0 : v.pie + pie * mezcla(largo, 1, paso(t0, t0 + 1.16, t));
      }
    }
    if (v.tranquilo) h.cambia = true;
    if (sale) h = { ...h, gira: (h.gira ?? 0) + sale.gira, prepara: sale.prepara };
    let rf = rumbo, yb = v.hacia?.[2] ?? y, xf = x, zf = z;
    if (b && t > T - 0.6) {
      const h2 = b.hace(t, s);
      // Si a lo suyo le tocaba un brinco a medias, espera al siguiente.
      if (!v.brinca && (h2.brinca ?? 0) > 0.12) h2.brinca = 0; else v.brinca = true;
      const k = paso(T - 0.4, T + 0.45, t), pie = h.zanco;
      h = entre(h, h2, k);
      // Si llega a una fila en marcha sigue con el pie que iba, y el motor lo pone al paso de los demás poco a poco (peso.js).
      h.zanco = t > T && h2.anda > 0.05 ? h2.zanco ?? 0 : pie;
      rf = o.rotation.y;
      yb = o.position.y;
      if (t > T) { xf = o.position.x; zf = o.position.z; }
      const kB = paso(T - 0.2, T + 0.8, t);
      echa[0] += o.rotation.x * kB; echa[1] += o.rotation.z * kB;
    }
    const sube = b ? paso(T - 0.7 - 0.25 * Math.abs(yb - y), T, t) : 0, yf = mezcla(y, yb, sube); // a unos hombros o a una tarima se sube con más tiempo
    if (gA > 0) v.ladoA ??= Math.sign(gira(0, rumbo - r0, 1)) || 1;
    if (gB > 0) v.ladoB ??= Math.sign(gira(0, rf - rumbo, 1)) || 1;
    if (t < t0) { o.rotation.set(echa[0], gira(r0, rumbo, gA, v.ladoA), echa[1]); return h; }
    const altura = a && t < t0 + BAJA(y0 - yf) ? mezcla(y0, yf, paso(t0, t0 + BAJA(y0 - yf), t)) : yf;
    o.position.set(xf, vano ? (resto < vano.radio + 2 ? vano.altura(zf) : piso) : altura, zf);
    o.rotation.set(echa[0], gB > 0 ? gira(gA < 1 ? gira(r0, rumbo, gA, v.ladoA) : rumbo, rf, gB, v.ladoB) : gira(r0, rumbo, gA, v.ladoA), echa[1]);
    return h;
  }
  /** Las manos con que se carga algo por el camino: las del puesto al que va, pero quietas. */
  function postura(v) {
    const o = v.s.obj, a = o.position.clone(), r = o.rotation.clone(), h = v.b ? v.b.hace(v.T, v.s) : v.a.hace(v.t0, v.s), m = v.b || h.consigo ? h.manos : null;
    o.position.copy(a);
    o.rotation.copy(r);
    return m?.map((x) => (Array.isArray(x) ? x[0] : x)) ?? null;
  }
  function pasea(t) {
    const { van, viejas, nuevas, vieja, fin, vuelan } = viaje;
    for (const v of vuelan) {
      const antes = Boolean(v.a) && t < v.t1, ya = Boolean(v.b) && t > v.t2;
      v.s.obj.visible = antes || ya;
      for (const o of v.deja) if (!v.lleva.includes(o)) o.visible = antes;
      for (const o of v.lleva) o.visible = ya || (antes && v.deja.includes(o));
    }
    for (const v of van) {
      v.s.obj.visible = v.desde ? t >= v.desde && (Boolean(v.b) || t < v.T) : v.a ? Boolean(v.b) || t < v.T : t > v.t0;
      for (const o of v.deja) if (!v.lleva.includes(o)) { const c = v.a?.suya && !v.b ? v.T : v.t0; crece(o, 1 - paso(c - 0.45, c - 0.05, t)); }
      for (const o of v.lleva) crece(o, v.deja.includes(o) ? 1 : paso(v.t0, v.t0 + 0.45, t));
      const g0 = v.a?.guarda ? 0 : 1, g1 = v.b?.guarda ? 0 : 1;
      if (v.b) v.s.suelta(v.a ? mezcla(g0, g1, paso(v.t0 - 0.3, v.t0 + 0.35, t)) : g1);
    }
    if (viejas.some((x) => t < x.t + 0.5)) vieja.guion.mueve?.(t - vieja.nace, t);
    for (const { o, t: c, suelta } of viejas) if (suelta) o.visible = false; else crece(o, 1 - paso(c, c + 0.45, t));
    for (const { o, t: c, suelta } of nuevas) if (suelta) o.visible = t >= c; else crece(o, paso(c, Math.min(c + (o.userData.tarda ?? 0.55), Math.max(c + 0.55, fin)), t)); // (846) `tarda`: lo muy grande crece despacio, mientras llegan los que lo van a usar
    alumbra(paso(viaje.ini + 0.8, viaje.ini + 2.6, t));
    if (t < fin) return;
    for (const v of vuelan) { if (v.b) v.s.hace = v.b.hace; v.s.obj.visible = Boolean(v.b); }
    for (const v of van) { if (v.b) v.s.hace = v.b.hace; v.s.obj.visible = Boolean(v.b); }
    viaje = null;
    alumbra();
  }
  /** La luz va con el momento; si no hay ninguno, con los Reyes. */
  function alumbra(k = 1) {
    if (ahora?.guion.luz) luz.set(...ahora.guion.luz);
    else if (mags?.[1].visible) luz.set(mags[1].position.x + 0.6, 2.6, mags[1].position.z + 1.6, 5.5);
    else luz.set(0, -99, 0, 1);
    luz.w *= Math.max(0.01, k);
  }
  return {
    grupo: G, luz, alto: [chis.userData.alto, ALTO_AGUA],
    /** El momento que toca. Con la página abierta, cada quien va andando de lo que hacía a lo que le toca. */
    pon(turno, deUna, con = '', navidad = false, juega = true) {
      const suyo = MOMENTO[turno] ?? '', k = GUION[turno] ? turno : GUION[suyo] ? suyo : ''; // (941) lo que trae un archivo aparte, cuando llegue
      const mueve = navidad !== enNavidad && !k && !puesto; // de un día al otro, con la plaza vacía o recién abierta
      enNavidad = navidad;
      if (juega !== juegan) { juegan = juega; if (k === puesto && con === dato && !mueve && ahora) { if (deUna) coloca(k); else suman = k; } } // (733) los demás siguen en lo suyo
      if (k === puesto && con === dato && !mueve) return;
      dato = con;
      if (deUna || (!k && !puesto)) coloca(k);
      else {
        const deYa = k === 'meta' || foto, sale = deYa ? reloj0 : reloj0 + SALEN;
        puesto = k;
        piensa = { sale, plan: sal(k, sale, () => !deYa && !globalThis.DE_CORRIDO && reloj0 >= sale - 0.8), listo: null };
        if (deYa) sigue(sale);
      }
    },
    /** (665) Los ratos que llegan después, en su propio archivo (aparte.js), con sus invitados. Reciben los de siempre, para sumarse a ellos en vez de copiarlos. `deUna`: con el movimiento reducido no hay cuadros en los que llegar, y aparecen en su sitio. */
    suma({ guiones, invitan, prenden = [], anchos = {}, juegan: ratos, fino: f, turnos = f?.turnos }, deUna) { if (f) fino = f; if (turnos) turnosDelMapa = turnos; if (ratos?.has(puesto) && !ahora) coloca(puesto); for (const k of prenden) conFaroles.add(k); Object.assign(ANCHO, anchos); const mas = guiones({ pieza, lleva, enCabeza, cinne, invita, reloj, cosas, de, copas, chispa, brinda, pasaFuente, ronda: gente.ronda, GUION: { ...GUION }, extra: (o) => G.add(o), prestado: (k, o) => { if (!cosas.has(k)) cosas.set(k, o); return o; }, foto, hoy, luz }); Object.assign(GUION, mas); Object.assign(INVITA, invitan); if (ahora && (mas[puesto] || ratos?.has(puesto))) { if (deUna) coloca(puesto); else suman = puesto; } },
    /** (666) Si en lo que toca los faroles los prende alguien de la plaza: cuánto alumbra cada uno, en el orden de la ronda (luces.js). */
    get prende() { return !conFaroles.has(puesto) ? null : ahora?.guion.prende?.() ?? APAGADOS; },
    /** De camino de un momento a otro. */
    get deCamino() { return Boolean(viaje || piensa); },
    /** (816) Los segundos que le quedan en la plaza a quien ya va de salida. */
    seVa: (s) => (viaje?.van.find((v) => v.s === s && !v.b)?.T ?? Infinity) - reloj0,
    /** Lo que ha sacado a la plaza, para quien pase por ahí (luces.js). */
    get estorbos() { return [...(ahora?.cosas ?? []).filter((o) => estorbo(nombreDe(o))).map(huella).filter(Boolean), ...(enNavidad ? [[NACE[0], NACE[1], 2.1]] : [])]; },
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
    /** (711) Los tres Reyes, si van camino del portal: dónde está cada uno. */
    get reyes() { return mags?.[0].visible ? mags.map((o) => o.position) : []; },
    /** Si hay gente bañándose en la laguna: los patos se arriman al río (laguna.js). */
    get nada() { return Boolean(ahora?.guion.nada); },
    /** Cuántos clavados van, para quien los oye; −1 si no hay nadie en el muelle. */
    get clavados() { return viaje ? -1 : ahora?.guion.clavados?.(reloj0 - (ahora.nace ?? reloj0)) ?? -1; },
    /** Cuánto repican las campanas, de 0 a 1. */
    get campana() { const c = ahora?.guion.campana; return typeof c === 'function' ? c() : c ?? 0; },
    /** La campana golpe a golpe (el ángulo), si alguien la está tocando así; si no, nulo. */
    get golpe() { return ahora?.guion.golpe ?? null; },
    /** El cielo calla mientras suenan las doce y estalla después: manda sobre los cohetes del calendario. */
    get calla() { return Boolean(ahora?.guion.calla); },
    get estalla() { return Boolean(ahora?.guion.estalla); },
    /** Cuántos cohetes hay en el cielo, de 0 a 1, y si la cumbre lo celebra. */
    get cohetes() { return ahora?.guion.cohetes?.() ?? 0; },
    mueve(t) {
      reloj0 = t;
      // (669) Los que llegaron tarde a una escena ya puesta: entran en cuanto nadie va de camino.
      if (suman !== null && !viaje && !piensa && ahora?.nace != null) { if (suman === puesto) piensa = { sale: t + SALEN, plan: sal(puesto, t + SALEN, () => !globalThis.DE_CORRIDO && reloj0 >= t + SALEN - 0.8, true), listo: null }; suman = null; }
      if (piensa) sigue(t); // antes que nadie: para mirar dónde estará cada quien, los mueve
      // Un rato que ya iba en marcha cuando se abrió la app no empieza de cero (verano.js: los clavados).
      if (ahora) ahora.nace ??= (foto ? 0 : t) - (ahora.guion.corre ?? 0);
      ahora?.guion.mueve?.(ahora.guion.alJuntarse ? Math.max(0, t - ahora.nace) : t - ahora.nace, t);
      if (viaje) pasea(t);
      ahora?.guion.ve?.(t - ahora.nace, viaje); // (666) quién de dos se ve, cuando uno releva al otro
      tren?.[0].visible && tren[1](t);
    },
    /** Las chispas salen de la punta de cada varita: va después de mover a los osos. */
    remata(t) {
      asienta?.(de, PISO);
      if (ahora?.guion.alJuntarse) {
        // El último medio segundo enlaza la marcha con la posición de las manos.
        const alLlegar = viaje ? paso(viaje.fin - 0.56, viaje.fin, t) : 1, alSalir = piensa ? 1 - paso(piensa.sale - 0.56, piensa.sale, t) : 1;
        ahora.guion.remata?.(Math.max(0, t - (ahora.nace ?? t)), t, Math.min(alLlegar, alSalir));
      } else ahora?.guion.remata?.(t - (ahora.nace ?? t), t);
      viaje?.vieja.guion.guarda?.(t - viaje.vieja.nace, t); // (732) lo que se acaba, mientras se guarda
      chis.visible = brasas.length > 0 && !viaje;
      if (chis.visible) chis.userData.sigue(brasas);
    },
  };
}
