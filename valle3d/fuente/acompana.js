// (811) «Un rato con…»: la cámara va con alguien, a su paso y a su altura, en lo que de verdad anda haciendo. Lo sigue un poco atrasada, como quien camina al lado; si algo se le va a poner delante, le da la vuelta
// antes de que pase. Quien está quieto no aguanta tanto: se le ve un gesto de cerca y se pasa a otro que esté por ahí, como quien mira a su alrededor. Al final se aleja y se ve con quién estaba. No sabe quién es ni qué hace: sirve para quien se añada mañana. Lo pide actos.js y lo llama la app por la parrilla (tele-3d.js: rato).
import * as T from 'three';
import { encima } from './aparta.js';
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
/** Si está quieto, la cámara le va dando la vuelta: en radianes por segundo. Si anda, ya se mueve bastante. */
const RONDA = 0.022;
/** (816) La cara: cuántos segundos se aguanta sin verla antes de irse con otro que esté cerca, cuántos sin que haga nada, cuántos se queda por lo menos con cada quien (menos, si se le pierde la cara), y en cuántos pasa de uno a otro. */
const SIN_CARA = 1.2, SIN_HACER = 9, CON_EL = 7, POCO = 4, PASA = 3.2;
/** El suelo de alrededor de la cámara: al borde de un barranco, el de al lado queda más alto. */
const ORILLA = [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]];
/** De qué lados se mira a los que están cerca, por si hay que irse con otro. */
const DE_LADO = [0, 0.5, -0.5, 1, -1, 1.6, -1.6];
/** Los que se miran por adelantado de quien juega: lo que hará está escrito. */
const VENIDERO = [1, 2.5, 4, 5.5, 7, 8.5];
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
  let fin = [1.6, 0.12], finMal = Infinity, pruebaF = 0;
  /** Desde cuándo va con él, y cuánto lleva sin vérsele la cara y sin hacer nada. */
  let conEl = -9, sinCara = 0, sinHacer = 0, turno = 0;
  /** De quién viene, para irse de uno a otro sin tirón. */
  const venia = new T.Vector3();
  let pasa = PASA, vuelo = 0, por = 0, sube1 = 0, subeV = 0, tope1 = TOPE;
  /** @type {any} */
  let antesDe = null;
  /** El mejor de los que están cerca, por si hay que irse con otro. @type {{ s: any, mal: number, g: number } | null} */
  let otro = null, busca = /** @type {typeof otro} */ (null);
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
  /** (815) Quien va a pasar entre la cámara y él, o tan cerca de ella que llene la pantalla. */
  function tapan(/** @type {T.Vector3} */ p, /** @type {T.Vector3} */ C, /** @type {any[]} */ g1) {
    const x = C.x - p.x, z = C.z - p.z, l = hypot(x, z) || 1;
    let n = 0;
    for (const w of g1) {
      if (w.s === s) continue;
      const a = w.x - p.x, b = w.z - p.z, k = (a * x + b * z) / l, medio = abs(a * z - b * x) / l, lado = medio - 0.42 * w.alto;
      // Por encima de su cabeza (y de lo que lleve puesto) sí se ve.
      if (p.y + ((C.y + 0.4 - p.y) * k) / l > w.y + w.alto * 1.22) continue;
      // Si solo le tapa los pies, es menos: por eso, detrás de alguien parado, la cámara sube.
      const pies = !abre0 && p.y + ((C.y + 0.8 * alto - p.y) * k) / l > w.y + w.alto * 1.14 ? 0.35 : 1;
      if (k > 0.2 && k < l - 0.9 && lado < 0.5) n += pies * (tope((0.5 - lado) / 0.6) + (abre0 ? 1.5 * tope(1 - medio / (0.48 * w.alto)) : 0)) * (1 + 1.2 * (1 - k / l));
    }
    return n;
  }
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
    let n = 0;
    for (const w of lleva ? [0, ANTES / 2, ANTES, 2 * ANTES, 3 * ANTES] : [0, ANTES / 2, ANTES, 2 * ANTES]) { // al cartero se le ve venir de más lejos: anda derecho, y no se puede escoger mucho de qué lado
      const [x, z] = luego1(q, w), C = new T.Vector3(x, q.y, z), { p, o } = toma(C, g, a, abre), F = camara(p, o, lente), van = m.gente().map((/** @type {any} */ x1) => { const [a1, b1] = luego1(x1, w); return { ...x1, x: a1, z: b1 }; });
      if (w === ANTES / 2) { n += tapan(p, C, van); continue; } // quien cruza corriendo
      n += encima(p, van, 1.6) * 5 + tapan(p, C, van) * (1.4 + min(1, sinCara * 0.4)) + espalda(p, x, z, vuelto(q, w)) * (1 + min(1, sinCara * 0.4));
      if (lleva && !w && p.z < lleva.z + 3 && p.x > lleva.borde - 3) n += 6; // por detrás de la tabla no: habría que cruzarla para verla de frente (816)
      if (w > ANTES) break; // de más lejos, solo la gente
      // De alguien bajito, lo que le queda por encima también estorba: a ras de suelo no se sabe qué hay.
      n += (tapa.libre(p, 1.6) ? 0 : 6) + (1 - min(tapa.ve(p, { ...q, x, z }), tapa.ve(p, { ...q, x, y: q.y + q.alto * 0.4, z }))) * 5 + (tapa.bajoTecho(p) ? 3 : 0) + tapa.cerca(F, as, min(13, p.distanceTo(C) - 1.2)) * 6 + m.deFaroles(F, as, p.distanceTo(C)) * 1.2; // la cara también; lo de atrás no estorba
      if (!w) {
        n += nota(F, as, [q]);
        // De qué lado se le ha visto la cara más rato, a él y, algo menos, a los que juegan con él.
        const mira1 = (/** @type {any} */ o1) => (o1.en?.mira ? VENIDERO.map((k) => o1.en.mira(k)) : o1.miras), deEspaldas = (/** @type {any} */ o1) => { const l = mira1(o1); return l.reduce((/** @type {number} */ k, /** @type {number} */ v1) => k + espalda(p, x, z, v1), 0) / (l.length || 1); }, con1 = m.otros(s);
        n += (q.en?.mira ? 3.2 : 1.6) * deEspaldas(q) + (con1.length ? con1.reduce((/** @type {number} */ k, /** @type {any} */ o1) => k + deEspaldas(o1), 0) / con1.length : 0);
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
  /** De aquí en adelante, con otro: la mirada se va de uno a otro despacio, más si está lejos. */
  function sigueA(/** @type {any} */ o, /** @type {number} */ t, g = quiere) {
    antesDe = s; s = o; venia.copy(c); luego = otro = busca = mejor = null; quiere = g; alzas = talla() < CHICO ? BAJAS : ALZAS; quiereA = alzas[0]; prueba = sinCara = sinHacer = 0; conEl = t; cambio = t - 2.5; pasa = max(PASA, aqui().distanceTo(c) / 4);
  }
  return {
    /** El mejor lado para empezar, de toda la vuelta. Devuelve lo malo que es. */
    *elige() {
      let l = Infinity;
      for (let i = 0; i < 20; i++) for (const a of alzas) {
        const q = suyo();
        if (!q) return Infinity;
        // De donde viene la cámara, que es el sur, se llega sin rodearlo.
        const g = (i * PI) / 10, n = (abre0 ? alIr(g, a, q, true) : mal(g, a, q)) + 0.35 * (1 - cos(g));
        if (n < l) { l = n; giro = quiere = g; alza = quiereA = a; }
        yield;
      }
      giro = quiere = atan2(sin(giro), cos(giro));
      c.copy(aqui());
      return l;
    },
    get toma() { return toma(c, giro, alza); },
    get quien() { return s; },
    /** Ya casi acababa y se le perdió la cara: se acaba ahí. */
    get listo() { return por > (abre0 ? 0.7 : 0.8) && sinCara > (abre0 ? 0 : 0.9); },
    /** Mientras pasa de uno a otro, de quién viene. */
    get de() { return antesDe; },
    /** Para las pruebas: por dónde va, a dónde quiere ir y lo malo que es seguir ahí. */
    get va() { return { giro, alza, quiere, quiereA, suyoMal, c: c.toArray(), alto, sinCara, sinHacer, otro: otro?.mal, mejor: mejor?.mal }; },
    /** Sale ya: si mientras se esperaba el momento se movió, se empieza donde está. */
    arranca() { c.copy(aqui()); },
    /** Lo que tarda el vuelo hasta aquí: mientras, no se nota que cambie de lado. */
    llega(/** @type {number} */ tarda) { vuelo = tarda; },
    pose(t, dt, u) {
      m.mira();
      por = u;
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
        sinCara = [0.5, 1.2, 2].some((w) => {
          const [x, z] = luego1(q, w), C = new T.Vector3(x, q.y, z), van = m.gente().map((/** @type {any} */ x1) => { const [a1, b1] = luego1(x1, w); return { ...x1, x: a1, z: b1 }; }), { p, o } = toma(C, giro, alza);
          return tapan(p, C, van) > 0.3 || llenan(camara(p, o, lente), { ...q, x, z }, van) > 0.8;
        }) ? sinCara + dt : 0;
      }
      if (q && dt && !abre0 && !vuela && !lleva) {
        const { p } = toma(c, giro, alza);
        sinCara = espalda(p, q.x, q.z, q.g) < 0.4 && tapa.ve(p, { ...q, y: q.y + q.alto * 0.4 }) > 0.4 && tapan(p, aqui(), m.gente()) < 0.5 ? max(0, sinCara - 3 * dt) : sinCara + dt;
        sinHacer = q.mueve > 0.2 || q.anda > 0.3 ? 0 : sinHacer + dt;
        // A cada uno se le mira de varios lados: se va uno al que se le vea la cara, y de una vez a ese lado.
        const l = m.otros(s), i = turno++ % (max(1, l.length) * DE_LADO.length), w = l[(i / DE_LADO.length) | 0];
        if (!i) { otro = busca; busca = null; }
        if (w) {
          const de = s, g = giro + DE_LADO[i % DE_LADO.length];
          s = w.s;
          // Y cuánto se le va a ver, desde ese lado, en lo que llega y un poco después.
          const n = mal(g, alza, w) - 0.6 * w.vivo + 0.3 * abs(g - giro), { p: p1 } = toma(aqui(), g, alza), sin1 = w.en?.mira ? VENIDERO.slice(1, 5).reduce((k, x) => k + espalda(p1, ...w.en(x), w.en.mira(x)), 0) / 4 : 0;
          s = de;
          if (!busca || n < busca.mal) busca = { s: w.s, mal: n, g, sin: sin1 };
        }
        // Lo que viene: si de ningún lado se le va a ver, no se espera a perderlo.
        const pierde = q.en?.mira && [0.8, 2, 3.2].every((k) => espalda(p, ...q.en(k), q.en.mira(k)) > 0.7) && quiere - giro < 0.3;
        // Quien ya va de salida desaparece al llegar a la esquina: se le deja antes.
        const falta1 = m.seVa(s), sale = falta1 < 12, seFue = sinCara > SIN_CARA || pierde;
        if (otro && (otro.sin < 0.5 || falta1 < 4) && (sale || (u < 0.86 && t - conEl > (seFue ? POCO : CON_EL) && (seFue || sinHacer > SIN_HACER))) && l.some((/** @type {any} */ x) => x.s === otro?.s) && otro.mal < max(1.6, min(4, suyoMal - 1.5))) sigueA(otro.s, t, otro.g);
      }
      q = suyo();
      a.copy(aqui());
      // Se mira un poco adelante de por dónde va.
      if (q) a.addScaledVector(q.rumbo, abre0 ? 1.1 : 2);
      if (t - conEl < pasa) a.lerpVectors(venia, a, paso(0, pasa, t - conEl)); else antesDe = null;
      // Mientras ande por el medio de la pantalla, la cámara no se mueve: con un niño corriendo alrededor de la fuente iba y venía.
      const holgura = quieto ? 0 : HOLGURA * (abre0 ? abre0 / 32 : 1) /* el gato va tan cerca que con menos ya se salía por abajo */, suelto = a.distanceTo(c), falta = suelto > holgura ? 1 - holgura / suelto : 0;
      a.sub(c).multiplyScalar(falta).add(c);
      tope1 += (TOPE * (abre0 ? 1 : t < vuelo ? 2 : sinCara > 0.4 ? 1.4 : 1) - tope1) * (1 - Math.exp(-dt * 2));
      for (let i = 0; i < n; i++) {
        for (const k of /** @type {const} */ (['x', 'y', 'z'])) { cv[k] += (sigue * sigue * (a[k] - c[k]) - 2 * sigue * cv[k]) * h; c[k] += cv[k] * h; }
        giroV = tope(giroV + (sube * sube * (quiere - giro) - 2 * sube * giroV) * h, -tope1, tope1);
        alzaV += (sube * sube * (quiereA - alza) - 2 * sube * alzaV) * h;
        giro += giroV * h;
        alza += alzaV * h;
        altoV += (SIGUE * SIGUE * (talla() - alto) - 2 * SIGUE * altoV) * h;
        alto += altoV * h;
      }
      H = abarca(alto);
      // Un lado en cada cuadro: al acabar la vuelta, se queda con el mejor si de verdad gana.
      if (q && dt) {
        const N = LADOS.length * alzas.length;
        for (let k = min(4, Math.ceil(dt / 0.017)); k > 0; k--) {
          const i = prueba++ % N, d = LADOS[i % LADOS.length], z = alzas[(i / LADOS.length) | 0];
          if (!i) { if (mejor && suyoMal > 1.1 && mejor.mal < suyoMal - 0.8 && t - cambio > (abre0 || t < vuelo - 1 ? 0.8 : 3.5) && (abre0 || alPasar(mejor, q) < max(mejor.mal, suyoMal) + (sinCara > 1 ? 2 : 0.7))) { quiere = mejor.g; quiereA = mejor.a; cambio = t; }
            mejor = null; suyoMal = mal(quiere, quiereA, q); }
          const w = mal(quiere + d, z, q) + abs(d) * (abre0 ? 0.4 : 0.5);
          if (!mejor || w < mejor.mal) mejor = { g: quiere + d, a: z, mal: w };
          if (z === quiereA && abs(d) === LADOS[1]) aLado[d > 0 ? 1 : 0] = w;
        }
        // Da la vuelta hacia donde se le sigue viendo; si de ningún lado, se queda.
        const bien = (/** @type {number} */ r) => aLado[r > 0 ? 1 : 0] < suyoMal + 0.55;
        if (!bien(rumbo) && bien(-rumbo)) rumbo = -rumbo;
        va += ((bien(rumbo) ? rumbo * RONDA * (1 - 0.7 * tope(q.anda / 0.8)) : 0) - va) * (1 - Math.exp(-dt * 0.8));
        quiere += va * dt;
        // Cómo alejarse, uno en cada cuadro: el que menos estorbos meta por la orilla, y de esos el que más se abra.
        if (!abre0 && u > sale0 - 0.26 && u < sale0 - 0.03) {
          const f = FINES[pruebaF++ % FINES.length], n1 = mal(quiere, quiereA + f[1], q, f[0]) + (1.7 - f[0]) * 1.2 + abs(f[1] - 0.12) * 2;
          if (f === fin || n1 < finMal) { fin = f; finMal = n1; }
        }
      }
      // Y mientras baja hacia la tabla, la cámara se queda de este lado de ella, que es por donde pasa él, y hasta donde se pueda se le ve la cara.
      if (lleva && q && dt) { const { p } = toma(c, giro, alza), [x1] = luego1(q, 1); if (t < lleva.llega - 9) quiere = min(max(quiere, min(max(...[1.5, 3.5, 5.5].map((w) => vuelto(q, w))) - 1.2, 0.7)), Math.asin(tope((lleva.borde - 2.6 - x1) / hypot(p.x - c.x, p.z - c.z), -0.6, 1))); }
      // Lo que lleva, a donde lo lleva: se abre de frente, para que quepan los dos.
      const L = lleva ? paso(lleva.llega - 9, lleva.llega - 2, t) : 0;
      if (L > 0) { quiere = 0.1; quiereA = 0.08; }
      // Al final se aleja y sube: se ve dónde estaba y con quién. Con el gato no: de la plaza llena se sale por arriba, al volver.
      const k = lleva || abre0 ? 0 : paso(sale0, 1, u), cerca = quieto ? (dos ? paso(0.1, 0.24, u) * (1 - paso(0.4, 0.54, u)) + paso(0.6, 0.7, u) : paso(0.18, 0.42, u)) : 0, { p, o } = toma(L ? c.clone().setX(mezcla(c.x, lleva.x, 0.75 * L)) : c, giro, alza + fin[1] * k, mezcla(1 - (1 - GESTO) * cerca, fin[0], k) * (1 + 0.32 * L) * (quieto || abre0 ? 1 : 1 + 0.06 * sin(t * 0.26))); // y respira: aunque no haya por dónde dar la vuelta, nunca se queda quieta
      o.y += 0.2 * H * L; // y la mirada sube: abajo solo había pasto
      p.y = Y(p);
      // Lo bajo que se le viene encima se pasa por arriba, y se empieza a subir antes de llegar.
      if (!abre0) {
        const falta = tapa.encimaDe(p.x, p.y, p.z);
        for (let i = 0; i < n && dt; i++) { subeV += (3.4 * 3.4 * (falta - sube1) - 2 * 3.4 * subeV) * h; sube1 += subeV * h; }
        p.y += sube1;
      }
      return { p, o, fov: lente, aire: 0.16 };
    },
  };
}
