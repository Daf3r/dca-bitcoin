// (601) La banda de la rockola: cuatro piezas compuestas para el valle, escritas nota por nota, y los instrumentos que faltaban (la marimba, el
// acordeón, la flauta, el bajo y el güiro). Se pide al poner una canción. Las cuerdas, los golpes y el pito son los de orquesta.js.
import { CANCIONES, duraCancion } from './rockola.js';

/** Las palmas del final, en segundos: la canción acaba y la plaza aplaude. */
export const APLAUSO = 3.4;

// ── Las partituras ──
// Un acorde es una lista de semitonos desde la tónica. Una melodía, un compás por renglón: [en qué golpe, qué nota, cuánto dura].
/** @typedef {[number, number, number][]} Compas */
const CUMBIA = {
  raiz: 220, ac: { a: [0, 3, 7], e: [-5, -1, 2, 5], d: [-7, -4, 0] }, bajo: { a: [-24, -17], e: [-29, -22], d: [-19, -12] },
  /** @type {Compas[]} */ A: [
    [[0, 7, 0.5], [0.5, 7, 0.5], [1, 12, 1], [2, 10, 0.5], [2.5, 7, 0.5], [3, 3, 0.5], [3.5, 5, 0.5]], [[0, 7, 1.5], [2.5, 7, 0.5], [3, 5, 0.5], [3.5, 3, 0.5]],
    [[0, 2, 1], [1, 5, 0.5], [1.5, 2, 0.5], [2, -1, 1], [3, 2, 0.5], [3.5, 3, 0.5]], [[0, 5, 1.5], [2.5, 5, 0.5], [3, 7, 0.5], [3.5, 8, 0.5]],
    [[0, 7, 1], [1, 5, 0.5], [1.5, 2, 0.5], [2, 7, 1], [3, 5, 0.5], [3.5, 2, 0.5]], [[0, -1, 1], [1, 2, 0.5], [1.5, 5, 0.5], [2, 8, 1], [3, 7, 0.5], [3.5, 5, 0.5]],
    [[0, 3, 1], [1, 0, 0.5], [1.5, 3, 0.5], [2, 7, 1], [3, 3, 0.5], [3.5, 2, 0.5]], [[0, 0, 2]],
  ],
  /** @type {Compas[]} */ B: [
    [[0, 12, 1.5], [1.5, 8, 0.5], [2, 5, 1], [3, 8, 0.5], [3.5, 12, 0.5]], [[0, 7, 1.5], [1.5, 3, 0.5], [2, 0, 1], [3, 3, 0.5], [3.5, 7, 0.5]],
    [[0, 5, 1], [1, 2, 0.5], [1.5, -1, 0.5], [2, 2, 1], [3, 5, 0.5], [3.5, 8, 0.5]], [[0, 7, 1], [1, 3, 0.5], [1.5, 2, 0.5], [2, 0, 1.6]],
  ],
  va: 'aa' + 'aaeeeeaa' + 'daea' + 'aaeeeeaa' + 'ea',
};
const VALS = {
  raiz: 196, ac: { g: [0, 4, 7], s: [0, 4, 10], d: [-5, -1, 5], c: [-3, 0, 5], e: [-3, 0, 4], a: [-3, 2, 5] }, bajo: { g: [-12, -5], s: [-12, -5], d: [-17, -10], c: [-19, -12], e: [-15, -8], a: [-10, -17] },
  /** @type {Compas[]} */ A: [
    [[0, 4, 2], [2, 7, 1]], [[0, 12, 2], [2, 11, 1]], [[0, 9, 1], [1, 7, 1], [2, 5, 1]], [[0, 2, 2], [2, 5, 1]], [[0, 11, 2], [2, 9, 1]], [[0, 7, 2], [2, 5, 1]], [[0, 4, 1], [1, 5, 1], [2, 4, 1]], [[0, 7, 3]],
    [[0, 4, 2], [2, 7, 1]], [[0, 12, 2], [2, 10, 1]], [[0, 9, 2], [2, 12, 1]], [[0, 17, 3]], [[0, 16, 1], [1, 14, 1], [2, 12, 1]], [[0, 9, 1], [1, 11, 1], [2, 14, 1]], [[0, 12, 3]], [[0, 7, 1], [1, 4, 1], [2, 2, 1]],
  ],
  /** @type {Compas[]} */ B: [
    [[0, 16, 2], [2, 12, 1]], [[0, 14, 1], [1, 12, 1], [2, 9, 1]], [[0, 11, 2], [2, 14, 1]], [[0, 12, 3]], [[0, 9, 1], [1, 11, 1], [2, 12, 1]], [[0, 14, 2], [2, 9, 1]], [[0, 11, 1], [1, 9, 1], [2, 7, 1]], [[0, 5, 1], [1, 2, 2]],
  ],
  va: 'ggdd' + 'ggddddggggccgdgg'.replace(/^(.{9})g/, '$1s') + 'eadgeadd' + 'ggddddggggccgdgg'.replace(/^(.{9})g/, '$1s') + 'cdgg',
};
const TREN = {
  raiz: 261.63, ac: { c: [0, 4, 7], f: [0, 5, 9], g: [-1, 2, 5] }, bajo: { c: [-24, -17], f: [-19, -24], g: [-17, -22] },
  /** @type {Compas[]} */ A: [
    [[0, 7, 0.5], [0.5, 7, 0.5], [1, 9, 0.5], [1.5, 7, 0.5], [2, 4, 1], [3, 0, 1]], [[0, 4, 0.5], [0.5, 4, 0.5], [1, 5, 0.5], [1.5, 4, 0.5], [2, 0, 1.5]],
    [[0, 9, 0.5], [0.5, 9, 0.5], [1, 12, 0.5], [1.5, 9, 0.5], [2, 5, 1], [3, 9, 1]], [[0, 7, 1.5], [1.5, 4, 0.5], [2, 7, 1.5]],
    [[0, 9, 0.5], [0.5, 12, 0.5], [1, 9, 0.5], [1.5, 5, 0.5], [2, 9, 1], [3, 12, 1]], [[0, 7, 0.5], [0.5, 9, 0.5], [1, 7, 0.5], [1.5, 4, 0.5], [2, 0, 1], [3, 4, 1]],
    [[0, 2, 0.5], [0.5, 4, 0.5], [1, 5, 0.5], [1.5, 7, 0.5], [2, 11, 1], [3, 7, 1]], [[0, 12, 1], [1, 7, 0.5], [1.5, 11, 0.5], [2, 12, 1.5]],
  ],
  /** @type {Compas[]} */ B: [
    [[0, 14, 1], [1, 11, 0.5], [1.5, 7, 0.5], [2, 11, 1], [3, 14, 1]], [[0, 12, 0.5], [0.5, 14, 0.5], [1, 12, 0.5], [1.5, 7, 0.5], [2, 4, 1.5]],
    [[0, 5, 0.5], [0.5, 7, 0.5], [1, 11, 0.5], [1.5, 7, 0.5], [2, 5, 1], [3, 2, 1]], [[0, 4, 1], [1, 7, 1], [2, 12, 1.5]],
  ],
  va: 'cc' + 'ccfcfcgc' + 'gcgc' + 'ccfcfcgc' + 'gc',
};
// En seis por ocho: aquí el tiempo de cada nota va en corcheas, tres por golpe.
const RONDA = {
  raiz: 293.66, ac: { d: [0, 4, 7], g: [0, 5, 9], a: [-1, 2, 7] }, bajo: { d: [-24, -17], g: [-19, -24], a: [-17, -22] },
  /** @type {Compas[]} */ A: [
    [[0, 7, 1], [1, 4, 1], [2, 7, 1], [3, 12, 2], [5, 9, 1]], [[0, 9, 1], [1, 5, 1], [2, 9, 1], [3, 12, 3]], [[0, 7, 1], [1, 9, 1], [2, 7, 1], [3, 4, 2], [5, 0, 1]], [[0, 2, 1], [1, 4, 1], [2, 5, 1], [3, 7, 3]],
    [[0, 7, 1], [1, 4, 1], [2, 7, 1], [3, 12, 2], [5, 9, 1]], [[0, 9, 1], [1, 12, 1], [2, 9, 1], [3, 5, 2], [5, 9, 1]], [[0, 11, 1], [1, 9, 1], [2, 7, 1], [3, 5, 1], [4, 4, 1], [5, 2, 1]], [[0, 0, 2], [2, 4, 1], [3, 0, 3]],
  ],
  /** @type {Compas[]} */ B: [
    [[0, 12, 2], [2, 9, 1], [3, 5, 2], [5, 9, 1]], [[0, 7, 2], [2, 4, 1], [3, 7, 3]], [[0, 5, 2], [2, 2, 1], [3, 5, 2], [5, 7, 1]], [[0, 4, 2], [2, 7, 1], [3, 12, 3]],
    [[0, 12, 1], [1, 9, 1], [2, 12, 1], [3, 14, 2], [5, 12, 1]], [[0, 9, 1], [1, 7, 1], [2, 4, 1], [3, 7, 3]], [[0, 2, 1], [1, 5, 1], [2, 2, 1], [3, 7, 2], [5, 5, 1]], [[0, 11, 3], [3, 9, 1], [4, 7, 1], [5, 5, 1]],
  ],
  va: 'ddad' + 'dgdadgad'.repeat(2) + 'gdadgdaa' + 'dgdadgad'.repeat(2) + 'gdad',
};

