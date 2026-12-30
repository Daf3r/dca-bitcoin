// Los ratos de los diez del reino en la plaza: quién está, dónde, qué hace y qué se saca. A qué hora sale cada uno lo dice guiones-mundo.js. Baja después de pintar la portada.
// En cada rato van cinco de los diez con tres de los de siempre: nadie se suma, se turnan.
import { alAbrigo, PUESTOS } from './quiosco.js';
import * as T from 'three';
import { BICHOS } from './bichos.js';
import { paseo } from './camina.js';
import { acebo, foquitosDeConcha, HUECO, libroVivo, ventana } from './cosas-reino.js';
import { EN_MANO } from './enseres.js';
import { fiesta, OTRAS } from './fiesta-reino.js';
import { abrePuerta } from './pasos-reino.js';
import { JUEGA, MIDE } from './peluche-lugares.js';
import { LLEVA } from './gente-reino.js';
import { TOMA as V } from './gestos.js';
import { PISO } from './pueblo.js';
import { mezcla, paso, tope } from './util.js';
import { CORREN } from './vida.js';

const { PI, atan2, cos, floor, hypot, max, min, sin } = Math;
export const ciclo = (t, c) => { const k = floor(t / c); return [t - k * c, k]; }, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u)), par = (n) => ((n % 2) + 2) % 2;
export const suave = (k) => { const v = tope(k); return min(1, v * v * v * (v * (v * 6 - 15) + 10)); };
/** Un punto del oso, puesto en el valle; y al revés, un punto del valle en las medidas del oso. */
export const enMundo = ([x, y, z], { p, ry, alto }) => { const s = alto / 100, c = cos(ry), n = sin(ry); return [p[0] + (x * c + z * n) * s, p[1] + y * s, p[2] + (z * c - x * n) * s]; };
const aMedidas = ([x, y, z], { p, ry, alto }) => { const s = alto / 100, a = (x - p[0]) / s, b = (z - p[2]) / s, c = cos(ry), n = sin(ry); return [a * c - b * n, (y - p[1]) / s, a * n + b * c]; };
/** Brincos seguidos, entre `a` y `b`. */
const brinco = (u, a, b) => (u > a && u < a + 0.78 * floor((b - a) / 0.78) ? ((u - a) % 0.78) / 0.78 : 0);

export const TALLA = { reina: 3.75, pescalibros: 3.6, ronda: 3.4, aguadora: 3.5, vidriera: 3.5, cantero: 3.6, colmenera: 2.5, heraldo: 2.2, juglar: 3.5, halconera: 3.7 };

// ── Las posturas, dichas para la derecha (gestos.js: TOMA). Quien no suelta lo suyo gira la patita con todo y lo que lleva: el palo va de donde estaba (`de`) a donde se pide (`a`). ──
const QV = (a) => new T.Vector3(...a).normalize(), conPalo = (quien, i, en, de, a, tuerce = 0, polo) => {
  const L = LLEVA[quien][i], R = new T.Quaternion().setFromUnitVectors(QV(de), QV(a)).premultiply(new T.Quaternion().setFromAxisAngle(QV(a), tuerce)), g = (n) => new T.Vector3(...n).applyQuaternion(R).toArray();
  return { en, dedos: g(L.dedos), palma: g(L.palma), polo: polo ?? L.polo };
};
/** Se calcula la primera vez que se pide: `LLEVA` se llena al armar el oso. */
const HECHAS = {}, una = (k, hace) => (HECHAS[k] ??= hace());
const RED = [0.2, 0.7, -0.66], MAZO = [0.24, 1, 0.16], SENUELO = [0, 1, 0.2];
export const P = {
  real: { en: [37, 64, 19], dedos: [0.18, 0.97, 0.12], palma: [-0.15, -0.1, 0.98], polo: [48, 34, 0] }, real2: { en: [39, 63, 19], dedos: [0.42, 0.9, 0.1], palma: [-0.1, 0, 0.99], polo: [48, 34, 0] },
  calla: { en: [6, 44.5, 38], dedos: [-0.22, 0.97, -0.05], palma: [-0.94, -0.2, -0.3], polo: [40, 26, 8] }, pecho: { en: [8, 33, 30], dedos: [-0.85, 0.25, 0.35], palma: [-0.25, 0, -0.97], polo: [40, 22, 6] },
  alSol: { en: [25, 61, 27], dedos: [-0.1, 0.95, 0.3], palma: [-0.95, -0.05, 0.1], polo: [46, 36, 4] },
  sillarAlto: { en: [43, 52, 14], dedos: [-0.3, 0.05, 0.95], palma: [0, 1, 0], polo: [48, 28, -2] },
  // La trompeta en la boca: medida para que la boquilla quede en los labios con la cara vuelta 0.62.
  toca: { en: [26.7, 58.4, 26.6], dedos: [-0.64, -0.24, 0.73], palma: [-0.43, 0.9, -0.09], polo: [46, 40, 2] },
  get redAlta() { return una('redAlta', () => conPalo('pescalibros', 1, [37, 50, 13], RED, [0.28, 0.95, -0.12], 0, [50, 36, -2])); }, get redBarre() { return una('redBarre', () => conPalo('pescalibros', 1, [35, 47, 24], RED, [0.12, 0.74, 0.66], 0, [50, 36, -2])); },
  get mazoAlto() { return una('mazoAlto', () => conPalo('cantero', 1, [36, 47, 14], MAZO, [0.24, 0.94, -0.24])); }, get mazoBaja() { return una('mazoBaja', () => conPalo('cantero', 1, [17.5, 46.1, 26.3], MAZO, [-0.25, -0.19, 0.95], 0, [44, 32, 4])); },
  lanza: { en: [43, 60, 24], dedos: [0.05, 0.42, 0.9], palma: [-0.85, -0.4, 0.2], polo: [46, 34, 0] }, espera: { en: [46, 52, 18], dedos: [-0.2, 0.25, 0.95], palma: [-0.8, -0.55, 0.15], polo: [46, 32, 0] },
  get senuelo() { return una('senuelo', () => conPalo('halconera', 1, [38, 58, 18], SENUELO, [0.3, 0.95, 0.1], 0, [50, 38, 0])); }, get senuelo2() { return una('senuelo2', () => conPalo('halconera', 1, [32, 60, 27], SENUELO, [-0.25, 0.95, 0.2], 0, [50, 38, 0])); },
  posa: { en: [23, 35, 31], dedos: [-0.1, 0.05, 1], palma: [0, 1, 0], polo: [42, 24, 2] }, vela: { en: [16, 36, 30], dedos: [-0.25, 0.5, 0.8], palma: [-1, 0, -0.2], polo: [36, 24, 8] },
};
/** Una patita, de lo suyo a otra postura. */
export const va = (toma, k) => ({ capas: [[toma, k]] });

