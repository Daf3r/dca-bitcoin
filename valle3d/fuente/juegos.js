// (766) A qué juegan los cinco en el prado: la lleva y la pelota que Puppy trae de vuelta. Aquí está la cuenta: para un segundo del juego, dónde va cada uno, a qué paso y qué hacen sus manos. No se dibuja nada; quién va a qué hora lo dice
// app/static/hermanos-3d.js. Cada juego es una vuelta que empieza y acaba con todos en el mismo sitio (tres-lugares.js: `RATOS`), así que se repite las veces que quepan y entre una y otra toman aire.
import { TOMA as V } from './gestos.js';
import { capas, entre, TALLA } from './tres-lugares.js';
import { mezcla, paso, tope } from './util.js';

const { PI, abs, atan2, cos, floor, hypot, max, min, round, sin } = Math;
export const L = { ...TALLA.abajo, peluche: 2.05, peque: 2.05 }, CINCO = ['guia', 'peque', 'camisita', 'peluche', 'chiquitin'];
const corto = (a) => a - 2 * PI * round(a / (2 * PI));
/** Lo que avanza en una vuelta de paso, en partes de lo que mide: al correr, la zancada se alarga. */
const zancada = (v, l) => 0.577 + 0.42 * paso(1.3, 2.6, (v * 2.4) / l);

/** Los pasos de quien va por `sitio(u)`: [x, z, hacia dónde mira si está quieto], de 0 a `T`. Se apuntan una vez: por dónde va, hacia dónde queda (voltea sin prisa, y al andar mira por donde va) y cuántos pasos lleva. */
const CADA = 0.05;
export function pasos(sitio, T, l, cierra = true) {
  const n = Math.ceil(T / CADA), P = Array.from({ length: n + 1 }, (_, i) => sitio(min(T, i * CADA))), va = (i) => { const a = P[max(0, i - 1)], b = P[min(n, i + 1)]; return hypot(b[0] - a[0], b[1] - a[1]) / (CADA * (min(n, i + 1) - max(0, i - 1))); }, R = [], S = [], G = [];
  let r = P[0][2];
  for (let i = 0; i <= n; i++) { const a = P[max(0, i - 3)], b = P[min(n, i + 3)], k = paso(0.12, 0.6, va(i)), hacia = k ? atan2(b[0] - a[0], b[1] - a[1]) : 0, q = k ? P[i][2] + corto(hacia - P[i][2]) * k : P[i][2]; r += corto(q - r); R.push(r); }
  // Voltea parejo: cada rumbo es el de su medio segundo.
  const suave = (A) => A.map((_, i) => { let s = 0, p = 0; for (let j = -9; j <= 9; j++) { const w = 1 - abs(j) / 10; s += A[tope(i + j, 0, n)] * w; p += w; } return s / p; });
  const Q = suave(suave(R)), sobra = corto(Q[n] - P[0][2]), falta = corto(P[0][2] - Q[0]);
  if (cierra) for (let i = 0; i <= n; i++) Q[i] += falta * (1 - paso(0, 1, (i * CADA) / 1.5)) - sobra * paso(0, 1, (i - n) * CADA / 1.5 + 1); // acaba mirando a donde empezó
  let z = 0;
  for (let i = 0; i <= n; i++) { const v = va(i), g = i ? abs(Q[i] - Q[i - 1]) / CADA : 0; if (i) z += (v * CADA) / (zancada(v, l) * l) + (g * CADA * 0.5 * (1 - paso(0.2, 0.8, v))) / (0.577 * l); G.push(z); S.push(max(tope(v / 0.9), 0.42 * tope(g / 1.1))); }
  const en = (A, u) => { const f = tope(u / CADA, 0, n - 0.001), i = floor(f); return mezcla(A[i], A[i + 1], f - i); }, X = P.map((p) => p[0]), Z = P.map((p) => p[1]);
  return { T, zanco: z, giro: Q[n] - Q[0], en: (u) => ({ x: en(X, u), z: en(Z, u), ry: en(Q, u), anda: en(S, u), zanco: en(G, u) }) };
}
/** De `A` a `B` metros entre los segundos `a` y `b`, arrancando y frenando suave. */
const tramo = (A, B, a, b, u) => { const D = B - A, T = b - a, r = min(1, T / 3), v = D / (T - r), w = tope(u - a, 0, T); return A + (w < r ? (v * w * w) / (2 * r) : w > T - r ? D - (v * (T - w) ** 2) / (2 * r) : v * (w - r / 2)); };

