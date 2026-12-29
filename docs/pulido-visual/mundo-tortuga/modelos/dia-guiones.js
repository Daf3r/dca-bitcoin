// El día en la plaza de la tortuga: trece ratos, y uno callado. Cada uno dice quién está, dónde ([x, z, hacia dónde mira]) y qué hace. Ocho en la plaza: cinco de los de siempre y tres de los diez. Quien no sale, descansa en su casa.
// Los de siempre se turnan con los nuevos, no se suman, y ninguno falta más de dos ratos seguidos (lo revisa s/dia/herramientas/fotos.mjs). El pescador sigue en su muelle, que no es la plaza.
// Se cose a momentos.js con `delDia`, que añade estos momentos a GUION con el nombre `dia-…`; los de la app siguen ahí para quien los pida.
import { chispitas, pan } from './enseres-dia.js';
import { EN_MANO_ANO as M } from './enseres-ano.js';
import * as C from './dia-cosas.js';
import { TOMA as V } from './gestos.js';
import { MAR } from './mar.js';
import { PISO } from './pueblo.js';
import * as T from 'three';
import { paso } from './util.js';

const { sin, cos, max } = Math, K = C.MANO_DIA;
/** Lo que mide cada uno de los diez, y en qué segundo de su vuelta anda: así no hacen todos lo mismo a la vez. */
export const TALLA_DIEZ = { cuidadora: 3.5, nidera: 3.5, coralero: 2.85, buza: 3.5, caracolero: 3.5, lanchero: 3.5, redera: 3.5, coquera: 3.5, vidriero: 3.5, surfito: 2.4 };
const FASE = { cuidadora: 0.001, nidera: 0.3, coralero: 0.6, buza: 0.15, caracolero: 0.9, lanchero: 0.45, redera: 1.2, coquera: 0.75, vidriero: 1.05, surfito: 1.35 };
export const OCHO = ['panadera', 'abuela', 'cartero', 'maestra', 'globero', 'musico', 'osezna', 'osezno'];
const ciclo = (t, c) => t - Math.floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u)), brinco = (u, a, b, d = 0.6) => (u > a && u < b ? ((u - a) % d) / d : 0);
const suyo = { suyo: true };
/** El tallo de la hoja, a un lado de la mejilla: con el paraguas de siempre le cruzaba la cara. */
const TALLO = { en: [40, 47, 27], dedos: [0.05, 0.12, 1], palma: [-1, 0.1, 0], polo: [48, 28, -4] };