// ── Lo que hace cada quien cuando no pasa nada más: su oficio en un gesto. ──
export const H = {
  /** Saluda de lejos, con la muñeca, y asiente. */
  reina: (t, f = 0) => { const [u] = ciclo(t + f, 17), k = entre(u, 2, 2.9, 5.8, 6.7), w = 0.5 + 0.5 * sin(t * 3.4), a = entre(u, 10, 10.6, 11, 11.8); return { manos: [null, { capas: [[P.real, k], [P.real2, k * w * 0.8]] }], gira: 0.22 * sin(t * 0.31 + f) * (1 - k), baja: 0.5 * a, ladea: 0.05 * k, mece: 0.18 * sin(t * 0.8) }; },
  /** Prueba el vidrio contra la luz. */
  vidriera: (t, f = 0) => { const [u] = ciclo(t + f, 15), k = suave((u - 2) / 1.6) * (1 - suave((u - 7.6) / 1.6)); return { manos: [va(P.alSol, k), null], gira: -0.42 * k + 0.18 * sin(t * 0.33) * (1 - k), cielo: 0.42 * k, ladea: 0.08 * k * sin((u - 3) * 1.2), mece: 0.2 * sin(t * 0.9) }; },
  /** Levanta el sillar a la altura de los ojos y busca si quedó parejo. */
  cantero: (t, f = 0) => { const [u] = ciclo(t + f, 18), k = suave((u - 3) / 1.8) * (1 - suave((u - 9) / 1.8)); return { manos: [va(P.sillarAlto, k), null], gira: -0.55 * k + 0.16 * sin(t * 0.27) * (1 - k), ladea: -0.09 * k * sin((u - 4.4) * 1.1), mece: 0.16 * sin(t * 0.7) }; },
  /** Mira una cubeta, mira la otra: ni una gota. */
  aguadora: (t, f = 0) => { const [u] = ciclo(t + f, 14), a = entre(u, 2, 2.8, 4.2, 5), b = entre(u, 5.2, 6, 7.4, 8.2), c = entre(u, 8.8, 9.4, 11, 11.8); return { gira: -0.62 * a + 0.62 * b, baja: 0.55 * (a + b), ladea: -0.06 * a + 0.06 * b, cielo: 0.2 * c, mece: 0.4 * sin(t * 1.2) }; },
  /** Sigue a sus abejas con la mirada. */
  colmenera: (t, f = 0) => ({ gira: 0.3 * sin(t * 0.55 + f), baja: 0.16 + 0.12 * sin(t * 0.37 + f), ladea: 0.05 * sin(t * 0.43 + f), mece: 0.3 * sin(t * 1.0 + f) }),
  heraldo: (t, f = 0) => { const [u] = ciclo(t + f, 9), a = entre(u, 4, 4.4, 5.2, 5.8); return { gira: 0.3 * sin(t * 0.6 + f), saluda: a, brazo: -1, mece: 0.35 * sin(t * 1.4 + f) }; },
  /** Lanza las pelotas un buen rato, las recoge y saluda con la cabeza. */
  juglar: (t, f = 0) => { const [u] = ciclo(t + f, 24), k = suave((u - 1.4) / 1.4) * (1 - suave((u - 17.4) / 1.4)), a = entre(u, 19.4, 20, 20.8, 21.6); return { malabar: k, cielo: 0.42 * k, baja: 1.1 * a, mece: 0.3 * sin(t * 1.6) * (1 - 0.6 * k), gira: 0.18 * sin(t * 0.5) * (1 - k) }; },
  halconera: (t, f = 0) => { const [u] = ciclo(t + f, 13), k = entre(u, 3, 3.8, 6.4, 7.2); return { gira: -0.24 * k + 0.12 * sin(t * 0.4 + f) * (1 - k), cielo: 0.06 * k, baja: 0.12 * k, mece: 0.16 * sin(t * 0.8) }; },
  ronda: (t, f = 0) => { const [u] = ciclo(t + f, 16), k = entre(u, 5, 5.7, 7.6, 8.4); return { saluda: k, gira: 0.3 * sin(t * 0.4 + f), mece: 0.3 * sin(t * 1.1) }; },
  pescalibros: (t, f = 0) => { const [u] = ciclo(t + f, 13), k = entre(u, 2, 3, 6, 7); return { gira: 0.3 * k * sin(t * 0.9) - 0.12, cielo: 0.55 * k, mece: 0.2 * sin(t * 0.9) }; },
};
export const SUYO = { suyo: true };
/** Dónde va cada quien: lo suyo, con algo más encima si hace falta. */
const de10 = (q, x, z, ry, f = 0, mas) => [x, z, ry, (t, s, r) => { const h = H[q](t, f); return mas ? { ...h, ...mas(t, s, r, h) } : h; }, SUYO];
const juntas = (t, f = 0, mas = {}) => ({ manos: [V.junta, V.junta], mece: 0.3 * sin(t * 1.1 + f), ...mas });
export const aplaude = (t, f, k = 1) => { const w = 0.24 + 0.24 * sin(t * 7.2 + f), p = [V.junta, V.abre, w]; return { capas: [[V.junta, 1], [p, k]] }; };
/** Los de siempre que ese rato descansan: todos los que no se nombran. */
const PUEBLO = ['panadera', 'abuela', 'globero', 'maestra', 'musico', 'cartero', 'osezna', 'osezno'], fuera = (estan, ...quedan) => PUEBLO.filter((q) => !estan[q] && !quedan.includes(q));

// ── El toque de trompeta ── `k`, cuánto la tiene en la boca. Suenan tres notas largas; el cuerpo acompaña.
export const toque = (u, a, b) => suave((u - a) / 1.1) * (1 - suave((u - b) / 1.1)), suena = (u, a, b) => entre(u, a + 1.1, a + 1.3, b - 0.1, b);
export const tocando = (u, a, b, t) => { const k = toque(u, a, b), s = suena(u, a, b); return { manos: [null, va(P.toca, k)], gira: 0.62 * k, cielo: 0.1 * k, baja: -0.12 * s * (0.6 + 0.4 * sin(t * 5)), mece: 0.12 * sin(t * 1.4) * (1 - k), saluda: 0 }; };

// ── El vuelo del halcón ── Sale del guante, da una vuelta alta sobre la plaza y vuelve por detrás, para posarse mirando a donde miraba.
export const vuelo = (dona, vueltas, vel = 5.6, sube = null) => {
  const F = enMundo([-49, 56, 14], dona), n = (dx, dy, dz) => [F[0] + dx, F[1] + dy, F[2] + dz], C = new T.CatmullRomCurve3([...(sube ?? [F, n(-0.6, 0.5, 1.6), n(-1.4, 2.2, 4)]), ...vueltas, n(-3.8, 2.6, -4.2), n(-2, 1.5, -2), n(-0.8, 0.72, -0.6), F].map((p) => new T.Vector3(...p)), false, 'centripetal'), L = C.getLength(), SALE = 1.1, LLEGA = 2.6, dura = L / vel + (SALE + LLEGA) / 2;
  // Arranca y frena parejo: los metros que lleva a los `u` segundos.
  const lleva = (u) => (u < SALE ? (vel * u * u) / (2 * SALE) : u > dura - LLEGA ? L - (vel * (dura - u) ** 2) / (2 * LLEGA) : vel * (u - SALE / 2)), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const en = (u, v) => C.getPointAt(tope(lleva(tope(u, 0, dura)) / L), v), yaw = (u) => { en(u - 0.12, a); en(u + 0.12, b); return atan2(b.x - a.x, b.z - a.z); };
  return {
    dura,
    /** A los `u` segundos de haber salido; fuera de ahí, en el puño. */
    en(u, s) {
      if (u <= 0 || u >= dura) return undefined;
      const p = en(u, c), y = yaw(u), y0 = yaw(u - 0.35), y1 = yaw(u + 0.35), g = atan2(sin(y1 - y0), cos(y1 - y0)), sube = (b.y - a.y) / max(0.2, hypot(b.x - a.x, b.y - a.y, b.z - a.z)), ry = s.obj.rotation.y, k = paso(0, 0.5, u) * (1 - paso(dura - 0.6, dura, u)), alas = paso(0, 0.45, u) * (1 - paso(dura - 0.95, dura - 0.2, u));
      const bate = max(1 - paso(2.4, 3.6, u), paso(dura - 2.6, dura - 1.6, u), entre(ciclo(u, 5.2)[0], 3.4, 3.8, 4.8, 5.2) * 0.8, 0.12);
      return { p: aMedidas(p.toArray(), { p: s.obj.position.toArray(), ry, alto: s.alto }), k, ry: y - ry, rx: -0.5 * sube + 0.5 * paso(dura - 1.3, dura - 0.5, u) * (1 - paso(dura - 0.4, dura, u)), rz: tope(-g * 0.9, -0.6, 0.6), vuela: alas * bate, abre: alas, mundo: p.toArray() };
    },
    donde: (u) => en(u, new T.Vector3()).toArray(),
  };
};
/** Hacia dónde hay que voltear la cara, y cuánto levantarla, para ver un punto. */
const mirar = (s, p, k = 1) => { const o = s.obj.position, d = atan2(p[0] - o.x, p[2] - o.z) - s.obj.rotation.y, g = atan2(sin(d), cos(d)), l = hypot(p[0] - o.x, p[2] - o.z); return { gira: tope(g, -0.9, 0.9) * paso(PI, 2.1, Math.abs(g)) * k, cielo: tope(atan2(p[1] - o.y - s.alto * 0.7, l) * 1.3, -0.2, 1) * k }; };

