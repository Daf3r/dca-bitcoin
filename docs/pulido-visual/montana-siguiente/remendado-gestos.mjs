// Lo que hacen los diez en las fiestas que más se viven en la casa, segundo a segundo. Cada gesto es una función del reloj: `gesto(t)` devuelve quién está, dónde y con qué postura ({ osos, cosas, sin, petalos… }).
// De aquí salen la foto (remendado-dia.mjs) y la tira de cuadros (TIRA=1 SOLO=f-boda node remendado-dia.mjs <carpeta>). La ficha, en remendado-guion.md.
export const PISO = 0.32;
export const tope = (x) => Math.min(1, Math.max(0, x)), paso = (a, b, x) => { const k = tope((x - a) / (b - a)); return k * k * (3 - 2 * k); }, mezcla = (a, b, k) => a + (b - a) * k, punto = (a, b, k) => a.map((n, i) => mezcla(n, b[i], k));
/** Entra de `a` a `b`, se queda y sale de `c` a `d`. */
export const entre = (t, a, b, c, d) => paso(a, b, t) * (1 - paso(c, d, t)), ciclo = (t, c) => ((t % c) + c) % c;
/** Una postura de la patita entre dos. */
export const postura = (a, b, k) => Object.fromEntries(Object.keys(a).map((c) => [c, punto(a[c], b[c], k)]));
/** Varias, una detrás de otra: [[segundo en que ya está, postura]…]; `dura`, lo que tarda en llegar. */
const vaCon = (u, l, dura = 0.9) => l.slice(1).reduce((q, [s, p, d = dura]) => postura(q, p, paso(s - d, s, u)), l[0][1]);
export const enMundo = ([x, y, z], { p, ry, alto }) => { const s = alto / 100, c = Math.cos(ry), n = Math.sin(ry); return [p[0] + (x * c + z * n) * s, (p[1] ?? PISO) + y * s, p[2] + (z * c - x * n) * s]; };
/** Al revés: un punto del valle, en las medidas de ese oso. */
export const aMedidas = ([x, y, z], { p, ry, alto }) => { const s = alto / 100, d = [(x - p[0]) / s, (y - (p[1] ?? PISO)) / s, (z - p[2]) / s], c = Math.cos(ry), n = Math.sin(ry); return [d[0] * c - d[2] * n, d[1], d[0] * n + d[2] * c]; };
/** Alguien parado en `x`, `z`, mirando hacia `ry`. */
export const de = (quien, alto, x, z, ry, mas = {}) => ({ quien, alto, p: [x, null, z], ry, t: 1.3, fase: 0, ...mas, pose: { mece: 0, ...mas.pose } });
export const nino = (quien, x, z, ry, pose = {}, mas = {}) => de(quien, quien === 'osezno' ? 2.4 : 2.35, x, z, ry, { t: 3, fase: 0.4, guarda: true, ...mas, pose });

export const CAE = { en: [31, 24, 9], dedos: [0.05, -1, 0.15], palma: [-1, 0, 0.1], polo: [40, 30, -6] }, TAZA = { en: [24, 42, 30], dedos: [-0.5, 0.1, 0.86], palma: [-0.86, 0, -0.5], polo: [42, 28, 4] };
export const JUNTA = { en: [4.6, 37, 29], dedos: [-0.1, 0.85, 0.45], palma: [-1, 0, 0], polo: [32, 26, 6] }, CAJA = { en: [15.5, 33, 28], dedos: [-0.15, 0.1, 1], palma: [-1, 0.25, 0], polo: [36, 24, 4] }, VARA = { en: [29, 41, 25], dedos: [-0.1, 0.12, 1], palma: [-1, 0.1, 0], polo: [38, 26, 0] }, BRINDIS = { en: [35, 75, 20], dedos: [-0.3, 0.5, 0.8], palma: [-0.9, 0, 0], polo: [44, 46, 2] };
const HUELE = { en: [22, 45, 32], dedos: [-0.55, 0.12, 0.83], palma: [-0.83, 0, -0.55], polo: [44, 30, 4] };

