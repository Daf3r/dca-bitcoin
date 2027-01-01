// (941) Lo que hace el pueblo mientras los cinco están en lo suyo en la plaza: quien estorbaba se corre, y hay quien mira, aplaude o hace algo con ellos. Quien no se nombra sigue en lo de siempre.
import { TOMA as V } from './gestos.js';
import { vecinosEn } from './plaza-lugares.js';
import { empezo, TOCA, vuelta } from './plaza-reloj.js';
import { paso } from './util.js';

const { floor, sin } = Math, ciclo = (t, c) => t - floor(t / c) * c, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
/** Aplaude a ratos y, entre uno y otro, mira con las patitas juntas. */
const aplaude = (r, f = 0, gira = 0) => (t) => { const k = empezo(r, t) * entre(ciclo(t + f * 3, 9), 0.4, 1, 5.4, 6.4), p = { capas: [[V.junta, 1], [[V.junta, V.abre, 0.24 + 0.24 * sin(t * 7.2 + f)], k]] }; return { manos: [p, p], mece: (0.25 + 0.3 * k) * sin(t * 1.3 + f), gira: gira + 0.12 * sin(t * 0.6 + f), cielo: 0.08 * k }; };
/** Se asoma a ver y, del gusto, brinca. */
const curiosea = (r, f = 0, gira = 0) => (t) => { const u = ciclo(t + f, 8), k = empezo(r, t) * entre(u, 0.4, 1.3, 4.6, 5.3); return { manos: [V.junta, V.junta], baja: 0.1 + 0.25 * k, gira, mece: 0.4 * sin(t * 1.4 + f), brinca: u > 5.8 && u < 7.04 && empezo(r, t - u + 5.8) === 1 ? ((u - 5.8) % 0.62) / 0.62 : 0 }; };
/** Sin hacer ruido: se asoma despacio, con las patitas juntas, y a ratos se tapa la boca. */
const callados = (f = 0) => (t) => { const k = entre(ciclo(t + f, 13), 6, 7, 10, 11); return { manos: [V.junta, { capas: [[V.junta, 1], [V.boca, k]] }], baja: 0.15 + 0.12 * sin(t * 0.7 + f), mece: 0.2 * sin(t * 0.9 + f), gira: 0.1 * sin(t * 0.5 + f), brinca: 0 }; };
/** Baila en su sitio, con el compás de la serenata; cuando se acaba, aplaude. */
const baila = (f = 0, cuanto = 1) => (t) => { const u = vuelta('serenata', t), k = u < 0 ? 0 : entre(u, 3, 5, TOCA.fin, TOCA.fin + 0.8), p = [V.junta, V.abre, empezo('serenata', t) * (0.24 + 0.24 * sin(t * 7.2 + f))]; return { manos: [0, 1].map((i) => ({ capas: [[p, 1 - k], [{ ...V.alas, en: [V.alas.en[0] - 6, V.alas.en[1] - 6 + 5 * sin(t * 2.8 + f + i * 3), V.alas.en[2] + 10] }, k]] })), mece: 1.1 * cuanto * k * sin(t * 2.8 + f) + 0.2 * sin(t * 1.2), gira: 0.35 * k * sin(t * 1.4 + f), brinca: 0 }; };

/** El músico, con su guitarra de siempre. */
const toca = (t) => ({ toca: 1, mece: 0.7 * sin(t * 1.6) });

/** Qué hace cada quien en cada actividad; dónde, en plaza-lugares.js (`VECINOS`). */
const HACEN = {
  flota: { osezna: curiosea('flota', 0), osezno: curiosea('flota', 3.1), cartero: aplaude('flota', 2, -0.3) },
  rayuela: { panadera: aplaude('rayuela', 1.3), abuela: aplaude('rayuela', 0.7), osezna: curiosea('rayuela', 0), osezno: curiosea('rayuela', 3.1), cartero: aplaude('rayuela', 2, -0.3), musico: toca },
  tina: { panadera: aplaude('tina', 1.3), abuela: aplaude('tina', 0), osezna: curiosea('tina', 0), osezno: curiosea('tina', 3.1), cartero: aplaude('tina', 2, -0.4), musico: toca },
  patita: { panadera: aplaude('patita', 1.3, -0.1), osezna: curiosea('patita', 0), osezno: curiosea('patita', 3.1), cartero: aplaude('patita', 2, -0.3), musico: toca },
  arrullo: { abuela: callados(7), osezna: callados(0), osezno: callados(2.6), cartero: callados(5), musico: (t) => ({ toca: 1, mece: 0.4 * sin(t * 0.9) }) },
  serenata: {
    musico: (t) => { const u = vuelta('serenata', t), k = u < 0 ? 1 : 1 - entre(u, TOCA.fin, TOCA.fin + 0.3, 45, 46); return { toca: k > 0.5 ? 1 : 0, mece: (0.3 + 0.6 * k) * sin(t * 2.8), cielo: 0.1 * k }; },
    panadera: baila(3.2, 0.6), abuela: baila(0), cartero: baila(1.6, 0.4), osezna: baila(0.8), osezno: baila(2.4),
  },
};

/** @param {any} op las manos del motor (momentos.js: `suma`) */
export const guiones = ({ hoy }) => Object.fromEntries(Object.entries(HACEN).map(([r, hacen]) => [r, () => ({ ...(r === 'serenata' && { alJuntarse: true }), estan: Object.fromEntries(Object.entries(vecinosEn(r, String(hoy().hoy)) ?? {}).map(([q, donde]) => [q, [...donde, hacen[q]]])) })]));