/** Todas las notas de una canción, en orden: [golpe, instrumento, nota en semitonos, cuánto dura en golpes, fuerza]. */
export function partitura(id) {
  /** @type {[number, string, number, number, number][]} */ const L = [], n = (b, q, s, d, v) => L.push([b, q, s, d, v]);
  const { por, compases } = CANCIONES[id];
  /** Un trozo de melodía a partir del compás `c`. `k`: cuánto vale en golpes una unidad de la partitura. */
  const canta = (trozo, c, q, v, k = 1, sube = 12) => trozo.forEach((l, i) => l.forEach(([b, s, d]) => n((c + i) * por + b * k, q, s + sube, d * k * 0.94, v * (b === 0 ? 1.08 : 1))));
  /** La segunda voz: la nota del acorde que queda justo debajo. */
  const segunda = (P, trozo, c, q, v, k = 1, sube = 12) => trozo.forEach((l, i) => l.forEach(([b, s, d]) => { const ac = P.ac[P.va[c + i]], bajo = [...ac, ...ac.map((x) => x + 12), ...ac.map((x) => x - 12)].filter((x) => x < s - 2).sort((x, y) => y - x)[0]; if (bajo !== undefined) n((c + i) * por + b * k, q, bajo + sube, d * k * 0.9, v); }));
  if (id === 'cumbia') {
    const P = CUMBIA;
    for (let c = 0; c < compases; c++) {
      const a = P.ac[P.va[c]], [r, q] = P.bajo[P.va[c]], o = c * 4, fin = c === compases - 1;
      n(o, 'bajo', r, 1.4, 0.95);
      if (fin) { a.forEach((s, i) => n(o + i * 0.03, 'guitarra', s, 3, 0.4)); n(o, 'caja', 0, 0.3, 1); n(o, 'marimba', 12, 1, 0.7); break; }
      n(o + 2, 'bajo', q, 0.8, 0.8); n(o + 3, 'bajo', r, 0.8, 0.75);
      for (let g = 0; g < 4; g++) {
        n(o + g, 'guiro', 0, 0.34, 0.8); n(o + g + 0.5, 'guiro', 0, 0.12, 0.5); n(o + g + 0.75, 'guiro', 0, 0.12, 0.6);
        a.slice(-3).forEach((s, i) => n(o + g + 0.5 + i * 0.012, 'guitarra', s, 0.16, 0.34));
      }
      n(o + 1, 'caja', 0, 0.3, 0.55); n(o + 3, 'caja', 0, 0.3, 0.6); n(o + 3.5, 'caja', 5, 0.25, 0.42);
    }
    canta(P.A, 2, 'marimba', 0.62); canta(P.B, 10, 'acordeon', 0.42); segunda(P, P.B, 10, 'acordeon', 0.24); canta(P.A, 14, 'acordeon', 0.4); canta(P.A, 14, 'marimba', 0.36); segunda(P, P.A, 14, 'marimba', 0.32);
    [0, 3, 7, 12].forEach((s, i) => n(4 + i * 0.5, 'marimba', s, 0.4, 0.4)); [12, 7, 3, 0].forEach((s, i) => n(6 + i * 0.5, 'marimba', s, 0.4, 0.4));
  } else if (id === 'vals') {
    const P = VALS;
    for (let c = 0; c < compases; c++) {
      const a = P.ac[P.va[c]], [r, q] = P.bajo[P.va[c]], o = c * 3, fin = c === compases - 1;
      if (fin) { n(o, 'bajo', r, 2.6, 0.7); a.forEach((s, i) => n(o + i * 0.09, 'guitarra', s, 3, 0.4)); n(o, 'acordeon', 12, 2.4, 0.3); break; }
      n(o, 'bajo', c % 2 ? q : r, 1.6, 0.8);
      for (const g of [1, 2]) a.forEach((s, i) => n(o + g + i * 0.014, 'guitarra', s, 0.5, g === 1 ? 0.33 : 0.27));
      // Las olitas de la laguna: la marimba sube por el acorde.
      if (c >= 28 || c < 4) [0, 1, 2, 1, 2, 1].forEach((k, i) => n(o + i * 0.5, 'marimba', a[k] + (i === 2 || i === 4 ? 12 : 0), 0.4, 0.2));
    }
    canta(P.A, 4, 'acordeon', 0.42); canta(P.B, 20, 'flauta', 0.42); canta(P.A, 28, 'acordeon', 0.36); canta(P.A, 28, 'flauta', 0.24, 1, 12); segunda(P, P.A, 28, 'acordeon', 0.18); n(44 * 3, 'acordeon', 17, 2.8, 0.34); n(45 * 3, 'acordeon', 14, 2.8, 0.34); n(46 * 3, 'acordeon', 12, 2.6, 0.36);
  } else if (id === 'tren') {
    const P = TREN;
    for (let c = 0; c < compases; c++) {
      const a = P.ac[P.va[c]], [r, q] = P.bajo[P.va[c]], o = c * 4, fin = c === compases - 1, entra = c < 2 ? 0.45 + 0.25 * c : 1;
      if (fin) { n(o, 'bajo', r, 1.2, 0.95); a.forEach((s, i) => n(o + i * 0.03, 'guitarra', s, 2.4, 0.42)); n(o, 'caja', 0, 0.3, 0.9); n(o + 1, 'pito', 0, 1.6, 0.5); break; }
      for (let g = 0; g < 4; g++) {
        if (c > 0) n(o + g, 'bajo', g % 2 ? q : r, 0.7, 0.85);
        if (c > 1) a.forEach((s, i) => n(o + g + 0.5 + i * 0.01, 'guitarra', s, 0.2, 0.34));
        // Chucu-chucu: las escobillas, en semicorcheas.
        [0.75, 0.3, 1, 0.36].forEach((v, i) => n(o + g + i * 0.25, 'escoba', 0, 0.14, v * entra));
      }
      // El pito cae donde el primero de la fila lo jala: el cuarto compás de cada vuelta.
      if (c % 4 === 3) n(o, 'pito', 0, 1.7, 0.5);
    }
    canta(P.A, 2, 'marimba', 0.62); canta(P.B, 10, 'flauta', 0.44); segunda(P, P.B, 10, 'marimba', 0.32); canta(P.A, 14, 'marimba', 0.5); segunda(P, P.A, 14, 'marimba', 0.36); canta(P.A, 14, 'flauta', 0.26);
  } else {
    const P = RONDA, k = 1 / 3;
    for (let c = 0; c < compases; c++) {
      const a = P.ac[P.va[c]], [r, q] = P.bajo[P.va[c]], o = c * 2, fin = c === compases - 1;
      if (fin) { n(o, 'bajo', r, 1.4, 0.9); a.forEach((s, i) => n(o + i * 0.03, 'guitarra', s, 2, 0.42)); n(o, 'palmas', 0, 0.1, 0.9); n(o, 'marimba', 12, 1, 0.6); break; }
      n(o, 'bajo', r, 0.8, 0.85); n(o + 1, 'bajo', q, 0.8, 0.72);
      for (const g of [0, 1]) { a.forEach((s, i) => n(o + g + 2 * k + i * 0.012, 'guitarra', s, 0.24, 0.32)); a.forEach((s, i) => n(o + g + i * 0.012, 'guitarra', s, 0.3, 0.2)); if (c > 1) n(o + g, 'palmas', 0, 0.1, g ? 0.8 : 0.55); }
    }
    const A2 = [...P.A, ...P.A];
    canta(A2, 4, 'flauta', 0.44, k); canta(P.B, 20, 'marimba', 0.58, k); segunda(P, P.B, 20, 'marimba', 0.32, k); canta(A2, 28, 'flauta', 0.36, k); canta(A2, 28, 'marimba', 0.3, k); segunda(P, A2, 28, 'acordeon', 0.15, k);
    canta([P.A[6], P.A[7]], 44, 'flauta', 0.4, k);
  }
  return L.filter(([b]) => b < por * compases).sort((x, y) => x[0] - y[0]);
}