/** Un paseo por puntos: dónde va en el segundo `u`, hacia dónde mira y cuántos pasos lleva. Sale y llega despacio. */
const pasea = (P, t0, t1, zancada = 1.95) => {
  const n = 60, spl = (k) => { const m = P.length - 1, i = Math.min(m - 1, Math.floor(k * m)), f = k * m - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(m, i + 2)]; return [0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3)); };
  const Q = Array.from({ length: n + 1 }, (_, i) => spl(i / n)), L = [0];
  for (let i = 1; i <= n; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
  return (u) => {
    const k = paso(t0, t1, u), s = k * L[n]; let i = 1; while (i < n && L[i] < s) i++;
    const f = (s - L[i - 1]) / (L[i] - L[i - 1]), a = Q[i - 1], b = Q[i];
    return { x: mezcla(a[0], b[0], f), z: mezcla(a[1], b[1], f), rumbo: Math.atan2(b[0] - a[0], b[1] - a[1]), anda: entre(u, t0, t0 + 0.7, t1 - 0.8, t1), zanco: s / zancada };
  };
};
/** De un rumbo a otro por el lado corto. */
const giro = (a, b, k) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };

// ── 10 de mayo: el de las garras y la flor ──
// Llega el último y no se anima a acercarse; la abuela va por él. Una vez cada media hora: `u`, los segundos desde que empieza; antes y después está como al principio.
export const MANANITAS = { dura: 30, cuadros: [1.5, 6, 9.2, 12, 14.2, 17, 22, 28] };
export const mananitas = (u) => {
  const EL = [-41.75, 105], ELLA = [-39.4, 104.9], CASA = [-33.4, 97.7], va = pasea([CASA, [-35.1, 99.6], [-36, 101.9], [-37.2, 104], ELLA], 3.6, 9.6, 1.8), vuelve = pasea([ELLA, [-37.4, 104], [-36, 101.9], [-35.1, 99.6], CASA], 19.6, 25.8, 1.8);
  const yendo = u < 14, a = yendo ? va(u) : vuelve(u), haciaEl = -0.4, haciaElla = 0.9; // los dos un poco de frente, para que se vea la flor
  const ry = yendo ? giro(giro(0.02, a.rumbo, paso(3.2, 4.4, u)), haciaEl, paso(8.4, 9.8, u)) : giro(giro(haciaEl, a.rumbo, paso(18.9, 20.6, u)), 0.02, paso(24.6, 26.2, u));
  const abuela = { alto: 3.2, p: [a.x, null, a.z], ry }, yo = { alto: 3.3, p: [EL[0], null, EL[1]], ry: giro(0.62, haciaElla, paso(7.6, 9, u) * (1 - paso(20.4, 22, u))) };
  // La flor pasa de una patita a la otra en un punto del aire; de ahí salen las dos posturas.
  const T = 12.6, fijo = { ...yo, ry: haciaElla }, W = [mezcla(EL[0], ELLA[0], 0.5), PISO + 1.34, mezcla(EL[1], ELLA[1], 0.5) + 0.84], enEl = aMedidas(W, fijo), enElla = aMedidas(W, { ...abuela, p: [ELLA[0], null, ELLA[1]], ry: haciaEl });
  const DA = { en: [-enEl[0], enEl[1], enEl[2] - 5], dedos: [-0.2, 0.05, 0.97], palma: [-0.97, 0, -0.2], polo: [44, 28, 6] }, TOMA_ = { en: [-enElla[0], enElla[1], enElla[2] - 5], dedos: [-0.2, 0.05, 0.97], palma: [-0.97, 0, -0.2], polo: [44, 28, 6] };
  const tiene = u >= T && u < 27.4, suya = u < T, sorpresa = entre(u, 9, 9.35, 9.7, 10.3), venia = entre(u, 15.4, 16.2, 17, 18);
  const flor = [{ que: 'florR' }], canta = 0.5 * Math.sin(u * 2.6);
  return {
    sin: ['abuela', 'osezna'],
    osos: [
      { quien: 'garras', ...yo, t: 1 + u, fase: 0, ...(suya && { da: [[0, ...flor]] }),
        manos: [vaCon(u, [[0, TAZA], [3.4, HUELE], [6.4, TAZA], [11.6, DA, 1.5], [14.2, CAE, 1.3]]), CAE],
        pose: { mece: 0, baja: 0.3 * entre(u, 2.6, 3.4, 5, 6) + 0.35 * sorpresa + 0.75 * venia, mira: [-0.25 * entre(u, 6, 6.8, 8, 9) + 0.5 * entre(u, 18.4, 19.4, 21, 23), 0], gira: 0.35 * entre(u, 12.9, 13.7, 14.4, 15.4) } },
      { quien: 'abuela', ...abuela, comoHoy: Math.hypot(a.x - CASA[0], a.z - CASA[1]) < 0.05, t: 1 + u, fase: 0.2, guarda: true, ...(tiene && { da: [[0, ...flor]] }),
        manos: [vaCon(u, [[0, JUNTA], [4.4, CAE], [12.2, TOMA_, 1.4], [14.4, HUELE, 1.2], [18.4, CAJA], [27.8, JUNTA]]), vaCon(u, [[0, JUNTA], [4.4, CAE], [16, { en: [6, 38, 35], dedos: [-0.6, 0.5, 0.6], palma: [-0.3, -0.1, -0.95], polo: [40, 24, 8] }, 1.2], [18.4, CAE], [27.8, JUNTA]])],
        pose: { anda: a.anda, zanco: a.zanco, mece: (1 - a.anda) * canta * (u < 3 || u > 26 ? 1 : 0.2), baja: 0.4 * entre(u, 13.7, 14.4, 15.2, 16) + 0.3 * venia, gira: -0.35 * entre(u, 9, 10, 18, 19) } },
      nino('osezna', -34.3, 102.3, 0.3, { mece: 0.6 * Math.sin(u * 2.6), saluda: 0.8 * entre(u, 12.8, 13.3, 15.4, 16), brazo: -1 }, { t: 1 + u, da: [[1, { que: 'ramo', con: ['#ef7fa0', '#ffffff'] }]], manos: [CAE, CAJA] }),
    ],
  };
};

