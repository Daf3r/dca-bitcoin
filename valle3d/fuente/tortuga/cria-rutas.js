// (844) Por dónde anda la cría cada cinco minutos y qué hace en cada lugar. El plan del día sale de la fecha: igual en todos los aparatos, distinto cada día, y el mismo gesto no vuelve al mismo lugar antes de dos horas.
const { PI, sin, cos, atan2, hypot, floor, max, min, abs, ceil } = Math, TAU = PI * 2;
const tope = (v, a = 0, b = 1) => min(b, max(a, v)), mezcla = (a, b, t) => a + (b - a) * t, paso = (a, b, v) => { const t = tope((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** La diferencia entre dos rumbos, por el lado más corto. */
export const vira = (a, b) => (((b - a + PI) % TAU) + TAU) % TAU - PI;
const azar = (n, k = 0) => { const v = sin(n * 12.9898 + k * 78.233 + 1.7) * 43758.5453; return v - floor(v); };

/** Una curva por esos puntos, medida: `en(s)`, el punto a `s` metros; `hacia(s)`, su rumbo, que nunca brinca de un lado al otro. */
export function ruta(P, trozos = 24) {
  const n = P.length - 1, q = (i) => P[tope(i, 0, n)], L = [[P[0][0], P[0][1], 0, 0]]; let s = 0;
  for (let i = 0; i < n; i++) for (let k = 1; k <= trozos; k++) {
    const t = k / trozos, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)], f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t), x = f(0), z = f(1), u = L.at(-1);
    s += hypot(x - u[0], z - u[1]); L.push([x, z, s, atan2(x - u[0], z - u[1])]);
  }
  L[0][3] = L[1][3]; for (let i = 1; i < L.length; i++) L[i][3] = L[i - 1][3] + vira(L[i - 1][3], L[i][3]);
  const lee = (m, a, b) => { const v = tope(m, 0, s); let i = 0, j = L.length - 1; while (j - i > 1) { const k = (i + j) >> 1; if (L[k][2] <= v) i = k; else j = k; } const k = (v - L[i][2]) / (L[j][2] - L[i][2] || 1); return [mezcla(L[i][a], L[j][a], k), mezcla(L[i][b], L[j][b], k)]; };
  return { largo: s, en: (m) => lee(m, 0, 1), hacia: (m) => (lee(m - 1.6, 3, 3)[0] + lee(m, 3, 3)[0] + lee(m + 1.6, 3, 3)[0]) / 3 };
}

/**
 * Los dos rincones de la portada en que se la ve: a la derecha, entre la aleta de su mamá y la estación del cable; a la izquierda, entre las palmeras, por detrás de la isla del faro. `son`, los puntos en que se para, unos más lejos que
 * otros, y hacia dónde da la cara; el primero es por donde llega y se va. `c` y `r`, el óvalo por el que nada.
 */
export const DERECHA = { c: [98, -132], r: [26, 46], son: [[84, -92, 0.12], [92, -119, 0.0], [104, -138, -0.15], [108, -176, -0.2]] };
export const IZQUIERDA = { c: [-122, -170], r: [46, 24], son: [[-89.5, -154, 0.3], [-115, -162, 0.45], [-98, -186, 0.3], [-162, -150, 0.7]] };
const LADOS = [DERECHA, IZQUIERDA];
/** Las vueltas del día: la primera; la que se va a la playa; la primera después de la playa, y la última. De dos en dos horas: doce a la derecha, una para cruzarse, diez a la izquierda y otra para volver. */
export const VUELTAS = { primera: 61, playa: 209, vuelve: 223, ultima: 245 };
const CRUZA = 12, REGRESA = 23, lado = (k) => (k > CRUZA ? 1 : 0), turno = (n) => (n >= VUELTAS.playa ? 0 : (n - VUELTAS.primera) % 24);

/** Lo que sabe hacer. De noche no toma el sol ni la visitan la gaviota ni el delfín, y mira las estrellas. */
export const DE_DIA = ['saluda', 'bucea', 'panza', 'pez', 'estornuda', 'dormita', 'delfin', 'gaviota'], DE_NOCHE = ['saluda', 'bucea', 'pez', 'estornuda', 'dormita', 'estrellas'];
/** El plan de un día: por cada vuelta, su lado, en qué punto empieza y qué hace ahí. `n`, el número del día. */
export function plan(n = 0) {
  const P = new Map(), par = new Map(), gesto = new Map(), punto = new Map(), libre = ['cruza', 'regresa'];
  for (let v = VUELTAS.primera; v <= VUELTAS.ultima; v++) {
    if (v === VUELTAS.playa) { P.set(v, { l: 0, i: 0, hace: 'playa' }); v = VUELTAS.vuelve - 1; continue; }
    const k = turno(v), l = lado(k), cruce = k === CRUZA ? libre[0] : k === REGRESA ? libre[1] : null, fijo = cruce || k === 0 && v < VUELTAS.playa || k === CRUZA + 1 || v === VUELTAS.vuelve || v === VUELTAS.ultima;
    if (cruce || v === VUELTAS.ultima) { P.set(v, { l, i: 0, hace: cruce ?? 'duerme' }); punto.set(l * 4, v); continue; }
    // El próximo que empieza en el primer punto: este no se queda ahí.
    const sigue = turno(v + 1), aPrimero = v + 1 === VUELTAS.playa || v + 1 === VUELTAS.ultima || sigue === CRUZA || sigue === REGRESA;
    let mejor = null, gana = -1e9;
    for (let i = 0; i < 4; i++) for (const g of v < 73 || v >= VUELTAS.playa ? DE_NOCHE : DE_DIA) {
      if (fijo && i) continue;
      const hP = v - (par.get(`${l}${i}${g}`) ?? -99), hG = v - (gesto.get(g) ?? -99), hI = v - (punto.get(l * 4 + i) ?? -99);
      const s = (hP < 24 ? -500 + hP : 0) + (hG < 4 ? -60 : 0) + 2 * min(hG, 14) + (hI < 2 ? -40 : 0) + 2 * min(hI, 5) + (aPrimero && !i && !fijo ? -30 : 0) + (g === 'saluda' ? 4 : 0) + 7 * azar(v * 31 + i * 7 + n * 13.7, g.length + g.charCodeAt(1));
      if (s > gana) { gana = s; mejor = { l, i, hace: g }; }
    }
    P.set(v, mejor); par.set(`${l}${mejor.i}${mejor.hace}`, v); gesto.set(mejor.hace, v); punto.set(l * 4 + mejor.i, v);
  }
  return P;
}

