// (831) El día en la plaza de la tortuga: quién está en cada rato, dónde ([x, z, hacia dónde mira]) y qué hace. A qué hora sale cada uno lo dice horas-arrecife.js. Baja después de pintar la portada.
// En cada rato van tres de los diez con cinco de los de siempre: nadie se suma, se turnan. Quien no sale, descansa en su casa.
import * as T from 'three';
import * as C from './cosas-arrecife.js';
import { chispitas, pan } from './enseres-dia.js';
import { EN_MANO, puertaAbierta } from './enseres.js';
import { EN_MANO_ANO } from './enseres-ano.js';
import { TOMA as V } from './gestos.js';
import { MAR } from './piezas-mar.js';
import { oso } from './osos.js';
import { JUEGA, MIDE } from './peluche-lugares.js';
import { abrePuerta } from './pasos-arrecife.js';
import { PISO } from './pueblo.js';
import { deja, SUYAS, TABLA } from './suyas-arrecife.js';
import { fiestas } from './fiestas-arrecife.js';
import { mono } from './cosas-fechas.js';
import { paso } from './util.js';
import { CORREN } from './vida.js';

const { cos, floor, max, sin } = Math, K = C.MANO_DIA;
/** Lo que mide cada quien. */
export const TALLA = { cuidadora: 3.5, nidera: 3.5, coralero: 2.85, buza: 3.5, caracolero: 3.5, lanchero: 3.5, redera: 3.5, coquera: 3.5, vidriero: 3.5, surfito: 2.4 };
const ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
/** Brincos seguidos y enteros, entre `a` y `b`. */
const brinco = (u, a, b, d = 0.62) => (u > a && u < a + d * floor((b - a) / d) ? ((u - a) % d) / d : 0);
export const SUYO = { suyo: true };
/** El tallo de la hoja, a un lado de la mejilla: con el paraguas de siempre le cruzaba la cara. */
/** La sarta en alto, del lado de la cuerda y por fuera de la mejilla. */
const CUELGA = { en: [45, 79, 11], dedos: [0.35, 0.85, 0.4], palma: [-0.5, 0, 0.8], polo: [47, 46, 0] };
const TALLO = { en: [40, 47, 27], dedos: [0.05, 0.12, 1], palma: [-1, 0.1, 0], polo: [48, 28, -4] };

// ── Lo que hacen ── `f`, para que dos no hagan lo mismo a la vez; `gira`, hacia dónde voltean.
/** Sigue en su oficio, con lo suyo al lado, volteando apenas a ver a los demás. */
const oficio = (gira = 0, mas = {}) => (t) => ({ puesto: 1, gira: gira * (0.6 + 0.4 * sin(t * 0.5)), ...mas });
const sonrie = (f = 0, gira = 0) => (t) => ({ manos: [V.junta, V.junta], mece: 0.35 * sin(t * 1.3 + f), gira: gira * (0.7 + 0.3 * sin(t * 0.6 + f)), ladea: 0.05 * sin(t * 0.7 + f) });
/** Aplaude un rato y descansa con las patitas juntas. */
const aplaude = (f = 0, gira = 0, k = 1) => (t) => { const w = 0.24 + 0.24 * sin(t * 7.2 + f), a = k * entre(ciclo(t + f * 3, 9), 0.4, 1, 5.6, 6.4), p = { capas: [[V.junta, 1], [[V.junta, V.abre, w], a]] }; return { manos: [p, p], mece: (0.25 + 0.3 * a) * sin(t * (1.2 + 0 * a) + f), gira, cielo: 0.08 * a }; };
/** Se lleva a la boca lo que tiene en la patita derecha, y lo baja. */
const come = (f = 0, gira = 0) => (t) => { const k = entre(ciclo(t + f, 5.6), 0.8, 1.5, 2.6, 3.4); return { manos: [null, [V.vaso, V.boca, k]], baja: 0.1 * k, gira: gira * (1 - k), mece: 0.35 * sin(t * 1.4 + f) }; };
/** Platica: con las patitas va contando. */
const platica = (f = 0, gira = 0) => (t) => { const k = entre(ciclo(t + f, 7), 0.6, 1.5, 4.4, 5.5); return { manos: [[V.junta, V.abre, k * (0.75 + 0.25 * sin(t * 2.7))], [V.junta, V.abre, 0.5 * k * (0.7 + 0.3 * sin(t * 2.7 + 1.6))]], gira, baja: 0.1 * k * max(0, sin(t * 3)), mece: 0.3 * sin(t * 1.2 + f) }; };
const toca = (ritmo = 2.6) => (t) => ({ toca: 1, mece: sin(t * ritmo) });
/** Señala con la izquierda (0) o la derecha (1). */
const senala = (i, f = 0, gira = 0) => (t) => { const k = entre(ciclo(t + f, 9), 0.6, 1.5, 5.6, 6.8), m = [V.junta, V.junta]; m[i] = [V.junta, V.senala, k]; return { manos: m, gira: gira * k, cielo: 0.15 * k, mece: 0.3 * sin(t * 1.1 + f) }; };
/** Se agacha a ver de cerca, y del gusto brinca. */
const curiosea = (f = 0, gira = 0) => (t) => { const u = ciclo(t + f, 8), b = entre(u, 0.4, 1.3, 4.6, 5.3); return { manos: [V.junta, V.junta], baja: 0.12 + 0.36 * b, gira, mece: 0.4 * sin(t * 1.4 + f), prepara: 0.4 * entre(u, 5.4, 5.7, 5.75, 5.9), brinca: brinco(u, 5.8, 7.2) }; };
/** Canta o reza bajito, con las patitas juntas. */
const reza = (f = 0, gira = 0) => (t) => ({ manos: [V.junta, V.junta], mece: 0.3 * sin(t * 1.1 + f), baja: 0.16 + 0.08 * sin(t * 0.4 + f), gira });
/** Cepilla con la derecha: pasadas cortas, y de cuando en cuando se endereza a ver cómo va quedando. */
/** Dónde pone el cepillito cada quien, con la palma hacia lo que lava, y hacia dónde va y viene. */
const FROTA = {
  popa: [{ en: [13, 43, 30], dedos: [-0.1, 1, 0.12], palma: [0, -0.12, 1], polo: [38, 26, 2] }, [5, 3.4, 0]],
  borda: [{ en: [14, 44, 34], dedos: [-0.15, 0.75, 0.66], palma: [0, -0.62, 0.78], polo: [38, 28, 4] }, [4.5, 1.2, 0]],
  mejilla: [{ en: [21, 45, 30], dedos: [0.1, 1, 0.1], palma: [-0.25, 0.1, 1], polo: [44, 28, 0] }, [2.6, 3.4, 0]],
};
/** Lava con el cepillito puesto en su sitio: pasadas parejas de ida y vuelta, y cada tanto lo baja y mira cómo va. */
const frota = (f, [toma, [x, y, z]], gira = 0) => {
  const a = { ...toma, en: toma.en.map((v, i) => v - [x, y, z][i]) }, b = { ...toma, en: toma.en.map((v, i) => v + [x, y, z][i]) };
  return (t) => { const v = entre(ciclo(t + f * 3.1, 13), 9.6, 10.6, 11.6, 12.6), k = 0.5 + 0.5 * sin(t * 4.2 + f); return { manos: [V.reposa, { capas: [[V.calienta, 1], [[a, b, k], 1 - v]] }], baja: 0.16 * (1 - v), ladea: 0.08 * v, gira: gira * v, mece: 0.35 * (1 - v) * sin(t * 4.2 + f - 0.5) }; };
};
/** Palmea la masa de una patita a la otra; cada tanto, para y mira la plancha. */
const palmea = (c = 6) => (t) => { const p = 0.5 + 0.5 * sin(t * 6.4), k = entre(ciclo(t, c), 0.1, 0.6, c - 1.7, c - 1.1); return { manos: [[V.junta, V.palillo, k * p * 0.8], [V.junta, V.palillo, k * (1 - p) * 0.8]], baja: 0.24, mece: 0.3 * sin(t * 1.6) }; };
/** Cabecea: la cabeza se le va yendo y vuelve de un tironcito. */
const cabecea = (f = 0, d = 7.6) => (t) => { const u = ciclo(t + f, d), k = u < d - 1.6 ? u / (d - 1.6) : max(0, 1 - (u - d + 1.6) * 1.6); return { duerme: u < d - 1.4 ? 1 : 0, baja: 0.9 * k * k * (3 - 2 * k), ladea: 0.12 * k, mece: 0.4 * sin(t * 0.7 + f) }; };
const hola = (c, a, brazo, mas = {}) => (t) => ({ saluda: entre(ciclo(t, c), a, a + 0.6, a + 3.4, a + 4.1), brazo, mece: 0.3 * sin(t * 0.95 + a), ...mas });
const mece = (k = 0.4, w = 1.2, gira = 0) => (t) => ({ mece: k * sin(t * w), gira: gira * (0.7 + 0.3 * sin(t * 0.43)) });

