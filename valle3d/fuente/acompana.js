// (811) «Un rato con…»: la cámara va con alguien, a su paso y a su altura, en lo que de verdad anda haciendo. Lo sigue un poco atrasada, como quien camina al lado; si algo se le va a poner delante, le da la vuelta
// antes de que pase. Quien está quieto no aguanta tanto: se le ve un gesto de cerca y se pasa a otro que esté por ahí, como quien mira a su alrededor. Al final se aleja y se ve con quién estaba. No sabe quién es ni qué hace: sirve para quien se añada mañana. Lo pide actos.js y lo llama la app por la parrilla (tele-3d.js: rato).
import * as T from 'three';
import { encima } from './aparta.js';
import { enRuta, PARED, porDonde } from './por-donde.js';
import { altura } from './terreno.js';
import { mezcla, paso, tope } from './util.js';

const { abs, atan2, cos, hypot, max, min, PI, sin, tan } = Math;
/** Lo que abarca a lo alto, en osos de esos; lo menos que abarca, en metros, para que a un chiquito se le vea también dónde está; y el lente. */
const ABARCA = 4.5, MENOS = 9.5, FOV = 32;
/** De qué lados y de qué alturas se prueba, contando desde donde está. */
const LADOS = [0, 0.24, -0.24, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15, 1.6, -1.6], ALZAS = [0.12, 0.2, 0.32];
/** A los chiquitos se les mira desde su altura y más cerca: hasta qué talla lo son, lo menos que abarca y de qué alturas se prueba. */
const CHICO = 2.6, MENOS_CHICO = 7, BAJAS = [0.05, 0.1, 0.18], GATO = [0.07, 0.18, 0.46, 0.8, 1.05];
/** Cuánto se acerca a ver el gesto de quien está quieto, y lo que mide el globo entero, en metros. */
const GESTO = 0.74, GLOBO = 13;
/** Cómo puede alejarse al final: cuánto se abre y cuánto sube. */
const FINES = [[1.6, 0.12], [1.6, 0.26], [1.6, 0.03], [1.38, 0.12], [1.38, 0.28], [1.2, 0.08], [1.05, 0.05]];
/** Cuánto antes se mira lo que viene, en segundos. */
const ANTES = 1.7;
/** Lo que se le deja andar sin que la cámara lo siga, en metros; con qué soltura lo sigue, le da la vuelta y qué tan de prisa puede hacerlo, en radianes por segundo. */
const HOLGURA = 3.8, SIGUE = 1.1, VUELTA = 0.85, TOPE = 0.4;
/** (816) A quien juega con los suyos se le mira en medio de ellos, para que quepan todos: hasta dónde se cuentan, en metros, cuánto se corre la mirada hacia el centro, lo que se deja andar a ese centro y lo menos que abarca la toma. */
const AL_LADO = 11, EN_MEDIO = 0.75, HOLGURA_JUNTOS = 1.6, CABEN = 10.5;
/** (819) De qué otra manera se le puede mirar desde un lado donde algo estorba: cuánto más cerca y cuánto más arriba, en radianes. La primera es la de siempre. Así la cámara no se queda encerrada entre la librería y el árbol mientras ellos se voltean: se mete por en medio, o pasa por arriba. */
const MANERAS = [[1, 0], [0.78, 0.04], [1, 0.3], [0.78, 0.32]], OTRA = 0.18;
/** Si está quieto, la cámara le va dando la vuelta: en radianes por segundo. Si anda, ya se mueve bastante. */
const RONDA = 0.022;
/** (816) La cara: cuántos segundos se aguanta sin verla antes de irse con otro que esté cerca, cuántos sin que haga nada, cuántos se queda por lo menos con cada quien (menos, si se le pierde la cara), y en cuántos pasa de uno a otro. */
const SIN_CARA = 1.2, SIN_HACER = 9, CON_EL = 7, POCO = 4, PASA = 3.2;
/** Si el otro está lejos, se pasa por encima de la gente: desde qué distancia, cuánto sube por cada metro de más, y lo más que sube. */
const LEJOS = 4, ENCIMA = 0.4, TECHO = 4.5;
/** (940) Con cuántos segundos de aviso mira si se va a meter en un techo, cada cuántos metros de camino (819: cada 0.4 segundos no bastaba, y de prisa se saltaba la espadaña de la escuela), y hasta cuánto sube para librarlo: lo más alto se rodea. */
const AVISA = 3.2, CADA_METRO = 1, SALTA = 6;
/** (819) Con cuánto aire de sobra: lo delgado no sale en el mapa de lo que hay (tapado.js lo ve desde arriba), y a la estrella del árbol de la plaza la cámara le pasaba a menos de un metro. */
const SOBRA = 2.5;
/** (819) Al alejarse, cuántas veces más le cuesta dar la vuelta: a treinta metros, media vuelta era pasar volando por encima de medio pueblo. Si se le pierde la cara, ahí se acaba. */
const CALMA = 3;
/** El suelo de alrededor de la cámara: al borde de un barranco, el de al lado queda más alto. */
const ORILLA = [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]];
/** De qué lados se mira a los que están cerca, por si hay que irse con otro. */
const DE_LADO = [0, 0.5, -0.5, 1, -1, 1.6, -1.6];
/** Quien va a cruzar por delante, a un par de pasos de él: se le mira por encima. Con cuántos segundos de aviso empieza a subir, hasta qué altura, en radianes, y con qué soltura. */
const AVISO = [0, 0.4, 0.8, 1.2, 1.6, 2.1, 2.6, 3.2], GRUA = 0.52, SOLTURA = 2;
/** Los segundos que se miran por adelantado cuando se va con el gato. */
const IDA = [0.6, 1.7, 2.9, 4.2], SUBE = 1.25;

