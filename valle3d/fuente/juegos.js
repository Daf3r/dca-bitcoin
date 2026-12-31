// (766) A qué juegan los cinco en el prado: la lleva y la pelota que Puppy trae de vuelta. Aquí está la cuenta: para un segundo del juego, dónde va cada uno, a qué paso y qué hacen sus manos. No se dibuja nada; quién va a qué hora lo dice
// app/static/hermanos-3d.js. Cada juego es una vuelta que empieza y acaba con todos en el mismo sitio (tres-lugares.js: `RATOS`), así que se repite las veces que quepan y entre una y otra toman aire.
import { RONDAS_DEL_PRADO } from '../../app/static/hermanos-3d.js';
import { ALCANZA, bota, CINCO, corto, enVuelta, FILA, L, pasos, porVia, TAPA, respira, tramo, VUELTA } from './juegos-base.js';
import { barrilete } from './barrilete.js';
import { ACTOS } from './plaza-lugares.js';
import { PROPIO } from './juego-propio.js';
import { bandeja, carrera, escondidas, hombros } from './juegos-mas.js';
import { TOMA as V } from './gestos.js';
import { capas, entre } from './tres-lugares.js';
import { mezcla, paso, tope } from './util.js';

const { abs, atan2, cos, floor, hypot, max, min, sin } = Math;
export { CINCO, L, pasos };