/** Uno de los diez, listo para la plaza. Lo que lleva en las manos lo guarda cuando una escena se las pide, como los de siempre. */
export function vecino(quien, op) {
  const s = oso(quien, op), casa = s.huesos[0].userData;
  s.suelta = (k) => { casa.tiene = k; };
  if (s.alto < 2.6) s.trote = 2.9; // el surfista es el más bajito: al paso de los grandes, pataleaba
  s.guarda = (si) => { casa.tiene = si ? 0 : 1; };
  return s;
}
/** Los que llegan en cada rato, con su talla y quién los arma (vida.js: `arma`). */
const vienen = (...qs) => qs.map((q) => [q, { alto: TALLA[q], arma: vecino }]);
export const invitan = {
  nidos: vienen('nidera', 'cuidadora', 'lanchero'), marea: vienen('caracolero', 'redera', 'surfito'), vivero: vienen('coralero', 'buza', 'surfito'), equilibrio: vienen('surfito', 'caracolero', 'coquera'), cocofrio: vienen('buza', 'lanchero', 'coquera'),
  hamaca: vienen('redera', 'vidriero', 'lanchero'), cepillada: vienen('cuidadora', 'coralero', 'surfito'), tendedero: vienen('vidriero', 'cuidadora', 'caracolero'), plancha: vienen('nidera', 'lanchero', 'coquera'), frascos: vienen('nidera', 'vidriero', 'surfito'),
  conchatecho: vienen('nidera', 'cuidadora', 'lanchero'), lanchas: vienen('buza', 'lanchero', 'coquera'), misadeplaya: vienen('coquera', 'caracolero', 'redera'), correo: vienen('buza', 'redera', 'coralero'), almuerzoplaya: vienen('coquera', 'buza', 'coralero'),
  siestaplaya: vienen('redera', 'surfito', 'caracolero'), cantomar: vienen('nidera', 'vidriero', 'surfito'), cenamar: vienen('lanchero', 'cuidadora', 'coquera'), misamar: vienen('nidera', 'redera', 'coralero'), docemar: vienen('buza', 'vidriero', 'surfito'),
};
export const prenden = [];
/** Lo que cada uno abre al caminar, en metros de más a cada lado: el caracol, el arco de los hilos, los faroles. */
export const anchos = { vidriero: 0.9, caracolero: 0.7, buza: 0.6, nidera: 0.65, cuidadora: 0.6, lanchero: 0.8, redera: 0.65, coquera: 0.4, coralero: 0.45, surfito: 0.45 };

/** Los ratos en que el cachorrito de la familia sale también a la plaza, sentado en la orilla de la fuente. */
const SE_SIENTA = ['equilibrio', 'cocofrio'];