/** Los que llegan en cada rato, con su talla y quién los arma (vida.js: `arma`). */
const vienen = (...qs) => qs.map((q) => [q, { alto: TALLA[q], arma: (_q, op) => BICHOS[q](op) }]);
export const invitan = {
  abrepuertas: vienen('heraldo', 'aguadora', 'cantero', 'halconera', 'colmenera'), leccion: vienen('pescalibros', 'reina', 'cantero', 'colmenera'), vidrio: vienen('vidriera', 'cantero', 'heraldo', 'ronda', 'aguadora'), anuncio: vienen('heraldo', 'reina', 'ronda', 'pescalibros', 'colmenera'),
  feria: vienen('reina', 'colmenera', 'cantero', 'halconera', 'juglar'), domingoreal: vienen('reina', 'aguadora', 'colmenera', 'halconera', 'pescalibros'), guardia: vienen('ronda', 'heraldo', 'cantero', 'vidriera'), comereal: vienen('juglar', 'aguadora', 'colmenera'), sobremesa: vienen('heraldo', 'colmenera', 'halconera', 'cantero'), siestareal: vienen('cantero', 'colmenera', 'halconera', 'ronda'),
  malabares: vienen('juglar', 'reina', 'colmenera', 'vidriera', 'cantero'), vuelo: vienen('halconera', 'heraldo', 'aguadora', 'ronda'), aguacero: vienen('ronda', 'aguadora', 'pescalibros', 'colmenera', 'heraldo'), libros: vienen('pescalibros', 'reina', 'heraldo', 'aguadora', 'vidriera'),
  comal: vienen('cantero', 'aguadora', 'juglar', 'colmenera'), velada: vienen('reina', 'vidriera', 'pescalibros', 'ronda'), villancico: vienen('heraldo', 'reina', 'colmenera', 'vidriera', 'cantero'),
  cenareal: vienen('reina', 'juglar', 'colmenera', 'cantero', 'heraldo'), misareal: vienen('reina', 'cantero', 'colmenera', 'vidriera', 'aguadora'), docereal: vienen('heraldo', 'juglar', 'vidriera', 'cantero', 'reina'),
  meta: vienen('heraldo', 'reina', 'juglar', 'halconera', 'ronda', 'aguadora'),
};
export const prenden = [];
/** Lo que cada uno abre al caminar, en metros de más a cada lado. */
export const anchos = { reina: 0.85, pescalibros: 0.85, ronda: 1.5, aguadora: 1.05, vidriera: 0.85, cantero: 0.95, colmenera: 0.5, heraldo: 0.5, juglar: 0.8, halconera: 0.95 };

/** (724) Los ratos del reino en que el cachorrito de la familia sale a jugar, además de los de siempre: con el caracol dándole la vuelta a la fuente no se corre, así que se sienta en la orilla a verlo pasar. */
const SE_SIENTA = ['guardia', 'domingoreal'];
/** Dónde se sienta: [x, z, hacia dónde mira, [desde dónde se sube]]. El primero es el de siempre (peluche-lugares.js: `JUEGA`); el domingo, en la orilla de delante, lejos de las cubetas. */
const ORILLA = { guardia: [JUEGA.orilla[0], JUEGA.orilla[2], JUEGA.orilla[3], JUEGA.pie], domingoreal: [-46.3, 106.62, -0.1, [-46.4, 107.62]] };