// ── La lleva ── Dan vueltas por el prado, todos para el mismo lado. Quien la lleva cuenta con los ojos tapados, corre y alcanza al de adelante; ahora la lleva él. En cada vuelta le toca una vez a cada uno.
/** A cuánto quedan cuando uno alcanza al otro. */
const toca = (i, j) => 0.42 * (L[CINCO[i % 5]] + L[CINCO[j % 5]]);
/** `CORRE`, lo que dura cada persecución; `RIE`, lo que se ríen después; `JUNTA`, lo que tardan en juntarse al final. `AVANZA`: lo que alcanza a correr el perseguido. */
const CORRE = 10.4, RIE = 2.4, JUNTA = 10, CUENTA = 2.9, AVANZA = [12.6, 14, 14, 14, 14], SIGUE = 7, DESDE = -17.2;
/** Dónde está cada uno al empezar y en cada alcance, en metros de vuelta. */
const HITOS = (() => {
  const s0 = [0]; for (let i = 1; i < 4; i++) s0[i] = s0[i - 1] + toca(i - 1, i) * 1.12;
  s0[4] = -toca(4, 0) * 1.12;
  const S = [s0];
  for (let k = 0; k < 5; k++) {
    const p = S[k], n = [], t = (k + 1) % 5, hueco = [toca(k, k + 1), SIGUE], resto = (VUELTA - hueco[0] - hueco[1]) / 3;
    n[t] = p[t] + AVANZA[k];
    for (let j = 1; j < 4; j++) n[(t + j) % 5] = n[(t + j - 1) % 5] + (j === 1 ? hueco[1] : resto);
    n[k] = n[t] - hueco[0];
    S.push(n.map((v, i) => { let w = v; while (w - p[i] < -1e-6) w += VUELTA; while (w - p[i] > VUELTA) w -= VUELTA; return w; }));
  }
  const n = Math.ceil(max(...S[5].map((v, i) => (v - s0[i]) / VUELTA)) - 0.001);
  return [...S, s0.map((v) => v + n * VUELTA)].map((l) => l.map((v) => v + DESDE));
})();
const LEG = CORRE + RIE, T1 = 5 * LEG + JUNTA;
/** En qué va la lleva en el segundo `u`: qué persecución, sus segundos, y si ya se están juntando. */
const enLleva = (u) => { const k = min(5, floor(u / LEG)); return { k, w: u - k * LEG }; };
/** A qué segundo sale y llega cada uno en la persecución `k`. */
const horario = (i, k) => (k === 5 ? [[0.9, 0.7, 0.5, 0.3, 1.5][i], JUNTA - [0.9, 1.7, 2.1, 2.5, 0.4][i]] : i === k ? [CUENTA, CORRE] : i === (k + 1) % 5 ? [0.8, CORRE] : i === (k + 4) % 5 ? [CUENTA + 1.1, CORRE + 1.2] : [0.4 + 0.2 * ((k - i + 8) % 5), CORRE + 0.7]);
/** Hacia dónde miran parados: al que viene detrás, si los persiguen; a quien los mira, cuando se juntan. */
const metro = (i, u) => { const { k, w } = enLleva(u); return tramo(HITOS[k][i], HITOS[k + 1][i], ...horario(i, k), w); };
const LLEVA = CINCO.map((q, i) => pasos((u) => {
  const { k, w } = enLleva(u), s = metro(i, u), n = (i === (k + 1) % 5 && k < 5 ? 0.45 : 0.2) * sin(s * 0.7 + i * 2) * paso(0, 3, s - HITOS[k][i]) * paso(0, 3, HITOS[k + 1][i] - s), [x, z] = enVuelta(s, n), [ax, az] = enVuelta(s + 0.6, n), por = atan2(ax - x, az - z), al = k > 0 && k < 5 && w < CUENTA && i !== (k + 4) % 5 ? 0.35 : k === 5 || (k === 0 && w < 0.4) ? 0.85 : 0.3;
  return [x, z, por + corto(-0.05 - por) * al];
}, T1, L[q]));
function haceLleva(q, u, resto) {
  const i = CINCO.indexOf(q), H = { cola: 1 }, { k, w } = enLleva(u);
  if (u < 0 || u >= T1) return respira(q, u, T1, resto);
  if (k === 5) { const ya = paso(horario(i, 5)[1] - 0.6, horario(i, 5)[1] + 0.4, w); return { ...H, gira: 0.3 * sin(u + i), manos: [capas([V.sube, 0.5 * (1 - ya) * entre(0.5, 1.2, 4, 5, w)]), null] }; }
  const lleva = i === k, huye = i === (k + 1) % 5, fue = i === (k + 4) % 5 && k > 0, cuenta = lleva ? entre(0.1, 0.7, CUENTA - 0.5, CUENTA + 0.1, w) : 0, alcanza = lleva ? entre(CORRE - 2.6, CORRE - 1.2, CORRE + 0.25, CORRE + 0.8, w) : 0, fin = w - CORRE, gana = lleva ? entre(0.5, 0.9, RIE - 0.5, RIE + 0.1, fin) : 0, ay = huye ? entre(-0.1, 0.2, RIE - 0.7, RIE, fin) : 0, rie = !lleva && !huye ? entre(0.9, 1.4, RIE - 0.4, RIE + 0.1, fin) : 0, burla = !lleva && !fue ? entre(0.1, 0.5, 1.6, 2.4, w) * (1 - paso(0.7, 1.6, w) * (huye ? 1 : 0.4)) : 0;
  // El perseguido voltea a ver si ya lo alcanzan; los demás, a ver cómo va.
  const atras = huye ? entre(3.4, 4, 5, 5.6, w) + entre(7, 7.5, 8.6, 9.1, w) : !lleva ? 0.7 * entre(4 + i * 0.4, 4.6 + i * 0.4, 6 + i * 0.4, 6.8 + i * 0.4, w) : 0;
  return { ...H, baja: 0.3 * cuenta + 0.12 * ay, prepara: 0.35 * cuenta * abs(sin(w * 5)) + 0.7 * entre(-0.06, 0.16, 0.3, 0.7, fin) * (huye || lleva ? 1 : 0), brinca: gana > 0.3 ? bota(CORRE + 0.7, 2, w) : 0, gira: (i % 2 ? 1 : -1) * 0.95 * atras, cielo: 0.15 * gana + 0.1 * atras, ladea: 0.12 * ay * sin(w * 9), mece: 0.55 * (rie + burla) * sin(u * 8 + i), manos: [
    capas([TAPA, cuenta], [ALCANZA, alcanza], [V.sube, max(gana, 0.8 * burla)], [V.asombra, ay], [V.panza, rie]), capas([TAPA, cuenta], [ALCANZA, 0.75 * alcanza], [V.sube, max(gana, 0.6 * burla)], [V.asombra, ay], [V.panza, rie])] };
}

