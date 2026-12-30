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
/** Los segundos que se miran por adelantado cuando se va con el gato. */
const IDA = [0.6, 1.7, 2.9, 4.2], SUBE = 1.25;

/**
 * @param {any} v lo que presta el valle @param {any} m `{ tapa, nota, camara, pantalla, gente, mira, suyos, globo }`, de actos.js @param {any} s el oso
 * @param {{ luego?: any, quieto?: boolean, vuela?: boolean, lleva?: any, abarca?: number, lente?: number, sur?: number, evita?: (() => T.Vector3 | null) | null }} [como] a quién se pasa a la mitad, si no se va a mover, si va en el globo, y a dónde lleva algo: `{ llega, x }`, en qué segundo y hacia dónde se abre la toma para que quepa. (815) `abarca`, los metros que caben a lo alto; `lente`, y `sur`, cuánto se prefiere mirarlo desde el sur, con las casas detrás; `evita`, un punto que no debe salir
 * @returns {{ elige: () => Generator<void, number>, arranca: () => void, pose: (t: number, dt: number, u: number) => any, toma: any, quien: any }}
 */
export function acompana(v, m, s, { luego = null, quieto = false, vuela = false, lleva = null, abarca: abre0 = 0, lente = FOV, sur = 0, evita = null } = {}) {
  const { tapa, nota, camara, pantalla } = m, as = max(1.2, v.as), suyo = () => m.gente().find((/** @type {any} */ q) => q.s === s), aqui = () => new T.Vector3().setFromMatrixPosition(s.obj.matrixWorld), talla = () => suyo()?.alto ?? 3, abarca = (/** @type {number} */ a) => (abre0 || vuela ? abre0 || GLOBO : max(a < CHICO ? MENOS_CHICO : MENOS, ABARCA * a));
  /** Lo que mide y lo que abarca la toma: al pasar a otro, cambian suave. */
  let alto = talla(), H = abarca(alto);
  let alzas = abre0 ? GATO : alto < CHICO ? BAJAS : ALZAS;
  /** Dónde se le ve, siguiéndolo con soltura; de qué lado, y a cuánto va cada cosa. */
  const c = aqui(), cv = new T.Vector3();
  let giro = 0, giroV = 0, alza = alzas[0], alzaV = 0, quiere = 0, quiereA = alza, prueba = 0;
  /** Por dónde iba el globo, y a cuánto va. */
  const iba = new T.Vector3(), viento = new T.Vector3();
  /** @type {{ g: number, a: number, mal: number } | null} */
  let mejor = null;
  const sube = abre0 ? SUBE : VUELTA; // con el gato, más de prisa: anda entre la gente
  const dos = Boolean(luego);
  let suyoMal = 0, rumbo = 1, va = 0, cambio = -99;
  /** Cómo se aleja al final: cuánto se abre y cuánto sube. Se escoge a la mitad, por dónde no estorbe nada. */
  let fin = [1.6, 0.12], finMal = Infinity, pruebaF = 0;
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
  /** (815) Quien va a pasar entre la cámara y él, o tan cerca de ella que llene la pantalla. */
  function tapan(/** @type {T.Vector3} */ p, /** @type {T.Vector3} */ C, /** @type {any[]} */ g1) {
    const x = C.x - p.x, z = C.z - p.z, l = hypot(x, z) || 1;
    let n = 0;
    for (const w of g1) {
      if (w.s === s) continue;
      const a = w.x - p.x, b = w.z - p.z, k = (a * x + b * z) / l, medio = abs(a * z - b * x) / l, lado = medio - 0.42 * w.alto;
      // Por encima de su cabeza (y de lo que lleve puesto) sí se ve.
      if (p.y + ((C.y + 0.4 - p.y) * k) / l > w.y + w.alto * 1.22) continue;
      if (k > 0.2 && k < l - 0.9 && lado < 0.5) n += (tope((0.5 - lado) / 0.6) + (abre0 ? 1.5 * tope(1 - medio / (0.48 * w.alto)) : 0)) * (1 + 1.2 * (1 - k / l));
    }
    return n;
  }
  /** (815) Con la cámara tan baja y la gente pasando, no basta con que el sitio de llegada sea bueno: lo malo que es ir hasta ahí desde donde está, segundo a segundo, con todos andando. `ya`: sin camino, para empezar. */
  /** Lo que se vería: cuánto del cuadro llena alguien de más cerca que él, y si lo tapa. Es lo mismo que mide la prueba (tests/tomas_tele.mjs). */
  function estorba(/** @type {any} */ F, /** @type {any} */ q, /** @type {any[]} */ g1) {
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
  function alIr(/** @type {number} */ g, /** @type {number} */ a, /** @type {any} */ q, ya = false) {
    let n = 0;
    for (const w of IDA) {
      const llega = ya ? 1 : 1 - (1 + SUBE * w) * Math.exp(-SUBE * w), [x, z] = luego1(q, w), C = new T.Vector3(x, q.y, z), { p, o } = toma(C, mezcla(giro, g, llega), mezcla(alza, a, llega)), F = camara(p, o, lente);
      const van = m.gente().map((/** @type {any} */ x1) => { const [a1, b1] = luego1(x1, w); return { ...x1, x: a1, z: b1 }; });
      n += encima(p, van, 3.4) * 1.4 + tapan(p, C, van) * 1.6 + estorba(F, { ...q, x, z }, van) * (w < 2 ? 1.3 : 1);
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
    for (const w of [0, ANTES, 2 * ANTES]) {
      const [x, z] = luego1(q, w), C = new T.Vector3(x, q.y, z), { p, o } = toma(C, g, a, abre), F = camara(p, o, lente), van = m.gente().map((/** @type {any} */ x1) => { const [a1, b1] = luego1(x1, w); return { ...x1, x: a1, z: b1 }; });
      n += encima(p, van, 1.6) * 5 + tapan(p, C, van) * 0.8;
      if (w > ANTES) break; // de más lejos, solo la gente
      // De alguien bajito, lo que le queda por encima también estorba: a ras de suelo no se sabe qué hay.
      n += (tapa.libre(p, 1.6) ? 0 : 6) + (1 - tapa.ve(p, { ...q, x, z })) * 5 + (tapa.bajoTecho(p) ? 3 : 0) + tapa.cerca(F, as, min(13, p.distanceTo(C) - 1.2)) * 6; // lo de atrás no estorba
      if (!w) {
        n += nota(F, as, [q]);
        // A quien está quieto se le va a ver el gesto: de frente.
        if (quieto) n += 0.8 * (1 - cos(q.g - atan2(p.x - q.x, p.z - q.z)));
        // Los suyos, detrás: quien queda entre la cámara y él se lleva la toma.
        const yo = pantalla(F, as, q)[4];
        for (const o1 of m.gente()) if (o1.s !== s && m.suyos(o1.s, s)) { const [l, , r, , f] = pantalla(F, as, o1); if (f > 1 && f < yo - 0.8 && r > -1 && l < 1) n += 0.55; }
      }
    }
    return n + sur * (1 - cos(g)) + abs(a - alzas[0]) * (abre0 ? 2 : 1.5) + estorba(g, a, q, abre);
  }
  /** Lo peor de por donde pasaría al darle la vuelta: que no le roce la espalda a nadie. */
  const alPasar = (/** @type {any} */ a, /** @type {any} */ q) => (abs(a.g - quiere) < 0.4 ? 0 : max(...[0.35, 0.68].map((u) => mal(mezcla(quiere, a.g, u), mezcla(quiereA, a.a, u), q))));
  const Y = (/** @type {T.Vector3} */ p) => max(p.y, altura(p.x, p.z) + 1.1);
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
    /** Para las pruebas: por dónde va, a dónde quiere ir y lo malo que es seguir ahí. */
    get va() { return { giro, alza, quiere, quiereA, suyoMal }; },
    /** Sale ya: si mientras se esperaba el momento se movió, se empieza donde está. */
    arranca() { c.copy(aqui()); },
    pose(t, dt, u) {
      m.mira();
      const b = m.globo();
      if (b && dt) { if (iba.lengthSq()) viento.lerp(iba.subVectors(b, iba).divideScalar(dt), 1 - Math.exp(-dt / 0.8)); iba.copy(b); }
      // A la mitad, si aquel no se movió, se pasa al que está cerca.
      if (luego && u > 0.46) {
        const q1 = suyo();
        if (q1 && q1.anda < 0.3) { s = luego; alzas = talla() < CHICO ? BAJAS : ALZAS; quiereA = alzas[0]; mejor = null; prueba = 0; cambio = t - 2.5; }
        luego = null;
      }
      const q = suyo(), a = aqui(), n = max(1, Math.ceil(dt / 0.02)), h = dt / n;
      // Se mira un poco adelante de por dónde va.
      if (q) a.addScaledVector(q.rumbo, 1.1);
      // Mientras ande por el medio de la pantalla, la cámara no se mueve: con un niño corriendo alrededor de la fuente iba y venía.
      const holgura = quieto ? 0 : HOLGURA * (abre0 ? abre0 / 13 : 1), suelto = a.distanceTo(c), falta = suelto > holgura ? 1 - holgura / suelto : 0;
      a.sub(c).multiplyScalar(falta).add(c);
      for (let i = 0; i < n; i++) {
        for (const k of /** @type {const} */ (['x', 'y', 'z'])) { cv[k] += (SIGUE * SIGUE * (a[k] - c[k]) - 2 * SIGUE * cv[k]) * h; c[k] += cv[k] * h; }
        giroV = tope(giroV + (sube * sube * (quiere - giro) - 2 * sube * giroV) * h, -TOPE, TOPE);
        alzaV += (sube * sube * (quiereA - alza) - 2 * sube * alzaV) * h;
        giro += giroV * h;
        alza += alzaV * h;
      }
      const ya = 1 - Math.exp(-dt * 0.9);
      alto += (talla() - alto) * ya;
      H += (abarca(alto) - H) * ya;
      // Un lado en cada cuadro: al acabar la vuelta, se queda con el mejor si de verdad gana.
      if (q && dt) {
        const N = LADOS.length * alzas.length;
        for (let k = min(4, Math.ceil(dt / 0.017)); k > 0; k--) {
          const i = prueba++ % N, d = LADOS[i % LADOS.length], z = alzas[(i / LADOS.length) | 0];
          if (!i) { if (mejor && suyoMal > 1.1 && mejor.mal < suyoMal - 0.8 && t - cambio > (abre0 ? 0.8 : 3.5) && (abre0 || alPasar(mejor, q) < max(mejor.mal, suyoMal) + 0.7)) { quiere = mejor.g; quiereA = mejor.a; cambio = t; }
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
        if (!abre0 && u > 0.5 && u < 0.74) {
          const f = FINES[pruebaF++ % FINES.length], n1 = mal(quiere, quiereA + f[1], q, f[0]) + (1.7 - f[0]) * 1.2 + abs(f[1] - 0.12) * 2;
          if (f === fin || n1 < finMal) { fin = f; finMal = n1; }
        }
      }
      // Lo que lleva, a donde lo lleva: se abre de frente, para que quepan los dos.
      const L = lleva ? paso(lleva.llega - 7, lleva.llega - 1, t) : 0;
      if (L > 0) { quiere = 0.1; quiereA = 0.08; }
      // Al final se aleja y sube: se ve dónde estaba y con quién. Con el gato no: de la plaza llena se sale por arriba, al volver.
      const k = lleva || abre0 ? 0 : paso(quieto && !dos ? 0.66 : 0.78, 1, u), cerca = quieto ? (dos ? paso(0.1, 0.24, u) * (1 - paso(0.4, 0.54, u)) + paso(0.6, 0.7, u) : paso(0.18, 0.42, u)) : 0, { p, o } = toma(L ? c.clone().setX(mezcla(c.x, lleva.x, 0.5 * L)) : c, giro, alza + fin[1] * k, mezcla(1 - (1 - GESTO) * cerca, fin[0], k) * (1 + 0.32 * L));
      o.y += 0.2 * H * L; // y la mirada sube: abajo solo había pasto
      p.y = Y(p);
      return { p, o, fov: lente, aire: 0.16 };
    },
  };
}