/** @param {any} c las manos del motor (momentos.js: `suma`) */
export function guiones({ pieza, lleva, cinne, cosas, de, copas, brinda, pasaFuente, GUION, hoy, invita, reloj }) {
  /** Del 1 de diciembre al 6 de enero, con el portal puesto: lo que quedaba detrás de su techo se corre. */
  const conPortal = () => { const d = String(hoy().hoy).slice(5); return d >= '12-01' || d <= '01-06'; };
  /** Los de siempre que ese rato descansan: todos los que no se nombran. */
  const PUEBLO = ['panadera', 'abuela', 'globero', 'maestra', 'musico', 'cartero', 'osezna', 'osezno'], fuera = (estan, ...quedan) => PUEBLO.filter((q) => !estan[q] && !quedan.includes(q));
  const P = (k, hace, x, z, ry = 0) => pieza(k, hace, x, PISO, z, ry);

  // ── El puesto de quien no se lleva todo cuando camina ── El carretón, la tabla y la red tienen su sitio de siempre en la plaza; con el portal, otro.
  const PUESTO = { coquera: [[-19.9, 104.3, -0.35], [-20.4, 101.7, -0.35]], surfito: [[-26.9, 106.3, -0.45], [-29.2, 107.2, -0.3]], redera: [[-45, 110.9, 0.1], [-45, 110.9, 0.1]] }, ANCHO = { redera: 1.1 };
  /** (848) Del 26 de diciembre al 1 de enero los Reyes pasan por la orilla, justo donde ella tiende la red: se corre hacia la fuente. */
  const pasanReyes = () => { const f = String(hoy().hoy).slice(5); return f >= '12-26' || f <= '01-01'; };
  const puesto = (q) => (q === 'redera' && pasanReyes() ? [-45.4, 108.5, 0.12] : PUESTO[q][conPortal() ? 1 : 0]);
  /** En su puesto y con lo suyo. `mas`: algo encima de su oficio. */
  const enSuPuesto = (q, gira = 0, mas = {}) => [...puesto(q), oficio(gira, mas), ANCHO[q] ? { ...SUYO, ancho: ANCHO[q] } : SUYO];
  const suya = (q, aqui) => { const [x, z, ry] = aqui ?? puesto(q); return deja(de[q], P(`lo de ${q}${aqui ? ` en ${x}` : q === 'redera' && pasanReyes() ? ' con los Reyes' : conPortal() ? ' en diciembre' : ''}`, () => { const o = SUYAS[q](); o.scale.setScalar(TALLA[q] / 100); return o; }, x, z, ry)); };

  /** La ropa de lluvia: se cose la primera vez y va con su dueño. */
  const tapado = (q) => cinne(q, 'lluvia', 0, () => de[q].viste(`lluvia-${q}`)), jicaras = (...l) => l.map((q) => lleva(q, 'jicara', 1, () => K.jicara('#7a4424'), V.vaso)), enMano = (k, hace, ...l) => l.map((q) => lleva(q, k, 1, hace, V.vaso));
  const puerta = () => pieza('puerta', () => puertaAbierta(-51.2, 95.2), -51.2, PISO, 95.2);

  // ── El cachorrito ── Sentado en la orilla de la fuente, con las patitas colgando.
  for (const k of SE_SIENTA) CORREN.add(k);
  const sentadito = () => {
    const s = de.peluche; if (!s?.sinRopa || hoy().juega === false) return {};
    const [x, y, z, ry] = JUEGA.orilla;
    return { peluche: [x, z, ry, (t) => {
      s.sinRopa();
      const u = ciclo(t + 9, 21), h = entre(u, 12, 12.6, 14.6, 15.2), ve = entre(u, 3, 3.8, 9.4, 10.4);
      return { sienta: 1, patalea: 1, cola: 0.4 + 0.6 * max(h, ve), gira: 0.5 * ve + 0.3 * sin(t * 0.31) * (1 - ve), saluda: h, brazo: 1, cielo: 0.12, mece: 0.18 * sin(t * 1.3), ladea: 0.06 * sin(t * 0.8), propio: true };
    }, { ...SUYO, y: y - 0.115 * MIDE.abajo, sube: JUEGA.pie }] };
  };

  /** El osezno, dormido en la hamaca de red: cabeza y cuerpo siguen el vaivén. */
  const HX = -33.4, HZ = 103.8, enHamaca = (() => {
    const A = new T.Vector3(cos(0.2), sin(0.2), 0), B = new T.Vector3(-sin(0.2) * 0.86, cos(0.2) * 0.86, 0.5).normalize(), D = new T.Vector3().crossVectors(A, B), E = new T.Matrix4().makeBasis(D, A, B), G = new T.Quaternion(), X = new T.Vector3(1, 0, 0), W = new T.Vector3();
    return (t, s) => {
      const a = 0.13 * sin(t * 1.15), cama = cosas.get('hamaca de red')?.userData.cama;
      if (cama) cama.rotation.x = a;
      G.setFromAxisAngle(X, a);
      s.obj.quaternion.setFromRotationMatrix(E).premultiply(G);
      W.set(-1.5, -1.62, 0.04).applyQuaternion(G);
      s.obj.position.set(HX + W.x, PISO + 3.3 + W.y, HZ + W.z);
      return { manos: [V.junta, V.junta], duerme: 1, baja: 0.5 + 0.1 * sin(t * 1.1), propio: true };
    };
  })();
  /** Sobre la tabla de práctica: los brazos abiertos, y de cuando en cuando casi se cae. */
  const equilibra = (f) => (t) => { const casi = entre(ciclo(t + f * 4, 13), 7, 7.8, 9, 10.2), s = sin(t * 2.1 + f) * (0.7 + 0.3 * casi), r = sin(t * 5.4 + f) * casi; return { manos: [{ capas: [[V.alas, 1], [V.sube, 0.35 * max(0, r)]] }, { capas: [[V.alas, 1], [V.sube, 0.35 * max(0, -r)]] }], ladea: 0.12 * s + 0.04 * r, mece: 1.1 * s, baja: 0.12 + 0.12 * casi, cielo: 0.1 * casi, propio: true }; };

  const G = {
    // De 4:30 a 7:00. Se revisan los nidos, vuelve la primera lancha y sale el pan.
    nidos: () => {
      const estan = {
        nidera: [-46.0, 112.2, 0.25, oficio(0.1), SUYO], cuidadora: [-39.8, 112.4, -0.25, oficio(-0.1), SUYO], lanchero: conPortal() ? [-15.2, 107.8, -0.35, oficio(-0.1), { ...SUYO, y: 0.8 }] : [-19.7, 107.0, -0.35, oficio(-0.1), { ...SUYO, y: PISO + 0.07 }],
        abuela: [-38.2, 101.6, 0.3, come(0, 0.1)], panadera: [-33.6, 101.4, 0.1, mece(0.3), SUYO], osezna: [-31.6, 105.6, 0, come(2)], maestra: [-28.4, 102.2, -0.4, come(3.2, -0.15)], cartero: [-25.0, 103.8, 0.25, hola(9, 0.8, -1), SUYO],
      };
      return { estan, fuera: fuera(estan), luz: [-32.9, 3, 101, 7], aparta: { cartero: [-21.4, 100.6] }, saca: () => [P('corral de nidos', C.corralDeNidos, -46.7, 116.8, 0.1), P('lancha de vuelta', C.lanchaDeVuelta, conPortal() ? -18.4 : -23.0, conPortal() ? 111.4 : 110.4, 0.1)], lleva: () => [lleva('osezna', 'pan', 1, pan, V.vaso), ...jicaras('abuela', 'maestra')] };
    },
    // De lunes a viernes, de 7:00 a 11:30. Suena el caracol: la marea va subiendo, y con eso empieza la clase.
    marea: () => { // `rodean`: quien se va de los nidos con el cepillo o la cubeta no cabe entre la fuente y el quiosco, y toma el otro lado
      const estan = {
        caracolero: [-51.6, 105.6, 0.25, oficio(0.1), SUYO], redera: enSuPuesto('redera', -0.1), surfito: enSuPuesto('surfito', -0.1), globero: [-42.8, 100.4, 0.3, mece(0.5, 1.6), SUYO],
        maestra: [-39.0, 102.8, 0.2, (t) => { const k = entre(ciclo(t, 9), 0.6, 1.5, 6.2, 7.4); return { manos: [V.libroA, [V.junta, V.senala, k]], gira: 0.3 * k, baja: 0.12 * (1 - k), mece: 0.3 * sin(t * 1.1) }; }],
        osezna: [-32.0, 105.3, -0.6, (t) => ({ saluda: entre(ciclo(t, 11), 2, 2.5, 6.4, 7.1), brazo: 1, manos: [V.junta, V.junta], mece: 0.35 * sin(t * 1.3) })], osezno: [-29.2, 102.9, -0.5, (t) => ({ manos: [V.junta, V.junta], brinca: brinco(ciclo(t, 11), 7.8, 9.2), mece: 0.4 * sin(t * 1.5), gira: -0.15 })],
        cartero: [-20.9, 103.0, -0.6, hola(12, 6, -1), SUYO],
      };
      return { estan, fuera: fuera(estan), rodean: (de) => (de === 'nidos' ? [[-45.4, 100.6, 0.7]] : []), aparta: { osezno: [-27.4, 102.4] }, saca: () => [P('pizarra de mar', C.pizarraDeMar, -34.9, 102.0), suya('redera'), suya('surfito')], lleva: () => [lleva('maestra', 'libro', 0, EN_MANO_ANO.libro, V.libroA)] };
    },
    // Sábados, domingos y vacaciones, a media mañana. Se cuida el coral antes de devolverlo al agua.
    vivero: () => {
      const estan = {
        coralero: [-36.6, 103.2, 0.2, oficio(0.1), SUYO], buza: [-31.6, 102.8, -0.3, oficio(-0.1), SUYO], surfito: enSuPuesto('surfito', -0.1), osezna: [-38.9, 106.2, 0.35, curiosea(0, 0.2)], osezno: [-42.0, 105.6, 0.3, senala(1, 1, 0.1)],
        abuela: [-25.5, 102.0, -0.3, platica(0, -0.1)], panadera: [-22.2, 102.6, -0.35, mece(0.3, 1, -0.1), SUYO], musico: [-51.4, 103.0, 0.3, toca(2.2)],
      };
      return { estan, fuera: fuera(estan), aparta: { abuela: [-28.4, 101.6], panadera: [-20.6, 102.2] }, saca: () => [P('vivero de coral', C.viveroDeCoral, -34.3, 106.4), suya('surfito')] };
    },
    // Al salir de la escuela y, en vacaciones, temprano. Clase de tabla sobre la arena: se practica el equilibrio, y se vale caerse.
    equilibrio: () => {
      const estan = {
        surfito: enSuPuesto('surfito'), caracolero: [-51.4, 104.8, 0.25, oficio(0.1), SUYO], coquera: enSuPuesto('coquera', -0.1), ...sentadito(),
        osezna: [-37.0, 106.8, 0.3, equilibra(0), { y: PISO + 0.3, ancho: 0.6 }], osezno: [-32.8, 107.8, 0.1, equilibra(1.9), { y: PISO + 0.3, ancho: 0.6 }],
        globero: [-44.0, 100.0, 0.3, mece(0.8, 2), SUYO], abuela: [-40.4, 102.4, 0.15, aplaude(0)], cartero: [conPortal() ? -27.8 : -31.2, 101.6, 0.1, aplaude(1.4, -0.1)],
      };
      return { estan, fuera: fuera(estan), saca: () => [P('tabla uno', () => C.tablaDePractica(MAR.poza, MAR.coral), -37.0, 106.9, 1.42), P('tabla dos', () => C.tablaDePractica('#7a5cc4', MAR.miel), -32.8, 107.9, 1.5), suya('surfito'), suya('coquera')] };
    },
    // De 11:30 a 12:30. Tortillas del comal, pescado frito y coco frío.
    cocofrio: () => {
      const estan = {
        buza: [-41.4, 102.5, 0.25, oficio(0.05), SUYO], lanchero: [-34.6, 102.2, 0, come(3.4)], coquera: enSuPuesto('coquera', -0.1), ...sentadito(),
        musico: [-52.6, 101.6, 0.3, toca(2.4)], globero: [-47.5, 100.5, 0.25, mece(0.5, 1.7), SUYO], abuela: [-38.0, 102.4, 0.25, come(0, 0.15)], cartero: [-31.2, 102.6, -0.35, come(2.2, -0.2)], panadera: [-26.6, 102.8, -0.05, palmea(6)],
      };
      return { estan, fuera: fuera(estan), aparta: { panadera: [-27.2, 102.8] }, saca: () => [P('mesa de almuerzo', C.mesaDeAlmuerzo, -35.6, 105.4), P('comal de playa', C.comalDePlaya, conPortal() ? -28.2 : -27.2, 105.6), suya('coquera')], lleva: () => enMano('taco', K.taco, 'abuela', 'cartero', 'lanchero') };
    },
    // De 12:30 a 15:00, cuando los tres hermanos no están en la plaza. El osezno duerme en la hamaca de red y la abuela lo mece; hasta el lanchero cabecea.
    hamaca: () => {
      const estan = {
        redera: enSuPuesto('redera', 0.1), vidriero: [-26.0, 102.4, -0.35, oficio(-0.1), SUYO], lanchero: [-20.8, 103.6, -0.4, cabecea(), SUYO],
        osezno: [HX, HZ, 0, enHamaca], abuela: [HX - 6, HZ - 0.6, 0.35, (t) => ({ manos: [V.junta, [V.caja, V.calienta, 0.5 + 0.5 * sin(t * 1.15)]], baja: 0.45, mece: 0.4 * sin(t * 1.15) })], osezna: [-42.6, 105.6, 0.2, (t) => ({ manos: [V.junta, V.junta], baja: 0.35, gira: -0.2, mece: 0.4 * sin(t * 0.9) })],
        maestra: [-43.0, 101.2, 0.35, (t) => { const k = entre(ciclo(t, 11), 7, 7.7, 9, 9.8); return { manos: [V.libroA, V.libroB], baja: 0.18 * (1 - k), cielo: 0.15 * k, gira: 0.1 * sin(t * 0.8) * (1 - k), mece: 0.25 * sin(t * 0.8) }; }], musico: [-51.8, 102.6, 0.4, toca(1.1)],
      };
      return { estan, fuera: fuera(estan), aparta: { lanchero: [-20.2, 102.4], vidriero: [-27.2, 101.8] }, saca: () => [P('hamaca de red', C.hamacaDeRed, HX, HZ), suya('redera')], lleva: () => [lleva('maestra', 'libro', 0, EN_MANO_ANO.libro, V.libroA)] };
    },
    // De 15:00 a 16:00. Antes de subir a cepillarla a ella, se ensaya en la tortuga de lancha. Entre todos.
    cepillada: () => {
      const estan = {
        cuidadora: [-34.1, 103.2, -0.08, (t) => ({ friega: { ...C.CEPILLADA(t), lomo: C.LOMO_DE_LANCHA, lejos: 2.9 } }), SUYO], coralero: [-36.9, 103.75, 0.1, frota(1, FROTA.borda)], surfito: [-37.92, 106.7, 1.66, frota(0, FROTA.popa, 0.3)],
        maestra: [-50.8, 104.0, 0.3, senala(1, 0, 0.05)], abuela: [-42.6, 102.4, 0.3, aplaude(0, 0)], osezna: [-30.05, 105.55, -1.0, frota(2, FROTA.mejilla, 0.35)], osezno: [-27.0, 102.6, -0.3, (t) => { const u = ciclo(t, 7), k = entre(u, 0.4, 1, 4, 4.8); return { manos: [[V.junta, V.sube, k], [V.calienta, V.borde, 0.5 * k]], cielo: 0.15 * k, brinca: brinco(u, 1.2, 3.8), mece: 0.5 * sin(t * 1.6) }; }], panadera: [-21.4, 102.4, -0.5, mece(0.3, 1.1), SUYO],
      };
      return { estan, fuera: fuera(estan), saca: () => [P('tortuga de lancha', C.tortugaDeLancha, -34.5, 106.1, -0.08)], lleva: () => [['surfito', MAR.poza], ['coralero', MAR.miel], ['osezna', MAR.coral], ['osezno', '#a77be0']].map(([q, c]) => lleva(q, 'cepillito', 1, () => K.cepillito(c), V.calienta)), mueve: (t) => cosas.get('tortuga de lancha')?.userData.espuma(t) };
    },
    // De 16:00 a 17:45. Se cuelga el vidrio de mar, y con la brisa de la tarde suena.
    tendedero: () => {
      const estan = {
        vidriero: [-38.8, 104.8, 0.25, oficio(0.05), SUYO], caracolero: [-51.6, 104.6, 0.25, oficio(0.1), SUYO], cuidadora: [-31.5, 104.5, -0.3, (t) => { const k = entre(ciclo(t, 10), 1, 2.4, 6.4, 7.8); return { manos: [[V.vaso, CUELGA, k * (0.96 + 0.04 * sin(t * 1.4))], null], cielo: 0.3 * k, gira: -0.36 * k, mece: 0.3 * sin(t * 1.2) }; }],
        cartero: [-46.8, 99.6, 0.25, hola(10, 1, -1), SUYO], musico: [-55.6, 104.2, 0.45, toca(2)], osezno: [-34.4, 107.4, 0.05, (t) => { const u = ciclo(t, 8); return { manos: [[V.junta, V.senala, entre(u, 0.4, 1.2, 4, 5)], V.junta], cielo: 0.5, mece: 0.5 * sin(t * 1.5), brinca: brinco(u, 5.6, 7) }; }], maestra: [-26.4, 101.6, -0.45, aplaude(1, -0.15)], globero: [-21.8, 103.0, -0.4, mece(0.8, 1.8), SUYO],
      };
      return { estan, fuera: fuera(estan), luz: [-34.6, 3.4, 105.2, 8], aparta: { maestra: [-20.4, 101.2], globero: null }, saca: () => [P('tendedero de vidrio', C.tendedero, -34.5, 104.2)], lleva: () => [lleva('cuidadora', 'hilo de vidrio', 0, K.hiloDeVidrio, V.vaso)], mueve: (t) => cosas.get('tendedero de vidrio')?.userData.mece(t) };
    },
    // De 17:45 a 20:00. Pupusas en la plancha de lancha, en hoja de huerta, y las luces de la plaza.
    plancha: () => {
      const estan = {
        nidera: [-41.5, 103.2, 0.25, oficio(0.05), SUYO], lanchero: [-25.6, 102.4, -0.35, come(3.6, -0.1)], coquera: enSuPuesto('coquera', -0.1),
        musico: [-51.6, 103.0, 0.4, toca(2.6)], cartero: [-36.8, 102.4, 0.2, come(0, 0.1)], osezna: [-37.6, 107.2, 0.25, come(2.4, 0.05)], panadera: [-32.4, 102.6, 0.05, palmea(6)], osezno: [-28.2, 107.0, -0.55, come(1.2, -0.15)],
      };
      return { estan, fuera: fuera(estan), luz: [-31.2, 3, 105.4, 8], saca: () => [P('plancha de lancha', C.plancha, -32.0, 105.2), suya('coquera')], lleva: () => enMano('pupusa', K.pupusaEnHoja, 'cartero', 'osezna', 'osezno', 'lanchero') };
    },
    // De 20:00 a 22:00. La de los nidos cuenta de la noche en que la tortuga salió del mar.
    frascos: () => {
      const estan = {
        nidera: [-34.2, 102.6, 0, oficio(0), SUYO], vidriero: [-27.2, 102.6, -0.5, oficio(-0.15), SUYO], surfito: [-38.6, 106.4, 0.35, (t) => { const k = entre(ciclo(t, 12), 1, 2, 7.6, 9); return { manos: [{ capas: [[V.junta, 1], [V.asombra, k]] }, { capas: [[V.junta, 1], [V.asombra, k]] }], cielo: 0.08 + 0.1 * k, mece: 0.3 * sin(t * 1.2) }; }],
        musico: [-51.6, 103.0, 0.4, toca(1.4)], globero: [-47.4, 100.4, 0.25, mece(0.4), SUYO], abuela: [-41.0, 102.8, 0.3, come(1, 0.05)], osezna: [-30.8, 107.0, -0.42, sonrie(0, -0.15)], maestra: [-23.4, 103.8, -0.5, come(3, -0.15)],
      };
      return {
        estan, fuera: fuera(estan), luz: [-34.4, 1.8, 106.6, 7], aparta: { maestra: [-21.0, 102.4], globero: null, musico: [-51.6, 103.0] }, saca: () => [P('rueda de frascos', C.ruedaDeFrascos, -34.4, 106.4), P('petate uno', () => C.petate(MAR.palma3, MAR.coral), -38.6, 106.4, 0.2), P('petate dos', () => C.petate(MAR.palma3, MAR.poza), -30.8, 107.0, -0.2), pieza('luciernagas', chispitas)],
        lleva: () => jicaras('abuela', 'maestra'), mueve: (t) => cosas.get('luciernagas')?.userData.mueve(t),
      };
    },
    // Si llueve, de 14:00 a 17:45. La concha gigante hace de techo, y quien anda afuera lleva su capa o su hoja.
    conchatecho: () => {
      const estan = {
        nidera: [-41.6, 103.4, 0.2, oficio(0.05), SUYO], cuidadora: [-24.6, 104.4, -0.3, (t) => { const k = entre(ciclo(t, 9), 0.6, 1.8, 6.2, 7.4); return { manos: [[V.junta, V.recibe, k], [V.junta, V.recibe, k]], cielo: 0.25 * k, mece: 0.35 * sin(t * 1.2) }; }], lanchero: [-19.6, 103.0, -0.4, hola(10, 1, -1), {}],
        globero: [-51.0, 103.6, 0.4, (t) => ({ manos: [null, TALLO], mece: 0.3 * sin(t), cielo: 0.1 })], osezna: [-37.6, 103.8, 0.25, (t) => ({ manos: [null, [V.junta, V.recibe, entre(ciclo(t, 8), 0.8, 1.8, 6, 7.2)]], cielo: 0.2, mece: 0.4 * sin(t * 1.2) })], abuela: [-35.0, 103.0, 0.1, sonrie(0, 0.15)],
        osezno: [-32.4, 103.8, 0, (t) => ({ manos: [[V.junta, V.senala, 0.6 + 0.3 * sin(t * 1.3)], V.junta], cielo: 0.35, mece: 0.4 * sin(t * 1.3 + 1) })], panadera: [-30.2, 103.7, -0.2, mece(0.3, 1.1, -0.12), SUYO],
      };
      return { estan, fuera: fuera(estan), saca: () => [P('concha techo', C.conchaTecho, -33.6, 102.0)], lleva: () => [tapado('nidera'), tapado('cuidadora'), tapado('lanchero'), lleva('globero', 'hoja', 1, () => K.hojaParaguas(1), TALLO)] };
    },
    // Los sábados, de 7:00 a 12:00. El mercado se pone sobre lanchas volteadas.
    lanchas: () => {
      const estan = {
        buza: [-51.4, 103.6, 0.25, oficio(0.05), SUYO], lanchero: [-38.4, 102.8, 0.1, (t) => { const k = entre(ciclo(t, 8), 0.6, 1.6, 5.4, 6.6); return { manos: [[V.junta, V.abre, 0.8 * k], [V.vaso, V.brindis, 0.7 * k]], gira: -0.1, mece: 0.35 * sin(t * 1.2) }; }], coquera: enSuPuesto('coquera', -0.1),
        osezno: [-33.3, 107.7, -0.1, curiosea(0, 0.2)], maestra: [-42.25, 103.0, 0.25, senala(1, 0, 0.05)], osezna: [-35.6, 107.2, 0.15, (t) => { const u = ciclo(t, 8), k = entre(u, 0.8, 1.8, 5, 6); return { manos: [V.junta, [V.vaso, V.recibe, k]], gira: 0.1 * k, brinca: brinco(u, 6.2, 7.5), mece: 0.4 * sin(t * 1.4) }; }],
        abuela: [-31.4, 103.0, 0, (t) => { const k = entre(ciclo(t, 8), 1.6, 2.6, 5, 6); return { manos: [V.junta, [V.junta, V.recibe, k]], baja: 0.25 * k, mece: 0.3 * sin(t * 1.1) }; }], cartero: [-26.4, 102.3, -0.6, come(1.5, -0.2)],
      };
      return { estan, fuera: fuera(estan), aparta: { buza: [-44.6, 108.6], cartero: [-28.0, 101.6] }, saca: () => [P('puesto de pescado', () => C.puestoVolteado('pescado'), -38.8, 105.4, 0.06), P('puesto de fruta', () => C.puestoVolteado('fruta'), -31.2, 105.6, -0.04), suya('coquera')], lleva: () => [lleva('lanchero', 'pescado', 1, K.pescadoEnMano, V.vaso), lleva('cartero', 'coco', 1, () => K.coco(MAR.coral), V.vaso), lleva('osezna', 'moneda', 1, K.moneda, V.vaso)] };
    },
    // Los domingos, de 7:30 a 10:00. Van llegando a la iglesia de dos en dos, con las manos libres.
    misadeplaya: () => {
      const estan = {
        coquera: [-37.6, 102.4, 0.35, platica(0, 0.1)], caracolero: [-34.2, 102.8, -0.2, sonrie(1, -0.1)], redera: [-28.2, 103.2, 0.25, sonrie(3, 0.1)],
        abuela: [-54.0, 101.0, 0.35, reza(1, 0)], osezna: [-51.4, 102.2, 0.35, reza(0.4)], cartero: [-46.8, 98.9, -0.25, reza(1.4, -0.2)], maestra: [-43.4, 100.4, -0.4, reza(4, -0.2)], globero: [-24.6, 103.4, -0.5, platica(3, -0.2)],
      };
      return { estan, fuera: fuera(estan), luz: [-51.2, 3.6, 99.6, 8], campana: 0.7, aparta: { globero: [-24.4, 101.6] }, saca: () => [puerta()] };
    },

    // ── Con los tres hermanos en la plaza (tres-plaza.js) ── Ellos hacen lo suyo; los de aquí los acompañan sin meterse.
    // (854) El cartero, medio paso a la izquierda: desde el teléfono, el ala de su sombrero le tapaba media cara al de la camisita al darle la última carta.
    // De 11:25 a 12:15, cuando le ayudan al cartero. La abuela, un paso corto a la derecha: el quiosco de aquí es más ancho y su orilla se le metía en la falda (857); más allá no, por ahí llegan ellos. La de los cocos viene hasta el almuerzo: su puesto les cierra el paso a la librería.
    correo: () => {
      const g = GUION.reparten(), { cartero, maestra, abuela } = g.estan, estan = { cartero: [cartero[0] - 0.4, cartero[1], ...cartero.slice(2)], maestra: [-21.95, ...maestra.slice(1)], abuela: [abuela[0] + 0.75, abuela[1] - 0.1, ...abuela.slice(2)], buza: [-29.5, 102.4, -0.3, oficio(-0.05), SUYO], ...(pasanReyes() ? {} : { redera: enSuPuesto('redera', 0.1) }), coralero: [-26.2, 101.6, -0.25, oficio(-0.1), SUYO] };
      return { ...g, estan, fuera: fuera(estan, 'osezna', 'osezno', 'panadera'), saca: () => [...(g.saca?.() ?? []), ...(estan.redera ? [suya('redera')] : [])] }; // (si pasan los Reyes, ella no viene: donde se corre, los chicos corretean)
    },
    // De 12:15 a 13:30, el almuerzo: la mesa, el cartero y la panadera son los de su guion. La de los cocos los atiende. (El 5 y el 6 de enero la buza no viene: en su sitio están los Reyes, ya junto al portal.)
    almuerzoplaya: () => {
      const g = GUION.comen(), [px, pz, pry, sirve, suyo] = g.estan.panadera, [cx, cz, cry, cuenta, op] = g.estan.cartero;
      // (834) Mientras llegan, la mesa no está sola: la panadera los llama desde la cabecera y el cartero les hace señas de que ya está servido.
      const vienen = (t) => { const c0 = hoy().ratos?.comen?.c0, falta = c0 === undefined ? -1 : ((c0 - (hoy().s ?? t) + 5400) % 3600) - 1800; return entre(falta, 0.2, 1.6, 90, 91); }; // `s` va de 0 a 3600
      const llama = (t, s) => { const k = vienen(t), u = ciclo(t, 6.4), alza = k * entre(u, 0.4, 1.3, 4.2, 5.2), base = sirve(t, s); return k < 0.01 ? base : { ...base, manos: [{ capas: [[V.junta, 1 - alza], [V.pregon, alza]].filter(([, q]) => q > 0.01) }, base.manos[1]], gira: (base.gira ?? 0) + k * 0.55, cielo: 0.1 * alza, mece: (base.mece ?? 0) + 0.55 * alza * sin(t * 3.4), prepara: 0.18 * alza * (0.5 + 0.5 * sin(t * 3.4)) }; };
      const senas = (t, s) => { const k = vienen(t), u = ciclo(t + 2.6, 7.2), base = cuenta(t, s), alza = k * entre(u, 0.4, 1.3, 3.6, 4.6); return k < 0.01 ? base : { ...base, manos: base.manos.map((m, i) => ({ capas: [...(m?.capas ?? []).map(([q, w]) => [q, w * (1 - k)]), [i ? V.panza : V.recibe, i ? 0.6 * k : alza]].filter(([, w]) => w > 0.01) })), gira: (base.gira ?? 0) * (1 - k) + 0.45 * k, baja: (base.baja ?? 0) * (1 - k) }; };
      const estan = { cartero: [cx, cz, cry, senas, op], panadera: [px, pz, pry, llama, suyo], coquera: enSuPuesto('coquera', -0.1), ...(/01-0[56]$/.test(String(hoy().hoy)) ? {} : { buza: conPortal() ? [-29.4, 108.4, 0.35, oficio(0.05), SUYO] : [-51.2, 102.4, 0.4, oficio(0.05), SUYO] }), coralero: [-44.6, 108.6, 0.35, oficio(-0.1), SUYO] };
      return { ...g, estan, fuera: fuera(estan), saca: () => [...g.saca(), suya('coquera')] };
    },
    // De 13:30 a 14:25, los días que duermen aquí la siesta. La abuela, el cartero y el osezno siguen con ellos; al otro trompo juega el de la tabla.
    siestaplaya: () => {
      const g = GUION.siestaTres(), { osezna: _o, ...suyos } = g.estan, estan = {
        ...suyos, redera: enSuPuesto('redera', 0.1), caracolero: [-51.4, 103.4, 0.4, cabecea(2, 8.4)],
        surfito: [-30.4, 107.7, -0.75, (t) => { const u = ciclo(t + 6, 12), k = entre(u, 0.4, 1.2, 1.5, 2.4), mira = entre(u, 2.8, 3.6, 8.4, 9.2); return { manos: [{ capas: [[V.junta, 1 - 0.4 * k]] }, { capas: [[V.junta, 1 - k], [V.brindis, k]] }], baja: 0.25 * k + 0.6 * mira, prepara: 0.45 * mira, brinca: brinco(u, 9.4, 10.7), mece: 0.4 * sin(t * 1.5) * (1 - mira) }; }],
      };
      return { ...g, estan, fuera: fuera(estan), aparta: { ...g.aparta, osezno: null }, saca: () => [...g.saca(), suya('redera')] };
    },

    // ── Diciembre ──
    // Las tardes sin posada: se canta junto al portal, a la luz del vidrio de mar.
    cantomar: () => {
      const canta = (f) => (t) => ({ mece: 0.7 * sin(t * 1.6 + f * 0.3), cielo: 0.12 + 0.1 * sin(t * 0.5 + f), gira: 0.14 * sin(t * 0.4 + f) }), estan = {
        nidera: [-40.6, 101.6, 0.3, (t) => ({ ...canta(0)(t), puesto: 1 }), SUYO], vidriero: [-44.0, 101.4, 0.45, (t) => ({ ...canta(3)(t), puesto: 1 }), SUYO], surfito: [-34.6, 106.8, 0.05, (t) => ({ ...canta(4)(t), manos: [V.junta, V.junta] })],
        musico: [-34.4, 101.6, 0.05, (t) => ({ toca: 1, mece: 0.8 * sin(t * 1.6) })], abuela: [-30.4, 102, -0.25, (t) => ({ ...canta(1)(t), manos: [null, V.vela] })], osezna: [-31.2, 106.2, -0.3, (t) => ({ ...canta(2)(t), manos: [V.junta, V.junta] })], osezno: [-37.2, 106.2, 0.35, (t) => ({ ...canta(5)(t), manos: [V.junta, V.junta] })], cartero: [-26.2, 101.4, -0.4, (t) => ({ ...canta(6)(t), manos: [null, V.vela] })],
      };
      return { estan, fuera: fuera(estan), luz: [-34.4, 3.2, 104, 11], lleva: () => ['abuela', 'cartero'].map((q) => lleva(q, 'vela', 1, EN_MANO.vela, V.vela)) };
    },
    // La cena de Nochebuena: tres detrás de la mesa, que se pasan la fuente de pan, y una en cada cabecera. La cuidadora hoy no trae balde ni cepillo: cena y brinda con todos.
    cenamar: () => {
      const f = pasaFuente('abuela', 'panadera', 'cartero'), g = GUION.cena(null, f), estan = {
        abuela: [-37.2, 103.0, 0.1, f.con('abuela', brinda(0.5))], panadera: [-34.75, 102.7, 0.02, f.con('panadera', brinda(0.2))], cartero: [-32.3, 103.0, -0.08, f.con('cartero', brinda(0))],
        cuidadora: [-40.2, 104.9, 0.85, brinda(0.7)], maestra: [-29.3, 104.9, -0.85, brinda(0.35)], musico: [-46.4, 100.7, 0.35, toca(2.6)], lanchero: [-25.4, 103.0, -0.6, platica(1, -0.1)], coquera: enSuPuesto('coquera', -0.1),
      };
      return { ...g, estan, fuera: [...fuera(estan), 'pescador'], aparta: { lanchero: [-45.8, 109.3] }, saca: () => [...g.saca(), suya('coquera')], lleva: () => [...copas('abuela', 'panadera', 'cartero', 'maestra', 'cuidadora'), ...f.manos] };
    },
    // La misa del gallo: con el portón a la vista.
    misamar: () => {
      const g = GUION.misa(), { abuela, osezna, osezno, musico, maestra: [, , ...laMaestra] } = g.estan, estan = { abuela, osezna, osezno, musico, maestra: [-45.9, 99.9, ...laMaestra], nidera: [-40.7, 102.3, -0.8, (t) => ({ puesto: 1, mece: 0.5 * sin(t * 1.5), baja: 0.14 }), SUYO], redera: [-29.8, 101.8, -1, reza(2)], coralero: [-33.5, 104.8, -1.2, reza(3)] }, van = new Set(Object.keys(estan));
      return { ...g, estan, fuera: [...fuera(estan), 'pescador'], lleva: () => g.lleva().filter((o) => van.has(o.userData.quien)) };
    },
    // Las doce: todos mirando al cielo.
    docemar: () => {
      const g = GUION.doce(), mira = (f, mas) => (t) => ({ cielo: 0.75 + 0.15 * sin(t * 0.6 + f), mece: 0.8 * sin(t * 1.9 + f), propio: true, ...mas?.(t) }), alza = (f) => (t) => { const k = 0.6 + 0.4 * sin(t * 1.7 + f); return { manos: [[V.junta, V.sube, k], [V.junta, V.sube, k]] }; }, { pescador: _p, globero: _g, maestra: _m, osezno: [, , ...elOsezno], cartero: [cx, ...elCartero], ...suyos } = g.estan, estan = { ...suyos, /* un poco menos pegado a la panadera: la abraza sin meterle la gorra */ cartero: [cx + 0.35, ...elCartero], osezno: [-30.1, 103.7, ...elOsezno], buza: [-26.7, 101.3, 0.1, mira(1, () => ({ puesto: 1 })), SUYO], vidriero: [-50.8, 102.1, 0.5, mira(3, () => ({ puesto: 1 })), SUYO], surfito: [-26.6, 106.2, -0.1, (t) => ({ ...mira(2, alza(0))(t), brinca: brinco(ciclo(t, 7), 3, 5.6) })] }, van = new Set(Object.keys(estan));
      return { ...g, estan, fuera: [...fuera(estan), 'pescador'], lleva: () => g.lleva().filter((o) => van.has(o.userData.quien)) };
    },
  };
  // (848) Las fechas del pueblo. El moño va en la tabla, a un lado de quien la estrena.
  const DE_MANO = { pescado: K.pescadoEnMano, coco: K.coco, monoDeTabla: ([x, z, ry]) => P('moño de la tabla', () => { const g = new T.Group(), o = mono(); o.position.set(TABLA[0], 78, TABLA[2] + 5.4); g.add(o); g.scale.setScalar(TALLA.surfito / 100); return g; }, x, z, ry) };
  Object.assign(G, fiestas({ G, GUION, invita, vecino, TALLA, lleva, cinne, cosas, de, hoy, reloj, P: DE_MANO, suya, enSuPuesto, SUYO, oficio, sonrie, aplaude, reza, brinco }));
  // En diciembre el árbol grande está en medio de la puerta de la derecha.
  for (const [k, hace] of Object.entries(G)) G[k] = (...args) => { abrePuerta(conPortal()); return hace(...args); };
  return G;
}