// ── Jueves y Viernes Santo: quieto ──
// Lo único que se mueve es que respira. El reloj de la postura va más despacio que el de los demás.
export const SILENCIO = { cuadros: [0, 3, 6, 9] };
export const silencio = (t) => ({ osos: [de('escudo', 3.5, -23.4, 104, -0.5, { t: t * 0.75, guarda: true, manos: [JUNTA, JUNTA], pose: { baja: 0.62 } })] });

// ── 5 y 6 de agosto, de día: la tira de papel picado, entre el que trepa y el cartero ──
export const ADORNA = { dura: 16, cuadros: [0.5, 3, 5, 7.2, 9.4, 12, 14.5] };
/** Un punto de la patita de quien cuelga de cabeza. */
const colgado = ([x, y, z], o) => enMundo([-x, -y, z], o);
export const adorna = (t) => {
  const u = ciclo(t, 16), o = { quien: 'trepa', alto: 2.7, p: [-37.4, 6.6, 97.9], ry: 0.25 }, cartero = { p: [-28, PISO + 1.6, 98.6], ry: 2.6, alto: 3.55 };
  // Está floja; los dos tiran a la vez, se tensa (y rebota un poco), él la amarra y la prueba de un tirón.
  const tira = paso(2.2, 4.6, u) * (1 - paso(14.8, 16, u)), rebote = u > 4.6 ? 0.16 * Math.exp(-1.6 * (u - 4.6)) * Math.sin((u - 4.6) * 6) : 0, amarra = entre(u, 6, 6.8, 9.6, 10.4), prueba = entre(u, 10.9, 11.3, 11.5, 12.1), a = amarra * (u - 6) * 5.2;
  const TIENE = { en: [mezcla(30, 39, tira) + 5 * prueba, mezcla(34, 26, tira), 20], dedos: [0.75, 0.2, 0.62], palma: [-0.3, -0.9, 0], polo: [46, 22, -6] }, HILO = { en: [7, 14, 25], dedos: [-0.5, 0, 0.8], palma: [-0.8, 0, -0.6], polo: [40, 20, 10] };
  const NUDO = { en: [-(TIENE.en[0] - 9) + 4 * Math.cos(a), TIENE.en[1] + 3 + 4 * Math.sin(a), 27], dedos: [-0.85, 0.1, 0.5], palma: [-0.3, -0.2, -0.9], polo: [30, 20, 18] };
  const A = colgado([-(TIENE.en[0] + 8), TIENE.en[1] + 2, TIENE.en[2] + 8], o), B = enMundo([44, 84, 18], cartero);
  return {
    osos: [{ ...o, t: 1 + u, fase: 0, manos: [TIENE, postura(HILO, NUDO, amarra)], pose: { voltea: 1, sienta: 1, mira: [-0.35 * tira, 0.1], mece: 0.5 * Math.sin(t * 1.1) * (1 - 0.6 * tira) + 0.8 * prueba } }],
    cosas: [{ que: 'hiloR', con: [62], p: enMundo([0, -20, 25], o), s: 0.027 }, { que: 'picadoR', con: [A, B, mezcla(1.75, 0.62, tira) + rebote], p: [0, 0, 0] }],
  };
};