// ── Lo que hacen ──
/** Sigue en su oficio, volteando apenas a ver a los suyos. */
const oficio = (gira = 0, mas = {}) => (t) => ({ gira: gira * (0.6 + 0.4 * sin(t * 0.5)), ...mas });
const sonrie = (f = 0, gira = 0) => (t) => ({ manos: [V.junta, V.junta], mece: 0.35 * sin(t * 1.3 + f), gira: gira * (0.7 + 0.3 * sin(t * 0.6 + f)) });
const aplaude = (f = 0, gira = 0) => (t) => { const k = 0.24 + 0.24 * sin(t * 7.2 + f); return { manos: [[V.junta, V.abre, k], [V.junta, V.abre, k]], mece: 0.6 * sin(t * 3.6 + f), gira }; };
/** Se lleva a la boca lo que tiene en la patita derecha, y lo baja. */
const come = (f = 0, gira = 0) => (t) => { const k = entre(ciclo(t + f, 5), 0.8, 1.4, 2.6, 3.2); return { manos: [null, [V.vaso, V.boca, k]], baja: 0.1 * k, gira: gira * (1 - k), mece: 0.4 * sin(t * 1.8 + f) }; };
/** Platica: con la patita libre va contando. */
const platica = (f = 0, gira = 0, derecha = null) => (t) => { const k = entre(ciclo(t + f, 7), 0.6, 1.4, 4.4, 5.4); return { manos: [[V.junta, V.abre, k * (0.75 + 0.25 * sin(t * 2.7))], derecha ?? [V.junta, V.abre, 0]], gira, baja: 0.12 * k * max(0, sin(t * 3)), mece: 0.3 * sin(t * 1.2 + f) }; };
const toca = (ritmo = 2.6) => (t) => ({ toca: 1, mece: sin(t * ritmo) });
/** Señala con la izquierda (0) o la derecha (1). */
const senala = (i, f = 0, gira = 0, otra = V.junta) => (t) => { const k = entre(ciclo(t + f, 9), 0.6, 1.4, 6.4, 7.4), m = [otra, otra]; m[i] = [V.junta, V.senala, k]; return { manos: m, gira: gira * k, cielo: 0.15 * k, mece: 0.3 * sin(t * 1.1 + f) }; };
const curiosea = (f = 0, gira = 0) => (t) => ({ manos: [V.junta, V.junta], baja: 0.42, gira, mece: 0.4 * sin(t * 1.4 + f), brinca: brinco(ciclo(t + f, 7), 5, 6.2) });
/** Canta o reza bajito, con las patitas juntas. */
const reza = (f = 0, gira = 0) => (t) => ({ manos: [V.junta, V.junta], mece: 0.3 * sin(t * 1.1 + f), baja: 0.16 + 0.08 * sin(t * 0.4 + f), gira });
const callado = (baja = 0.2) => () => ({ manos: [V.junta, V.junta], baja, cielo: baja ? 0 : 0.12 });
/** Cepilla con la derecha: pasadas cortas. */
const cepilla = (f = 0, gira = 0) => (t) => { const k = 0.5 + 0.5 * sin(t * 6 + f); return { manos: [V.reposa, [V.calienta, V.borde, k]], baja: 0.32, gira, mece: 0.7 * sin(t * 6 + f) }; };

