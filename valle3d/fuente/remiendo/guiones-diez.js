// (666) Los ratos de los diez en la plaza: quién está, dónde, qué hace y qué se saca. A qué hora sale cada uno lo dice guiones-mundo.js. Este archivo baja después de pintar la portada
// (aparte.js), así que nada de aquí hace falta para la primera vista. Los sitios, las manos y los clips son los que aprobó el dueño; lo cuenta docs/valle-3d-guiones.md.
import { bicipan } from './calles.js';
import { paseo, suelo } from './camina.js';
import { TOMA as V } from './gestos.js';
import { mezcla, paso, tope } from './util.js';
import { PISO } from './pueblo.js';
import { COSAS } from './cosas-diez.js';
import { fiestas } from './fiestas-diez.js';
import { aros, brilla, destello, hebra, hojas, llama, porDonde, rasgadura, rayo, relampago } from './luces-diez.js';

const { PI, atan2, cos, exp, floor, max, min, sin } = Math;
const ciclo = (t, c) => { const k = floor(t / c); return [t - k * c, k]; }, entre = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u));
const suave = (k) => { const v = tope(k); return min(1, v * v * v * (v * (v * 6 - 15) + 10)); };
/** Un punto del oso, puesto en el valle; y al revés, un punto del valle en las medidas del oso. */
const enMundo = ([x, y, z], { p, ry, alto }) => { const s = alto / 100, c = cos(ry), n = sin(ry); return [p[0] + (x * c + z * n) * s, p[1] + y * s, p[2] + (z * c - x * n) * s]; };
const aMedidas = ([x, y, z], { p, ry, alto }) => { const s = alto / 100, a = (x - p[0]) / s, b = (z - p[2]) / s, c = cos(ry), n = sin(ry); return [a * c - b * n, (y - p[1]) / s, a * n + b * c]; };
const rumbo = (a, b) => atan2(b[0] - a[0], b[1] - a[1]);

// ── Las posturas de las patitas, dichas para la derecha (gestos.js: TOMA). Son objetos fijos: el motor guarda el giro de cada una. ──
const P = {
  cae: { en: [31, 24, 9], dedos: [0.05, -1, 0.15], palma: [-1, 0, 0.1], polo: [40, 30, -6] },
  taza: { en: [24, 42, 30], dedos: [-0.5, 0.1, 0.86], palma: [-0.86, 0, -0.5], polo: [42, 28, 4] }, tazaAlta: { en: [26, 50, 31], dedos: [-0.5, 0.1, 0.86], palma: [-0.86, 0, -0.5], polo: [43, 32, 4] },
  sorbe: { en: [16, 45, 34], dedos: [-0.6, 0.16, 0.78], palma: [-0.78, 0, -0.6], polo: [42, 32, 5] }, tazaBaja: { en: [33, 32, 28], dedos: [-0.45, 0.05, 0.88], palma: [-0.88, 0, -0.45], polo: [46, 26, 2] },
  saluda: { en: [38, 72, 12], dedos: [0.2, 0.97, 0.1], palma: [-0.1, -0.1, 1], polo: [48, 34, -2] }, ofrece: { en: [30, 40, 30], dedos: [-0.1, 0, 1], palma: [-0.1, 1, 0], polo: [44, 28, 4] },
  senala: { en: [33, 60, 24], dedos: [0.1, 0.75, 0.65], palma: [-0.95, 0.1, 0], polo: [46, 36, 0] },
  para: { en: [38, 40, 2], dedos: [0.8, -0.2, -0.35], palma: [0, -0.3, 1], polo: [46, 30, -8] }, escudo: { en: [47, 42, 20], dedos: [-0.85, 0.2, 0.3], palma: [-0.1, -0.05, -1], polo: [48, 30, 2] }, escudoBajo: { en: [39, 30, 15], dedos: [-0.8, 0.02, 0.45], palma: [-0.3, -0.05, -1], polo: [46, 26, -2] },
  manubrio: { en: [17, 38, 32], dedos: [-0.1, -0.2, 1], palma: [-0.3, -0.9, 0], polo: [40, 24, 4] },
  hiloA: { en: [7, 10, 25], dedos: [-0.5, -0.5, 0.6], palma: [-0.8, 0, -0.6], polo: [40, 18, 10] }, hiloB: { en: [7, 20, 25], dedos: [-0.5, 0.4, 0.6], palma: [-0.8, 0, -0.6], polo: [40, 24, 10] }, hiloC: { en: [7, 2, 25], dedos: [-0.5, -0.6, 0.5], palma: [-0.8, 0, -0.6], polo: [40, 14, 10] },
  recibe: { en: [44, 26, 22], dedos: [0.6, 0.35, 0.7], palma: [-0.5, 0.1, 0.8], polo: [48, 24, -2] }, guardaCarta: { en: [30, 34, 26], dedos: [0.2, 0.3, 0.93], palma: [-0.9, 0, 0.2], polo: [44, 26, -2] }, alcanza: { en: [47, 72, 18], dedos: [0.45, 0.75, 0.5], palma: [-0.5, -0.1, 0.85], polo: [48, 34, -2] }, bolsa: { en: [31, 27, 17], dedos: [0.05, -0.75, 0.6], palma: [-0.95, 0, 0.1], polo: [42, 28, -4] },
  podaA: { en: [25, 56, 33], dedos: [-0.2, 0.5, 0.85], palma: [-0.7, -0.6, 0.2], polo: [44, 34, 2] }, podaB: { en: [32, 45, 33], dedos: [-0.2, 0.1, 1], palma: [-0.8, -0.4, 0], polo: [46, 30, 2] },
  apoya: { en: [41, 36.5, 20], dedos: [0.02, -0.45, 1], palma: [-0.1, -1, -0.4], polo: [48, 30, 0] }, daMano: { en: [31, 21, 38], dedos: [-0.05, -0.12, 1], palma: [-0.12, 1, 0.1], polo: [48, 30, 6] }, agarra: { en: [31, 21, 38], dedos: [-0.35, -0.05, 0.94], palma: [-0.94, 0.05, -0.35], polo: [48, 30, 6] },
  huele: { en: [26, 43, 31], dedos: [-0.55, 0.12, 0.83], palma: [-0.83, 0, -0.55], polo: [44, 30, 4] }, florBaja: { en: [30, 33, 27], dedos: [-0.45, 0.05, 0.88], palma: [-0.88, 0, -0.45], polo: [46, 26, 2] }, trae: { en: [15, 40, 29], dedos: [-0.5, 0.1, 0.86], palma: [-0.86, 0, -0.5], polo: [36, 26, 4] },
  plan: { en: [34, 30, 22], dedos: [0.35, -0.2, 0.9], palma: [-0.3, -0.95, 0], polo: [48, 26, -4] }, cose: { en: [33, 34, 31], dedos: [0.05, 0.6, 0.8], palma: [-0.2, -0.65, 0.65], polo: [47, 28, 2] }, guia: { en: [40, 46, 19], dedos: [0.3, 0.9, 0.3], palma: [-0.1, -0.35, 0.95], polo: [50, 30, -4] }, venia: { en: [8, 36, 28], dedos: [-0.95, 0.2, 0.1], palma: [0, -0.1, -1], polo: [40, 24, 4] },
  sien: { en: [33, 62, 5], dedos: [-0.3, 0.8, 0.42], palma: [-0.95, -0.2, -0.1], polo: [52, 40, -8] }, puno: { en: [33, 25, 12], dedos: [0.1, -0.75, 0.6], palma: [-0.8, 0, -0.4], polo: [42, 28, -4] },
  llevaMartillo: { en: [38, 34, 22], dedos: [0.05, 0.1, 1], palma: [-1, 0.05, 0.1], polo: [42, 24, -2] }, alto: { en: [50, 86, 5], dedos: [0.02, 0.3, 0.95], palma: [-0.92, 0.36, -0.1], polo: [50, 52, -4] },
  vuela: { en: [37, 25, -4], dedos: [0.35, -0.9, -0.1], palma: [-0.2, -0.3, -0.95], polo: [44, 30, -14] }, farol: { en: [31, 45, 23], dedos: [0.1, 0.12, 1], palma: [-1, 0.1, 0], polo: [38, 26, 0] },
  // Las de las fechas del pueblo (fiestas-diez.js).
  enPanza: { en: [20, 30, 24], dedos: [-0.8, 0.2, 0.6], palma: [-0.3, -0.2, -0.9], polo: [40, 24, 2] }, llevaBola: { en: [24, 42, 32], dedos: [-0.1, 0.5, 0.86], palma: [-0.6, -0.1, 0.7], polo: [42, 30, 4] }, cuelgaBola: { en: [22, 70, 34], dedos: [-0.1, 0.8, 0.6], palma: [-0.5, -0.1, 0.8], polo: [44, 40, 4] },
  enPalma: { en: [9, 32, 32], dedos: [-0.4, 0.1, 0.9], palma: [-0.3, 0.95, 0], polo: [38, 22, 4] }, aprieta: { en: [27, 47, 28], dedos: [-0.6, -0.2, 0.75], palma: [-0.7, 0, -0.6], polo: [46, 32, 0] },
  rastrea: { en: [20, 22, 34], dedos: [-0.15, -0.8, 0.55], palma: [-0.4, -0.55, -0.75], polo: [44, 28, 4] }, rastrea2: { en: [26, 26, 32], dedos: [-0.2, -0.75, 0.6], palma: [-0.4, -0.55, -0.75], polo: [46, 28, 4] }, frota: { en: [22, 50, 36], dedos: [-0.2, -0.35, 0.9], palma: [-0.35, -0.85, -0.3], polo: [46, 30, 4] },
  bandeja: { en: [23, 38, 39], dedos: [-0.35, 0.05, 0.94], palma: [-0.3, 0.95, -0.05], polo: [42, 24, 4] }, sostiene: { en: [27, 40, 33], dedos: [-0.35, 0.1, 0.93], palma: [-0.93, 0, -0.35], polo: [46, 26, 4] },
  plan2: { en: [33, 50, 30], dedos: [0.05, 0.6, 0.8], palma: [-0.2, -0.65, 0.65], polo: [46, 30, 2] }, guia2: { en: [40, 58, 18], dedos: [0.3, 0.9, 0.3], palma: [-0.1, -0.35, 0.95], polo: [50, 30, -4] },
  palmaArriba: { en: [22, 34, 30], dedos: [0.05, 0, 1], palma: [0, 1, 0], polo: [46, 26, 2] }, alza: { en: [44, 82, 17], dedos: [0.28, 0.92, 0.25], palma: [-0.15, -0.2, 0.97], polo: [52, 44, 0] },
  sobreMango: { en: [33, 47, 23], dedos: [-0.3, -0.35, 0.88], palma: [-0.2, -0.95, -0.1], polo: [48, 30, -2] }, ofreceMazo: { en: [34, 40, 30], dedos: [0, 0.1, 1], palma: [-1, 0.05, 0], polo: [46, 26, 0] }, mide: { en: [38, 47, 26], dedos: [0.45, 0, 0.9], palma: [0, -1, 0], polo: [48, 26, -4] },
  punta: { en: [39, 26, 20], dedos: [0.75, 0.2, 0.62], palma: [-0.3, -0.9, 0], polo: [46, 22, -6] }, nudo: { en: [-30, 29, 27], dedos: [-0.85, 0.1, 0.5], palma: [-0.3, -0.2, -0.9], polo: [30, 20, 18] },
  alumbra: { en: [38, 66, 22], dedos: [0.1, 0.35, 0.92], palma: [-0.9, 0.2, 0], polo: [48, 42, 0] }, ondea: { en: [31, 46, 24], dedos: [-0.1, 0.12, 1], palma: [-1, 0.1, 0], polo: [38, 26, 0] }, frente: { en: [35, 73, 13], dedos: [-0.72, 0.62, 0.3], palma: [-0.2, -0.6, 0.77], polo: [56, 50, -4] },
  alPecho: { en: [6, 22, 34], dedos: [-0.8, 0.15, 0.5], palma: [-0.4, 0, -0.9], polo: [40, 16, 8] }, florAlPecho: { en: [13, 24, 35], dedos: [-0.6, 0.1, 0.8], palma: [-0.8, 0, -0.6], polo: [44, 18, 6] }, hueleFlor: { en: [25, 40, 34], dedos: [-0.55, 0.12, 0.83], palma: [-0.83, 0, -0.55], polo: [44, 30, 4] },
  manoAlPecho: { en: [7, 26, 32], dedos: [-0.7, 0.1, 0.7], palma: [-0.2, 0.95, -0.1], polo: [40, 16, 4] }, velaAlLado: { en: [36, 38, 30], dedos: [-0.35, 0.3, 0.88], palma: [-1, 0, -0.2], polo: [32, 24, 8] },
};
const aplaude = (f = 0, mas = {}) => (t) => { const k = 0.24 + 0.24 * sin(t * 7.2 + f); return { manos: [[V.junta, V.abre, k], [V.junta, V.abre, k]], mece: 0.6 * sin(t * 3.6 + f), propio: true, ...mas }; };
const juntas = (t, f = 0, mas = {}) => ({ manos: [V.junta, V.junta], mece: 0.3 * sin(t * 1.1 + f), ...mas });
const brinco = (u, a, b) => (u > a && u < b ? ((u - a) % 0.6) / 0.6 : 0);
/** De lo que hacía a otra cosa, con `k`: las posturas de los que ya traen las suyas mezcladas. */
const enCapas = (m, k) => (m?.capas ? m.capas.map(([p, w]) => [p, w * k]) : m ? [[m, k]] : []);
const SUYO = { suyo: true };