/**
 * La banda: toca `id` desde el segundo `t0`. `avanza(hasta)` escribe lo que suena hasta ahí; `para()` la apaga en un suspiro.
 * @param {any} v las voces de la orquesta @param {string} id @param {number} t0
 */
export function banda(v, id, t0) {
  const { c, tono, soplo, cuerda, silbato, gan, filtro, pasa, nota } = v, { bpm } = CANCIONES[id], raiz = { cumbia: CUMBIA, vals: VALS, tren: TREN, ronda: RONDA }[id].raiz, G = 60 / bpm, L = partitura(id), dura = duraCancion(id);
  const sale = gan(0.18), caja = filtro('lowpass', 2600, 0.5);
  pasa(sale, v.bus); pasa(sale, gan(0.2), v.eco); pasa(caja, sale);
  /** Una nota sostenida, con su ataque, su vibrato y su final. */
  const larga = (t, hz, d, vol, { ondas, corte, ataca = 0.03, vibra = 0 }) => {
    const g = c.createGain(), f = filtro('lowpass', corte, 0.6), fin = t + Math.max(ataca * 1.5, d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataca); g.gain.setValueAtTime(vol * 0.92, Math.max(t + ataca, fin - 0.04)); g.gain.linearRampToValueAtTime(0, fin + 0.05);
    for (const [tipo, x, k] of ondas) {
      const o = c.createOscillator(), a = gan(k);
      o.type = tipo; o.frequency.value = hz * x;
      if (vibra) { const l = c.createOscillator(), p = gan(0); l.frequency.value = 5.2; p.gain.setValueAtTime(0, t); p.gain.linearRampToValueAtTime(hz * x * vibra, t + Math.min(0.35, d)); pasa(l, p).connect(o.frequency); l.start(t); l.stop(fin + 0.07); }
      pasa(o, a, f); o.start(t); o.stop(fin + 0.07);
    }
    pasa(f, g, sale);
  };
  /** @type {Record<string, (t: number, s: number, d: number, k: number) => void>} */
  const TOCA = {
    guitarra: (t, s, d, k) => cuerda(caja, t, nota(raiz, s), k * 0.9, d < 1.2 ? d * G : 0),
    bajo: (t, s, d, k) => { const hz = nota(raiz, s); tono(sale, t, hz, hz * 0.998, Math.max(0.3, d * G * 1.5), k * 0.95, { tipo: 'triangle', sube: 0.012 }); tono(sale, t, hz * 2, hz * 2, 0.22, k * 0.22, { sube: 0.006 }); },
    marimba: (t, s, _d, k) => { const hz = nota(raiz, s); tono(sale, t, hz, hz, 0.62, k, { sube: 0.004 }); tono(sale, t, hz * 3.98, hz * 3.98, 0.13, k * 0.24, { sube: 0.002 }); soplo(sale, t, 'bandpass', 1500, 1.4, 0.02, k * 0.1, { sube: 0.002 }); },
    acordeon: (t, s, d, k) => larga(t, nota(raiz, s), d * G, k * 0.5, { ondas: [['sawtooth', 1, 0.4], ['sawtooth', 1.006, 0.32], ['square', 0.5, 0.1]], corte: 2300, ataca: 0.035 }),
    flauta: (t, s, d, k) => { larga(t, nota(raiz, s), d * G, k * 0.72, { ondas: [['sine', 1, 0.8], ['triangle', 2, 0.12]], corte: 4200, ataca: 0.045, vibra: 0.006 }); soplo(sale, t, 'bandpass', 2600, 1.2, 0.05, k * 0.09, { sube: 0.01 }); },
    guiro: (t, _s, d, k) => { const m = d > 0.2 ? 5 : 2; for (let i = 0; i < m; i++) soplo(sale, t + i * 0.021, 'bandpass', 3900 + i * 160, 2.4, 0.016, k * 0.3, { sube: 0.002 }); },
    caja: (t, s, _d, k) => { const hz = nota(112, s); tono(sale, t, hz, hz * 0.52, 0.24, k * 0.85, { sube: 0.005 }); soplo(sale, t, 'lowpass', 900, 0.6, 0.03, k * 0.4, { sube: 0.002 }); },
    escoba: (t, _s, _d, k) => soplo(sale, t, 'bandpass', 3000, 0.7, 0.05, k * 0.36, { sube: 0.008 }),
    palmas: (t, _s, _d, k) => { for (const [e, q] of [[0, 1], [0.011, 0.8], [0.023, 0.55]]) soplo(sale, t + e, 'bandpass', 1350, 1.1, 0.045, k * q * 0.9, { sube: 0.002 }); },
    pito: (t, _s, _d, k) => silbato(sale, t, k * 1.5),
  };
  let i = 0, aplaude = 0, callada = false;
  return {
    id, dura,
    /** Los segundos que lleva. */
    va: () => c.currentTime - t0,
    get acabo() { return callada || c.currentTime > t0 + dura + APLAUSO; },
    avanza(hasta) {
      if (callada) return;
      for (; i < L.length && t0 + L[i][0] * G < hasta; i++) { const [b, q, s, d, k] = L[i], t = t0 + b * G; if (t > c.currentTime - 0.05) TOCA[q](Math.max(t, c.currentTime + 0.002), s, d, k); }
      // Las palmas de la plaza: muchas manos, cada una a su aire, que se van apagando.
      for (; aplaude < 52 && t0 + dura + (aplaude / 52) * APLAUSO < hasta; aplaude++) { const u = aplaude / 52, t = t0 + dura - 0.3 + u * APLAUSO + ((aplaude * 0.618) % 1) * 0.07; if (t > c.currentTime) TOCA.palmas(t, 0, 0, 0.3 * (1 - u) ** 0.7 * (0.6 + 0.4 * ((aplaude * 0.37) % 1))); }
    },
    para() { if (callada) return; callada = true; sale.gain.setTargetAtTime(0, c.currentTime, 0.12); setTimeout(() => sale.disconnect(), 900); },
  };
}
