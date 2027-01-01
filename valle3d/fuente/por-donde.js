// (816) Por dónde le va dando la vuelta la cámara a quien ya se sabe qué va a hacer. Los cinco que juegan tienen su carrera escrita: con eso se busca el camino en que menos rato se les pierde la cara, y la cámara empieza a
// girar antes de que ellos den la media vuelta. Antes escogía un lado para lo que venía, y en cada curva de la carrera se quedaba atrás. Es una cuenta: no sabe de osos ni de montañas (acompana.js le dice cuánto se pierde desde cada lado).
const { abs, atan2, cos, floor, min, PI, round, sin } = Math;
/** En cuántos lados se parte la vuelta, cuántos segundos se miran, y cuántos lados puede pasar en un segundo: es lo más de prisa que gira la cámara (acompana.js: TOPE). */
export const PARTES = 32, SEGUNDOS = 12, PRISA = 2;
const ANCHO = (2 * PI) / PARTES;
/** Lo que cuesta moverse un lado, en segundos sin verle la cara: si da igual, no se mueve; y por un segundo de cara no le da media vuelta a la plaza. */
const CUESTA = 0.14;
/** Seguidos, sin verle la cara: hasta aquí es una vuelta de la carrera; de aquí en adelante cada segundo cuenta esto de más, porque cansa. La regla del dueño es que nunca pasen de cuatro. */
const SEGUIDOS = 2, CANSA = 1.5;
/** Lo que cuenta como pared: por ahí no cabe la cámara, ni de paso. */
export const PARED = 20;
/** Con lo que está así de cerca ya se sabe por dónde anda todo el mundo: lo que se miró de lejos se vuelve a mirar. */
const CERCA = 3;
/** El mismo ángulo, por el lado más cercano a `de`. */
export const junto = (/** @type {number} */ g, /** @type {number} */ de) => de + atan2(sin(g - de), cos(g - de));

/** @param {(quien: any, falta: number) => ((g: number) => number | [number, number])} mira a quien se sigue, dentro de cuántos segundos: devuelve cuánto se pierde desde ese lado (0, se le ve bien; 1, no se le ve la cara; PARED, no cabe) y, si ahí hay que ponerse de otra manera (más cerca, más arriba), de cuál
 * @param {{ blanda?: number, tope?: number }} [op] con qué soltura gira la cámara y lo más de prisa que puede (acompana.js) */