/** Los que se suman a los de siempre en cada rato, y su talla en metros. */
const TALLA = { garras: 3.3, inventor: 3.4, disfraz: 3.4, escudo: 3.5, visor: 3.6, martillo: 3.7, armadura: 3.4, hechicero: 3.5, rey: 3.7, 'rey-trono': 3.4, trepa: 2.7, farolero: 3.2 };
const van = (...qs) => qs.map((q) => [q, { alto: TALLA[q] }]);
export const invitan = { primercafe: van('garras'), ciencias: van('inventor'), travesura: van('disfraz'), paso: van('escudo'), siesta: van('trepa'), torres: van('trepa'), poda: van('garras'), trono: van('rey', 'rey-trono'), rasgadura: van('hechicero'), faroles: van('visor', 'farolero'), martillo: van('martillo'), fresca: van('escudo', 'armadura'), trueno: van('martillo') };
/** Los ratos en que los faroles los prende alguien de la plaza (momentos.js: `prende`). */
export const prenden = ['faroles'];
/** (669) Lo que cada uno abre al caminar, en metros de más a cada lado: con eso le queda medio metro libre a cualquiera y a los muebles (holgura.mjs). */
export const anchos = { ...Object.fromEntries(Object.keys(TALLA).filter((q) => q !== 'farolero').map((q) => [q, 0.85])), 'visor-quieto': 1.3, visor: 1, garras: 1, inventor: 1.05, hechicero: 1.1, cuernos: 1.1, rey: 1.2, escudo: 1.35, martillo: 1.5 };

