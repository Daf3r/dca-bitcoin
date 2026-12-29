// (811) «Un rato con…»: la cámara va con alguien, a su paso y a su altura, en lo que de verdad anda haciendo. Lo sigue un poco atrasada, como quien camina al lado; si algo se le va a poner delante, le da la vuelta
// antes de que pase; y al final se aleja y se ve con quién estaba. No sabe quién es ni qué hace: sirve para quien se añada mañana. Lo pide actos.js y lo llama la app por la parrilla (tele-3d.js: rato).
import * as T from 'three';
import { altura } from './terreno.js';
import { mezcla, paso, tope } from './util.js';

const { abs, atan2, cos, max, PI, sin, tan } = Math;
/** Lo que abarca a lo alto, en osos de esos; lo menos que abarca, en metros, para que a un chiquito se le vea también dónde está; y el lente. */
const ABARCA = 4.5, MENOS = 9.5, FOV = 32;
/** De qué lados y de qué alturas se prueba, contando desde donde está. */
const LADOS = [0, 0.24, -0.24, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15, 1.6, -1.6], ALZAS = [0.12, 0.2, 0.32];
/** Cuánto antes se mira lo que viene, en segundos. */
const ANTES = 1.7;
/** Lo que se le deja andar sin que la cámara lo siga, en metros; con qué soltura lo sigue, le da la vuelta y qué tan de prisa puede hacerlo, en radianes por segundo. */
const HOLGURA = 3.8, SIGUE = 1.1, VUELTA = 0.85, TOPE = 0.4;
/** Si está quieto, la cámara le va dando la vuelta: en radianes por segundo. Si anda, ya se mueve bastante. */
const RONDA = 0.022;

/**
 * @param {any} v lo que presta el valle @param {any} m `{ tapa, nota, camara, gente, mira }`, de actos.js @param {any} s el oso
 * @returns {{ elige: () => Generator<void, number>, pose: (t: number, dt: number, u: number) => any, toma: any }}
 */
export function acompana(v, m, s) {
  const { tapa, nota, camara } = m, as = max(1.2, v.as), suyo = () => m.gente().find((/** @type {any} */ q) => q.s === s), alto = suyo()?.alto ?? 3, H = max(MENOS, ABARCA * alto), D = H / 2 / tan((FOV * PI) / 360), aqui = () => new T.Vector3().setFromMatrixPosition(s.obj.matrixWorld);
  /** Dónde se le ve, siguiéndolo con soltura; de qué lado, y a cuánto va cada cosa. */
  const c = aqui(), cv = new T.Vector3();
  let giro = 0, giroV = 0, alza = 0.14, alzaV = 0, quiere = 0, quiereA = 0.14, prueba = 0;
  /** @type {{ g: number, a: number, mal: number } | null} */
  let mejor = null;
  let suyoMal = 0, rumbo = 1, va = 0, cambio = -99;
  /** Lo malo que sería seguir un poco hacia cada lado. */
  const aLado = [9, 9];
  const toma = (/** @type {T.Vector3} */ q, /** @type {number} */ g, /** @type {number} */ a, abre = 1) => {
    const d = D * abre, dx = sin(g), dz = cos(g), y = q.y + alto * 0.55, lado = 0.12 * H * abre * as * 0.5;
    return { p: new T.Vector3(q.x + dx * d * cos(a), y + d * sin(a), q.z + dz * d * cos(a)), o: new T.Vector3(q.x - dz * lado, y + H * abre * 0.07, q.z + dx * lado), fov: FOV };
  };
  /** Lo que tiene de malo mirarlo así, ahora y dentro de un momento. */
  function mal(/** @type {number} */ g, /** @type {number} */ a, /** @type {any} */ q) {
    let n = 0;
    for (const w of [0, ANTES]) {
      const x = q.x + q.rumbo.x * w, z = q.z + q.rumbo.z * w, C = new T.Vector3(x, q.y, z), { p, o } = toma(C, g, a), F = camara(p, o, FOV);
      n += (tapa.libre(p, 1.6) ? 0 : 6) + (1 - tapa.ve(p, { ...q, x, z })) * 5 + tapa.cerca(F, as) * 3;
      if (!w) n += nota(F, as, [q]);
    }
    return n + abs(a - 0.14) * 1.5;
  }
  const Y = (/** @type {T.Vector3} */ p) => max(p.y, altura(p.x, p.z) + 1.1);
  return {
    /** El mejor lado para empezar, de toda la vuelta. Devuelve lo malo que es. */
    *elige() {
      let l = Infinity;
      for (let i = 0; i < 20; i++) for (const a of ALZAS) {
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
    pose(t, dt, u) {
      m.mira();
      const q = suyo(), a = aqui(), n = max(1, Math.ceil(dt / 0.02)), h = dt / n;
      // Se mira un poco adelante de por dónde va.
      if (q) a.addScaledVector(q.rumbo, 1.1);
      // Mientras ande por el medio de la pantalla, la cámara no se mueve: con un niño corriendo alrededor de la fuente iba y venía.
      const suelto = a.distanceTo(c), falta = suelto > HOLGURA ? 1 - HOLGURA / suelto : 0;
      a.sub(c).multiplyScalar(falta).add(c);
      for (let i = 0; i < n; i++) {
        for (const k of /** @type {const} */ (['x', 'y', 'z'])) { cv[k] += (SIGUE * SIGUE * (a[k] - c[k]) - 2 * SIGUE * cv[k]) * h; c[k] += cv[k] * h; }
        giroV = tope(giroV + (VUELTA * VUELTA * (quiere - giro) - 2 * VUELTA * giroV) * h, -TOPE, TOPE);
        alzaV += (VUELTA * VUELTA * (quiereA - alza) - 2 * VUELTA * alzaV) * h;
        giro += giroV * h;
        alza += alzaV * h;
      }
      // Un lado en cada cuadro: al acabar la vuelta, se queda con el mejor si de verdad gana.
      if (q && dt) {
        const N = LADOS.length * ALZAS.length, i = prueba++ % N, d = LADOS[i % LADOS.length], z = ALZAS[(i / LADOS.length) | 0];
        if (!i) { if (mejor && suyoMal > 1.1 && mejor.mal < suyoMal - 0.8 && t - cambio > 3.5) { quiere = mejor.g; quiereA = mejor.a; cambio = t; } mejor = null; suyoMal = mal(quiere, quiereA, q); }
        const w = mal(quiere + d, z, q) + abs(d) * 0.5;
        if (!mejor || w < mejor.mal) mejor = { g: quiere + d, a: z, mal: w };
        if (z === quiereA && abs(d) === LADOS[1]) aLado[d > 0 ? 1 : 0] = w;
        // Da la vuelta hacia donde se le sigue viendo; si de ningún lado, se queda.
        const bien = (/** @type {number} */ r) => aLado[r > 0 ? 1 : 0] < suyoMal + 0.55;
        if (!bien(rumbo) && bien(-rumbo)) rumbo = -rumbo;
        va += ((bien(rumbo) ? rumbo * RONDA * (1 - 0.7 * tope(q.anda / 0.8)) : 0) - va) * (1 - Math.exp(-dt * 0.8));
        quiere += va * dt;
      }
      // Al final se aleja y sube: se ve dónde estaba y con quién.
      const k = paso(0.78, 1, u), { p, o } = toma(c, giro, alza + 0.12 * k, mezcla(1, 1.6, k));
      p.y = Y(p);
      return { p, o, fov: FOV, aire: 0.16 };
    },
  };
}