export function porDonde(mira, { blanda = 0.85, tope = 0.4 } = {}) {
  /** Lo que se pierde en cada segundo y desde cada lado, de cada quien. @type {Map<any, Map<number, { l: number[], como: number[], falta: number }>>} */
  const tablas = new Map();
  /** La que se está haciendo, un pedazo en cada cuadro. @type {{ quien: any, T: number, falta: number, l: number[], como: number[], de: (g: number) => number | [number, number] } | null} */
  let hace = null;
  /** Lo primero que falta por mirar. */
  function falta(/** @type {any[]} */ quienes, /** @type {number} */ t) {
    for (const [i, quien] of quienes.entries()) {
      const m = tablas.get(quien) ?? new Map(), T0 = Math.floor(t) + 1;
      tablas.set(quien, m);
      for (const T of m.keys()) if (T < T0) m.delete(T);
      for (let T = T0; T < T0 + (i ? SEGUNDOS - 3 : SEGUNDOS); T++) { const y = m.get(T); if (!y || (!i && T - t < CERCA && y.falta > CERCA)) return { quien, T }; }
    }
    return null;
  }
  return {
    /** Mira `n` lados más. `quienes`: el primero, a quien se sigue; luego, los que juegan con él. */
    avanza(/** @type {any[]} */ quienes, /** @type {number} */ t, n = 8) {
      for (; n > 0; n--) {
        if (!hace || hace.T < t || !quienes.includes(hace.quien)) {
          const y = falta(quienes, t);
          if (!y) return true;
          hace = { ...y, falta: y.T - t, l: [], como: [], de: mira(y.quien, y.T - t) };
        }
        const n1 = hace.de(hace.l.length * ANCHO);
        hace.l.push(typeof n1 === 'number' ? n1 : n1[0]);
        hace.como.push(typeof n1 === 'number' ? 0 : n1[1]);
        if (hace.l.length === PARTES) { tablas.get(hace.quien)?.set(hace.T, { l: hace.l, como: hace.como, falta: hace.falta }); hace = null; }
      }
      return false;
    },
    /** Lo que se adelanta el camino: es lo que la cámara se atrasa al girar. */
    antes: 2 / blanda,
    /** Saliendo de ese lado: cuánto se le pierde, de 0 a 1 por cada segundo, y por dónde ir, un lado por segundo. `lleva`, los segundos que ya va sin verle la cara; `calma`, cuántas veces más cuesta moverse. Nada, si todavía no se ha mirado bastante. @returns {{ mal: number, ruta: [number, number][] } | null} */
    desde(/** @type {any} */ quien, /** @type {number} */ t, /** @type {number} */ giro, giroV = 0, lleva = 0, calma = 1) {
      const m = tablas.get(quien), T0 = Math.floor(t) + 1, l = [], cuesta = CUESTA * calma;
      for (let T = T0; m?.has(T); T++) l.push(/** @type {{ l: number[] }} */ (m.get(T)).l);
      if (l.length < 5) return null;
      // De atrás para adelante: lo que falta por perder desde cada lado, y a cuál conviene pasar.
      let V = new Array(PARTES).fill(0);
      /** @type {number[][]} */
      const pasa = [];
      for (let i = l.length - 1; i > 0; i--) {
        const v = [], p = [], en = (/** @type {number} */ b) => (b + PARTES) % PARTES;
        // Al pasar dos lados en un segundo se cruza el de en medio.
        const W = (/** @type {number} */ b, /** @type {number} */ d) => l[i][en(b + d)] + V[en(b + d)] + abs(d) * cuesta + (abs(d) > 1 && l[i][en(b + d / 2)] >= PARED ? PARED : 0);
        for (let b = 0; b < PARTES; b++) { let k = 0; for (const d of [-1, 1, -2, 2]) if (W(b, d) < W(b, k) - 1e-9) k = d; v.push(W(b, k)); p.push(k); }
        V = v;
        pasa.unshift(p);
      }
      const b0 = round(giro / ANCHO), hasta = PRISA * min(1, T0 - t + 0.3) + 0.5;
      let mejor = Infinity, b = b0;
      for (let k = -PRISA; k <= PRISA; k++) {
        const d = abs((b0 + k) * ANCHO - giro) / ANCHO, i = (((b0 + k) % PARTES) + PARTES) % PARTES, n = l[0][i] + V[i] + d * cuesta;
        if (d <= hasta && n < mejor) { mejor = n; b = b0 + k; }
      }
      const ruta = /** @type {[number, number][]} */ ([[t, giro], [T0, b * ANCHO]]);
      for (const [i, p] of pasa.entries()) { b += p[((b % PARTES) + PARTES) % PARTES]; ruta.push([T0 + i + 1, b * ANCHO]); }
      // La cámara es blanda: de un quite de dos segundos solo haría la mitad, y a destiempo. Se prueba con ella puesta, y al lado de irse derecho a cada lado y quedarse.
      const cuanto = (/** @type {[number, number][]} */ r) => {
        const h = 0.25, hasta1 = l.length - 1 + T0 - t;
        let g = giro, v = giroV, n = 0, racha = lleva;
        for (let w = h; w <= hasta1; w += h) {
          v = Math.max(-tope, min(tope, v + (blanda * blanda * (enRuta(r, t + w + 2 / blanda) - g) - 2 * blanda * v) * h));
          g += v * h;
          const i = Math.max(0, min(l.length - 1, round(t + w - T0))), x = g / ANCHO, b1 = floor(x), f = x - b1, de = ((b1 % PARTES) + PARTES) % PARTES;
          const pierde = l[i][de] * (1 - f) + l[i][(de + 1) % PARTES] * f;
          racha = pierde > 0.7 ? racha + h : 0;
          n += (pierde + (racha > SEGUIDOS ? CANSA : 0)) * h + (abs(v) * h * cuesta) / ANCHO;
        }
        return n / hasta1;
      };
      let gana = ruta, mal = cuanto(ruta);
      for (let k = -PARTES / 2; k <= PARTES / 2; k++) {
        const r = /** @type {[number, number][]} */ ([[t, k ? (b0 + k) * ANCHO : giro]]), n = cuanto(r);
        if (n < mal - 0.01) { mal = n; gana = r; }
      }
      return { mal, ruta: gana };
    },
    /** De qué manera hay que ponerse en ese lado para entonces: 0, la de siempre. */
    como(/** @type {any} */ quien, /** @type {number} */ t, /** @type {number} */ giro) { return tablas.get(quien)?.get(Math.ceil(t))?.como[((round(giro / ANCHO) % PARTES) + PARTES) % PARTES] ?? 0; },
    olvida() { tablas.clear(); hace = null; },
  };
}
/** Por dónde va la ruta en ese segundo. */
export function enRuta(/** @type {[number, number][]} */ ruta, /** @type {number} */ t) {
  const i = ruta.findIndex((p) => p[0] >= t);
  if (i < 1) return i ? ruta[ruta.length - 1][1] : ruta[0][1]; // ya se acabó, o es ir derecho a un lado
  const [a, x] = ruta[i - 1], [b, y] = ruta[i];
  return x + ((y - x) * (t - a)) / (b - a || 1);
}