/** @param {any} c las manos del motor (momentos.js: `suma`) */
export function guiones({ pieza, lleva, enCabeza, cinne, invita, cosas, de, GUION, prestado, extra, foto, hoy, luz, reloj: delDia }) {
  /** Los segundos que van de esta hora, los mismos en todos los aparatos; en una foto y en las herramientas, los del rato. */
  const seg = (t) => (foto ? t : hoy().s ?? t);
  /** Algo que va pegado a un oso, en sus medidas: se arma una vez y se va con él. */
  const suyas = new Map(), pega = (q, k, hace, p = [0, 0, 0]) => { const c = `${q} ${k}`; if (!suyas.has(c)) { const o = hace(); o.position.set(...p); o.traverse((h) => h.layers.set(1)); de[q].obj.add(o); suyas.set(c, o); } return suyas.get(c); };
  const suelta = (k, hace) => prestado(k, cosas.get(k) ?? ((o) => { o.userData.nombre = k; extra(o); return o; })(hace()));
  const taza = (q, lado = 1, s = 1) => lleva(q, 'taza', lado, () => { const o = COSAS.cafeR(q === 'rey' || q === 'rey-trono' ? 1 : 0); o.scale.setScalar(s); return o; }, P.taza);
  /** Bebe a sorbos: cada `c` segundos se lleva la taza a la boca. */
  const bebe = (t, c, f = 0) => { const [u] = ciclo(t + f, c), k = entre(u, 1, 1.9, 3.2, 4.1); return [[P.taza, P.sorbe, k], k]; };

  // ── Los que llegan por el aire: salen de detrás de los tejados, pasan por encima y bajan a su sitio. Al irse, lo mismo al revés. ──
  const SALE = [-33.4, 1.2, 86.6], SUBE = [-32, 13, 88.5];
  /** `por`: a qué lado, qué tan alto y qué tan atrás va al bajar, para no pasar por un farol ni por el chorro de la fuente. */
  const volandoPor = (...por) => ({
    dura: 4.6, pisa: true,
    va(s, k, h, t) {
      const e = suave(k), a = (1 - e) ** 3, b = 3 * (1 - e) ** 2 * e, c = 3 * (1 - e) * e * e, d = e ** 3, p = s.obj.position, { x, y, z } = p, C = [x + por[0], y + por[1], z + por[2]], ya = paso(0.86, 0.99, k), ry = s.obj.rotation.y;
      p.set(a * SALE[0] + b * SUBE[0] + c * C[0] + d * x, a * SALE[1] + b * SUBE[1] + c * C[1] + d * y, a * SALE[2] + b * SUBE[2] + c * C[2] + d * z);
      s.obj.rotation.set(0.2 * sin(PI * e), mezcla(0.12, ry, paso(0.35, 0.95, k)), 0);
      const alza = p.y - suelo(p.x, p.z), vuela = max(h.vuela ?? 0, 1 - ya);
      s.fuego?.(t, vuela * paso(0, 0.05, k));
      return { ...h, propio: true, brinca: 0, saluda: (h.saluda ?? 0) * ya, vuela, viento: mezcla(0.9, h.viento ?? 0, ya), aire: tope((alza - 0.4) / 9), suelo: PISO, manos: [0, 1].map((i) => ({ capas: [[P.vuela, 1 - (h.manos?.[i] ? 0 : ya)], ...enCapas(h.manos?.[i], ya)] })) };
    },
  }), volando = volandoPor(0.8, 6.6, -3.4);
  /** El fuego de la armadura: bajo cada bota. Se apaga al posarse. */
  const conFuego = (q) => {
    const l = [-1, 1].map((n) => pega(q, `llama ${n}`, () => llama(6), [10.5 * n, -1, -4])), b = pega(q, 'brasa', () => destello('#6fc4ff', 24, 0), [0, -9, 2]), pecho = pega(q, 'pecho', () => destello('#a8ecff', 20, 0), [0, 34, 25]);
    de[q].fuego = (t, k) => { const v = brilla() ? k : 0; l.forEach((o, i) => { o.userData.pon((22 + 5 * sin(t * 31 + i * 2)) * v, v); }); b.userData.pon(24 * v, 0.6 * v); };
    de[q].pecho = (t, k) => { pecho.userData.pon(20 + 24 * k + 2 * sin(t * 2.2), (0.45 + 0.35 * k) * (brilla() ? 1 : 0)); };
    de[q].fuego(0, 0);
  };

  // ── El que trepa: cuelga de cabeza de su hilo, que sale siempre de las hojas de la ceiba. ──
  // `rama`, de dónde cuelga; `y`, a qué altura queda; `hojas`, dónde se pierde de vista. `e`: 0, escondido entre las hojas; 1, en su sitio. `a`, cuánto se mece.
  const RAMA = { siesta: { x: -39.6, y: 5.75, z: 94.6, ry: 0.2, rama: 7.6, hojas: [-38.2, 8.2, 92.8] }, torres: { x: -35.4, y: 4.1, z: 97.8, ry: 0.5, rama: 7.75, hojas: [-38.2, 8.2, 92.8] } };
  /** Hasta dónde lo tiene bajado lo suyo (lo dice su papel justo antes de `va`): así llega a donde le toca y se va de donde esté. */
  let bajado = 1;
  const cuelga = (s, L, e, a = 0) => {
    const k = suave(e), H = L.hojas, o = s.obj, u = s.alto / 100, y = mezcla(H[1], L.y, k), entra = 1 - paso(0, 0.45, k), x = mezcla(L.x, H[0], entra), z = mezcla(L.z, H[2], entra), rama = mezcla(L.rama, H[1] + 0.6, entra), l = max(0.2, rama - y);
    o.position.set(x + l * sin(a), rama - l * cos(a), z);
    o.rotation.set(0, L.ry, a);
    o.scale.setScalar(u); // de pie mide más (fiestas-diez.js)
    const h = pega('trepa', 'hilo', () => COSAS.hiloR(62), [0, -20, 25]);
    h.scale.y = (l / u + 20) / 62;
    return e > 0.001 && e < 0.999;
  };
  /** Las patitas por el hilo: una sube mientras la otra agarra. `m`, los metros que lleva. */
  const trepando = (m) => { const v = m * 4.4, a = 0.5 + 0.5 * sin(v), b = 0.5 - 0.5 * sin(v); return [{ capas: [[P.hiloA, 1], [P.hiloC, a]] }, { capas: [[P.hiloB, 1], [P.hiloA, b]] }]; };
  const DEL_HILO = { voltea: 1, asienta: 1, propio: true, aire: 1, manos: [P.hiloA, P.hiloB] };
  const porSuHilo = (L) => ({ dura: 4.2, va(s, k, h) { cuelga(s, L, k * bajado); return { ...h, manos: k < 0.96 ? trepando(suave(k * bajado) * (L.hojas[1] - L.y)) : h.manos, duerme: (h.duerme ?? 0) * paso(0.96, 1, k) }; } });

  // ── La clase de ciencias: a dónde llega el brazo, y por dónde pasa para no tocarle la cara a la osezna. ──
  const PROFE = { p: [-41.2, PISO, 103.2], ry: 0.75, alto: 3.4 }, PIZARRA = [[-36.35, 3.35, 102.75], [-35.55, 2.95, 102.7]].map((en) => ({ lado: 1, firme: 1, en: aMedidas(en, PROFE), via: [[-39.6, 3.3, 104.2], [-38.6, 4.7, 104.4], [-37.2, 4.6, 103.7]].map((w) => aMedidas(w, PROFE)), dedos: [0.93, 0.1, 0.35], palma: [0.2, -0.3, 0.93] }));

  // ── El paso de los oseznos: cruzan juntos y a la vuelta siguiente vuelven. ──
  const CRUCE = [[-27.9, 101.5], [-30.4, 101.7], [-33.6, 102.4], [-36.6, 103.4], [-39, 103.9], [-41.6, 104.4]], ANDEN = { osezna: [-28.6, -38.9], osezno: [-31, -41.2] };
  const enX = (x) => { let i = 1; while (i < CRUCE.length - 1 && CRUCE[i][0] > x) i++; const a = CRUCE[i - 1], b = CRUCE[i]; return [x, mezcla(a[1], b[1], (x - a[0]) / (b[0] - a[0]))]; };
  const CRUZA = Object.fromEntries(Object.entries(ANDEN).map(([q, [a, b]]) => { const l = [enX(a), ...CRUCE.filter(([x]) => x < a - 0.3 && x > b + 0.3), enX(b)]; return [q, [paseo(l, 1.55), paseo([...l].reverse(), 1.55)]]; }));
  const PASO = 40, ALZA = 2.2, SALEN = 3.6;
  const cruza = (q, f) => (t, s) => {
    const [u, n] = ciclo(t, PASO), i = ((n % 2) + 2) % 2, va = CRUZA[q][i], w = u - SALEN - (i ? 0 : 0) - f, [x, z, r, d, brio] = va.en(w), acaba = va.dura, k = paso(-0.6, 0.15, w) * (1 - paso(acaba - 0.2, acaba + 0.7, w)), frente = i === (w > acaba / 2 ? 1 : 0) ? -0.55 : 0.5;
    s.obj.position.set(x, PISO, z);
    s.obj.rotation.y = mezcla(frente, r, k);
    const llego = u > SALEN + acaba + 1.4 ? entre(ciclo(t, PASO)[0], SALEN + acaba + 1.5 + f, SALEN + acaba + 2, SALEN + acaba + 4.4, SALEN + acaba + 5) : 0;
    return { anda: max(brio, 0.4 * 4 * k * (1 - k)), zanco: d / (1.3 * (s.alto / 2.4)), manos: brio > 0.02 ? undefined : [V.junta, null], saluda: llego, brazo: i ? -1 : 1, brinca: llego > 0.5 && f ? brinco(u, SALEN + acaba + 2.2, SALEN + acaba + 3.4) : 0, cielo: 0.2 * llego, gira: 0.35 * sin(t * 0.6 + f) * (1 - k), mece: 0.4 * sin(t * 1.5 + f) * (1 - k) };
  };

  // ── El trono: el rey llega andando, sube de espaldas y se sienta. Hay dos osos, el que anda y el que está sentado; uno releva al otro cuando ya está abajo, a la misma altura y en la misma postura. ──
  const TRONO = { p: [-34, 1.17, 102], ry: 0.1, alto: 3.4 }, EU = TRONO.alto / 100, GRADA = 0.585, PIE = [-34 + 3 * sin(0.1), 102 + 3 * cos(0.1)], SIENTA = 3.4;
  let desdeCuando = null;
  /** Cuánto lleva el rato puesto, contado desde que llegaron todos; si la app se abrió con el rato ya andando, muchísimo. */
  const cuenta = () => { let vino = false, T0 = null; return { ve(u, viaje) { if (viaje) vino = true; else T0 ??= vino || foto ? u : -9999; return T0 === null ? -1 : u - T0; }, w: (u) => (T0 === null ? -1 : u - T0) }; };
  /** El que anda, de pie frente al trono o ya bajando a sentarse: `k`, de 0 (de pie, en el suelo) a 1 (sentado). */
  const seSienta = (s, k) => {
    const o = s.obj, atras = paso(0, 0.62, k), baja = paso(0.58, 1, k), d = mezcla(3, 0, atras), y = mezcla(PISO, GRADA, paso(0.16, 0.44, k)) + 0.16 * sin(PI * paso(0.14, 0.46, k)), u = mezcla(3.7, 3.4, paso(0.1, 0.9, k));
    o.scale.setScalar(u / 100);
    o.position.set(-34 + d * sin(0.1), mezcla(y, TRONO.p[1], baja), 102 + d * cos(0.1));
    o.rotation.y = 0.1;
    return { anda: 0.5 * entre(k, 0.02, 0.1, 0.5, 0.62), zanco: -d / 1.7, manos: [[P.cae, P.apoya, baja], P.tazaBaja], asienta: baja, baja: 0.5 * entre(k, 0.5, 0.7, 0.85, 1), prepara: 0, propio: true };
  };

  // ── La rasgadura: cada cinco minutos, en uno de tres sitios. `F`, donde se pone él; `R`, donde se abre. ──
  const SITIOS = [[[-34, 105.2], [-38.1, 106]], [[-32.6, 101.3], [-36.7, 102.1]], [[-32.4, 103.7], [-36.5, 104.5]]], CADA = 300, ABRE = 24, KR = 0.035;
  /** En qué va: [segundos del clip, sitio de ahora, sitio de antes]. Sin destellos («esenciales») no se abre ninguna: él pasea la vista y saluda. */
  const rasga = (t) => { const [c, n] = ciclo(seg(t), CADA), i = ((n % 3) + 3) % 3, u = brilla() ? c - ABRE : c < ABRE ? -1 : 99; return [u, u < 0 ? SITIOS[(i + 2) % 3] : SITIOS[i], SITIOS[(i + 2) % 3]]; };
  const puntadas = (u) => { const q = tope((u - 3.15) / 3.45) * 13, i = min(12, floor(q)); return { q, hecho: tope((i + paso(0.35, 0.95, q - i)) / 13), late: q > 0 && q < 13 ? sin(PI * tope((q - i) / 0.95)) : 0 }; };
  const susto = (u) => entre(u, 0.35, 0.6, 1.3, 1.9), asombro = (u) => paso(1, 1.6, u) * (1 - paso(7.4, 8, u)), vivas = (u) => entre(u, 8.7, 9.2, 12.4, 13);
  /** Los que miran: se asustan, no le quitan los ojos de encima y al final aplauden. `l`, hacia qué lado les queda. */
  const mirando = (l, f, mas) => (t, s, r) => {
    const [u] = rasga(t), k = vivas(u), a = susto(u), m = mas?.(t, s, r) ?? { manos: [V.junta, V.junta] }, p = aplaude(f)(t);
    return { ...m, manos: k > 0.01 && !m.toma ? [0, 1].map((i) => ({ capas: [...enCapas(m.manos?.[i] ?? V.junta, 1), [p.manos[i], k]] })) : m.manos, gira: 0.5 * l * asombro(u) + (m.gira ?? 0) * (1 - asombro(u)), baja: 0.7 * a, cielo: 0.3 * asombro(u) * (1 - a), mece: (m.mece ?? 0.3 * sin(t * 1.1 + f)) * (1 - a), brinca: 0 };
  };

  // ── Los faroles: el farolero prende los dos de la izquierda y el del visor, los otros cuatro. ──
  const FAROL = [[-19.2, 4.62, 105.4], [-22.4, 4.62, 97.3], [-29.1, 4.62, 95.6], [-36.9, 4.62, 95.7]], TIROS = [[3, 1.35], [2, 2.75], [1, 4.05], [0, 5.35]], VISOR = { p: [-41.2, PISO, 101.2], alto: 3.6 }, OJOS = [0, 77.5, 31];
  const HACIA = FAROL.map(([x, , z]) => atan2(x - VISOR.p[0], z - VISOR.p[2])), RAYO = FAROL.map((F, i) => { const b = aMedidas(F, { ...VISOR, ry: HACIA[i] }), d = b.map((n, j) => n - OJOS[j]), l = Math.hypot(...d); return { l, rx: atan2(-d[1], d[2]), ry: Math.asin(d[0] / l), b }; });
  const RONDA = [paseo([[-47.6, 97.7], [-49.3, 99.4], [-49.9, 102.6], [-50, 105.6], [-52.6, 107.6], [-56.6, 108.5]], 1.9), paseo([[-56.6, 108.5], [-53, 107.9], [-49.4, 108.1], [-45.4, 108.4]], 1.7)], LUZ = 2.5, T1 = LUZ + RONDA[0].dura, T2 = T1 + LUZ, T3 = T2 + RONDA[1].dura, TV = T2 + 1.2;
  const reloj = { faroles: cuenta(), trono: cuenta() };

  // ── La tormenta ──
  const GOLPES = [[1.95, 0, 1], [2.32, 1, 0.7], [4.5, 2, 0.55]];

  const amanece = GUION.amanece(), clases = GUION.clases(), trompo = GUION.trompo(), sombra = GUION.sombra(), G = {
    // De 4:30 a 7:00. El primero en llegar es el que menos habla.
    primercafe: () => ({
      ...amanece, fuera: ['maestra'],
      estan: {
        panadera: amanece.estan.panadera, cartero: amanece.estan.cartero, abuela: amanece.estan.abuela, osezno: amanece.estan.osezno,
        // Cada 19 segundos lo saluda; él alza la taza dos dedos.
        osezna: [...amanece.estan.osezna.slice(0, 3), (t, s, r) => { const h = amanece.estan.osezna[3](t, s, r), k = entre(ciclo(t, 19)[0], 1, 1.6, 3.6, 4.2); return { ...h, saluda: k, brazo: -1, gira: -0.75 * k, manos: [null, k > 0.02 ? { capas: [...enCapas(h.manos[1], 1), [V.vaso, k]] } : h.manos[1]] }; }],
        garras: [-40, 103.6, 0.5, (t) => { const k = entre(ciclo(t, 19)[0], 1.9, 2.5, 3.7, 4.5), [m, b] = bebe(t, 9.5, 2), m2 = b > 0.02 ? m : [P.taza, P.tazaAlta, k]; return { manos: [P.cae, m2], gira: 0.42 * k + 0.3 * sin(t * 0.37) * (1 - k), baja: 0.14 * b + 0.1 * (1 - k), mece: 0.14 * sin(t * 0.8) }; }, SUYO],
      },
      lleva: () => [...amanece.lleva(), taza('garras')],
    }),
    // De 9:00 a 10:30, los días de escuela. Enseña sin moverse de su sitio.
    ciencias: () => ({
      fuera: ['cartero', 'musico'],
      estan: {
        osezna: clases.estan.osezna, osezno: clases.estan.osezno, panadera: clases.estan.panadera,
        inventor: [-41.2, 103.2, 0.75, (t) => { const [u, n] = ciclo(t, 14), k = suave(tope((u - 1) / 2.9)) * (1 - suave(tope((u - 7.6) / 2.7))), h = entre(u, 10.6, 11.2, 12.6, 13.4); return { alarga: { ...PIZARRA[((n % 2) + 2) % 2], k }, manos: [[P.cae, P.ofrece, h], [P.ofrece, P.taza, 0.4 * h]], gira: 0.12 * k + 0.3 * h, cielo: 0.12 * k, baja: 0.25 * h, mece: 0.2 * sin(t * 1.1) }; }, SUYO],
        maestra: [-25.6, 104.2, -0.7, (t) => juntas(t, 1, { cielo: 0.15, baja: 0.5 * entre(ciclo(t, 13)[0], 8, 8.4, 8.8, 9.3) })], globero: [-21.6, 102.4, -0.6, (t) => ({ mece: 0.3 * sin(t * 0.9), gira: -0.2 }), SUYO], abuela: [-50.8, 103, 0.8, (t) => ({ mece: 0.25 * sin(t * 0.8), gira: 0.15 }), SUYO],
      },
      saca: clases.saca,
    }),
    // De 10:30 a 11:30: ¿cuál es la panadera? Cada 24 segundos ella voltea; él se hace el distraído y el osezno lo señala.
    travesura: () => ({
      fuera: ['abuela', 'osezna'],
      estan: {
        panadera: [-34.6, 103, 0.75, (t) => { const k = entre(ciclo(t, 24)[0], 9, 9.8, 14, 15); return { gira: 0.12 + 0.62 * k, ladea: 0.08 + 0.1 * k, baja: 0.12 * k, mece: 0.25 * sin(t * 1.1) }; }, SUYO],
        disfraz: [-30.6, 103, -0.12, (t) => { const [u] = ciclo(t, 24), k = entre(u, 9.7, 10.3, 14.4, 15.2), r = entre(u, 16, 16.6, 18.4, 19.2); return { gira: -0.12 + 0.75 * k - 0.4 * r, ladea: 0.1 * (1 - k) + 0.12 * r, cielo: 0.75 * k, mece: 0.25 * sin(t * 1.3) + 0.8 * k * sin(t * 3.1), baja: 0.2 * r }; }, SUYO],
        osezno: [-27.4, 104.2, -0.95, (t) => { const [u] = ciclo(t, 24), k = entre(u, 10.4, 11, 15.4, 16.2), a = entre(u, 2, 2.5, 5.4, 6); return { manos: [[V.junta, P.senala, max(k, a)], [V.junta, V.boca, a]], cielo: 0.4 * max(k, a), brinca: k > 0.6 ? brinco(u, 11.4, 13.8) : 0, mece: 0.4 * sin(t * 1.5), gira: -0.1 }; }],
        cartero: [-40.6, 103.8, 0.6, (t) => { const v = sin(t * 0.52); return { gira: 0.16 + 0.24 * tope(v * 3, -1, 1), ladea: 0.06 + 0.08 * v, mece: 0.2 * sin(t * 0.9) }; }, SUYO],
        globero: [-23.6, 101.8, -0.5, (t) => ({ mece: 0.3 * sin(t * 0.9), gira: -0.15 }), SUYO], maestra: [-44.4, 101.4, 0.6, (t) => juntas(t, 2, { gira: 0.12 })],
      },
      aparta: { globero: [-20.6, 103.4], osezno: [-28.1, 104.9] },
    }),
    // De 11:30 a 12:30, los días de escuela: levanta el escudo, la bicicleta espera y pasan los dos. Una vuelta cada 40 segundos.
    paso: () => ({
      fuera: ['globero'],
      estan: {
        escudo: [-34.6, 99.4, 0.62, (t) => { const [u, n] = ciclo(t, PASO), k = entre(u, ALZA - 0.9, ALZA + 0.1, 13.6, 14.8), v = entre(u, 15, 15.5, 16.4, 17.1), m = tope((u - SALEN - 0.4) / 8), l = ((n % 2) + 2) % 2 ? 1 - m : m; return { manos: [[P.cae, P.para, k], [P.escudoBajo, P.escudo, k]], gira: k * mezcla(0.35, -0.85, l) - 0.2 * (1 - k), baja: 1.1 * v, mece: 0.2 * (1 - k) * sin(t * 0.9) }; }, SUYO],
        osezna: [-28.6, 101.6, -0.55, cruza('osezna', 0)], osezno: [-31, 101.9, -0.55, cruza('osezno', 0.25)],
        panadera: [-22.7, 104.3, -0.75, (t) => { const [u] = ciclo(t, PASO), k = entre(u, 6, 7, 12, 13); return { manos: [P.manubrio, P.manubrio], gira: -0.25 - 0.2 * k, baja: 0.6 * entre(u, 15.4, 15.9, 16.6, 17.2), mece: 0.2 * sin(t * 0.8) }; }],
        maestra: [-44.2, 101.4, 0.8, (t) => { const [u, n] = ciclo(t, PASO), k = entre(u, 3, 3.6, 12.4, 13.2); return { manos: [P.cae, [P.cae, V.junta, 1 - k]], saluda: k, brazo: 1, gira: ((n % 2) + 2) % 2 ? 0.1 : 0.25, mece: 0.25 * sin(t * 1.1) }; }],
        cartero: [-18.7, 102.8, -0.6, (t) => ({ gira: -0.2 + 0.2 * sin(t * 0.3), mece: 0.25 * sin(t * 0.9) }), SUYO], abuela: sombra.estan.abuela,
      },
      saca: () => [pieza('bicipan', bicipan, -24.8, PISO, 106, PI)],
      lleva: () => [...sombra.lleva(), lleva('escudo', 'escudo', 1, () => { const o = COSAS.escudoR(); o.position.set(2, 2, 9); return o; }, P.escudo)],
    }),
    // De 12:30 a 14:00: lo de siempre, y el que trepa dormido de cabeza. Su hilo se mece con la hamaca.
    siesta: () => {
      const g = GUION.siesta(), L = RAMA.siesta;
      // Al acabar la clase la maestra pasa bajo la rama donde baja el que trepa.
      const rodean = (de) => [...(g.rodean?.(de) ?? []), ...(de === 'maestro' ? [[L.x, L.z, 1.5]] : [])];
      return { ...g, rodean, estan: { ...g.estan, trepa: [L.x, L.z, L.ry, (_u, s, t) => { bajado = 1; cuelga(s, L, 1, 0.05 * sin(t * 1.15 - 0.5)); return { ...DEL_HILO, duerme: 1, baja: 0.3 + 0.1 * sin(t * 1.1) }; }, { ...SUYO, y: L.y, aire: porSuHilo(L) }] } };
    },
    // De 14:00 a 16:00, de lunes a viernes: cada minuto el cartero le alcanza una carta para las torres. Él sube, se pierde entre las hojas y vuelve con las manos vacías.
    torres: () => {
      const L = RAMA.torres, donde = (u) => (u < 20 ? 1 - tope((u - 9.6) / 4.6) : tope((u - 24) / 4.6)), K = {}, M = 60, da = 7.6, pide = (u) => entre(u, 5.4, 7, 8.6, 9.6);
      const carta = (q, lado, toma) => { const o = lleva(q, 'carta', lado, () => { const p = COSAS.sobreR(); p.position.y = 13; return p; }, toma); K[q] = o; return o; };
      return {
        fuera: ['panadera'],
        estan: {
          osezna: [-28.5, 105.4, -0.95, ...trompo.estan.osezna.slice(3)], osezno: trompo.estan.osezno, abuela: [-40, 101.6, 0.35, ...trompo.estan.abuela.slice(3)],
          cartero: [-32.2, 98.8, -0.3, (t) => { const [u] = ciclo(t, M), saca = entre(u, 1.4, 2.2, 2.9, 4.2), k = entre(u, 3, 4.6, 8, 9.2), adios = entre(u, 10.4, 11, 13, 13.8), alza = max(k, 0.7 * entre(u, 9, 10, 15, 17)); return { manos: [{ capas: [[P.cae, 1], [P.bolsa, saca], [P.alcanza, k]] }, P.cae], cielo: 0.75 * alza, gira: -0.3 * alza - 0.25 * saca, saluda: adios, brazo: -1, baja: 0.3 * saca, mece: 0.25 * sin(t * 0.9) }; }],
          maestra: [-26.7, 102, -0.4, (t) => juntas(t, 1, { cielo: 0.4 * entre(ciclo(t, M)[0], 9, 10, 14, 15), gira: -0.2 })], globero: [-23.4, 101.8, -0.4, (t) => ({ mece: 0.3 * sin(t * 0.9), cielo: 0.3 * entre(ciclo(t, M)[0], 9.6, 10.6, 14, 15) }), SUYO],
          trepa: [L.x, L.z, L.ry, (t, s) => {
            const [u] = ciclo(t, M), e = (bajado = donde(u)), k = pide(u), va = cuelga(s, L, e, 0.035 * sin(t * 1.3) * e + 0.1 * entre(u, 6.2, 7.3, 8, 9.2)), lleva1 = entre(u, da, da + 0.1, 20, 20.1), hola = entre(u, 30, 30.6, 33, 33.8), m = trepando(e * (L.hojas[1] - L.y));
            return { ...DEL_HILO, manos: [va && !lleva1 ? m[0] : { capas: [[P.hiloA, 1], [P.saluda, 0.9 * hola * (0.8 + 0.2 * sin(t * 7))], [P.recibe, k], [P.guardaCarta, lleva1 * paso(da + 0.7, da + 1.8, u)]] }, va ? m[1] : P.hiloB], gira: 0.25 * k + 0.2 * sin(t * 0.4) * (1 - k) };
          }, { ...SUYO, y: L.y, aire: porSuHilo(L) }],
        },
        aparta: { globero: [-20.6, 103.4], maestra: [-26.9, 102] },
        saca: trompo.saca, lleva: () => [carta('cartero', 0, P.alcanza), carta('trepa', 0, P.guardaCarta)], mueve: trompo.mueve,
        // La carta está en una patita o en la otra: cambia de dueño cuando las dos se juntan.
        ve(t, viaje) { const [u] = ciclo(t, M); if (K.cartero) { K.cartero.children[0].visible = u > 2.5 && u < da; K.trepa.children[0].visible = u >= da && u < 19; if (!viaje) de.trepa.obj.visible = donde(u) > 0.001; } },
      };
    },
    // Los sábados, de 14:00 a 16:00: dos setos con forma de osito. A uno todavía le falta una oreja.
    poda: () => ({
      fuera: ['maestra', 'panadera'],
      estan: {
        garras: [-32.4, 105.2, -1, (t) => { const [u] = ciclo(t, 7.6), a = max(entre(u, 0.6, 0.85, 0.95, 1.25), entre(u, 2.2, 2.45, 2.55, 2.85)), b = max(entre(u, 1.4, 1.65, 1.75, 2.05), entre(u, 3, 3.25, 3.35, 3.65)), mira = entre(u, 4.3, 4.9, 6.6, 7.3); return { manos: [{ capas: [[P.podaA, 1], [P.podaB, a], [P.cae, 0.75 * mira]] }, { capas: [[P.podaB, 1], [P.podaA, b], [P.cae, 0.6 * mira]] }], ladea: 0.2 * mira * sin((u - 4.3) * 1.9), gira: -0.02 - 0.05 * a + 0.05 * b, mece: 0.5 * (b - a), cielo: 0.03 }; }, SUYO],
        osezna: [-28.9, 105.8, -1, (t) => { const [u] = ciclo(t, 7.6), k = entre(u, 4, 4.4, 6.8, 7.3), p = aplaude(0)(t); return { manos: p.manos.map((m) => ({ capas: [[V.junta, 1], [m, k]] })), brinca: k > 0.6 ? brinco(u, 4.8, 6) : 0, cielo: 0.35, mece: 0.4 * sin(t * 1.5) }; }], osezno: [-42.6, 106.2, 0.9, (t) => { const k = entre(ciclo(t, 11)[0], 5, 5.6, 8, 8.8); return { manos: [V.junta, [V.junta, P.senala, k]], cielo: 0.3, mece: 0.4 * sin(t * 1.3 + 1) }; }],
        abuela: [-44.4, 101.2, 0.7, (t) => ({ mece: 0.25 * sin(t * 0.8), gira: 0.1 * sin(t * 0.4) }), SUYO], cartero: [-25, 102.4, -0.6, (t) => ({ mece: 0.25 * sin(t * 0.9), gira: -0.2 }), SUYO], globero: [-21, 103.4, -0.7, (t) => ({ mece: 0.3 * sin(t * 0.9 + 1) }), SUYO],
      },
      aparta: { cartero: [-27.2, 101.4] },
      saca: () => [[0, -39.4, 104.6], [0.7, -35.6, 105.2]].map(([f, x, z]) => pieza(`seto ${f}`, () => { const o = COSAS.setoR(f); o.scale.setScalar(0.034); return o; }, x, PISO, z)).concat(suelta('luces hojas', () => { const o = hojas(16, 34); o.position.set(-34.6, 2.5, 106.2); o.scale.setScalar(0.034); return o; })),
      remata(_u, t) { const [u] = ciclo(t, 7.6); cosas.get('luces hojas').userData.pon(t, brilla() ? entre(u, 0.8, 1.3, 3.8, 5) : 0); },
    }),
    // De 16:00 a 17:00: el rey toma café con pajilla y nadie se le acerca. Hasta que llega el osezno con una flor.
    trono: () => {
      const C = reloj.trono = cuenta(), N = 2.3, K = {}, W = enMundo([-31, 21, 38], TRONO), R1 = 0.92, c1 = cos(R1), s1 = sin(R1), FL = [6, 0, 31], SITIO = [W[0] - (FL[0] * c1 + FL[2] * s1) * (N / 100), W[2] - (FL[2] * c1 - FL[0] * s1) * (N / 100)], BANCO = [-36.06, 103.55], BANCA = [-31.79, 103.39], ELLA = [-31.25, 104.9], SENTADO = 0.42, LLEGA = [-42.2, 106.6], ESPERA = [-38.3, 105.7], VIENE = [-26.4, 106], T0 = 5.05;
      const DA = { en: [6, (W[1] - GRADA) / (N / 100) - 5, 31], dedos: [-0.35, 0.1, 0.93], palma: [-0.93, 0.05, -0.35], polo: [38, 44, 4] }, va = [paseo([LLEGA, ESPERA], 2.3), paseo([ESPERA, SITIO], 2), paseo([VIENE, ELLA], 2.3)];
      /** En qué va el clip: empieza cuando el rey ya se acomodó. */
      const clip = (u) => { const w = C.w(u); return w < 0 ? -9 : w - SIENTA - 1.4; };
      const osezno = (u, s, t) => {
        const c = clip(u), sube = paso(7.5, 8.3, c), alza = paso(3.55, 3.9, c), tiene = c >= T0, w = c < 2.7 ? va[0].en(c - 0.1) : va[1].en(c - 3), [x, z, r, d, brio] = w, o = s.obj, feliz = entre(c, 6.5, 6.7, 7.2, 7.4), pide = paso(3.7, 4.5, c) * (1 - paso(5.2, 5.8, c)), g = mezcla(r, R1, c < 2.7 ? paso(1.9, 2.4, c) : 1);
        if (sube > 0) o.position.set(mezcla(SITIO[0], BANCO[0], sube), mezcla(GRADA, SENTADO, sube) + 0.5 * sin(PI * sube), mezcla(SITIO[1], BANCO[1], sube)); else o.position.set(x, mezcla(PISO, GRADA, alza) + 0.22 * sin(PI * alza), z);
        o.rotation.y = mezcla(g, 0.12, paso(7.1, 7.8, c));
        const ya = paso(8.6, 9.4, c), q = ciclo(t, 17)[0], pide2 = entre(q, 6, 7, 11, 12) * ya;
        return { manos: [P.cae, tiene ? [DA, P.cae, paso(5.15, 5.8, c)] : [P.trae, DA, pide]], anda: brio, zanco: d / 1.3, asienta: paso(0.45, 1, sube), baja: 0.5 * entre(c, 2.15, 2.4, 3, 3.3), cielo: 0.75 * paso(3.6, 4.4, c) * (1 - paso(6.9, 7.4, c)) + 0.45 * pide2, brinca: feliz > 0.5 ? brinco(c, 6.55, 7.15) : 0, gira: 0.7 * pide2, mece: 0.5 * sin(t * 1.5) * ya, propio: true };
      };
      const osezna = (u, s, t) => {
        const c = clip(u), sube = paso(7.7, 8.5, c), [x, z, r, d, brio] = va[2].en(c - 0.3), o = s.obj, feliz = entre(c, 6.5, 6.8, 7.3, 7.6);
        if (sube > 0) o.position.set(mezcla(ELLA[0], BANCA[0], sube), mezcla(PISO, SENTADO, sube) + 0.5 * sin(PI * sube), mezcla(ELLA[1], BANCA[1], sube)); else o.position.set(x, PISO, z);
        o.rotation.y = mezcla(mezcla(r, -0.95, paso(1.9, 2.5, c)), -0.02, paso(7.3, 8, c));
        const ya = paso(8.6, 9.4, c), q = entre(ciclo(t + 5, 17)[0], 6, 7, 11, 12) * ya;
        return { manos: feliz > 0.02 ? undefined : [V.junta, V.junta], anda: brio, zanco: d / 1.3, asienta: paso(0.45, 1, sube), baja: 0.3 * entre(c, 2.3, 2.6, 3.1, 3.4), saluda: 0.9 * feliz, brazo: 0, cielo: 0.4 * paso(3.8, 4.6, c) * (1 - paso(7, 7.6, c)) + 0.4 * q, brinca: feliz > 0.5 ? brinco(c, 6.6, 7.2) : 0, gira: -0.6 * q, mece: 0.5 * sin(t * 1.5 + 0.4) * ya, propio: true };
      };
      const rey = (u, s, t) => {
        const c = clip(u), o = s.obj, tiene = c >= T0, oye = paso(1.9, 2.6, c) * (1 - paso(8.4, 9.2, c)), mira = entre(c, 5.3, 6, 6.2, 6.6), asiente = entre(c, 6.25, 6.45, 6.55, 6.8), ya = paso(9.6, 10.4, c), q = entre(ciclo(t, 12)[0], 2, 3, 6, 7.2), toma = max((1 - paso(1.5, 2.1, c)) * paso(-1.4, -0.6, c), paso(8.8, 9.6, c) * mezcla(1, q, ya));
        o.position.set(...TRONO.p);
        o.rotation.y = TRONO.ry;
        return { manos: [{ capas: tiene ? [[P.agarra, 1], [P.huele, paso(5.25, 6.1, c)], [P.florBaja, paso(7.1, 8, c)]] : [[P.apoya, 1], [P.daMano, paso(3.75, 4.55, c)], [P.agarra, paso(4.6, 5, c)]] }, [P.tazaBaja, P.taza, toma]], gira: -0.5 * oye * (1 - 0.72 * mira) - 0.11 * mira + 0.16 * sin(t * 0.31) * ya, baja: 0.35 * oye * (1 - mira) + 0.5 * asiente + 0.2 * toma, asienta: 1 - paso(0.05, 0.75, C.w(u) - SIENTA), propio: true };
      };
      let sale = null;
      return {
        fuera: ['panadera', 'cartero'],
        estan: {
          rey: [PIE[0], PIE[1], TRONO.ry, (u, s) => { const w = C.w(u); return seSienta(s, tope(max(0, w) / SIENTA)); }, SUYO],
          'rey-trono': [-34, 102, TRONO.ry, rey, { ...SUYO, y: TRONO.p[1], aire: { dura: 0.02, va: (_s, _k, h) => h }, relevo: { quien: 'rey', dura: 3.6, alza: (_s, k, h) => ({ ...h, asienta: max(h.asienta, paso(0.05, 1, 1 - k)), manos: [{ capas: [...enCapas(h.manos[0], 1), [P.apoya, 1 - k]] }, { capas: [...enCapas(h.manos[1], 1), [P.tazaBaja, 1 - k]] }] }), hace(t, s) { sale ??= t; return seSienta(s, 1 - tope((t - sale) / 2.6)); } } }],
          osezno: [...LLEGA, 1.2, osezno], osezna: [...VIENE, -1.35, osezna],
          maestra: [-23.2, 103.4, -0.6, (t) => juntas(t, 1, { gira: -0.2 })], abuela: [-41.6, 102, 0.5, (t) => ({ mece: 0.25 * sin(t * 0.8), gira: 0.25 }), SUYO], globero: [-27.5, 102.7, -0.45, (t) => ({ mece: 0.3 * sin(t * 0.9), gira: -0.15 }), SUYO],
        },
        aparta: { globero: [-20.6, 103.4], maestra: [-28, 102.6] },
        saca: () => [pieza('trono', () => { const g = COSAS.tronoR(); g.scale.setScalar(EU); return g; }, ...TRONO.p, TRONO.ry)],
        lleva: () => { K.nino = lleva('osezno', 'flor', 1, () => COSAS.florR(), P.trae); K.rey = lleva('rey-trono', 'flor', 0, () => { const o = COSAS.florR(); o.scale.setScalar(0.72); return o; }, P.agarra); return [taza('rey'), taza('rey-trono'), K.nino, K.rey]; },
        ve(u, viaje) { C.ve(u, viaje); const w = C.w(u), ya = w >= SIENTA, f = clip(u) >= T0; de['rey-trono'].obj.visible = ya; de.rey.obj.visible = de.rey.obj.visible && !ya; if (!viaje && !ya) de.rey.obj.visible = true; K.nino.children[0].visible = !f; K.rey.children[0].visible = f; },
      };
    },
    // De 17:00 a 17:30: cada cinco minutos el mundo se descose en alguna parte, y él lo cose.
    rasgadura: () => ({
      fuera: ['musico', 'maestra'],
      estan: {
        hechicero: [...SITIOS[2][0], 0.1, (u0, s, t) => {
          const [u, [F], [A]] = rasga(u0), vive = u >= 0 && u < 12, o = s.obj, baja = vive ? suave((u - 0.7) / 2) : 0, pisa = vive ? paso(7.7, 8.7, u) : 1, flota = vive ? paso(0.5, 1, u) * (1 - pisa) : 0, arma = vive ? paso(2.5, 3.1, u) * (1 - paso(6.9, 7.6, u)) : 0, sigue = vive ? entre(u, 3, 3.4, 6.6, 7.2) : 0, { q, hecho, late } = puntadas(vive ? u : 0), venia = vive ? entre(u, 8.7, 9.05, 9.5, 9.9) : 0, viaja = vive ? sin(PI * tope((u - 0.55) / 2.3)) ** 2 : 0, ry = vive ? mezcla(mezcla(0.1, -0.5, paso(1.4, 2.6, u)), 0.1, paso(7, 7.8, u)) : 0.1;
          const quieto = vive ? 0 : 1, [w] = ciclo(t, 26), chico = quieto * entre(w, 8, 9, 13, 14), hola = quieto * entre(w, 18, 18.6, 20.6, 21.3), y = PISO + 0.83 * flota + 3.4 * viaja + 0.07 * sin(t * 2.3) * flota * baja;
          o.position.set(mezcla(A[0], F[0], vive ? baja : 1), y, mezcla(A[1], F[1], vive ? baja : 1));
          o.rotation.set(0.24 * viaja, ry, 0);
          P.cose.en[1] = mezcla(34, 66, hecho) + 3 * late; P.cose.en[2] = 31 - 3 * late; P.guia.en[1] = 46 + 2 * sin(t * 2.6);
          const v = brilla() ? 1 : 0, a = pega('hechicero', 'aro izq', () => aros(21)), b = pega('hechicero', 'aro der', () => aros(14)), h = pega('hechicero', 'hebra', hebra);
          a.position.set(-(P.plan.en[0] + 13), mezcla(P.plan.en[1], P.cose.en[1], sigue) + 13, mezcla(P.plan.en[2], P.cose.en[2], sigue) + 21); a.rotation.x = -0.1; a.userData.pon(0.4 + t * 1.5, arma * v);
          b.position.set(P.guia.en[0] + 13, P.guia.en[1] + 9, P.guia.en[2] + 12); b.rotation.set(-0.1, 0.2, 0); b.userData.pon(1.1 - t * 1.9, max(arma, 0.8 * chico) * v);
          // La hebra va del círculo a la puntada que toca.
          const hk = sigue * (q < 13 ? 1 : 0) * arma * v; if (hk > 0.02) { const R = rasga(u0)[1][1], al = hecho * 130, c = aMedidas([R[0] + porDonde(al) * KR, 0.42 + al * KR, R[1] + 0.06], { p: o.position.toArray(), ry, alto: s.alto }), d = c.map((n, i) => n - a.position.getComponent(i)), l = Math.hypot(...d); h.position.copy(a.position); h.rotation.set(atan2(-d[1], d[2]), Math.asin(d[0] / l), 0); h.userData.pon(l, hk); } else h.userData.pon(1, 0);
          return { vuela: flota, viento: 0.16 + 0.5 * flota + 0.7 * viaja + 0.25 * arma, manos: [{ capas: [[P.cae, 1], [P.plan, max(arma, 0)], [P.cose, sigue]] }, { capas: [[P.cae, 1], [P.plan, 0.5 * viaja], [P.guia, max(arma, chico)], [P.venia, venia]] }], saluda: hola, brazo: -1, gira: -0.1 * arma + 0.35 * chico, cielo: 0.5 * hecho * arma, baja: 0.9 * venia + 0.15 * chico, mece: 0.2 * quieto * sin(t * 0.9), aire: 0.3 * tope((y - PISO) / 5), suelo: PISO, propio: true };
        }, { ...SUYO, aire: volando }],
        // La encontró él: se asusta, da un paso atrás y luego no le quita los ojos de encima.
        osezno: [-42, 106.9, 0.85, (t, s) => { const [u] = rasga(t), a = susto(u), k = vivas(u), at = entre(u, 0.4, 1, 7.7, 8.7); s.obj.position.x -= 0.62 * at; s.obj.position.z += 0.24 * at; return { anda: 0.55 * (entre(u, 0.4, 0.5, 0.75, 0.9) + entre(u, 7.6, 7.8, 8.6, 8.8)), zanco: -at * 0.5, manos: k > 0.02 ? undefined : [[V.junta, V.boca, a], [V.junta, V.boca, a]], cielo: 0.55 * asombro(u), baja: 0.6 * a, brinca: k > 0.5 ? brinco(u, 9.4, 11.2) : 0, saluda: 0.9 * k, brazo: 0, mece: 0.4 * sin(t * 1.4) * (1 - a), gira: 0.2 * asombro(u) }; }],
        osezna: [-28.5, 106.4, -0.9, mirando(-0.4, 0, (t) => ({ manos: [V.junta, V.junta], mece: 0.4 * sin(t * 1.5) }))], abuela: [-21, 104.8, -0.6, mirando(-0.5, 1)], panadera: [-26.6, 103.2, -0.5, mirando(-0.6, 2, (t) => ({ mece: 0.25 * sin(t), toma: 1 })), SUYO], cartero: [-23.7, 104.2, -0.7, mirando(-0.5, 0.6)],
        globero: [-51, 102.8, 0.7, mirando(0.4, 1.2, (t) => ({ mece: 0.3 * sin(t * 0.9), toma: 1 })), SUYO],
      },
      aparta: { cartero: null, panadera: [-28.1, 102.9], abuela: [-20.4, 104.4] },
      saca: () => [suelta('luces rasgadura', () => { const o = rasgadura(130), g = o; g.scale.setScalar(KR); const c = o.clone(false); c.add(o); c.scale.setScalar(KR); o.scale.setScalar(1); c.userData = o.userData; return c; }), ...[0, 1, 2, 3, 4].map((i) => suelta(`luces chispa ${i}`, () => destello(i % 2 ? '#ffd27a' : '#d79bff', 0.5, 0)))],
      remata(u0, t) {
        const [u, [, R]] = rasga(u0), g = cosas.get('luces rasgadura'), nace = paso(0.15, 0.75, u), cierra = paso(6.75, 7.5, u), arma = u > 0 ? paso(2.5, 3.1, u) * (1 - paso(6.9, 7.6, u)) : 0, f = u - 6.75;
        g.visible = u > 0 && u < 7.6; g.position.set(R[0], 0.42, R[1]); g.rotation.y = 0.12; g.userData.pon(puntadas(u).hecho, nace * (1 + 0.06 * sin(t * 7)) * (u > 0 ? 1 : 0), 1 - cierra);
        for (let i = 0; i < 5; i++) { const o = cosas.get(`luces chispa ${i}`), k = f > 0 && f < 0.8 ? 1 - f / 0.8 : 0, a = i * 1.26; o.position.set(R[0] + sin(a * 5) * f * 1.1, 0.42 + ((i + 0.5) / 5) * 130 * KR + f * 0.8, R[1] + 0.2 + cos(a * 3) * f * 0.5); o.userData.pon(0.52 * k, 0.9 * k); }
        // Los círculos alumbran a quien los lleva.
        if (arma > 0.01) luz.set(...enMundo([-10, 48, 46], { p: de.hechicero.obj.position.toArray(), ry: de.hechicero.obj.rotation.y, alto: 3.5 }), 3.8 * arma); else luz.set(0, -99, 0, 1);
      },
    }),
    // A las 17:30, una sola vez. Quien abra la app más tarde los encuentra prendidos.
    faroles: () => {
      const C = reloj.faroles = cuenta(), clip = (u) => { const w = C.w(u); return w < 0 ? -9 : w > 900 ? 99 : w - TV; };
      const cuanto = (c, i) => { const u = c - TIROS.find(([k]) => k === i)[1]; return u < 0.12 ? 0 : tope(paso(0.12, 0.3, u)); }, F = [0, 0, 0, 0, 0, 0];
      const mira = (c) => TIROS.reduce((q, [, s]) => max(q, entre(c, s - 0.3, s, s + 0.5, s + 0.8)), 0), hurra = (c) => TIROS.reduce((q, [, s]) => max(q, entre(c, s + 0.15, s + 0.35, s + 0.6, s + 0.9)), 0);
      const ven = (f, mas = {}) => (u) => { const c = clip(u), k = entre(c, 0.6, 1.4, 6.4, 7.4), a = entre(c, 6.6, 7.1, 10.4, 11), p = aplaude(f)(u); return { manos: p.manos.map((m) => ({ capas: [[V.junta, 1], [m, a]] })), cielo: 0.25 * k + 0.25 * k * mira(c), mece: 0.25 * sin(u + f), ...mas }; };
      return {
        fuera: ['panadera', 'globero', 'abuela'],
        estan: {
          // Se toca la sien, gira y los enciende con la mirada, uno por uno.
          visor: [-41.2, 101.2, 0.72, (u, s, t) => {
            const c = clip(u), ang = [[-1, 0.72], ...TIROS.map(([i, n]) => [n - 0.12, HACIA[i]]), [6.75, 0.62]]; let ry = 0.72, da = 0;
            for (let i = 1; i < ang.length; i++) { const k = paso(ang[i][0] - 0.62, ang[i][0], c); ry = mezcla(ry, ang[i][1], k); da = max(da, sin(PI * k)); }
            s.obj.rotation.y = ry;
            const sube = entre(c, 0.1, 0.75, 6, 6.7), v = brilla() ? 1 : 0, r = pega('visor', 'rayo', rayo, OJOS), ojo = pega('visor', 'ojo', () => destello('#ff2a14', 30, 0), [0, 77.5, 32]), al = pega('visor', 'al farol', () => destello('#ffb070', 62, 0)); let carga = 0, tiro = 0;
            for (const [i, n] of TIROS) { const w = c - n, k = entre(w, 0, 0.09, 0.36, 0.56); carga = max(carga, paso(-0.45, 0, w) * (1 - paso(0.3, 0.6, w))); if (k > tiro) { tiro = k; const R = RAYO[i]; r.rotation.set(R.rx, R.ry, 0); r.userData.pon(R.l, 40 * (0.55 + 0.45 * k), k * v); al.position.set(...R.b); al.userData.pon(62 * k, k * v); } }
            if (!tiro) { r.userData.pon(1, 1, 0); al.userData.pon(1, 0); }
            ojo.userData.pon(30 * carga, 0.7 * carga * v);
            return { manos: [[P.cae, P.sien, sube], P.cae], anda: 0.45 * da, zanco: ry * 0.7, cielo: 0.42 * mira(c), baja: 0.25 * entre(c, 6.7, 6.95, 7, 7.3), gira: 0.25 * sin(t * 0.33) * (c > 9 || c < -0.6 ? 1 : 0) * paso(9, 10.5, Math.abs(c)), mece: 0.2 * sin(t * 0.9) * (1 - sube) };
          }, SUYO],
          farolero: [-47.6, 97.7, 0, (u, s) => {
            const w0 = C.w(u), w = w0 > 900 ? 999 : w0, o = s.obj, n = w < T1 ? 0 : 1, z0 = n ? T1 : 0, v = w - z0, para = v < LUZ ? v : -1, k = para < 0 ? 0 : paso(0.1, 0.9, para) * (1 - paso(1.6, 2.4, para)), va = RONDA[n], [x, z, r, d, brio] = va.en(max(0, v - LUZ)), ult = n && v > LUZ + va.dura - 0.4, llegaA = n ? 0.7 : -0.95, sale = n ? -0.95 : 0;
            o.position.set(x, PISO, z);
            const kA = paso(LUZ - 0.2, LUZ + 0.6, v), kB = paso(LUZ + va.dura - 0.6, LUZ + va.dura + 0.2, v);
            o.rotation.y = mezcla(mezcla(sale, r > 1.7 && !n ? r - 2 * PI : r, kA), llegaA, kB);
            return { manos: [null, { capas: [[P.farol, 1], [V.enciende, k]] }], cielo: 0.55 * k + (ult ? 0.35 * entre(clip(u), 0.8, 1.6, 6.4, 7.4) : 0), anda: max(brio, 1.2 * kA * (1 - kA), 1.2 * kB * (1 - kB)), zanco: d / 1.9 };
          }, SUYO],
          osezno: [-37.7, 99.6, 1.1, (u, s) => { const c = clip(u), g = TIROS.reduce((q, [i, n]) => mezcla(q, atan2(FAROL[i][0] + 37.7, FAROL[i][2] - 99.6), paso(n - 0.2, n + 0.4, c)), 1.1), h = paso(5.6, 6, c) * (1 - paso(9.4, 10, c)); s.obj.rotation.y = mezcla(g, 0.5, paso(6, 6.9, c)); return { brinca: h > 0.5 ? brinco(c, 6.4, 8.8) : hurra(c) > 0.5 ? 0.5 * hurra(c) : 0, saluda: 0.9 * h, brazo: 0, manos: h > 0.02 ? undefined : [V.junta, V.junta], cielo: 0.5 * max(mira(c), entre(c, 0.6, 1.4, 6, 7)), mece: 0.4 * sin(u * 1.4) }; }],
          osezna: [-33.4, 106.6, 0.6, (u) => { const c = clip(u), h = entre(c, 6, 6.5, 9, 9.7); return { cielo: 0.5 * entre(c, 0.6, 1.4, 6.6, 7.6), gira: mezcla(-0.8, 0.5, paso(1.6, 5.4, c)) * entre(c, 0.4, 1.2, 6.4, 7.4), manos: h > 0.02 ? undefined : [V.junta, V.junta], saluda: 0.9 * h, brazo: 0, brinca: h > 0.5 ? brinco(c, 6.8, 8.6) : 0, mece: 0.4 * sin(u * 1.3 + 1) }; }],
          cartero: [-29.9, 107, -0.2, ven(0)], maestra: [-25.8, 106.8, -0.3, ven(1.4)],
        },
        ve: (u, viaje) => { C.ve(u, viaje); },
        prende() { const w = C.w(this.u ?? -1), c = w > 900 ? 99 : w - TV; for (let i = 0; i < 4; i++) F[i] = w < 0 ? 0 : cuanto(c, i); F[4] = w < 0 ? 0 : paso(0.9, 1.7, w); F[5] = w < 0 ? 0 : paso(T1 + 0.9, T1 + 1.7, w); return F; },
        mueve(u) { this.u = u; },
      };
    },
    // De 18:00 a 20:00: dejó el martillo parado de cabeza junto al comal. El osezno jala, no se mueve, se sacude y vuelve a probar.
    martillo: () => {
      const g = GUION.pupusas(), N = { p: [-28.4, PISO, 106.1], ry: 1.3, alto: 2.4 }, [mx, , mz] = enMundo([0, 0, 45], N), MANGO = [47, 55].map((y) => enMundo([0, y, 45], N)[1]), JALA = [0, 1].map((i) => ({ en: [5.5, 47 + 8 * i, 39], dedos: [-0.35, 0, 0.94], palma: [-0.94, 0, -0.35], polo: [40, 28, 2] }));
      const { osezna: _o, abuela: _a, musico: _m, ...siguen } = g.estan;
      return {
        ...g, fuera: ['abuela', 'osezna'],
        estan: {
          ...siguen,
          osezno: [N.p[0], N.p[2], N.ry, (t, s) => {
            const [u] = ciclo(t, 14), k = entre(u, 1, 1.7, 7, 7.7), a = max(entre(u, 1.9, 2.5, 3.4, 3.8), entre(u, 4.1, 4.8, 6.5, 6.9)), se = entre(u, 8, 8.4, 9.4, 9.9), ve = entre(u, 10.2, 10.8, 12.4, 13), e = s.alto / 100;
            JALA.forEach((m, i) => { m.en[1] = (MANGO[i] - PISO) / e; m.en[2] = 39 * (2.4 / s.alto); });
            s.obj.rotation.set(-0.13 * a + 0.012 * a * sin(t * 23), N.ry - 1.0 * ve, 0);
            return { manos: JALA.map((m, i) => ({ capas: [[V.junta, 1], [m, k], [i ? V.abre : V.reposa, 0.5 * se * (0.6 + 0.4 * sin(t * 15 + i * 2))]] })), baja: 0.5 * k - 0.9 * a, cielo: 0.15 * k + 0.4 * ve, prepara: 0.4 * a, gira: -0.2 * ve, mece: 0.5 * a * sin(t * 9) + 0.35 * sin(t * 1.3) * (1 - k), anda: 0.45 * 4 * ve * (1 - ve), zanco: ve * 0.6, propio: true };
          }],
          globero: [-42.2, 103.8, 0.6, (t) => ({ mece: 0.3 * sin(t * 0.9), gira: 0.1 }), SUYO],
          martillo: [-23.4, 102.8, 0.12, (t) => { const [m, b] = bebe(t, 13, 5), u = ciclo(t, 14)[0], mira = entre(u, 2, 2.8, 9.6, 10.8); return { manos: [P.puno, m], gira: (-0.62 * mira + 0.12 * sin(t * 0.4) * (1 - mira)) * (1 - b), baja: 0.22 * mira + 0.1 * b, mece: 0.15 * sin(t * 0.8), viento: 0.12 }; }, SUYO],
        },
        saca: () => [...g.saca(), pieza('mazo', () => { const o = COSAS.martilloR(); o.scale.setScalar(0.037); o.rotation.x = PI; const h = o.clone(false); h.geometry = o.geometry.clone().rotateX(PI); h.rotation.x = 0; return h; }, mx, PISO + 1.12, mz, 1.3)],
        lleva: () => [...g.lleva().filter((o) => !de.abuela.obj.getObjectById(o.id)), taza('martillo', 1, 1.4)],
      };
    },
    // De 20:00 a 22:00: lo de siempre, con dos que descansan del oficio.
    fresca: () => {
      const g = GUION.fresca(), { cartero: _c, ...siguen } = g.estan;
      conFuego('armadura');
      return {
        ...g, fuera: ['cartero', 'globero'],
        estan: {
          ...siguen,
          escudo: [-27.4, 101.8, -0.45, (t) => { const [m] = bebe(t, 11, 3); return { manos: [m, P.cae], gira: 0.3 * sin(t * 0.36), mece: 0.2 * sin(t * 0.9) }; }, SUYO],
          armadura: [-23.4, 103.4, -0.1, (t, s) => { const [u] = ciclo(t, 13), k = entre(u, 1, 1.8, 4.2, 5), m = entre(u, 7, 7.8, 11, 11.8); s.pecho(t, 0.6 + 0.4 * sin(t * 1.3)); s.fuego(t, 0); return { manos: [[P.cae, P.saluda, k], [P.cae, P.ofrece, 0.8 * m]], ...(k > 0.02 && { saluda: k, brazo: -1 }), cielo: 0.1 + 0.4 * m, gira: -0.3 * m, mece: 0.2 * sin(t * 0.8) }; }, { ...SUYO, aire: volando }],
        },
        aparta: { armadura: [-20.4, 103.6], escudo: [-28, 101.4] },
        lleva: () => [...g.lleva().filter((o) => !de.cartero.obj.getObjectById(o.id)), taza('escudo', 0)],
      };
    },
    // Cuando de verdad toca lluvia: al empezar alza el martillo, le cae un rayo y se suelta el agua. Él no la decide.
    trueno: () => {
      const g = GUION.lluvia(), C = cuenta(), { cartero: _c, maestra, globero, ...siguen } = g.estan;
      return {
        ...g, fuera: ['musico', 'cartero'],
        estan: {
          ...siguen, maestra: [-29.4, 101.6, -0.3, ...maestra.slice(3)], globero: [-50.8, 103, 0.7, ...globero.slice(3)],
          martillo: [-25.2, 104.6, -0.3, (u, s, t) => {
            const w = C.w(u), c = w < 0 ? -1 : w > 900 ? 99 : w - 0.6, sube = entre(c, 0.75, 1.55, 11, 12.4), v = brilla() ? 1 : 0, [q] = ciclo(t, 31), mira = c > 14 ? entre(q, 4, 5, 9, 10) : 0, ray = GOLPES.map(([n0], i) => pega('martillo', `rayo ${i}`, () => { const o = relampago(i); void n0; return o; }, [46, 108, 10])), br = pega('martillo', 'brillo', () => destello('#9cc8ff', 30, 0), [46, 108, 10]); let d = 0;
            GOLPES.forEach(([n0, , k], i) => { const x = c - n0, f = x >= 0 && x < 0.34 ? (x > 0.09 && x < 0.15 ? 0.35 : 1) * (1 - paso(0.2, 0.34, x)) : 0; ray[i].userData.pon(f * (0.6 + 0.4 * k) * v); d = max(d, f * k); });
            br.userData.pon(mezcla((30 + 8 * sin(t * 19)) * entre(c, 1.2, 1.7, 5, 6), 150, d), max(0.5 * entre(c, 1.2, 1.7, 5, 6), 0.9 * d) * v);
            return { manos: [P.puno, [P.llevaMartillo, P.alto, sube]], baja: 0.5 * entre(c, 0.35, 0.7, 0.75, 1.2), cielo: 0.7 * entre(c, 0.75, 1.55, 10.6, 11.6) + 0.45 * mira, gira: 0.3 * entre(c, 5, 5.7, 9, 10) + 0.2 * sin(t * 0.3) * (c > 13 ? 1 : 0) * (1 - mira), viento: 0.15 + 0.45 * paso(1.2, 2.3, c), mece: 0.15 * sin(t * 0.8) };
          }, SUYO],
        },
        lleva: () => [...g.lleva().filter((o) => !de.cartero.obj.getObjectById(o.id)), lleva('martillo', 'martillo', 1, () => COSAS.martilloR(), P.alto)],
        ve: (u, viaje) => { C.ve(u, viaje); },
      };
    },
  };
  // (669) Las fechas del pueblo, y lo que cambia con ellas en los ratos de todos los días: la bufanda de esas semanas, el hilo del que trepa y el día que anduvo de pie.
  const { F, viste, foquitos, seCuelga } = fiestas({ GUION, P, TALLA, invita, lleva, enCabeza, cinne, cosas, de, hoy, reloj: delDia, foto, pieza, pega, taza, aMedidas, enMundo, volando, volandoPor, conFuego, cuelga, porSuHilo, DEL_HILO, RAMA, baja: () => { bajado = 1; }, aplaude });
  const siesta = G.siesta;
  G.siesta = () => (seCuelga() ? siesta() : GUION.siesta());
  // (669) La clase de las ocho es la de siempre; aquí el cartero la mira un paso más a la derecha, que desde la portada le quedaba pegado a la cara del globero.
  G.clases = () => { const g = GUION.clases(), [, , , hace] = g.estan.cartero; return { ...g, estan: { ...g.estan, cartero: [-21.2, 103.7, -0.6, hace] } }; };
  for (const [k, hace] of Object.entries(G)) G[k] = (dato) => { const g = hace(dato), lleva = g.lleva; return Object.assign(g, { lleva: () => { viste(Object.keys(g.estan)); if (g.estan.trepa) foquitos(false); return lleva?.call(g) ?? []; } }); };
  return { ...G, ...F };
}
