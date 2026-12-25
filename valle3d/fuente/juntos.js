// Gestos entre dos (470): la fuente de pan que pasa de mano en mano por la mesa, el paraguas para dos y el pequeño en hombros. Cada gesto
// se dice una sola vez para los dos, así la mano de uno y la del otro llegan siempre al mismo sitio y a la misma hora.
import * as T from 'three';
import { arma } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { PISO } from './pueblo.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { sin, cos, PI, floor, min, atan2 } = Math, AZUL = '#4a97ea';
const ciclo = (t, c) => { const k = floor(t / c); return [t - k * c, k]; }, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));

/** La fuente de pan recién horneado: loza blanca con su filo azul. */
function fuente() {
  const m = new Modelo();
  m.torno([[0, 0], [0.2, 0], [0.35, 0.055], [0.36, 0.08], [0.3, 0.06], [0, 0.03]], '#ffffff', { n: 30 }).torno([[0.3, 0.064], [0.35, 0.084]], AZUL, { y: 0.004, n: 30 });
  const pan = (x, y, z, ry, c) => m.en({ x, y, z, ry }, () => {
    m.pon(new T.SphereGeometry(1, 16, 12), c, { sx: 0.155, sy: 0.085, sz: 0.1 });
    for (const k of [-1, 0, 1]) m.tubo([[k * 0.055 - 0.02, 0.066, 0.05], [k * 0.055, 0.084 - Math.abs(k) * 0.006, 0], [k * 0.055 + 0.02, 0.066, -0.05]], 0.009, '#f6d59a', { n: 5, tramos: 4 });
  });
  pan(-0.14, 0.115, 0.08, 0.5, '#d9964a');
  pan(0.14, 0.115, 0.09, -0.4, '#e2a254');
  pan(0.01, 0.115, -0.13, 0.1, '#cf8a3d');
  pan(0, 0.225, 0.02, 0.9, '#e6ab5e');
  return arma(m);
}

