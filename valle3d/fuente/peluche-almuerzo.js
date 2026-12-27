// (761) El almuerzo de los cinco, de 12:20 a 13:30, visto desde Puppy: sale de detrás de las casas con la charola, le echa a cada quien su pupusa en el plato (no alcanza: se las lanza), se sube al banquito de la cabecera y come con
// ellos. Cada tanto va por más. Con él llega el más chico (peque-dia.js), que se sienta en la otra cabecera. Aquí está la cuenta de ese rato; no se dibuja nada. Si el archivo llega con el almuerzo empezado, viene en ese momento.
import { TOMA as V } from './gestos.js';
import { MIDE } from './peluche-lugares.js';
import { capas, entre } from './peluche-manos.js';
import { bocado, DETRAS, MESA } from './tres-lugares.js';
import { anda, enTramo } from './tres-plan.js';
import { mezcla, paso } from './util.js';

const { PI, floor, max, min, round, sin } = Math, FUERA = 1e9;
/** A qué paso van; cada cuánto va por más; lo que se queda en la cocina; y cuánto antes de que acabe el rato ya se fueron los dos. */
const VEL = 1.5, CADA = 400, COCINA = 9, ANTES = 5;
/** Lo menos que debe quedar de almuerzo para que valga la pena venir. */
const POCO = 130;
/** Los asientos de las cabeceras, [x, z, hacia dónde mira]: medio volteados a la mesa y medio a quien los ve. Él, a la izquierda, que su gorro le taparía la cara a la panadera. Y dónde se para cada uno para subirse, a un lado. */
export const SIENTAN = { peluche: [...MESA.bancos.peluche, 0.95], peque: [...MESA.bancos.peque, -1] };
const alLado = ([x, z, r], l) => [x + l * Math.cos(r) * 0.98, z - l * sin(r) * 0.98, r];
export const DE_PIE = { peluche: alLado(SIENTAN.peluche, -1), peque: alLado(SIENTAN.peque, 1) };
/** De detrás de las casas a la cabecera derecha: por el callejón, por detrás de la banca y de la panadera. De ahí él sigue por delante de la mesa. */
export const CALLEJON = [[-36, 88.4], [-36.65, 91.4], [-36.2, 94.2], [-35.6, 96.4], [-34, 98.2], [-30.5, 98.9], [-26.8, 99.4], [-24.3, 101.1], [-23.9, 103.6], [-25, 105.7]];
/** Dónde se para a servir, [x, z, hacia dónde mira], y a quién desde ahí. Entre uno y otro, para no taparle la cara a nadie. */
const PARADAS = [{ en: [-30.2, 106.75, -PI / 2], a: ['guia', 'peque'] }, { en: [-32.5, 106.75, -PI / 2], a: ['chiquitin'] }, { en: [-34.9, 106.75, -PI / 2], a: ['camisita'] }];
const SIGUE = [[-26.6, 106.6], [-28.6, 106.75]], AL_BANCO = [[-36.4, 106.75], [-37.6, 106.9], [-38.6, 106.5]], POR_MAS = [[-39.6, 103.8], [-38.6, 101.4], [-36.9, 98.6], ...CALLEJON.slice(0, 3).reverse()];
/** Dónde cae cada pupusa: encima de lo que ya hay en ese plato. */
const Y = MESA.tabla + 0.09;
export const PLATOS = { peque: [MESA.x + 3.42, Y + 0.12, MESA.z + 0.08], camisita: [MESA.x - 2.3, Y + 0.175, MESA.z - 0.24], chiquitin: [MESA.x, Y + 0.23, MESA.z - 0.24], guia: [MESA.x + 2.45, Y + 0.12, MESA.z - 0.24] };
/** Una pupusa por el aire: cuándo la toma, cuándo la suelta y cuándo cae, desde que se pone con esa; y lo que tarda con cada una. */
export const TIRO = { toma: 0.55, suelta: 1.5, cae: 2.05, dura: 2.7 };
/** Lo que se queda de más junto al más chico. */
const CARINO = 1.2;
/** Para tomarla de la charola, para levantarla, para lanzarla y a dónde va a dar la patita. Es la del lado de la mesa. */
const COGE = { en: [22, 41, 30], dedos: [-0.35, -0.35, 0.85], palma: [-0.4, -0.85, 0], polo: [44, 34, 0] }, ALZA = { en: [31, 50, 27], dedos: [0.35, 0.1, 0.9], palma: [0.1, 1, 0], polo: [42, 28, -2] }, LANZA = { en: [42, 60, 15], dedos: [0.8, 0.45, 0.35], palma: [-0.35, 0.8, 0.2], polo: [46, 40, -4] };
/** Lo que come él: con las dos patitas, por delante del hocico. */
export const A_LA_BOCA = { en: [13.4, 43.6, 42.6], dedos: [-0.55, 0.35, 0.7], palma: [-0.8, 0, -0.4], polo: [40, 30, 8] };

