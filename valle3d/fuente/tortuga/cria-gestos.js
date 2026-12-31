// (844) Lo que hace la cría cuando se para frente al pueblo. Cada gesto dice cuántos segundos dura (`para`), cuánto se mueve mientras tanto por la ruta que la lleva al siguiente punto (`anda`) y cómo pone el cuerpo en cada
// segundo (`va`); `luego`, lo que sigue haciendo mientras nada. Sin dibujar nada: lo leen también las pruebas y los avisos de la tele. Todo entra y sale suave.
import { enElAire, GRANDE, SALTO } from './brincos.js';

const { PI, sin, cos, hypot, max, min, floor } = Math;
const tope = (v, a = 0, b = 1) => min(b, max(a, v)), paso = (a, b, v) => { const t = tope((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mezcla = (a, b, t) => a + (b - a) * t;
/** Entra de `a` a `b` y sale de `c` a `d`. */
export const rato = (w, a, b, c, d) => paso(a, b, w) * paso(d, c, w);
/** Un trecho de `largo` metros en `T` segundos: arranca y frena suave. [metros, qué tan recio va, de 0 a 1] */
export const trecho = (w, T, largo, a = 9) => { const u = tope(w, 0, T), v = largo / (T - a), m = u < a ? (v * u * u) / (2 * a) : u > T - a ? largo - (v * (T - u) ** 2) / (2 * a) : v * (u - a / 2); return [m, tope(min(u, T - u) / a)]; };
const QUIETA = () => [0, 0];

/** Los saltos del pez: cuándo sale, y a cuántos metros de donde ella empezó. El último le pasa por encima de la nariz. */
export const SALTOS = [[13, 16], [35, 26], [53, 36], [72, 30]], SALTA = 1.9;
/** El estornudo: dos, el segundo más chiquito. */
const ACHIS = [[34.3, 1], [45.2, 0.6]];
/** Cuánto la acompaña el delfín, desde que llega. */
export const DELFIN = { llega: 11, saluda: [15, 40], sigue: 66, seVa: 208, cada: 9.5 };
export const GAVIOTA = { llega: [7, 20], seVa: [98, 112] };

/** @type {Record<string, { para: number, anda: (w: number) => number[], sigue?: (w: number) => number, va: (w: number, n: number) => any, luego?: (w: number) => any }>} */
export const GESTOS = {
  // Se alza, saluda con las dos aletas, y luego busca a su mamá con los ojos.
  saluda: { para: 78, anda: QUIETA, va: (w) => ({ saluda: rato(w, 24, 28, 38, 42), ladea: rato(w, 10, 12.5, 16, 19) - rato(w, 45, 47.5, 51, 54), busca: rato(w, 55, 58, 63, 66) }) },
  // Se hunde de cabeza, nada por debajo y sale más allá, con su anillo de espuma.
  bucea: {
    para: 102, anda: (w) => trecho(w - 23, 26, 34, 7), sigue: (w) => rato(w, 18, 28, 42, 54),
    va: (w) => ({
      calla: paso(20, 26, w) * paso(54, 47, w), hunde: rato(w, 20, 26, 46, 51), asoma: rato(w, 46, 52, 70, 76), pica: rato(w, 18.5, 21.5, 23.5, 28) - 0.7 * rato(w, 42, 46, 48, 53), burbuja: max(rato(w, 20, 22, 27, 32), 0.5 * rato(w, 26, 30, 42, 46), 0.75 * rato(w, 42, 45, 49, 52)),
      ladea: rato(w, 10, 12, 14.5, 17), sacude: rato(w, 53, 54.2, 55.6, 58.5), busca: rato(w, 59, 61, 65, 68), aro: w < 36 ? tope((w - 21.5) / 7) : tope((w - 48) / 9),
    }),
  },
  // Se echa de espaldas a tomar el sol, con las aletas abiertas. Cierra los ojos, chapotea contenta y se da la vuelta.
  panza: { para: 112, anda: QUIETA, va: (w) => ({ panza: rato(w, 13, 22, 86, 95), cierra: rato(w, 28, 29.2, 48, 49) + rato(w, 70, 71.2, 79, 80), chapotea: rato(w, 54, 57, 65, 68), rie: rato(w, 24, 27, 82, 86), da: 0.5 * rato(w, 26, 50, 62, 84), sacude: rato(w, 96, 97.2, 98.6, 101), aro: w < 50 ? tope((w - 18.5) / 8) : tope((w - 91.5) / 8) }) },
  // Un pez salta delante de ella y se va detrás; el último le pasa por encima de la nariz, y se ríe.
  pez: {
    para: 124, anda: (w) => { let m = 0, va = 0; for (const [a, l] of [[21, 10], [38, 10], [56, 9]]) { const [q, k] = trecho(w - a, 13.5, l, 4.5); m += q; va = max(va, k); } return [m, va * 0.9]; }, sigue: (w) => rato(w, 12.5, 24, 84, 96),
    va: (w) => { let k = 0, u = 0; for (const [t] of SALTOS) { k = max(k, rato(w, t - 1.2, t + 0.8, t + SALTA + 1.5, t + SALTA + 4)); u = max(u, rato(w, t, t + 0.9, t + 1.2, t + 3)); } return { visita: 'pez', ve: k, abre: 0.5 * rato(w, 71.6, 72.6, 74.2, 76) + 0.22 * u, rie: rato(w, 76, 78, 104, 108), sacude: rato(w, 75, 76.2, 77.4, 80), ladea: rato(w, 27, 29.5, 31.5, 34) - rato(w, 46, 48.5, 50.5, 53) }; },
  },
  // Se queda con los ojos a flor de agua, coge aire… y estornuda. Dos veces.
  estornuda: {
    para: 88, anda: QUIETA,
    va: (w, t0) => { let abre = 0, sube = 0, achis = 0, cierra = 0, rocio = null; for (const [t, f] of ACHIS) { abre = max(abre, f * 0.5 * rato(w, t - 3.4, t - 0.9, t - 0.15, t + 0.12)); sube = max(sube, f * rato(w, t - 3.4, t - 0.7, t - 0.2, t + 0.1)); achis = max(achis, f * rato(w, t - 0.12, t + 0.22, t + 0.5, t + 2.4)); cierra = max(cierra, rato(w, t - 1.6, t - 0.3, t + 0.7, t + 1.5)); if (w >= t && w < t + 6) rocio = [t0 + t, f]; }
      return { asoma: 0.95 * rato(w, 10, 16, 25, 30), abre, alza: 0.5 * sube, achis, cierra, rocio, sacude: 0.8 * rato(w, 48, 49.2, 50.6, 53.5), rie: rato(w, 54, 56, 62, 65), ladea: rato(w, 37.5, 39.5, 41, 43) }; },
  },
  // Se queda dormida y la corriente se la lleva despacito, dando vuelta. Se despierta con un bostezo.
  dormita: { para: 120, anda: (w) => [10 * paso(22, 96, w), 0], va: (w) => ({ duerme: rato(w, 10, 21, 88, 96), da: 0.8 * paso(20, 88, w), abre: 0.75 * rato(w, 97, 99.6, 101.2, 103.6), alza: 0.3 * rato(w, 96.5, 99.6, 101.2, 104), cierra: rato(w, 97.6, 99.2, 101.8, 103.4), sacude: 0.7 * rato(w, 104, 105, 106, 108) }) },
  // Un delfín saca la cabeza a saludarla, y se van juntos.
  delfin: { para: 66, anda: QUIETA, va: (w) => ({ visita: 'delfin', ve: rato(w, 11, 13.5, 58, 66), saluda: 0.8 * rato(w, 24, 28, 35, 39), rie: rato(w, 14, 16, 60, 64), ladea: 0.8 * rato(w, 42, 44.5, 49, 52) }), luego: (w) => ({ visita: 'delfin', ve: 0.8 * rato(w, 68, 71, 200, 206), rie: 0.8 * rato(w, 68, 71, 200, 206) }) },
  // Una gaviota se le para en el caparazón. Ella la busca con los ojos y no se mueve, para que no se vaya.
  gaviota: { para: 122, anda: QUIETA, va: (w) => ({ visita: 'gaviota', ve: max(rato(w, 9, 12, 26, 30), rato(w, 42, 45, 56, 60), rato(w, 95, 98, 108, 112)), rie: max(rato(w, 21, 23, 30, 33), rato(w, 100, 102, 108, 111)), abre: 0.2 * rato(w, 43, 45, 50, 53), ladea: 0.7 * rato(w, 66, 69, 76, 79), sacude: 0.25 * rato(w, 96, 97, 98, 99.5) }) },
  // De noche levanta la cara a las estrellas.
  estrellas: { para: 104, anda: QUIETA, va: (w) => ({ alza: rato(w, 12, 19, 74, 82), rie: 0.8 * rato(w, 20, 24, 70, 76), ladea: rato(w, 34, 37, 43, 46) - rato(w, 54, 57, 63, 66) }) },
};

/** Dónde anda el pez a los `w` segundos del gesto: [x, y, z, rumbo, cabeceo], o nada. `R`, la vuelta en curso. */
export function elPez(w, R, agua) {
  for (const [i, [t, m]] of SALTOS.entries()) {
    const u = (w - t) / SALTA; if (u < -0.02 || u > 1.02) continue;
    // Los tres primeros, por delante y de lado; el último, de su izquierda a su derecha, por encima de la nariz.
    const h = R.v.hacia(m), [x, z] = R.v.en(m), ultimo = i === 3, a = ultimo ? h - PI / 2 : h + (i % 2 ? -0.7 : 0.7), L = ultimo ? 11 : 5.5, alto = ultimo ? 6.6 : 3.6, k = u - 0.5;
    const [cx, cz] = ultimo ? [R.v.en(29)[0] + sin(R.v.hacia(29)) * 9.6, R.v.en(29)[1] + cos(R.v.hacia(29)) * 9.6] : [x, z];
    return [cx + sin(a) * L * k, agua - 0.7 + (alto + 0.7) * (1 - 4 * k * k), cz + cos(a) * L * k, a, Math.atan2(-8 * k * (alto + 0.7), L)];
  }
  return null;
}
/** Y el delfín: [x, y, z, rumbo, cabeceo, cuánto se arquea]. `m`, a cuántos metros de la ruta va ella; `q`, dónde está. */
export function elDelfin(w, R, q, m, agua) {
  const { llega, saluda: [a, b], sigue, seVa } = DELFIN, l = R.l ? -1 : 1; if (w < llega || w > seVa + 4) return null;
  // Saca la cabeza a su lado, se yergue y le dice que sí.
  if (w < sigue - 8) { const h = q.ry + l * 0.72, D = 13.6, s = rato(w, a - 2, a + 1.5, b, b + 3.5); if (s < 0.001) return null; return [q.x + sin(h) * D, agua - 5.4 + 5.5 * s + 0.12 * sin(w * 1.9), q.z + cos(h) * D, h + PI, 1.12 + 0.14 * sin(w * 3.1) * rato(w, a + 3, a + 5, b - 3, b), -0.16 * s]; }
  // Luego van juntos: entre brinco y brinco va por debajo y la espera. El último es más alto.
  const e = brincoDe(w); if (!e) return null;
  const h = R.v.hacia(m), [x, z] = R.v.en(m), [s, y, p, arq] = enElAire(e.S, e.u); return [x + cos(h) * 14.5 * l + sin(h) * (s + 5), agua + y, z - sin(h) * 14.5 * l + cos(h) * (s + 5), h, p, arq];
}
/** En qué salto va: cuál es y a cuánto de él. */
export function brincoDe(w) { const { sigue, seVa, cada } = DELFIN, e = w - sigue - 4, i = floor(e / cada), S = w > seVa - cada ? GRANDE : SALTO, u = (e - i * cada) / S.T; return e < 0 || u > 1 || w > seVa + 4 ? null : { S, u, t: sigue + 4 + i * cada }; }
/** La gaviota: baja del cielo, se queda en el lomo y se va. `[p, vuela, w]`: `p`, 0 en el lomo y 1 en el cielo; `vuela`, si lleva las alas abiertas. */
export function laGaviota(w) { const { llega: [a, b], seVa: [c, d] } = GAVIOTA; if (w < a || w > d) return null; const viene = w < (b + c) / 2, p = viene ? 1 - paso(a, b, w) * (2 - paso(a, b, w)) : paso(c, d, w) ** 1.3; return { p, viene, vuela: viene ? paso(b + 0.7, b - 0.4, w) : paso(c - 0.5, c + 0.3, w), w }; }
export { hypot, mezcla, paso, tope };
