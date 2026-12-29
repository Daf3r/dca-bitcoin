// (811) «Un rato con…»: la cámara va con alguien, a su paso y a su altura, en lo que de verdad anda haciendo. Lo sigue un poco atrasada, como quien camina al lado; si algo se le va a poner delante, le da la vuelta
// antes de que pase. Quien está quieto no aguanta tanto: se le ve un gesto de cerca y se pasa a otro que esté por ahí, como quien mira a su alrededor. Al final se aleja y se ve con quién estaba. No sabe quién es ni qué hace: sirve para quien se añada mañana. Lo pide actos.js y lo llama la app por la parrilla (tele-3d.js: rato).
import * as T from 'three';
import { altura } from './terreno.js';
import { mezcla, paso, tope } from './util.js';

const { abs, atan2, cos, max, min, PI, sin, tan } = Math;
/** Lo que abarca a lo alto, en osos de esos; lo menos que abarca, en metros, para que a un chiquito se le vea también dónde está; y el lente. */
const ABARCA = 4.5, MENOS = 9.5, FOV = 32;
/** De qué lados y de qué alturas se prueba, contando desde donde está. */
const LADOS = [0, 0.24, -0.24, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15, 1.6, -1.6], ALZAS = [0.12, 0.2, 0.32];
/** A los chiquitos se les mira desde su altura y más cerca: hasta qué talla lo son, lo menos que abarca y de qué alturas se prueba. */
const CHICO = 2.6, MENOS_CHICO = 7, BAJAS = [0.05, 0.1, 0.18];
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

/**
 * @param {any} v lo que presta el valle @param {any} m `{ tapa, nota, camara, pantalla, gente, mira, suyos, globo }`, de actos.js @param {any} s el oso
 * @param {{ luego?: any, quieto?: boolean, vuela?: boolean, lleva?: any }} [como] a quién se pasa a la mitad, si no se va a mover, si va en el globo, y a dónde lleva algo: `{ llega, x }`, en qué segundo y hacia dónde se abre la toma para que quepa
 * @returns {{ elige: () => Generator<void, number>, arranca: () => void, pose: (t: number, dt: number, u: number) => any, toma: any, quien: any }}
 */
