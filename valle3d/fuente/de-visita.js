// (813) Un vecino va a donde pasa algo, se queda mientras dura y vuelve a lo suyo: a oír la canción de la plaza, por ejemplo. Camina por donde se puede (camina.js), sin toparse con nadie (paso-libre.js), y
// regresa a donde lo tenga su guion en ese momento, también si es de los que corren alrededor de la fuente: por eso no hay brincos ni al irse ni al volver.
import { conGente, entre, gira, mapa, metido, paseo, ruta, suelo } from './camina.js';
import { pasoLibre } from './paso-libre.js';
import { paso } from './util.js';

const { abs, atan2, cos, max, min, sign, sin } = Math;
/** A cuánto caminan un grande y un osezno; lo que tarda en salir, en darse la vuelta y en acomodarse; cuánto espera, como mucho, a que le abran paso para volver; y lo que se queda si nadie le dice que siga ahí. */
const VEL = 2, VEL_NINO = 2.5, SALE = 0.5, VOLTEA = 1.1, ACOMODA = 1.3, PACIENCIA = 25, ESPERA = 20;

/** @param {{ osos: any, estorbos: () => number[][], otros: (u: number) => { x: number, z: number, r: number }[], quietos: () => boolean, ahora: () => number }} plaza */
export function deVisita({ osos, estorbos, otros, quietos, ahora }) {
  /** @type {Set<any>} */
  const van = new Set();
  /** Por donde pisa: el escalón de la plaza se reparte en un par de pasos. */
  const piso = (/** @type {number} */ x, /** @type {number} */ z, /** @type {number} */ ry) => { const a = 0.45 * sin(ry), b = 0.45 * cos(ry); return (suelo(x - a, z - b) + suelo(x - a / 2, z - b / 2) + suelo(x, z) + suelo(x + a / 2, z + b / 2) + suelo(x + a, z + b)) / 5; };
  return {
    /** ¿Se le puede pedir? Está en la plaza, no tiene las patitas en otra cosa (o anda dando vueltas a la fuente) y nadie va de una escena a otra. */
    puede: (/** @type {any} */ s) => Boolean(s.obj.visible && !s.suple && !s.cede && !s.visita && quietos() && s.obj.position.y < 2.5 && s.obj.position.x < -14 && osos.todos.includes(s) && (s.suelto1 || s.ronda)),
    /**
     * Lo manda a `a`, a quedarse de cara a `hacia` y a hacer lo que diga `gesto` hasta que se le suelte. Devuelve los segundos que tarda en llegar, o `null` si ahora no hay por dónde.
     * @param {any} s @param {number[]} a @param {number[]} hacia @param {(u: number) => any} gesto @param {number} [luego] cuánto espera para salir
     */
    manda(s, a, hacia, gesto, luego = 0) {
      if (metido(a[0], a[1], estorbos())) return null; // en la fuente o en una banca no se para nadie (816)
      const p = pasoLibre(s, { osos, otros, ahora }), T0 = ahora() + luego, vel = s.alto < 3 ? VEL_NINO : VEL, zancada = s.alto < 3 ? 1.5 : 2, de = luego ? p.loSuyo(T0 + SALE) : p.sitio(), ida = paseo(ruta(conGente(mapa(estorbos()), p.estaran(T0 + 3)), de, a), vel);
      if (!p.libre(ida, T0 + SALE)) return null;
      /** @type {any} */
      const v = { s, llega: T0 + SALE + ida.dura, suelta: T0 + SALE + ida.dura + ESPERA, vuelta: null, entra: 0, fin: Infinity, piensa: 0, u: ahora() }, mira = atan2(hacia[0] - a[0], hacia[1] - a[1]), alLlegar = ida.en(ida.dura)[2];
      /** @type {Record<string, number>} De qué lado se voltea, siempre el mismo mientras dura la vuelta. */
      const lado = {};
      const voltea = (/** @type {string} */ k, /** @type {number} */ de1, /** @type {number} */ a1, /** @type {number} */ n) => { lado[k] ??= sign(gira(0, a1 - de1, 1)) || 1; return gira(de1, a1, n, lado[k]); };
      const anda = (/** @type {any[]} */ [x, z, ry, d, k]) => { s.obj.position.set(x, piso(x, z, ry), z); s.obj.rotation.set(0, ry, 0); return { anda: k, zanco: d / zancada }; };
      /** Con pasitos: nadie gira como en una peana. */
      const pasitos = (/** @type {any} */ h, /** @type {number} */ n, /** @type {number} */ base) => { const k = 4 * n * (1 - n); h.anda = max(h.anda ?? 0, 0.5 * k); h.zanco = base + 0.5 * n; return h; };
      function regresa(/** @type {number} */ u) {
        if (u < v.piensa) return;
        v.piensa = u + 0.4;
        const ya = u > v.suelta + PACIENCIA;
        if (!quietos() && !ya) return; // el pueblo va de una escena a otra: primero que se acomoden
        let dura = 4, camino = ida;
        for (let k = 0; k < 2; k++) { camino = paseo(ruta(conGente(mapa(estorbos()), p.estaran(u + VOLTEA + dura * 0.6)), a, p.loSuyo(u + VOLTEA + dura + ACOMODA)), vel); if (!k) dura = camino.dura; }
        const fin = u + VOLTEA + dura + ACOMODA, entra = fin - ACOMODA - camino.dura;
        if (ya || (entra >= u + VOLTEA - 0.05 && p.libre(camino, entra))) Object.assign(v, { vuelta: camino, entra: max(entra, u + VOLTEA), fin: max(entra, u + VOLTEA) + camino.dura + ACOMODA });
      }
      /** Cómo está en el segundo `u`. `pregunta`: solo se quiere saber dónde. */
      function esta(/** @type {number} */ u, pregunta = true) {
        const h0 = s.hace(u, s), p0 = s.obj.position.clone(), r0 = s.obj.rotation.y;
        // Ya volvió; o su guion lo escondió un rato, o el valle estuvo en pausa: sigue donde lo tenga.
        if (u >= v.fin || (!pregunta && abs(u - v.u) > 2)) { if (!pregunta) acaba(v); return h0; }
        if (!pregunta) v.u = u;
        if (!pregunta && u >= max(v.suelta, v.llega + 1) && !v.vuelta) regresa(u);
        let h, va = 1;
        const i0 = T0 + SALE;
        if (u < v.llega) { h = anda(ida.en(u - i0)); va = paso(T0, i0 + 0.7, u); } else if (!v.vuelta || u < v.entra - VOLTEA) {
          const n = paso(v.llega, v.llega + VOLTEA, u);
          s.obj.position.set(a[0], piso(a[0], a[1], mira), a[1]);
          s.obj.rotation.set(0, voltea('a', alLlegar, mira, n), 0);
          h = pasitos(n < 1 ? {} : gesto(u), n < 1 ? n : 0, ida.largo / zancada);
          if (n >= 1) { h.anda = 0; h.zanco = 0; }
        } else {
          const n = paso(v.entra - VOLTEA, v.entra, u), q = v.vuelta.en(u - v.entra);
          h = anda(q);
          if (n < 1) { s.obj.rotation.y = voltea('b', mira, q[2], n); pasitos(h, n, 0); } else h.zanco += 0.5;
          if (u > v.fin - ACOMODA) va = 1 - paso(v.fin - ACOMODA, v.fin, u);
        }
        if (va < 1) { const p1 = s.obj.position.clone(), r = s.obj.rotation.y; s.obj.position.lerpVectors(p0, p1, va); s.obj.rotation.y = voltea(u < v.llega ? 'c' : 'd', r0, r, va); h = entre(h0, h, va); }
        return h;
      }
      s.suple = (/** @type {number} */ u) => esta(u, false);
      s.visita = (/** @type {number} */ u) => esta(u);
      v.donde = (/** @type {number} */ u) => { const [x, z] = u < v.llega ? ida.en(max(0, u - T0 - SALE)) : a; return { x, z }; };
      van.add(v);
      return v.llega - ahora();
    },
    /** Que se queden otro poco: se pide en cada cuadro, y si nadie lo pide vuelven solos. */
    quedense() { for (const v of van) v.suelta = max(ahora() + 1.2, v.vuelta ? 0 : min(v.suelta, v.llega + 1.2)); },
    /** Dónde irá en el segundo `u`, mientras viene. @param {any} s @param {number} u */
    donde: (s, u) => [...van].find((v) => v.s === s)?.donde(u) ?? null,
    /** Que vuelvan ya a lo suyo. */
    suelta() { for (const v of van) v.suelta = min(v.suelta, ahora()); },
  };
  function acaba(/** @type {any} */ v) { v.s.suple = v.s.visita = null; van.delete(v); }
}