// ── La pelota ── Se la pasan de esquina en esquina; al último se le va, y Puppy corre por ella y la trae. Mientras, los cuatro cambian de lugar.
/** Las esquinas: la izquierda, la de atrás, la derecha y la de enfrente; dónde espera Puppy, en medio, y a dónde va a dar la pelota, a la derecha y a la izquierda. */
const ESQUINAS = [[-3.6, 104.3], [6.7, 102.5], [11.6, 104.5], [1.5, 108.1]], MEDIO = [4.1, 105.2], SE_VA = [[18.4, 105.7], [-9.2, 106.3]];
export const RADIO = 0.36;
/** Quién empieza en cada esquina. */
const PRIMERO = { camisita: 0, guia: 1, chiquitin: 2, peque: 3 };
/** Cuándo sale la pelota de cada mano, lo que tarda en llegar, cuándo se para allá lejos, cuándo la levanta Puppy y cuándo la entrega. */
const SALE = [1.1, 3.4, 5.7], VUELA = 1.15, CAE = 7.35, PARA = 10.4, COGE = 11.9, DA = 18, RONDA = 21.4, CAMBIA = [8.4, 13.3], PUPPY = { va: [6.1, 11.2], viene: [12.5, 17.7], centro: [18.7, 21] }, R4 = 4 * RONDA, ENTRA = 8, T2 = ENTRA + R4 + 8.4;
/** Por qué esquinas pasa en la ronda `r`: de la de enfrente a las otras, para un lado y para el otro; la última es a quien se le va. */
const pasa = (r) => (r % 2 ? [3, 2, 1, 0] : [3, 0, 1, 2]);
const quienEn = (e, r) => Object.keys(PRIMERO).find((q) => (PRIMERO[q] + r) % 4 === e % 4);
const alCentro = ([x, z]) => atan2(MEDIO[0] - x, MEDIO[1] - 0.6 - z);
/** Lo que sostiene una pelota: a qué altura de su cuerpo y qué tan adelante le queda, y las dos patitas que la aprietan. `y`, en medidas de oso. */
const LEJOS = (l) => 21 + (RADIO * 90) / l;
export const ABRAZA = (l, y = 37) => ({ en: [min(17.5, (RADIO * 94) / l + 1.4), y, LEJOS(l) - 1], dedos: [-0.08, 0.15, 1], palma: [-1, 0, 0], polo: [40, y - 14, 0] });
const enSusManos = (q, [x, z], ry, y) => { const l = L[q], d = (LEJOS(l) * l) / 100; return [x + sin(ry) * d, (y * l) / 100, z + cos(ry) * d]; };
/** El camino de Puppy: de en medio a la pelota, de ahí a la esquina de enfrente y otra vez a en medio. Por fuera de los demás. */
const FRENTE = [3.8, 107.2];
const VIAS = [[MEDIO, [8.4, 106.3], [12.6, 106.7], [17.3, 105.9]], [MEDIO, [0.4, 106.3], [-4.6, 106.8], [-8.1, 106.4]]], REGRESA = [[[17.3, 105.9], [12.6, 106.8], [8.4, 107], FRENTE], [[-8.1, 106.4], [-4.6, 106.7], [-2.6, 106.6], [-0.8, 106.6]]];
const IDA = VIAS.map(porVia), TRAE = REGRESA.map(porVia), AL_MEDIO = REGRESA.map((P, i) => porVia([P.at(-1), i ? [1.4, 105.2] : [4.3, 106], MEDIO]));
const deRonda = (u) => { const r = min(3, floor(u / RONDA)); return { r, w: u - r * RONDA, lado: r % 2 }; };
const sitioPuppy = (u) => {
  const { w, lado } = deRonda(u), P = w < PUPPY.va[1] ? IDA[lado].en(tramo(0, IDA[lado].largo, ...PUPPY.va, w)) : w < PUPPY.viene[1] ? TRAE[lado].en(tramo(0, TRAE[lado].largo, ...PUPPY.viene, w)) : AL_MEDIO[lado].en(tramo(0, AL_MEDIO[lado].largo, ...PUPPY.centro, w));
  // En medio mira a quien se la va a quitar; allá, a la pelota; al entregarla, a quien se la da.
  const mira = w > 4 && w < 6.6 ? (lado ? -1 : 1) * 0.8 : w > 10 && w < 13 ? (lado ? -1.35 : 1.35) : w > 16.3 && w < 19.2 ? (lado ? 1.05 : -1.05) : 0;
  return [...P, mira];
};
/** Hacia dónde mira cada quien al empezar la ronda `r`: a quien la tiene, o a quien se la va a pasar. */
const rumbo0 = (q, r) => { const e = PRIMERO[q] + r, a = ESQUINAS[e % 4], en = pasa(r % 4), i = en.indexOf(e % 4), c = alCentro(a), o = ESQUINAS[en[i ? i - 1 : 1]]; return i === 3 ? c : c + corto(atan2(o[0] - a[0], o[1] - a[1]) - c) * 0.65; };
const enRonda = (q) => (q === 'peluche' ? sitioPuppy : (u) => {
  const { r, w } = deRonda(u), e = PRIMERO[q] + r, a = ESQUINAS[e % 4], b = ESQUINAS[(e + 1) % 4], D = hypot(b[0] - a[0], b[1] - a[1]), k = tramo(0, D, ...CAMBIA, w) / D, en = pasa(r), i = en.indexOf(e % 4), otro = i < 3 && w < 7 ? en[i + (w < SALE[max(0, i - 1)] + VUELA + 0.3 && i ? -1 : 1)] : -1, mio = w < (CAMBIA[0] + CAMBIA[1]) / 2 ? a : b, c = alCentro(mio), sobra = i === 3 && w > 6.6 && w < CAMBIA[0] ? (en[3] === 2 ? 1.3 : -1.3) : null;
  const r1 = w > RONDA - 1.3 ? rumbo0(q, r + 1) : sobra ?? (otro >= 0 ? c + corto(atan2(ESQUINAS[otro][0] - a[0], ESQUINAS[otro][1] - a[1]) - c) * 0.65 : c);
  return [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), r1];
});
/** De la ronda a su esquina, y de regreso: cuándo sale cada uno, cuándo llega y por dónde. */
const ACUDE = { chiquitin: [0.4, 5.6, [7, 104.4]], guia: [1.6, 5.4], peluche: [3, 7.4, [-3.6, 106.6], [0.4, 105.6]], camisita: [0.6, 2.4], peque: [0.8, 4, [-0.4, 106]] }, VUELVEN = { peque: [4, 7.6, [-0.2, 105.8]], camisita: [1, 3], peluche: [0.6, 5.4, [0.4, 105.6], [-3.6, 106.6]], guia: [0.8, 4.4], chiquitin: [2.6, 7.8, [7, 104.4]] };
const DE_PELOTA = Object.fromEntries(CINCO.map((q) => {
  const en = enRonda(q), a = en(0), z = en(R4 - 0.001), [s, l, ...por] = ACUDE[q], [s1, l1, ...por1] = VUELVEN[q], ve = porVia([FILA[q], ...por, a]), viene = porVia([z, ...por1, FILA[q]]);
  return [q, pasos((u) => (u < ENTRA ? [...ve.en(tramo(0, ve.largo, s, l, u)), u < s ? FILA[q][2] : a[2]] : u < ENTRA + R4 ? en(u - ENTRA) : [...viene.en(tramo(0, viene.largo, s1, l1, u - ENTRA - R4)), u - ENTRA - R4 > l1 - 0.5 ? FILA[q][2] : z[2]]), T2, L[q])];
}));
/** Dónde va `q` a los `u` segundos de la primera pasada. */
const en2 = (q, u) => DE_PELOTA[q].en(ENTRA + u);
/** Dónde está la pelota, [x, y, z], y quién la tiene. Por el aire, en arco; al caer da unos botes y rueda hasta pararse. */
export function pelota(u0) {
  const u = u0 - ENTRA, suelta = 1 - paso(-1.5, -0.6, u) + paso(R4 + 0.2, R4 + 1.1, u);
  if (suelta > 0) { // en el pasto, delante de quien la va a tomar
    const q = quienEn(3, 0), d = en2(q, tope(u, 0, R4)), b = enSusManos(q, [d.x, d.z], d.ry, 37);
    return { p: [b[0], mezcla(b[1], RADIO, suelta), b[2]], de: suelta < 1 ? q : '' };
  }
  const { r, w, lado } = deRonda(tope(u, 0, R4 - 0.001)), en = pasa(r), de = (i, y) => { const e = en[i], q = quienEn(e, r), d = en2(q, r * RONDA + (i ? SALE[i - 1] + VUELA : 0.5)); return enSusManos(q, [d.x, d.z], d.ry, y); };
  for (let i = 0; i < 3; i++) {
    const q = quienEn(en[i], r), d = en2(q, r * RONDA + w), t = SALE[i];
    if (w < t) return { p: enSusManos(q, [d.x, d.z], d.ry, 37 + ALTO * impulso(w - t)), de: q };
    const v = (w - t) / (i < 2 ? VUELA : CAE - t);
    if (v >= 1) continue;
    const s = en2(q, r * RONDA + t), a = enSusManos(q, [s.x, s.z], s.ry, 37 + ALTO), b = i < 2 ? de(i + 1, 37) : [mezcla(ESQUINAS[en[3]][0], SE_VA[lado][0], 0.42), RADIO, mezcla(ESQUINAS[en[3]][1] + 0.7, SE_VA[lado][1], 0.42)], h = i < 2 ? 1.5 : 3.1;
    return { p: [mezcla(a[0], b[0], v), mezcla(a[1], b[1], v) + 4 * h * v * (1 - v), mezcla(a[2], b[2], v)], aire: 1 };
  }
  const [fx, fz] = SE_VA[lado], x0 = mezcla(ESQUINAS[en[3]][0], fx, 0.42), z0 = mezcla(ESQUINAS[en[3]][1] + 0.7, fz, 0.42);
  /** En los brazos de Puppy: la levanta, y al llegar la sube para echarla. */
  const suya = () => { const d = en2('peluche', r * RONDA + w); return enSusManos('peluche', [d.x, d.z], d.ry, 37 + 7 * entre(DA - 0.4, DA - 0.05, DA + 0.1, DA + 0.4, w)); };
  if (w < COGE) { // botes cada vez más bajos, y rueda
    const k = tope((w - CAE) / (PARA - CAE)), f = 1 - (1 - k) ** 2.2, v = w - CAE, B = [[0, 0.72, 0.85], [0.72, 0.5, 0.36], [1.22, 0.32, 0.13]], y = B.reduce((s, [a, d, h]) => s + (v > a && v < a + d ? (4 * h * (v - a) * (a + d - v)) / (d * d) : 0), 0);
    const c = paso(COGE - 0.4, COGE, w), s = c ? suya() : [0, 0, 0];
    return { p: [mezcla(x0, fx, f), RADIO + y, mezcla(z0, fz, f)].map((n, i) => mezcla(n, s[i], c)), de: c ? 'peluche' : '', suelo: 1 - c };
  }
  if (w < DA) return { p: suya(), de: 'peluche' };
  // Se la avienta de cerquita a quien quedó enfrente, que es quien empieza la siguiente.
  const q = quienEn(3, r + 1), d = en2(q, min(R4, r * RONDA + w)), v = tope((w - DA) / 0.7), b = enSusManos(q, [d.x, d.z], d.ry, 37), s = en2('peluche', r * RONDA + DA), a = enSusManos('peluche', [s.x, s.z], s.ry, 44);
  return { p: v < 1 ? [mezcla(a[0], b[0], v), mezcla(a[1], b[1], v) + 4 * 0.5 * v * (1 - v), mezcla(a[2], b[2], v)] : b, de: v < 1 ? '' : q };
}
/** Hasta dónde la sube para aventarla, y con qué ritmo: se agacha tantito y la suelta arriba. */
const ALTO = 15, impulso = (s) => paso(-0.34, 0, s) - 0.22 * entre(-0.8, -0.45, -0.4, -0.2, s);
function hacePelota(q, u, resto) {
  if (u < 0 || u >= T2) return respira(q, u, T2, resto);
  const H = { cola: 1 }, l = L[q], u1 = u - ENTRA;
  if (u1 < 0 || u1 >= R4) { // van a su esquina, y al final dan las gracias y se vuelven
    const suya = q === quienEn(3, 0), k = suya ? entre(-1.5, -0.6, R4 + 0.2, R4 + 1.1, u1) : 0, toca = suya ? entre(-2.3, -1.6, -0.9, -0.3, u1) + entre(R4 - 0.2, R4 + 0.4, R4 + 1.2, R4 + 1.9, u1) : 0, i = CINCO.indexOf(q), feliz = entre(R4 + 0.1, R4 + 0.7, R4 + 1.8, R4 + 2.6, u1) * (suya ? 0 : 1);
    return { ...H, prepara: 0.95 * toca, baja: 0.6 * toca, mece: 0.5 * feliz * sin(u * 7 + i), manos: [0, 1].map((m) => capas([ABRAZA(l, mezcla(24, 37, k)), max(k, toca)], [V.sube, 0.8 * feliz * (0.6 + 0.4 * sin(u * 5 + i + m))])) };
  }
  const { r, w, lado } = deRonda(u1), p = pelota(u), d = en2(q, u1), mira = p?.p ? tope(corto(atan2(p.p[0] - d.x, p.p[2] - d.z) - d.ry), -1.1, 1.1) * paso(0.5, 2, hypot(p.p[0] - d.x, p.p[2] - d.z)) : 0, alto = p?.p ? tope((p.p[1] - 0.8 * l) * 0.16, 0, 0.4) : 0;
  if (q === 'peluche') {
    const lleva = entre(COGE - 0.5, COGE, DA - 0.05, DA + 0.5, w), agacha = entre(COGE - 0.9, COGE - 0.25, COGE + 0.05, COGE + 0.55, w), corre = entre(PUPPY.va[0], PUPPY.va[0] + 0.6, PUPPY.va[1] - 1, PUPPY.va[1], w), pide = entre(1, 1.6, 5, 5.7, w), hola = entre(DA + 0.6, DA + 1, RONDA - 1, RONDA - 0.3, w);
    return { ...H, prepara: 0.9 * agacha + 0.3 * entre(DA - 0.5, DA - 0.2, DA - 0.1, DA + 0.2, w), baja: 0.7 * agacha, gira: mira * (1 - corre) * (1 - lleva), cielo: alto * (1 - corre) + 0.12 * lleva, mece: 0.5 * pide * sin(w * 7) + 0.5 * hola * sin(w * 8), brinca: bota(DA + 0.9, 2, w) || (w < 5 ? bota(1.9, 1, w) || bota(4.2, 1, w) : 0),
      manos: [0, 1].map((i) => capas([ALCANZA, 0.9 * entre(COGE - 1.1, COGE - 0.6, COGE - 0.3, COGE, w)], [ABRAZA(l, 37 + 7 * entre(DA - 0.4, DA - 0.05, DA + 0.1, DA + 0.4, w)), lleva], [V.sube, max(0.7 * pide * (0.6 + 0.4 * sin(w * 5 + i)), hola * 0.8)])) };
  }
  const en = pasa(r), i = en.indexOf((PRIMERO[q] + r) % 4), t = i < 3 ? SALE[i] : 99, llega = i ? SALE[i - 1] + VUELA : -9, tiene = i < 3 ? paso(llega - 0.45, llega - 0.05, w) * (1 - paso(t, t + 0.18, w)) : 0, tira = i < 3 ? entre(t - 0.05, t + 0.12, t + 0.35, t + 0.8, w) : 0, falla = i === 3 ? entre(5.9, 6.4, 7, 7.7, w) : 0, ay = i === 3 ? entre(7.2, 7.7, CAMBIA[0] - 0.3, CAMBIA[0] + 0.3, w) : 0, rie = i < 3 ? entre(7, 7.6, CAMBIA[0] - 0.3, CAMBIA[0] + 0.2, w) : 0, sigue = quienEn(3, r + 1) === q, toma = sigue ? paso(DA + 0.2, DA + 0.6, w) : 0, anima1 = entre(CAMBIA[1], CAMBIA[1] + 0.8, DA - 0.6, DA, w), andando = entre(CAMBIA[0], CAMBIA[0] + 0.5, CAMBIA[1] - 0.6, CAMBIA[1], w);
  return { ...H, gira: mira * (1 - andando), cielo: alto * (1 - andando), prepara: 0.6 * entre(t - 0.8, t - 0.4, t - 0.3, t, w) + 0.5 * entre(5.9, 6.15, 6.2, 6.4, w) * (i === 3 ? 1 : 0), brinca: i === 3 ? bota(6.35, 1, w) : anima1 > 0.8 && !sigue ? bota(CAMBIA[1] + 1 + 0.25 * i, 3, w) : 0, ladea: 0.12 * ay, baja: 0.15 * ay, mece: 0.55 * rie * sin(w * 8 + i) + 0.35 * anima1 * sin(w * 6 + i),
    manos: [0, 1].map((m) => capas([ABRAZA(l, 37 + ALTO * impulso(w - t)), tiene], [V.sube, max(0.95 * tira, falla, 0.75 * anima1 * (sigue ? 1 - toma : 1) * (0.7 + 0.3 * sin(w * 5 + m)))], [V.asombra, ay], [V.panza, rie], [ABRAZA(l), toma])) };
}

