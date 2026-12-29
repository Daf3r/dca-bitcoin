// Gestos entre dos (470): la fuente de pan que pasa de mano en mano por la mesa, el paraguas para dos y la ronda tomados de las manos. Cada gesto
// se dice una sola vez para los dos, así la mano de uno y la del otro llegan siempre al mismo sitio y a la misma hora.
import * as T from 'three';
import { apoyoDe } from './apoyo-loza.js';
import { arma } from './enseres.js';
import { TOMA as V } from './gestos.js';
import { PISO } from './pueblo.js';
import { mezcla, Modelo, paso, tope } from './util.js';

const { sin, cos, PI, floor, min, atan2 } = Math, AZUL = '#4a97ea';
const ciclo = (t, c) => { const k = floor(t / c); return [t - k * c, k]; }, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));

const FUENTE = [[0, 0], [0.2, 0], [0.35, 0.055], [0.36, 0.08], [0.3, 0.06], [0, 0.03]];
/** La fuente de pan recién horneado: loza blanca con su filo azul. */
function fuente() {
  const m = new Modelo();
  m.torno(FUENTE, '#ffffff', { n: 30 }).torno([[0.3, 0.064], [0.35, 0.084]], AZUL, { y: 0.004, n: 30 });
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
// (772) Al pasar la fuente, se baja el codo izquierdo y la copa se recoge hacia el costado.
// El saludo con vaso y los juegos de la plaza conservan sus posturas.
const BANDEJA = { ...V.bandeja, en: [13, 39, 39] }, CRUZADA = { ...V.cruzada, en: [-9, 39, 40] };
const RECIBE = { ...V.recibe, en: [41, 42, 32] }, COPA = { ...V.vaso, en: [27, 32, 14] };
/** @param {{ cosas: Map<string, T.Object3D>, de: Object, lleva: Function, extra: (o: T.Object3D) => void }} con */
export function juntos({ cosas, de, lleva, extra }) {
  /**
   * La fuente recorre la mesa después de cada brindis: una vez hacia un lado y la siguiente hacia el otro. `quienes`, de izquierda a
   * derecha, con la copa en la derecha: quien da cruza la izquierda por delante y quien recibe la estira hacia el lado. Hacia el otro lado es
   * el mismo gesto al revés.
   */
  function pasaFuente(...quienes) {
    const apoyo = apoyoDe(FUENTE, 30), n = quienes.length - 1, A = new T.Vector3(), B = new T.Vector3();
    if (!cosas.has('fuente')) { const f = fuente(); extra(f); cosas.set('fuente', f); }
    const F = cosas.get('fuente'), manos = quienes.map((q) => lleva(q, 'palma', 0, () => new T.Group(), BANDEJA));
    /** Por dónde va: 0 en el primero, `n` en el último; el decimal, cuánto lleva el paso al siguiente. */
    const va = (t) => { const [u, k] = ciclo(t + 6, VUELTA), w = tope((u - DESDE) / TRAMO, 0, n); return k % 2 ? n - w : w; };
    /** Hace lo suyo con una mano y con la otra lleva, da o recibe. */
    const con = (quien, hace) => {
      const j = quienes.indexOf(quien);
      return (t, s, T0) => {
        const h = hace(t, s, T0), v = va(t), r = v - (j - 1), g = v - j;
        const recibe = j ? entre(r, 0.06, 0.34, 0.64, 0.94) : 0, da = j < n ? entre(g, 0.06, 0.34, 0.64, 0.94) : 0;
        const tiene = (j ? paso(0.64, 0.94, r) : 1) * (j < n ? 1 - paso(0.64, 0.94, g) : 1), aqui = tope(1.6 - Math.abs(g - 0.1)), vivo = paso(DESDE - 0.7, DESDE, ciclo(t + 6, VUELTA)[0]) * (1 - paso(VUELTA - 1, VUELTA, ciclo(t + 6, VUELTA)[0]));
        const [, alza, k] = h.manos[1];
        h.manos = [{ capas: [[BANDEJA, Math.max(tiene, da)], [RECIBE, recibe], [CRUZADA, da]] }, [COPA, alza, k]];
        // Los ojos van a la fuente; al recibirla, da las gracias con la cabeza.
        h.gira = mezcla(h.gira ?? 0, tope(g * 0.62, -0.7, 0.7), vivo * (0.35 + 0.65 * aqui));
        h.cielo = (h.cielo ?? 0) + 0.6 * Math.max(tiene, da, recibe);
        h.baja = (h.baja ?? 0) + vivo * (0.17 * entre(g, -0.1, 0.05, 0.12, 0.3) + 0.0612 * aqui);
        return h;
      };
    };
    /** Después de mover a los osos: la fuente va sobre la palma de quien la tiene y, al pasarla, entre las dos. */
    const remata = (t) => {
      const v = va(t), i = min(n - 1, floor(v)), k = paso(0.38, 0.62, v - i);
      manos[i].children[0].getWorldPosition(A);
      manos[i + 1].children[0].getWorldPosition(B);
      F.position.lerpVectors(A, B, k);
      F.position.z += 0.24; // la palma se queda debajo del borde cercano
      F.rotation.y = 0.5 * v;
      const alto = Math.max(apoyo(de[quienes[i]], 0, F.position, F.rotation.y), apoyo(de[quienes[i + 1]], 0, F.position, F.rotation.y));
      if (Number.isFinite(alto)) F.position.y = alto;
    };
    return { con, remata, fuente: F, manos };
  }

  /** Bajo el paraguas de alguien: se le arrima, saca la patita a coger gotas y se las mira. La otra, abajo: el palo queda entre las dos. */
  const bajoElParaguas = (t) => {
    const [u] = ciclo(t, 11), saca = entre(u, 2, 3, 6.6, 7.6), ve = entre(u, 7.2, 7.9, 9.4, 10.2);
    return { propio: true, manos: [null, { capas: [[V.junta, 1], [V.recibe, saca], [V.bandeja, ve]] }], ladea: 0.12 * (1 - saca), cielo: 0.4 * saca, baja: 0.7 * ve, gira: 0.3 * saca + 0.12 * ve, mece: 0.5 * sin(t * 1.3), brinca: u > 5 && u < 5.6 ? (u - 5) / 0.6 : 0 };
  };

  // ── En ronda ──
  /**
   * Un adulto y un pequeño: se abrazan, se toman de las dos manos, dan dos vueltas en el suelo con dos brinquitos del pequeño, se miran, se abrazan otra
   * vez y saluda cada uno por su lado. El adulto da las palmas por debajo y el pequeño las pone encima: las dos medidas salen de la talla de cada uno.
   */
  const RONDA = 38, SUELTA = 8, EMPIEZA = 10.2, PARA = 21.8, VUELVE = 23.2, BRINCOS = [14.6, 15.24], DICE = 31, VUELTAS = 2;
  /** Las manos del adulto, y lo que suben con el brinco del otro. */
  const DEBAJO = { en: [20, 31, 33], dedos: [-0.12, 0.1, 1], palma: [-0.1, 1, 0], polo: [40, 20, 2] }, SALTA = 15;
  const conBrinco = new Map(); // por talla, para que `gestos` calcule cada postura una sola vez
  function manosEnRonda(e, f) {
    const c = `${e.toFixed(4)} ${f.toFixed(4)}`;
    if (!conBrinco.has(c)) {
      const [x, y, z] = DEBAJO.en, alto = (y * e + 0.17 * (e / 0.0355) + 0.06) / f, encima = { en: [(x * e) / f, alto, 33], dedos: [-0.12, 0.05, 1], palma: [0.1, -1, 0], polo: [44, alto - 12, 2] };
      conBrinco.set(c, { encima, sube: { ...DEBAJO, en: [x, y + (SALTA * f) / e, z] }, aparte: z * e + 33 * f + 4.6 * (e + f) });
    }
    return conBrinco.get(c);
  }
  /** `alLado`: dónde está el pequeño en el abrazo. `quienes`: los dos osos, el grande y el pequeño. */
  function enRonda([x, z], alLado, quienes) {
    const PHI = atan2(...alLado), sx = sin(PHI), sz = cos(PHI), largo = Math.hypot(...alLado), abre = PARA - EMPIEZA, r = 1.6; // `r`: lo que tarda en arrancar y en parar
    /** Dónde van: el abrazo, de cara, las manos tomadas, el ángulo, el brinco y el saludo. */
    const va = (t) => {
      const [u] = ciclo(t, RONDA), w = tope(u - EMPIEZA, 0, abre), q = w < r ? (w * w) / (2 * r) : w > abre - r ? abre - r - ((abre - w) * (abre - w)) / (2 * r) : w - r / 2;
      const b = BRINCOS.find((c) => u >= c && u < c + 0.6);
      return { abrazo: 1 - paso(SUELTA, SUELTA + 1.2, u) * (1 - paso(VUELVE + 0.7, VUELVE + 2.2, u)), cara: paso(SUELTA + 0.2, SUELTA + 1.8, u) * (1 - paso(VUELVE, VUELVE + 1.7, u)), toman: paso(SUELTA + 1, SUELTA + 2.1, u) * (1 - paso(VUELVE - 0.5, VUELVE + 0.4, u)), gira: (2 * PI * VUELTAS * q) / (abre - r), corre: min(1, w / r, (abre - w) / r), brinca: b ? (u - b) / 0.6 : 0, dice: entre(u, DICE, DICE + 0.7, DICE + 4.6, DICE + 5.4) };
    };
    const pone = (s, t, lado) => {
      const [A, B] = quienes(), g = B.crecio, v = va(t), m = manosEnRonda(A.alto / 100, B.alto / 100), D = m.aparte, r1 = 0.42 * D, a = PHI + v.gira, mx = x + sx * (r1 - (D - largo * g) / 2), mz = z + sz * (r1 - (D - largo * g) / 2), R = lado > 0 ? -r1 : D - r1;
      const h = lado > 0 ? [x, z] : [x + alLado[0] * g, z + alLado[1] * g];
      s.obj.position.set(mezcla(h[0], mx + sin(a) * R, v.cara), PISO, mezcla(h[1], mz + cos(a) * R, v.cara));
      s.obj.rotation.set(0, lado > 0 ? mezcla(0.16, PHI, v.cara) + v.gira : mezcla(-0.2, PHI - PI, v.cara) + v.gira, 0);
      return { v, m, anda: 0.34 * v.corre + 0.16 * entre(v.cara, 0.05, 0.3, 0.7, 0.95), zanco: ((v.gira + v.cara) * Math.abs(R)) / (lado > 0 ? 1.15 : 0.85) };
    };
    const abrazo = (lado, v, t) => ({ propio: true, ladea: -0.13 * lado * v.abrazo, mece: 0.8 * v.abrazo * sin(t * 1.8), saluda: v.dice, brazo: -lado });
    return {
      grande: (t, s) => {
        const { v, m, anda, zanco } = pone(s, t, 1), sal = v.brinca ? sin(PI * tope(v.brinca / 0.76)) : 0;
        const mano = (a) => ({ capas: [[V.junta, 1], [a, v.abrazo], [DEBAJO, v.toman], [m.sube, v.toman * sal]] });
        return { ...abrazo(1, v, t), anda, zanco, manos: [mano(V.cruza), mano(V.rodea)], baja: 0.35 * v.cara };
      },
      chico: (t, s) => {
        const { v, m, anda, zanco } = pone(s, t, -1), mano = (a) => ({ capas: [[V.junta, 1], [a, v.abrazo], [m.encima, v.toman]] });
        return { ...abrazo(-1, v, t), anda, zanco, brinca: v.brinca, manos: [mano(V.rodea), mano(V.cruza)], cielo: 0.5 * v.cara };
      },
    };
  }
  return { pasaFuente, bajoElParaguas, enRonda };
}