export function acompana(v, m, s, { luego = null, quieto = false, vuela = false, lleva = null } = {}) {
  const { tapa, nota, camara, pantalla } = m, as = max(1.2, v.as), suyo = () => m.gente().find((/** @type {any} */ q) => q.s === s), aqui = () => new T.Vector3().setFromMatrixPosition(s.obj.matrixWorld), talla = () => suyo()?.alto ?? 3, abarca = (/** @type {number} */ a) => (vuela ? GLOBO : max(a < CHICO ? MENOS_CHICO : MENOS, ABARCA * a));
  /** Lo que mide y lo que abarca la toma: al pasar a otro, cambian suave. */
  let alto = talla(), H = abarca(alto);
  let alzas = alto < CHICO ? BAJAS : ALZAS;
  /** Dónde se le ve, siguiéndolo con soltura; de qué lado, y a cuánto va cada cosa. */
  const c = aqui(), cv = new T.Vector3();
  let giro = 0, giroV = 0, alza = alzas[0], alzaV = 0, quiere = 0, quiereA = alza, prueba = 0;
  /** Por dónde iba el globo, y a cuánto va. */
  const iba = new T.Vector3(), viento = new T.Vector3();
  /** @type {{ g: number, a: number, mal: number } | null} */
  let mejor = null;
  const dos = Boolean(luego);
  let suyoMal = 0, rumbo = 1, va = 0, cambio = -99;
  /** Cómo se aleja al final: cuánto se abre y cuánto sube. Se escoge a la mitad, por dónde no estorbe nada. */
  let fin = [1.6, 0.12], finMal = Infinity, pruebaF = 0;
  /** Lo malo que sería seguir un poco hacia cada lado. */
  const aLado = [9, 9];
  const toma = (/** @type {T.Vector3} */ q, /** @type {number} */ g, /** @type {number} */ a, abre = 1) => {
    const d = (H / 2 / tan((FOV * PI) / 360)) * abre, dx = sin(g), dz = cos(g), y = q.y + alto * 0.55, lado = 0.12 * H * abre * as * 0.5;
    return { p: new T.Vector3(q.x + dx * d * cos(a), y + d * sin(a), q.z + dz * d * cos(a)), o: new T.Vector3(q.x - dz * lado, y + H * abre * 0.07, q.z + dx * lado), fov: FOV };
  };
  /** El globo, que no es de nadie y es enorme: que no pase por delante ni quede partido por el borde, ahora ni en los próximos segundos. */
  function estorba(/** @type {number} */ g, /** @type {number} */ a, /** @type {any} */ q, abre = 1) {
    const b = !vuela && m.globo();
    if (!b) return 0;
    let n = 0;
    for (const w of [0, ANTES, 4.5]) {
      const { p, o } = toma(new T.Vector3(q.x, q.y, q.z), g, a, abre), F = camara(p, o, FOV), [l, y0, r, y1, f] = pantalla(F, as, { x: b.x + viento.x * w, y: b.y + viento.y * w, z: b.z + viento.z * w, alto: GLOBO }), [a1, b1, c1, d1, f1] = pantalla(F, as, q);
      if (f < 1 || r < -1 || l > 1 || y1 < -1 || y0 > 1) continue;
      if (l < -1 || r > 1 || y1 > 1) n += 0.9 * min(1.4, 45 / f);
      if (f < f1 && r > a1 && l < c1 && y1 > b1 && y0 < d1) n += 1.5;
    }
    return n;
  }
  /** Lo que tiene de malo mirarlo así, ahora y dentro de un momento. */
  function mal(/** @type {number} */ g, /** @type {number} */ a, /** @type {any} */ q, abre = 1) {
    let n = 0;
    for (const w of [0, ANTES]) {
      const x = q.x + q.rumbo.x * w, z = q.z + q.rumbo.z * w, C = new T.Vector3(x, q.y, z), { p, o } = toma(C, g, a, abre), F = camara(p, o, FOV);
      n += (tapa.libre(p, 1.6) ? 0 : 6) + (1 - tapa.ve(p, { ...q, x, z })) * 5 + tapa.cerca(F, as) * 6;
      if (!w) {
        n += nota(F, as, [q]);
        // A quien está quieto se le va a ver el gesto: de frente.
        if (quieto) n += 0.8 * (1 - cos(q.g - atan2(p.x - q.x, p.z - q.z)));
        // Los suyos, detrás: quien queda entre la cámara y él se lleva la toma.
        const yo = pantalla(F, as, q)[4];
        for (const o1 of m.gente()) if (o1.s !== s && m.suyos(o1.s, s)) { const [l, , r, , f] = pantalla(F, as, o1); if (f > 1 && f < yo - 0.8 && r > -1 && l < 1) n += 0.55; }
      }
    }
    return n + abs(a - alzas[0]) * 1.5 + estorba(g, a, q, abre);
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
        const g = (i * PI) / 10, n = mal(g, a, q) + 0.35 * (1 - cos(g));
        if (n < l) { l = n; giro = quiere = g; alza = quiereA = a; }
        yield;
      }
      giro = quiere = atan2(sin(giro), cos(giro));
      c.copy(aqui());
      return l;
    },
    get toma() { return toma(c, giro, alza); },
    get quien() { return s; },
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
      const holgura = quieto ? 0 : HOLGURA, suelto = a.distanceTo(c), falta = suelto > holgura ? 1 - holgura / suelto : 0;
      a.sub(c).multiplyScalar(falta).add(c);
      for (let i = 0; i < n; i++) {
        for (const k of /** @type {const} */ (['x', 'y', 'z'])) { cv[k] += (SIGUE * SIGUE * (a[k] - c[k]) - 2 * SIGUE * cv[k]) * h; c[k] += cv[k] * h; }
        giroV = tope(giroV + (VUELTA * VUELTA * (quiere - giro) - 2 * VUELTA * giroV) * h, -TOPE, TOPE);
        alzaV += (VUELTA * VUELTA * (quiereA - alza) - 2 * VUELTA * alzaV) * h;
        giro += giroV * h;
        alza += alzaV * h;
      }
      const ya = 1 - Math.exp(-dt * 0.9);
      alto += (talla() - alto) * ya;
      H += (abarca(alto) - H) * ya;
      // Un lado en cada cuadro: al acabar la vuelta, se queda con el mejor si de verdad gana.
      if (q && dt) {
        const N = LADOS.length * alzas.length, i = prueba++ % N, d = LADOS[i % LADOS.length], z = alzas[(i / LADOS.length) | 0];
        if (!i) { if (mejor && suyoMal > 1.1 && mejor.mal < suyoMal - 0.8 && t - cambio > 3.5 && alPasar(mejor, q) < max(mejor.mal, suyoMal) + 0.7) { quiere = mejor.g; quiereA = mejor.a; cambio = t; } mejor = null; suyoMal = mal(quiere, quiereA, q); }
        const w = mal(quiere + d, z, q) + abs(d) * 0.5;
        if (!mejor || w < mejor.mal) mejor = { g: quiere + d, a: z, mal: w };
        if (z === quiereA && abs(d) === LADOS[1]) aLado[d > 0 ? 1 : 0] = w;
        // Da la vuelta hacia donde se le sigue viendo; si de ningún lado, se queda.
        const bien = (/** @type {number} */ r) => aLado[r > 0 ? 1 : 0] < suyoMal + 0.55;
        if (!bien(rumbo) && bien(-rumbo)) rumbo = -rumbo;
        va += ((bien(rumbo) ? rumbo * RONDA * (1 - 0.7 * tope(q.anda / 0.8)) : 0) - va) * (1 - Math.exp(-dt * 0.8));
        quiere += va * dt;
        // Cómo alejarse, uno en cada cuadro: el que menos estorbos meta por la orilla, y de esos el que más se abra.
        if (u > 0.5 && u < 0.74) {
          const f = FINES[pruebaF++ % FINES.length], n1 = mal(quiere, quiereA + f[1], q, f[0]) + (1.7 - f[0]) * 1.2 + abs(f[1] - 0.12) * 2;
          if (f === fin || n1 < finMal) { fin = f; finMal = n1; }
        }
      }
      // Lo que lleva, a donde lo lleva: se abre de frente, para que quepan los dos.
      const L = lleva ? paso(lleva.llega - 7, lleva.llega - 1, t) : 0;
      if (L > 0) { quiere = 0.1; quiereA = 0.08; }
      // Al final se aleja y sube: se ve dónde estaba y con quién.
      const k = lleva ? 0 : paso(quieto && !dos ? 0.66 : 0.78, 1, u), cerca = quieto ? (dos ? paso(0.1, 0.24, u) * (1 - paso(0.4, 0.54, u)) + paso(0.6, 0.7, u) : paso(0.18, 0.42, u)) : 0, { p, o } = toma(L ? c.clone().setX(mezcla(c.x, lleva.x, 0.5 * L)) : c, giro, alza + fin[1] * k, mezcla(1 - (1 - GESTO) * cerca, fin[0], k) * (1 + 0.32 * L));
      o.y += 0.2 * H * L; // y la mirada sube: abajo solo había pasto
      p.y = Y(p);
      return { p, o, fov: FOV, aire: 0.16 };
    },
  };
}