/**
 * @param {any} v lo que presta el valle @param {any} m1 `{ tapa, nota, camara, pantalla, gente, mira, suyos, globo, otros, seVa }`, de actos.js @param {any} s el oso
 * @param {{ luego?: any, quieto?: boolean, vuela?: boolean, lleva?: any, abarca?: number, lente?: number, sur?: number, evita?: (() => T.Vector3 | null) | null }} [como] a quién se pasa a la mitad, si no se va a mover, si va en el globo, y a dónde lleva algo: `{ llega, x }`, en qué segundo y hacia dónde se abre la toma para que quepa. (815) `abarca`, los metros que caben a lo alto; `lente`, y `sur`, cuánto se prefiere mirarlo desde el sur, con las casas detrás; `evita`, un punto que no debe salir
 * @returns {{ elige: () => Generator<void, number>, arranca: () => void, pose: (t: number, dt: number, u: number) => any, toma: any, quien: any }}
 */
export function acompana(v, m1, s, { luego = null, quieto = false, vuela = false, lleva = null, abarca: abre0 = 0, lente = FOV, sur = 0, evita = null } = {}) {
  // Desde una toma (tomas.js), cuando a quien se mira le toca irse a otro lado, se va con él y con nadie más.
  const m = { otros: () => /** @type {any[]} */ ([]), seVa: v.seVa ?? (() => Infinity), ...m1 };
  const { tapa, nota, camara, pantalla } = m, as = max(1.2, v.as), suyo = () => m.gente().find((/** @type {any} */ q) => q.s === s), aqui = () => new T.Vector3().setFromMatrixPosition(s.obj.matrixWorld), talla = () => suyo()?.alto ?? 3, abarca = (/** @type {number} */ a) => (abre0 || vuela ? abre0 || GLOBO : max(a < CHICO ? MENOS_CHICO : MENOS, ABARCA * a));
  /** Lo que mide y lo que abarca la toma: al pasar a otro, cambian suave. */
  let alto = talla(), H = abarca(alto), altoV = 0;
  let alzas = abre0 ? GATO : alto < CHICO ? BAJAS : lleva ? [...ALZAS, 0.45] : ALZAS;
  /** Dónde se le ve, siguiéndolo con soltura; de qué lado, y a cuánto va cada cosa. */
  const c = aqui(), cv = new T.Vector3();
  let giro = 0, giroV = 0, alza = alzas[0], alzaV = 0, quiere = 0, quiereA = alza, prueba = 0;
  /** Por dónde iba el globo, y a cuánto va. */
  const iba = new T.Vector3(), viento = new T.Vector3();
  /** @type {{ g: number, a: number, mal: number } | null} */
  let mejor = null;
  const sigue = SIGUE * (abre0 ? 1.4 : 1), sube = abre0 ? SUBE : VUELTA; // con el gato, más de prisa: anda entre la gente
  const dos = Boolean(luego), sale0 = quieto && !dos ? 0.66 : 0.78; // desde cuándo se aleja
  let suyoMal = 0, rumbo = 1, va = 0, cambio = -99;
  /** Cómo se aleja al final: cuánto se abre y cuánto sube. Se escoge a la mitad, por dónde no estorbe nada. */
  let fin = [1.6, 0.12], finMal = Infinity, pruebaF = 0, dura = 48;
  /** Por dónde va eso: si se cambia de idea a la mitad, se llega suave. */
  const finA = [1.6, 0.12], finV = [0, 0];
  /** Desde cuándo va con él, y cuánto lleva sin vérsele la cara y sin hacer nada. */
  let conEl = -9, sinCara = 0, sinHacer = 0, turno = 0;
  /** De quién viene, para irse de uno a otro sin tirón. */
  const venia = new T.Vector3();
  let pasa = PASA, salto = 0, vuelo = 0, por = 0, sube1 = 0, subeV = 0, tope1 = TOPE;
  /** @type {any} */
  let antesDe = null;
  /** El mejor de los que están cerca, por si hay que irse con otro. @type {{ s: any, mal: number, g: number } | null} */
  let otro = null, busca = /** @type {typeof otro} */ (null);
  /** (816) A quien se le sabe lo que va a hacer se le busca el camino entero (por-donde.js); en lo demás, un lado cada vez. `ruta`: por dónde va, y cuándo se buscó. */
  const sabe = (/** @type {any} */ q) => Boolean(q?.en?.mira) && !abre0 && !lleva && !vuela && !quieto;
  /** Los que juegan a su lado, y a dónde se mira dentro de `w` segundos para que quepan. */
  const conEl1 = (/** @type {any} */ q) => (sabe(q) ? m.gente().filter((/** @type {any} */ x) => x.s !== q.s && x.en?.mira && m.suyos(x.s, q.s) && hypot(x.x - q.x, x.z - q.z) < AL_LADO) : []);
  const enMedio = (/** @type {any} */ q, /** @type {any[]} */ l, w = 0) => { const p = luego1(q, w), n = l.length + 1, c1 = l.reduce((k, x) => { const [a, b] = luego1(x, w); return [k[0] + a / n, k[1] + b / n]; }, [p[0] / n, p[1] / n]); return [mezcla(p[0], c1[0], EN_MEDIO), mezcla(p[1], c1[1], EN_MEDIO)]; };
  /** Cuánto se abre ya para que quepan, de 0 a 1. */
  let ancho = 0;
  const abre1 = (/** @type {number} */ a, k = ancho) => { const n = abarca(a); return mezcla(n, max(n, CABEN), k); };
  let ruta = /** @type {[number, number][] | null} */ (null), tRuta = -9, seLePierde = 0;
  /** (819) Cuánto se acerca y cuánto sube por donde va ahora, y a cuánto va cada cosa. */
  let junta = 1, juntaV = 0, trepa = 0, trepaV = 0, manera = 0;
  /** Lo malo que sería seguir un poco hacia cada lado. */
  const aLado = [9, 9];
  const toma = (/** @type {T.Vector3} */ q, /** @type {number} */ g, /** @type {number} */ a, abre = 1) => {
    const d = (H / 2 / tan((lente * PI) / 360)) * abre, dx = sin(g), dz = cos(g), y = q.y + alto * 0.55, lado = 0.12 * H * abre * as * 0.5;
    return { p: new T.Vector3(q.x + dx * d * cos(a), y + d * sin(a), q.z + dz * d * cos(a)), o: new T.Vector3(q.x - dz * lado, y + H * abre * 0.07, q.z + dx * lado), fov: lente };
  };
  /** El globo, que no es de nadie y es enorme: que no pase por delante ni quede partido por el borde, ahora ni en los próximos segundos. */
  function estorba(/** @type {number} */ g, /** @type {number} */ a, /** @type {any} */ q, abre = 1) {
    const b = !vuela && m.globo();
    if (!b) return 0;
    let n = 0;
    for (const w of [0, ANTES, 4.5]) {
      const { p, o } = toma(new T.Vector3(q.x, q.y, q.z), g, a, abre), F = camara(p, o, lente), [l, y0, r, y1, f] = pantalla(F, as, { x: b.x + viento.x * w, y: b.y + viento.y * w, z: b.z + viento.z * w, alto: GLOBO }), [a1, b1, c1, d1, f1] = pantalla(F, as, q);
      if (f < 1 || r < -1 || l > 1 || y1 < -1 || y0 > 1) continue;
      if (l < -1 || r > 1 || y1 > 1) n += 0.9 * min(1.4, 45 / f);
      if (f < f1 && r > a1 && l < c1 && y1 > b1 && y0 < d1) n += 1.5;
    }
    return n;
  }
  /** Dónde estará en `w` segundos. */
  const luego1 = (/** @type {any} */ q, /** @type {number} */ w) => q.en?.(w) ?? [q.x + q.rumbo.x * w, q.z + q.rumbo.z * w];
  /** Hacia dónde mirará: quien anda, hacia donde va. */
  const vuelto = (/** @type {any} */ q, /** @type {number} */ w) => { if (q.en?.mira) return q.en.mira(w); const [x, z] = luego1(q, w), [x1, z1] = luego1(q, w + 0.5); return hypot(x1 - x, z1 - z) > 0.14 ? atan2(x1 - x, z1 - z) : q.g; };
  /** (816) De espaldas a la cámara, 1; de lado o de frente, 0. */
  const espalda = (/** @type {T.Vector3} */ p, /** @type {number} */ x, /** @type {number} */ z, /** @type {number} */ g) => tope((0.2 - cos(g - atan2(p.x - x, p.z - z))) / 0.5);
  /** Qué tan alta ha de estar la cámara, en radianes, para que alguien a `k` metros de él no le tape la cara. */
  const sobre = (/** @type {any} */ o, /** @type {number} */ y, /** @type {number} */ a, /** @type {number} */ k) => Math.atan((o.y + 1.07 * o.alto - y - 0.77 * a) / k) + 0.02;
  /** (815) Quien va a pasar entre la cámara y él, o tan cerca de ella que llene la pantalla. */
  function tapan(/** @type {T.Vector3} */ p, /** @type {T.Vector3} */ C, /** @type {any[]} */ g1, conGrua = false) {
    const x = C.x - p.x, z = C.z - p.z, l = hypot(x, z) || 1;
    let n = 0;
    for (const w of g1) {
      if (w.s === s) continue;
      const a = w.x - p.x, b = w.z - p.z, k = (a * x + b * z) / l, medio = abs(a * z - b * x) / l, lado = medio - 0.42 * w.alto;
      // Por encima de su cabeza (y de lo que lleve puesto) sí se ve.
      if (p.y + ((C.y + 0.4 - p.y) * k) / l > w.y + w.alto * 1.22) continue;
      // Si solo le tapa los pies, es menos: por eso, detrás de alguien parado, la cámara sube.
      const pies = !abre0 && p.y + ((C.y + 0.8 * alto - p.y) * k) / l > w.y + w.alto * 1.14 ? 0.35 : conGrua && k < l - 0.9 && sobre(w, C.y, alto, l - k) < GRUA ? 0.25 : 1; // y si la cámara alcanza a mirarlo por encima, casi no cuenta
      if (k > 0.2 && k < l - 0.9 && lado < 0.5) n += pies * (tope((0.5 - lado) / 0.6) + (abre0 ? 1.5 * tope(1 - medio / (0.48 * w.alto)) : 0)) * (1 + 1.2 * (1 - k / l));
    }
    return n;
  }
  /** Lo que sube la cámara, además de lo suyo, y a cuánto va. */
  let grua = 0, gruaV = 0;
  /** Cuánto tiene que subir para que quien va a cruzar por delante no le tape la cara. Si ni así se vería, nada. */
  function porEncima(/** @type {any} */ q) {
    let mas = 0;
    for (const w of AVISO) {
      const [x, z] = luego1(q, w), g = giro + giroV * w, C = new T.Vector3(c.x + cv.x * w * 0.5, c.y, c.z + cv.z * w * 0.5), { p } = toma(C, g, alza + trepa, junta), dx = p.x - x, dz = p.z - z, l = hypot(dx, dz);
      for (const o of m.gente()) {
        if (o.s === s) continue;
        const [x1, z1] = luego1(o, w), a = x1 - x, b = z1 - z, k = (a * dx + b * dz) / l; // a cuánto de él, hacia la cámara
        if (k < 0.8 || k > l * 0.6 || abs(a * dz - b * dx) / l > 0.36 * o.alto + 0.5) continue;
        const sube1 = sobre(o, q.y, q.alto, k);
        if (sube1 < GRUA) mas = max(mas, sube1 - alza - trepa);
      }
    }
    if (mas > 0.02) { const { p } = toma(c, giro, alza + trepa + mas, junta); if (!tapa.libre(p, 1.6) || tapa.ve(p, q) < 0.7) return 0; }
    return mas;
  }
  /** Cuánto se pierde de él dentro de `w` segundos, desde cada lado: la cara de espaldas, detrás de alguien o de algo; y si por ahí la cámara no cabe. */
  const camino = porDonde((s0, w) => {
    const q = m.gente().find((/** @type {any} */ x1) => x1.s === s0);
    if (!q?.en?.mira) return () => 1;
    const cerca = w < 4, [x, z] = q.en(w), y = q.y + altura(x, z) - altura(q.x, q.z), los = conEl1(q), C = s0 === s ? c.clone() : new T.Vector3(q.x, y, q.z);
    // La cámara no va pegada a él: por dónde va a ir ella.
    for (let k = 0; k <= w; k += 0.5) { const [x1, z1] = enMedio(q, los, k), d = hypot(x1 - C.x, z1 - C.z), hol = los.length ? HOLGURA_JUNTOS : HOLGURA, f = d > hol ? 1 - hol / d : 0; C.x += (x1 - C.x) * f; C.z += (z1 - C.z) * f; }
    C.y = y;
    const en1 = { ...q, x, y: y + q.alto * 0.4, z }, en0 = new T.Vector3(x, y, z), mira1 = q.en.mira(w);
    // De más lejos solo se sabe por dónde andarán los que juegan, y los que no se mueven.
    // Si para entonces ya se está alejando, desde donde va a mirar.
    const lejos = paso(sale0, 1, por + w / dura), abre = mezcla(1, fin[0], lejos), sube2 = quiereA + fin[1] * lejos;
    const van = m.gente().filter((/** @type {any} */ x1) => x1.s !== q.s && (cerca || x1.en?.mira || x1.anda < 0.1)).map((/** @type {any} */ x1) => { const [a1, b1] = luego1(x1, w); return { ...x1, x: a1, z: b1 }; }), con1 = m.otros(q.s).filter((/** @type {any} */ x1) => x1.en?.mira && x1.s !== q.s).map((/** @type {any} */ x1) => { const [a1, b1] = x1.en(w); return { ...x1, x: a1, z: b1, y: x1.y + x1.alto * 0.4, g: x1.en.mira(w) }; });
    return (g) => {
      const s1 = s, h1 = H, a1 = alto;
      s = q.s; alto = q.alto; H = abre1(alto, los.length > 1 ? 1 : 0);
      let n = Infinity, cual = 0;
      for (const [i, [k1, mas]] of MANERAS.entries()) {
        const { p, o } = toma(C, g, sube2 + mas, abre * k1), cabe = (/** @type {number} */ d) => tapa.libre(toma(C, g + d, sube2 + mas, abre * k1).p, 1.6);
        const n1 = (i ? OTRA : 0) + min(2, tapa.cerca(camara(p, o, lente), as, min(13, p.distanceTo(C) - 3)) * 6) + max(espalda(p, x, z, mira1), 1 - tapa.ve(p, en1)) + min(4, tapan(p, en0, van, true) * 2.8) + (cabe(-0.07) && cabe(0.07) ? 0 : PARED) + min(5, encima(p, van, 1.8) * 4) + (con1.length ? (con1.reduce((/** @type {number} */ k, /** @type {any} */ o1) => k + max(espalda(p, o1.x, o1.z, o1.g), 1 - tapa.ve(p, o1)), 0) / con1.length) * 0.4 : 0);
        if (n1 < n) { n = n1; cual = i; }
        // De espaldas lo está de cualquier manera; y si así se ve bien, no hay que buscarle más.
        if (!i && (n1 < 0.5 || (n1 < PARED && espalda(p, x, z, mira1) > 0.9))) break;
      }
      s = s1; H = h1; alto = a1;
      return [n, cual];
    };
  }, { blanda: VUELTA, tope: TOPE });
  /** Lo que se vería: cuánto del cuadro llena alguien de más cerca que él, y si lo tapa. Es lo mismo que mide la prueba (tests/tomas_tele.mjs). */
  function llenan(/** @type {any} */ F, /** @type {any} */ q, /** @type {any[]} */ g1) {
    const [x0, y0, x1, y1, l] = pantalla(F, as, q), x = (x0 + x1) / 2, y = (y0 + y1) / 2;
    let n = abs(x) > 0.86 || abs(y) > 0.86 || l < 0.3 ? 3 : 0, lleno = 0;
    for (const w of g1) {
      if (w.s === s) continue;
      const [a, b, c1, d, l1] = pantalla(F, as, w);
      if (l1 < 0.4 || l1 > l - 0.4) continue;
      lleno = max(lleno, (max(0, min(1, c1) - max(-1, a)) * max(0, min(1, d) - max(-1, b))) / 4);
      if (x > a - 0.03 && x < c1 + 0.03 && y > b && y < d + 0.03) n += 3;
    }
    return n + max(0, lleno - 0.12) * 22;
  }
  /** (815) Con la cámara tan baja y la gente pasando, no basta con que el sitio de llegada sea bueno: lo malo que es ir hasta ahí desde donde está, segundo a segundo, con todos andando. `ya`: sin camino, para empezar. */
  function alIr(/** @type {number} */ g, /** @type {number} */ a, /** @type {any} */ q, ya = false) {
    let n = 0;
    for (const w of IDA) {
      const llega = ya ? 1 : 1 - (1 + SUBE * w) * Math.exp(-SUBE * w), [x, z] = luego1(q, w), C = new T.Vector3(x, q.y, z), { p, o } = toma(C, mezcla(giro, g, llega), mezcla(alza, a, llega)), F = camara(p, o, lente);
      const van = m.gente().map((/** @type {any} */ x1) => { const [a1, b1] = luego1(x1, w); return { ...x1, x: a1, z: b1 }; });
      n += encima(p, van, 3.4) * 1.4 + tapan(p, C, van) * 1.6 + llenan(F, { ...q, x, z }, van) * (w < 2 ? 1.3 : 1);
      n += ((tapa.libre(p, 1.6) ? 0 : 6) + (1 - (tapa.ve(p, { ...q, x, z, y: q.y + 0.9 }) + tapa.ve(p, { ...q, x, z })) / 2) * 5 + (tapa.bajoTecho(p) ? 3 : 0) + tapa.cerca(F, as, min(13, p.distanceTo(C) - 1.2)) * 6 + m.deFaroles(F, as, p.distanceTo(C)) * 0.5) * 0.6;
      if (w !== IDA[2]) continue;
      const no = evita?.();
      if (no) { const [l, y0, r, y1, f] = pantalla(F, as, { x: no.x, y: no.y - 1, z: no.z, alto: 1.75 }); if (f > 0 && r > -1.1 && l < 1.1 && y1 > -1.1 && y0 < 1.1) n += 4; }
      n += nota(F, as, [{ ...q, x, z }], van) * 0.4; // con la cámara tan baja, a los de atrás siempre los corta algo
    }
    return n + sur * (1 - cos(g)) + abs(a - alzas[0]) * 2;
  }
  /** Lo que tiene de malo mirarlo así, ahora y dentro de un momento. */
  function mal(/** @type {number} */ g, /** @type {number} */ a, /** @type {any} */ q, abre = 1) {
    if (abre0) return alIr(g, a, q);
    const suya = sabe(q); // la cara la cuida el camino
    let n = 0;
    for (const w of lleva ? [0, ANTES / 2, ANTES, 2 * ANTES, 3 * ANTES] : [0, ANTES / 2, ANTES, 2 * ANTES]) { // al cartero se le ve venir de más lejos: anda derecho, y no se puede escoger mucho de qué lado
      const [x, z] = luego1(q, w), C = new T.Vector3(x, q.y, z), { p, o } = toma(C, g, a, abre), F = camara(p, o, lente), van = m.gente().map((/** @type {any} */ x1) => { const [a1, b1] = luego1(x1, w); return { ...x1, x: a1, z: b1 }; });
      if (w === ANTES / 2) { n += tapan(p, C, van); continue; } // quien cruza corriendo
      n += encima(p, van, 1.6) * 5 + tapan(p, C, van) * (1.4 + min(1, sinCara * 0.4)) + (suya ? 0 : espalda(p, x, z, vuelto(q, w)) * (1 + min(1, sinCara * 0.4)));
      if (lleva && !w && p.z < lleva.z + 3 && p.x > lleva.borde - 3) n += 6; // por detrás de la tabla no: habría que cruzarla para verla de frente (816)
      if (w > ANTES) break; // de más lejos, solo la gente
      // De alguien bajito, lo que le queda por encima también estorba: a ras de suelo no se sabe qué hay.
      n += (tapa.libre(p, 1.6) ? 0 : 6) + (1 - min(tapa.ve(p, { ...q, x, z }), tapa.ve(p, { ...q, x, y: q.y + q.alto * 0.4, z }))) * 5 + (tapa.bajoTecho(p) ? 3 : 0) + tapa.cerca(F, as, min(13, p.distanceTo(C) - 1.2)) * 6 + m.deFaroles(F, as, p.distanceTo(C)) * 1.2; // la cara también; lo de atrás no estorba
      if (!w) {
        n += nota(F, as, [q]);
        // De qué lado se le ha visto la cara más rato, a él y, algo menos, a los que juegan con él.
        const deEspaldas = (/** @type {any} */ o1) => o1.miras.reduce((/** @type {number} */ k, /** @type {number} */ v1) => k + espalda(p, x, z, v1), 0) / (o1.miras.length || 1), con1 = suya ? [] : m.otros(s);
        n += (suya ? 0 : 1.6 * deEspaldas(q)) + (con1.length ? con1.reduce((/** @type {number} */ k, /** @type {any} */ o1) => k + deEspaldas(o1), 0) / con1.length : 0);
        // A quien está quieto se le va a ver el gesto: de frente.
        if (quieto) n += 0.5 * (1 - cos(q.g - atan2(p.x - q.x, p.z - q.z)));
        // Los suyos, detrás: quien queda entre la cámara y él se lleva la toma.
        const yo = pantalla(F, as, q)[4];
        for (const o1 of m.gente()) if (o1.s !== s && m.suyos(o1.s, s)) { const [l, , r, , f] = pantalla(F, as, o1); if (f > 1 && f < yo - 0.8 && r > -1 && l < 1) n += 0.55; }
      }
    }
    return n + sur * (1 - cos(g)) + abs(a - alzas[0]) * (abre0 ? 2 : 1.5) + estorba(g, a, q, abre);
  }
  /** Lo peor de por donde pasaría al darle la vuelta: que no le roce la espalda a nadie. */
  const alPasar = (/** @type {any} */ a, /** @type {any} */ q) => (abs(a.g - quiere) < 0.4 ? 0 : max(...[0.35, 0.68].map((u) => mal(mezcla(quiere, a.g, u), mezcla(quiereA, a.a, u), q))));
  const Y = (/** @type {T.Vector3} */ p) => (abre0 ? max(p.y, altura(p.x, p.z) + 1.1) : max(p.y, 2.2 + max(...ORILLA.map(([x, z]) => altura(p.x + x, p.z + z)))));
  /** (940) Lo que hay que subir para no meterse en un techo por donde va a pasar en los próximos tres segundos: de lejos cuenta menos, y así empieza a subir sin tirón. Dándole la vuelta a quienes juegan va a diez metros por segundo, y la ruta se buscó con la altura que entonces se pensaba llevar:
   * en la tortuga cruzaba la espadaña de la escuela a medio metro. `como`: cuánto se abre y cuánto sube dentro de esos segundos. */
  function porArriba(/** @type {(w: number) => [number, number]} */ como) {
    let n = 0;
    for (let w = 0, antes = /** @type {T.Vector3 | null} */ (null); w < AVISA; ) {
      const [abre, sube2] = como(w), { p } = toma(new T.Vector3(c.x + cv.x * w, c.y, c.z + cv.z * w), giro + giroV * w, alza + trepa + (alzaV + trepaV) * w + sube2, abre * (junta + juntaV * w));
      p.y = Y(p);
      const y = p.y;
      for (let k = 0; k <= SALTA; k += 0.5, p.y += 0.5) if (tapa.libre(p, SOBRA)) { n = max(n, k * (1 - paso(1.6, 3.4, w))); break; }
      p.y = y;
      w += antes ? min(0.4, max(0.08, (0.1 * CADA_METRO) / max(0.1, antes.distanceTo(p)))) : 0.1;
      antes = p;
    }
    return n;
  }
  /** De aquí en adelante, con otro: la mirada se va de uno a otro despacio, más si está lejos. */
  function sigueA(/** @type {any} */ o, /** @type {number} */ t, g = quiere) {
    antesDe = s; s = o; venia.copy(c); luego = otro = busca = mejor = null; quiere = g; alzas = talla() < CHICO ? BAJAS : ALZAS; quiereA = alzas[0]; prueba = sinCara = sinHacer = 0; ruta = null; tRuta = -9; conEl = t; cambio = t - 2.5; salto = aqui().distanceTo(c); pasa = max(PASA, salto / 4);
  }
  return {
    /** El mejor lado para empezar, de toda la vuelta. Devuelve lo malo que es. */
    *elige() {
      let l = Infinity, gana = Infinity;
      if (conEl1(suyo()).length > 1) { ancho = 1; H = abre1(alto); }
      if (sabe(suyo())) while (suyo() && !camino.avanza([s], v.reloj)) yield;
      for (let i = 0; i < 20; i++) for (const a of alzas) {
        const q = suyo();
        if (!q) return Infinity;
        // De donde viene la cámara, que es el sur, se llega sin rodearlo.
        const g = (i * PI) / 10, [k1, mas] = MANERAS[sabe(q) ? camino.como(s, v.reloj + 1, g) : 0], n = (abre0 ? alIr(g, a, q, true) : mal(g, a + mas, q, k1)) + 0.35 * (1 - cos(g)), n1 = n + 5 * ((sabe(q) && camino.desde(s, v.reloj, g)?.mal) || 0);
        if (n1 < gana) { gana = n1; l = n; giro = quiere = g; alza = quiereA = a; junta = k1; trepa = mas; }
        yield;
      }
      giro = quiere = atan2(sin(giro), cos(giro));
      c.copy(aqui());
      return l;
    },
    get toma() { return toma(c, giro, alza + trepa, junta); },
    get quien() { return s; },
    /** Ya casi acababa y se le perdió la cara: se acaba ahí. */
    get listo() { return por > (abre0 ? 0.7 : 0.8) && sinCara > (abre0 ? 0 : 0.9); },
    /** Mientras pasa de uno a otro, de quién viene. */
    get de() { return antesDe; },
    /** Para las pruebas: por dónde va, a dónde quiere ir y lo malo que es seguir ahí. */
    get va() { return { giro, alza, junta, trepa, quiere, quiereA, suyoMal, grua, c: c.toArray(), alto, sinCara, sube: sube1, sinHacer, otro: otro?.mal, mejor: mejor?.mal, seLePierde, ruta }; },
    /** Sale ya: si mientras se esperaba el momento se movió, se empieza donde está. */
    arranca() { c.copy(aqui()); },
    /** Lo que tarda el vuelo hasta aquí: mientras, no se nota que cambie de lado. */
    llega(/** @type {number} */ tarda) { vuelo = tarda; },
    pose(t, dt, u) {
      m.mira();
      por = u;
      if (u > 0.05) dura = t / u;
      const b = m.globo();
      if (b && dt) { if (iba.lengthSq()) viento.lerp(iba.subVectors(b, iba).divideScalar(dt), 1 - Math.exp(-dt / 0.8)); iba.copy(b); }
      // A la mitad, si aquel no se movió, se pasa al que está cerca.
      if (luego && u > 0.46) {
        const q1 = suyo();
        if (q1 && q1.anda < 0.3) sigueA(luego, t);
        luego = null;
      }
      let q = suyo();
      const a = new T.Vector3(), n = max(1, Math.ceil(dt / 0.02)), h = dt / n;
      // (816) Si no se le ve la cara, o lleva rato sin hacer nada, se va con otro que esté cerca y sí. De los que hay, uno de un lado en cada cuadro.
      // Con el gato: ¿en un momento va a quedar detrás de alguien, o alguien va a llenar la pantalla?
      if (q && dt && abre0) {
        sinCara = (u > 0.66 ? [0.5, 1.2, 2, 3] : [0.5, 1.2, 2]).some((w) => {
          const [x, z] = luego1(q, w), C = new T.Vector3(x, q.y, z), van = m.gente().map((/** @type {any} */ x1) => { const [a1, b1] = luego1(x1, w); return { ...x1, x: a1, z: b1 }; }), { p, o } = toma(C, giro, alza);
          return tapan(p, C, van) > 0.3 || llenan(camara(p, o, lente), { ...q, x, z }, van) > 0.8;
        }) ? sinCara + dt : 0;
      }
      if (q && dt && !abre0 && !vuela && !lleva) {
        const { p } = toma(c, giro, alza + trepa + grua, junta);
        sinCara = espalda(p, q.x, q.z, q.g) < 0.4 && tapa.ve(p, { ...q, y: q.y + q.alto * 0.4 }) > 0.4 && tapan(p, aqui(), m.gente()) < 0.5 ? max(0, sinCara - 3 * dt) : sinCara + dt;
        sinHacer = q.mueve > 0.2 || q.anda > 0.3 ? 0 : sinHacer + dt;
        // A cada uno se le mira de varios lados: se va uno al que se le vea la cara, y de una vez a ese lado.
        const l = m.otros(s).filter((/** @type {any} */ x) => !sabe(q) || !x.en?.mira), i = turno++ % (max(1, l.length) * DE_LADO.length), w = l[(i / DE_LADO.length) | 0];
        if (!i) { otro = busca; busca = null; }
        if (w) {
          const de = s, g = giro + DE_LADO[i % DE_LADO.length];
          s = w.s;
          const n = mal(g, alza, w) - 0.6 * w.vivo + 0.3 * abs(g - giro);
          s = de;
          if (!busca || n < busca.mal) busca = { s: w.s, mal: n, g };
        }
        // Quien ya va de salida desaparece al llegar a la esquina: se le deja antes.
        const falta1 = m.seVa(s), sale = falta1 < 12, seFue = sinCara > SIN_CARA;
        if (otro && (sale || (u < 0.86 && t - conEl > (seFue ? POCO : CON_EL) && (seFue || sinHacer > SIN_HACER))) && l.some((/** @type {any} */ x) => x.s === otro?.s) && otro.mal < max(1.6, min(4, suyoMal - 1.5))) sigueA(otro.s, t, otro.g);
        // Entre los que juegan: a cuál se le va a ver mejor, contando lo que tarda la cámara en ponérsele de frente.
        else if (sabe(q)) {
          const los = m.otros(s).filter((/** @type {any} */ x) => x.en?.mira && x.s !== s);
          camino.avanza([s, ...los.map((/** @type {any} */ x) => x.s)], v.reloj, 8 * min(4, Math.ceil(dt / 0.017)));
          if (v.reloj - tRuta > 0.5) {
            const y = camino.desde(s, v.reloj, giro, giroV, sinCara, u > sale0 ? CALMA : 1);
            if (y) {
              ruta = y.ruta; tRuta = v.reloj; seLePierde = y.mal;
              const de = los.map((/** @type {any} */ x) => ({ s: x.s, ...camino.desde(x.s, v.reloj, giro, giroV) })).filter((/** @type {any} */ x) => x.mal < (sale || sinHacer > SIN_HACER ? max(0.3, y.mal) : y.mal - 0.15)).sort((/** @type {any} */ x, /** @type {any} */ z) => x.mal - z.mal)[0];
              if (de && (sale || (u < 0.86 && t - max(conEl, vuelo) > (sinCara > SIN_CARA || y.mal > 0.3 ? POCO : CON_EL)))) { sigueA(de.s, t); ruta = de.ruta; tRuta = v.reloj; seLePierde = de.mal; }
            }
          }
        } else ruta = null;
      }
      q = suyo();
      a.copy(aqui());
      const los = q ? conEl1(q) : [];
      if (los.length) { const [x1, z1] = enMedio(q, los); a.x = x1; a.z = z1; }
      // Se mira un poco adelante de por dónde va.
      if (q) a.addScaledVector(q.rumbo, abre0 ? 1.1 : 2);
      if (t - conEl < pasa) a.lerpVectors(venia, a, paso(0, pasa, t - conEl)); else antesDe = null;
      // Mientras ande por el medio de la pantalla, la cámara no se mueve: con un niño corriendo alrededor de la fuente iba y venía.
      const holgura = quieto ? 0 : los.length ? HOLGURA_JUNTOS : HOLGURA * (abre0 ? abre0 / 32 : 1) /* el gato va tan cerca que con menos ya se salía por abajo */, suelto = a.distanceTo(c), falta = suelto > holgura ? 1 - holgura / suelto : 0;
      a.sub(c).multiplyScalar(falta).add(c);
      tope1 += (TOPE * (abre0 ? 1 : t < vuelo ? 2 : sinCara > 0.4 ? 1.4 : 1) - tope1) * (1 - Math.exp(-dt * 2));
      const falta2 = q && dt && !abre0 && !vuela && !lleva ? porEncima(q) : 0;
      if (!q || !sabe(q)) manera = 0; else if (ruta) manera = camino.como(s, v.reloj + camino.antes, enRuta(ruta, v.reloj + camino.antes));
      const [junta1, trepa1] = MANERAS[manera];
      for (let i = 0; i < n; i++) {
        juntaV += (VUELTA * VUELTA * (junta1 - junta) - 2 * VUELTA * juntaV) * h;
        junta += juntaV * h;
        trepaV += (VUELTA * VUELTA * (trepa1 - trepa) - 2 * VUELTA * trepaV) * h;
        trepa += trepaV * h;
        gruaV += (SOLTURA * SOLTURA * (falta2 - grua) - 2 * SOLTURA * gruaV) * h;
        grua += gruaV * h;
        for (const k of /** @type {const} */ (['x', 'y', 'z'])) { cv[k] += (sigue * sigue * (a[k] - c[k]) - 2 * sigue * cv[k]) * h; c[k] += cv[k] * h; }
        giroV = tope(giroV + (sube * sube * (quiere - giro) - 2 * sube * giroV) * h, -tope1, tope1);
        alzaV += (sube * sube * (quiereA - alza) - 2 * sube * alzaV) * h;
        giro += giroV * h;
        alza += alzaV * h;
        altoV += (SIGUE * SIGUE * (talla() - alto) - 2 * SIGUE * altoV) * h;
        alto += altoV * h;
        for (const k of [0, 1]) { finV[k] += (1.4 * 1.4 * (fin[k] - finA[k]) - 2 * 1.4 * finV[k]) * h; finA[k] += finV[k] * h; }
      }
      ancho += ((los.length > 1 ? 1 : 0) - ancho) * (1 - Math.exp(-dt * 0.7));
      H = abre1(alto);
      // Un lado en cada cuadro: al acabar la vuelta, se queda con el mejor si de verdad gana.
      if (q && dt) {
        const va1 = sabe(q) && ruta, lados = va1 ? [0] : LADOS, N = lados.length * alzas.length;
        for (let k = va1 ? 1 : min(4, Math.ceil(dt / 0.017)); k > 0; k--) {
          const i = prueba++ % N, d = lados[i % lados.length], z = alzas[(i / lados.length) | 0];
          if (!i) { if (mejor && suyoMal > 1.1 && mejor.mal < suyoMal - 0.8 && t - cambio > (abre0 || t < vuelo - 1 ? 0.8 : 3.5) && (abre0 || alPasar(mejor, q) < max(mejor.mal, suyoMal) + (sinCara > 1 ? 2 : 0.7))) { quiere = mejor.g; quiereA = mejor.a; cambio = t; }
            mejor = null; suyoMal = mal(quiere, quiereA + trepa1, q, junta1); }
          const w = mal(quiere + d, z + trepa1, q, junta1) + abs(d) * (abre0 ? 0.4 : 0.5);
          if (!mejor || w < mejor.mal) mejor = { g: quiere + d, a: z, mal: w };
          if (z === quiereA && abs(d) === LADOS[1]) aLado[d > 0 ? 1 : 0] = w;
        }
        // Da la vuelta hacia donde se le sigue viendo; si de ningún lado, se queda.
        if (va1) { quiere = enRuta(va1, v.reloj + camino.antes); aLado[0] = aLado[1] = 99; } // lo que la cámara se atrasa al girar
        const bien = (/** @type {number} */ r) => aLado[r > 0 ? 1 : 0] < suyoMal + 0.55;
        if (!bien(rumbo) && bien(-rumbo)) rumbo = -rumbo;
        va += ((bien(rumbo) ? rumbo * RONDA * (1 - 0.7 * tope(q.anda / 0.8)) : 0) - va) * (1 - Math.exp(-dt * 0.8));
        quiere += va * dt;
        // Cómo alejarse, uno en cada cuadro: el que menos estorbos meta por la orilla, y de esos el que más se abra.
        // A quien juega se le sigue dando la vuelta mientras tanto: se mira de dónde se le va a ver.
        if (!abre0 && u > sale0 - 0.26 && u < (va1 ? 0.96 : sale0 - 0.03)) {
          const f = FINES[pruebaF++ % FINES.length], n1 = mal(va1 ? enRuta(va1, v.reloj + camino.antes + 1.5) : quiere, quiereA + trepa1 + f[1], q, f[0] * junta1) + (1.7 - f[0]) * 1.2 + abs(f[1] - 0.12) * 2;
          if (f === fin || n1 < finMal - (u > sale0 ? 0.6 : 0)) { fin = f; finMal = n1; }
        }
      }
      // Y mientras baja hacia la tabla, la cámara se queda de este lado de ella, que es por donde pasa él, y hasta donde se pueda se le ve la cara.
      if (lleva && q && dt) { const { p } = toma(c, giro, alza), [x1] = luego1(q, 1); if (t < lleva.llega - 9) quiere = min(max(quiere, min(max(...[1.5, 3.5, 5.5].map((w) => vuelto(q, w))) - 1.2, 0.7)), Math.asin(tope((lleva.borde - 2.6 - x1) / hypot(p.x - c.x, p.z - c.z), -0.6, 1))); }
      // Lo que lleva, a donde lo lleva: se abre de frente, para que quepan los dos.
      const L = lleva ? paso(lleva.llega - 9, lleva.llega - 2, t) : 0;
      if (L > 0) { quiere = 0.1; quiereA = 0.08; }
      // Al final se aleja y sube: se ve dónde estaba y con quién. Con el gato no: de la plaza llena se sale por arriba, al volver.
      const alejado = (/** @type {number} */ u1) => (lleva || abre0 ? 0 : paso(sale0, 1, u1)), k = alejado(u), cerca = quieto ? (dos ? paso(0.1, 0.24, u) * (1 - paso(0.4, 0.54, u)) + paso(0.6, 0.7, u) : paso(0.18, 0.42, u)) : 0;
      const abierto = (/** @type {number} */ k1) => mezcla(1 - (1 - GESTO) * cerca, finA[0], k1) * (1 + 0.32 * L) * (quieto || abre0 ? 1 : 1 + 0.06 * sin(t * 0.26)); // y respira: aunque no haya por dónde dar la vuelta, nunca se queda quieta
      const { p, o } = toma(L ? c.clone().setX(mezcla(c.x, lleva.x, 0.75 * L)) : c, giro, alza + trepa + max(grua, finA[1] * k), abierto(k) * junta);
      o.y += 0.2 * H * L; // y la mirada sube: abajo solo había pasto
      p.y = Y(p);
      if (antesDe) p.y += min(TECHO, ENCIMA * max(0, salto - LEJOS)) * sin(PI * tope((t - conEl) / pasa)) ** 2;
      // Lo bajo que se le viene encima se pasa por arriba, y se empieza a subir antes de llegar.
      // (940) Con el gato también, con el aire justo: la cámara va baja, y en el reino pasaba a 70 cm de la ventana de piedra que prueban en la plaza.
      {
        const falta = max(tapa.encimaDe(p.x, p.y, p.z, abre0 ? 1.3 : 1.9), dt && !abre0 && !lleva && !vuela ? porArriba((w) => { const k1 = alejado(tope(u + w / dura)); return [abierto(k1), max(grua, finA[1] * k1)]; }) : 0);
        for (let i = 0; i < n && dt; i++) { subeV += (3.4 * 3.4 * (falta - sube1) - 2 * 3.4 * subeV) * h; sube1 += subeV * h; }
        p.y += sube1;
      }
      // (819) Y mientras pasa por encima de algo, lo que se le acerca se dibuja hasta a un metro: a cuatro, a la estrella del árbol se le veía por dentro.
      return { p, o, fov: lente, aire: 0.16, cerca: mezcla(4, 1, paso(0.05, 1.2, sube1)) };
    },
  };
}