const una = (g, ...x) => ({ ...anda(...x), ...g });
/** Un viaje suyo, en segundos del almuerzo: sale con la charola en `ini` y deja su banquito en `fin`. */
function tanda(ini, fin) {
  const l = [una({ asoma: true }, ini, 'abajo', [...DETRAS, 0], [...CALLEJON, ...SIGUE], PARADAS[0].en, { vel: VEL, sin1: true, sin2: true })], sirve = {};
  PARADAS.forEach(({ en, a }, i) => {
    let t = l.at(-1).t1;
    const t0 = t;
    for (const q of a) { sirve[q] = t; t += TIRO.dura + (q === 'peque' ? CARINO : 0); }
    l.push({ clase: 'quieto', t0, t1: t, talla: 'abajo', s: en, sirve: true });
    l.push(una({}, t, 'abajo', en, i < 2 ? [] : AL_BANCO, i < 2 ? PARADAS[i + 1].en : DE_PIE.peluche, { vel: i < 2 ? 1.2 : VEL, sin1: true, sin2: i < 2 }));
  });
  const come = l.at(-1).t1;
  l.push({ clase: 'quieto', t0: come, t1: fin, talla: 'abajo', s: DE_PIE.peluche, come: true }, una({}, fin, 'abajo', DE_PIE.peluche, POR_MAS, [...DETRAS, 0], { vel: VEL, sin2: true }));
  return { l, sirve, ini, come, fin, acaba: l.at(-1).t1 };
}
const TIPO = tanda(0, 100), LLEGA = TIPO.l[0].t1, VUELVE = TIPO.acaba - TIPO.fin;
/** Los viajes de un almuerzo que dura `dura`. `desde`: el segundo en que llegó el archivo, si llegó con el almuerzo empezado; ese viaje sale entonces, o no sale si ya queda poco. */
const hechas = new Map();
export function tandas(dura, desde = 0) {
  const k = `${dura} ${desde}`;
  if (!hechas.has(k)) {
    const l = [];
    if (dura > POCO + 30) {
      const n = max(1, round(dura / CADA)), cada = (dura - ANTES) / n, ini0 = 15 - LLEGA;
      for (let i = 0; i < n; i++) {
        const fin = i === n - 1 ? dura - ANTES - VUELVE - 2.5 : ini0 + (i + 1) * cada - COCINA - VUELVE, ini = max(ini0 + i * cada, desde && desde > ini0 + i * cada ? desde + 0.5 : -FUERA);
        if (fin - ini > POCO) l.push(tanda(ini, fin));
      }
    }
    hechas.set(k, l);
  }
  return hechas.get(k);
}
/** Lo que tarda en subirse o bajarse del banquito, en irse la charola a la mesa y en regresar. */
const SUBE = [0.25, 1.15], DEJA = [1.4, 2.3];
/** Cuánto está sentado, `w`, y cuánto está la charola en la mesa, `m`, a los `u` segundos de llegar a su banquito si le quedan `q`. */
export const enSuBanco = (u, q) => ({ w: paso(...SUBE, u) * paso(...SUBE, q), m: paso(...DEJA, u) * paso(...DEJA, q) });
/** De pie junto al banquito a sentado en él, de un brinquito. `k`, cuánto. */
export function alBanco(q, k, L) {
  const a = DE_PIE[q], b = SIENTAN[q], y0 = MESA.asiento - 0.765;
  return [mezcla(a[0], b[0], k), mezcla(y0, MESA.asiento + 0.04 - 0.115 * L, k) + 4 * 0.34 * k * (1 - k), mezcla(a[1], b[1], k), b[2]];
}
/** A quién le toca, para que lo mire. */
const LADO = { peque: -1.05, camisita: -0.75, chiquitin: -0.75, guia: -0.55 };
/** Cada cuánto se come una. */
export const RITMO = 19;