const JUEGOS = { lleva: { T: T1, hace: haceLleva, va: Object.fromEntries(CINCO.map((q, i) => [q, LLEVA[i]])) }, pelota: { T: T2, hace: hacePelota, va: DE_PELOTA }, bandeja, carrera, escondidas, hombros, barrilete, ...PROPIO };
/** (776) Todas las rondas empiezan y acaban en la misma fila. Si la
 * segunda caja no llegó, pueden jugar a la lleva sin mover las paradas. */
export function sumaRondas(rondas) {
  for (const r of RONDAS_DEL_PRADO) JUEGOS[r] = rondas?.[r] ?? JUEGOS.lleva;
}
/** (941) Las actividades de la plaza, de su archivo aparte. Si no llega, los cinco se quedan de pie en su sitio, tranquilos. @param {Record<string, any>} [actos] */
export function sumaPlaza(actos) {
  for (const [r, { en }] of Object.entries(ACTOS)) JUEGOS[r] = actos?.[r] ?? { T: 20, va: Object.fromEntries(CINCO.map((q) => [q, pasos(() => en[q], 20, L[q])])), hace: (q, u) => { const s = u + CINCO.indexOf(q) * 1.7; return { cola: 1, mece: 0.3 * sin(s * 1.1), gira: 0.35 * sin(s * 0.6), manos: [null, null] }; } };
}
/** Los segundos antes de la primera vuelta, y lo menos que descansan entre una y otra. Al final descansan un rato antes de irse: si ya van para su casa, Puppy y el más chico se adelantan (juntos-plan.js). */
const ANTES = 4, AIRE = 7, DESCANSA = 46;
// Cada tercera pausa del Reino dura al menos 26 s en lugar de 7. Se
// reserva aun cuando el mirador tarde en llegar, para que su descarga no
// mueva a nadie. Se conserva entero el descanso antes de volver a casa.
const VISITA = 26, EXTRA = PROPIO.espadas ? VISITA - AIRE : 0;
function compas(r, dura, desde) {
  const { T } = JUEGOS[r], a = desde < 60 ? max(ANTES, desde + 1.6) : ANTES;
  const libre = max(0, dura - a - DESCANSA), paso = T + AIRE, tanda = 3 * paso + EXTRA;
  const completas = floor(libre / tanda), n = EXTRA ? 3 * completas + min(3, floor((libre - completas * tanda) / paso)) : floor(libre / paso);
  const extras = max(0, floor((n - 1) / 3)) * EXTRA;
  const D = n ? (libre - extras) / n : 1;
  return { T, a, n, D };
}
const salida = (a, k, D) => a + k * D + floor(k / 3) * EXTRA;