/** Los momentos del día. @param {any} q lo que presta momentos.js */
export function delDia({ GUION, pieza, lleva, cinne, de, invita, cosas, puerta, nombre }) {
  /** Trae a los diez que tocan. `~libre`: sin nada en las manos. */
  const trae = (...l) => { for (const q of l) { const [b] = q.split('~'); invita(q, { alto: TALLA_DIEZ[b], fase: FASE[b] }); const s = de[q]; if (s && s.quien !== q) { s.quien = q; s.nombre = nombre?.[b]; } } };
  const P = (k, f, x, z, ry = 0) => pieza(`dia ${k}`, f, x, PISO, z, ry);
  const fuera = (...l) => l;
  /** La ropa de lluvia: se cose la primera vez y va con su dueño. */
  const capa = (q) => cinne(q, 'lluvia', 0, () => de[q].viste(`lluvia-${q.split('~')[0]}`));
  const taza = (...l) => l.map((q) => lleva(q, 'jicara', 1, () => K.jicara('#7a4424'), V.vaso));
  const D = {
    // De 4:30 a 7:00. Se revisan los nidos, vuelve la primera lancha y sale el pan.
    amanece: () => { trae('nidera', 'lanchero', 'cuidadora'); return {
      fuera: fuera('musico', 'globero', 'osezno'), luz: [-32.9, 3, 101, 7],
      estan: {
        nidera: [-46.0, 112.2, 0.25, oficio(0.1), suyo], cuidadora: [-39.2, 112.6, -0.25, oficio(-0.1), suyo],
        abuela: [-38.2, 101.6, 0.3, come(0, 0.1)], panadera: [-33.6, 101.4, 0.1, (t) => ({ mece: 0.3 * sin(t * 1.2) }), suyo], osezna: [-31.4, 105.8, 0, come(2)], maestra: [-29.6, 102.0, -0.4, come(3.2, -0.15)],
        cartero: [-25.0, 103.8, 0.25, (t) => { const u = ciclo(t, 9), k = entre(u, 0.8, 1.4, 5, 5.8); return { saluda: k, brazo: -1, mece: 0.3 * sin(t) }; }, suyo], lanchero: [-18.6, 106.4, -0.35, oficio(-0.1), { ...suyo, y: PISO + 0.07 }],
      },
      saca: () => [P('nidos', C.corralDeNidos, -42.6, 115.6, 0.06), P('lancha', C.lanchaDeVuelta, -22.0, 109.8, 0.1)],
      lleva: () => [lleva('osezna', 'pan', 1, pan, V.vaso), ...taza('abuela', 'maestra')],
    }; },
    // De lunes a viernes, de 7:00 a 11:30. Suena el caracol: la marea va subiendo, y con eso empieza la clase.
    manana: () => { trae('caracolero', 'redera', 'surfito'); return {
      fuera: fuera('abuela', 'panadera', 'musico'),
      estan: {
        caracolero: [-51.6, 105.6, 0.25, oficio(0.1), suyo], redera: [-43.4, 110.8, -0.1, oficio(-0.1), suyo], globero: [-42.8, 100.4, 0.3, (t) => ({ mece: 0.5 * sin(t * 1.6) }), suyo],
        maestra: [-39.0, 102.8, 0.2, (t) => { const k = entre(ciclo(t, 9), 0.6, 1.4, 6.4, 7.4); return { manos: [V.libroA, [V.junta, V.senala, k]], gira: 0.15 * k, mece: 0.3 * sin(t * 1.1) }; }],
        osezna: [-31.2, 105.2, -0.7, (t) => ({ saluda: entre(ciclo(t, 11), 2, 2.5, 6.6, 7.2), brazo: 1, manos: [V.junta, V.junta], mece: 0.35 * sin(t * 1.3) })], osezno: [-28.0, 103.6, -0.45, (t) => ({ manos: [V.junta, V.junta], brinca: brinco(ciclo(t, 11), 8, 9.2), mece: 0.4 * sin(t * 1.7), gira: -0.15 })], surfito: [-25.3, 105.8, -0.6, oficio(-0.1), suyo],
        cartero: [-20.9, 103.0, -0.6, (t) => ({ mece: 0.3 * sin(t * 0.9), saluda: entre(ciclo(t, 12), 6, 6.6, 9, 9.6), brazo: -1 }), suyo],
      },
      saca: () => [P('pizarra', C.pizarraDeMar, -34.9, 102.0)],
      lleva: () => [lleva('maestra', 'libro', 0, M.libro, V.libroA)],
    }; },
    // Sábados, domingos y vacaciones, a media mañana. Se cuida el coral antes de devolverlo al agua.
    libre: () => { trae('coralero', 'buza', 'surfito'); return {
      fuera: fuera('cartero', 'globero', 'maestra'),
      estan: {
        coralero: [-36.6, 103.2, 0.2, oficio(0.1), suyo], buza: [-31.6, 102.8, -0.3, oficio(-0.1), suyo], osezna: [-40.1, 107.2, 0.25, curiosea(0, 0)], osezno: [-42.4, 104.75, 0.25, senala(1, 1, 0.05)], surfito: [-28.4, 107.0, -0.65, oficio(-0.1), suyo],
        abuela: [-26.2, 102.6, -0.3, platica(0, -0.1)], panadera: [-22.2, 102.6, -0.35, (t) => ({ mece: 0.3 * sin(t), gira: -0.1 }), suyo], musico: [-51.4, 103.0, 0.3, toca(2.2)],
      },
      saca: () => [P('vivero', C.viveroDeCoral, -34.3, 106.4)],
    }; },
    // De 12:00 a 12:30, al salir de la escuela. Clase de tabla sobre la arena: se practica el equilibrio, y se vale caerse.
    salida: () => {
      trae('surfito', 'caracolero', 'coquera');
      const equilibrio = (f) => (t) => { const s = sin(t * 2.3 + f); return { manos: [V.alas, V.alas], ladea: 0.12 * s, mece: 1.1 * s, baja: 0.12, propio: true }; };
      return {
        fuera: fuera('maestra', 'panadera', 'musico'),
        estan: {
          caracolero: [-51.4, 104.8, 0.25, oficio(0.1), suyo], globero: [-44.0, 100.0, 0.3, (t) => ({ mece: 0.8 * sin(t * 2) }), suyo], abuela: [-40.4, 102.4, 0.15, aplaude(0)],
          osezna: [-37.0, 106.8, 0.3, equilibrio(0), { y: PISO + 0.3, ancho: 0.6 }], osezno: [-32.8, 107.8, 0.1, equilibrio(1.9), { y: PISO + 0.3, ancho: 0.6 }], surfito: [-28.4, 106.4, -0.35, oficio(), suyo],
          cartero: [-27.6, 101.0, 0.25, (t) => ({ manos: [null, [V.reposa, V.recibe, entre(ciclo(t, 9), 1, 1.8, 5, 6)]], gira: 0.2, mece: 0.3 * sin(t) })], coquera: [-20.6, 103.4, -0.3, oficio(-0.1), suyo],
        },
        saca: () => [P('tabla 1', C.tablaDePractica(MAR.poza, MAR.coral), -37.0, 106.9, 1.42), P('tabla 2', C.tablaDePractica('#7a5cc4', MAR.miel), -32.8, 107.9, 1.5)],
      };
    },
    // De 11:30 a 12:30. Tortillas del comal, pescado frito y coco frío.
    tortillas: () => { trae('buza', 'lanchero~libre', 'coquera'); return {
      fuera: fuera('osezna', 'osezno', 'maestra'),
      estan: {
        musico: [-51.8, 103.0, 0.3, toca(2.4)], globero: [-47.5, 100.5, 0.25, (t) => ({ mece: 0.5 * sin(t * 1.7) }), suyo], buza: [-41.95, 103.1, 0.25, oficio(0.05), suyo], abuela: [-38.0, 102.4, 0.25, come(0, 0.15)], 'lanchero~libre': [-34.6, 102.2, 0, come(3.4), suyo], cartero: [-31.2, 102.6, -0.35, come(2.2, -0.2)],
        panadera: [-26.6, 102.8, -0.05, (t) => { const p = 0.5 + 0.5 * sin(t * 6.4), k = ciclo(t, 6) < 4.6 ? 1 : 0; return { manos: [[V.junta, V.palillo, k * p * 0.8], [V.junta, V.palillo, k * (1 - p) * 0.8]], baja: 0.24, mece: 0.3 * sin(t * 1.6) }; }],
        coquera: [-19.4, 104.8, -0.35, oficio(-0.1), suyo],
      },
      saca: () => [P('mesa', C.mesaDeAlmuerzo, -35.6, 105.4), P('comal', C.comalDePlaya, -27.2, 105.6)],
      lleva: () => [...['abuela', 'cartero', 'lanchero~libre'].map((q) => lleva(q, 'taco', 1, K.taco, V.vaso))],
    }; },
    // De 12:30 a 14:00. El osezno duerme en la hamaca de red y la abuela lo mece; hasta el lanchero cabecea.
    siesta: () => {
      trae('redera', 'vidriero', 'lanchero');
      const X = -33.4, Z = 103.8, A = new T.Vector3(), B = new T.Vector3(), Q = new T.Vector3(), E = new T.Matrix4(), G = new T.Quaternion(), EX = new T.Vector3(1, 0, 0);
      return {
        fuera: fuera('panadera', 'globero', 'cartero'),
        estan: {
          musico: [-51.8, 102.6, 0.4, toca(1.1)], maestra: [-43.0, 101.2, 0.35, (t) => { const k = entre(ciclo(t, 9), 6, 6.5, 7.6, 8.2); return { manos: [V.libroA, V.libroB], baja: 0.16 * (1 - k), cielo: 0.15 * k, mece: 0.25 * sin(t * 0.8) }; }], redera: [-46.0, 110.6, 0.15, oficio(0.1), suyo],
          osezna: [-36.6, 109.8, -0.4, (t) => ({ manos: [V.junta, V.junta], baja: 0.35, gira: -0.2, mece: 0.4 * sin(t * 0.9) })],
          abuela: [X - 6.0, Z - 0.6, 0.35, (t) => ({ manos: [V.junta, [V.caja, V.calienta, 0.5 + 0.5 * sin(t * 1.15)]], baja: 0.45, mece: 0.4 * sin(t * 1.15) })],
          osezno: [X, Z, 0, (t, s) => {
            const g = cosas.get('dia hamaca'), a = 0.13 * sin(t * 1.15), cama = g?.userData.cama; if (cama) cama.rotation.x = a;
            A.set(cos(0.2), sin(0.2), 0); B.set(-sin(0.2) * 0.86, cos(0.2) * 0.86, 0.5).normalize(); Q.crossVectors(A, B); E.makeBasis(Q, A, B); s.obj.quaternion.setFromRotationMatrix(E); G.setFromAxisAngle(EX, a); s.obj.quaternion.premultiply(G);
            Q.set(-1.5, -1.62, 0.04).applyQuaternion(G); s.obj.position.set(X + Q.x, PISO + 3.3 + Q.y, Z + Q.z);
            return { manos: [V.junta, V.junta], duerme: 1, baja: 0.5 + 0.1 * sin(t * 1.1), propio: true };
          }],
          vidriero: [-26.0, 102.4, -0.35, oficio(-0.1), suyo],
          lanchero: [-20.8, 103.6, -0.4, (t) => { const u = ciclo(t, 7), k = u < 5.4 ? u / 5.4 : max(0, 1 - (u - 5.4) * 5); return { manos: [null, null], duerme: u < 5.5 ? 1 : 0, baja: 0.9 * k * k, ladea: 0.12 * k, mece: 0.5 * sin(t * 0.7) }; }, suyo],
        },
        saca: () => [P('hamaca', C.hamacaDeRed, X, Z)],
      };
    },
    // De 14:00 a 16:00. Antes de subir a cepillarla a ella, se ensaya en la tortuga de lancha. Entre todos.
    tarde: () => { trae('cuidadora', 'coralero~libre', 'surfito~libre'); return {
      fuera: fuera('globero', 'cartero', 'musico'),
      estan: {
        maestra: [-50.8, 104.0, 0.3, senala(1, 0, 0.05)], abuela: [-42.6, 102.4, 0.3, aplaude(0, 0)], 'surfito~libre': [-36.9, 109.2, 0.35, cepilla(0, 0), suyo], 'coralero~libre': [-36.6, 102.6, 0.15, cepilla(1, 0), suyo], cuidadora: [-32.2, 101.9, -0.32, oficio(0), suyo],
        osezna: [-28.6, 107.4, -0.6, cepilla(2, -0.1)], osezno: [-24.9, 104.8, -0.25, (t) => ({ manos: [V.sube, [V.calienta, V.borde, 0.5]], brinca: brinco(ciclo(t, 4), 0.5, 2.3), mece: 0.5 * sin(t * 2) })], panadera: [-21.4, 102.4, -0.5, (t) => ({ mece: 0.3 * sin(t * 1.1) }), suyo],
      },
      saca: () => [P('tortuga de lancha', C.tortugaDeLancha, -34.5, 106.1, -0.08)],
      lleva: () => [['surfito~libre', MAR.poza], ['coralero~libre', MAR.miel], ['osezna', MAR.coral], ['osezno', '#a77be0']].map(([q, c]) => lleva(q, 'cepillito', 1, () => K.cepillito(c), V.calienta)),
    }; },
    // De 16:00 a 17:45. Se cuelga el vidrio de mar, y con la brisa de la tarde suena.
    vuelta: () => { trae('vidriero', 'cuidadora~libre', 'caracolero'); return {
      fuera: fuera('abuela', 'panadera', 'osezna'), luz: [-34.6, 3.4, 105.2, 8],
      estan: {
        caracolero: [-51.6, 104.6, 0.25, oficio(0.1), suyo], cartero: [-46.8, 99.6, 0.25, (t) => ({ saluda: entre(ciclo(t, 10), 1, 1.6, 4.6, 5.2), brazo: -1, mece: 0.3 * sin(t) }), suyo], musico: [-42.6, 101.6, 0.35, toca(2)], vidriero: [-38.8, 104.8, 0.25, oficio(0.05), suyo],
        osezno: [-34.4, 107.4, 0.05, (t) => ({ manos: [[V.junta, V.senala, entre(ciclo(t, 6), 0.4, 1, 4, 4.8)], V.junta], cielo: 0.5, mece: 0.5 * sin(t * 1.7), brinca: brinco(ciclo(t, 6), 4.8, 5.4) })],
        'cuidadora~libre': [-30.4, 104.6, -0.45, (t) => ({ manos: [null, [V.vaso, V.farolAlto, 0.85 + 0.15 * sin(t * 1.4)]], cielo: 0.1, gira: -0.15, mece: 0.3 * sin(t * 1.2) }), suyo], maestra: [-26.2, 102.4, -0.45, aplaude(1, -0.15)], globero: [-21.8, 103.0, -0.4, (t) => ({ mece: 0.8 * sin(t * 1.8) }), suyo],
      },
      saca: () => [P('tendedero', C.tendedero, -34.5, 104.2)],
      lleva: () => [lleva('cuidadora~libre', 'hilo', 1, K.hiloDeVidrio, V.vaso)],
      mueve: (t) => cosas.get('dia tendedero')?.userData.mece(t),
    }; },
    // De 17:45 a 20:00. Pupusas en la plancha de lancha, en hoja de huerta, y las luces de la plaza.
    pupusas: () => { trae('nidera', 'lanchero~libre', 'coquera'); return {
      fuera: fuera('globero', 'maestra', 'abuela'), luz: [-31.2, 3, 105.4, 8],
      estan: {
        musico: [-51.6, 103.0, 0.4, toca(2.6)], nidera: [-41.5, 103.2, 0.25, oficio(0.05), suyo], cartero: [-36.8, 102.4, 0.2, come(0, 0.1)], osezna: [-37.6, 107.2, 0.25, come(2.4, 0.05)],
        panadera: [-32.4, 102.6, 0.05, (t) => { const p = 0.5 + 0.5 * sin(t * 6.4), k = ciclo(t, 6) < 4.4 ? 1 : 0; return { manos: [[V.junta, V.palillo, k * p * 0.8], [V.junta, V.palillo, k * (1 - p) * 0.8]], baja: 0.24, mece: 0.3 * sin(t * 1.6) }; }],
        'lanchero~libre': [-25.6, 102.4, -0.35, come(3.6, -0.1), suyo], osezno: [-28.2, 107.4, -0.55, come(1.2, -0.15)], coquera: [-19.8, 104.0, -0.4, oficio(-0.1), suyo],
      },
      saca: () => [P('plancha', C.plancha, -32.0, 105.2)],
      lleva: () => ['cartero', 'osezna', 'osezno', 'lanchero~libre'].map((q) => lleva(q, 'pupusa', 1, K.pupusaEnHoja, V.vaso)),
    }; },
    // De 20:00 a 22:00. La nidera cuenta de la noche en que la tortuga salió del mar.
    fresca: () => { trae('nidera', 'vidriero', 'surfito~libre'); return {
      fuera: fuera('cartero', 'panadera', 'osezno'), luz: [-34.4, 1.8, 106.6, 7],
      estan: {
        musico: [-51.6, 103.0, 0.4, toca(1.4)], globero: [-47.4, 100.4, 0.25, (t) => ({ mece: 0.4 * sin(t * 1.2) }), suyo], abuela: [-41.0, 102.8, 0.3, come(1, 0.05)], 'surfito~libre': [-38.2, 107.2, 0.35, (t) => ({ manos: [V.asombra, V.asombra], cielo: 0.15, mece: 0.3 * sin(t * 1.2) }), suyo],
        nidera: [-34.2, 102.6, 0, oficio(0), suyo], osezna: [-30.2, 106.8, -0.42, (t) => ({ manos: [V.junta, V.junta], baja: 0.1, gira: -0.15, mece: 0.35 * sin(t * 1.1) })], vidriero: [-28.2, 102.8, -0.5, oficio(-0.15), suyo], maestra: [-24.2, 103.8, -0.5, come(3, -0.15)],
      },
      saca: () => [P('frascos', C.ruedaDeFrascos, -34.4, 106.4), P('petate 1', C.petate(MAR.palma3, MAR.coral), -38.2, 107.2, 0.2), P('petate 2', C.petate(MAR.palma3, MAR.poza), -30.2, 106.8, -0.2), pieza('luciernagas', chispitas)],
      lleva: () => taza('abuela', 'maestra'),
      mueve: (t) => cosas.get('luciernagas')?.userData.mueve(t),
    }; },
    // Si llueve, de 14:00 a 17:45. La concha gigante hace de techo, y quien anda afuera lleva su capa o su hoja.
    lluvia: () => { trae('nidera', 'cuidadora~libre', 'lanchero~libre'); return {
      fuera: fuera('musico', 'maestra', 'cartero'),
      estan: {
        globero: [-51.0, 103.6, 0.4, (t) => ({ manos: [null, TALLO], mece: 0.3 * sin(t), cielo: 0.1 })], nidera: [-41.6, 103.4, 0.2, oficio(0.05), suyo],
        osezna: [-37.6, 103.8, 0.25, (t) => ({ manos: [null, [V.junta, V.recibe, entre(ciclo(t, 8), 0.8, 1.6, 6, 7)]], cielo: 0.2, mece: 0.4 * sin(t * 1.2) })], abuela: [-35.0, 103.0, 0.1, sonrie(0, 0.15)], osezno: [-32.4, 103.8, 0, (t) => ({ manos: [[V.junta, V.senala, 0.6 + 0.3 * sin(t * 1.3)], V.junta], cielo: 0.35, mece: 0.4 * sin(t * 1.3 + 1) })], panadera: [-30.2, 103.7, -0.2, (t) => ({ mece: 0.3 * sin(t * 1.1), gira: -0.12 }), suyo],
        'cuidadora~libre': [-24.6, 104.4, -0.3, (t) => { const k = entre(ciclo(t, 9), 0.6, 1.6, 6.4, 7.4); return { manos: [[V.junta, V.recibe, k], [V.junta, V.recibe, k]], cielo: 0.25 * k, mece: 0.35 * sin(t * 1.2) }; }, suyo], 'lanchero~libre': [-19.6, 103.0, -0.4, (t) => ({ saluda: entre(ciclo(t, 10), 1, 1.7, 6, 7), brazo: -1, mece: 0.3 * sin(t) }), suyo],
      },
      saca: () => [P('concha', C.conchaTecho, -33.6, 102.0)],
      lleva: () => [capa('nidera'), capa('cuidadora~libre'), capa('lanchero~libre'), lleva('globero', 'hoja', 1, () => K.hojaParaguas(1), TALLO)],
    }; },
    // Los sábados, de 7:00 a 12:00. El mercado se pone sobre lanchas volteadas.
    mercado: () => { trae('buza', 'lanchero~libre', 'coquera'); return {
      fuera: fuera('musico', 'globero', 'panadera'),
      estan: {
        buza: [-51.4, 103.6, 0.25, oficio(0.05), suyo], osezno: [-47.6, 109.4, -0.45, curiosea(0, -0.1)], maestra: [-42.25, 103.0, 0.25, senala(1, 0, 0.05)], 'lanchero~libre': [-38.4, 102.8, 0.1, (t) => { const k = entre(ciclo(t, 8), 0.6, 1.5, 5.6, 6.6); return { manos: [[V.junta, V.abre, 0.8 * k], [V.vaso, V.brindis, 0.7 * k]], gira: -0.1, mece: 0.35 * sin(t * 1.2) }; }, suyo],
        osezna: [-35.0, 107.2, 0.15, (t) => { const k = entre(ciclo(t, 7), 0.8, 1.6, 5, 5.8); return { manos: [V.junta, [V.vaso, V.recibe, k]], gira: 0.1 * k, brinca: brinco(ciclo(t, 7), 5.8, 6.4), mece: 0.4 * sin(t * 1.4) }; }],
        abuela: [-31.4, 103.0, 0, (t) => { const k = entre(ciclo(t, 7), 1.6, 2.4, 5, 5.8); return { manos: [V.junta, [V.junta, V.recibe, k]], baja: 0.25 * k, mece: 0.3 * sin(t * 1.1) }; }], cartero: [-27.4, 103.8, -0.6, come(1.5, -0.2)], coquera: [-19.2, 104.4, -0.4, oficio(-0.1), suyo],
      },
      saca: () => [P('puesto pescado', C.puestoVolteado('pescado'), -38.8, 105.4, 0.06), P('puesto fruta', C.puestoVolteado('fruta'), -31.2, 105.6, -0.04)],
      lleva: () => [lleva('lanchero~libre', 'pescado', 1, K.pescadoEnMano, V.vaso), lleva('cartero', 'coco', 1, () => K.coco(MAR.coral), V.vaso), lleva('osezna', 'moneda', 1, K.moneda, V.vaso)],
    }; },
    // Los domingos, de 7:30 a 10:00. Van llegando a la iglesia de dos en dos, con las manos libres.
    misa: () => { trae('coquera~libre', 'caracolero~libre', 'redera~libre'); return {
      fuera: fuera('musico', 'panadera', 'osezno'), luz: [-51.2, 3.6, 99.6, 8], campana: () => 0.7,
      estan: {
        abuela: [-55.0, 100.6, 0.35, reza(1, 0)], osezna: [-52.6, 101.6, 0.35, reza(0.4)], cartero: [-46.8, 98.9, -0.25, reza(1.4, -0.2)], maestra: [-43.4, 100.4, -0.4, reza(4, -0.2)],
        'coquera~libre': [-37.6, 102.4, 0.35, platica(0, 0.1), suyo], 'caracolero~libre': [-34.2, 102.8, -0.2, sonrie(1, -0.1), suyo], 'redera~libre': [-28.2, 103.2, 0.25, sonrie(3, 0.1), suyo], globero: [-24.6, 103.4, -0.5, platica(3, -0.2)],
      },
      saca: () => [puerta()],
    }; },
    // Jueves y Viernes Santo, y el 1 y 2 de noviembre a mediodía. Tres de pie, sin cosas ni gestos.
    callado: () => { trae('nidera~libre', 'cuidadora~libre', 'lanchero~libre'); return {
      fuera: [...OCHO, 'pescador'],
      estan: { 'nidera~libre': [-38.2, 103.6, 0.05, callado(), suyo], 'cuidadora~libre': [-33.8, 103.0, 0, callado(0), suyo], 'lanchero~libre': [-29.4, 103.6, -0.05, callado(), suyo] },
    }; },
  };
  for (const [k, f] of Object.entries(D)) GUION[`dia-${k}`] = (dato) => {
    // Los días en que hay visitas en el pueblo (forasteros.js) mandan ellas, con el guion de siempre.
    const deAntes = { manana: 'clases', pupusas: 'pupusas', fresca: 'fresca' }[k]; if (dato === 'visita' && deAntes) return GUION[deAntes](dato);
    return f();
  };
}
/** De un turno de la app, el momento de aquí. */
export const TURNO_DIA = { alba: 'dia-amanece', amanece: 'dia-amanece', manana: 'dia-manana', mananaLibre: 'dia-libre', salida: 'dia-salida', tortillas: 'dia-tortillas', siesta: 'dia-siesta', tarde: 'dia-tarde', vuelta: 'dia-vuelta', fresca: 'dia-fresca', mercado: 'dia-mercado' };
/** Los que mandan sobre el ánimo del precio, como en la app. */
export const TURNO_FIJO = { 'tp-lluvia': 'dia-lluvia', pupusas: 'dia-pupusas', misa: 'dia-misa', 'ss-silencio': 'dia-callado', 'd-vacio': 'dia-callado' };
/** De un momento de aquí, el de siempre: con ese nombre pregunta la rockola si puede sonar. */
export const DE_SIEMPRE = { 'dia-amanece': 'amanece', 'dia-manana': 'clases', 'dia-libre': 'sombra', 'dia-salida': 'sombra', 'dia-tortillas': 'sombra', 'dia-siesta': 'siesta', 'dia-tarde': 'trompo', 'dia-vuelta': 'trompo', 'dia-pupusas': 'pupusas', 'dia-fresca': 'fresca', 'dia-mercado': 'mercado', 'dia-misa': 'misa', 'dia-lluvia': 'charcos', 'dia-callado': 'silencio' };