/**
 * Él, en el segundo `c` del almuerzo: { p: [x, y, z, ry], L, H, w, m, trae, tiro }. `trae`: si la charola va en sus manos; `tiro`, la pupusa que tiene entre manos: { de quién, w }. Nada si no se ve.
 */
export function puppy(L1, c, dentro) {
  const v = L1.find((x) => c >= x.ini && c < x.acaba), L = MIDE.abajo;
  if (!v) return null;
  const g = v.l.find((x) => c < x.t1), d = enTramo(g, c), H = { cola: 0.5, manos: [null, null] };
  if (dentro(d.x, d.z)) return null;
  const x = { p: [d.x, d.y, d.z, d.ry], L, H, w: 0, m: 0, v, tiro: null, comen: null };
  if (g.clase === 'anda') { Object.assign(H, { anda: d.anda, zanco: d.dist / (0.577 * L), cola: 1 }); return x; }
  if (g.sirve) {
    const q = Object.keys(v.sirve).filter((k) => v.sirve[k] <= c).at(-1), w = c - v.sirve[q], suya = q === 'peque' ? entre(0, 0.45, 3.4, 4, w) : entre(0, 0.45, 2.1, 2.6, w), tira = entre(TIRO.toma + 0.55, TIRO.suelta, TIRO.cae, TIRO.dura, w), hola = q === 'peque' ? entre(2.3, 2.7, 3.4, 3.8, w) : 0;
    Object.assign(H, { cola: 1, gira: LADO[q] * suya, baja: 0.35 * entre(0.1, 0.4, 0.6, 1, w) + 0.3 * hola, cielo: 0.22 * entre(1.4, 1.7, 2, 2.5, w), prepara: 0.35 * entre(0.9, 1.2, 1.3, 1.5, w), mece: 0.5 * hola * sin(c * 9), ladea: 0.12 * hola });
    x.tiro = { q, w };
    x.manos = [[COGE, entre(0.05, 0.5, 0.65, 1, w)], [ALZA, entre(0.6, 1.05, 1.15, 1.5, w)], [LANZA, tira]];
    return x;
  }
  // En su banquito: pone la charola en la mesa, que es su plato, y come con ellos. De vez en cuando saluda al más chico, que está enfrente.
  const u = c - g.t0, q = g.t1 - c, { w, m } = enSuBanco(u, q), e = bocado(u - 3.5, g.t1 - g.t0 - 7, RITMO), r = ((u - 14) % 38 + 38) % 38, hola = u > 14 && q > 8 ? entre(0, 1, 3.4, 4.4, r) * (1 - e.k) : 0, rie = u > 14 ? entre(4.2, 4.8, 7, 7.8, r) * (1 - e.k) : 0;
  x.p = alBanco('peluche', w, L);
  Object.assign(x, { w, m, comen: { u: u - 3.5, dura: g.t1 - g.t0 - 7 } });
  Object.assign(H, { sienta: w, patalea: 0.75 * w, prepara: 0.6 * (entre(0, 0.2, 0.25, 0.5, u) + entre(0, 0.2, 0.25, 0.5, q)), cola: max(0.35, hola, rie, e.k), baja: 0.12 * e.k + 0.25 * entre(1, 1.6, 2.2, 2.8, u), cielo: 0.1 * hola, gira: (0.25 * sin(c * 0.37) + 0.35 * hola) * (1 - e.k), ladea: 0.06 * sin(c * 0.8) + 0.05 * e.k * sin(c * 5.3), mece: 0.2 * sin(c * 0.9) + 0.5 * rie * sin(c * 7.4), saluda: hola, brazo: -1 });
  H.manos = [0, 1].map((i) => capas([V.reposa, 0.85 * m * (1 - (i ? 0 : hola))], [A_LA_BOCA, e.k]));
  return x;
}
/** A quién le están sirviendo en el segundo `c`, y cuánto le falta para que caiga: así voltean y, el más chico, la pide. */
export function leSirven(L1, q, c) { for (const v of L1) { const w = c - v.sirve[q]; if (w > -3 && w < 4) return w; } return null; }
/** La pupusa que le sirvieron a `q`: desde cuándo está en su plato; con `cada` y `sale`, cuándo se la empieza a comer. */
export function enElPlato(L1, q, c, [cada, sale]) { for (const v of L1) { const t = v.sirve[q] + TIRO.cae, n = floor((t + sale) / cada) + 1, fin = n * cada - sale + 1.1; if (c >= t && c < fin) return min(1, (fin - c) / 0.5); } return 0; }