// ── 5 y 6 de agosto, de noche: el rey no baila ──
export const BAILE = { dura: 18, cuadros: [1.2, 1.8, 6, 8.6, 10.5, 13, 16.2] };
export const baile = (t) => {
  // La bota va con la música (los demás se mecen con 2.6): sube la punta en un compás y la baja en el otro. Cuando el osezno voltea, la deja plantada y mira a otro lado.
  const u = ciclo(t, 18), visto = entre(u, 7.4, 7.9, 12.6, 13.4), cree = entre(u, 6.6, 7.9, 12, 13.2), compas = Math.max(0, Math.sin(t * 5.2)) ** 0.8 * (1 - visto), risa = entre(u, 13.6, 14, 15.4, 16);
  return {
    sin: ['osezno'],
    osos: [
      de('rey', 3.7, -44.8, 108.8, 0.6, { t: 1 + t, pose: { bota: compas, mece: 0.12 * Math.sin(t * 2.6) * (1 - visto), mira: [-0.1 - 0.75 * entre(u, 7.7, 8.5, 12, 13.2), -0.1], baja: 0.06 * compas } }),
      nino('osezno', -41.6, 107.4, 0.35 - 1.1 * cree, { gira: -0.55 * cree, mece: 0.5 * Math.sin(t * 2.6) * (1 - cree), anda: 0.4 * (entre(u, 6.6, 6.9, 7.6, 7.9) + entre(u, 12, 12.3, 12.9, 13.2)), zanco: 0.9 * cree, cielo: 0.3 * cree, brinca: risa ? ((u - 13.6) / 0.6) % 1 * (risa > 0.02 ? 1 : 0) : 0 }, { t: 1 + t, da: [[1, { que: 'elote' }]], manos: [CAE, vaCon(ciclo(u + 9, 18), [[0, VARA], [2, HUELE], [4.4, VARA]])] }),
    ],
  };
};

// ── Las patrias ──
const FRENTE = { en: [35, 73, 13], dedos: [-0.72, 0.62, 0.3], palma: [-0.2, -0.6, 0.77], polo: [56, 50, -4] };
export const DESFILE = { cuadros: [30, 36, 39, 43, 48, 52, 56, 60] };
/** Firme, con la banderita. Se lleva la mano a la frente cuando la bandera dobla la esquina y la baja cuando pasó el último. En la app sale de dónde va la fila; aquí, de su vuelta. */
export const desfile = (t) => {
  const u = ciclo(t, 36.2), k = Math.max(paso(35, 35.8, u), 1 - paso(17.4, 18.4, u)), ondea = 0.5 + 0.5 * Math.sin(t * 2.2);
  return { osos: [de('escudo', 3.5, -44.6, 108.6, mezcla(0.6, 0.85, k), { t: 1 + t, da: [[0, { que: 'banderitaR', con: [-1] }]], manos: [postura(VARA, { ...VARA, en: [31, 46, 24] }, k * ondea), postura(CAE, FRENTE, k)], pose: { cielo: 0.08 * k } })] };
};
export const PATRIA = { cuadros: [20, 21, 22] };
export const patria = (t) => ({ osos: [de('escudo', 3.5, -22, 103.6, -0.6, { t: 1 + t, da: [[1, { que: 'banderitaR' }]], manos: [CAE, postura({ ...VARA, en: [35, 44, 23] }, BRINDIS, 0.25 + 0.25 * Math.sin(t * 2.2 + 2))], pose: { mece: 0.4 * Math.sin(t * 1.6 + 2) } })] });

/** El 14, de noche: la fila da la vuelta por donde está él. Sube su farolito para alumbrarles la esquina y lo baja cuando pasó el último. */
export const FAROLITOS = { cuadros: [4, 7, 9, 11.5, 14, 17, 19.5, 22] };
export const farolitos = (t) => {
  const u = ciclo(t, 59.4), k = entre(u, 6, 7.8, 19, 21), ALUMBRA = { en: [38, 66, 22], dedos: [0.1, 0.35, 0.92], palma: [-0.9, 0.2, 0], polo: [48, 42, 0] };
  return { osos: [de('visor', 3.6, -20.8, 103, -0.75, { t: 1 + t, da: [[0, { que: 'farolito', con: ['#2f6fc0', -1] }]], manos: [postura(VARA, ALUMBRA, k), CAE], pose: { baja: 0.14 * k, mece: 0.2 * Math.sin(t * 1.2) } })] };
};