/** Los dos pequeños tienen su propio itinerario. Una visita solo se
 * representa si ambos estarán con los tres durante toda la prueba. */
export function visitasPrado({ plan, llegan, dias }) {
  const lista = [];
  if (!EXTRA || dias?.length !== 2) return lista;
  for (const r of Object.keys(llegan)) {
    if (!JUEGOS[r]) continue;
    const { c0, dura } = plan.ratos[r], desde = llegan[r], { a, D, T, n } = compas(r, dura, desde);
    for (let k = 2; k < n - 1; k += 3) {
      const sale = salida(a, k, D), inicio = c0 + sale + T, fin = inicio + VISITA;
      if (sale >= desde && dias.every(d => d.some(g => g.r === r && g.t0 <= inicio && g.t1 >= fin))) lista.push({ inicio, fin });
    }
  }
  lista.sort((x, y) => x.inicio - y.inicio);
  // Cada uno de los cinco presenta dos pruebas antes del duelo amistoso.
  lista.forEach((p, i) => { p.turno = i % 11 === 10 ? 5 : (i % 11) % 5; });
  return lista;
}
/** En qué va el juego: los segundos de su vuelta (menos de cero, todavía no empieza; más de `T`, toman aire), cuántas llevan y cuánto dura cada descanso. `desde`: cuándo están ya los cinco en su sitio; si el archivo llegó con el juego empezado, entran en la vuelta que sigue. */
export function enJuego(r, c, dura, desde = 0) {
  const { T, a, n, D } = compas(r, dura, desde), tanda = 3 * D + EXTRA;
  const j = max(0, floor((c - a) / tanda)), k = EXTRA ? 3 * j + min(2, floor((c - a - j * tanda) / D)) : floor((c - a) / D);
  const inicio = salida(a, k, D), ya = n && k >= 0 && k < n && inicio >= desde;
  // (768) Después de la última vuelta toman aire hasta que se van o empieza el otro juego.
  if (n && c >= (EXTRA ? dura - DESCANSA : a + n * D) && salida(a, n - 1, D) >= desde) return { u: c - a - (n - 1) * D - floor((n - 1) / 3) * EXTRA, k: n - 1, resto: D - T + DESCANSA + 2 };
  const u = c - a - k * D - floor(k / 3) * EXTRA;
  return ya ? { u, k, resto: D - T + (k % 3 === 2 && k + 1 < n ? EXTRA : 0) } : { u: min(-0.001, -max(0, a - c)), k: max(0, min(n, k)), resto: AIRE };
}
/** Dónde va `q`: { x, z, ry, anda, zanco }. */
export function va(r, q, c, dura, desde) { const { u, k } = enJuego(r, c, dura, desde), P = JUEGOS[r].va[q], v = tope(u, 0, P.T), d = P.en(v); return { ...d, ry: d.ry + k * P.giro, zanco: d.zanco + k * P.zanco, ...JUEGOS[r].cambia?.(q, v, d) }; }
// Tras la despedida, la señal de salida se hace por delante del hocico.
const listo = { ...V.sube, en: [42, 61, 28], dedos: [0.14, 0.86, 0.43], polo: [47, 31, 1] };
/** Lo que hace `q` con el cuerpo y las manos. */
export function hace(r, q, c, dura, desde) {
  const { u, k, resto } = enJuego(r, c, dura, desde), juego = JUEGOS[r], h = juego.hace(q, u, resto);
  if (EXTRA && k % 3 === 2 && resto >= VISITA && resto < DESCANSA && u > juego.T + resto - 1.8) {
    for (const mano of h.manos) for (const p of mano?.capas ?? []) if (p[0] === V.sube) p[0] = listo;
  }
  return h;
}
export const SITIOS = (r) => Object.fromEntries(CINCO.map((q) => { const d = JUEGOS[r].va[q].en(0); return [q, [d.x, d.z, d.ry]]; }));
/** Para las pruebas. */
export const REVISA = { JUEGOS, HITOS, VUELTA };