/** Cuánto dura cada brindis, desde qué segundo pasa la fuente y cuánto se queda en cada quien. */
const VUELTA = 15, DESDE = 6.3, TRAMO = 2.7;
/** @param {{ cosas: Map<string, T.Object3D>, lleva: Function, extra: (o: T.Object3D) => void }} con */
export function juntos({ cosas, lleva, extra }) {
  /**
   * La fuente recorre la mesa después de cada brindis: una vez hacia un lado y la siguiente hacia el otro. `quienes`, de izquierda a
   * derecha, con la copa en la derecha: quien da cruza la izquierda por delante y quien recibe la estira hacia el lado. Hacia el otro lado es
   * el mismo gesto al revés.
   */
  function pasaFuente(...quienes) {
    const n = quienes.length - 1, A = new T.Vector3(), B = new T.Vector3();
    if (!cosas.has('fuente')) { const f = fuente(); extra(f); cosas.set('fuente', f); }
    const F = cosas.get('fuente'), manos = quienes.map((q) => lleva(q, 'palma', 0, () => new T.Group(), V.bandeja));
    /** Por dónde va: 0 en el primero, `n` en el último; el decimal, cuánto lleva el paso al siguiente. */
    const va = (t) => { const [u, k] = ciclo(t + 6, VUELTA), w = tope((u - DESDE) / TRAMO, 0, n); return k % 2 ? n - w : w; };
    /** Hace lo suyo con una mano y con la otra lleva, da o recibe. */
    const con = (quien, hace) => {
      const j = quienes.indexOf(quien);
      return (t, s, T0) => {
        const h = hace(t, s, T0), v = va(t), r = v - (j - 1), g = v - j;
        const recibe = j ? entre(r, 0.06, 0.34, 0.64, 0.94) : 0, da = j < n ? entre(g, 0.06, 0.34, 0.64, 0.94) : 0;
        const tiene = (j ? paso(0.64, 0.94, r) : 1) * (j < n ? 1 - paso(0.64, 0.94, g) : 1), aqui = tope(1.6 - Math.abs(g - 0.1)), vivo = paso(DESDE - 0.7, DESDE, ciclo(t + 6, VUELTA)[0]) * (1 - paso(VUELTA - 1, VUELTA, ciclo(t + 6, VUELTA)[0]));
        h.manos = [{ capas: [[V.bandeja, Math.max(tiene, da)], [V.recibe, recibe], [V.cruzada, da]] }, h.manos?.[1] ?? null];
        // Los ojos van a la fuente; al recibirla, da las gracias con la cabeza.
        h.gira = mezcla(h.gira ?? 0, tope(g * 0.62, -0.7, 0.7), vivo * (0.35 + 0.65 * aqui));
        h.baja = (h.baja ?? 0) + vivo * (0.5 * entre(g, -0.1, 0.05, 0.12, 0.3) + 0.18 * aqui);
        return h;
      };
    };
    /** Después de mover a los osos: la fuente va sobre la palma de quien la tiene y, al pasarla, entre las dos. */
    const remata = (t) => {
      const v = va(t), i = min(n - 1, floor(v)), k = paso(0.38, 0.62, v - i);
      manos[i].children[0].getWorldPosition(A);
      manos[i + 1].children[0].getWorldPosition(B);
      F.position.lerpVectors(A, B, k);
      F.position.y += 0.1 + 0.05 * sin(PI * k);
      F.rotation.y = 0.5 * v;
    };
    return { con, remata, fuente: F, manos };
  }

  /** Bajo el paraguas de alguien: se le arrima, saca la patita a coger gotas y se las mira. */
  const bajoElParaguas = (t) => {
    const [u] = ciclo(t, 11), saca = entre(u, 2, 3, 6.6, 7.6), ve = entre(u, 7.2, 7.9, 9.4, 10.2);
    return { propio: true, manos: [V.rodea, { capas: [[V.junta, 1], [V.recibe, saca], [V.bandeja, ve]] }], ladea: 0.12 * (1 - saca), cielo: 0.4 * saca, baja: 0.7 * ve, gira: 0.3 * saca + 0.12 * ve, mece: 0.5 * sin(t * 1.3), brinca: u > 5 && u < 5.6 ? (u - 5) / 0.6 : 0 };
  };

  // ── En hombros ──
  /**
   * Primero se abrazan; después el pequeño sube de un brinco, y cada tanto dan una vuelta con los brazos abiertos, como un avión. Con estas cabezas
   * no hay hombros donde quepa: se sienta arriba, en la gorra, y el de abajo se la sujeta con las dos manos.
   */
  const SUBE = 14, BRINCO = 1.9, GIRA = 15, GORRA = 3.77, ASIENTO = 0.15;
  /** Las patitas en la gorra, delante de él. */
  const APOYA = { en: [14, 21, 25], dedos: [0.1, -0.5, 0.85], palma: [0, -1, -0.2], polo: [38, 20, 0] };
  function enHombros([x, z], [abraza, seAbraza], alLado) {
    const arriba = (t) => paso(SUBE, SUBE + BRINCO, t), vuela = (t) => { const [u, k] = ciclo(t - SUBE - 4, GIRA); return k < 0 ? [0, 0] : [entre(u, 3.4, 4.4, 9.2, 10.4), paso(4, 10, u)]; };
    const rumbo = (t) => mezcla(0.16, 0.05, arriba(t)) + 2 * PI * vuela(t)[1], meneo = (t) => paso(SUBE + BRINCO, SUBE + BRINCO + 1, t) * 0.7 * sin(t * 1.7);
    return {
      lleva: (t, s) => {
        const k = arriba(t), [a, v] = vuela(t), h = abraza(t, s), agacha = entre(t, SUBE - 0.9, SUBE - 0.1, SUBE + 0.4, SUBE + BRINCO - 0.1);
        s.obj.position.set(x, PISO, z);
        s.obj.rotation.y = rumbo(t);
        const sujeta = (i) => ({ capas: [[Array.isArray(h.manos[i]) ? h.manos[i][1] : h.manos[i], 1 - k], [V.sube, k]] });
        return { ...h, manos: [sujeta(0), sujeta(1)], ladea: h.ladea * (1 - k), gira: h.gira * (1 - k), mece: mezcla(h.mece, meneo(t), k), baja: 0.6 * agacha, anda: 0.5 * a * (v > 0 && v < 1 ? 1 : 0), zanco: v * 4, cielo: 0.25 * k * (1 - a) };
      },
      monta: (t, s) => {
        const w = t - SUBE, k = arriba(t), h = seAbraza(t, s), g = s.crecio, [a] = vuela(t), r = rumbo(t), m = -0.05 * meneo(t), A = GORRA - ASIENTO * g, d = 0.3; // (570) según su talla
        // Sube por fuera, sin pasar por la cabeza del otro, y se posa.
        const sale = 0.75 * g * entre(w, 0, 0.55 * BRINCO, 0.45 * BRINCO, BRINCO), kx = paso(0.45 * BRINCO, BRINCO, w), ky = paso(0, 0.8 * BRINCO, w), L = Math.hypot(...alLado);
        const h0 = { x: x + alLado[0] * g + (alLado[0] / L) * sale, z: z + alLado[1] * g + (alLado[1] / L) * sale }, h1 = { x: x - sin(r) * d + cos(r) * m * A, z: z - cos(r) * d - sin(r) * m * A };
        s.obj.position.set(mezcla(h0.x, h1.x, kx), PISO + A * ky + 0.5 * sin(PI * paso(0, 1, tope(w / BRINCO))), mezcla(h0.z, h1.z, kx));
        s.obj.rotation.set(0, mezcla(-0.2, r, kx), m, 'YXZ');
        const saluda = entre(ciclo(t, 9)[0], 5, 5.6, 8, 8.6) * k * (1 - a), mano = (i) => ({ capas: [[Array.isArray(h.manos[i]) ? h.manos[i][1] : h.manos[i], 1 - k], [APOYA, k], [V.alas, a], ...(i ? [[V.brindis, saluda]] : [])] });
        return { ...h, manos: [mano(0), mano(1)], ladea: h.ladea * (1 - k) + 0.16 * sin(t * 1.7) * a, gira: h.gira * (1 - k), mece: h.mece * (1 - k), cielo: 0.3 * a, monta: k, aire: tope(k * 3) };
      },
    };
  }
  return { pasaFuente, bajoElParaguas, enHombros };
}