/** De un rincón al otro, por detrás de su mamá. */
const VA = [[98, -90], [108, -104], [98, -122], [66, -132], [30, -138], [-10, -146], [-44, -156], [-68, -158]], VIENE = [[-103, -153], [-108, -168], [-92, -178], [-56, -172], [-14, -158], [28, -146], [56, -130], [70, -112]];
/** Por dónde nada para ir de un punto a otro del mismo rincón: una curva alrededor del óvalo, por la derecha o por la izquierda, más corta o más larga. `u`, cuál de las que sirven. */
function rodeo({ c, r, son }, a, b, u) {
  const pol = ([x, z]) => { const p = (x - c[0]) / r[0], q = (z - c[1]) / r[1]; return [atan2(q, p), hypot(p, q)]; }, [t0, r0] = pol(son[a]), [t1, r1] = pol(son[b]), sirven = [];
  for (const d of [1, -1]) for (const extra of [0, 1]) for (const f of [0.72, 0.88, 1]) {
    const falta = (((t1 - t0) * d) % TAU + TAU) % TAU + extra * TAU; if (falta < 1.2 || falta > 9.6) continue;
    const N = max(4, ceil(falta / 0.42)), P = Array.from({ length: N + 1 }, (_, i) => { const k = i / N, t = t0 + d * falta * k, w = min(0.45, 1.5 / falta), q = mezcla(mezcla(r0, f, paso(0, w, k)), r1, paso(1 - w, 1, k)); return [c[0] + r[0] * q * cos(t), c[1] + r[1] * q * sin(t)]; });
    const v = ruta(P, 10); let dobla = 0; for (let m = 2; m < v.largo - 2; m += 2) dobla = max(dobla, abs(v.hacia(m + 1) - v.hacia(m - 1)) / 2);
    sirven.push([dobla > 0.14 ? 1000 + dobla : v.largo < 120 ? 1000 - v.largo : v.largo > 250 ? v.largo : 0, sirven.length, v]);
  }
  sirven.sort((x, y) => x[0] - y[0] || x[1] - y[1]); const buenas = sirven.filter((x) => !x[0]);
  return (buenas.length ? buenas[floor(u * buenas.length)] : sirven[0])[2];
}
/** El día de hoy, y las rutas que ya se midieron: solo hacen falta la de ahora, la de antes y la que sigue. */
let hoy = plan(0), numero = 0; const medidas = new Map();
/** `fecha`, AAAA-MM-DD: cambia el plan. De madrugada está dormida, así que nadie la ve brincar. */
export let fechaDeHoy = '';
export function esElDia(fecha) { fechaDeHoy = `${fecha ?? ''}`; const [a = 0, m = 0, d = 0] = `${fecha ?? ''}`.split('-').map(Number), n = fecha ? (a * 372 + m * 31 + d) % 997 : 0; if (n === numero) return; numero = n; hoy = plan(n); medidas.clear(); }
/** La vuelta `v`: su plan, el punto en que empieza y por dónde nada hasta el siguiente. */
export function vuelta(v) {
  const e = hoy.get(v), s = hoy.get(v + 1); if (!e || !s) return null; // la de irse a la playa y la de dormir no nadan aquí
  let R = medidas.get(v);
  if (!R) {
    const de = LADOS[e.l].son[e.i], a = LADOS[s.l].son[s.i]; if (medidas.size > 6) medidas.delete(medidas.keys().next().value);
    R = { ...e, p: de, cara: de[2] + (azar(v, 5) - 0.5) * 0.7, v: e.hace === 'cruza' ? ruta([de, ...VA, a]) : e.hace === 'regresa' ? ruta([de, ...VIENE, a]) : rodeo(LADOS[e.l], e.i, s.i, azar(v, numero + 3)) }; medidas.set(v, R);
  }
  return R;
}
export const planDeHoy = () => hoy;
export { azar };