// ── La lleva ── Dan vueltas por el prado, todos para el mismo lado. Quien la lleva cuenta con los ojos tapados, corre y alcanza al de adelante; ahora la lleva él. En cada vuelta le toca una vez a cada uno.
/** El prado donde corren: el medio, y cuánto a cada lado. Libre en los tres mapas. */
const EL = { x: 4.2, z: 105.3, a: 9.2, b: 2.7 }, N = 720;
const ARCO = [0];
for (let i = 1; i <= N; i++) { const t = (2 * PI * i) / N, s = (2 * PI * (i - 1)) / N; ARCO.push(ARCO[i - 1] + hypot(EL.a * (sin(t) - sin(s)), EL.b * (cos(t) - cos(s)))); }
const VUELTA = ARCO[N];
/** El metro `s` de la vuelta, corrido `n` hacia afuera. El cero queda enfrente. */
function enVuelta(s, n = 0) { const e = ((s % VUELTA) + VUELTA) % VUELTA; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (ARCO[m] <= e) a = m; else b = m; } const t = (2 * PI * (a + (e - ARCO[a]) / (ARCO[b] - ARCO[a]))) / N, nx = EL.b * sin(t), nz = EL.a * cos(t), l = hypot(nx, nz); return [EL.x + EL.a * sin(t) + (nx / l) * n, EL.z + EL.b * cos(t) + (nz / l) * n]; }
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
/** Con los brazos por delante, para alcanzarlo; y tapándose los ojos, para contar. */
const ALCANZA = { en: [15, 47, 41], dedos: [0.05, 0.2, 1], palma: [0, -1, 0.2], polo: [38, 30, 6] }, TAPA = { en: [12.5, 62, 34], dedos: [-0.45, 0.85, -0.1], palma: [-0.2, 0, -1], polo: [42, 40, 10] }, SUDA = { en: [20, 74, 25], dedos: [-0.8, 0.5, 0], palma: [-0.2, -0.2, -1], polo: [46, 50, 4] };
const bota = (a, n, w) => (w > a && w < a + 0.62 * n ? ((w - a) % 0.62) / 0.62 : 0);
function haceLleva(q, u, resto) {
  const i = CINCO.indexOf(q), H = { cola: 1 }, { k, w } = enLleva(u);
  if (u < 0 || u >= T1) { // toman aire: se ríen, se secan la frente, y el que sigue alza la mano
    const c = u < 0 ? -u : u - T1, cansa = u < 0 ? 0 : entre(0.2, 1.1, resto - 3.4, resto - 2, c), listo = u < 0 ? 1 - paso(1.2, 2, c) : paso(resto - 1.8, resto - 0.8, c), s = c + i * 1.7, seca = cansa * entre(1.4 + i * 0.5, 2.2 + i * 0.5, 3.6 + i * 0.5, 4.4 + i * 0.5, c);
    return { ...H, prepara: 0.25 * cansa * (0.5 + 0.5 * sin(s * 5)), baja: 0.22 * cansa, mece: 0.3 * sin(s * 1.1) * (1 - cansa) + 0.4 * listo * sin(c * 7), cielo: 0.1 * listo, gira: 0.35 * sin(s * 0.6), manos: [capas([V.panza, 0.85 * cansa], [V.sube, 0.8 * listo * (i % 2)]), capas([V.panza, 0.85 * cansa * (1 - seca)], [SUDA, seca], [V.sube, listo * (i ? 0.7 : 1)])] };
  }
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
const PRIMERO = { peque: 0, guia: 1, camisita: 2, chiquitin: 3 };
/** Cuándo sale la pelota de cada mano, lo que tarda en llegar, cuándo se para allá lejos, cuándo la levanta Puppy y cuándo la entrega. */
const SALE = [1.1, 3.4, 5.7], VUELA = 1.15, CAE = 7.35, PARA = 10.4, COGE = 11.9, DA = 18, RONDA = 21.4, CAMBIA = [8.4, 13.3], PUPPY = { va: [6.1, 11.2], viene: [12.5, 17.7], centro: [18.7, 21] }, T2 = 4 * RONDA;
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
const porVia = (P) => { const l = [0]; for (let v = 0; v < 2; v++) P = P.flatMap((p, i) => (i ? [[mezcla(P[i - 1][0], p[0], 0.25), mezcla(P[i - 1][1], p[1], 0.25)], [mezcla(P[i - 1][0], p[0], 0.75), mezcla(P[i - 1][1], p[1], 0.75)], ...(i === P.length - 1 ? [p] : [])] : [p])); for (let i = 1; i < P.length; i++) l.push(l[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { largo: l.at(-1), en(d) { let i = 1; while (i < l.length - 1 && l[i] < d) i++; const k = tope((d - l[i - 1]) / (l[i] - l[i - 1] || 1)); return [mezcla(P[i - 1][0], P[i][0], k), mezcla(P[i - 1][1], P[i][1], k)]; } }; };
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
const DE_PELOTA = Object.fromEntries(Object.keys(L).map((q) => [q, pasos(q === 'peluche' ? sitioPuppy : (u) => {
  const { r, w } = deRonda(u), e = PRIMERO[q] + r, a = ESQUINAS[e % 4], b = ESQUINAS[(e + 1) % 4], D = hypot(b[0] - a[0], b[1] - a[1]), k = tramo(0, D, ...CAMBIA, w) / D, en = pasa(r), i = en.indexOf(e % 4), otro = i < 3 && w < 7 ? en[i + (w < SALE[max(0, i - 1)] + VUELA + 0.3 && i ? -1 : 1)] : -1, mio = w < (CAMBIA[0] + CAMBIA[1]) / 2 ? a : b, c = alCentro(mio), sobra = i === 3 && w > 6.6 && w < CAMBIA[0] ? (en[3] === 2 ? 1.3 : -1.3) : null;
  const r1 = w > RONDA - 1.3 ? rumbo0(q, r + 1) : sobra ?? (otro >= 0 ? c + corto(atan2(ESQUINAS[otro][0] - a[0], ESQUINAS[otro][1] - a[1]) - c) * 0.65 : c);
  return [mezcla(a[0], b[0], k), mezcla(a[1], b[1], k), r1];
}, T2, L[q])]));
/** Dónde está la pelota, [x, y, z], y quién la tiene. Por el aire, en arco; al caer da unos botes y rueda hasta pararse. */
export function pelota(u) {
  const { r, w, lado } = deRonda(tope(u, 0, T2 - 0.001)), en = pasa(r), de = (i, y) => { const e = en[i], q = quienEn(e, r), d = DE_PELOTA[q].en(r * RONDA + (i ? SALE[i - 1] + VUELA : 0.5)); return enSusManos(q, [d.x, d.z], d.ry, y); };
  for (let i = 0; i < 3; i++) {
    const q = quienEn(en[i], r), d = DE_PELOTA[q].en(r * RONDA + w), t = SALE[i];
    if (w < t) return { p: enSusManos(q, [d.x, d.z], d.ry, 37 + ALTO * impulso(w - t)), de: q };
    const v = (w - t) / (i < 2 ? VUELA : CAE - t);
    if (v >= 1) continue;
    const s = DE_PELOTA[q].en(r * RONDA + t), a = enSusManos(q, [s.x, s.z], s.ry, 37 + ALTO), b = i < 2 ? de(i + 1, 37) : [mezcla(ESQUINAS[en[3]][0], SE_VA[lado][0], 0.42), RADIO, mezcla(ESQUINAS[en[3]][1] + 0.7, SE_VA[lado][1], 0.42)], h = i < 2 ? 1.5 : 3.1;
    return { p: [mezcla(a[0], b[0], v), mezcla(a[1], b[1], v) + 4 * h * v * (1 - v), mezcla(a[2], b[2], v)], aire: 1 };
  }
  const [fx, fz] = SE_VA[lado], x0 = mezcla(ESQUINAS[en[3]][0], fx, 0.42), z0 = mezcla(ESQUINAS[en[3]][1] + 0.7, fz, 0.42);
  /** En los brazos de Puppy: la levanta, y al llegar la sube para echarla. */
  const suya = () => { const d = DE_PELOTA.peluche.en(r * RONDA + w); return enSusManos('peluche', [d.x, d.z], d.ry, 37 + 7 * entre(DA - 0.4, DA - 0.05, DA + 0.1, DA + 0.4, w)); };
  if (w < COGE) { // botes cada vez más bajos, y rueda
    const k = tope((w - CAE) / (PARA - CAE)), f = 1 - (1 - k) ** 2.2, v = w - CAE, B = [[0, 0.72, 0.85], [0.72, 0.5, 0.36], [1.22, 0.32, 0.13]], y = B.reduce((s, [a, d, h]) => s + (v > a && v < a + d ? (4 * h * (v - a) * (a + d - v)) / (d * d) : 0), 0);
    const c = paso(COGE - 0.4, COGE, w), s = c ? suya() : [0, 0, 0];
    return { p: [mezcla(x0, fx, f), RADIO + y, mezcla(z0, fz, f)].map((n, i) => mezcla(n, s[i], c)), de: c ? 'peluche' : '', suelo: 1 - c };
  }
  if (w < DA) return { p: suya(), de: 'peluche' };
  // Se la avienta de cerquita a quien quedó enfrente, que es quien empieza la siguiente.
  const q = quienEn(3, r + 1), d = DE_PELOTA[q].en(min(T2, r * RONDA + w)), v = tope((w - DA) / 0.7), b = enSusManos(q, [d.x, d.z], d.ry, 37), s = DE_PELOTA.peluche.en(r * RONDA + DA), a = enSusManos('peluche', [s.x, s.z], s.ry, 44);
  return { p: v < 1 ? [mezcla(a[0], b[0], v), mezcla(a[1], b[1], v) + 4 * 0.5 * v * (1 - v), mezcla(a[2], b[2], v)] : b, de: v < 1 ? '' : q };
}
/** Hasta dónde la sube para aventarla, y con qué ritmo: se agacha tantito y la suelta arriba. */
const ALTO = 15, impulso = (s) => paso(-0.34, 0, s) - 0.22 * entre(-0.8, -0.45, -0.4, -0.2, s);
function hacePelota(q, u, resto) {
  const H = { cola: 1 }, l = L[q];
  const fuera = u < 0 || u >= T2, v = fuera ? 0 : u, { r, w, lado } = deRonda(v), p = fuera ? null : pelota(v), d = DE_PELOTA[q].en(v), mira = p?.p ? tope(corto(atan2(p.p[0] - d.x, p.p[2] - d.z) - d.ry), -1.1, 1.1) * paso(0.5, 2, hypot(p.p[0] - d.x, p.p[2] - d.z)) : 0, alto = p?.p ? tope((p.p[1] - 0.8 * l) * 0.16, 0, 0.4) : 0;
  if (fuera) { // toman aire
    const c = u < 0 ? -u : u - T2, i = CINCO.indexOf(q), k = u < 0 ? 1 - paso(0, 1, 1 - c) : entre(0, 0.8, resto - 1, resto, c), tiene = q === quienEn(3, 0);
    return { ...H, mece: 0.45 * k * sin(c * 6 + i), gira: 0.3 * sin(c * 0.8 + i) * k, cielo: 0.08 * k, brinca: k > 0.9 && !tiene && u > 0 ? bota(1.4 + 0.3 * i, 2, c) : 0, manos: tiene ? [0, 1].map(() => capas([ABRAZA(l), 1])) : [capas([V.sube, 0.8 * k * (0.6 + 0.4 * sin(c * 3 + i))]), capas([V.sube, 0.8 * k * (0.6 + 0.4 * sin(c * 3 + i + 1))])] };
  }
  if (q === 'peluche') {
    const lleva = entre(COGE - 0.5, COGE, DA - 0.05, DA + 0.5, w), agacha = entre(COGE - 0.9, COGE - 0.25, COGE + 0.05, COGE + 0.55, w), corre = entre(PUPPY.va[0], PUPPY.va[0] + 0.6, PUPPY.va[1] - 1, PUPPY.va[1], w), pide = entre(1, 1.6, 5, 5.7, w), hola = entre(DA + 0.6, DA + 1, RONDA - 1, RONDA - 0.3, w);
    return { ...H, prepara: 0.9 * agacha + 0.3 * entre(DA - 0.5, DA - 0.2, DA - 0.1, DA + 0.2, w), baja: 0.7 * agacha, gira: mira * (1 - corre) * (1 - lleva), cielo: alto * (1 - corre) + 0.12 * lleva, mece: 0.5 * pide * sin(w * 7) + 0.5 * hola * sin(w * 8), brinca: bota(DA + 0.9, 2, w) || (w < 5 ? bota(1.9, 1, w) || bota(4.2, 1, w) : 0),
      manos: [0, 1].map((i) => capas([ALCANZA, 0.9 * entre(COGE - 1.1, COGE - 0.6, COGE - 0.3, COGE, w)], [ABRAZA(l, 37 + 7 * entre(DA - 0.4, DA - 0.05, DA + 0.1, DA + 0.4, w)), lleva], [V.sube, max(0.7 * pide * (0.6 + 0.4 * sin(w * 5 + i)), hola * 0.8)])) };
  }
  const en = pasa(r), i = en.indexOf((PRIMERO[q] + r) % 4), t = i < 3 ? SALE[i] : 99, llega = i ? SALE[i - 1] + VUELA : -9, tiene = i < 3 ? paso(llega - 0.45, llega - 0.05, w) * (1 - paso(t, t + 0.18, w)) : 0, tira = i < 3 ? entre(t - 0.05, t + 0.12, t + 0.35, t + 0.8, w) : 0, falla = i === 3 ? entre(5.9, 6.4, 7, 7.7, w) : 0, ay = i === 3 ? entre(7.2, 7.7, CAMBIA[0] - 0.3, CAMBIA[0] + 0.3, w) : 0, rie = i < 3 ? entre(7, 7.6, CAMBIA[0] - 0.3, CAMBIA[0] + 0.2, w) : 0, sigue = quienEn(3, r + 1) === q, toma = sigue ? paso(DA + 0.2, DA + 0.6, w) : 0, anima1 = entre(CAMBIA[1], CAMBIA[1] + 0.8, DA - 0.6, DA, w), andando = entre(CAMBIA[0], CAMBIA[0] + 0.5, CAMBIA[1] - 0.6, CAMBIA[1], w);
  return { ...H, gira: mira * (1 - andando), cielo: alto * (1 - andando), prepara: 0.6 * entre(t - 0.8, t - 0.4, t - 0.3, t, w) + 0.5 * entre(5.9, 6.15, 6.2, 6.4, w) * (i === 3 ? 1 : 0), brinca: i === 3 ? bota(6.35, 1, w) : anima1 > 0.8 && !sigue ? bota(CAMBIA[1] + 1 + 0.25 * i, 3, w) : 0, ladea: 0.12 * ay, baja: 0.15 * ay, mece: 0.55 * rie * sin(w * 8 + i) + 0.35 * anima1 * sin(w * 6 + i),
    manos: [0, 1].map((m) => capas([ABRAZA(l, 37 + ALTO * impulso(w - t)), tiene], [V.sube, max(0.95 * tira, falla, 0.75 * anima1 * (sigue ? 1 - toma : 1) * (0.7 + 0.3 * sin(w * 5 + m)))], [V.asombra, ay], [V.panza, rie], [ABRAZA(l), toma])) };
}

const JUEGOS = { lleva: { T: T1, hace: haceLleva, va: Object.fromEntries(CINCO.map((q, i) => [q, LLEVA[i]])) }, pelota: { T: T2, hace: hacePelota, va: DE_PELOTA } };
/** Los segundos antes de la primera vuelta, y lo menos que descansan entre una y otra. */
/** Al final descansan un rato antes de irse: si ya van para su casa, Puppy y el más chico se adelantan (juntos-plan.js). */
const ANTES = 4, AIRE = 7, DESCANSA = 46;
/** En qué va el juego: los segundos de su vuelta (menos de cero, todavía no empieza; más de `T`, toman aire), cuántas llevan y cuánto dura cada descanso. `desde`: cuándo están ya los cinco en su sitio; si el archivo llegó con el juego empezado, entran en la vuelta que sigue. */
export function enJuego(r, c, dura, desde = 0) {
  const { T } = JUEGOS[r], a = desde < 60 ? max(ANTES, desde + 1.6) : ANTES, n = max(0, floor((dura - a - DESCANSA) / (T + AIRE))), D = n ? (dura - a - DESCANSA) / n : 1, k = floor((c - a) / D), u = c - a - k * D, ya = n && k >= 0 && k < n && a + k * D >= desde;
  return ya ? { u, k, resto: D - T } : { u: min(-0.001, -max(0, a - c)), k: max(0, min(n, k)), resto: AIRE };
}
/** Dónde va `q`: { x, z, ry, anda, zanco }. */
export function va(r, q, c, dura, desde) { const { u, k } = enJuego(r, c, dura, desde), P = JUEGOS[r].va[q], d = P.en(tope(u, 0, P.T)); return { ...d, ry: d.ry + k * P.giro, zanco: d.zanco + k * P.zanco }; }
/** Lo que hace `q` con el cuerpo y las manos. */
export function hace(r, q, c, dura, desde) { const { u, resto } = enJuego(r, c, dura, desde); return JUEGOS[r].hace(q, u, resto); }
export const SITIOS = (r) => Object.fromEntries(CINCO.map((q) => { const d = JUEGOS[r].va[q].en(0); return [q, [d.x, d.z, d.ry]]; }));
/** Para las pruebas. */
export const REVISA = { JUEGOS, HITOS, VUELTA };