// ── Difuntos: sin música ──
export const DIFUNTOS = { dura: 24, cuadros: [1, 6, 8.5, 12, 15, 19, 23] };
/** El osezno está a su lado, con las demás. El rey mira la flor que le dio y vuelve a bajar la cabeza. Nada más. */
export const difuntos = (t) => {
  const u = ciclo(t, 24), k = entre(u, 5, 8, 13, 16), PECHO = { en: [13, 24, 35], dedos: [-0.6, 0.1, 0.8], palma: [-0.8, 0, -0.6], polo: [44, 18, 6] };
  return { sin: ['musico', 'osezno'], osos: [nino('osezno', -44.2, 109.1, 0.25, { baja: 0.2, mece: 0.2 * Math.sin(t * 0.9), gira: -0.3 * entre(u, 17, 18, 21, 22) }, { t: 1 + t, da: [[1, { que: 'ramo', con: ['#ef7fa0', '#ffffff'] }]], manos: [CAE, CAJA] }), de('rey', 3.7, -46.6, 108.8, 0.5, { t: t * 0.8, da: [[1, { que: 'florR' }]], manos: [{ en: [6, 22, 34], dedos: [-0.8, 0.15, 0.5], palma: [-0.4, 0, -0.9], polo: [40, 16, 8] }, postura(PECHO, { ...HUELE, en: [25, 40, 34] }, k)], pose: { baja: mezcla(0.62, 0.3, k), mira: [-0.12 * k, 0] } })] };
};
export const VELITAS = { cuadros: [0, 3, 6, 9] };
export const VELA = { en: [10.5, 37, 28], dedos: [-0.25, 0.5, 0.8], palma: [-1, 0, -0.2], polo: [32, 24, 8] };
export const velitas = (t) => ({
  sin: ['musico'], // no suelta la guitarra: esas noches se queda en casa
  osos: [de('hechicero', 3.5, -44.6, 108, 0.5, { t: t * 0.8, da: [[1, { que: 'vela' }]], manos: [{ en: [7, 26, 32], dedos: [-0.7, 0.1, 0.7], palma: [-0.2, 0.95, -0.1], polo: [40, 16, 4] }, { ...VELA, en: [36, 38, 30], dedos: [-0.35, 0.3, 0.88] }], pose: { baja: 0.42 } })],
});

// ── La boda: los pétalos, más despacio ──
export const BODA = { dura: 26, cuadros: [1, 4.5, 6.5, 10, 14, 18, 21, 25] };
/** A qué paso caen los pétalos en el segundo `u` de la vuelta (1, como siempre). */
const brio = (u) => 1 - 0.82 * entre(u, 4, 6.4, 16, 18.6);
const PIERDE = Array.from({ length: 261 }, (_, i) => (i ? (1 - brio(i / 10 - 0.05)) * 0.1 : 0)).reduce((l, x) => [...l, (l.at(-1) ?? 0) + x], []);
export const boda = (t) => {
  const u = ciclo(t, BODA.dura), i = Math.min(259, Math.floor(u * 10)), k = entre(u, 3.2, 5.8, 16.4, 18.8), late = Math.sin(u * 1.5) * k;
  const ALZA = (s) => ({ en: [44, 82 + 1.6 * late * s, 17], dedos: [0.28, 0.92, 0.25], palma: [-0.15, -0.2, 0.97], polo: [52, 44, 0] }), ANTES = { en: [22, 34, 30], dedos: [0.05, 0, 1], palma: [0, 1, 0], polo: [46, 26, 2] };
  const m = (s) => vaCon(u, [[0, CAE], [3.4, ANTES, 1.2], [5.8, ALZA(s), 2], [18.8, CAE, 2.4]]);
  return {
    petalos: Math.floor(t / BODA.dura) * PIERDE.at(-1) + mezcla(PIERDE[i], PIERDE[i + 1], u * 10 - i),
    osos: [de('hechicero', 3.5, -49.2, 107.6, 0.6, { t: 1 + t, manos: [m(1), m(-1)], pose: { cielo: 0.42 * k, viento: 0.22 * k, mece: 0.15 * Math.sin(t * 1.2) } })],
  };
};