/** @param {any} c las manos del motor (momentos.js: `suma`) */
export function guiones({ pieza, lleva, cinne, cosas, de, GUION, prestado, extra, hoy }) {
  const suelta = (k, hace) => prestado(k, cosas.get(k) ?? ((o) => { o.userData.nombre = k; extra(o); return o; })(hace()));
  // ── El libro que se escapó ── Da vueltas sobre quien lo pesca, se le escurre a la red y acaba posándose en su patita. `Q`, dónde está; el ciclo dura 26 s.
  const LIBRO = 26, conLibro = (Q) => {
    const D = { p: [Q[0], PISO, Q[1]], ry: Q[2], alto: TALLA.pescalibros }, palma = enMundo([-24, 42, 37], D), c = [Q[0], PISO + 5.2, Q[1] + 0.9], v = new T.Vector3();
    const gira = (u) => { const a = 0.9 + u * 1.05; return [c[0] + 2.7 * cos(a), c[1] + 0.5 * sin(u * 1.7) - 0.25 * sin(u * 0.8), c[2] + 1.7 * sin(a)]; };
    /** [dónde va, cuánto está posado]. */
    const donde = (u) => { const baja = suave((u - 12.6) / 2.6), sube = suave((u - 21) / 2.2), k = baja * (1 - sube), g = gira(u < 21 ? min(u, 14) : u - LIBRO), h = 1.1 * sin(PI * tope(baja)) * (1 - sube) + 0.6 * sin(PI * sube); return [[mezcla(g[0], palma[0], k), mezcla(g[1], palma[1], k) + h * (baja < 1 ? 0.35 : 1), mezcla(g[2], palma[2], k)], k]; };
    // Si al dar la vuelta no cae donde empezó, lo que falta se reparte.
    const F0 = gira(0), F1 = gira(-0.0001), cierra = F0.map((n, i) => n - F1[i]);
    void cierra;
    return {
      papel: [Q[0], Q[1], Q[2], (t, s) => {
        const [u] = ciclo(t, LIBRO), [p, k] = donde(u), m = mirar(s, p), pos = paso(12.2, 14.4, u) * (1 - paso(21.4, 22.6, u)), a = entre(u, 3, 4, 5, 6.2), b = entre(u, 7.6, 8.6, 9.4, 10.8), ba = entre(u, 4.3, 5, 5.2, 6), bb = entre(u, 8.8, 9.5, 9.7, 10.6), lee = entre(u, 15.6, 16.4, 20, 20.8);
        return { manos: [va(P.posa, pos), { capas: [[P.redAlta, max(a, b)], [P.redBarre, max(ba, bb)]] }], gira: mezcla(m.gira, -0.45, k), cielo: mezcla(m.cielo, 0, k), baja: 0.7 * lee, ladea: 0.06 * lee, mece: 0.22 * sin(t * 0.9) * (1 - max(a, b)), prepara: 0.3 * max(ba, bb) };
      }, SUYO],
      mira: (t) => donde(ciclo(t, LIBRO)[0])[0],
      saca: () => [suelta('luces libro', () => libroVivo())],
      mueve(t) {
        const o = cosas.get('luces libro'); if (!o) return;
        const [u] = ciclo(t, LIBRO), [p, k] = donde(u), [a] = donde(ciclo(t - 0.1, LIBRO)[0]), [b] = donde(ciclo(t + 0.1, LIBRO)[0]), y = atan2(b[0] - a[0], b[2] - a[2]), q = suave((k - 0.55) / 0.45), y1 = Q[2] - 0.35;
        o.visible = true;
        o.position.set(...p);
        o.rotation.set(-0.25 * (1 - q) + 0.3 * q, y + atan2(sin(y1 - y), cos(y1 - y)) * q, tope(-(b[0] - a[0]) * 0.5, -0.4, 0.4) * (1 - q), 'YXZ');
        const f = sin(t * 11), quieto = 0.12 + 0.02 * sin(t * 2), hoja = entre(u, 16.6, 17, 17.2, 17.8) + entre(u, 18.6, 19, 19.2, 19.8);
        o.userData.abre(mezcla(0.32 + 0.62 * f, quieto + 0.16 * hoja, q));
        void v;
      },
    };
  };
  const quieta = (q, x, z, ry, f, mas) => [x, z, ry, (t) => juntas(t, f, mas?.(t))];

  // ── La ronda ── Una vuelta larga a la fuente, por detrás de la banca y sin arrimarse a nadie.
  const R0 = 3.1, X0 = -51.1, X1 = -39.7, Z0 = 100.35, Z1 = 108.4, orilla = (() => { const l = [], arco = (x, z, a) => { for (let i = 0; i <= 8; i++) { const b = a + (i / 8) * (PI / 2); l.push([x + R0 * sin(b), z + R0 * cos(b)]); } }; arco(X1 - R0, Z1 - R0, 0); arco(X1 - R0, Z0 + R0, PI / 2); arco(X0 + R0, Z0 + R0, PI); arco(X0 + R0, Z1 - R0, 1.5 * PI); return new T.CatmullRomCurve3(l.map(([x, z]) => new T.Vector3(x, PISO, z)), true, 'centripetal'); })(), LR = orilla.getLength(), VR = 0.78, PARA = 7, DR = LR / VR + PARA;
  /** Los metros de la vuelta: se para una vez, arrancando y frenando despacio. `a`: en qué parte de la vuelta. */
  const enRonda = (t, a = 0.8) => {
    const [u, n] = ciclo(t, DR), T1 = LR / VR, ac = 1.4, v = LR / (T1 - ac), d = u < ac ? (v * u * u) / (2 * ac) : u > T1 - ac && u < T1 ? LR - (v * (T1 - u) ** 2) / (2 * ac) : u >= T1 ? LR : v * (u - ac / 2), q = (((a + d / LR) % 1) + 1) % 1, p = orilla.getPointAt(1 - q), g = orilla.getTangentAt(1 - q);
    return { x: p.x, z: p.z, ry: atan2(-g.x, -g.z), va: n * LR + d, anda: u < T1 ? min(1, u / ac, (T1 - u) / ac) : 0, para: u - T1 };
  };
  const [XR, ZR, YR] = (({ x, z, ry }) => [x, z, ry])(enRonda(0));
  const rondando = (mas) => [XR, ZR, YR, (t, s) => { const r = enRonda(t), k = entre(r.para, 0.8, 1.6, 4.6, 5.6), h = mas?.(t, r) ?? {}; s.obj.position.set(r.x, PISO, r.z); s.obj.rotation.y = r.ry; return { anda: r.anda * (1 - (h.esconde ?? 0)), va: r.va, saluda: k, gira: 0.75 * k + 0.2 * sin(t * 0.4) * (1 - k), mirada: 0.6 * k, mece: 0.4 * r.anda * sin(r.va * 3.3), ...h }; }, SUYO];

  // ── El camino del agua ── Va por el lado derecho de la fuente y vuelve, con las cubetas meciéndose. Por el izquierdo no: por ahí entra todo el mundo.
  const AGUA = (() => {
    const l = [[-40.8, 102.3], [-40.6, 103.8], [-40.9, 105.4]], y0 = 0.3, Q = 9, ida = paseo(l, 1.05), ven = paseo([...l].reverse(), 1.05), D = ida.dura + ven.dura + 2 * Q, voltea = (r) => atan2(sin(r - y0), cos(r - y0));
    const alLlegar = [ven, ida].map((v) => voltea(v.en(v.dura)[2]));
    const giro = (desde, angulo, t, dura) => ({ desde, giro: angulo, u: t / dura, k: paso(-0.2, 0, t) * paso(dura + 0.2, dura, t) });
    return [l[0][0], l[0][1], y0, (t, s) => {
      const [w] = ciclo(t, D), n = w < Q + ida.dura ? 0 : 1, e = w - n * (Q + ida.dura), u = e - Q, via = n ? ven : ida, a = alLlegar[n], b = alLlegar[1 - n], [x, z, r, d, brio] = via.en(max(0, u));
      // Llega, y ya parada voltea; antes de salir voltea otra vez. Al girar da pasitos.
      const k = u > -4 ? suave((u + 1.1) / 1.2) : 0, k0 = 1 - suave(e / 1.3), g = u > 0 ? 0 : Math.abs(u > -4 ? voltea(r) : a) * (4 * (k * (1 - k) + (e < 1.3 ? k0 * (1 - k0) : 0))) * 0.3;
      s.obj.position.set(x, PISO, z); s.obj.rotation.y = y0 + (e < 1.3 ? a * k0 : voltea(r) * k);
      const h = H.aguadora(tope(e - 0.6, 0, Q - 1.8) + 1.2), q = suave((e - 0.4) / 1.2) * (1 - suave((u + 1.4) / 1));
      // Antes de arrancar o al llegar, compensa la vuelta del cuerpo con apoyos fijos.
      const vueltaAgua = e < 1.5 ? giro(y0 + a, -a, e, 1.3)
        : u > via.dura - 0.2 ? giro(y0 + b, -b, u - via.dura, 1.3)
        : u > -1.3 && u < 0.2 ? giro(y0, voltea(r), u + 1.1, 1.1) : null;
      return { vueltaAgua, anda: max(brio, min(0.5, g)), zanco: d / 1.7 + (e < 1.3 ? 0.5 * (1 - k0) : 0.5 + 0.5 * k), gira: h.gira * q, baja: h.baja * q, ladea: h.ladea * q, cielo: h.cielo * q, mece: 0.3 * sin(t * 1.2) * q };
    }, SUYO];
  })(), LLENA = de10('aguadora', -50.8, 102.1, 0.45);

  // ── El cachorrito ── Sentado en la orilla de la fuente, con las patitas colgando. Sigue con la vista a quien le pasa por delante, y con la cola también.
  for (const k of SE_SIENTA) CORREN.add(k);
  const sentadito = (k, a) => {
    const s = de.peluche; if (!s?.sinRopa || hoy().juega === false) return {};
    const [x, z, ry, sube] = ORILLA[k];
    return { peluche: [x, z, ry, (t) => {
      s.sinRopa();
      const o = a && de[a]?.obj.position, d = o ? atan2(o.x - x, o.z - z) - ry : 0, g = atan2(sin(d), cos(d)), ve = o ? paso(1.5, 0.9, Math.abs(g)) : 0, [u] = ciclo(t + 9, 21), hola = max(paso(0.5, 0.2, Math.abs(g)) * ve, entre(u, 12, 12.6, 14.6, 15.2) * (1 - ve));
      return { sienta: 1, patalea: 1, cola: 0.35 + 0.65 * max(ve, hola), gira: ve * tope(g, -0.95, 0.95) + (1 - ve) * 0.35 * sin(t * 0.31), saluda: hola, brazo: 1, cielo: 0.12, mece: 0.18 * sin(t * 1.3) + 0.3 * ve * sin(t * 6), ladea: 0.06 * sin(t * 0.8), propio: true };
    }, { ...SUYO, y: JUEGA.orilla[1] - 0.115 * MIDE.abajo, sube }] };
  };

  /** Del 1 de diciembre al 6 de enero, con el portal puesto. El halcón sale del guante y vuelve a él: no basta con `aparta`, su vuelta también se corre. */
  const conPortal = () => { const d = String(hoy().hoy).slice(5); return d >= '12-01' || d <= '01-06'; };
  const amanece = GUION.amanece(), clases = GUION.clases(), G = {
    // De 4:30 a 7:00. El heraldo despierta al reino, el halcón sale a estirar las alas y ya huele a pan.
    abrepuertas: () => {
      const A = [conPortal() ? -21.9 : -23.9, 103, -0.35], W = vuelo({ p: [A[0], PISO, A[1]], ry: A[2], alto: TALLA.halconera }, VUELTA(1)), C = 44;
      const estan = {
        panadera: amanece.estan.panadera, cartero: amanece.estan.cartero, abuela: amanece.estan.abuela,
        heraldo: [-37.8, 105.6, -0.05, (t) => { const [u] = ciclo(t, 26), a = entre(u, 9.6, 10.2, 11, 11.8); const h = tocando(u, 1.4, 7.6, t); return { ...h, baja: h.baja + 1.2 * a, mece: h.mece + 0.3 * sin(t * 1.3) * (u > 12 ? 1 : 0) }; }, SUYO],
        halconera: halconea(A, W, C), aguadora: AGUA, cantero: de10('cantero', -50.8, 102.1, 0.5, 5), colmenera: de10('colmenera', -33.6, 106.5, -0.1, 1),
      };
      return { ...amanece, estan, fuera: fuera(estan), lleva: () => amanece.lleva().filter((o) => !['maestra', 'osezna', 'osezno'].some((q) => o.userData.de === q)) };
    },
    // De 7:00 a 9:00, los días de escuela: a la clase de la maestra llega un libro volando.
    leccion: () => {
      const L = conLibro([-27.6, 102.8, 0.12]), estan = {
        maestra: clases.estan.maestra, osezno: clases.estan.osezno, osezna: clases.estan.osezna, pescalibros: L.papel,
        reina: de10('reina', -23.0, 102.9, -0.45, 3), cantero: de10('cantero', -50.8, 102.1, 0.5, 5), colmenera: de10('colmenera', -41.4, 106.2, 0.6, 2),
      };
      return { ...clases, estan, fuera: fuera(estan), saca: () => [...clases.saca(), ...L.saca()], mueve: L.mueve };
    },
    // De 9:00 a 10:30: quien arma el vitral y quien labra la piedra prueban si el vidrio cabe en su hueco. Casi.
    vidrio: () => {
      // Cada quien, del lado de la patita con que trabaja: ella presenta el vidrio por detrás y se ve por el hueco; él golpea la punta de la repisa.
      const X = [-34.4, 105.2], ELLA = [X[0] + 1.65, 103.62, -0.35], EL = [X[0] - 2.7, 104.45, 0.8], C = 20, ellaEn = { p: [ELLA[0], PISO, ELLA[1]], ry: ELLA[2], alto: TALLA.vidriera };
      let listo = null;
      /** La patita, donde el vidrio llena el hueco: de su sitio al vidrio hay (2.6, 17.4, 4.6), y el vidrio queda de frente a la plaza. */
      const hueco = () => {
        if (listo) return listo;
        const L = LLEVA.vidriera[0], Y = new T.Vector3(0, 1, 0), g = (n) => new T.Vector3(...n).applyAxisAngle(Y, ELLA[2] + 0.2).toArray(), [x, y, z] = aMedidas([X[0], PISO + HUECO + 0.04, X[1] - 0.6], ellaEn), f = g([2.6, 17.4, 4.6]);
        return (listo = { en: [-x - f[0], y - f[1], z - f[2]], dedos: g(L.dedos), palma: g(L.palma), polo: [34, 22, -4] });
      };
      const estan = {
        vidriera: [...ELLA, (t) => { const [u] = ciclo(t, C), sol = suave((u - 1) / 1.5) * (1 - suave((u - 4) / 1.7)), k = suave((u - 4.2) / 1.7) * (1 - suave((u - 11.6) / 1.7)), ve = entre(u, 13.4, 14.2, 17.4, 18.2), si = entre(u, 14.8, 15.1, 15.5, 16); return { manos: [{ capas: [[P.alSol, sol], [hueco(), k]] }, va(P.pecho, 0.9 * ve)], gira: -0.1 * sol + 0.1 * k + 0.05 * ve, cielo: 0.42 * sol + 0.06 * k, baja: 0.7 * si, ladea: 0.1 * k * sin((u - 6) * 1.1), mece: 0.15 * sin(t * 0.9) }; }, SUYO],
        // Espera a que el vidrio esté en su sitio y da tres golpecitos en la repisa.
        cantero: [...EL, (t) => { const [u] = ciclo(t, C), alza = entre(u, 6.2, 7, 10.2, 11), G3 = [7.5, 8.5, 9.5], da = G3.reduce((m, g) => max(m, u < g ? paso(g - 0.36, g, u) : 1 - paso(g + 0.09, g + 0.5, u)), 0), ve = entre(u, 13.2, 14, 17, 17.8), no = entre(u, 13.8, 14.1, 15, 15.4); return { golpea: alza * da, manos: [null, { capas: [[P.mazoAlto, alza], [P.mazoBaja, alza * da]] }], gira: 0.06 * alza - 0.14 * ve + 0.2 * no * sin((u - 13.8) * 8), baja: 0.35 * alza + 0.2 * da, ladea: -0.07 * ve, mece: 0.14 * sin(t * 0.7) * (1 - alza) }; }, SUYO],
        heraldo: de10('heraldo', -39.8, 106.6, -0.9, 2), ronda: de10('ronda', -23.9, 105.0, -1.05, 4), aguadora: LLENA,
        abuela: [-41.4, 102, 0.75, (t) => juntas(t, 1, { gira: 0.2 })], cartero: [-26.4, 101.6, -0.75, (t) => juntas(t, 2, { gira: -0.15 })],
      };
      return { estan, fuera: fuera(estan), aparta: { ronda: [-20, 103], cartero: [-28, 101] }, saca: () => [pieza('ventana', ventana, X[0], PISO, X[1])] };
    },
    // De 10:30 a 11:30: el heraldo anuncia a la reina, y no para. Con cada toque el caracol se mete en su concha.
    anuncio: () => {
      const C = 25, NOTAS = [[1.4, 6.6]], ANTES = 6.2, susto = (u) => suave((u - 2.5) / 0.7) * (1 - suave((u - 10.4) / 2.6));
      const estan = {
        heraldo: [-30.8, 104.1, -0.45, (t) => { const [u] = ciclo(t, C), k = NOTAS.map(([a, b]) => tocando(u, a, b + 1.6, t))[0], pena = entre(u, 9.6, 10.2, 12.4, 13.2), a = entre(u, 16.4, 17, 17.8, 18.6); return { ...k, gira: k.gira - 0.5 * pena, baja: k.baja + 0.45 * pena + 1.2 * a, ladea: 0.1 * pena, mece: k.mece + 0.25 * sin(t * 1.3) * (u > 13 ? 1 : 0) }; }, SUYO],
        // Le pide silencio con la patita en los labios, y luego saluda a todos.
        reina: [-34.4, 102.4, 0.05, (t) => { const [u] = ciclo(t, C), s = suave((u - ANTES) / 1.1) * (1 - suave((u - 10.2) / 1.1)), k = entre(u, 13.4, 14.3, 20.4, 21.4), w = 0.5 + 0.5 * sin(t * 3.4); return { manos: [null, { capas: [[P.calla, s], [P.real, k], [P.real2, k * w * 0.8]] }], gira: 0.6 * entre(u, 4.8, 5.8, 10.6, 11.6) + 0.3 * k * sin((u - 14) * 0.8), baja: 0.25 * s, ladea: 0.05 * s, mece: 0.14 * sin(t * 0.8) }; }, SUYO],
        ronda: [-25.4, 107.3, -1.1, (t) => { const [u] = ciclo(t, C), e = susto(u); return { ...H.ronda(t, 0), saluda: 0, esconde: e, gira: -0.2 * e, jinete: { baja: 0.8 * e, gira: -0.3 * (1 - e) } }; }, SUYO],
        pescalibros: de10('pescalibros', -28.5, 102.0, -0.4, 3), colmenera: de10('colmenera', -41.6, 103.7, 0.8, 2), osezna: [-37.4, 107.2, 2.7, (t) => { const [u] = ciclo(t, C), k = entre(u, 14.4, 15, 19.6, 20.4), p = aplaude(t, 0, k); return { manos: [p, p], cielo: 0.3, mece: 0.4 * sin(t * 1.5), brinca: k > 0.6 ? brinco(u, 15.4, 17.8) : 0 }; }], abuela: [-39.2, 102, 0.4, (t) => { const [u] = ciclo(t, C), p = aplaude(t, 2, entre(u, 14.6, 15.2, 19, 19.8)); return { manos: [p, p], gira: 0.2, mece: 0.25 * sin(t * 0.9) }; }],
      };
      return { estan, fuera: fuera(estan), aparta: { ronda: [-20.4, 103.1], pescalibros: null } };
    },
    // Los sábados por la mañana: el mercado de siempre, con miel de lavanda, un sillar a medio labrar y pelotas al aire.
    feria: () => {
      const g = GUION.mercado(), { osezno: _o, globero: _g, panadera: _p, cartero: _c, ...siguen } = g.estan, estan = { ...siguen, reina: de10('reina', -30.3, 106.9, -0.45, 4), colmenera: de10('colmenera', -42.8, 102.2, 0.5, 1), cantero: de10('cantero', -50.8, 102.1, 0.5, 5), halconera: de10('halconera', -22.0, 101.2, -0.45, 2), juglar: de10('juglar', -26.2, 106.2, -0.55, 3) };
      return { ...g, estan, fuera: fuera(estan), aparta: { juglar: [-19.6, 105.6], halconera: [-18.6, 101.2] } };
    },
    // Los domingos temprano, y las mañanas sin escuela: nadie trabaja. Se saludan.
    domingoreal: () => {
      const estan = { reina: de10('reina', -37, 106.3, 0.1, 0), aguadora: AGUA, colmenera: de10('colmenera', -33.2, 105.4, -0.1, 1), halconera: de10('halconera', -29.5, 106.6, -0.4, 5), pescalibros: de10('pescalibros', -22.9, 103.0, -0.5, 2), ...sentadito('domingoreal') };
      return { estan, fuera: fuera(estan, 'panadera', 'globero', 'musico'), aparta: { globero: null, pescalibros: [-22, 103] } };
    },
    // De 11:30 a 12:30: la ronda de mediodía. El caracol le da la vuelta a la fuente mientras el heraldo anuncia las doce.
    guardia: () => {
      const C = 60, estan = {
        ronda: rondando(() => ({ esconde: 0 })),
        heraldo: [-37.0, 106.1, -0.1, (t) => { const [u] = ciclo(t, C), h = tocando(u, 20, 27, t); return { ...h, mece: h.mece + 0.2 * sin(t * 1.2), gira: h.gira - 0.35 * sin(t * 0.5) * (1 - toque(u, 20, 27)) }; }, SUYO],
        cantero: de10('cantero', -27.8, 103.9, -0.4, 6), vidriera: de10('vidriera', -23.9, 105.2, -0.6, 3), ...sentadito('guardia', 'ronda'),
        osezna: [-33.2, 107.5, -0.4, (t) => juntas(t, 0, { gira: -0.5, mece: 0.4 * sin(t * 1.4) })], osezno: [-30.7, 106.8, -0.5, (t) => ({ saluda: entre(ciclo(t, 13)[0], 4, 4.5, 6.6, 7.2), brazo: 1, manos: [V.junta, V.junta], gira: -0.4, mece: 0.4 * sin(t * 1.6) })],
      };
      return { estan, fuera: fuera(estan, 'panadera'), aparta: { vidriera: [-19.4, 101.8] } };
    },
    // De 12:30 a 14:00: la siesta alcanza para todos, hasta para el caracol.
    siestareal: () => {
      const g = GUION.siesta(), dormido = (f, d = 7.5) => (t) => { const [u] = ciclo(t + f, d), k = u < d - 1.6 ? u / (d - 1.6) : max(0, 1 - (u - d + 1.6) * 3.4); return { duerme: u < d - 1.5 ? 1 : 0, baja: 1.3 * k * k, ladea: 0.12 * k, mece: 0.4 * sin(t * 0.7 + f) }; };
      const estan = {
        osezno: g.estan.osezno, abuela: g.estan.abuela, musico: g.estan.musico,
        cantero: [-29.7, 105, -0.3, dormido(0), SUYO], colmenera: [-38.9, 107.6, 0.2, (t) => ({ ...dormido(5, 8.4)(t), abejas: 0 }), SUYO], halconera: [-50.9, 102.1, 0.5, (t) => ({ ...dormido(1.6, 10)(t), halcon: { come: 0.5, mira: 0 } }), SUYO],
        ronda: [-26.2, 109.2, -1.1, (t) => ({ ...dormido(2, 9)(t), esconde: 1, gira: 0 }), SUYO],
      };
      return { ...g, estan, fuera: fuera(estan), aparta: { ronda: [-20, 103], halconera: [-50.9, 102.1] } };
    },
    // De 12:15 a 13:30, cuando los tres hermanos comen en la plaza: la mesa, el cartero y la panadera son los de su guion (tres-plaza.js). El juglar les pone el espectáculo y nadie se sienta con ellos.
    comereal: () => {
      const g = GUION.comen(), estan = {
        cartero: g.estan.cartero, panadera: g.estan.panadera,
        juglar: de10('juglar', -21.2, 102.6, -0.6, 6), aguadora: de10('aguadora', -50.8, 102.1, 0.6, 3), colmenera: de10('colmenera', -41.9, 104.6, 0.9, 5),
      };
      return { ...g, estan, fuera: fuera(estan) };
    },
    // De 13:30 a 15:00, los días que ellos duermen aquí la siesta. La abuela, el cartero y el osezno siguen con los tres; al otro trompo juega el heraldo, con la mano que no lleva la trompeta.
    sobremesa: () => {
      const g = GUION.siestaTres(), { osezna: _o, ...suyos } = g.estan, dormido = (f, d) => (t) => { const [u] = ciclo(t + f, d), k = u < d - 1.6 ? u / (d - 1.6) : max(0, 1 - (u - d + 1.6) * 3.4); return { duerme: u < d - 1.5 ? 1 : 0, baja: 1.3 * k * k, ladea: 0.12 * k, mece: 0.4 * sin(t * 0.9 + f) }; }, estan = {
        ...suyos,
        heraldo: [-30.4, 107.7, -0.75, (t) => { const u = ciclo(t + 6, 12)[0], k = entre(u, 0.4, 1.2, 1.5, 2.4), mira = entre(u, 2.8, 3.6, 8.4, 9.2); return { manos: [va(V.brindis, k), null], baja: 0.25 * k + 0.6 * mira, prepara: 0.45 * mira, brinca: u > 9.4 && u < 11.2 ? ((u - 9.4) % 0.9) / 0.9 : 0, mece: 0.4 * sin(t * 1.5) * (1 - mira) }; }, SUYO],
        colmenera: [-42, 105.2, 0.55, (t) => ({ ...dormido(5, 8.4)(t), abejas: 0 }), SUYO], halconera: [-50.9, 102.1, 0.5, (t) => ({ ...dormido(1.6, 10)(t), halcon: { come: 0.5, mira: 0 } }), SUYO],
        cantero: [-30.6, 101.9, -0.1, dormido(3.4, 9.2), SUYO],
      };
      // En diciembre el guía se corre junto al puesto y el osezno duerme la suya en casa: el cantero se corre a donde se le vea, y fuera del paso de los tres cuando se van a jugar (854).
      return { ...g, estan, fuera: fuera(estan), aparta: { ...g.aparta, cantero: [-22.2, 106.6], osezno: null } };
    },
    // De 14:00 a 16:00: tres pelotas en el aire y la plaza mirando hacia arriba.
    malabares: () => {
      const C = 24, atento = (l, f) => (t) => { const [u] = ciclo(t, C), k = entre(u, 2, 3, 17, 18.4), a = entre(u, 18.8, 19.4, 22.4, 23.2), p = aplaude(t, f, a); return { manos: [p, p], cielo: 0.42 * k * (0.85 + 0.15 * sin(t * 6.8)), gira: l * k, mece: 0.35 * sin(t * 1.4 + f), brinca: a > 0.6 && Math.abs(l) > 0.1 ? brinco(u, 19.6, 21.4) : 0 }; };
      const estan = {
        juglar: de10('juglar', -34, 104.2, 0, 0), osezna: [-37.8, 107, 0.9, atento(0.12, 0)], osezno: [-30.8, 106.4, -0.95, atento(-0.12, 1.4)], abuela: [-29.9, 102.1, -0.5, atento(-0.05, 2.2)],
        reina: [-36.8, 102.2, 0.6, (t) => { const [u] = ciclo(t, C), k = entre(u, 2, 3, 17, 18.4), a = entre(u, 19, 19.8, 22, 22.8); return { manos: [null, va(P.pecho, 0.9 * k + 0 * a)], cielo: 0.3 * k, baja: 0.6 * a, mece: 0.2 * sin(t) }; }, SUYO],
        colmenera: de10('colmenera', -41.1, 101.8, 0.5, 1), vidriera: de10('vidriera', -26.1, 102.3, -0.6, 4), cantero: de10('cantero', -23.5, 105, -0.7, 2),
      };
      return { estan, fuera: fuera(estan), aparta: { cantero: [-20, 102.8], vidriera: [-26.6, 102.3] } };
    },
    // Los fines de semana de 14:00 a 16:00, y a las cinco: el halcón sube, da la vuelta a la plaza y vuelve al guante.
    vuelo: () => {
      const A = [-33.6, 104, 0.05], W = vuelo({ p: [A[0], PISO, A[1]], ry: A[2], alto: TALLA.halconera }, VUELTA(0)), C = 40, SALE = 6, sigue = (f, mas) => (t, s) => { const u = ciclo(t, C)[0] - SALE, v = u > 0 && u < W.dura, k = v ? paso(0.4, 1.4, u) * (1 - paso(W.dura - 1.6, W.dura - 0.4, u)) : 0, m = v ? mirar(s, W.donde(u), k) : { gira: 0, cielo: 0 }; return { mece: 0.3 * sin(t * 1.2 + f) * (1 - k), ...mas?.(t, k, u), gira: m.gira, cielo: max(0, m.cielo) }; };
      const estan = {
        halconera: halconea(A, W, C, SALE), osezna: [-37.8, 107, 0.5, sigue(0, (t, k, u) => ({ manos: [V.junta, V.junta], brinca: k > 0.8 ? brinco(u, 3, 4.8) : 0 }))], osezno: [-30.8, 107.2, -0.4, sigue(1.2, (t, k) => ({ manos: [V.junta, [V.junta, V.senala, 0.8 * k]] }))], maestra: [-41.4, 102, 0.5, sigue(2, () => ({ manos: [V.junta, V.junta] }))],
        heraldo: [-28.6, 102.6, -0.2, sigue(1), SUYO], aguadora: [-51.2, 102.6, 0.5, sigue(2.6), SUYO], ronda: [-24.2, 105.5, -1.1, sigue(1.8, (_t, k) => ({ sube: 0.8 * k })), SUYO],
      };
      return { estan, fuera: fuera(estan), aparta: { ronda: [-20.6, 103.8] } };
    },
    // Cuando de verdad toca lluvia. El caracol está en su elemento; las cubetas se llenan solas y el sombrero de libro hace de tejado.
    aguacero: () => {
      const g = GUION.lluvia(), estan = {
        osezna: g.estan.osezna, abuela: g.estan.abuela, osezno: g.estan.osezno, panadera: g.estan.panadera,
        ronda: [-28.1, 107.5, -1.15, (t) => ({ sube: 0.6 + 0.3 * sin(t * 0.7), gira: 0.35 * sin(t * 0.5), cielo: 0.4 + 0.2 * sin(t * 0.6), mece: 0.5 * sin(t * 1.3), jinete: { cielo: 0.5 } }), SUYO],
        aguadora: [-50.8, 102.1, 0.45, (t) => { const h = H.aguadora(t, 0); return { ...h, cielo: 0.5 * entre(ciclo(t, 14)[0], 9, 9.8, 12.6, 13.4) }; }, SUYO],
        pescalibros: [-22.6, 101.8, -0.35, (t) => ({ cielo: 0.3 * max(0, sin(t * 0.4)), gira: 0.25 * sin(t * 0.33), manos: [va(P.posa, 0.9 * entre(ciclo(t, 12)[0], 3, 4, 7, 8)), null], mece: 0.2 * sin(t) }), SUYO],
        colmenera: [-31.8, 102.7, -0.1, (t) => ({ ...H.colmenera(t, 0), abejas: 0, cielo: 0.2 * max(0, sin(t * 0.5)) }), SUYO], heraldo: [...PUESTOS.heraldo, (t) => ({ resguarda: 1, gira: 0.3 * sin(t * 0.5), cielo: 0.2, mece: 0.3 * sin(t * 1.2) }), { ...SUYO, ...alAbrigo(PISO, 'heraldo') }],
      };
      return { ...g, estan, fuera: fuera(estan), lleva: () => g.lleva().filter((o) => !o.userData.fuera), aparta: { ronda: [-28.6, 106.8], colmenera: [-33, 102.5] } };
    },
    // De 16:00 a 17:00: los libros vuelven a su torre. Todos menos uno.
    libros: () => {
      const L = conLibro([-33.6, 103.8, 0.15]), ve = (f, mas) => (t, s) => { const [u] = ciclo(t, LIBRO), k = 1 - 0.6 * entre(u, 14, 15.4, 21, 22), m = mirar(s, L.mira(t), k); return { mece: 0.3 * sin(t * 1.1 + f), ...mas?.(t, u), gira: m.gira, cielo: max(0, m.cielo) }; };
      const estan = {
        pescalibros: L.papel, maestra: [-29, 101.8, -0.5, ve(1, () => ({ manos: [V.junta, V.junta] }))], osezno: [-31, 107.2, -0.9, ve(0, (t, u) => ({ manos: [V.junta, [V.junta, V.senala, 0.8 * entre(u, 2, 2.8, 11, 12)]], brinca: brinco(u, 13, 14.2) }))], cartero: [-24.6, 104.2, -0.7, ve(2, () => ({ manos: [V.junta, V.junta] }))],
        heraldo: [-35.9, 107.6, 0.8, ve(0.6), SUYO], reina: [-37.7, 101.3, 0.6, ve(1.4), SUYO], aguadora: LLENA, vidriera: de10('vidriera', -41.6, 104.8, 0.5, 2),
      };
      return { estan, fuera: fuera(estan), aparta: { cartero: [-26.6, 103.6] }, saca: L.saca, mueve: L.mueve };
    },
    // De 18:00 a 20:00: el comal, y quien trabajó con piedra es quien más espera.
    comal: () => {
      const g = GUION.pupusas(), { panadera, musico, osezno } = g.estan, estan = {
        panadera: [-30.2, ...panadera.slice(1)], musico, osezno, cantero: [-34.9, 104.6, 0.8, (t) => { const h = H.cantero(t, 0), [u] = ciclo(t, 9), k = entre(u, 3, 3.8, 6, 7); return { gira: 0.12, baja: 0.7 * k, mece: h.mece, ladea: 0.05 * k }; }, SUYO], aguadora: de10('aguadora', -26.4, 102.6, -0.45, 2),
        juglar: de10('juglar', -24.0, 105.2, -0.7, 2), colmenera: de10('colmenera', -38.3, 105.0, 0.5, 1),
      };
      return { ...g, estan, fuera: fuera(estan), lleva: () => [], aparta: { ...g.aparta, juglar: [-20.4, 102.9] } };
    },
    // De 20:00 a 22:00: el fresco, con las ventanitas del caracol encendidas y el vitral alumbrando la espalda de quien lo hizo.
    velada: () => {
      const g = GUION.fresca(), { musico, osezna, osezno } = g.estan, estan = {
        musico, osezna, osezno, reina: [-38.1, 102.2, 0.15, (t) => { const h = H.reina(t, 5); return { ...h, gira: 0.3 * sin(t * 0.3) }; }, SUYO], vidriera: [-33.4, 102.1, -0.15, (t) => { const h = H.vidriera(t, 0); return { ...h, mece: 0.6 * sin(t * 1.6) }; }, SUYO],
        pescalibros: de10('pescalibros', -29.4, 102.3, 0.1, 2), ronda: [-23.8, 103.6, -1.1, (t) => ({ ...H.ronda(t, 3), mece: 0.5 * sin(t * 1.6) }), SUYO],
      };
      return { ...g, estan, fuera: fuera(estan), lleva: () => [], aparta: { ronda: [-20.3, 103.7], musico: [-33.8, 101.7], vidriera: [-42.5, 101.3] } };
    },
    // Las tardes de diciembre sin posada: villancicos junto al portal.
    villancico: () => {
      const canta = (f) => (t) => ({ mece: 0.7 * sin(t * 1.6 + f * 0.3), cielo: 0.12 + 0.1 * sin(t * 0.5 + f), gira: 0.14 * sin(t * 0.4 + f) });
      const estan = {
        musico: [-34.4, 101.6, 0.05, (t) => ({ toca: 1, mece: 0.8 * sin(t * 1.6) })], abuela: [-30.6, 102, -0.25, (t) => ({ ...canta(1)(t), manos: [null, V.vela] })], osezna: [-31.6, 106.2, -0.3, (t) => ({ ...canta(2)(t), manos: [V.junta, V.junta] })],
        heraldo: [-37.8, 104.2, -0.45, (t) => { const [u] = ciclo(t, 20), h = tocando(u, 4, 9, t); return { ...canta(3)(t), ...h, mece: 0.5 * sin(t * 1.6) }; }, SUYO], reina: [-38.9, 101.2, 0.3, (t) => ({ ...canta(0)(t), manos: [null, va(P.pecho, 0.9)] }), SUYO], colmenera: [-34.3, 107, 0.05, (t) => ({ ...canta(4)(t), abejas: 0 }), SUYO],
        vidriera: [-42.5, 101.3, 0.45, (t) => ({ ...H.vidriera(t, 2), mece: 0.6 * sin(t * 1.6) }), SUYO], cantero: [-25.9, 101.2, -0.4, canta(5), SUYO],
      };
      return { estan, fuera: fuera(estan), luz: [-34.4, 3.2, 104, 11], lleva: () => [lleva('abuela', 'vela', 1, EN_MANO.vela, V.vela)] };
    },
    // La cena de Nochebuena: en la mesa de siempre, con más manos.
    cenareal: () => {
      const g = GUION.cena(), { abuela, panadera, cartero, maestra } = g.estan, estan = {
        abuela, panadera, cartero, maestra, reina: [-26.8, 105, -0.8, (t) => ({ ...H.reina(t, 0), gira: -0.1 }), SUYO], juglar: [-41.5, 104.5, 0.8, (t) => ({ ...H.juglar(t, 0) }), SUYO], colmenera: [-39.4, 107.4, 0.6, (t) => ({ ...H.colmenera(t, 0), abejas: 0 }), SUYO],
        cantero: [-50.8, 102.2, 0.5, (t) => ({ ...H.cantero(t, 4) }), SUYO], heraldo: [-30, 107.4, -0.6, (t) => { const [u] = ciclo(t, 30), h = tocando(u, 5, 10, t); return { ...h, mece: 0.4 * sin(t * 1.6) }; }, SUYO],
      }, suyas = new Set(['globero', 'pescador', 'osezna', 'osezno']);
      return { ...g, estan, fuera: [...fuera(estan), 'pescador'], lleva: () => g.lleva().filter((o) => !suyas.has(o.userData.quien)) };
    },
    // La misa del gallo: con el portón a la vista.
    misareal: () => {
      const g = GUION.misa(), quieto = (f, mas) => (t) => ({ mece: 0.5 * sin(t * 1.5 + f * 0.2), baja: 0.14 + 0.1 * sin(t * 0.4 + f), ...mas }), { abuela, osezna, osezno, musico } = g.estan, estan = {
        abuela, osezna, osezno, musico, reina: [-40.7, 102.3, -0.8, (t) => ({ ...quieto(1)(t), manos: [null, va(P.pecho, 0.95)] }), SUYO], cantero: [-33.1, 101.8, -1, quieto(2), SUYO], colmenera: [-37.5, 106.6, -1.2, quieto(3, { abejas: 0 }), SUYO], vidriera: [-29.9, 103.3, -0.7, quieto(4), SUYO], aguadora: [-26.3, 105.7, -0.8, quieto(5), SUYO],
      };
      return { ...g, estan, fuera: [...fuera(estan), 'pescador'] };
    },
    // Las doce: trompeta, pelotas al aire y todos mirando al cielo.
    docereal: () => {
      const g = GUION.doce(), mira = (f, mas) => (t) => ({ cielo: 0.75 + 0.15 * sin(t * 0.6 + f), mece: 0.8 * sin(t * 1.9 + f), propio: true, ...mas?.(t) }), { abuela, osezna, osezno, musico } = g.estan, estan = {
        abuela, osezna, osezno, musico, heraldo: [-28.9, 106.8, 0, (t) => { const [u] = ciclo(t, 13), h = tocando(u, 1, 8, t); return { ...h, cielo: max(h.cielo, 0.5 * (1 - toque(u, 1, 8))), propio: true }; }, SUYO], juglar: [-29.6, 101.3, -0.2, mira(1, () => ({ malabar: 1, cielo: 0.42 })), SUYO],
        vidriera: [-25.5, 103.3, -0.4, mira(2, (t) => ({ manos: [va(P.alSol, entre(ciclo(t, 16)[0], 5, 6.2, 8.6, 9.8)), null] })), SUYO], cantero: [-50.8, 102.1, 0.5, mira(3), SUYO], reina: [-34.5, 102.4, 0.15, mira(4, (t) => ({ manos: [null, { capas: [[P.real, 1], [P.real2, 0.4 + 0.4 * sin(t * 3.4)]] }] })), SUYO],
      };
      return { ...g, estan, fuera: [...fuera(estan), 'pescador'] };
    },
  };
  // ── Navidad ── Del 1 de diciembre al 6 de enero cada quien lleva algo: bufanda, un ramito de acebo o foquitos. Se arma al salir y se quita al pasar las fechas.
  const abrigos = new Map();
  /** Un ramito prendido donde se diga, en las medidas del oso; va con ese hueso. */
  const ramito = (q, hueso, [x, y, z], s, rx = 0, ry = 0) => () => {
    const o = acebo(s); let e = null;
    de[q].obj.traverse((h) => { if (!e && h.isSkinnedMesh) e = h.skeleton; });
    o.position.set(x, y, z); o.rotation.set(rx, ry, 0, 'YXZ'); o.updateMatrix();
    o.matrix.premultiply(e.boneInverses[hueso]); o.matrix.decompose(o.position, o.quaternion, o.scale);
    e.bones[hueso].add(o);
    return o;
  };
  const PONEN = {
    cantero: ramito('cantero', 2, [13, 88.4, 18.6], 0.72, -0.1, 0.12), aguadora: () => de.aguadora.viste('bufanda', '#2f8f5b', '#fff1dc'), heraldo: () => de.heraldo.viste('bufanda', '#d9382f', '#fff1dc'), vidriera: () => de.vidriera.viste('bufanda', '#2f8f5b', '#fff1dc'),
    reina: ramito('reina', 11, [-39, 14, 29.6], 0.95, -0.1), colmenera: ramito('colmenera', 2, [-20.5, 90.5, 17], 0.62, -0.1, -0.85), pescalibros: ramito('pescalibros', 1, [13.5, 35.5, 21.6], 0.55, -0.3, 0.5), halconera: ramito('halconera', 1, [12.5, 38, 20], 0.5, -0.35, 0.45), juglar: ramito('juglar', 1, [0, 37.6, 22.8], 0.5, -0.35),
    ronda: () => { const o = foquitosDeConcha(); de.ronda.caracol.concha.add(o); return o; },
  };
  const abriga = (quienes) => { const si = conPortal(); for (const q of quienes) if (PONEN[q] && de[q]) { if (si && !abrigos.has(q)) abrigos.set(q, PONEN[q]()); const o = abrigos.get(q); if (o) o.visible = si; } };
  const conAbrigo = (hace) => (...args) => { const g = hace(...args), suyo = g.lleva; abrePuerta(conPortal()); return Object.assign(g, { lleva: () => { abriga(Object.keys(g.estan)); return suyo?.call(g) ?? []; } }); };
  // La fiesta de una meta parte del rato que se esté viendo (fiesta-reino.js).
  const laFiesta = fiesta({ GUION, G: { ...G }, cosas, de, enRonda, rondando, hoy });
  for (const [k, hace] of Object.entries(G)) G[k] = laFiesta.apunta(k, conAbrigo(hace));
  for (const k of OTRAS) if (GUION[k]) G[k] = laFiesta.apunta(k, GUION[k]);
  G.meta = conAbrigo(laFiesta.meta);
  return G;
}
/** Quien vuela el halcón: lo mira, lo suelta hacia delante, le da vueltas al señuelo y lo recibe con el brazo en alto. */
export function halconea(A, W, C, SALE = 6) {
  return [...A, (t, s) => {
    const [w] = ciclo(t, C), u = w - SALE, h = W.en(u, s), v = u > 0 && u < W.dura ? 1 : 0, m = v ? mirar(s, W.donde(u)) : { gira: 0, cielo: 0 }, k = v ? paso(0.2, 1.2, u) * (1 - paso(W.dura - 1.1, W.dura + 0, u)) : 0, lanza = entre(u, -1, -0.1, 0.5, 1.6), recibe = entre(u, W.dura - 3, W.dura - 1.8, W.dura + 0.2, W.dura + 1.6), llama = entre(u, W.dura - 8.4, W.dura - 7.4, W.dura - 3.4, W.dura - 2.4), g = 0.5 + 0.5 * sin(u * 6.2), ve = entre(w, 1.6, 2.4, 4.4, 5.2) + entre(u, W.dura + 1.6, W.dura + 2.4, W.dura + 5, W.dura + 6);
    return { halcon: h, manos: [{ capas: [[P.lanza, lanza], [P.espera, recibe]] }, { capas: [[P.senuelo, llama], [P.senuelo2, llama * g]] }], gira: m.gira * k * (1 - 0.6 * recibe) - 0.24 * ve, cielo: max(0, m.cielo) * k + 0.06 * ve, prepara: 0.5 * entre(u, -0.9, -0.4, -0.2, 0.1), mece: 0.14 * sin(t * 0.8) * (1 - k) };
  }, SUYO];
}
/** Por dónde pasa el halcón: alto, por encima de los faroles y lejos de la ceiba. */
function VUELTA(i) { return [[[-37.4, PISO + 7.2, 109.8], [-43.6, PISO + 9.2, 107], [-44.8, PISO + 9.8, 102.6], [-38.6, PISO + 9.6, 100.4], [-30, PISO + 9.4, 100.6], [-23.4, PISO + 8.6, 103.4], [-23, PISO + 7.6, 107.8], [-29.4, PISO + 7, 110], [-37.2, PISO + 6.6, 108.6], [-40.6, PISO + 5.4, 104.2]], [[-26, PISO + 7.6, 109.6], [-34, PISO + 9, 109.4], [-41.6, PISO + 9.8, 106.4], [-42, PISO + 9.8, 102], [-35, PISO + 9.2, 100.6], [-29, PISO + 7, 100.4]]][i]; }
